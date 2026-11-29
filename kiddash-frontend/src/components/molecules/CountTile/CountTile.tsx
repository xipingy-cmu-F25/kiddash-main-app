import { cx } from '@/utils/cx';
import './CountTile.css';

export type CountTone = 'attention' | 'pickedUp' | 'remaining';

export interface CountTileProps {
  value: number;
  label: string;
  tone: CountTone;
  selected?: boolean;
  onSelect?: () => void;
}

/** A 48 px number with a 12 px label. Selected tiles are inset; the host filters its list. */
export function CountTile({ value, label, tone, selected = false, onSelect }: CountTileProps) {
  return (
    <button type="button" className={cx('kd-count', tone !== 'pickedUp' && tone)} aria-pressed={selected} onClick={onSelect}>
      <strong>{value}</strong>
      <span>{label}</span>
    </button>
  );
}
