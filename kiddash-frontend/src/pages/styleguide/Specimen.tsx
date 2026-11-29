import type { ReactNode } from 'react';
import { cx } from '@/utils/cx';

/** A labelled box that shows one component state. `phone` constrains it to the 354 px content width. */
export function Specimen({ title, note, phone, children }: { title: string; note?: string; phone?: boolean; children: ReactNode }) {
  return (
    <article className={cx('sg-specimen', phone && 'phone')}>
      <div className="sg-specimen-title">{title}</div>
      <div className="sg-specimen-body">{children}</div>
      {note && <p className="sg-note">{note}</p>}
    </article>
  );
}

export function Section({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <section className="sg-section">
      <h2 className="kd-type-title">{title}</h2>
      {intro && <p className="kd-muted">{intro}</p>}
      <div className="sg-grid">{children}</div>
    </section>
  );
}
