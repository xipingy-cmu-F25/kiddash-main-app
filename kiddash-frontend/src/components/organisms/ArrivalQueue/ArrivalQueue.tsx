import { Chip, type ChipTone } from '@/components/atoms';
import { List, ListRow } from '@/components/molecules';

export interface ArrivalEntry {
  id: string;
  position: number;
  studentName: string;
  /** e.g. "David Han · North gate · 3:14 PM" */
  detail: string;
  status: string;
  tone?: ChipTone;
}

/** Families at the gate, in the order they arrived. */
export function ArrivalQueue({ entries, label = 'Arrival order' }: { entries: ArrivalEntry[]; label?: string }) {
  return (
    <List ordered label={label}>
      {entries.map((e) => (
        <ListRow key={e.id} order={e.position} title={e.studentName} subtitle={e.detail} trailing={<Chip tone={e.tone ?? 'success'}>{e.status}</Chip>} />
      ))}
    </List>
  );
}
