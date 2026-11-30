import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import type { DemoAccount } from '../../api/types';
import { useApi } from '../../api/useApi';
import { getLastRole, rememberRole, type DemoRole } from '../../app/session';
import { Avatar, Button, Logo, SegmentedControl, TextLink } from '../../components';
import styles from './StartScreen.module.css';

const TEACHER = {
  name: 'Ms. Chen',
  initials: 'MC',
  avatarUrl: '/portraits/staff_chen.jpg',
  detail: 'Grade 2 · Kiddash Demo School',
};

/** Shown under each family so the presenter knows which account plays which step. */
const KIND_HINT: Record<DemoAccount['kind'], string | null> = {
  regular: null,
  late_time: 'Late pickup · by time',
  late_location: 'Late pickup · not sure when',
};

/**
 * `/` — login-style start page with Teacher / Parent variations (Q6). The Parent variation
 * lists the demo families (docs/demo-scenario.md §2); a phone signs in as one at a time.
 * No password: the MVP is a demo on fictional data.
 */
export function StartScreen() {
  const navigate = useNavigate();
  const [role, setRole] = useState<DemoRole>(getLastRole);
  const accounts = useApi(() => api.accounts(), []);
  const [guardianId, setGuardianId] = useState(() => api.signedInGuardian());
  const parent = accounts.data?.find((a) => a.id === guardianId) ?? accounts.data?.[0];

  const continueAs = () => {
    rememberRole(role);
    if (role === 'parent' && parent) api.signInAs(parent.id);
    void navigate(role === 'teacher' ? '/teacher' : '/parent');
  };

  return (
    <main className={styles.page}>
      <Logo className={styles.logo} />
      <SegmentedControl
        label="Sign in as"
        value={role}
        onChange={setRole}
        options={[
          { value: 'teacher', label: 'Teacher' },
          { value: 'parent', label: 'Parent' },
        ]}
      />
      <h1 className={styles.heading}>
        {role === 'teacher' ? 'Sign in as a teacher' : 'Sign in as a parent'}
      </h1>
      {role === 'teacher' ? (
        <div className={styles.account}>
          <Avatar initials={TEACHER.initials} src={TEACHER.avatarUrl} />
          <div className={styles.accountText}>
            <p className={styles.name}>{TEACHER.name}</p>
            <p className={styles.detail}>{TEACHER.detail}</p>
          </div>
        </div>
      ) : (
        <div className={styles.accounts} role="radiogroup" aria-label="Demo families">
          {(accounts.data ?? []).map((a) => {
            const checked = a.id === parent?.id;
            const hint = KIND_HINT[a.kind];
            return (
              <button
                key={a.id}
                type="button"
                role="radio"
                aria-checked={checked}
                className={styles.account}
                onClick={() => setGuardianId(a.id)}
              >
                <Avatar initials={a.initials} src={a.avatarUrl} />
                <span className={styles.accountText}>
                  <span className={styles.name}>{a.name}</span>
                  <span className={styles.detail}>{a.detail}</span>
                  {hint && <span className={styles.hint}>{hint}</span>}
                </span>
              </button>
            );
          })}
        </div>
      )}
      <Button
        variant="primary"
        fullWidth
        onClick={continueAs}
        disabled={role === 'parent' && !parent}
      >
        Continue as {role === 'teacher' ? TEACHER.name : (parent?.name ?? '…')}
      </Button>
      <p className={styles.footnote}>
        Demo accounts · fictional data ·{' '}
        {/* The portraits' licence asks for this visible credit (public/portraits/README.md). */}
        <a href="https://generated.photos" target="_blank" rel="noreferrer">
          Photos by Generated.Photos
        </a>
      </p>
      <TextLink to="/dev" className={styles.devLink}>
        Demo controls
      </TextLink>
    </main>
  );
}
