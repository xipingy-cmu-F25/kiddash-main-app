import type { ReactNode } from 'react';
import { TextLink } from '@/components/atoms';
import './SummaryCard.css';

export interface SummaryItem {
  id: string;
  title: string;
  detail?: string;
  /** e.g. "Read Elena’s message · 2:48 PM" */
  sourceLabel: string;
}

/** Source-linked summary. Every item points to the message behind it; a summary never grants pickup permission. */
export function SummaryCard({ title, items, onOpenSource, footer }: { title: string; items: SummaryItem[]; onOpenSource: (id: string) => void; footer?: ReactNode }) {
  return (
    <section className="kd-summary">
      <h2 className="kd-type-title">{title}</h2>
      <ol>
        {items.map((item) => (
          <li key={item.id}>
            <strong>{item.title}</strong>
            {item.detail && <span> {item.detail}</span>}
            <br />
            <TextLink onClick={() => onOpenSource(item.id)}>{item.sourceLabel}</TextLink>
          </li>
        ))}
      </ol>
      {footer && <small>{footer}</small>}
    </section>
  );
}
