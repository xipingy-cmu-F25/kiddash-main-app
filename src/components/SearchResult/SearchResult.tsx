import { Avatar } from '../Avatar/Avatar';
import styles from './SearchResult.module.css';

export interface SearchResultProps {
  name: string;
  initials: string;
  avatarUrl?: string | null;
  /** Class and location, e.g. “Grade 2 · Playground”. */
  detail: string;
  onSelect: () => void;
}

export function SearchResult({ name, initials, avatarUrl, detail, onSelect }: SearchResultProps) {
  return (
    <button type="button" className={styles.result} onClick={onSelect}>
      <Avatar initials={initials} src={avatarUrl} />
      <span>
        <strong>{name}</strong>
        <small>{detail}</small>
      </span>
    </button>
  );
}
