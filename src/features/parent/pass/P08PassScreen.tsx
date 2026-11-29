import { useState } from 'react';
import { api } from '../../../api/client';
import { errorMessage } from '../../../api/errorMessage';
import { useApi } from '../../../api/useApi';
import {
  AppShell,
  Button,
  Notice,
  ParentNav,
  PickupPass,
  Skeleton,
  Stack,
  Text,
  TextLink,
} from '../../../components';
import { ParentHeader } from '../ParentHeader';

/**
 * `/parent/pass` (My code tab).
 * P08 · Pickup pass (F 94-1797) · P27 / E07 · Refresh pickup pass (F 168-3657) · P25 · Pickup pass unavailable (F 108-3153).
 */
export function P08PassScreen() {
  const pass = useApi(() => api.parent.getPass(), []);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const data = pass.data;

  const refresh = async () => {
    setRefreshing(true);
    setError(null);
    try {
      await api.parent.refreshPass();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <AppShell header={<ParentHeader />} nav={<ParentNav current="My code" />}>
      {!data ? (
        pass.error != null ? (
          <Stack>
            <Text as="h1" variant="heading">
              Let’s get your pass.
            </Text>
            <Notice kind="warning" role="alert" title="Your pass couldn’t load.">
              Check your connection and try again.
            </Notice>
            <Button variant="secondary" onClick={pass.reload}>
              Try again
            </Button>
            <TextLink to="/parent">Back to pickup</TextLink>
          </Stack>
        ) : (
          <Stack>
            <Skeleton shape="title" label="Loading your pass…" />
            <Skeleton shape="card" count={2} />
          </Stack>
        )
      ) : data.status !== 'active' ? (
        <Stack>
          <div>
            <Text as="h1" variant="heading">
              Let’s get a new pass.
            </Text>
            <Text muted>{data.student.firstName}’s approved pickup details haven’t changed.</Text>
          </div>
          {error && (
            <Notice kind="warning" role="alert">
              {error}
            </Notice>
          )}
          <PickupPass
            guardianLabel={data.guardian.label}
            approval={`On ${data.student.firstName}’s approved pickup list`}
            code={data.code}
            status={data.status}
          />
          <Button
            variant="secondary"
            loading={refreshing}
            loadingLabel="Getting a new pass…"
            onClick={refresh}
          >
            Refresh pickup pass
          </Button>
        </Stack>
      ) : (
        <Stack>
          <div>
            <Text as="h1" variant="heading">
              Your pickup pass.
            </Text>
            <Text muted>
              {data.student.displayName} · Today · {data.gate}
            </Text>
          </div>
          <PickupPass
            guardianLabel={data.guardian.label}
            approval={`On ${data.student.firstName}’s approved pickup list`}
            code={data.code}
            status={data.status}
          />
          <Text muted>
            Show this to the teacher. Pickup is recorded only after the teacher confirms the
            handoff.
          </Text>
          <TextLink to="/parent">Back to pickup</TextLink>
        </Stack>
      )}
    </AppShell>
  );
}
