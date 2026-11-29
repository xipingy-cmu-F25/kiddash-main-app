import { useId, type ReactNode } from 'react';
import { cx } from '@/utils/cx';
import './Field.css';

export interface FieldControlProps {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
}

export interface FieldProps {
  label: ReactNode;
  /** Shown under the control. Replaced by `error` when there is one. */
  help?: ReactNode;
  /** Says what to correct. Errors never rely on colour alone, and the entered value is kept. */
  error?: ReactNode;
  /** Spread the given props onto the control: `{(p) => <Input {...p} />}` */
  children: (control: FieldControlProps) => ReactNode;
}

/** Label + control + help / error, wired with aria-describedby and aria-invalid. */
export function Field({ label, help, error, children }: FieldProps) {
  const id = useId();
  const note = error ?? help;
  return (
    <div className="kd-field">
      <label className="kd-label" htmlFor={id}>{label}</label>
      {children({ id, 'aria-describedby': note ? `${id}-note` : undefined, 'aria-invalid': error ? true : undefined })}
      {note && <p id={`${id}-note`} className={cx('kd-help', error != null && error !== false && 'kd-error')}>{note}</p>}
    </div>
  );
}
