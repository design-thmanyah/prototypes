import type { HTMLAttributes, ReactNode } from 'react'
import { Icon, type IconName } from '../parts/Icon'
import { OptionSwitch } from './OptionItem'
import { press } from './press'
import './Settings.css'

/** The nine TDS avatar colors: a 25% disc with the initial in the solid. */
export type AvatarColor = 'green' | 'fuchsia' | 'yellow' | 'maroon' | 'blue' | 'coral' | 'violet' | 'sea' | 'taupe'

/**
 * TDS Avatar: an initial on a 25% tinted disc (green by default, as Settings
 * draws the signed-in user). `progress` (0 to 1) rings it with profile
 * completion and hangs the percent badge under it; `subscribed` puts the
 * green seal on its corner.
 */
export function ThmAvatar({ initial, color = 'green', size = 80, progress, subscribed }: { initial: ReactNode; color?: AvatarColor; size?: number; progress?: number; subscribed?: boolean }) {
  return (
    <span className="thm-avatar" data-color={color} style={{ width: size, height: size, fontSize: size * 0.375 }}>
      <span className="thm-avatar__initial">{initial}</span>
      {progress !== undefined && (
        <>
          <Ring value={progress} size={size} stroke={2.8} start="bottom" className="thm-avatar__ring" />
          <span className="thm-avatar__pct" dir="ltr">{Math.round(progress * 100)}%</span>
        </>
      )}
      {subscribed && <Icon name="subscription-basic" size={Math.max(16, size * 0.25)} className="thm-avatar__seal" />}
    </span>
  )
}

