import { useId, type FormEvent } from 'react';
import { Button } from '../Button/Button';
import styles from './Composer.module.css';

export interface ComposerProps {
  /** Accessible label of the text box, e.g. “Message to David”. Not shown; use `placeholder`. */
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

/**
 * Message bar (iMessage-style): one-line pill with Send inside it, at the bottom of a chat
 * (ScrollScreen `bottom`). Enter or the keyboard's Send key sends; Send is disabled while empty.
 */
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
      <div className={styles.bar} data-disabled={disabled || undefined}>
        <input
          id={id}
          type="text"
          className={styles.input}
          value={value}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete="off"
          enterKeyHint="send"
          aria-describedby={note ? `${id}-note` : undefined}
          onChange={(event) => onChange(event.target.value)}
        />
        <Button
          type="submit"
          variant="primary"
          size="compact"
          className={styles.send}
          disabled={empty || disabled}
          loading={sending}
          loadingLabel="Sending…"
        >
          {sendLabel}
        </Button>
      </div>
      {note && (
        <p id={`${id}-note`} className={styles.note}>
          {note}
        </p>
      )}
    </form>
  );
}
