import { useState } from 'react';
import { api } from '@/api/client';
import { Button, Logo, Select, Text } from '@/components/atoms';
import { Field, Notice, OpenRow } from '@/components/molecules';
import './HomePage.css';

/** Prototype launcher: pick a role, or reset the mock data to a named starting point. */
export function HomePage() {
  const scenarios = api.dev.scenarios();
  const [scenario, setScenario] = useState(() => api.dev.state().scenario);
  const [status, setStatus] = useState<string | null>(null);
  const go = (path: string) => { window.location.hash = path; };

  return (
    <main className="kd-home kd-stack loose">
      <Logo width={160} />
      <Text as="h1" variant="heading">Kiddash prototype</Text>
      <Text muted>Open the teacher and parent sides in two tabs. They share the same demo data, so an update on one side shows up on the other.</Text>

      <div className="kd-stack tight">
        <OpenRow icon="pickup" title="Teacher" subtitle="Ms. Chen · Grade 2 pickup board" onClick={() => go('#/teacher/pickup')} />
        <OpenRow icon="pin" title="Parent" subtitle="David Han · Justin’s pickup" onClick={() => go('#/parent/pickup')} />
        <OpenRow icon="menu" title="Style guide" subtitle="Tokens, atoms, molecules, organisms" onClick={() => go('#/styleguide')} />
      </div>

      <section className="kd-stack tight">
        <Text as="h2" variant="title">Demo data</Text>
        <Field label="Starting point" help="Resetting replaces the demo data in this browser.">
          {(p) => (
            <Select {...p} value={scenario} onChange={(e) => setScenario(e.target.value)}>
              {scenarios.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </Select>
          )}
        </Field>
        <Button variant="outline" size="compact" onClick={() => { api.dev.reset(scenario); setStatus(`Demo data reset. The clock starts again at 3:14 PM.`); }}>Reset demo data</Button>
        {status && <Notice role="status">{status}</Notice>}
      </section>
    </main>
  );
}
