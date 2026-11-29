import { useState } from 'react';
import { Logo, TextLink } from '@/components/atoms';
import { cx } from '@/utils/cx';
import { Atoms } from './Atoms';
import { Foundations } from './Foundations';
import { Molecules } from './Molecules';
import { Organisms } from './Organisms';
import './styleguide.css';

const TABS = [
  { key: 'foundations', label: 'Foundations', hint: 'Tokens: color, type, spacing, radius, elevation', view: Foundations },
  { key: 'atoms', label: 'Atoms', hint: 'Single-purpose elements', view: Atoms },
  { key: 'molecules', label: 'Molecules', hint: 'A few atoms doing one job', view: Molecules },
  { key: 'organisms', label: 'Organisms', hint: 'Sections of a screen', view: Organisms },
] as const;

/** Living style guide: every specimen is the real component the app screens use. */
export function StyleguidePage() {
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('foundations');
  const active = TABS.find((t) => t.key === tab)!;
  const View = active.view;
  return (
    <div className="sg">
      <header className="sg-header">
        <Logo width={128} />
        <div>
          <h1 className="kd-type-heading">Style guide</h1>
          <p className="kd-muted">Kiddash Design System v1.3, as React components.</p>
        </div>
        <TextLink href="#/">Back to prototype</TextLink>
      </header>
      <div className="sg-tabs" role="tablist" aria-label="Component level">
        {TABS.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={t.key === tab} className={cx('sg-tab', t.key === tab && 'current')} onClick={() => setTab(t.key)}>{t.label}</button>
        ))}
      </div>
      <main className="sg-main" role="tabpanel" aria-label={active.label}>
        <p className="kd-muted">{active.hint}</p>
        <View />
      </main>
    </div>
  );
}
