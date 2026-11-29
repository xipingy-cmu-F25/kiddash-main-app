import type { ReactNode } from 'react';
import { TextLink } from '../TextLink/TextLink';
import styles from './SummaryCard.module.css';

export interface SummaryCardItem {
  id: string;
  title: string;
  detail?: string;
  /** “Source: Elena · 3:01 PM” */
  sourceLabel: string;
  /** Link to the message behind the item. */
  sourceTo: string;
}

/**
 * AI summary (T16 inline, T17). Sky surface. Every item links to its source message, and the
 * footer says a summary never changes pickup authorization (product-spec §2 rule 7).
 */
export function SummaryCard({
  title,
  meta,
  items,
  footer,
  headingLevel = 2,
}: {
  title: string;
  /** “AI summary · Updated at 3:14 PM” */
  meta?: ReactNode;
  items: SummaryCardItem[];
  footer: ReactNode;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <section className={styles.card} aria-label={title}>
      <div className={styles.head}>
        <Heading className={styles.title}>{title}</Heading>
        {meta && <p className={styles.meta}>{meta}</p>}
      </div>
      <ol className={styles.items}>
        {items.map((item) => (
          <li key={item.id} className={styles.item}>
            <span className={styles.itemTitle}>{item.title}</span>
            {item.detail && <span>{item.detail}</span>}
            <TextLink to={item.sourceTo}>{item.sourceLabel} →</TextLink>
          </li>
        ))}
      </ol>
      <p className={styles.footer}>{footer}</p>
    </section>
  );
}
