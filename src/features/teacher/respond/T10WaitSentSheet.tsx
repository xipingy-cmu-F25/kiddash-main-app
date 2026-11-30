import { BottomSheet, Button } from '../../../components';
import styles from '../../shared/screen.module.css';
import sheet from './respond.module.css';
import { waitLength } from '../../shared/duration';

/** T10 · Wait update delivered — F(44-3161). Sheet on T01 after T09 “Send update”. */
export function T10WaitSentSheet({
  open,
  minutes,
  guardianFirstName,
  onClose,
}: {
  open: boolean;
  minutes: number;
  guardianFirstName: string;
  onClose: () => void;
}) {
  return (
    <BottomSheet open={open} onClose={onClose} title="A little more time." hideTitle>
      <div className={sheet.wait} role="status">
        <p className={styles.title} aria-hidden="true">
          A little more time.
        </p>
        <p className={styles.text}>
          {guardianFirstName} has been notified. Please wait about {waitLength(minutes)}.
        </p>
        <Button variant="secondary" size="compact" onClick={onClose}>
          Back to pickup
        </Button>
      </div>
    </BottomSheet>
  );
}
