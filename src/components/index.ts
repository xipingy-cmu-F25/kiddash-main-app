// Shared UI. Import from here: `import { Button, ListRow } from '../../components';`
// Names match the Figma components (design-system.md §6). Preview them all at /dev/components.
export { AppHeader, type AppHeaderProps } from './AppHeader/AppHeader';
export {
  AttentionCard,
  type AttentionCardProps,
  type AttentionKind,
} from './AttentionCard/AttentionCard';
export { Avatar, type AvatarProps } from './Avatar/Avatar';
export { BottomSheet, type BottomSheetProps } from './BottomSheet/BottomSheet';
export { ParentNav, TeacherNav, type NavBadge } from './BottomNav/BottomNav';
export { PARENT_NAV, TEACHER_NAV, type ParentTab, type TeacherTab } from './BottomNav/navItems';
export { Button, type ButtonProps, type ButtonVariant } from './Button/Button';
export { Chip, type ChipTone } from './Chip/Chip';
export { Composer, type ComposerProps } from './Composer/Composer';
export { CountTile, CountTiles, type CountTileProps } from './CountTile/CountTile';
export { COUNT_LABELS, type CountKind } from './CountTile/countLabels';
export { Icon, type IconProps } from './Icon/Icon';
export { ICON_NAMES, type IconName } from './Icon/iconNames';
export { IconButton, type IconButtonProps } from './IconButton/IconButton';
export { List, ListRow, type ListRowProps, type ListRowVariant } from './ListRow/ListRow';
export { Logo } from './Logo/Logo';
export { MenuButton, type MenuButtonProps, type MenuItem } from './Menu/MenuButton';
export {
  DurationPicker,
  TimePicker,
  type DurationPickerProps,
  type TimePickerProps,
} from './DurationPicker/DurationPicker';
export { SlideToConfirm, type SlideToConfirmProps } from './SlideToConfirm/SlideToConfirm';
export { Toast, type ToastProps } from './Toast/Toast';
export { haptic } from './haptics';
export { MessageBubble, type MessageBubbleProps } from './MessageBubble/MessageBubble';
export { Notice, type NoticeProps, type NoticeTone } from './Notice/Notice';
export { SearchField, type SearchFieldProps } from './SearchField/SearchField';
export {
  SegmentedControl,
  type SegmentedControlProps,
  type SegmentOption,
} from './SegmentedControl/SegmentedControl';
export {
  Skeleton,
  SkeletonBlock,
  type SkeletonProps,
  type SkeletonShape,
} from './Skeleton/Skeleton';
export { Spinner } from './Spinner/Spinner';
export { TextLink, type TextLinkProps } from './TextLink/TextLink';
export { VisuallyHidden } from './VisuallyHidden/VisuallyHidden';
export { cx } from './cx';
export {
  CampusMap,
  STALE_REPORT_MINUTES,
  type CampusMapArea,
  type CampusMapGate,
  type CampusMapProps,
  type CampusPerson,
} from './CampusMap/CampusMap';
export {
  DragSheet,
  SHEET_HALF_RATIO,
  type DragSheetProps,
  type SheetSnap,
} from './DragSheet/DragSheet';
export { GuardianMatch, type GuardianMatchProps } from './GuardianMatch/GuardianMatch';
export { IdentityPair, type PersonSummary } from './IdentityPair/IdentityPair';
export { Scanner, type ScannerProps, type ScannerState } from './Scanner/Scanner';
export { type CameraProblem, type CameraStatus } from './Scanner/useQrCamera';
export { SummaryCard, type SummaryCardItem } from './SummaryCard/SummaryCard';
export {
  JourneyScene,
  type JourneySceneProps,
  type JourneyState,
} from './JourneyScene/JourneyScene';
export { OpenRow, type OpenRowProps } from './OpenRow/OpenRow';
export { PickupPass, type PickupPassProps } from './PickupPass/PickupPass';
export { LateCard, type LateCardProps } from './LateCard/LateCard';
export { RingingBanner } from './RingingBanner/RingingBanner';
export { useSwipe } from './useSwipe';
