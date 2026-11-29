import { List, ListRow } from '../ListRow/ListRow';

export interface ArrivalEntry {
  id: string;
  position: number;
  studentName: string;
  /** e.g. “David Han · Dad · 3:12 PM” */
  detail: string;
  /** Opens the student's details. */
  to?: string;
}

/** Families who checked in at the gate, in check-in order (never by ETA). */
export function ArrivalQueue({
  entries,
  label = 'Arrival order',
}: {
  entries: ArrivalEntry[];
  label?: string;
}) {
  return (
    <List ordered label={label}>
      {entries.map((e) => (
        <ListRow
          key={e.id}
          order={e.position}
          title={e.studentName}
          subtitle={e.detail}
          to={e.to}
        />
      ))}
    </List>
  );
}
