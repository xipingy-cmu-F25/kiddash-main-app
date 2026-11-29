import { Icon, TextLink } from '../../../components';

/** “‹ Back to pickup” at the top of the screens behind the pickup board. */
export function BackLink({
  to = '/teacher',
  onClick,
  children = 'Back to pickup',
}: {
  to?: string;
  onClick?: () => void;
  children?: string;
}) {
  return onClick ? (
    <TextLink flush onClick={onClick}>
      <Icon name="back" />
      {children}
    </TextLink>
  ) : (
    <TextLink flush to={to}>
      <Icon name="back" />
      {children}
    </TextLink>
  );
}
