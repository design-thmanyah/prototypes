// TDS Web: Thmanyah's web library (Figma TDS Web), rebuilt on top of the
// master parts in kit/tds. Only what the web draws differently or adds: the
// site header and footer, the hero, rails with carousel arrows, the web
// video and club cards, dialogs, alerts, menus, the web settings pieces and
// the web player bar. Classes are `thm-web-*`. One file per family, each
// importing its own CSS.
export { SiteHeader, SiteAvatar } from './Header'
export type { SiteHeaderProps } from './Header'
export { WebHero, HeroShow, HeroMatch, HeroClub, HeroLeague, HeroLiveBadge } from './Hero'
export type { WebHeroProps, HeroPage, WebHeroTeam } from './Hero'
export { WebRail, CarouselArrow } from './Rail'
export type { WebRailProps } from './Rail'
export { WebVideoCard, WebClubCard } from './Cards'
export type { WebVideoCardProps, WebVideoState } from './Cards'
export { SiteFooter } from './Footer'
export type { SiteFooterProps, SocialId } from './Footer'
export { CloseButton, ModalLayer, MessageDialog, WebModal, ActionFormModal } from './Modal'
export type { MessageDialogProps, WebModalProps } from './Modal'
export { AlertBanner } from './Alert'
export type { AlertBannerProps, AlertType } from './Alert'
export { DropdownMenu, DropdownItem, LanguageSwitch } from './Dropdown'
export type { DropdownItemProps } from './Dropdown'
export { SettingsSidebar, SettingsNavItem, SubscriptionCard, PaymentCardRow, TransactionsTable, TransactionBadge } from './Settings'
export type { SettingsSidebarProps, SettingsNavItemProps, SettingsSection, SubscriptionCardProps, SubscriptionState, Transaction, TransactionStatus } from './Settings'
export { WebPlayerBar, WebPlayerHeader, WebTimeline, WebIconButton, WebLiveButton, WebVolume } from './Player'
export type { WebPlayerBarProps } from './Player'
