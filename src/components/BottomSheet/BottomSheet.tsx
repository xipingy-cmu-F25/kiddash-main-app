import { useEffect, useId, useRef, type ReactNode } from 'react';
import { IconButton } from '../IconButton/IconButton';
import styles from './BottomSheet.module.css';

export interface BottomSheetProps {
  open: boolean;
  /** Escape and the close button call this. Closing never changes data. */
  onClose: () => void;
  title: string;
  /** Keep the title for assistive tech only when the content shows its own headline. */
  hideTitle?: boolean;
  /** Accessible name of the × button; omit to hide the button (Escape still closes). */
  closeLabel?: string;
  children: ReactNode;
}

/**
 * Modal sheet anchored to the bottom (ApproachingResponse T19/T19a, T10, menus).
 * Uses the native <dialog>: focus moves in, is trapped, and returns to the trigger on close.
 * A tap on the 28% scrim does nothing, so nothing is confirmed by accident.
 */
export function BottomSheet({
  open,
  onClose,
  title,
  hideTitle,
  closeLabel,
  children,
}: BottomSheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={styles.sheet}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      {open && (
        <div className={styles.inner}>
          <div className={styles.head}>
            <h2 id={titleId} className={hideTitle ? styles.hiddenTitle : styles.title}>
              {title}
            </h2>
            {closeLabel && <IconButton icon="close" label={closeLabel} onClick={onClose} />}
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
