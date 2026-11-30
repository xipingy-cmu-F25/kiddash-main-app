import { useEffect } from 'react';
import styles from './Toast.module.css';

export interface ToastProps {
  /** The message, or null for nothing. A new message restarts the timer. */
  message: string | null;
  onDone: () => void;
  /** How long it stays, in ms. */
  duration?: number;
}

/**
 * A short confirmation that leaves by itself (“Delivered · 3:12 PM”). Only for news the screen
 * already shows another way (the sent message is in the thread), never for an error or a choice.
 * The live region stays mounted so screen readers hear each message.
 */
export function Toast({ message, onDone, duration = 3500 }: ToastProps) {
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(onDone, duration);
    return () => window.clearTimeout(timer);
  }, [message, duration, onDone]);

  return (
    <div className={styles.region} role="status">
      {message && (
        <p key={message} className={styles.toast}>
          <span aria-hidden="true">✓</span> {message}
        </p>
      )}
    </div>
  );
}
