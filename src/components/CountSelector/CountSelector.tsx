import { CountTile, type CountKind } from '../CountTile/CountTile';
import styles from './CountSelector.module.css';

export interface Counts {
  attention: number;
  pickedUp: number;
  remaining: number;
}

const TILES: Array<{ kind: CountKind; label: string }> = [
  { kind: 'attention', label: 'Attention' },
  { kind: 'pickedUp', label: 'Picked up' },
  { kind: 'remaining', label: 'Remaining' },
];

/**
 * The three count tiles, 3 across with a 12 px gap.
 * Attention is a subset of Remaining: Picked up + Remaining = class size.
 */
export function CountSelector({
  counts,
  selected,
  onSelect,
}: {
  counts: Counts;
  selected: CountKind;
  onSelect: (kind: CountKind) => void;
}) {
  return (
    <div className={styles.metrics} role="group" aria-label="Pickup counts">
      {TILES.map((t) => (
        <CountTile
          key={t.kind}
          kind={t.kind}
          label={t.label}
          count={counts[t.kind]}
          selected={selected === t.kind}
          onSelect={() => onSelect(t.kind)}
        />
      ))}
    </div>
  );
}
