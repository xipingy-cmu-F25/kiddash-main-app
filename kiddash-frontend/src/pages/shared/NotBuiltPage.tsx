import { useParams } from 'react-router-dom';
import { Text } from '@/components/atoms';
import { EmptyState } from '@/components/molecules';
import { AppHeader, BottomNav, NAV_ITEMS, type Role } from '@/components/organisms';
import { PhoneScreen } from '@/components/templates';
import { DemoLink } from './DemoLink';

/** Keeps the navigation complete while a destination has no screen yet. */
export function NotBuiltPage({ role }: { role: Role }) {
  const { tab = '' } = useParams();
  const item = NAV_ITEMS[role].find((i) => i.key === tab);
  return (
    <PhoneScreen header={<AppHeader trailing={<DemoLink />} />} nav={<BottomNav role={role} current={tab} hrefFor={(key) => `#/${role}/${key}`} />}>
      <div className="kd-stack loose">
        <Text as="h1" variant="heading">{item?.label ?? 'Page not found'}</Text>
        <EmptyState title="This screen isn’t built yet">The components for it are in the style guide, ready to be put together.</EmptyState>
      </div>
    </PhoneScreen>
  );
}
