import { useState } from 'react';
import { api } from '../../../api/client';
import type { AttentionItem } from '../../../api/types';
import { useApi } from '../../../api/useApi';
import { useTeacherClass } from '../../../app/TeacherClass';
import type { NavBadge, TeacherTab } from '../../../components';

/** One arrival state of one family. A parent who goes from approaching to arrived is new again. */
const keyOf = (item: AttentionItem) => `${item.student.id}:${item.kind}:${item.at}`;

export interface TeacherActivity {
  /** Counts for the bottom nav. Both numbers come straight from the API. */
  badges: Partial<Record<TeacherTab, NavBadge>>;
  /** Dots for the bottom nav: Alerts has activity newer than the last time the teacher opened it. */
  dots: Partial<Record<TeacherTab, boolean>>;
  /** Families who started approaching or arrived since the teacher last looked at Pickup. */
  newArrivals: AttentionItem[];
  /** The teacher has seen them (dismissed the alert). They stay in Needs attention. */
  acknowledge: () => void;
}

/**
 * What is waiting for the teacher on other tabs. Lives in the teacher layout, so it keeps
 * watching while the teacher is on Map, Chat or Alerts.
 *
 * `watchingPickup` is true on the Pickup board itself: arrivals show up there as cards, so they
 * count as seen and never raise an alert. `watchingAlerts` is true on the Alerts tab: opening it
 * marks everything there as seen, which clears the Alerts dot (heuristic eval: it never cleared).
 */
export function useTeacherActivity(
  watchingPickup: boolean,
  watchingAlerts = false,
): TeacherActivity {
  const { classId } = useTeacherClass();
  const board = useApi(() => api.teacher.getPickupBoard(classId), [classId]);
  const chats = useApi(() => api.teacher.getConversations(), []);
  const alerts = useApi(() => api.teacher.getAlerts(classId), [classId]);
  const [seen, setSeen] = useState<ReadonlySet<string> | null>(null);
  const [alertsSeenAt, setAlertsSeenAt] = useState<string | null>(null);

  const arrivals = (board.data?.attention ?? []).filter((item) => item.kind !== 'message');
  const keys = arrivals.map(keyOf);
  const unseen = seen ? keys.filter((key) => !seen.has(key)) : keys;
  const markSeen = () => setSeen(new Set([...(seen ?? []), ...keys]));

  // Derived state, adjusted while rendering (no effect needed): whatever is already waiting when
  // the app opens is not news, and neither is anything that arrives while Pickup is on screen.
  if (board.data && (seen === null || (watchingPickup && unseen.length > 0))) markSeen();

  // The newest thing on the Alerts tab (ISO times compare as text).
  const latestAlert = alerts.data
    ? [...alerts.data.attention.map((a) => a.at), ...alerts.data.events.map((e) => e.at)]
        .filter(Boolean)
        .sort()
        .at(-1)
    : undefined;
  const alertsUnseen = Boolean(
    latestAlert && (alertsSeenAt === null || latestAlert > alertsSeenAt),
  );
  if (watchingAlerts && alertsUnseen && latestAlert) setAlertsSeenAt(latestAlert);

  const unread = chats.data
    ? [...chats.data.classes, ...chats.data.pickupConversations].filter((c) => c.unread > 0).length
    : 0;

  return {
    badges: {
      Pickup: { count: board.data?.counts.attention ?? 0, label: 'need attention' },
      Chat: { count: unread, label: unread === 1 ? 'unread conversation' : 'unread conversations' },
    },
    dots: { Alerts: alertsUnseen && !watchingAlerts },
    newArrivals: seen ? arrivals.filter((item) => !seen.has(keyOf(item))) : [],
    acknowledge: markSeen,
  };
}
