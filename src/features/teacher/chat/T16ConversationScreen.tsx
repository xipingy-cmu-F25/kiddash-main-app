import { useCallback, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { api, isApiError } from '../../../api/client';
import { useApi } from '../../../api/useApi';
import { ScrollScreen } from '../../../app/AppShell';
import { Composer, MessageBubble, Notice, TextLink, Toast } from '../../../components';
import { ApiContent } from '../../shared/ScreenStates';
import styles from '../../shared/screen.module.css';
import chat from './chat.module.css';

/**
 * `/teacher/chat/:conversationId` — T16 · Class chat — F(19-1346), T24 · Grade 1 — F(169-9380),
 * and private pickup conversations T18 — F(19-1481) / T22 — F(169-9250) / T23 — F(169-9315).
 * Opening marks it read (the API does it).
 */
export function T16ConversationScreen() {
  const { conversationId = '' } = useParams();
  const state = useApi(() => api.teacher.getConversation(conversationId), [conversationId]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const clearToast = useCallback(() => setToast(null), []);
  const [error, setError] = useState<string | null>(null);
  const [params] = useSearchParams();
  const [prefilled, setPrefilled] = useState(false);

  const send = async (text: string) => {
    const message = text.trim();
    if (!message) return;
    setSending(true);
    setError(null);
    try {
      const sent = await api.teacher.sendMessage(conversationId, message);
      setDraft('');
      setToast(`Delivered · ${sent.timeLabel}`);
    } catch (err) {
      // The draft stays in the box so nothing is lost (product-spec §2 rule 8).
      setError(
        isApiError(err) && (err.code === 'OFFLINE' || err.code === 'MESSAGE_NOT_SENT')
          ? 'Not sent. Check the connection and try again.'
          : 'Not sent. Try again.',
      );
    } finally {
      setSending(false);
    }
  };

  const conversation = state.data;
  const presets = conversation?.presets ?? null;

  // “Publish today’s dismissal update” on the Pickup tab opens here with the text filled in
  // (once; Ms. Chen can edit it before sending).
  if (!prefilled && params.get('preset') === 'dismissal' && presets?.mode === 'fill') {
    setPrefilled(true);
    setDraft(presets.replies[0] ?? '');
  }

  const isClass = conversation?.type === 'class';
  const guardian = conversation?.guardians[0];
  const prompt = isClass ? 'Write to the class' : `Message ${guardian?.firstName ?? 'family'}`;

  return (
    <ScrollScreen
      label="Messages"
      stickToBottom
      contentKey={conversation?.messages.length}
      top={
        <>
          <TextLink to="/teacher/chat" className={styles.back}>
            ‹ Back to messages
          </TextLink>
          {conversation && (
            <div className={styles.intro}>
              <h1 className={styles.heading}>
                {isClass
                  ? conversation.title
                  : (conversation.student?.displayName ?? conversation.title)}
              </h1>
              <p className={styles.lead}>
                {isClass
                  ? conversation.subtitle
                  : conversation.guardians.map((g) => g.label).join(' · ')}
              </p>
            </div>
          )}
        </>
      }
      bottom={
        conversation && (
          <>
            {error && <Notice tone="warning" role="alert" title={error} />}
            <Toast message={toast} onDone={clearToast} />
            {presets && presets.replies.length > 0 && (
              <div className={chat.presets} role="group" aria-label={presets.label}>
                {presets.replies.map((text) => (
                  <button
                    key={text}
                    type="button"
                    className={chat.preset}
                    disabled={sending}
                    onClick={() => (presets.mode === 'send' ? void send(text) : setDraft(text))}
                  >
                    {presets.mode === 'fill' ? presets.label : text}
                  </button>
                ))}
              </div>
            )}
            <Composer
              label={prompt}
              placeholder={`${prompt}…`}
              value={draft}
              onChange={setDraft}
              onSend={(text) => void send(text)}
              sending={sending}
            />
          </>
        )
      }
    >
      <ApiContent
        state={state}
        shapes={['title', 'row', 'row', 'row']}
        backTo="/teacher/chat"
        backLabel="Back to messages"
      >
        {(data) => (
          <>
            {data.plan && data.type === 'private' && (
              <section className={styles.subtleCard} aria-labelledby="todays-plan">
                <h2 id="todays-plan" className={styles.subhead}>
                  Today’s plan
                </h2>
                <p className={styles.text}>
                  {data.plan.statusText}
                  {data.student?.status === 'at_school' &&
                    ` · ${data.student.firstName} remains on the school roster.`}
                </p>
                {data.late && (
                  <p className={styles.caption}>
                    Late pickup · {data.late.expectedLabel} · {data.late.triggerLabel}
                    {data.late.replied && ' · Replied'}
                  </p>
                )}
              </section>
            )}
            {data.type === 'class' && data.classId === 'cls_g2' && (
              <section className={styles.subtleCard} aria-labelledby="summary-link">
                <h2 id="summary-link" className={styles.subhead}>
                  Today, at a glance
                </h2>
                <p className={styles.caption}>AI summary of pickup changes</p>
                <TextLink to="/teacher/chat/summary">Review summary →</TextLink>
              </section>
            )}
            <ol className={styles.list} aria-label="Message history" role="list">
              {data.messages.map((m) => (
                <li key={m.id} id={m.id} className={styles.tight}>
                  <MessageBubble
                    sender={m.mine ? 'You' : m.senderName}
                    time={m.timeLabel}
                    outgoing={m.mine}
                    failed={m.status === 'failed'}
                  >
                    {m.text}
                  </MessageBubble>
                </li>
              ))}
            </ol>
          </>
        )}
      </ApiContent>
    </ScrollScreen>
  );
}
