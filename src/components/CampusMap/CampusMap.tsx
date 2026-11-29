import { Avatar } from '../Avatar/Avatar';
import { Chip } from '../Chip/Chip';
import styles from './CampusMap.module.css';

export interface CampusMapProps {
  /** Areas from the API, with staff-reported counts. */
  areas: Array<{ id: string; name: string; count?: number }>;
  selected?: { name: string; initials: string; location: string } | null;
  /** Always shown, e.g. “Reported at 3:14 PM · Not a live GPS location”. */
  source: string;
}

const SLOTS = [styles.one, styles.two, styles.three, styles.four];

/** Simplified campus surface from staff reports. Only the selected student and place are highlighted. */
export function CampusMap({ areas, selected, source }: CampusMapProps) {
  const label = selected
    ? `${selected.name} at ${selected.location}; other locations are neutral`
    : 'Campus overview with no student selected';
  return (
    <figure className={styles.figure}>
      <div className={styles.map} role="img" aria-label={label}>
        {areas.slice(0, 4).map((a, i) => (
          <div key={a.id} className={`${styles.area} ${SLOTS[i]}`}>
            {a.name}
            {a.count !== undefined && <b> · {a.count}</b>}
          </div>
        ))}
        {selected ? (
          <div className={styles.location}>
            <Avatar initials={selected.initials} tone="sky" />
            <strong>{selected.name}</strong>
            <span>{selected.location}</span>
          </div>
        ) : (
          <Chip>No student selected</Chip>
        )}
      </div>
      <figcaption>{source}</figcaption>
    </figure>
  );
}
