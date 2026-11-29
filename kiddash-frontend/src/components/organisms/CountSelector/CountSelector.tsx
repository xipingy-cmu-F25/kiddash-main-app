import { CountTile, type CountTone } from '@/components/molecules';
import './CountSelector.css';

export interface Counts {
  attention: number;
  pickedUp: number;
  remaining: number;
}

const TILES: Array<{ tone: CountTone; label: string }> = [
  { tone: 'attention', label: 'Attention' },
  { tone: 'pickedUp', label: 'Picked up' },
  { tone: 'remaining', label: 'Remaining' },
];

/**
 * Three count tiles that filter the list below.
 * Attention is a subset of Remaining: Picked up + Remaining is the class total. Never add Attention again.
 */
export function CountSelector({ counts, selected, onSelect }: { counts: Counts; selected: CountTone; onSelect: (tone: CountTone) => void }) {
  return (
    <div className="kd-metrics" role="group" aria-label="Filter students by pickup status">
      {TILES.map((t) => (
        <CountTile key={t.tone} tone={t.tone} label={t.label} value={counts[t.tone]} selected={selected === t.tone} onSelect={() => onSelect(t.tone)} />
      ))}
    </div>
  );
}
