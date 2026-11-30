import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import styles from './DurationPicker.module.css';

export interface DurationPickerProps {
  /** Visible label and accessible name of the group, e.g. “How much more time?”. */
  label: string;
  /** Total minutes. */
  value: number;
  onChange: (minutes: number) => void;
  /** Largest value on the hours wheel. */
  maxHours?: number;
  /** Keeps the wheels in place but dimmed and fixed, e.g. while “not sure” is chosen. */
  disabled?: boolean;
}

const plural = (count: number, one: string, other: string) =>
  `${count} ${count === 1 ? one : other}`;

/**
 * Hours and minutes on two scroll wheels (like a phone's timer picker). Each wheel is a
 * spinbutton: swipe or scroll it, tap a row, or use the arrow keys, Page Up/Down, Home and End.
 */
export function DurationPicker({
  label,
  value,
  onChange,
  maxHours = 5,
  disabled = false,
}: DurationPickerProps) {
  const labelId = useId();
  const hours = Math.min(maxHours, Math.floor(value / 60));
  const minutes = value % 60;
  return (
    <div className={styles.field} role="group" aria-labelledby={labelId}>
      <p id={labelId} className={styles.label}>
        {label}
      </p>
      <div className={styles.picker} data-disabled={disabled || undefined}>
        <div className={styles.band} aria-hidden="true" />
        <Wheel
          label="Hours"
          unit={hours === 1 ? 'hour' : 'hours'}
          valueText={plural(hours, 'hour', 'hours')}
          count={maxHours + 1}
          value={hours}
          disabled={disabled}
          onChange={(next) => onChange(next * 60 + minutes)}
        />
        <Wheel
          label="Minutes"
          unit="min"
          valueText={plural(minutes, 'minute', 'minutes')}
          count={60}
          value={minutes}
          disabled={disabled}
          onChange={(next) => onChange(hours * 60 + next)}
        />
      </div>
    </div>
  );
}

interface WheelProps {
  label: string;
  unit: string;
  valueText: string;
  /** Rows 0 … count − 1. */
  count: number;
  value: number;
  onChange: (value: number) => void;
  disabled: boolean;
}

function Wheel({ label, unit, valueText, count, value, onChange, disabled }: WheelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const settle = useRef<number | undefined>(undefined);
  const mounted = useRef(false);

  const rowHeight = () =>
    ref.current?.querySelector<HTMLElement>('[data-index]')?.offsetHeight ?? 0;
  const clamp = (next: number) => Math.max(0, Math.min(count - 1, next));

  // Keep the wheel on the selected row when the value changes from the keyboard, a tap or outside.
  useLayoutEffect(() => {
    const el = ref.current;
    const height = rowHeight();
    if (el && height && Math.round(el.scrollTop / height) !== value) {
      const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      el.scrollTo({
        top: value * height,
        behavior: mounted.current && !calm ? 'smooth' : 'instant',
      });
    }
    mounted.current = true;
  }, [value]);

  useEffect(() => () => window.clearTimeout(settle.current), []);

  // Scrolling picks the row that comes to rest in the middle.
  const onScroll = () => {
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      const el = ref.current;
      const height = rowHeight();
      if (!el || !height || disabled) return;
      const next = clamp(Math.round(el.scrollTop / height));
      if (next !== value) onChange(next);
    }, 100);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (disabled) return;
    const next =
      event.key === 'ArrowUp'
        ? value + 1
        : event.key === 'ArrowDown'
          ? value - 1
          : event.key === 'PageUp'
            ? value + 5
            : event.key === 'PageDown'
              ? value - 5
              : event.key === 'Home'
                ? 0
                : event.key === 'End'
                  ? count - 1
                  : null;
    if (next === null) return;
    event.preventDefault();
    if (clamp(next) !== value) onChange(clamp(next));
  };

  const onClick = (event: MouseEvent) => {
    const row = (event.target as HTMLElement).closest<HTMLElement>('[data-index]');
    if (!disabled && row && Number(row.dataset.index) !== value)
      onChange(Number(row.dataset.index));
  };

  return (
    <div className={styles.column}>
      <div
        ref={ref}
        className={styles.wheel}
        role="spinbutton"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={count - 1}
        aria-valuenow={value}
        aria-valuetext={valueText}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
        onClick={onClick}
      >
        {Array.from({ length: count }, (_, index) => (
          <div
            key={index}
            data-index={index}
            data-selected={index === value || undefined}
            className={styles.row}
            aria-hidden="true"
          >
            {index}
          </div>
        ))}
      </div>
      <span className={styles.unit} aria-hidden="true">
        {unit}
      </span>
    </div>
  );
}
