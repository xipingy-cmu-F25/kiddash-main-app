import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react';
import styles from './DragSheet.module.css';

export type SheetSnap = 'half' | 'full';

/** Half height as a share of the parent (CampusMap's `coverRatio` uses the same value). */
export const SHEET_HALF_RATIO = 0.47;

export interface DragSheetProps {
  snap: SheetSnap;
  onSnapChange: (snap: SheetSnap) => void;
  /** Swipe down past half, or Escape. The screen unmounts the sheet. */
  onClose: () => void;
  /** id of the heading inside the sheet that names it (the sheet is a region). */
  labelledBy: string;
  children: ReactNode;
}

/**
 * Non-modal sheet that pops up over a map (T11–T13, like Find My): half or full height.
 * Render it only while something is selected; it slides up on mount and takes focus to its
 * heading, and gives focus back on close. Drag the handle (down past half closes it), press
 * the handle to switch half ↔ full, or press Escape. The parent must be positioned.
 */
export function DragSheet({ snap, onSnapChange, onClose, labelledBy, children }: DragSheetProps) {
  const sheet = useRef<HTMLElement>(null);
  const dragged = useRef(false);

  // Move focus to the heading on open; give it back to the trigger on close.
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    document.getElementById(labelledBy)?.focus({ preventScroll: true });
    return () => {
      if (before?.isConnected && before !== document.body) before.focus({ preventScroll: true });
    };
    // Only on mount/unmount: a new heading inside the same sheet keeps the current focus.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const heights = () => {
    const parent = sheet.current?.parentElement?.clientHeight ?? 0;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    return { half: parent * SHEET_HALF_RATIO, full: parent - 0.75 * rem };
  };

  // Track the drag on the window: a tap stays a click on the handle button, and the finger can
  // leave the handle while dragging.
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const el = sheet.current;
    if (!el || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const d = { y: event.clientY, h: el.getBoundingClientRect().height, moved: false };
    dragged.current = false;
    const move = (e: globalThis.PointerEvent) => {
      const dy = e.clientY - d.y;
      if (!d.moved && Math.abs(dy) > 4) {
        d.moved = true;
        el.dataset.dragging = 'true';
      }
      if (!d.moved) return;
      el.style.height = `${Math.min(heights().full, Math.max(0, d.h - dy))}px`;
    };
    const end = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      if (!d.moved) return;
      delete el.dataset.dragging;
      dragged.current = true;
      const now = el.getBoundingClientRect().height;
      const h = heights();
      el.style.height = '';
      if (now < h.half * 0.7) onClose();
      else onSnapChange(Math.abs(h.half - now) <= Math.abs(h.full - now) ? 'half' : 'full');
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };

  return (
    <section
      ref={sheet}
      className={styles.sheet}
      data-snap={snap}
      aria-labelledby={labelledBy}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          onClose();
        }
      }}
    >
      <div className={styles.grab} onPointerDown={onPointerDown}>
        <button
          type="button"
          className={styles.handle}
          aria-label={snap === 'full' ? 'Show less' : 'Show more'}
          aria-expanded={snap === 'full'}
          onClick={() => {
            if (dragged.current) {
              dragged.current = false;
              return;
            }
            onSnapChange(snap === 'full' ? 'half' : 'full');
          }}
        />
      </div>
      <div className={styles.body}>{children}</div>
    </section>
  );
}
