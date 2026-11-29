import { useEffect, useState, type FormEvent } from 'react';
import { api, errorMessage, type QueueEntry, type ScanResult } from '@/api/client';
import { Button, Input, TextLink } from '@/components/atoms';
import { Field, Notice, ProgressSteps, type Person } from '@/components/molecules';
import { Dialog, GuardianMatch, Scanner } from '@/components/organisms';

type Verified = Extract<ScanResult, { result: 'verified' }>;
type Step =
  | { name: 'scan'; problem?: string }
  | { name: 'identity'; scan: Verified; matched: boolean }
  | { name: 'mismatch'; scan: Verified }
  | { name: 'done'; scan: Verified; timeLabel: string; remaining: number; next: QueueEntry | null };

const PROBLEMS: Record<Exclude<ScanResult['result'], 'verified'>, string> = {
  invalid: 'That code isn’t a Kiddash pickup pass. Check the code and try again.',
  expired: 'Code expired. Ask the guardian to refresh their pickup pass.',
  not_approved: 'This guardian isn’t approved for this student. Check with the school office.',
  already_picked_up: 'This student already has a recorded pickup today.',
};

const asPerson = (scan: Verified): { student: Person; guardian: Person } => ({
  student: { name: scan.student.displayName, initials: scan.student.initials, avatarUrl: scan.student.avatarUrl, detail: scan.student.className },
  guardian: { name: scan.guardian.name, initials: scan.guardian.initials, avatarUrl: scan.guardian.avatarUrl, detail: `${scan.guardian.relation} · Authorized` },
});

/**
 * T05 → T07 · Pass → Identity → Handoff. Three separate, deliberate steps:
 * capturing a pass and matching a guardian never record a pickup on their own.
 */
export function ScanFlow({ open, onClose, suggested }: { open: boolean; onClose: () => void; suggested: QueueEntry | null }) {
  const [step, setStep] = useState<Step>({ name: 'scan' });
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { if (open) { setStep({ name: 'scan' }); setCode(''); setBusy(false); setError(null); } }, [open]);

  /** Runs one backend call with duplicate-submission protection. */
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try { await work(); } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  };

  const check = (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) { setStep({ name: 'scan', problem: 'Enter the code shown on the guardian’s pickup pass.' }); return; }
    run(async () => {
      const scan = await api.teacher.scanPass(code);
      setStep(scan.result === 'verified' ? { name: 'identity', scan, matched: false } : { name: 'scan', problem: PROBLEMS[scan.result] });
    });
  };

  const decide = (scan: Verified, matches: boolean) => run(async () => {
    await api.teacher.confirmIdentity(scan.verificationId, matches);
    setStep(matches ? { name: 'identity', scan, matched: true } : { name: 'mismatch', scan });
  });

  const handoff = (scan: Verified) => run(async () => {
    const { pickup, counts, nextInQueue } = await api.teacher.confirmHandoff(scan.verificationId);
    setStep({ name: 'done', scan, timeLabel: pickup.timeLabel, remaining: counts.remaining, next: nextInQueue });
  });

  const current = step.name === 'scan' ? 0 : step.name === 'done' ? 3 : step.name === 'identity' && step.matched ? 2 : 1;
  const useSuggested = () => { const c = suggested && api.dev.passCodeFor(suggested.student.id, suggested.guardian.id); if (c) setCode(c); };

  const child = step.name === 'scan' ? '' : step.scan.student.firstName;
  const { title, lead } =
    step.name === 'scan' ? { title: 'Scan pickup pass', lead: 'Ask the parent to show their pickup code.' }
    : step.name === 'mismatch' ? { title: 'Let’s check with school', lead: 'This person doesn’t match the pickup pass.' }
    : step.name === 'done' ? { title: `${child} is picked up.`, lead: `${step.scan.guardian.label} · Today, ${step.timeLabel}` }
    : step.matched ? { title: 'Confirm the handoff', lead: `Hand ${child} to ${step.scan.guardian.firstName}, then confirm below.` }
    : { title: 'Match the pickup', lead: 'Is this the person standing in front of you?' };

  return (
    <Dialog open={open} onClose={onClose} title={title} variant="sheet" closeLabel="Close and go back to pickup">
      <div className="kd-stack">
        <p className="kd-muted" style={{ margin: 0 }}>{lead}</p>
        <ProgressSteps label="Pickup steps" steps={['Pass', 'Identity', 'Handoff']} current={current} />
        {error && <Notice tone="warning" role="alert">{error}</Notice>}

        {step.name === 'scan' && (
          <form className="kd-stack" onSubmit={check} noValidate>
            <Scanner state={step.problem ? 'invalid' : 'ready'} message={step.problem ?? 'Camera scanning isn’t connected in this prototype. Enter the pass code below.'} />
            <Field label="Pickup pass code" error={step.problem}>
              {(p) => <Input {...p} value={code} onChange={(e) => setCode(e.target.value)} placeholder="KD-…" autoCapitalize="characters" autoComplete="off" />}
            </Field>
            {suggested && <TextLink onClick={useSuggested}>Use demo code for {suggested.student.displayName} (next at the gate)</TextLink>}
            <Button type="submit" loading={busy} loadingLabel="Checking…">Check code</Button>
          </form>
        )}

        {step.name === 'identity' && (
          <>
            <GuardianMatch {...asPerson(step.scan)} matched={step.matched} busy={busy && !step.matched} onMatch={() => decide(step.scan, true)} onMismatch={() => decide(step.scan, false)} />
            <Button variant="decision" disabled={!step.matched} loading={busy && step.matched} loadingLabel="Recording…" onClick={() => handoff(step.scan)}>Confirm handoff</Button>
            {step.matched
              ? <Button variant="outline" size="compact" disabled={busy} onClick={() => setStep({ name: 'identity', scan: step.scan, matched: false })}>Back to identity check</Button>
              : <p className="kd-type-caption kd-muted" style={{ margin: 0 }}>Swipe the pair, or tap a choice. The handoff is recorded only when you confirm it.</p>}
          </>
        )}

        {step.name === 'mismatch' && (
          <>
            <Notice tone="warning" role="alert"><strong>Keep {child} with you</strong><br />Ask the school office to verify this person before releasing {child}.</Notice>
            <Button variant="outline" onClick={() => { setStep({ name: 'scan' }); setCode(''); }}>Scan another pass</Button>
            <p className="kd-type-caption kd-muted" style={{ margin: 0 }}>Pickup has not been recorded.</p>
          </>
        )}

        {step.name === 'done' && (
          <>
            <Notice role="status"><strong>{step.remaining} {step.remaining === 1 ? 'child' : 'children'} still at school</strong><br />{child} has moved to pickup history. Parent location sharing has ended.</Notice>
            {step.next && <p style={{ margin: 0 }}><strong>Next: {step.next.student.displayName}</strong><br /><span className="kd-type-caption kd-muted">{step.next.guardian.name} · {step.next.waitingSince}</span></p>}
            <Button icon="scan" onClick={() => { setStep({ name: 'scan' }); setCode(''); }}>Scan pickup code</Button>
            <Button variant="outline" size="compact" onClick={onClose}>Back to pickup</Button>
          </>
        )}
      </div>
    </Dialog>
  );
}
