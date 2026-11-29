import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getLastRole, rememberRole, type DemoRole } from '../../app/session';
import { Avatar, Button, Logo, SegmentedControl, TextLink } from '../../components';
import styles from './StartScreen.module.css';

/** Demo accounts (product-spec §3.1). No password: the MVP is a demo on fictional data. */
const ACCOUNTS: Record<
  DemoRole,
  { heading: string; name: string; initials: string; detail: string; to: string }
> = {
  teacher: {
    heading: 'Sign in as a teacher',
    name: 'Ms. Chen',
    initials: 'MC',
    detail: 'Grade 2 · Kiddash Demo School',
    to: '/teacher',
  },
  parent: {
    heading: 'Sign in as a parent',
    name: 'David Han',
    initials: 'DH',
    detail: 'Dad of Justin H. · Grade 2',
    to: '/parent',
  },
};

/** `/` — login-style start page with Teacher / Parent variations (Q6). */
export function StartScreen() {
  const navigate = useNavigate();
  const [role, setRole] = useState<DemoRole>(getLastRole);
  const account = ACCOUNTS[role];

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
      <h1 className={styles.heading}>{account.heading}</h1>
      <div className={styles.account}>
        <Avatar initials={account.initials} />
        <div className={styles.accountText}>
          <p className={styles.name}>{account.name}</p>
          <p className={styles.detail}>{account.detail}</p>
        </div>
      </div>
      <Button
        variant="primary"
        fullWidth
        onClick={() => {
          rememberRole(role);
          void navigate(account.to);
        }}
      >
        Continue as {account.name}
      </Button>
      <p className={styles.footnote}>Demo accounts · fictional data</p>
      <TextLink to="/dev" className={styles.devLink}>
        Demo controls
      </TextLink>
    </main>
  );
}
