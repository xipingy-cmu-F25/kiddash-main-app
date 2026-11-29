import { useState } from 'react';
import { api, errorMessage } from '@/api/client';
import { useApiQuery } from '@/api/useApiQuery';
import { Button, Spinner, Text } from '@/components/atoms';
import { Notice } from '@/components/molecules';
import { AppHeader, BottomNav, PickupPass } from '@/components/organisms';
import { PhoneScreen } from '@/components/templates';
import { DemoLink } from '../shared/DemoLink';

/** P08 / P25 / P27 · The parent's pickup pass. */
export function ParentCodePage() {
  const pass = useApiQuery(() => api.parent.getPass(), []);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    setRefreshing(true);
    setError(null);
    try { await api.parent.refreshPass(); } catch (err) { setError(errorMessage(err)); } finally { setRefreshing(false); }
  };

  return (
    <PhoneScreen header={<AppHeader trailing={<DemoLink />} />} nav={<BottomNav role="parent" current="code" hrefFor={(key) => `#/parent/${key}`} />}>
      <div className="kd-stack loose">
        <div>
          <Text as="h1" variant="heading">Your pickup pass.</Text>
          {pass.data && <Text muted>{pass.data.student.displayName} · Today</Text>}
        </div>
        {(error ?? pass.error) != null && <Notice tone="warning" role="alert">{error ?? errorMessage(pass.error)}</Notice>}
        {!pass.data ? (
          pass.loading && <div className="kd-row"><Spinner /> Loading pass…</div>
        ) : (
          <>
            <PickupPass studentName={pass.data.student.displayName} guardianName={pass.data.guardian.name} code={pass.data.code} status={pass.data.status} detail={`Show this at the ${pass.data.gate}.`} />
            {pass.data.status !== 'active' && <Button loading={refreshing} loadingLabel="Refreshing…" onClick={refresh}>Get a new pass</Button>}
            <Text muted>Show this to the teacher. Pickup is recorded only after the handoff.</Text>
          </>
        )}
      </div>
    </PhoneScreen>
  );
}