/** A progress ring: a 12% track and the arc, clockwise with round caps. */
export function Ring({ value, size, stroke, start = 'top', className }: { value: number; size: number; stroke: number; start?: 'top' | 'bottom'; className?: string }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <svg className={`thm-ring${className ? ` ${className}` : ''}`} width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${c * Math.min(1, Math.max(0, value))} ${c}`}
        transform={`rotate(${start === 'top' ? -90 : 90} ${size / 2} ${size / 2})`}
        className="thm-ring__arc"
      />
    </svg>
  )
}

export interface NavItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  icon?: IconName
  /** Something drawn in the icon's place (a mark, a badge). Wins over `icon`. */
  lead?: ReactNode
  title: ReactNode
  subtitle?: ReactNode
  /** The green seal after the title: a plan feature. */
  subscription?: boolean
  /** The end: a value at 50% before the chevron («العربية»). */
  value?: ReactNode
  /** The end is the 64px switch instead of a chevron. */
  toggle?: boolean
  on?: boolean
  /** A bell with a count instead of a chevron. */
  count?: number
  /** Prominent: a #1a1a1a card, the icon above the title. */
  prominent?: boolean
  /** The row pressed: open it, or flip its switch. */
  onPress?: () => void
}

/**
 * TDS Settings Navigation List Item: a settings row. A 24px icon and a 14/18
 * title at the start, a value at 50% and a chevron (pointing to the end) at
 * the end. No fill, no divider; `prominent` is the card version.
 */
export function NavItem({ icon, lead, title, subtitle, subscription, value, toggle, on, count, prominent, onPress, className, ...rest }: NavItemProps) {
  return (
    <div {...rest} className={`thm-nav${className ? ` ${className}` : ''}`} data-prominent={prominent || undefined} data-cursor="hand" {...press(onPress)} role={onPress && toggle ? 'switch' : onPress ? 'button' : undefined} aria-checked={onPress && toggle ? !!on : undefined}>
      <span className="thm-nav__lead">
        {lead ?? (icon && <Icon name={icon} size={24} />)}
        <span className="thm-nav__text">
          <span className="thm-nav__title">
            {title}
            {subscription && <Icon name="subscription-basic" size={16} />}
          </span>
          {subtitle && <span className="thm-nav__subtitle">{subtitle}</span>}
        </span>
      </span>
      {toggle ? (
        <OptionSwitch on={on} />
      ) : count !== undefined ? (
        <span className="thm-nav__count"><Icon name="bell-fill" size={16} /><bdi>{count}</bdi></span>
      ) : (
        <span className="thm-nav__end">
          {value && <span className="thm-nav__value">{value}</span>}
          <Icon name="chevron-right" size={20} />
        </span>
      )}
    </div>
  )
}

/**
 * TDS Settings User Info: the signed-in header. The avatar (80, green), the
 * name at 24/28 and the phone at 50% as an LTR run, a chevron at the end.
 */
export function UserInfo({ name, phone, initial, progress, subscribed, onOpen }: { name: ReactNode; phone?: ReactNode; initial: ReactNode; progress?: number; subscribed?: boolean; onOpen?: () => void }) {
  return (
    <div className="thm-user" data-target="user" data-cursor="hand" {...press(onOpen)}>
      <span className="thm-user__lead">
        <ThmAvatar initial={initial} progress={progress} subscribed={subscribed} />
        <span className="thm-user__text">
          <span className="thm-user__name">{name}</span>
          {phone && <bdi className="thm-user__phone">{phone}</bdi>}
        </span>
      </span>
      <Icon name="chevron-right" size={24} />
    </div>
  )
}

/**
 * TDS Settings Completion Step: a 6% card nudging the profile along. A mint
 * ring with «6/8» at its centre, a red dot and an eyebrow at 75%, a bold
 * title.
 */
export function CompletionCard({ done, total, eyebrow, title, onOpen }: { done: number; total: number; eyebrow: ReactNode; title: ReactNode; onOpen?: () => void }) {
  return (
    <div className="thm-complete" data-target="complete" data-cursor="hand" {...press(onOpen)}>
      <span className="thm-complete__ring">
        <Ring value={total ? done / total : 0} size={56} stroke={3.92} />
        <span dir="ltr">{done}/{total}</span>
      </span>
      <span className="thm-complete__text">
        <span className="thm-complete__eyebrow"><span className="thm-complete__dot" />{eyebrow}</span>
        <span className="thm-complete__title">{title}</span>
      </span>
    </div>
  )
}

/**
 * TDS Settings Device Item: a signed-in device. Its glyph at 32, the name at
 * 16/24 and when it was last active at 50%, a frosted «إزالة» at the end.
 * `current` marks this device: «(الجهاز الحالي)» and «متصل الآن» in green.
 */
export function DeviceItem({ device = 'mobile', name, meta, current, action = 'إزالة', onRemove }: { device?: 'mobile' | 'tablet' | 'desktop' | 'tv'; name: ReactNode; meta?: ReactNode; current?: boolean; action?: ReactNode; onRemove?: () => void }) {
  return (
    <div className="thm-device" data-current={current || undefined}>
      <span className="thm-device__lead">
        <Icon name={device} size={32} />
        <span className="thm-device__text">
          <span className="thm-device__name">{name}{current && ' (الجهاز الحالي)'}</span>
          <span className="thm-device__meta">{current ? 'متصل الآن' : meta}</span>
        </span>
      </span>
      {!current && <span className="thm-btn" data-variant="tertiary" data-size="sm" data-target="device-remove" data-cursor="hand" {...press(onRemove)}>{action}</span>}
    </div>
  )
}

/**
 * TDS Subscription Tag: the green seal and «للمشتركين فقط» in Serif Display
 * Medium, the one place a serif sets a small UI label (a brand exception).
 */
export function SubscriptionTag({ children = 'للمشتركين فقط', size = 'md' }: { children?: ReactNode; size?: 'md' | 'lg' }) {
  return (
    <span className="thm-subtag" data-size={size}>
      <Icon name="subscription-basic" size={size === 'lg' ? 16 : 14} />
      {children}
    </span>
  )
}

/**
 * TDS Metadata: the line under a title. Items at 13/18 and 75% split by 3px
 * dots («برنامج • فئة • 2025»), and the subscription tag after a bar when
 * it needs a plan.
 */
export function MetaLine({ items, subscribers }: { items: ReactNode[]; subscribers?: boolean }) {
  return (
    <span className="thm-meta">
      {subscribers && <><SubscriptionTag /><span className="thm-meta__bar">|</span></>}
      <span className="thm-meta__items">
        {items.map((it, i) => (
          <span key={i} className="thm-meta__item">{i > 0 && <span className="thm-meta__dot" />}{it}</span>
        ))}
      </span>
    </span>
  )
}
