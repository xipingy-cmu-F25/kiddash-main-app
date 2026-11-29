import { useState } from 'react';
import { api } from '../../../api/client';
import { errorMessage } from '../../../api/errorMessage';
import type { PickupView } from '../../../api/types';
import { useApi } from '../../../api/useApi';
import {
  AppShell,
  Avatar,
  Button,
  EmptyState,
  Icon,
  List,
  ListRow,
  Notice,
  SearchField,
  Skeleton,
  Stack,
  TeacherNav,
  Text,
  TextLink,
} from '../../../components';
import { TeacherHeader } from '../TeacherHeader';
import { useTeacherClass } from '../useTeacherClass';
import { BackLink } from './BackLink';

const LATEST = 4;

function Records({ records, label }: { records: PickupView[]; label: string }) {
  return (
    <List label={label}>
      {records.map((r) => (
        <ListRow
          key={r.id}
          leading={<Avatar initials={r.student.initials} src={r.student.avatarUrl} />}
          title={r.student.displayName}
          subtitle={r.line}
          trailing={<Icon name="check" alt="Handoff confirmed" />}
          to={`/teacher/history/${r.id}`}
        />
      ))}
    </List>
  );
}

/**
 * T04 · Pickup history (F 19-346) and T21 · Earlier pickups (F 32-1147) — `/teacher/history`.
 * The latest 4 handoffs first; “View earlier N pickups” shows the rest. Together they are every pickup today.
 */
export function T04HistoryScreen() {
  const { classId } = useTeacherClass();
  const [query, setQuery] = useState('');
  const [earlier, setEarlier] = useState(false);
  const searching = query.trim() !== '';
  const history = useApi(
    () =>
      api.teacher.getPickupHistory(
        searching
          ? { classId, query }
          : earlier
            ? { classId, offset: LATEST }
            : { classId, limit: LATEST },
      ),
    [classId, query, earlier],
  );
  const data = history.data;

  if (earlier && !searching) {
    return (
      <AppShell header={<TeacherHeader />} nav={<TeacherNav current="Pickup" />}>
        <Stack>
          <BackLink onClick={() => setEarlier(false)}>Back to latest pickups</BackLink>
          <Text as="h1" variant="heading">
            Earlier pickups
          </Text>
          {history.error != null && (
            <Notice kind="warning" role="alert">
              {errorMessage(history.error)}
            </Notice>
          )}
          {!data ? (
            <Skeleton shape="row" count={6} label="Loading earlier pickups…" />
          ) : (
            <Records records={data.records} label="Earlier pickups today" />
          )}
        </Stack>
      </AppShell>
    );
  }

  return (
    <AppShell header={<TeacherHeader />} nav={<TeacherNav current="Pickup" />}>
      <Stack>
        <BackLink />
        {history.error != null && (
          <Notice kind="warning" role="alert">
            {errorMessage(history.error)}
          </Notice>
        )}
        {!data ? (
          history.loading && (
            <>
              <Skeleton shape="title" label="Loading pickup history…" />
              <Skeleton shape="row" count={4} />
            </>
          )
        ) : (
          <>
            <div>
              <Text as="h1" variant="heading">
                {searching ? `${data.total} found` : `${data.total} picked up`}
              </Text>
              <Text muted>Today · Latest handoff first</Text>
            </div>
            <SearchField
              label="Search pickup history"
              hideLabel
              placeholder="Search pickup history"
              value={query}
              onChange={setQuery}
            />
            {data.records.length === 0 ? (
              searching ? (
                <EmptyState
                  title={`No matches for “${query.trim()}”`}
                  actions={<TextLink onClick={() => setQuery('')}>Clear search</TextLink>}
                >
                  Try a different spelling
                </EmptyState>
              ) : (
                <EmptyState title="No pickup has been recorded today." />
              )
            ) : (
              <Records records={data.records} label="Pickups recorded today" />
            )}
            {!searching && data.total > LATEST && (
              <Button variant="outline" size="compact" onClick={() => setEarlier(true)}>
                View earlier {data.total - LATEST} pickups
              </Button>
            )}
          </>
        )}
      </Stack>
    </AppShell>
  );
}
