import { useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ApiError, DEMO_SERVER, api, formatTime } from '../../api/client';
import type { ScenarioId, SyncStatus } from '../../api/types';
import { useSyncStatus } from '../../api/useSyncStatus';
import { Button, Chip, Notice, SegmentedControl, TextLink } from '../../components';
import { useDevState } from './useDevState';
import styles from './DevScreen.module.css';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.section} aria-labelledby={`dev-${title}`}>
      <h2 id={`dev-${title}`} className={styles.sectionTitle}>
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Shows whether this phone really shares the laptop's data right now. */
function SyncChip({ status }: { status: SyncStatus }) {
  if (status === 'connected') return <Chip tone="successSoft">Connected to the laptop</Chip>;
  if (status === 'disconnected') return <Chip tone="warning">Not connected to the laptop</Chip>;
  if (status === 'connecting') return <Chip>Connecting…</Chip>;
  return <Chip>This browser only</Chip>;
}

type Run = (label: string, action: () => void) => void;

/** The official demo's jumps (docs/demo-scenario.md §3), one button per step that needs one. */
const DIRECTOR: { label: string; step: string; action: () => void }[] = [
  {
    label: 'Reset to the official demo',
    step: 'Step 1 · 2:50 PM, everyone at school',
    action: () => api.dev.reset('official-demo'),
  },
  {
    label: 'Jump to dismissal (3:14 PM)',
    step: 'Steps 5–6 · map check, regular pickups',
    action: () => api.dev.setClock('15:14'),
  },
  {
    label: 'Jump to 3:35 PM',
    step: 'Step 7 · Sofia’s late time rings',
    action: () => api.dev.setClock('15:35'),
  },
  {
    label: '+5 min',
    step: 'Step 7 · after “5 more minutes”',
    action: () => api.dev.advanceClock(5),
  },
  {
    label: 'Claire enters the school zone',
    step: 'Step 8 · Oliver rings and joins Arrived',
    action: () => api.dev.enterSchoolZone('stu_oliver'),
  },
];

/**
 * `/dev` — Demo director for the official two-phone demo (docs/demo-scenario.md §3). The older
 * test controls (Figma “Teacher / Demo events” 169-9601, “Parent / Demo events” 168-3717) are
 * hidden; open `/dev?tools=all` to see them. Changes reach every phone on the demo server.
 */
export function DevScreen() {
  const { settings, now, scenario, passCode } = useDevState();
  const [params] = useSearchParams();
  const showTools = params.get('tools') === 'all';
  const sync = useSyncStatus();
  const [message, setMessage] = useState<{ tone: 'default' | 'warning'; text: string } | null>(
    null,
  );

  const run: Run = (label, action) => {
    try {
      action();
      setMessage({ tone: 'default', text: `${label}: done.` });
    } catch (error) {
      const text = error instanceof ApiError ? error.message : 'Something went wrong.';
      setMessage({ tone: 'warning', text: `${label}: ${text}` });
    }
  };

  return (
    <main className={styles.page}>
      <TextLink to="/">‹ Back to start</TextLink>
      <h1 className={styles.title}>Demo director</h1>
      <p className={styles.status}>
        Demo time <strong className={styles.clock}>{formatTime(now)}</strong>
        <SyncChip status={sync} />
        {settings.offline && <Chip tone="warning">Offline</Chip>}
      </p>
      <div aria-live="polite">{message && <Notice tone={message.tone}>{message.text}</Notice>}</div>

      <Section title="Official demo">
        <ul className={styles.list}>
          {DIRECTOR.map((d) => (
            <li key={d.label} className={styles.director}>
              <Button
                variant={d.label.startsWith('Reset') ? 'secondary' : 'outline'}
                size="compact"
                fullWidth
                onClick={() => run(d.label, d.action)}
              >
                {d.label}
              </Button>
              <span className={styles.help}>{d.step}</span>
            </li>
          ))}
        </ul>
        {!DEMO_SERVER && (
          <p className={styles.help}>
            For two phones, run <code>npm run demo</code> on the laptop and open its address on both
            phones.
          </p>
        )}
        {sync === 'disconnected' && (
          <p className={styles.help}>
            This phone can’t reach the laptop. Changes stay on this phone until it reconnects. Check
            that <code>npm run demo</code> is still running and both phones are on the same Wi‑Fi.
          </p>
        )}
      </Section>

      <Section title="Open">
        <div className={styles.links}>
          <TextLink to="/teacher">Teacher · Ms. Chen</TextLink>
          <TextLink to="/">Parent · choose a family</TextLink>
        </div>
      </Section>

      {showTools && (
        <TestTools run={run} settings={settings} scenario={scenario} passCode={passCode} />
      )}
    </main>
  );
}

