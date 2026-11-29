import { Avatar } from '@/components/atoms';
import './IdentityPair.css';

export interface Person {
  name: string;
  initials: string;
  avatarUrl?: string | null;
  /** e.g. "Grade 2" or "Dad · Authorized" */
  detail: string;
}

function Identity({ person }: { person: Person }) {
  return (
    <div>
      <Avatar initials={person.initials} src={person.avatarUrl} />
      <strong>{person.name}</strong>
      <small>{person.detail}</small>
    </div>
  );
}

/** Student + guardian, side by side. Both names stay visible. */
export function IdentityPair({ student, guardian }: { student: Person; guardian: Person }) {
  return (
    <div className="kd-identity">
      <Identity person={student} />
      <span aria-hidden="true">+</span>
      <Identity person={guardian} />
    </div>
  );
}
