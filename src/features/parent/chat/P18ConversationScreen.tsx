import { useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api, formatTime, isApiError } from '../../../api/client';
import type { MessageView } from '../../../api/types';
import { useApi } from '../../../api/useApi';
import { ScrollScreen } from '../../../app/AppShell';
import { Composer, MessageBubble, Notice, OpenRow, TextLink, Toast } from '../../../components';
import { ApiContent } from '../../shared/ScreenStates';
import styles from '../../shared/screen.module.css';
import parent from '../shared/parent.module.css';

/**
 * `/parent/chat/:conversationId` — P18 · Class announcement — F(94-2553) (read-only: replies go
 * privately to the teacher) and P19 · Private conversation — F(108-2893) with its draft —
 * F(168-3626). A message that fails stays as a draft with “Try again” (E10 — F(29-707)).
 * iMessage-style: fixed title and composer, only the messages scroll.
 */
export function P18ConversationScreen() {
  const { conversationId = '' } = useParams();
  const state = useApi(
    () =>
      Promise.all([api.parent.getConversation(conversationId), api.parent.getToday()]).then(
        ([conversation, today]) => ({ conversation, today }),
      ),
    [conversationId],
  );
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const clearToast = useCallback(() => setToast(null), []);
  const [error, setError] = useState<string | null>(null);

  const conversation = state.data?.conversation;
  const today = state.data?.today;
  const isClass = conversation?.type === 'class';
  const teacher = today?.teacher.name ?? 'the teacher';

  const report = (err: unknown) =>
    setError(
      isApiError(err) && (err.code === 'OFFLINE' || err.code === 'MESSAGE_NOT_SENT')
        ? `Not sent. ${teacher} hasn’t received it. Check your connection, then try again.`
        : 'Not sent. Try again.',
    );

  const send = async (text: string) => {
    const message = text.trim();
    if (!message) return;
    setSending(true);
    setError(null);
    try {
      const sent = await api.parent.sendMessage(conversationId, message);
      setDraft('');
      setToast(`Delivered · ${sent.timeLabel}`);
    } catch (err) {
      // MESSAGE_NOT_SENT keeps the message in the thread as failed; clear the box so it
      // isn't sent twice. Other errors keep the text in the box (product-spec §2 rule 8).
      if (isApiError(err) && err.code === 'MESSAGE_NOT_SENT') setDraft('');
      report(err);
    } finally {
      setSending(false);
    }
  };

  const retry = async (m: MessageView) => {
    setError(null);
    try {
      await api.parent.retryMessage(m.id);
    } catch (err) {
      report(err);
    }
  };

  const lastRead = conversation?.messages.filter((m) => !m.mine && m.readAt).at(-1);

  return (
    <ScrollScreen
      label="Messages"
      stickToBottom
      contentKey={conversation?.messages.length}
      top={
        <>
          <TextLink to="/parent/chat" className={styles.back}>
            ‹ Back to messages
          </TextLink>
          {conversation && today && (
            <div className={styles.intro} data-screen={isClass ? 'P18' : 'P19'}>
              <h1 className={styles.heading}>
                {isClass ? `${today.student.className} announcements.` : `${teacher}.`}
              </h1>
              <p className={styles.lead}>
                {isClass
                  ? `Updates from ${teacher}`
                  : `Private · About ${today.student.displayName}`}
              </p>
            </div>
          )}
        </>
      }
      bottom={
        conversation &&
        today &&
        (isClass ? (
          <div className={styles.tight}>
            {/* Demo step 3: “Running late?” replaces “Reply to Ms. Chen” (Q22). */}
            <OpenRow
              title="Running late?"
              subtitle={`Tell ${teacher} privately`}
              to="/parent/late"
            />
            <p className={parent.footnote}>Only {teacher} sees your update.</p>
          </div>
        ) : (
          <>
            {error && <Notice tone="warning" role="alert" title={error} />}
            <Toast message={toast} onDone={clearToast} />
            <Composer
              label={`Message ${teacher}`}
              placeholder={`Message ${teacher}…`}
              value={draft}
              onChange={setDraft}
              onSend={(text) => void send(text)}
              sending={sending}
              note={draft.trim() ? undefined : 'Send becomes available when you type.'}
            />
          </>
        ))
      }
    >
      <ApiContent
        state={state}
        shapes={['row', 'row', 'row']}
        backTo="/parent/chat"
        backLabel="Back to messages"
      >
        {({ conversation: c, today: t }) => (
          <>
            <p className={parent.footnote}>
              {c.type === 'class'
                ? `For all ${t.student.className} families`
                : `Only your family and ${t.teacher.name} can see this.`}
            </p>
            <ol className={styles.list} aria-label="Message history" role="list">
              {c.messages.map((m) => (
                <li key={m.id} id={m.id} className={styles.tight}>
                  <MessageBubble
                    sender={m.mine ? 'You' : m.senderName}
                    time={m.timeLabel}
                    outgoing={m.mine}
                    failed={m.status === 'failed'}
                    onRetry={m.mine && m.status === 'failed' ? () => void retry(m) : undefined}
                    retryLabel="Try again"
                  >
                    {m.text}
                  </MessageBubble>
                </li>
              ))}
            </ol>
            {c.type === 'class' && lastRead?.readAt && (
              <p className={parent.footnote}>Read by you · {formatTime(lastRead.readAt)}</p>
            )}
          </>
        )}
      </ApiContent>
    </ScrollScreen>
  );
}
