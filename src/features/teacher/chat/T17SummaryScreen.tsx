import { useNavigate } from 'react-router-dom';
import { api } from '../../../api/client';
import { useApi } from '../../../api/useApi';
import { useTeacherClass } from '../../../app/TeacherClass';
import { Button, List, ListRow, Notice, Spinner, SummaryCard, TextLink } from '../../../components';
import styles from '../../shared/screen.module.css';

/**
 * T17 · Today’s pickup changes — F(19-1413) — `/teacher/chat/summary`, and
 * E09 · Summary loading / unavailable — F(169-9068). The summary only restates real messages,
 * each linked to its source (product-spec §2 rule 7).
 */
export function T17SummaryScreen() {
  const { classId } = useTeacherClass();
  const navigate = useNavigate();
  const summary = useApi(() => api.teacher.getPickupSummary(classId), [classId]);
  const classChat = `/teacher/chat/conv_${classId}`;

  if (!summary.data && summary.loading) {
    return (
      <div className={styles.stack} role="status">
        <h1 className={styles.heading}>
          <Spinner /> Gathering today’s updates…
        </h1>
        <p className={styles.lead}>Never invent missing updates.</p>
        <TextLink to={classChat}>Open class messages</TextLink>
      </div>
    );
  }

  if (!summary.data) return <SummaryUnavailable onRetry={summary.reload} classChat={classChat} />;

  const { items, updatedLabel, disclaimer } = summary.data;
  const firstLate = items.find((i) => i.type === 'late') ?? items[0];
  return (
    <>
      <TextLink to="/teacher/chat" className={styles.back}>
        ‹ Back to messages
      </TextLink>
      <h1 className={styles.srOnly}>Today’s pickup changes</h1>
      <SummaryCard
        title="Pickup, at a glance"
        meta={`AI summary · Updated at ${updatedLabel}`}
        items={items.map((item) => ({
          id: item.source.messageId,
          title: item.title,
          detail: item.detail,
          sourceLabel: item.source.label,
          sourceTo: `/teacher/chat/${item.source.conversationId}#${item.source.messageId}`,
        }))}
        footer={disclaimer}
      />
      {items.length === 0 && <p className={styles.text}>No pickup changes today.</p>}
      {firstLate && (
        <Button
          variant="secondary"
          onClick={() => navigate(`/teacher/chat/${firstLate.source.conversationId}`)}
        >
          Review {firstLate.student.firstName}’s message
        </Button>
      )}
    </>
  );
}

/** E09, unavailable: show the original messages instead of a summary, with Retry. */
function SummaryUnavailable({ onRetry, classChat }: { onRetry: () => void; classChat: string }) {
  const navigate = useNavigate();
  const conversations = useApi(() => api.teacher.getConversations(), []);
  return (
    <div className={styles.stack}>
      <h1 className={styles.heading}>Summary unavailable</h1>
      <Notice tone="info" role="status" title="Here are the original messages instead.">
        <p>Never invent missing updates.</p>
      </Notice>
      {conversations.data && (
        <List label="Pickup conversations">
          {conversations.data.pickupConversations.map((c) => (
            <ListRow
              key={c.id}
              title={c.student?.displayName ?? c.title}
              subtitle={
                c.lastMessage
                  ? `${c.lastMessage.senderName.split(' ')[0]} · ${c.lastMessage.timeLabel}: ${c.lastMessage.text}`
                  : c.subtitle
              }
              to={`/teacher/chat/${c.id}`}
            />
          ))}
        </List>
      )}
      <div className={styles.actions}>
        <Button variant="secondary" size="compact" onClick={onRetry}>
          Retry
        </Button>
        <Button variant="outline" size="compact" onClick={() => navigate(classChat)}>
          Open class messages
        </Button>
      </div>
    </div>
  );
}
