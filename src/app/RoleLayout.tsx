import { Link, Outlet, useMatches, useNavigate } from 'react-router-dom';
import {
  AppHeader,
  IconButton,
  MenuButton,
  ParentNav,
  TeacherNav,
  type ParentTab,
  type TeacherTab,
} from '../components';
import { useParentUnread } from '../features/parent/shared/useParentUnread';
import { ArrivalAlert } from '../features/teacher/shared/ArrivalAlert';
import { useTeacherActivity } from '../features/teacher/shared/useTeacherActivity';
import { AppShell } from './AppShell';
import type { RouteSpec } from './routes';
import { clearSession } from './session';
import { TeacherClassProvider } from './TeacherClass';
import styles from './RoleLayout.module.css';

/** The RouteSpec of the deepest matched route (set as `handle` in router.tsx). */
function useCurrentRoute(): RouteSpec | undefined {
  const matches = useMatches();
  for (let i = matches.length - 1; i >= 0; i -= 1) {
    const handle = matches[i]?.handle as { route?: RouteSpec } | undefined;
    if (handle?.route) return handle.route;
  }
  return undefined;
}

function useSignOut() {
  const navigate = useNavigate();
  return () => {
    clearSession();
    void navigate('/');
  };
}

/** Focused flows (nav hidden) get a Close (×) that returns to where the user came from. */
function CloseButton({ home }: { home: string }) {
  const navigate = useNavigate();
  return (
    <IconButton
      icon="close"
      label="Close"
      onClick={() => {
        if (window.history.state && (window.history.state as { idx?: number }).idx)
          void navigate(-1);
        else void navigate(home);
      }}
    />
  );
}

function TeacherHeaderControls() {
  const signOut = useSignOut();
  return (
    <>
      <MenuButton
        label="Account"
        trigger={<span className={styles.roleLabel}>TEACHER</span>}
        items={[{ key: 'sign-out', label: 'Sign out', onSelect: signOut }]}
      />
      <Link to="/dev" className={styles.demoBadge}>
        Demo
      </Link>
    </>
  );
}

function ParentHeaderControls() {
  const signOut = useSignOut();
  return (
    <MenuButton
      label="Account"
      trigger={<span className={styles.roleLabel}>PARENT</span>}
      items={[{ key: 'sign-out', label: 'Sign out', onSelect: signOut }]}
    />
  );
}

function TeacherShell() {
  const route = useCurrentRoute();
  const tab = route?.nav as TeacherTab | null | undefined;
  const activity = useTeacherActivity(route?.path === '/teacher');
  return (
    <AppShell
      header={
        <AppHeader
          leading={tab ? undefined : <CloseButton home="/teacher" />}
          title={tab ? undefined : route?.title}
          trailing={tab ? <TeacherHeaderControls /> : undefined}
        />
      }
      nav={
        tab ? (
          <>
            <ArrivalAlert arrivals={activity.newArrivals} onDismiss={activity.acknowledge} />
            <TeacherNav current={tab} badges={activity.badges} />
          </>
        ) : undefined
      }
    >
      <Outlet />
    </AppShell>
  );
}

/**
 * Wraps every /teacher/* route: header (“TEACHER” menu, Demo badge), content, TeacherNav with
 * counts, and the arrival alert shown on every tab except the Pickup board.
 */
export function TeacherLayout() {
  return (
    <TeacherClassProvider>
      <TeacherShell />
    </TeacherClassProvider>
  );
}

/** Wraps every /parent/* route: header (“PARENT” menu), content, ParentNav. */
export function ParentLayout() {
  const route = useCurrentRoute();
  const tab = route?.nav as ParentTab | null | undefined;
  const badges = useParentUnread();
  return (
    <AppShell
      header={
        <AppHeader
          leading={tab ? undefined : <CloseButton home="/parent" />}
          title={tab ? undefined : route?.title}
          trailing={tab ? <ParentHeaderControls /> : undefined}
        />
      }
      nav={tab ? <ParentNav current={tab} badges={badges} /> : undefined}
    >
      <Outlet />
    </AppShell>
  );
}
