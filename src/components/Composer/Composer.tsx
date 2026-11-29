import { useId, type FormEvent } from 'react';
import { Button } from '../Button/Button';
import styles from './Composer.module.css';

export interface ComposerProps {
  /** Accessible label of the text box, e.g. “Message to David”. */
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  /** Called with the trimmed text. Keep the draft until the API confirms it was sent. */
  onSend: (text: string) => void;
  sendLabel?: string;
  sending?: boolean;
  disabled?: boolean;
  /** Help or error text under the box (e.g. offline). */
  note?: string;
}

/** Message box + Send. Send is disabled while the box is empty; Enter adds a new line. */
export function Composer({
  label,
  placeholder,
  value,
  onChange,
  onSend,
  sendLabel = 'Send',
  sending = false,
  disabled = false,
  note,
}: ComposerProps) {
  const id = useId();
  const empty = value.trim().length === 0;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!empty && !sending && !disabled) onSend(value.trim());
  };
  return (
    <form className={styles.composer} onSubmit={submit}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <textarea
        id={id}
        className={styles.input}
        value={value}
        placeholder={placeholder}
        rows={2}
        disabled={disabled}
        aria-describedby={note ? `${id}-note` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {note && (
        <p id={`${id}-note`} className={styles.note}>
          {note}
        </p>
      )}
      <Button
        type="submit"
        variant="primary"
        size="compact"
        disabled={empty || disabled}
        loading={sending}
        loadingLabel="Sending…"
      >
        {sendLabel}
      </Button>
    </form>
  );
}
