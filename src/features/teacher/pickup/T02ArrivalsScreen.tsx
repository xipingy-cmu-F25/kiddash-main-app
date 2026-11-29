import { useNavigate } from 'react-router-dom';
import { api } from '../../../api/client';
import { errorMessage } from '../../../api/errorMessage';
import { useApi } from '../../../api/useApi';
import {
  AppShell,
  ArrivalQueue,
  Button,
  EmptyState,
  Notice,
  Skeleton,
  Stack,
  TeacherNav,
  Text,
} from '../../../components';
import { TeacherHeader } from '../TeacherHeader';
import { useTeacherClass } from '../useTeacherClass';
import { BackLink } from './BackLink';

/** T02 · Arrival order (F 19-134) — `/teacher/arrivals`. Only families who checked in at the gate, by check-in time. */
export function T02ArrivalsScreen() {
  const { classId } = useTeacherClass();
  const navigate = useNavigate();
  const queue = useApi(() => api.teacher.getArrivalQueue(classId), [classId]);
  const families = queue.data?.families;

  return (
    <AppShell
      header={<TeacherHeader />}
      action={
        <Button variant="scan" icon="scan" onClick={() => navigate('/teacher/scan')}>
          Scan pickup code
        </Button>
      }
      nav={<TeacherNav current="Pickup" />}
    >
      <Stack>
        <BackLink />
        {queue.error != null && (
          <Notice kind="warning" role="alert">
            {errorMessage(queue.error)}
          </Notice>
        )}
        {!queue.data || !families ? (
          queue.loading && (
            <>
              <Skeleton shape="title" label="Loading arrivals…" />
              <Skeleton shape="row" count={3} />
            </>
          )
        ) : (
          <>
            <div>
              <Text as="h1" variant="heading">
                {families.length} {families.length === 1 ? 'family' : 'families'} at the gate
              </Text>
              <Text muted>{queue.data.gate} · Ordered by arrival time</Text>
            </div>
            {families.length === 0 ? (
              <EmptyState title="No one is at the gate yet.">
                Families appear here when they check in.
              </EmptyState>
            ) : (
              <>
                <ArrivalQueue
                  entries={families.map((f) => ({
                    id: f.tripId,
                    position: f.position,
                    studentName: f.student.displayName,
                    detail: `${f.guardian.label} · ${f.timeLabel}`,
                    to: `/teacher/students/${f.student.id}`,
                  }))}
                />
                <Notice title={`Next: ${families[0]?.student.displayName ?? ''}`}>
                  Parent is waiting. Verify their pickup pass before the handoff.
                </Notice>
              </>
            )}
          </>
        )}
      </Stack>
    </AppShell>
  );
}
