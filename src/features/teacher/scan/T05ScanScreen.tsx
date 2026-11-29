import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, ApiError } from '../../../api/client';
import { errorMessage } from '../../../api/errorMessage';
import type { IdentityResult, ScanResult } from '../../../api/types';
import { useApi } from '../../../api/useApi';
import {
  AppHeader,
  AppShell,
  Button,
  Chip,
  Field,
  GuardianMatch,
  IconButton,
  Input,
  Notice,
  Scanner,
  Stack,
  Text,
  TextLink,
  type Person,
} from '../../../components';
import type { PickupLocationState } from '../pickup/T01PickupScreen';
import { useTeacherClass } from '../useTeacherClass';

type Verified = Extract<ScanResult, { result: 'verified' }>;
type Step =
  | { name: 'scan' } // T05
  | { name: 'unusable' } // invalid / not approved
  | { name: 'expired'; scan: Extract<ScanResult, { result: 'expired' | 'not_approved' }> } // E03
  | { name: 'recorded'; scan: Extract<ScanResult, { result: 'already_picked_up' }> } // E06
  | { name: 'offline'; lastSync: string } // E04
  | { name: 'match'; scan: Verified } // T05a / T05b / T05c
  | { name: 'confirm'; scan: Verified } // T06
  | { name: 'mismatch'; scan: Verified; officePhone?: string }; // T08

/** The school office number from a mismatch result, when the backend gives one. */
function officePhone(result: IdentityResult): string | undefined {
  if (result.status !== 'mismatch') return undefined;
  const office = result.office as { phone?: unknown } | null;
  return typeof office?.phone === 'string' ? office.phone : undefined;
}

const people = (scan: Verified): { student: Person; guardian: Person } => ({
  student: {
    name: scan.student.displayName,
    initials: scan.student.initials,
    avatarUrl: scan.student.avatarUrl,
    detail: scan.student.className,
  },
  guardian: {
    name: scan.guardian.name,
    initials: scan.guardian.initials,
    avatarUrl: scan.guardian.avatarUrl,
    detail: `${scan.guardian.relation} · Authorized`,
  },
});

/**
 * `/teacher/scan` — one full-screen flow, nav hidden, × returns to Pickup.
 * T05 scan → T05a match (swipe = T05b / T05c) → T06 confirm → T07 on Pickup, or T08 on a mismatch.
 * Recovery: E03 expired, E04 offline, E06 already picked up.
 * Safety: scanning and matching never record a pickup. Only “Confirm handoff” does.
 */
