import { Icon } from '@/components/atoms';
import './ArrivalStatus.css';

/** Read-only status of arrival sharing. Sharing is off until the parent makes an explicit choice. */
export function ArrivalStatus({ title = 'Arrival updates', children }: { title?: string; children: string }) {
  return (
    <div className="kd-arrival">
      <Icon name="pin" />
      <div>
        <strong>{title}</strong>
        <p>{children}</p>
      </div>
    </div>
  );
}
