import { useCallback, useId, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, isApiError } from '../../../api/client';
import type { PickupView, ScanResult } from '../../../api/types';
import {
  BottomSheet,
  Button,
  Chip,
  GuardianMatch,
  IdentityPair,
  Notice,
  Scanner,
  haptic,
  type CameraStatus,
} from '../../../components';
import type { PickupFlash } from '../shared/pickupFlash';
import { guardianSummary, studentSummary } from '../../shared/people';
import styles from '../../shared/screen.module.css';

type Verified = Extract<ScanResult, { result: 'verified' }>;
type Office = { name: string; phone: string };

type Step =
  | { name: 'scan' }
  | { name: 'match'; scan: Verified }
  | { name: 'confirm'; scan: Verified }
  | { name: 'mismatch'; scan: Verified; guidance: string; office: Office | null }
  | { name: 'expired'; childName: string }
  | { name: 'already'; pickup: PickupView }
  | { name: 'unusable' }
  | { name: 'offline'; lastSync: string | null; childName: string | null; retry: () => void };

const asOffice = (value: unknown): Office | null =>
  value && typeof value === 'object' && 'phone' in value && 'name' in value
    ? { name: String(value.name), phone: String(value.phone) }
    : null;

const lastSyncOf = (error: unknown) => {
  const label = isApiError(error) ? error.details.lastSyncLabel : undefined;
  return typeof label === 'string' ? label : null;
};

/**
 * `/teacher/scan` — one full-screen flow (nav hidden, × in the header returns to the source):
 * T05 scan (real camera) → T05a match (T05b/T05c swipes) → T06 confirm → T07 on the Pickup tab.
 * Side paths: T08 mismatch, E02 camera off, E03 expired, E04 offline, E06 already picked up.
 * Only “Confirm handoff” records a pickup (product-spec §2 rule 1).
 */
