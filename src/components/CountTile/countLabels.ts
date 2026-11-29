export type CountKind = 'attention' | 'pickedUp' | 'remaining';

export const COUNT_LABELS: Record<CountKind, string> = {
  attention: 'Attention',
  pickedUp: 'Picked up',
  remaining: 'Remaining',
};
