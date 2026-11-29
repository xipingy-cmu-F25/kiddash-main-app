import { useRef, type PointerEvent, type ReactNode } from 'react';
import styles from './DragSheet.module.css';

export type SheetSnap = 'peek' | 'half' | 'full';

/** Half height as a share of the parent (CampusMap's `coverRatio` uses the same value). */
export const SHEET_HALF_RATIO = 0.47;

export interface DragSheetProps {
  snap: SheetSnap;
  onSnapChange: (snap: SheetSnap) => void;
  /** id of the heading inside the sheet that names it (the sheet is a region). */
  labelledBy: string;
  children: ReactNode;
}

const NEXT: Record<SheetSnap, SheetSnap> = { peek: 'half', half: 'full', full: 'peek' };

/**
 * Non-modal sheet docked over a map (T11–T13, like Find My): peek, half or full height.
 * Drag the handle, or press it (keyboard and screen readers) to step through the heights.
 * The parent must be positioned; the sheet fills its width.
 */
export function DragSheet({ snap, onSnapChange, labelledBy, children }: DragSheetProps) {
  const sheet = useRef<HTMLElement>(null);
  const dragged = useRef(false);

  const heights = () => {
    const el = sheet.current;
    const parent = el?.parentElement?.clientHeight ?? 0;
    const peek = el ? parseFloat(getComputedStyle(el).minHeight) || 0 : 0;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    return { peek, half: parent * SHEET_HALF_RATIO, full: parent - 0.75 * rem };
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
      const h = heights();
      el.style.height = `${Math.min(h.full, Math.max(h.peek, d.h - dy))}px`;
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
      const best = (Object.keys(h) as SheetSnap[]).reduce((a, b) =>
        Math.abs(h[a] - now) <= Math.abs(h[b] - now) ? a : b,
      );
      el.style.height = '';
      onSnapChange(best);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };

  return (
    <section ref={sheet} className={styles.sheet} data-snap={snap} aria-labelledby={labelledBy}>
      <div className={styles.grab} onPointerDown={onPointerDown}>
        <button
          type="button"
          className={styles.handle}
          aria-label={snap === 'full' ? 'Show less' : 'Show more'}
          aria-expanded={snap !== 'peek'}
          onClick={() => {
            if (dragged.current) {
              dragged.current = false;
              return;
            }
            onSnapChange(NEXT[snap]);
          }}
        />
      </div>
      <div className={styles.body}>{children}</div>
    </section>
  );
}
