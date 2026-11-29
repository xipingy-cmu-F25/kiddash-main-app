import { useEffect, useId, useRef, type ReactNode } from 'react';
import { IconButton } from '@/components/atoms';
import { cx } from '@/utils/cx';
import './Dialog.css';

export interface DialogProps {
  open: boolean;
  /** Called for Escape, the close button and the safe action. Dismissing never changes data. */
  onClose: () => void;
  title: string;
  /** sheet = anchored to the bottom edge, for contextual options. */
  variant?: 'dialog' | 'sheet';
  /** Adds a close icon button with this accessible name. */
  closeLabel?: string;
  /** Keep the title for assistive technology only, when the content shows its own headline. */
  titleHidden?: boolean;
  children: ReactNode;
}

/**
 * Native modal dialog: focus enters, stays inside and returns to the trigger.
 * Clicking the backdrop does nothing, so a handoff is never confirmed by accident.
 */
export function Dialog({ open, onClose, title, variant = 'dialog', closeLabel, titleHidden, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog ref={ref} className={cx('kd-dialog', variant === 'sheet' && 'kd-sheet')} aria-labelledby={titleId} onClose={onClose}>
      {open && (
        <>
          <div className="kd-dialog-head">
            <h2 id={titleId} className={titleHidden ? 'sr-only' : undefined}>{title}</h2>
            {closeLabel && <IconButton icon="close" label={closeLabel} onClick={onClose} />}
          </div>
          {children}
        </>
      )}
    </dialog>
  );
}
