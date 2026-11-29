import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell, Avatar, Button, Logo, Stack, Text, TextLink } from '../../components';
import styles from './StartScreen.module.css';

type Role = 'teacher' | 'parent';
const ROLE_KEY = 'kiddash:last-role';

const ACCOUNTS: Record<
  Role,
  { title: string; name: string; initials: string; detail: string; cta: string; to: string }
> = {
  teacher: {
    title: 'Sign in as a teacher',
    name: 'Ms. Chen',
    initials: 'MC',
    detail: 'Grade 2 · Kiddash Demo School',
    cta: 'Continue as Ms. Chen',
    to: '/teacher',
  },
  parent: {
    title: 'Sign in as a parent',
    name: 'David Han',
    initials: 'DH',
    detail: 'Dad of Justin H. · Grade 2',
    cta: 'Continue as David Han',
    to: '/parent',
  },
};

/** `/` — Start page (demo sign-in, product-spec §3.1). No real authentication and no password. */
export function StartScreen() {
  const navigate = useNavigate();
  // sessionStorage only remembers which tab to preselect; it holds no app data.
  const [role, setRole] = useState<Role>(() =>
    sessionStorage.getItem(ROLE_KEY) === 'parent' ? 'parent' : 'teacher',
  );
  const account = ACCOUNTS[role];
  const choose = (next: Role) => {
    setRole(next);
    sessionStorage.setItem(ROLE_KEY, next);
  };

  return (
    <AppShell
      action={
        <Button
          variant="primary"
          onClick={() => {
            sessionStorage.setItem(ROLE_KEY, role);
            navigate(account.to);
          }}
        >
          {account.cta}
        </Button>
      }
    >
      <Stack gap={32}>
        <Logo size="large" />
        <div className={styles.switch} role="tablist" aria-label="Choose a role">
          {(['teacher', 'parent'] as const).map((r) => (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={r === role}
              className={styles.option}
              onClick={() => choose(r)}
            >
              {r === 'teacher' ? 'Teacher' : 'Parent'}
            </button>
          ))}
        </div>
        <Stack role="tabpanel" aria-label={account.title}>
          <Text as="h1" variant="heading">
            {account.title}
          </Text>
          <div className={styles.account}>
            <Avatar initials={account.initials} tone={role === 'teacher' ? 'sky' : 'mist'} />
            <div>
              <Text variant="strong">{account.name}</Text>
              <Text variant="caption" muted>
                {account.detail}
              </Text>
            </div>
          </div>
          <Text variant="caption" muted>
            Demo accounts · fictional data
          </Text>
        </Stack>
        <TextLink flush to="/dev">
          Demo controls
        </TextLink>
      </Stack>
    </AppShell>
  );
}
