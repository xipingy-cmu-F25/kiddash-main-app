import { api } from '../../../api/client';
import { useApi } from '../../../api/useApi';
import type { NavBadge, ParentTab } from '../../../components';

/** Unread conversations for the parent's Chat tab, so a teacher's message is visible from any tab. */
export function useParentUnread(): Partial<Record<ParentTab, NavBadge>> {
  const chats = useApi(() => api.parent.getConversations(), []);
  const unread = chats.data
    ? [...chats.data.classes, ...chats.data.private].filter((c) => c.unread > 0).length
    : 0;
  return {
    Chat: { count: unread, label: unread === 1 ? 'unread conversation' : 'unread conversations' },
  };
}
