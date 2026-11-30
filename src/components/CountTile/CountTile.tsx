import { useState } from 'react';
import { cx } from '../cx';
import { COUNT_LABELS, type CountKind } from './countLabels';
import styles from './CountTile.module.css';

export type { CountKind };

export interface CountTileProps {
  kind: CountKind;
  /** Always from the API (`counts`); never computed in the UI. */
  count: number;
  selected?: boolean;
  onSelect?: () => void;
}

/** 48px numeral + 12px label. A toggle button (`aria-pressed`) that filters or opens its list. */
export function CountTile({ kind, count, selected = false, onSelect }: CountTileProps) {
  // A new number hops once, so a recorded pickup is noticed without reading (not on first show).
  const [shown, setShown] = useState(count);
  const [changes, setChanges] = useState(0);
  if (shown !== count) {
    setShown(count);
    setChanges(changes + 1);
  }
  return (
    <button
      type="button"
      className={cx(styles.tile, styles[kind])}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <span key={changes} className={cx(styles.count, changes > 0 && styles.changed)}>
        {count}
      </span>{' '}
      <span className={styles.label}>{COUNT_LABELS[kind]}</span>
    </button>
  );
}

/** Three tiles, 3 across with a 12px gap. The demo board uses Not arrived · Arrived · Picked up. */
export function CountTiles({
  counts,
  selected,
  onSelect,
  kinds = ['attention', 'pickedUp', 'remaining'],
  label = 'Pickup counts',
}: {
  counts: Partial<Record<CountKind, number>>;
  selected?: CountKind;
  onSelect?: (kind: CountKind) => void;
  kinds?: CountKind[];
  label?: string;
}) {
  return (
    <div className={styles.group} role="group" aria-label={label}>
      {kinds.map((kind) => (
        <CountTile
          key={kind}
          kind={kind}
          count={counts[kind] ?? 0}
          selected={selected === kind}
          onSelect={onSelect ? () => onSelect(kind) : undefined}
        />
      ))}
    </div>
  );
}
