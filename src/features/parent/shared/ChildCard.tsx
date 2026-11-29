import type { StudentView } from '../../../api/types';
import { Avatar } from '../../../components';
import styles from './parent.module.css';

/** “Justin H. · Grade 2 · Ms. Chen · North gate”: the child a parent screen is about. */
export function ChildCard({
  student,
  teacher,
  gate,
}: {
  student: StudentView;
  teacher: string;
  gate: string;
}) {
  return (
    <div className={styles.child}>
      <Avatar initials={student.initials} src={student.avatarUrl} />
      <div className={styles.childText}>
        <p className={styles.childName}>{student.displayName}</p>
        <p className={styles.childDetail}>
          {student.className} · {teacher} · {gate}
        </p>
      </div>
    </div>
  );
}
