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
  return (
    <button
      type="button"
      className={cx(styles.tile, styles[kind])}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <span className={styles.count}>{count}</span>{' '}
      <span className={styles.label}>{COUNT_LABELS[kind]}</span>
    </button>
  );
}

/** The three tiles, 3 across with a 12px gap. */
export function CountTiles({
  counts,
  selected,
  onSelect,
}: {
  counts: Record<CountKind, number>;
  selected?: CountKind;
  onSelect?: (kind: CountKind) => void;
}) {
  const kinds: CountKind[] = ['attention', 'pickedUp', 'remaining'];
  return (
    <div className={styles.group} role="group" aria-label="Pickup counts">
      {kinds.map((kind) => (
        <CountTile
          key={kind}
          kind={kind}
          count={counts[kind]}
          selected={selected === kind}
          onSelect={onSelect ? () => onSelect(kind) : undefined}
        />
      ))}
    </div>
  );
}
