import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { IconButton } from '../IconButton/IconButton';
import styles from './BottomSheet.module.css';

export interface BottomSheetProps {
  open: boolean;
  /** Called for Escape, the close button and the safe action. Dismissing never changes data. */
  onClose: () => void;
  title: string;
  /** Name the sheet for assistive technology only, when the content shows its own headline. */
  titleHidden?: boolean;
  /** bottom = sheet anchored to the bottom edge · center = confirmation dialog */
  placement?: 'bottom' | 'center';
  /** Surface colour: ready = mist receipt, wait = honey receipt. */
  tone?: 'default' | 'ready' | 'wait';
  /** Adds a close (×) button with this accessible name. */
  closeLabel?: string;
  children: ReactNode;
}

/**
 * Modal sheet with a 28% scrim. Built on the native <dialog>: focus enters, is trapped,
 * and returns to the trigger. The scrim is not a button, so nothing is confirmed by a stray tap.
 */
export function BottomSheet({
  open,
  onClose,
  title,
  titleHidden,
  placement = 'bottom',
  tone = 'default',
  closeLabel,
  children,
}: BottomSheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={cx(styles.sheet, styles[placement], styles[tone])}
      aria-labelledby={titleHidden ? undefined : titleId}
      aria-label={titleHidden ? title : undefined}
      onClose={onClose}
    >
      {open && (
        <>
          {(!titleHidden || closeLabel) && (
            <div className={cx(styles.head, titleHidden && styles.headOnlyClose)}>
              {/* With titleHidden the content shows its own headline, so the sheet is named without a second heading. */}
              {!titleHidden && <h2 id={titleId}>{title}</h2>}
              {closeLabel && <IconButton icon="close" label={closeLabel} onClick={onClose} />}
            </div>
          )}
          <div className={styles.body}>{children}</div>
        </>
      )}
    </dialog>
  );
}
