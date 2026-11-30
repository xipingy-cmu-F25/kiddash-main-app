const unit = (count: number, one: string) => `${count} ${one}${count === 1 ? '' : 's'}`;

/** “10 minutes”, “1 hour”, “1 hour 15 minutes” (T10, P20). The mock backend words late updates the same way. */
export function waitLength(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (!hours) return unit(minutes, 'minute');
  return minutes ? `${unit(hours, 'hour')} ${unit(minutes, 'minute')}` : unit(hours, 'hour');
}

/** “10 more minutes”, “1 more hour”, “1 hour 15 more minutes” (T09 suggested reply). */
export function moreTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (!hours) return `${minutes} more minute${minutes === 1 ? '' : 's'}`;
  if (!minutes) return `${hours} more hour${hours === 1 ? '' : 's'}`;
  return `${unit(hours, 'hour')} ${minutes} more minute${minutes === 1 ? '' : 's'}`;
}
