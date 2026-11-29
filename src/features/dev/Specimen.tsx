import type { ReactNode } from 'react';
import { Text } from '../../components';
import { cx } from '../../utils/cx';
import styles from './ComponentsScreen.module.css';

/** A labelled box showing one component state. `phone` constrains it to the 354 px content width. */
export function Specimen({
  title,
  note,
  phone,
  children,
}: {
  title: string;
  note?: string;
  phone?: boolean;
  children: ReactNode;
}) {
  return (
    <article className={cx(styles.specimen, phone && styles.phone)}>
      <div className={styles.specimenTitle}>{title}</div>
      <div className={styles.specimenBody}>{children}</div>
      {note && <p className={styles.note}>{note}</p>}
    </article>
  );
}

export function Section({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.section}>
      <Text as="h2" variant="title">
        {title}
      </Text>
      {intro && <p>{intro}</p>}
      <div className={styles.grid}>{children}</div>
    </section>
  );
}
