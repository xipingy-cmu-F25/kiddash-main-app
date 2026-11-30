import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from '../Icon/Icon';
import styles from './MenuButton.module.css';

export interface MenuItem {
  key: string;
  label: string;
  /** Set for single-choice items (rendered as menuitemradio). Omit for plain actions. */
  checked?: boolean;
  disabled?: boolean;
  /** Draws a separator above this item. */
  separated?: boolean;
  onSelect: () => void;
}

export interface MenuButtonProps {
  /** Accessible name of the menu, e.g. “Class and account”. */
  label: string;
  /** Visible trigger content, e.g. “Grade 2”. A chevron is added. */
  trigger: ReactNode;
  items: MenuItem[];
}

/**
 * Header menu (e.g. Sign out; items can also be checkable choices). Arrow keys move, Enter selects,
 * Escape closes and returns focus to the trigger.
 */
export function MenuButton({ label, trigger, items }: MenuButtonProps) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const first =
      root.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]') ??
      root.current?.querySelector<HTMLButtonElement>('[role^="menuitem"]:not(:disabled)');
    first?.focus();
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  const close = (restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) button.current?.focus();
  };

  const onMenuKeyDown = (event: KeyboardEvent) => {
    const all = Array.from(
      root.current?.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]:not(:disabled)') ?? [],
    );
    const index = all.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'Tab') {
      close(false);
    } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      const next =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? all.length - 1
            : (index + (event.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length;
      all[next]?.focus();
    }
  };

  return (
    <div className={styles.anchor} ref={root}>
      <button
        ref={button}
        type="button"
        className={styles.trigger}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        {trigger}
        <span className={styles.chevron} aria-hidden="true" />
      </button>
      {open && (
        <div
          className={styles.menu}
          id={menuId}
          role="menu"
          aria-label={label}
          onKeyDown={onMenuKeyDown}
        >
          {items.map((item) => (
            <button
              key={item.key}
              type="button"
              role={item.checked === undefined ? 'menuitem' : 'menuitemradio'}
              aria-checked={item.checked}
              disabled={item.disabled}
              className={item.separated ? styles.separated : undefined}
              onClick={() => {
                close();
                item.onSelect();
              }}
            >
              <span>{item.label}</span>
              {item.checked && <Icon name="check" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
