import { useState } from 'react';
import { api } from '../../api/client';
import { useApi } from '../../api/useApi';
import {
  AppShell,
  Button,
  Choice,
  Field,
  Logo,
  Notice,
  Select,
  Stack,
  Text,
  TextLink,
} from '../../components';

/** `/dev` — Demo controls: every `api.dev` switch, plus scenario reset. Changes show up in both roles' tabs. */
export function DevScreen() {
  const scenarios = api.dev.scenarios();
  const [scenario, setScenario] = useState(() => api.dev.state().scenario);
  const [status, setStatus] = useState<string | null>(null);
  // Re-reads the settings whenever anything changes, including from another tab.
  const settings = useApi(async () => api.dev.settings(), []).data ?? api.dev.settings();

  const act = (message: string, work: () => void) => {
    try {
      work();
      setStatus(message);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'That didn’t work.');
    }
  };

  return (
    <AppShell>
      <Stack gap={24}>
        <Logo />
        <div>
          <Text as="h1" variant="heading">
            Demo controls
          </Text>
          <Text muted>
            Fictional data. Open a teacher tab and a parent tab side by side; both update live.
          </Text>
        </div>
        {status && <Notice role="status">{status}</Notice>}

        <Stack as="section" gap={12}>
          <Text as="h2" variant="title">
            Scenario
          </Text>
          <Field
            label="Starting point"
            help="Resetting replaces the demo data in this browser. The clock restarts at 3:14 PM."
          >
            {(p) => (
              <Select {...p} value={scenario} onChange={(e) => setScenario(e.target.value)}>
                {scenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Button
            variant="secondary"
            size="compact"
            onClick={() => act('Scenario reset.', () => api.dev.reset(scenario))}
          >
            Reset scenario
          </Button>
        </Stack>

        <Stack as="section" gap={4}>
          <Text as="h2" variant="title">
            Conditions
          </Text>
          <Choice checked={settings.offline} onChange={(e) => api.dev.setOffline(e.target.checked)}>
            Go offline
          </Choice>
          <Choice
            checked={settings.locationPermission === 'denied'}
            onChange={(e) => api.dev.setLocationPermission(e.target.checked ? 'denied' : 'granted')}
          >
            Deny location access
          </Choice>
          <Choice
            checked={!settings.summaryAvailable}
            onChange={(e) => api.dev.setSummaryAvailable(!e.target.checked)}
          >
            Turn AI summary off
          </Choice>
        </Stack>

        <Stack as="section" gap={12}>
          <Text as="h2" variant="title">
            Events
          </Text>
          <Button
            variant="outline"
            size="compact"
            onClick={() =>
              act('Justin’s dad is about 2 minutes away.', () =>
                api.dev.simulateApproach('stu_justin', 2),
              )
            }
          >
            Simulate approach (Justin’s dad, 2 min)
          </Button>
          <Button
            variant="outline"
            size="compact"
            onClick={() =>
              act('Justin’s pickup pass has expired.', () => api.dev.expirePass('stu_justin'))
            }
          >
            Expire Justin’s pickup pass
          </Button>
          <Button
            variant="outline"
            size="compact"
            onClick={() =>
              act('The demo clock moved forward 5 minutes.', () => api.dev.advanceClock(5))
            }
          >
            Advance clock 5 minutes
          </Button>
        </Stack>

        <Stack direction="row" gap={8} wrap>
          <TextLink to="/teacher">Teacher</TextLink>
          <TextLink to="/parent">Parent</TextLink>
          <TextLink to="/dev/components">Components</TextLink>
          <TextLink to="/">Start page</TextLink>
        </Stack>
      </Stack>
    </AppShell>
  );
}
