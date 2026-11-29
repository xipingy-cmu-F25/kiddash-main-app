import { Text } from '../Text/Text';
import { TextLink } from '../TextLink/TextLink';
import styles from './SummaryCard.module.css';

export interface SummaryItem {
  id: string;
  title: string;
  detail?: string;
  /** e.g. “Source: Elena · 3:01 PM →” */
  sourceLabel: string;
}

export interface SummaryCardProps {
  title: string;
  items: SummaryItem[];
  onOpenSource: (id: string) => void;
  /** Always shown, e.g. “AI summaries never change pickup authorization.” */
  disclaimer: string;
}

/** Sky “AI summary” surface. Every item links to the message behind it. */
export function SummaryCard({ title, items, onOpenSource, disclaimer }: SummaryCardProps) {
  return (
    <section className={styles.summary}>
      <Text variant="label" uppercase muted>
        AI summary
      </Text>
      <Text as="h2" variant="title">
        {title}
      </Text>
      <ol>
        {items.map((item) => (
          <li key={item.id}>
            <strong>{item.title}</strong>
            {item.detail && <span> {item.detail}</span>}
            <br />
            <TextLink flush onClick={() => onOpenSource(item.id)}>
              {item.sourceLabel}
            </TextLink>
          </li>
        ))}
      </ol>
      <Text variant="caption" muted>
        {disclaimer}
      </Text>
    </section>
  );
}
