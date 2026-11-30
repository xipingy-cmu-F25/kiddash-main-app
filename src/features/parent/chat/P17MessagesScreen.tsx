import { api } from '../../../api/client';
import { useApi } from '../../../api/useApi';
import { ScrollScreen } from '../../../app/AppShell';
import { Avatar, Chip, List, ListRow, OpenRow } from '../../../components';
import { ApiContent } from '../../shared/ScreenStates';
import styles from '../../shared/screen.module.css';

/** `/parent/chat` — P17 · Messages — F(108-2818): class announcements and the private thread. */
export function P17MessagesScreen() {
  const state = useApi(
    () =>
      Promise.all([api.parent.getConversations(), api.parent.getToday()]).then(([list, today]) => ({
        list,
        today,
      })),
    [],
  );
  const today = state.data?.today;
  return (
    <ScrollScreen
      label="Conversations"
      top={
        <div className={styles.intro}>
          <h1 className={styles.heading}>Messages.</h1>
          <p className={styles.lead}>School updates and your pickup</p>
          <p className={styles.caption}>Choose who you’re talking to</p>
        </div>
      }
      bottom={
        today && (
          <OpenRow
            title="Running late?"
            subtitle={`Send ${today.teacher.name} a quick heads-up`}
            to="/parent/late"
          />
        )
      }
    >
      <ApiContent state={state} shapes={['row', 'title', 'row', 'title', 'row']} backTo="/parent">
        {({ list, today: t }) => (
          <>
            <section className={styles.tight} aria-labelledby="class-announcements">
              <h2 id="class-announcements" className={styles.title}>
                Class announcements
              </h2>
              <List label="Class announcements">
                {list.classes.map((c) => (
                  <ListRow
                    key={c.id}
                    title={`${t.teacher.name} · ${t.plan.gate} pickup today`}
                    subtitle={`Updates for every family in ${t.student.className}`}
                    leading={<Avatar initials={t.teacher.initials} src={t.teacher.avatarUrl} />}
                    trailing={c.unread > 0 ? <Chip tone="attention">{c.unread} new</Chip> : null}
                    to={`/parent/chat/${c.id}`}
                  />
                ))}
              </List>
            </section>
            <section className={styles.tight} aria-labelledby="private-chat">
              <h2 id="private-chat" className={styles.title}>
                Private
              </h2>
              <List label="Private conversations">
                {list.private.map((c) => (
                  <ListRow
                    key={c.id}
                    title={c.teacher}
                    subtitle={`Private · About ${c.student?.firstName ?? t.student.firstName}’s pickup · Only your family and the teacher`}
                    leading={<Avatar initials={t.teacher.initials} src={t.teacher.avatarUrl} />}
                    trailing={c.unread > 0 ? <Chip tone="attention">{c.unread} new</Chip> : null}
                    to={`/parent/chat/${c.id}`}
                  />
                ))}
              </List>
            </section>
          </>
        )}
      </ApiContent>
    </ScrollScreen>
  );
}
