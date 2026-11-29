import type { ReactNode } from 'react';
import './EmptyState.css';

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="kd-empty">
      <strong>{title}</strong>
      {children && <p>{children}</p>}
    </div>
  );
}