export function T05ScanScreen() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>({ name: 'scan' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Polite live region for scan / verification / handoff results (design-system §10). */
  const [announcement, setAnnouncement] = useState('');
  /** Bumped to restart the camera (“Scan again”, “Open camera settings”). */
  const [cameraKey, setCameraKey] = useState(0);
  const [camera, setCamera] = useState<CameraStatus>('starting');
  const [helpOpen, setHelpOpen] = useState(false);

  const go = (next: Step, say: string) => {
    setStep(next);
    setAnnouncement(say);
    setError(null);
  };

  const restartScan = () => {
    setCameraKey((k) => k + 1);
    setCamera('starting');
    go({ name: 'scan' }, 'Ready to scan the next pickup code.');
  };

  const offline = (err: unknown, retry: () => void, childName: string | null) =>
    go(
      { name: 'offline', lastSync: lastSyncOf(err), childName, retry },
      'Offline. We can’t verify this pickup yet.',
    );

  const check = async (code: string) => {
    setBusy(true);
    setError(null);
    try {
      const scan = await api.teacher.scanPass(code);
      setHelpOpen(false);
      // A buzz in the hand: the teacher is looking at the family, not the phone.
      haptic(scan.result === 'verified' ? 'success' : 'warning');
      switch (scan.result) {
        case 'verified':
          go({ name: 'match', scan }, 'Pickup code verified. Check the child and guardian.');
          break;
        case 'expired':
          go({ name: 'expired', childName: scan.student.firstName }, 'Pass expired.');
          break;
        case 'already_picked_up':
          go(
            { name: 'already', pickup: scan.pickup },
            `${scan.student.firstName} is already picked up.`,
          );
          break;
        default:
          go({ name: 'unusable' }, 'This code can’t be used.');
      }
    } catch (err) {
      setHelpOpen(false);
      if (isApiError(err) && err.code === 'OFFLINE') offline(err, () => void check(code), null);
      else setError('We couldn’t check that code. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const decide = async (scan: Verified, matches: boolean) => {
    setBusy(true);
    try {
      const result = await api.teacher.confirmIdentity(scan.verificationId, matches);
      if (result.status !== 'matched') haptic('warning');
      if (result.status === 'matched') {
        go({ name: 'confirm', scan }, 'Identity checked. Confirm after the handoff.');
      } else {
        go(
          { name: 'mismatch', scan, guidance: result.guidance, office: asOffice(result.office) },
          'This person doesn’t match the pickup code. Pickup has not been recorded.',
        );
      }
    } catch (err) {
      if (isApiError(err) && err.code === 'OFFLINE')
        offline(err, () => go({ name: 'match', scan }, ''), scan.student.firstName);
      else setError('We couldn’t save that choice. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const handoff = async (scan: Verified) => {
    setBusy(true);
    try {
      const result = await api.teacher.confirmHandoff(scan.verificationId);
      haptic('success');
      const flash: PickupFlash = { kind: 'handoff', result };
      // Replace the scanner entry so Back doesn't reopen a finished flow.
      navigate('/teacher', { replace: true, state: { flash } });
    } catch (err) {
      setBusy(false);
      if (isApiError(err) && err.code === 'ALREADY_PICKED_UP') {
        const pickup = err.details.pickup as PickupView | undefined;
        if (pickup)
          go({ name: 'already', pickup }, `${scan.student.firstName} is already picked up.`);
        else setError('This pickup was already recorded.');
      } else if (isApiError(err) && err.code === 'OFFLINE') {
        offline(err, () => go({ name: 'confirm', scan }, ''), scan.student.firstName);
      } else {
        setError('The handoff wasn’t recorded. Try again.');
      }
    }
  };

  const onRead = useCallback((text: string) => {
    void check(text);
    // check() only uses state setters and the API; it is safe to keep the first instance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scanDemoPass = () => {
    const code = api.dev.passCodeFor('stu_justin');
    if (code) void check(code);
    else setError('The demo code isn’t available. Reset the scenario in Demo controls.');
  };

  const cameraOff = camera === 'blocked' || camera === 'unavailable';

  return (
    <div className={styles.stack}>
      <div className={styles.srOnly} aria-live="polite" role="status">
        {announcement}
      </div>

      {step.name === 'scan' && (
        <>
          <div className={styles.intro}>
            <h1 className={styles.heading}>Scan pickup code.</h1>
            <p className={styles.lead}>Ask the parent to show their pickup code.</p>
          </div>
          {cameraOff ? (
            <CameraOff
              onRetry={() => {
                setCamera('starting');
                setCameraKey((k) => k + 1);
              }}
              onBack={() => navigate('/teacher')}
            />
          ) : (
            <Scanner
              key={cameraKey}
              active={!busy && !helpOpen}
              onRead={onRead}
              onCameraStatus={setCamera}
              state={busy ? 'captured' : 'ready'}
            />
          )}
          <p className={styles.text}>
            Ready for their pickup code. The child and approved guardian will appear here after
            scanning.
          </p>
          {error && <Notice tone="warning" role="alert" title={error} />}
          <div className={styles.actions}>
            <Button variant="outline" size="compact" onClick={() => setHelpOpen(true)}>
              Can’t scan? Get help
            </Button>
            <Button
              variant="plain"
              size="compact"
              loading={busy}
              loadingLabel="Checking…"
              onClick={scanDemoPass}
            >
              Use demo code for Justin
            </Button>
          </div>
          <p className={styles.caption}>Camera is on only while this screen is open.</p>
          <ManualEntry
            open={helpOpen}
            busy={busy}
            error={error}
            onClose={() => setHelpOpen(false)}
            onCheck={(code) => void check(code)}
            onDemo={scanDemoPass}
          />
        </>
      )}

      {step.name === 'match' && (
        <>
          <h1 className={styles.heading}>Is this the person standing in front of you?</h1>
          <GuardianMatch
            student={studentSummary(step.scan.student)}
            guardian={guardianSummary(step.scan.guardian)}
            busy={busy}
            onMatch={() => void decide(step.scan, true)}
            onMismatch={() => void decide(step.scan, false)}
          />
          {error && <Notice tone="warning" role="alert" title={error} />}
        </>
      )}

      {step.name === 'confirm' && (
        <>
          <h1 className={styles.heading}>
            Hand {step.scan.student.firstName} to {step.scan.guardian.firstName}, then confirm
            below.
          </h1>
          <div className={styles.card}>
            <Chip tone="successSoft">✓ Identity checked</Chip>
            <IdentityPair
              student={studentSummary(step.scan.student)}
              guardian={guardianSummary(step.scan.guardian)}
            />
          </div>
          <p className={styles.caption}>Confirm below after the handoff.</p>
          {error && <Notice tone="warning" role="alert" title={error} />}
          <div className={styles.actions}>
            <Button
              variant="primary"
              loading={busy}
              loadingLabel="Recording…"
              onClick={() => void handoff(step.scan)}
            >
              Confirm handoff
            </Button>
            <Button
              variant="outline"
              size="compact"
              disabled={busy}
              onClick={() => go({ name: 'match', scan: step.scan }, '')}
            >
              Back to identity check
            </Button>
          </div>
        </>
      )}

      {step.name === 'mismatch' && (
        <>
          <div className={styles.intro}>
            <h1 className={styles.heading}>Let’s check with school</h1>
            <p className={styles.lead}>This person doesn’t match the pickup code.</p>
          </div>
          {/* Child + guardian stay together on screen while the school checks (product-spec §2.3). */}
          <div className={styles.card}>
            <Chip>Pickup code verified</Chip>
            <IdentityPair
              student={studentSummary(step.scan.student)}
              guardian={guardianSummary(step.scan.guardian)}
            />
            <p className={styles.caption}>{step.guidance}</p>
          </div>
          <Notice tone="warning" title={`Keep ${step.scan.student.firstName} with you`}>
            Ask the school office to verify this person before releasing{' '}
            {step.scan.student.firstName}.
          </Notice>
          <div className={styles.actions}>
            {step.office && (
              <Button
                variant="secondary"
                onClick={() => {
                  if (step.office)
                    window.location.href = `tel:${step.office.phone.replace(/[^\d+]/g, '')}`;
                }}
              >
                Contact school office
              </Button>
            )}
            {step.office && (
              <p className={styles.caption}>
                {step.office.name} · {step.office.phone}
              </p>
            )}
            <Button variant="outline" size="compact" onClick={restartScan}>
              Scan another pass
            </Button>
          </div>
          <p className={styles.caption}>Pickup has not been recorded.</p>
        </>
      )}

      {step.name === 'expired' && (
        <>
          <Chip tone="warning">Pass expired</Chip>
          <h1 className={styles.heading}>Ask for a new pickup code.</h1>
          <p className={styles.text}>
            No handoff recorded. {step.childName} stays with you until a valid pass is scanned.
          </p>
          <div className={styles.actions}>
            <Button variant="secondary" onClick={restartScan}>
              Scan again
            </Button>
            <Button variant="outline" size="compact" onClick={() => navigate('/teacher')}>
              Back to pickup
            </Button>
          </div>
        </>
      )}

      {step.name === 'already' && (
        <>
          <Chip tone="info">Already recorded</Chip>
          <h1 className={styles.heading}>{step.pickup.student.firstName} is already picked up.</h1>
          <p className={styles.text}>No duplicate handoff was created.</p>
          <p className={styles.lead}>
            Confirmed by {step.pickup.confirmedBy} · {step.pickup.dayTimeLabel}
          </p>
          <div className={styles.actions}>
            <Button variant="secondary" onClick={() => navigate('/teacher/history')}>
              View pickup history
            </Button>
            <Button variant="scan" icon="scan" onClick={restartScan}>
              Scan pickup code
            </Button>
          </div>
        </>
      )}

      {step.name === 'unusable' && (
        <>
          <h1 className={styles.heading}>This code can’t be used.</h1>
          <Notice tone="warning" title="Pickup has not been recorded.">
            <p>Ask the parent to check their pickup code, or contact the school office.</p>
          </Notice>
          <div className={styles.actions}>
            <Button variant="secondary" onClick={restartScan}>
              Scan another pass
            </Button>
            <Button variant="outline" size="compact" onClick={() => navigate('/teacher')}>
              Back to pickup
            </Button>
          </div>
        </>
      )}

      {step.name === 'offline' && (
        <>
          <Chip tone="warning">
            {step.lastSync ? `Offline · Last sync ${step.lastSync}` : 'Offline'}
          </Chip>
          <h1 className={styles.heading}>We can’t verify this pickup yet.</h1>
          <Notice tone="warning" title={`Keep ${step.childName ?? 'the child'} with school.`}>
            <p>Nothing is recorded while you’re offline. Try again when you’re reconnected.</p>
          </Notice>
          <div className={styles.actions}>
            <Button variant="secondary" onClick={step.retry}>
              Try reconnecting
            </Button>
            <Button variant="outline" size="compact" onClick={() => navigate('/teacher')}>
              Back to pickup
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

/** E02 · Camera blocked — F(169-8408). Manual entry and the demo code still work below it. */
function CameraOff({ onRetry, onBack }: { onRetry: () => void; onBack: () => void }) {
  return (
    <div className={styles.subtleCard} role="alert">
      <Chip tone="warning">Camera access is off</Chip>
      <h2 className={styles.title}>Turn on the camera to scan.</h2>
      <p className={styles.text}>
        Allow camera access for this site in your browser settings, then try again. No photo is
        saved.
      </p>
      <div className={styles.actions}>
        <Button variant="secondary" size="compact" onClick={onRetry}>
          Open camera settings
        </Button>
        <Button variant="outline" size="compact" onClick={onBack}>
          Back to pickup
        </Button>
      </div>
    </div>
  );
}

/** “Can’t scan? Get help” — F(140-4096) / F(140-4109): type the code shown under the QR. */
function ManualEntry({
  open,
  busy,
  error,
  onClose,
  onCheck,
  onDemo,
}: {
  open: boolean;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onCheck: (code: string) => void;
  onDemo: () => void;
}) {
  const id = useId();
  const [code, setCode] = useState('');
  const [missing, setMissing] = useState(false);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!code.trim()) {
      setMissing(true);
      return;
    }
    setMissing(false);
    onCheck(code);
  };
  return (
    <BottomSheet open={open} onClose={onClose} title="Can’t scan? Get help" closeLabel="Close">
      <form className={styles.stack} onSubmit={submit} noValidate>
        <p className={styles.text}>
          Type the code shown under the parent’s QR code. It looks like KD-ABC-DEF-1.
        </p>
        <div className={styles.tight}>
          <label htmlFor={id} className={styles.label}>
            Pickup code
          </label>
          <input
            id={id}
            className={styles.input}
            value={code}
            onChange={(event) => setCode(event.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-invalid={missing || undefined}
          />
        </div>
        {missing && <Notice tone="warning" role="alert" title="Enter the pickup code." />}
        {error && <Notice tone="warning" role="alert" title={error} />}
        <Button type="submit" variant="secondary" loading={busy} loadingLabel="Checking…">
          Check code
        </Button>
        <Button variant="plain" size="compact" disabled={busy} onClick={onDemo}>
          Use demo code for Justin
        </Button>
      </form>
    </BottomSheet>
  );
}
