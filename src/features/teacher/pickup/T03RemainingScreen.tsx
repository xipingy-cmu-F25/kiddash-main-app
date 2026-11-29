import { useState } from 'react';
import { api } from '../../../api/client';
import { errorMessage } from '../../../api/errorMessage';
import { useApi } from '../../../api/useApi';
import {
  AppShell,
  Avatar,
  EmptyState,
  List,
  ListRow,
  Notice,
  SearchField,
  Skeleton,
  Stack,
  TeacherNav,
  Text,
} from '../../../components';
import { TeacherHeader } from '../TeacherHeader';
import { useTeacherClass } from '../useTeacherClass';
import { BackLink } from './BackLink';
import { StudentSearchResults } from './StudentSearchResults';

/** T03 · Still at school (F 19-223) — `/teacher/remaining`. Alphabetical, with the status line from the API. */
export function T03RemainingScreen() {
  const { classId } = useTeacherClass();
  const students = useApi(() => api.teacher.getRemainingStudents(classId), [classId]);
  const [query, setQuery] = useState('');

  return (
    <AppShell header={<TeacherHeader />} nav={<TeacherNav current="Pickup" />}>
      <Stack>
        <BackLink />
        {students.error != null && (
          <Notice kind="warning" role="alert">
            {errorMessage(students.error)}
          </Notice>
        )}
        {!students.data ? (
          students.loading && (
            <>
              <Skeleton shape="title" label="Loading students…" />
              <Skeleton shape="row" count={6} />
            </>
          )
        ) : (
          <>
            <Text as="h1" variant="heading">
              {students.data.length} remaining
            </Text>
            <SearchField
              label="Find a student"
              hideLabel
              placeholder="Find a student"
              value={query}
              onChange={setQuery}
            />
            {query.trim() ? (
              <StudentSearchResults
                query={query}
                classId={classId}
                includePickedUp={false}
                onClear={() => setQuery('')}
              />
            ) : students.data.length === 0 ? (
              <EmptyState title="Everyone has been picked up.">
                No children remain in your care for this class.
              </EmptyState>
            ) : (
              <List label="Students still at school">
                {students.data.map((s) => (
                  <ListRow
                    key={s.id}
                    leading={<Avatar initials={s.initials} src={s.avatarUrl} />}
                    title={s.displayName}
                    subtitle={s.statusLine}
                    to={`/teacher/students/${s.id}`}
                  />
                ))}
              </List>
            )}
          </>
        )}
      </Stack>
    </AppShell>
  );
}
