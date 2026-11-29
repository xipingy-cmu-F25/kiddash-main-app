import { useState } from 'react';
import { api } from '../../../api/client';
import { useApi } from '../../../api/useApi';
import { ScrollScreen } from '../../../app/AppShell';
import { useTeacherClass } from '../../../app/TeacherClass';
import { Avatar, List, ListRow, SearchField, TextLink } from '../../../components';
import { ApiContent } from '../../shared/ScreenStates';
import styles from '../../shared/screen.module.css';

/** T03 · Still at school — F(19-223). Alphabetical roster with the API's status line. */
export function T03StillAtSchoolScreen() {
  const { classId } = useTeacherClass();
  const [query, setQuery] = useState('');
  const q = query.trim();
  const state = useApi(async () => {
    const [board, students] = await Promise.all([
      api.teacher.getPickupBoard(classId),
      q
        ? api.teacher.searchStudents(q, { classId }).then((r) => r.results)
        : api.teacher.getRemainingStudents(classId),
    ]);
    return { remaining: board.counts.remaining, students };
  }, [classId, q]);

  return (
    <ScrollScreen
      label="Still at school"
      top={
        <>
          <TextLink to="/teacher" className={styles.back}>
            ‹ Back to pickup
          </TextLink>
          <h1 className={styles.heading}>
            {state.data ? `${state.data.remaining} remaining` : 'Still at school'}
          </h1>
          <SearchField
            label="Search remaining students"
            hideLabel
            placeholder="Search remaining students"
            value={query}
            onChange={setQuery}
          />
        </>
      }
    >
      <ApiContent state={state} shapes={['row', 'row', 'row', 'row']}>
        {({ students }) =>
          students.length > 0 ? (
            <List label="Still at school">
              {students.map((student) => (
                <ListRow
                  key={student.id}
                  title={student.displayName}
                  subtitle={student.statusLine}
                  leading={<Avatar initials={student.initials} src={student.avatarUrl} />}
                  to={`/teacher/students/${student.id}`}
                />
              ))}
            </List>
          ) : (
            <p className={styles.text} role="status">
              No matches for “{q}”
            </p>
          )
        }
      </ApiContent>
    </ScrollScreen>
  );
}
