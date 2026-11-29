import { cx } from '../../utils/cx';
import styles from './CountTile.module.css';

export type CountKind = 'attention' | 'pickedUp' | 'remaining';

export interface CountTileProps {
  kind: CountKind;
  /** Always the number from the API. Never computed in the UI. */
  count: number;
  label: string;
  selected?: boolean;
  onSelect?: () => void;
}

/** A 48 px numeral with a 12 px label. It is a button that opens or filters its list. */
export function CountTile({ kind, count, label, selected = false, onSelect }: CountTileProps) {
  return (
    <button
      type="button"
      className={cx(styles.tile, styles[kind])}
      aria-label={`${count} ${label}`}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <strong>{count}</strong>
      <span>{label}</span>
    </button>
  );
}
