// Display helpers so screens read the way they do in Figma ("3:15 PM", "2 min ago").

export function formatTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function formatDayTime(iso, nowIso) {
  if (!iso) return '';
  const d = new Date(iso);
  const n = new Date(nowIso ?? Date.now());
  const sameDay = d.toDateString() === n.toDateString();
  const y = new Date(n); y.setDate(n.getDate() - 1);
  const day = sameDay ? 'Today' : d.toDateString() === y.toDateString() ? 'Yesterday'
    : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  return `${day}, ${formatTime(iso)}`;
}

export function formatRelative(iso, nowIso) {
  if (!iso) return '';
  const mins = Math.round((new Date(nowIso ?? Date.now()) - new Date(iso)) / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  return formatTime(iso);
}

/** "20 minutes", "1 hour", "1 hour 15 minutes" (late updates). */
export function formatDuration(totalMinutes) {
  const unit = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (!hours) return unit(minutes, 'minute');
  return minutes ? `${unit(hours, 'hour')} ${unit(minutes, 'minute')}` : unit(hours, 'hour');
}
