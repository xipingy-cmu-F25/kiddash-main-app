import { api } from '../../../api/client';
import { errorMessage } from '../../../api/errorMessage';
import { useApi } from '../../../api/useApi';
import {
  Avatar,
  EmptyState,
  List,
  ListRow,
  Notice,
  Skeleton,
  Stack,
  Text,
  TextLink,
} from '../../../components';

/** T12 results and E01 · No student found (F 169-8346), shown under a “Find a student” field. */
export function StudentSearchResults({
  query,
  classId,
  onClear,
  includePickedUp = true,
}: {
  query: string;
  classId: string;
  onClear: () => void;
  includePickedUp?: boolean;
}) {
  const search = useApi(
    () => api.teacher.searchStudents(query, { classId, includePickedUp }),
    [query, classId, includePickedUp],
  );
  if (search.error != null)
    return (
      <Notice kind="warning" role="alert">
        {errorMessage(search.error)}
      </Notice>
    );
  if (!search.data) return <Skeleton shape="row" count={3} label="Searching…" />;
  const { results, total } = search.data;
  if (total === 0) {
    return (
      <EmptyState
        title={`No matches for “${query.trim()}”`}
        actions={
          <>
            <TextLink onClick={onClear}>Clear search</TextLink>
            <TextLink to="/teacher/remaining">View remaining students</TextLink>
          </>
        }
      >
        Try a different spelling
      </EmptyState>
    );
  }
  return (
    <Stack gap={12}>
      <Text variant="strong" role="status">
        {total} {total === 1 ? 'student' : 'students'} found
      </Text>
      <List label="Search results">
        {results.map((s) => (
          <ListRow
            key={s.id}
            leading={<Avatar initials={s.initials} src={s.avatarUrl} />}
            title={s.displayName}
            subtitle={s.statusLine}
            to={`/teacher/students/${s.id}`}
          />
        ))}
      </List>
    </Stack>
  );
}
