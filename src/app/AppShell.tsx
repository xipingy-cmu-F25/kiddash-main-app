import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import styles from './AppShell.module.css';

export interface AppShellProps {
  header: ReactNode;
  /** TeacherNav / ParentNav, or nothing on focused flows. */
  nav?: ReactNode;
  children: ReactNode;
}

/**
 * Header + content + bottom nav, sized to the visible viewport (keyboard-aware, see
 * viewport.ts). Header and nav never scroll; only the content does. Fills a phone screen;
 * on wide screens it is a centred 402px column.
 */
export function AppShell({ header, nav, children }: AppShellProps) {
  return (
    <div className={styles.shell} data-nav={nav ? true : undefined}>
      {header}
      <main className={styles.content} id="main">
        {children}
      </main>
      {nav}
    </div>
  );
}

/**
 * The screen's main action (e.g. “Scan pickup code”), pinned to the bottom of the content
 * while it scrolls. Put it last in the screen's content (or in ScrollScreen's `bottom`).
 */
export function PinnedAction({ children }: { children: ReactNode }) {
  return <div className={styles.action}>{children}</div>;
}

export interface ScrollScreenProps {
  /** Fixed above the list: back link, title, search, filters. Never scrolls. */
  top?: ReactNode;
  /** The only part that scrolls (lists, messages). */
  children: ReactNode;
  /** Fixed below the list: the main action or a message composer. */
  bottom?: ReactNode;
  /** Accessible name of the scrolling region, e.g. “Pickup history”. */
  label: string;
  /**
   * Chat mode: start at the newest item (bottom), follow new items, and stay at the bottom when
   * the keyboard opens and the region shrinks — unless the user scrolled up to read.
   */
  stickToBottom?: boolean;
  /** Changes when content is added (e.g. message count), to scroll a chat to the newest item. */
  contentKey?: unknown;
}

const NEAR_BOTTOM = 48;

/**
 * List screens (design-system §5): fixed top, one scrolling region, fixed bottom — like the
 * header and nav. Use it for every list screen instead of letting the whole page scroll.
 */
export function ScrollScreen({
  top,
  children,
  bottom,
  label,
  stickToBottom = false,
  contentKey,
}: ScrollScreenProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);

  useLayoutEffect(() => {
    const el = scroller.current;
    if (!stickToBottom || !el) return;
    el.scrollTop = el.scrollHeight;
    atBottom.current = true;
  }, [stickToBottom, contentKey]);

  useEffect(() => {
    const el = scroller.current;
    if (!stickToBottom || !el) return;
    const onScroll = () => {
      atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM;
    };
    const observer =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(() => {
            if (atBottom.current) el.scrollTop = el.scrollHeight;
          });
    el.addEventListener('scroll', onScroll, { passive: true });
    observer?.observe(el);
    return () => {
      el.removeEventListener('scroll', onScroll);
      observer?.disconnect();
    };
  }, [stickToBottom]);

  return (
    <div className={styles.screen}>
      {top && <div className={styles.top}>{top}</div>}
      <div
        ref={scroller}
        className={styles.scroll}
        role="region"
        aria-label={label}
        // Keyboard users can scroll the region (axe: scrollable-region-focusable).
        tabIndex={0}
      >
        {children}
      </div>
      {bottom && <div className={styles.bottom}>{bottom}</div>}
    </div>
  );
}