export function T05ScanScreen() {
  const navigate = useNavigate();
  const { classId } = useTeacherClass();
  const board = useApi(() => api.teacher.getPickupBoard(classId), [classId]); // who is next, for the demo pass
  const [step, setStep] = useState<Step>({ name: 'scan' });
  const [code, setCode] = useState('');
  const [manual, setManual] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);

  const close = () => navigate('/teacher');
  const rescan = () => {
    setStep({ name: 'scan' });
    setCode('');
    setError(null);
    setFieldError(null);
  };

  /** One backend call at a time. Offline blocks verification and handoff (E04); it never guesses. */
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (err) {
      if (err instanceof ApiError && err.code === 'OFFLINE')
        setStep({ name: 'offline', lastSync: String(err.details.lastSyncLabel ?? '') });
      else if (err instanceof ApiError && err.code === 'ALREADY_PICKED_UP')
        navigate('/teacher/history');
      else setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const scan = (value: string) =>
    run(async () => {
      const res = await api.teacher.scanPass(value);
      if (res.result === 'verified') setStep({ name: 'match', scan: res });
      else if (res.result === 'already_picked_up') setStep({ name: 'recorded', scan: res });
      else if (res.result === 'expired') setStep({ name: 'expired', scan: res });
      else setStep({ name: 'unusable' });
    });

  const submitCode = (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      setFieldError('Enter the code shown under the parent’s pickup pass.');
      return;
    }
    setFieldError(null);
    scan(code);
  };

  const next = board.data?.nextInQueue ?? null;
  const useDemoPass = () => {
    const demo = next && api.dev.passCodeFor(next.student.id, next.guardian.id);
    if (demo) scan(demo);
  };

  const decide = (s: Verified, matches: boolean) =>
    run(async () => {
      const res = await api.teacher.confirmIdentity(s.verificationId, matches);
      setStep(
        matches
          ? { name: 'confirm', scan: s }
          : { name: 'mismatch', scan: s, officePhone: officePhone(res) },
      );
    });

  const handoff = (s: Verified) =>
    run(async () => {
      const { pickup } = await api.teacher.confirmHandoff(s.verificationId);
      const state: PickupLocationState = {
        handoff: {
          pickupId: pickup.id,
          childFirstName: pickup.student.firstName,
          guardianLabel: pickup.guardian.label,
          dayTimeLabel: pickup.dayTimeLabel,
        },
      };
      navigate('/teacher', { replace: true, state });
    });

  const header = (
    <AppHeader
      trailing={
        <IconButton icon="close" label="Close scanner and go back to pickup" onClick={close} />
      }
    />
  );
  const child = 'scan' in step ? step.scan.student.firstName : '';

  let title = 'Scan pickup pass';
  let lead = 'Ask the parent to show their pickup code.';
  if (step.name === 'match') {
    title = 'Match the pickup';
    lead = 'Is this the person standing in front of you?';
  }
  if (step.name === 'confirm') {
    title = 'Confirm the handoff';
    lead = `Hand ${child} to ${step.scan.guardian.firstName}, then confirm below.`;
  }
  if (step.name === 'mismatch') {
    title = 'Let’s check with school';
    lead = 'This person doesn’t match the pickup pass.';
  }
  if (step.name === 'expired') {
    title = 'Ask for a new pickup pass.';
    lead = 'No handoff recorded';
  }
  if (step.name === 'recorded') {
    title = `${child} is already picked up.`;
    lead = 'No duplicate handoff was created.';
  }
  if (step.name === 'offline') {
    title = 'We can’t verify this pickup yet.';
    lead = 'Keep the child with school until the connection is back.';
  }

  return (
    <AppShell header={header}>
      <Stack>
        {step.name === 'expired' && (
          <div>
            <Chip tone="attention">Pass expired</Chip>
          </div>
        )}
        {step.name === 'recorded' && (
          <div>
            <Chip tone="subtle">Already recorded</Chip>
          </div>
        )}
        {step.name === 'offline' && (
          <div>
            <Chip tone="attention">Offline · Last sync {step.lastSync}</Chip>
          </div>
        )}
        <div>
          <Text as="h1" variant="heading">
            {title}
          </Text>
          <Text muted>{lead}</Text>
        </div>
        {error && (
          <Notice kind="warning" role="alert">
            {error}
          </Notice>
        )}

        {(step.name === 'scan' || step.name === 'unusable') && (
          <>
            <Scanner state={step.name === 'unusable' ? 'invalid' : 'ready'} />
            {step.name === 'unusable' ? (
              <Notice kind="warning" role="alert" title="This pass can’t be used.">
                No handoff recorded. Ask the parent to open their pickup pass again, or check with
                the school office.
              </Notice>
            ) : (
              <div style={{ textAlign: 'center' }}>
                <Text variant="strong">Ready for their pickup pass</Text>
                <Text muted>The child and approved guardian will appear here after scanning.</Text>
              </div>
            )}
            {manual ? (
              <form onSubmit={submitCode} noValidate>
                <Stack gap={12}>
                  <Field
                    label="Pickup pass code"
                    help="The code is printed under the QR on the parent’s pass."
                    error={fieldError}
                  >
                    {(p) => (
                      <Input
                        {...p}
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="KD-…"
                        autoCapitalize="characters"
                        autoComplete="off"
                      />
                    )}
                  </Field>
                  <Button variant="secondary" type="submit" loading={busy} loadingLabel="Checking…">
                    Check code
                  </Button>
                </Stack>
              </form>
            ) : (
              <Button variant="outline" size="compact" onClick={() => setManual(true)}>
                Can’t scan? Get help
              </Button>
            )}
            {next && (
              <Button variant="outline" size="compact" disabled={busy} onClick={useDemoPass}>
                Use demo pass for {next.student.firstName}
              </Button>
            )}
            <Text variant="caption" muted style={{ textAlign: 'center' }}>
              Camera scanning isn’t connected yet. Enter the code, or use the demo pass.
            </Text>
          </>
        )}

        {step.name === 'match' && (
          <>
            <Scanner state="captured" />
            <GuardianMatch
              {...people(step.scan)}
              busy={busy}
              onMatch={() => decide(step.scan, true)}
              onMismatch={() => decide(step.scan, false)}
            />
          </>
        )}

        {step.name === 'confirm' && (
          <>
            <Scanner state="captured" />
            <GuardianMatch
              {...people(step.scan)}
              matched
              onMatch={() => {}}
              onMismatch={() => {}}
            />
            <Button
              variant="primary"
              loading={busy}
              loadingLabel="Saving…"
              onClick={() => handoff(step.scan)}
            >
              Confirm handoff
            </Button>
            <Button
              variant="outline"
              size="compact"
              disabled={busy}
              onClick={() => setStep({ name: 'match', scan: step.scan })}
            >
              Back to identity check
            </Button>
          </>
        )}

        {step.name === 'mismatch' && (
          <>
            <GuardianMatch
              {...people(step.scan)}
              readOnly
              note={`Keep ${child} with you while the school checks.`}
              onMatch={() => {}}
              onMismatch={() => {}}
            />
            <Notice kind="warning" role="alert" title={`Keep ${child} with you`}>
              Ask the school office to verify this person before releasing {child}.
            </Notice>
            {step.officePhone && (
              <Button
                variant="secondary"
                onClick={() => {
                  window.location.href = `tel:${step.officePhone!.replace(/[^\d+]/g, '')}`;
                }}
              >
                Contact school office
              </Button>
            )}
            <Button variant="outline" size="compact" onClick={rescan}>
              Scan another pass
            </Button>
            <Text variant="caption" muted style={{ textAlign: 'center' }}>
              Pickup has not been recorded.
            </Text>
          </>
        )}

        {step.name === 'expired' && (
          <>
            <Notice
              kind="warning"
              title={`${step.scan.student.displayName} · ${step.scan.guardian.label}`}
            >
              This pass has expired. The parent can get a new one from their My code tab.{' '}
              {step.scan.student.firstName} stays with you.
            </Notice>
            <Button variant="scan" icon="scan" onClick={rescan}>
              Scan again
            </Button>
            <Button variant="outline" size="compact" onClick={close}>
              Back to pickup
            </Button>
          </>
        )}

        {step.name === 'recorded' && (
          <>
            <Notice title={step.scan.pickup.line}>
              Confirmed by {step.scan.pickup.confirmedBy} · {step.scan.pickup.gate}
            </Notice>
            <Button variant="outline" onClick={() => navigate('/teacher/history')}>
              View pickup history
            </Button>
            <Button variant="scan" icon="scan" onClick={rescan}>
              Scan pickup code
            </Button>
          </>
        )}

        {step.name === 'offline' && (
          <>
            <Notice kind="warning" role="alert" title="Keep the child with school">
              Verification and handoff are paused while you’re offline. Nothing has been recorded.
            </Notice>
            <Button
              variant="secondary"
              loading={busy}
              loadingLabel="Reconnecting…"
              onClick={rescan}
            >
              Try reconnecting
            </Button>
            <TextLink onClick={close}>Back to pickup</TextLink>
          </>
        )}
      </Stack>
    </AppShell>
  );
}
