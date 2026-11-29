import { Link, Outlet, useMatches, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useApi } from '../api/useApi';
import {
  AppHeader,
  IconButton,
  MenuButton,
  ParentNav,
  TeacherNav,
  type ParentTab,
  type TeacherTab,
} from '../components';
import { AppShell } from './AppShell';
import type { RouteSpec } from './routes';
import { clearSession, DEFAULT_CLASS_ID } from './session';
import { TeacherClassProvider, useTeacherClass } from './TeacherClass';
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
  const { classId, setClassId } = useTeacherClass();
  const signOut = useSignOut();
  const { data } = useApi(() => api.teacher.me(), []);
  const classes = data?.classes ?? [];
  const current =
    classes.find((c) => c.id === classId)?.name ?? (classId === DEFAULT_CLASS_ID ? 'Grade 2' : '…');
  const byName = [...classes].sort((a, b) => a.name.localeCompare(b.name));
  return (
    <>
      <MenuButton
        label="Class and account"
        trigger={current}
        items={[
          ...byName.map((c) => ({
            key: c.id,
            label: c.name,
            checked: c.id === classId,
            onSelect: () => setClassId(c.id),
          })),
          { key: 'sign-out', label: 'Sign out', separated: true, onSelect: signOut },
        ]}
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
  return (
    <AppShell
      header={
        <AppHeader
          leading={tab ? undefined : <CloseButton home="/teacher" />}
          title={tab ? undefined : route?.title}
          trailing={tab ? <TeacherHeaderControls /> : undefined}
        />
      }
      nav={tab ? <TeacherNav current={tab} /> : undefined}
    >
      <Outlet />
    </AppShell>
  );
}

/** Wraps every /teacher/* route: header (class switcher, Demo badge), content, TeacherNav. */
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
  return (
    <AppShell
      header={
        <AppHeader
          leading={tab ? undefined : <CloseButton home="/parent" />}
          title={tab ? undefined : route?.title}
          trailing={tab ? <ParentHeaderControls /> : undefined}
        />
      }
      nav={tab ? <ParentNav current={tab} /> : undefined}
    >
      <Outlet />
    </AppShell>
  );
}
