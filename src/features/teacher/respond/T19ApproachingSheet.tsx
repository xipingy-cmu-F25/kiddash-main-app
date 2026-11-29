import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, isApiError } from '../../../api/client';
import type { AttentionItem } from '../../../api/types';
import { BottomSheet, Button, Notice } from '../../../components';
import { familyPhrase } from '../../shared/people';
import styles from '../../shared/screen.module.css';
import sheet from './respond.module.css';

/**
 * T19 · Parent approaching — F(44-2943) and T19a · Parent arrived — F(169-9126), opened from an
 * arrived/approaching attention card on T01. “Ready →” shows T20 · Getting Justin ready —
 * F(44-3058); “← Wait” goes to T09. A reply never records a pickup.
 */
export function T19ApproachingSheet({
  item,
  onClose,
}: {
  item: AttentionItem | null;
  onClose: () => void;
}) {
  return (
    <BottomSheet
      open={item !== null}
      onClose={onClose}
      hideTitle
      closeLabel="Close"
      title={item ? headline(item) : 'Parent approaching'}
    >
      {/* Remount per card so a new card never shows the previous card's result. */}
      {item && <SheetBody key={`${item.kind}-${item.student.id}`} item={item} onClose={onClose} />}
    </BottomSheet>
  );
}

const headline = (item: AttentionItem) =>
  item.kind === 'arrived'
    ? `${familyPhrase(item.student, item.guardian)} is here.`
    : `${familyPhrase(item.student, item.guardian)} is almost here.`;

function SheetBody({ item, onClose }: { item: AttentionItem; onClose: () => void }) {
  const navigate = useNavigate();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const child = item.student.firstName;
  const guardianName = item.guardian?.firstName ?? 'the family';

  const ready = async () => {
    setSending(true);
    setError(null);
    try {
      const result = await api.teacher.replyToArrival(item.student.id, { type: 'ready' });
      setSent(result.notified.split(' ')[0] ?? guardianName);
    } catch (err) {
      setError(
        isApiError(err) && err.code === 'OFFLINE'
          ? 'You’re offline. Your reply wasn’t sent.'
          : 'Your reply wasn’t sent. Try again.',
      );
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    // T20 · Getting Justin ready
    return (
      <div className={sheet.ready} role="status">
        <span className={styles.done} aria-hidden="true">
          ✓
        </span>
        <p className={styles.title}>Getting {child} ready.</p>
        <p className={styles.text}>
          {sent} has been notified. {child} stays in your care.
        </p>
        <Button variant="secondary" size="compact" onClick={onClose}>
          Back to pickup
        </Button>
      </div>
    );
  }

  return (
    <div className={sheet.prompt}>
      <p className={styles.eyebrow}>
        {item.kind === 'arrived' ? 'Parent arrived' : 'Parent approaching'}
      </p>
      <p className={styles.title} aria-hidden="true">
        {headline(item)}
      </p>
      {item.guardian && <p className={styles.subhead}>{item.guardian.label}</p>}
      {item.detail && <p className={styles.lead}>{item.detail}</p>}
      {item.guardian?.approved && <p className={styles.text}>✓ On {child}’s pickup list</p>}
      <p className={styles.subhead}>Can you get {child} ready?</p>
      {error && <Notice tone="warning" role="alert" title={error} />}
      <div className={styles.pair}>
        <Button
          variant="secondary"
          disabled={sending}
          onClick={() => navigate(`/teacher/respond/${item.student.id}/wait`)}
        >
          ← Wait
        </Button>
        <Button
          variant="primary"
          loading={sending}
          loadingLabel="Sending…"
          disabled={!item.canReplyReady}
          onClick={() => void ready()}
        >
          Ready →
        </Button>
      </div>
      <p className={styles.caption}>Your reply goes straight to {guardianName}.</p>
    </div>
  );
}
