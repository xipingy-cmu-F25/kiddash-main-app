import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Button } from '../Button/Button';
import { Icon } from '../Icon/Icon';
import styles from './MenuButton.module.css';

export interface MenuOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface MenuButtonProps {
  /** Accessible name of the menu, e.g. “Choose a class”. */
  label: string;
  options: MenuOption[];
  value: string;
  onChange: (value: string) => void;
  /** Extra actions under the choices, e.g. “Sign out”. */
  actions?: Array<{ label: string; onSelect: () => void }>;
}

/** A compact trigger (“Grade 2 ⌄”) that opens a single-choice menu. Arrow keys move, Enter selects, Escape closes. */
export function MenuButton({ label, options, value, onChange, actions = [] }: MenuButtonProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const current = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    root.current?.querySelector<HTMLButtonElement>('[aria-checked=true]')?.focus();
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  const close = (restore = true) => {
    setOpen(false);
    if (restore) trigger.current?.focus();
  };

  const onMenuKey = (e: KeyboardEvent) => {
    const items = [
      ...(root.current?.querySelectorAll<HTMLButtonElement>('[role^=menuitem]:not(:disabled)') ??
        []),
    ];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'Tab') close(false);
    else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      const next =
        e.key === 'Home'
          ? 0
          : e.key === 'End'
            ? items.length - 1
            : (i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items[next]?.focus();
    }
  };

  return (
    <div className={styles.anchor} ref={root}>
      <Button
        ref={trigger}
        variant="outline"
        size="compact"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        {current?.label ?? label} <span aria-hidden="true">⌄</span>
      </Button>
      {open && (
        <div className={styles.menu} id={id} role="menu" aria-label={label} onKeyDown={onMenuKey}>
          {options.map((o) => (
            <button
              key={o.value}
              type="button"
              role="menuitemradio"
              aria-checked={o.value === value}
              disabled={o.disabled}
              onClick={() => {
                onChange(o.value);
                close();
              }}
            >
              {o.label}
              {o.value === value ? <Icon name="check" alt="Selected" /> : <span />}
            </button>
          ))}
          {actions.map((a) => (
            <button
              key={a.label}
              type="button"
              role="menuitem"
              className={styles.action}
              onClick={() => {
                close(false);
                a.onSelect();
              }}
            >
              {a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
