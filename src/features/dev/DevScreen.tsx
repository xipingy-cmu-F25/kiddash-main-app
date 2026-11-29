import { useState, type ReactNode } from 'react';
import { ApiError, api, formatTime } from '../../api/client';
import type { ScenarioId } from '../../api/types';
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

/**
 * `/dev` — Demo controls (Figma “Teacher / Demo events” 169-9601, “Parent / Demo events” 168-3717).
 * Changes apply to every open tab at once (teacher and parent share the mock database).
 */
export function DevScreen() {
  const { settings, now, scenario, passCode } = useDevState();
  const [message, setMessage] = useState<{ tone: 'default' | 'warning'; text: string } | null>(
    null,
  );

  const run = (label: string, action: () => void) => {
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
      <h1 className={styles.title}>Demo controls</h1>
      <p className={styles.status}>
        Demo time {formatTime(now)} · Scenario <strong>{scenario}</strong>
        {settings.offline && (
          <>
            {' '}
            <Chip tone="warning">Offline</Chip>
          </>
        )}
      </p>
      <div aria-live="polite">{message && <Notice tone={message.tone}>{message.text}</Notice>}</div>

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

      <Section title="Open">
        <div className={styles.links}>
          <TextLink to="/teacher">Teacher · Ms. Chen</TextLink>
          <TextLink to="/parent">Parent · David Han</TextLink>
          <TextLink to="/dev/components">Component gallery</TextLink>
        </div>
        <p className={styles.help}>
          Tip: open the teacher and the parent in two tabs. Both update live.
        </p>
      </Section>
    </main>
  );
}
