import { useId, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api, type ApiError } from '../../../api/client';
import type { CampusMap as CampusMapData, StudentView } from '../../../api/types';
import { useApi } from '../../../api/useApi';
import { useTeacherClass } from '../../../app/TeacherClass';
import {
  Avatar,
  Button,
  CampusMap,
  DragSheet,
  IconButton,
  List,
  ListRow,
  SearchField,
  SHEET_HALF_RATIO,
  STALE_REPORT_MINUTES,
  type CampusMapArea,
  type SheetSnap,
} from '../../../components';
import { ErrorState, LoadingState, OfflineChip } from '../shared/ScreenStates';
import styles from '../shared/screen.module.css';
import m from './map.module.css';

/**
 * `/teacher/map` — one screen, three states over the illustrated campus (Xiping's M2 redesign):
 * - T11 · Campus map — F(19-897): huddles per area; tap an area or the gate → sheet lists them.
 * - `?q=` → T12 · Search results — F(19-994) or E01 · No matches — F(169-8346), in the sheet.
 * - `?student=` → T13 · Student located — F(19-1069): camera, ripple, pin, “Here’s Justin.”
 * Locations are staff reports, never GPS (product-spec §2 rule 6): every list and card says
 * who reported and when.
 */
export function T11CampusMapScreen() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q')?.trim() ?? '';
  const studentId = params.get('student');
  const { classId } = useTeacherClass();
  const titleId = useId();

  const map = useApi(() => api.teacher.getCampusMap(classId), [classId]);
  const located = useApi(
    () => (studentId ? api.teacher.getStudent(studentId) : Promise.resolve(null)),
    [studentId],
  );
  const search = useApi(
    () => (q ? api.teacher.searchStudents(q, { classId }) : Promise.resolve(null)),
    [q, classId],
  );

  const [area, setArea] = useState<string | null>(null);
  const [snap, setSnap] = useState<SheetSnap>(() => (q || studentId ? 'half' : 'peek'));
  const [query, setQuery] = useState(q);
  const [typing, setTyping] = useState(false);
  // Keep the field in step with the URL (back/forward, links from rows).
  const [urlQ, setUrlQ] = useState(q);
  if (urlQ !== q) {
    setUrlQ(q);
    setQuery(q);
  }

  const go = (next: Record<string, string>, nextSnap: SheetSnap) => {
    setArea(null);
    setTyping(false);
    setParams(next);
    setSnap(nextSnap);
  };
  const overview = () => {
    setQuery('');
    go({}, 'peek');
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = query.trim();
    if (next) go({ q: next }, 'half');
    else overview();
  };
  const selectArea = (id: string) => {
    if (area === id && !q && !studentId) {
      overview();
      return;
    }
    setQuery('');
    go({}, 'half');
    setArea(id);
  };

  const data = map.data;
  const located1 = studentId ? located.data : null;
  const where = located1?.student.location ?? null;
  const familyIds = new Set(data?.gate.families.map((f) => f.student.id));
  const suggestions =
    typing && data && query.trim()
      ? data.areas
          .flatMap((a) => a.students)
          .filter((s) =>
            `${s.firstName} ${s.lastName}`.toLowerCase().includes(query.trim().toLowerCase()),
          )
          .slice(0, 4)
      : [];

  const top = (
    <div className={m.top}>
      <form role="search" onSubmit={submit}>
        <SearchField
          label="Find a student"
          hideLabel
          placeholder="Find a student"
          autoComplete="off"
          enterKeyHint="search"
          value={query}
          onChange={(value) => {
            setQuery(value);
            setTyping(Boolean(value));
            if (!value && (q || studentId)) overview();
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setTyping(false);
          }}
        />
      </form>
      {suggestions.length > 0 && (
        <ul className={m.suggest} aria-label="Matching students">
          {suggestions.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className={m.suggestion}
                onClick={() => {
                  setQuery(`${s.firstName} ${s.lastName}`);
                  go({ student: s.id }, 'half');
                }}
              >
                <Avatar initials={s.initials} src={s.avatarUrl} />
                <span>
                  <b>
                    {s.firstName} {s.lastName}
                  </b>
                  <small>
                    {s.location?.name} · {s.location?.reportedLabel}
                  </small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  if (!data) {
    return (
      <div className={m.screen}>
        {top}
        <div className={m.pad}>
          {map.error ? (
            <ErrorState error={map.error} onRetry={map.reload} />
          ) : (
            <LoadingState shapes={['title', 'card', 'line']} />
          )}
        </div>
      </div>
    );
  }

  const areas: CampusMapArea[] = data.areas.map((a) => {
    const ages = a.students.map((s) => s.location?.ageMinutes ?? 0);
    return {
      id: a.id,
      name: a.name,
      count: a.count,
      oldestMinutes: ages.length ? Math.max(...ages) : null,
      people: a.students.map((s) => ({
        id: s.id,
        name: s.displayName,
        initials: s.initials,
        avatarUrl: s.avatarUrl,
        stale: (s.location?.ageMinutes ?? 0) >= STALE_REPORT_MINUTES,
        familyHere: familyIds.has(s.id),
      })),
    };
  });
  const noMatch = q && search.data?.total === 0 ? q : null;
  const found =
    located1 && where
      ? {
          personId: located1.student.id,
          title: located1.student.displayName,
          detail: ageText(where.reportedLabel, where.ageMinutes),
        }
      : null;

  let sheet;
  if (studentId) {
    sheet = (
      <StudentLocated
        titleId={titleId}
        state={located}
        gateName={data.gate.name}
        familyAtGate={
          located1
            ? data.gate.families.find((f) => f.student.id === located1.student.id)
            : undefined
        }
        onClose={overview}
      />
    );
  } else if (q) {
    sheet = (
      <SearchResults
        titleId={titleId}
        q={q}
        state={search}
        onClear={overview}
        onShow={(id) => go({ student: id }, 'half')}
      />
    );
  } else if (area === data.gate.id) {
    sheet = <GateSheet titleId={titleId} data={data} onClose={overview} />;
  } else if (area) {
    const selected = data.areas.find((a) => a.id === area);
    sheet = selected ? (
      <AreaSheet titleId={titleId} area={selected} familyIds={familyIds} onClose={overview} />
    ) : null;
  } else {
    sheet = <Overview titleId={titleId} data={data} familyIds={familyIds} onSelect={selectArea} />;
  }

  return (
    <div className={m.screen}>
      {top}
      <div className={m.stage}>
        <CampusMap
          areas={areas}
          gate={{
            id: data.gate.id,
            name: data.gate.name,
            count: data.atGateCount,
            people: data.gate.families.map((f) => ({
              id: f.tripId,
              initials: f.guardian.initials,
            })),
          }}
          selectedId={studentId || q ? null : area}
          found={found}
          onSelect={selectArea}
          shrugKey={noMatch}
          coverRatio={SHEET_HALF_RATIO}
        />
        <DragSheet snap={snap} onSnapChange={setSnap} labelledBy={titleId}>
          <OfflineChip error={map.error} />
          {sheet}
        </DragSheet>
      </div>
      <p className={styles.srOnly} role="status">
        {found
          ? `${found.title} is in the ${where?.name}. Reported at ${where?.reportedLabel}.`
          : ''}
      </p>
    </div>
  );
}

const ageText = (label: string, age: number) =>
  age >= STALE_REPORT_MINUTES ? `${label} · ${age} min ago` : label;

function reportLine(s: StudentView, familyHere: boolean) {
  const where = s.location;
  if (!where) return s.statusLine;
  const parts = [`Reported at ${where.reportedLabel} by ${where.reportedBy}`];
  if (where.ageMinutes >= STALE_REPORT_MINUTES) parts.push(`${where.ageMinutes} min ago`);
  if (familyHere) parts.push('Parent here');
  return parts.join(' · ');
}

function StudentRows({
  students,
  familyIds,
  label = 'Students',
}: {
  students: StudentView[];
  familyIds: Set<string>;
  label?: string;
}) {
  return (
    <List label={label}>
      {students.map((s) => (
        <ListRow
          key={s.id}
          title={s.displayName}
          subtitle={reportLine(s, familyIds.has(s.id))}
          leading={<Avatar initials={s.initials} src={s.avatarUrl} />}
          to={`/teacher/map?student=${s.id}`}
        />
      ))}
    </List>
  );
}

const honest = (
  <p className={styles.caption}>Locations are reported by staff. They aren’t live GPS.</p>
);

function Head({
  titleId,
  title,
  lead,
  onClose,
  closeLabel = 'Back to map',
  level = 2,
}: {
  titleId: string;
  title: string;
  lead?: string;
  onClose?: () => void;
  closeLabel?: string;
  level?: 1 | 2;
}) {
  const H = level === 1 ? 'h1' : 'h2';
  return (
    <div className={m.head}>
      <div className={styles.intro}>
        <H id={titleId} className={styles.title} tabIndex={-1}>
          {title}
        </H>
        {lead && <p className={styles.lead}>{lead}</p>}
      </div>
      {onClose && <IconButton icon="close" label={closeLabel} onClick={onClose} />}
    </div>
  );
}

function Overview({
  titleId,
  data,
  familyIds,
  onSelect,
}: {
  titleId: string;
  data: CampusMapData;
  familyIds: Set<string>;
  onSelect: (id: string) => void;
}) {
  return (
    <>
      <Head
        titleId={titleId}
        level={1}
        title="Where’s everyone?"
        lead={`${data.class.name} · Last reports at ${data.lastReportLabel}`}
      />
      <div className={m.chips} role="group" aria-label="Areas">
        {data.areas.map((a) => (
          <button key={a.id} type="button" className={m.chip} onClick={() => onSelect(a.id)}>
            {a.name} <b>{a.count}</b>
          </button>
        ))}
        <button
          type="button"
          className={`${m.chip} ${m.gateChip}`}
          onClick={() => onSelect(data.gate.id)}
        >
          {data.gate.name} <b>{data.atGateCount}</b>
        </button>
      </div>
      <p className={styles.text}>
        {data.total} students on campus. Area totals reflect the latest staff update. Tap a location
        or search a student.
      </p>
      {data.areas
        .filter((a) => a.count > 0)
        .map((a) => (
          <section key={a.id} className={styles.tight} aria-label={`${a.name} · ${a.count}`}>
            <h2 className={styles.eyebrow}>
              {a.name} · {a.count}
            </h2>
            <StudentRows students={a.students} familyIds={familyIds} label={a.name} />
          </section>
        ))}
      {honest}
    </>
  );
}

function AreaSheet({
  titleId,
  area,
  familyIds,
  onClose,
}: {
  titleId: string;
  area: CampusMapData['areas'][number];
  familyIds: Set<string>;
  onClose: () => void;
}) {
  const reports = area.students.map((s) => s.location).filter((l) => l !== null);
  const by = [...new Set(reports.map((l) => l.reportedBy))].join(', ');
  const oldest = reports.length ? Math.max(...reports.map((l) => l.ageMinutes)) : 0;
  const latest = reports
    .map((l) => l.reportedAt)
    .sort()
    .pop();
  const latestLabel = reports.find((l) => l.reportedAt === latest)?.reportedLabel;
  const lead = !reports.length
    ? undefined
    : oldest >= STALE_REPORT_MINUTES
      ? `Reported by ${by} · oldest ${oldest} min ago`
      : `Reported by ${by} at ${latestLabel}`;
  return (
    <>
      <Head
        titleId={titleId}
        title={`${area.name} · ${area.count}`}
        lead={lead}
        onClose={onClose}
      />
      {area.students.length > 0 ? (
        <StudentRows students={area.students} familyIds={familyIds} />
      ) : (
        <p className={styles.text}>No students reported here.</p>
      )}
      {honest}
    </>
  );
}

function GateSheet({
  titleId,
  data,
  onClose,
}: {
  titleId: string;
  data: CampusMapData;
  onClose: () => void;
}) {
  const n = data.atGateCount;
  return (
    <>
      <Head
        titleId={titleId}
        title={`${data.gate.name} · ${n} ${n === 1 ? 'family' : 'families'}`}
        lead="In arrival order"
        onClose={onClose}
      />
      {data.gate.families.length > 0 ? (
        <List ordered label="Arrival order">
          {data.gate.families.map((f) => (
            <ListRow
              key={f.tripId}
              variant="arrival"
              order={f.position}
              title={f.student.displayName}
              subtitle={`${f.guardian.name} · ${f.guardian.relation} · ${f.timeLabel}`}
              to={`/teacher/map?student=${f.student.id}`}
            />
          ))}
        </List>
      ) : (
        <p className={styles.text}>No families have checked in at the gate yet.</p>
      )}
    </>
  );
}

type Loaded<T> = { data: T | undefined; error: ApiError | undefined; reload: () => void };

function SearchResults({
  titleId,
  q,
  state,
  onClear,
  onShow,
}: {
  titleId: string;
  q: string;
  state: Loaded<{ total: number; results: StudentView[] } | null>;
  onClear: () => void;
  onShow: (id: string) => void;
}) {
  const navigate = useNavigate();
  if (state.error && !state.data)
    return (
      <ErrorState
        error={state.error}
        onRetry={state.reload}
        backTo="/teacher/map"
        backLabel="Back to map"
      />
    );
  if (!state.data) return <LoadingState shapes={['title', 'row']} />;
  const { total, results } = state.data;
  if (total === 0) {
    // E01 · No matches
    return (
      <div className={styles.stack} role="status">
        <Head
          titleId={titleId}
          level={1}
          title={`No matches for “${q}”`}
          lead="Try a different spelling"
        />
        <div className={styles.actions}>
          <Button variant="secondary" size="compact" onClick={onClear}>
            Clear search
          </Button>
          <Button variant="outline" size="compact" onClick={() => navigate('/teacher/remaining')}>
            View remaining students
          </Button>
        </div>
      </div>
    );
  }
  const first = results[0];
  return (
    <>
      <div role="status">
        <Head
          titleId={titleId}
          level={1}
          title={`${total} ${total === 1 ? 'student' : 'students'} found`}
          lead={`Results in ${first?.className ?? ''}`}
          onClose={onClear}
          closeLabel="Clear search"
        />
      </div>
      <List label="Students">
        {results.map((s) => (
          <ListRow
            key={s.id}
            title={s.displayName}
            subtitle={s.location?.text ?? s.statusLine}
            leading={<Avatar initials={s.initials} src={s.avatarUrl} />}
            to={`/teacher/map?student=${s.id}`}
          />
        ))}
      </List>
      {total === 1 && first && (
        <>
          {first.location && (
            <p className={styles.caption}>
              Location reported by {first.location.reportedBy} at {first.location.reportedLabel}.
            </p>
          )}
          <Button variant="secondary" icon="map" onClick={() => onShow(first.id)}>
            Show {first.firstName} on map
          </Button>
        </>
      )}
    </>
  );
}

function StudentLocated({
  titleId,
  state,
  familyAtGate,
  gateName,
  onClose,
}: {
  titleId: string;
  gateName: string;
  state: Loaded<Awaited<ReturnType<typeof api.teacher.getStudent>> | null>;
  familyAtGate: CampusMapData['gate']['families'][number] | undefined;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  if (state.error && !state.data)
    return (
      <ErrorState
        error={state.error}
        onRetry={state.reload}
        backTo="/teacher/map"
        backLabel="Back to map"
      />
    );
  if (!state.data) return <LoadingState shapes={['title', 'card']} />;
  const { student } = state.data;
  const where = student.location;
  return (
    <>
      <Head titleId={titleId} level={1} title={`Here’s ${student.firstName}.`} onClose={onClose} />
      <div className={m.found}>
        <Avatar
          size="large"
          initials={student.initials}
          src={student.avatarUrl}
          className={m.foundAvatar}
        />
        {where ? (
          <div className={styles.tight}>
            <p className={styles.subhead}>
              {student.displayName} · {where.text}
            </p>
            <p className={styles.caption}>
              Reported at {where.reportedLabel} · Not a live GPS location
            </p>
            {where.ageMinutes >= STALE_REPORT_MINUTES && (
              <p className={styles.caption}>
                This report is {where.ageMinutes} min old. Check with {where.reportedBy}.
              </p>
            )}
          </div>
        ) : (
          <p className={styles.text}>{student.displayName} is picked up.</p>
        )}
      </div>
      {familyAtGate && where && (
        <p className={m.family}>
          {familyAtGate.guardian.name} · {familyAtGate.guardian.relation} is at the {gateName}.{' '}
          {familyAtGate.waitingSince}.
        </p>
      )}
      <Button variant="secondary" onClick={() => navigate(`/teacher/students/${student.id}`)}>
        View student details
      </Button>
    </>
  );
}
