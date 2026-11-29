import { useState } from 'react';
import { api } from '../../../api/client';
import type { ConversationView } from '../../../api/types';
import { useApi } from '../../../api/useApi';
import { ScrollScreen } from '../../../app/AppShell';
import { Avatar, Chip, List, ListRow, SearchField, TextLink } from '../../../components';
import { ApiContent } from '../../shared/ScreenStates';
import styles from '../../shared/screen.module.css';

/** Client-side message search (mock-api §6: no search API yet). */
const matches = (conversation: ConversationView, q: string) =>
  [
    conversation.title,
    conversation.student?.displayName,
    ...conversation.guardians.map((g) => g.name),
    conversation.lastMessage?.text,
  ].some((text) => text?.toLowerCase().includes(q));

/** T15 · Messages — F(19-1245) — `/teacher/chat`. Search — F(169-9533). */
export function T15MessagesScreen() {
  const list = useApi(() => api.teacher.getConversations(), []);
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  return (
    <ScrollScreen
      label="Conversations"
      top={
        <>
          <div className={styles.intro}>
            <h1 className={styles.heading}>Messages</h1>
            <p className={styles.lead}>Class updates and pickup conversations</p>
          </div>
          <SearchField
            label="Search messages"
            hideLabel
            placeholder="Search messages"
            value={query}
            onChange={setQuery}
          />
        </>
      }
    >
      <ApiContent state={list} shapes={['card', 'title', 'row', 'row', 'title', 'row']}>
        {({ atAGlance, classes, pickupConversations }) => {
          const shownClasses = q ? classes.filter((c) => matches(c, q)) : classes;
          const shownPrivate = q
            ? pickupConversations.filter((c) => matches(c, q))
            : pickupConversations;
          return (
            <>
              {!q && (
                <section className={styles.subtleCard} aria-labelledby="at-a-glance">
                  <h2 id="at-a-glance" className={styles.subhead}>
                    Today, at a glance
                  </h2>
                  <p className={styles.text}>
                    {atAGlance.changeCount} pickup{' '}
                    {atAGlance.changeCount === 1 ? 'change' : 'changes'} since{' '}
                    {atAGlance.sinceLabel}
                  </p>
                  <TextLink to="/teacher/chat/summary">Review summary →</TextLink>
                </section>
              )}
              {q && shownClasses.length + shownPrivate.length === 0 && (
                <p className={styles.text} role="status">
                  No messages match “{query.trim()}”
                </p>
              )}
              {shownClasses.length > 0 && (
                <section className={styles.tight} aria-labelledby="your-classes">
                  <h2 id="your-classes" className={styles.title}>
                    Your classes
                  </h2>
                  <List label="Your classes">
                    {shownClasses.map((c) => (
                      <ListRow
                        key={c.id}
                        title={c.title}
                        subtitle={c.lastMessage?.text ?? c.subtitle}
                        trailing={<UnreadChip count={c.unread} />}
                        to={`/teacher/chat/${c.id}`}
                      />
                    ))}
                  </List>
                </section>
              )}
              {shownPrivate.length > 0 && (
                <section className={styles.tight} aria-labelledby="pickup-conversations">
                  <h2 id="pickup-conversations" className={styles.title}>
                    Pickup conversations
                  </h2>
                  <List label="Pickup conversations">
                    {shownPrivate.map((c) => (
                      <ListRow
                        key={c.id}
                        title={c.student?.displayName ?? c.title}
                        subtitle={
                          c.lastMessage
                            ? `${c.lastMessage.senderName.split(' ')[0]}: ${c.lastMessage.text} · ${c.lastMessage.relativeLabel}`
                            : c.subtitle
                        }
                        leading={
                          c.student && (
                            <Avatar initials={c.student.initials} src={c.student.avatarUrl} />
                          )
                        }
                        trailing={<UnreadChip count={c.unread} />}
                        to={`/teacher/chat/${c.id}`}
                      />
                    ))}
                  </List>
                </section>
              )}
            </>
          );
        }}
      </ApiContent>
    </ScrollScreen>
  );
}

function UnreadChip({ count }: { count: number }) {
  return count > 0 ? <Chip tone="attention">{count} new</Chip> : null;
}
