import { useState, type ReactNode } from 'react';
import { api, errorMessage } from '@/api/client';
import { useApiQuery, type QueryState } from '@/api/useApiQuery';
import { Avatar, Button, Icon, Spinner, Text, TextLink } from '@/components/atoms';
import { EmptyState, List, ListRow, Notice, SearchField } from '@/components/molecules';
import { ArrivalQueue } from '@/components/organisms';

interface ViewProps {
  classId: string;
  onBack: () => void;
}

/** Shared frame for the screens behind the pickup board: back link, heading, then loading / error / content. */
function SubView<T>({ query, onBack, heading, subtitle, children }: { query: QueryState<T>; onBack: () => void; heading: (data: T) => string; subtitle?: string; children: (data: T) => ReactNode }) {
  return (
    <div className="kd-stack">
      <TextLink onClick={onBack} style={{ alignSelf: 'flex-start', paddingLeft: 0 }}><Icon name="back" />Back to pickup</TextLink>
      {query.error != null && <Notice tone="warning" role="alert">{errorMessage(query.error)}</Notice>}
      {query.data === undefined ? (
        query.loading && <div className="kd-row"><Spinner /> Loading…</div>
      ) : (
        <>
          <div>
            <Text as="h1" variant="heading">{heading(query.data)}</Text>
            {subtitle && <Text muted>{subtitle}</Text>}
          </div>
          {children(query.data)}
        </>
      )}
    </div>
  );
}

/** T02 · Families at the gate, in arrival order. */
export function QueueView({ classId, onBack }: ViewProps) {
  const query = useApiQuery(() => api.teacher.getArrivalQueue(classId), [classId]);
  return (
    <SubView query={query} onBack={onBack} heading={(d) => `${d.families.length} ${d.families.length === 1 ? 'family' : 'families'} at the gate`} subtitle={query.data ? `${query.data.gate} · Ordered by arrival time` : undefined}>
      {({ families }) => families.length === 0 ? <EmptyState title="No one at the gate yet" /> : (
        <>
          <ArrivalQueue entries={families.map((f) => ({ id: f.tripId, position: f.position, studentName: f.student.displayName, detail: `${f.guardian.name} · ${f.guardian.relation} · ${f.timeLabel}`, status: 'Arrived' }))} />
          <Notice><strong>Next: {families[0].student.displayName}</strong><br />Parent is waiting. Verify their pickup pass before the handoff.</Notice>
        </>
      )}
    </SubView>
  );
}

/** T03 · Children still in the school's care. */
export function RemainingView({ classId, onBack }: ViewProps) {
  const query = useApiQuery(() => api.teacher.getRemainingStudents(classId), [classId]);
  const [filter, setFilter] = useState('');
  return (
    <SubView query={query} onBack={onBack} heading={(d) => `${d.length} remaining`}>
      {(students) => {
        const q = filter.trim().toLowerCase();
        const shown = students.filter((s) => s.displayName.toLowerCase().includes(q));
        return (
          <>
            <SearchField label="Find a student" hideLabel placeholder="Find a student" value={filter} onChange={setFilter} />
            {students.length === 0 ? <EmptyState title="Everyone has been picked up" /> : shown.length === 0 ? <EmptyState title="No matching student">Check the spelling or use a different name.</EmptyState> : (
              <List label="Students still at school">
                {shown.map((s) => <ListRow key={s.id} leading={<Avatar initials={s.initials} src={s.avatarUrl} />} title={s.displayName} subtitle={s.statusLine} />)}
              </List>
            )}
          </>
        );
      }}
    </SubView>
  );
}

const LATEST = 4;

/** T04 + T21 · Recorded handoffs today, latest first. */
export function HistoryView({ classId, onBack }: ViewProps) {
  const query = useApiQuery(() => api.teacher.getPickupHistory({ classId }), [classId]);
  const [filter, setFilter] = useState('');
  const [showAll, setShowAll] = useState(false);
  return (
    <SubView query={query} onBack={onBack} heading={(d) => `${d.total} picked up`} subtitle="Today · Latest handoff first">
      {({ records }) => {
        const q = filter.trim().toLowerCase();
        const matching = records.filter((r) => `${r.student.displayName} ${r.guardian.name}`.toLowerCase().includes(q));
        const shown = showAll || q ? matching : matching.slice(0, LATEST);
        const earlier = matching.length - shown.length;
        return (
          <>
            <SearchField label="Search pickup history" hideLabel placeholder="Search pickup history" value={filter} onChange={setFilter} />
            {records.length === 0 ? <EmptyState title="No pickups recorded yet" /> : shown.length === 0 ? <EmptyState title="No matching pickup">Check the spelling or use a different name.</EmptyState> : (
              <List label="Pickups recorded today">
                {shown.map((r) => <ListRow key={r.id} leading={<Avatar initials={r.student.initials} src={r.student.avatarUrl} />} title={r.student.displayName} subtitle={r.line} trailing={<Icon name="check" alt="Completed" />} />)}
              </List>
            )}
            {earlier > 0 && <Button variant="outline" size="compact" onClick={() => setShowAll(true)}>View earlier {earlier} {earlier === 1 ? 'pickup' : 'pickups'}</Button>}
          </>
        );
      }}
    </SubView>
  );
}

/** E01 / T12 · Search by first or last name. */
export function SearchResults({ query: text, classId }: { query: string; classId: string }) {
  const query = useApiQuery(() => api.teacher.searchStudents(text, { classId, includePickedUp: true }), [text, classId]);
  return (
    <section className="kd-stack tight">
      <Text as="h2" variant="title">Students</Text>
      {query.error != null && <Notice tone="warning" role="alert">{errorMessage(query.error)}</Notice>}
      {query.data === undefined ? query.loading && <div className="kd-row"><Spinner /> Searching…</div> : query.data.results.length === 0 ? (
        <EmptyState title="No student found">Check the spelling or use a different name.</EmptyState>
      ) : (
        <List label="Search results">
          {query.data.results.map((s) => <ListRow key={s.id} leading={<Avatar initials={s.initials} src={s.avatarUrl} />} title={s.displayName} subtitle={`${s.className} · ${s.statusLine}`} />)}
        </List>
      )}
    </section>
  );
}