/** The older scenario and event controls, kept for tests and teammates (`/dev?tools=all`). */
function TestTools({
  run,
  settings,
  scenario,
  passCode,
}: { run: Run } & Omit<ReturnType<typeof useDevState>, 'now'>) {
  return (
    <>
      <p className={styles.status}>
        Scenario <strong>{scenario}</strong>
      </p>

      <Section title="Scenario">
        <p className={styles.help}>Resets all demo data to a starting point from the Figma file.</p>
        <ul className={styles.list}>
          {api.dev.scenarios().map((s) => (
            <li key={s.id}>
              <Button
                variant={s.id === scenario ? 'secondary' : 'outline'}
                size="compact"
                fullWidth
                aria-pressed={s.id === scenario}
                onClick={() => run(`Reset to ${s.label}`, () => api.dev.reset(s.id as ScenarioId))}
              >
                {s.label}
              </Button>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Events">
        <div className={styles.grid}>
          <Button
            variant="outline"
            size="compact"
            onClick={() => run('Simulate approach', () => api.dev.simulateApproach())}
          >
            Parent about 2 min away
          </Button>
          <Button
            variant="outline"
            size="compact"
            onClick={() =>
              run('Move a student', () => api.dev.moveStudent('stu_noah', 'loc_library'))
            }
          >
            Noah reported in Library
          </Button>
          <Button
            variant="outline"
            size="compact"
            onClick={() =>
              run('Move a student', () => api.dev.moveStudent('stu_noah', 'loc_playground'))
            }
          >
            Noah back to Playground
          </Button>
          <Button
            variant="outline"
            size="compact"
            onClick={() => run('Expire pass', () => api.dev.expirePass())}
          >
            Expire Justin’s pass
          </Button>
          <Button
            variant="outline"
            size="compact"
            onClick={() => run('Advance clock', () => api.dev.advanceClock(5))}
          >
            Clock +5 min
          </Button>
          <Button
            variant="outline"
            size="compact"
            onClick={() => run('Advance clock', () => api.dev.advanceClock(15))}
          >
            Clock +15 min
          </Button>
        </div>
        <p className={styles.help}>
          Justin’s pass code: <code>{passCode ?? '—'}</code>
        </p>
      </Section>

      <Section title="Network">
        <SegmentedControl
          label="Connection"
          value={settings.offline ? 'offline' : 'online'}
          onChange={(v) => run('Connection', () => api.dev.setOffline(v === 'offline'))}
          options={[
            { value: 'online', label: 'Online' },
            { value: 'offline', label: 'Offline' },
          ]}
        />
        <SegmentedControl
          label="Response delay"
          value={String(settings.latencyMs)}
          onChange={(v) => run('Response delay', () => api.dev.setLatency(Number(v)))}
          options={[
            { value: '0', label: 'None' },
            { value: '250', label: '250 ms' },
            { value: '1500', label: '1.5 s' },
          ]}
        />
      </Section>

      <Section title="Permissions and features">
        <SegmentedControl
          label="Parent location access"
          value={settings.locationPermission === 'denied' ? 'denied' : 'granted'}
          onChange={(v) =>
            run('Location access', () => api.dev.setLocationPermission(v as 'granted' | 'denied'))
          }
          options={[
            { value: 'granted', label: 'Location allowed' },
            { value: 'denied', label: 'Location denied' },
          ]}
        />
        <SegmentedControl
          label="AI summary"
          value={settings.summaryAvailable ? 'on' : 'off'}
          onChange={(v) => run('AI summary', () => api.dev.setSummaryAvailable(v === 'on'))}
          options={[
            { value: 'on', label: 'Summary on' },
            { value: 'off', label: 'Summary off' },
          ]}
        />
      </Section>

      <Section title="More">
        <div className={styles.links}>
          <TextLink to="/dev/components">Component gallery</TextLink>
        </div>
        <p className={styles.help}>
          Tip: open the teacher and the parent in two tabs. Both update live.
        </p>
      </Section>
    </>
  );
}
