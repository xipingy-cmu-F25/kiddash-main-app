import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../../api/client';
import { useApi } from '../../../api/useApi';
import { Avatar, Button, TextLink } from '../../../components';
import { ApiContent } from '../../shared/ScreenStates';
import styles from '../../shared/screen.module.css';

/** T14 · Student details — F(19-1164) — `/teacher/students/:studentId`. */
export function T14StudentDetailsScreen() {
  const { studentId = '' } = useParams();
  const navigate = useNavigate();
  const state = useApi(
    () => Promise.all([api.teacher.getStudent(studentId), api.teacher.me()]),
    [studentId],
  );
  return (
    <>
      <Button variant="plain" size="compact" className={styles.back} onClick={() => navigate(-1)}>
        ‹ Back
      </Button>
      <ApiContent
        state={state}
        shapes={['title', 'card', 'card', 'card']}
        backTo="/teacher/remaining"
        backLabel="View remaining students"
      >
        {([details, me]) => {
          const { student, pickupToday, plan, pickup } = details;
          const where = student.location;
          return (
            <div className={styles.stack}>
              <div className={styles.sectionHead}>
                <div className={styles.intro}>
                  <h1 className={styles.heading}>{student.displayName}</h1>
                  <p className={styles.lead}>
                    {student.className} · {me.name}
                  </p>
                </div>
                <Avatar initials={student.initials} src={student.avatarUrl} />
              </div>
              <dl className={styles.details}>
                <div>
                  <dt>Current location</dt>
                  {where ? (
                    <>
                      <dd className={styles.strong}>{where.text}</dd>
                      <dd className={styles.muted}>
                        Reported today at {where.reportedLabel} by {where.reportedBy}
                      </dd>
                    </>
                  ) : (
                    <dd>Picked up</dd>
                  )}
                </div>
                <div>
                  <dt>Pickup today</dt>
                  <dd className={styles.strong}>{pickupToday.label}</dd>
                  {pickupToday.approved && <dd>On approved pickup list ✓</dd>}
                </div>
                <div>
                  <dt>Today’s plan</dt>
                  <dd className={styles.strong}>
                    {plan.gate} · {plan.expectedLabel || plan.scheduledLabel}
                  </dd>
                  <dd>{plan.statusText}</dd>
                </div>
                {pickup && (
                  <div>
                    <dt>Pickup record</dt>
                    <dd>
                      <TextLink to={`/teacher/history/${pickup.id}`}>{pickup.line}</TextLink>
                    </dd>
                  </div>
                )}
              </dl>
              {details.conversationId && (
                <Button
                  variant="secondary"
                  icon="chat"
                  onClick={() => navigate(`/teacher/chat/${details.conversationId}`)}
                >
                  Message guardian
                </Button>
              )}
            </div>
          );
        }}
      </ApiContent>
    </>
  );
}
