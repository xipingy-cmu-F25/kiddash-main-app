import { Avatar, Chip } from '@/components/atoms';
import './CampusMap.css';

export interface CampusMapProps {
  /** Up to four neutral areas. Only the selected student and place are highlighted. */
  areas: Array<{ id: string; name: string; count?: number }>;
  selected?: { name: string; initials: string; location: string } | null;
}

const SLOTS = ['one', 'two', 'three', 'four'];

/** Simplified campus surface built from staff reports, not live GPS. Give the student name outside the map as text too. */
export function CampusMap({ areas, selected }: CampusMapProps) {
  const label = selected ? `${selected.name} at ${selected.location}; other locations are neutral` : 'Campus overview with no student selected';
  return (
    <div className="kd-map" role="img" aria-label={label}>
      {areas.slice(0, 4).map((a, i) => (
        <div key={a.id} className={`kd-map-area ${SLOTS[i]}`}>{a.name}{a.count !== undefined && <b> · {a.count}</b>}</div>
      ))}
      {selected ? (
        <div className="kd-location">
          <Avatar initials={selected.initials} tone="sky" />
          <strong>{selected.name}</strong>
          <span>{selected.location}</span>
        </div>
      ) : (
        <Chip>No student selected</Chip>
      )}
    </div>
  );
}
