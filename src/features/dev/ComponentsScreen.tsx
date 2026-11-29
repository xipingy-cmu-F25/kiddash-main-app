import { useState } from 'react';
import { Logo, Text, TextLink } from '../../components';
import { Compositions } from './Compositions';
import styles from './ComponentsScreen.module.css';
import { Elements } from './Elements';
import { Foundations } from './Foundations';
import { Sections } from './Sections';

// Smallest to largest: tokens → single elements → small compositions → sections of a screen.
const TABS = [
  {
    key: 'foundations',
    label: 'Foundations',
    hint: 'Tokens from design/tokens.css: color, type, spacing, radius, elevation.',
    view: Foundations,
  },
  {
    key: 'elements',
    label: 'Elements',
    hint: 'Atoms: one job each, nothing smaller to reuse.',
    view: Elements,
  },
  {
    key: 'compositions',
    label: 'Compositions',
    hint: 'Molecules: a few elements doing one job.',
    view: Compositions,
  },
  {
    key: 'sections',
    label: 'Sections',
    hint: 'Organisms: whole sections of a screen.',
    view: Sections,
  },
] as const;

/** `/dev/components` — the living style guide: every shared component in every state, used for visual review. */
export function ComponentsScreen() {
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('foundations');
  const active = TABS.find((t) => t.key === tab)!;
  const View = active.view;
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Logo />
        <div>
          <Text as="h1" variant="heading">
            Components
          </Text>
          <Text muted>Every shared component in every state.</Text>
        </div>
        <TextLink to="/dev">Demo controls</TextLink>
      </header>
      <div className={styles.tabs} role="tablist" aria-label="Component level">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={t.key === tab}
            className={styles.tab}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <main role="tabpanel" aria-label={active.label}>
        <Text muted>{active.hint}</Text>
        <View />
      </main>
    </div>
  );
}
