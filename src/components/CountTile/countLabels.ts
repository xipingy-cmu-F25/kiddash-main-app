export type CountKind = 'attention' | 'pickedUp' | 'remaining' | 'notArrived' | 'arrived';

export const COUNT_LABELS: Record<CountKind, string> = {
  attention: 'Attention',
  pickedUp: 'Picked up',
  remaining: 'Remaining',
  notArrived: 'Not arrived',
  arrived: 'Arrived',
};
