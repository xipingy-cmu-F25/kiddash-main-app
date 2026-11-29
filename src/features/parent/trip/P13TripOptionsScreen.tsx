import { Navigate, useNavigate } from 'react-router-dom';
import { api } from '../../../api/client';
import { errorMessage } from '../../../api/errorMessage';
import { useApi } from '../../../api/useApi';
import {
  AppShell,
  ArrivalStatus,
  Button,
  Icon,
  Notice,
  OpenRow,
  ParentNav,
  Skeleton,
  Stack,
  Text,
  TextLink,
} from '../../../components';
import { ParentHeader } from '../ParentHeader';

/** `/parent/trip/options` — P13 · Trip options / sharing on (F 108-2674) and P14 · manual (F 108-2746). */
export function P13TripOptionsScreen() {
  const navigate = useNavigate();
  const today = useApi(() => api.parent.getToday(), []);
  const data = today.data;
  const trip = data?.trip?.status === 'active' ? data.trip : null;

  if (data && !trip) return <Navigate to="/parent" replace />;

  return (
    <AppShell header={<ParentHeader />} nav={<ParentNav current="Pickup" />}>
      <Stack>
        <TextLink flush to="/parent">
          <Icon name="back" />
          Back to pickup
        </TextLink>
        {today.error != null && (
          <Notice kind="warning" role="alert">
            {errorMessage(today.error)}
          </Notice>
        )}
        {!data || !trip ? (
          <>
            <Skeleton shape="title" label="Loading trip…" />
            <Skeleton shape="row" count={3} />
          </>
        ) : (
          <>
            <div>
              <Text as="h1" variant="heading">
                This pickup.
              </Text>
              <Text muted>{data.student.displayName} · Trip active</Text>
            </div>
            <Notice
              kind="info"
              title={trip.sharingLocation ? 'Location sharing is on' : 'Manual updates'}
            >
              <ArrivalStatus state={trip.sharingLocation ? 'sharing' : 'manual'} />
            </Notice>
            <OpenRow
              title={`Message ${data.teacher.name}`}
              subtitle={`About ${data.student.firstName}’s pickup`}
              onClick={() => navigate(`/parent/chat/${data.conversationId}`)}
            />
            <OpenRow
              title="Pickup history"
              subtitle="Confirmed handoffs"
              onClick={() => navigate('/parent/history')}
            />
            <Button variant="outline" onClick={() => navigate('/parent/trip/end')}>
              End trip
            </Button>
          </>
        )}
      </Stack>
    </AppShell>
  );
}
