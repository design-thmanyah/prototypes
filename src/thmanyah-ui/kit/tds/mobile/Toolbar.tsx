import type { ReactNode } from 'react'
import { Icon, type IconName } from '../../parts/Icon'
import { press } from '../press'
import { Glass } from './LiquidGlass'
import { StatusBar } from './StatusBar'
import './Toolbar.css'

// The toolbars of the Mobile Library's Navigation Bar page (3278:18):
// `_Toolbar Button` (137:8344) and `- Duo` (3405:15939), `_Toolbar - Top -
// iPhone` (3286:57), `- iPhone Duo` (3402:8638), `_Toolbar - Vertical -
// iPhone Duo` (3468:3930), `_Toolbar Title / Brand` (3363:29758) and
// `/ Profile` (3363:29767). Slots are named as the library names them:
// Leading is the start (the right in Arabic), Trailing the end.

/** One action in a toolbar button's capsule. */
export interface ToolbarAction {
  icon: IconName
  /** Its accessible name. */
  label: string
  onPress?: () => void
  filled?: boolean
}

export type ToolbarButtonHierarchy = 'secondary' | 'tertiary'

export interface ToolbarButtonProps {
  /** Icon (a capsule of up to six 36 icon targets) or Text (a label, 12 to the sides). */
  type?: 'icon' | 'text'
  /** Secondary is white with black ink; Tertiary is the dark glass with 75% ink. */
  hierarchy?: ToolbarButtonHierarchy
  /** Liquid Glass (default) or the flat fill (white, or #787880 at 32%). */
  glass?: boolean
  /** iPhone (44 tall, 4 in) or Duo (48, 6 in). */
  device?: 'iphone' | 'duo'
  /** Duo: Vertical stacks the actions (48 wide) for the vertical toolbar. */
  orientation?: 'horizontal' | 'vertical'
  /** Type Icon, one action: its glyph. */
  icon?: IconName
  /** Type Icon: up to six actions in one capsule, gap 12 (`Show Action 2`…`6`). */
  actions?: ToolbarAction[]
  /** Type Text: the label (Label/md 14/20 medium). */
  label?: ReactNode
  /** Type Text: `Show Icon Leading` / `Show Icon Trailing`. */
  iconLeading?: IconName
  iconTrailing?: IconName
  /** The single action (Type Text, or Type Icon with `icon`). */
  onPress?: () => void
  /** Accessible name for a lone `icon`. */
  ariaLabel?: string
  className?: string
}

/**
 * TDS `_Toolbar Button`: a capsule on the bar. Icon: 44 tall, 4 to the
 * sides, each action a 36 target with the 24 glyph, gap 12, so 1 → 44,
 * 3 → 140 (the Duo's 48 with 6 in: 3 → 144). Text: 60 × 44, 12 to the
 * sides. Tertiary glass ink is #bfbfbf; Secondary is white with black ink.
 */
export function ToolbarButton({ type = 'icon', hierarchy = 'tertiary', glass = true, device = 'iphone', orientation = 'horizontal', icon, actions, label, iconLeading, iconTrailing, onPress, ariaLabel, className }: ToolbarButtonProps) {
  const list: ToolbarAction[] = actions ?? (icon ? [{ icon, label: ariaLabel ?? '', onPress }] : [])
  const single = type === 'text' || list.length <= 1
  const whole = single ? onPress ?? list[0]?.onPress : undefined
  const body =
    type === 'text' ? (
      <>
        {iconLeading && <Icon name={iconLeading} size={20} />}
        <span className="thm-m-tbtn__label">{label}</span>
        {iconTrailing && <Icon name={iconTrailing} size={20} />}
      </>
    ) : (
      list.slice(0, 6).map((a, i) => (
        <span key={i} className="thm-m-tbtn__hit" data-cursor={a.onPress && !single ? 'hand' : undefined} aria-label={single ? undefined : a.label} {...(!single ? press(a.onPress, a.label) : {})}>
          <Icon name={a.icon} size={24} filled={a.filled} />
        </span>
      ))
    )
  const attrs = {
    className: `thm-m-tbtn${className ? ` ${className}` : ''}`,
    'data-type': type,
    'data-hierarchy': hierarchy,
    'data-device': device,
    'data-orientation': device === 'duo' ? orientation : undefined,
    'data-flat': glass ? undefined : '',
    'data-cursor': whole ? 'hand' : undefined,
    'aria-label': single && type === 'icon' ? list[0]?.label || ariaLabel : undefined,
    ...(whole ? press(whole, typeof label === 'string' ? label : list[0]?.label) : {}),
  }
  if (glass) {
    return <Glass as="span" material="control" tint={hierarchy} {...attrs}>{body}</Glass>
  }
  return <span {...attrs}>{body}</span>
}

function TitleBlock({ title, subtitle, showTitle = true, className }: { title?: ReactNode; subtitle?: ReactNode; showTitle?: boolean; className: string }) {
  if (!showTitle && !subtitle) return <span className={className} />
  return (
    <span className={className}>
      {showTitle && title != null && <span className="thm-m-tbar__title">{title}</span>}
      {subtitle != null && <span className="thm-m-tbar__sub">{subtitle}</span>}
    </span>
  )
}

export type ToolbarStyle = 'inline' | 'leading' | 'large' | 'compact'

export interface ToolbarTopProps {
  /** Inline: the title centred over the bar. Leading: the title after the leading slot. Large: a 32/38 title under the controls. Compact: a 20/24 title at the start, no leading slot. */
  style?: ToolbarStyle
  title?: ReactNode
  /** `Show Subtitle`: 12/16 at 50% under the title (14/20 in Large). */
  subtitle?: ReactNode
  showTitle?: boolean
  /**
   * The start slot (the right in Arabic): back, close or a brand title. Gap 8.
   * @example
   * leading={<ToolbarButton icon="chevron-left" ariaLabel="رجوع" onPress={back} />}
   */
  leading?: ReactNode
  /**
   * The end slot: up to a capsule of actions. Gap 8.
   * @example
   * trailing={<ToolbarButton icon="more" ariaLabel="المزيد" onPress={openMenu} />}
   */
  trailing?: ReactNode
  /** `Show Center`: a control centred over the bar, 68 in from each side (a segmented control, a season pill). */
  center?: ReactNode
  className?: string
}

/**
 * TDS `_Toolbar - Top - iPhone`: 60 tall (Large 110), 16 to the sides and
 * 16 below, the 44 row, gap 12. Inline centres the title (16/20 medium) in
 * the whole 60, as the library does, so a lone title sits 8 below the
 * buttons' centre; Leading and Compact start it after the slot.
 */
export function ToolbarTop({ style = 'inline', title, subtitle, showTitle = true, leading, trailing, center, className }: ToolbarTopProps) {
  const cls = `thm-m-tbar${className ? ` ${className}` : ''}`
  if (style === 'large') {
    return (
      <div className={cls} data-style="large">
        <div className="thm-m-tbar__bar">
          <span className="thm-m-tbar__slot" data-slot="leading">{leading}</span>
          <span className="thm-m-tbar__spacer" />
          <span className="thm-m-tbar__slot" data-slot="trailing">{trailing}</span>
        </div>
        <TitleBlock title={title} subtitle={subtitle} showTitle={showTitle} className="thm-m-tbar__text" />
      </div>
    )
  }
  return (
    <div className={cls} data-style={style}>
      <span className="thm-m-tbar__slot" data-slot="leading">{style === 'compact' ? null : leading}</span>
      {style === 'inline' ? <span className="thm-m-tbar__spacer" /> : <TitleBlock title={title} subtitle={subtitle} showTitle={showTitle} className="thm-m-tbar__text" />}
      <span className="thm-m-tbar__slot" data-slot="trailing">{trailing}</span>
      {style === 'inline' && !center && <TitleBlock title={title} subtitle={subtitle} showTitle={showTitle} className="thm-m-tbar__text" />}
      {center && <span className="thm-m-tbar__center">{center}</span>}
    </div>
  )
}

export type ToolbarDuoStyle = 'leading-2-line' | 'compact' | 'large' | 'leading' | 'outer-portrait'

export interface ToolbarTopDuoProps {
  /** Leading 2 Line: title over subtitle. Compact: a 28/36 title. Large: the 28/36 title under the controls. Leading: one 16/20 line. Outer Portrait: the outer screen, the title alone. */
  style?: ToolbarDuoStyle
  title?: ReactNode
  subtitle?: ReactNode
  showTitle?: boolean
  /** The start slot: a 48 Duo toolbar button. */
  leading?: ReactNode
  /** The end slot: a Duo capsule of actions. */
  trailing?: ReactNode
  /** `Show Status Bar`: the Duo's horizontal status bar, always at the physical right (by the hinge camera). */
  showStatusBar?: boolean
  /** `Show Reserved Region`: the camera's 44 circle over the status bar. */
  showReservedRegion?: boolean
  time?: ReactNode
  className?: string
}

/**
 * TDS `_Toolbar - Top - iPhone Duo`: 24 in at the top and sides, 10 below
 * (12 for Leading and Outer Portrait), gap 12, the 48 controls; 82 / 84 /
 * 126 tall. The status bar keeps the physical right in either direction.
 */
export function ToolbarTopDuo({ style = 'leading-2-line', title, subtitle, showTitle = true, leading, trailing, showStatusBar = true, showReservedRegion, time, className }: ToolbarTopDuoProps) {
  const cls = `thm-m-dtbar${className ? ` ${className}` : ''}`
  const outer = style === 'outer-portrait'
  const status = showStatusBar && !outer && (
    <span className="thm-m-dtbar__status">
      <StatusBar device="duo" type="horizontal" time={time} />
      {showReservedRegion && <span className="thm-m-dtbar__camera" aria-hidden />}
    </span>
  )
  const text = <TitleBlock title={title} subtitle={outer ? undefined : subtitle} showTitle={showTitle} className="thm-m-dtbar__text" />
  if (style === 'large') {
    return (
      <div className={cls} data-style="large">
        <div className="thm-m-dtbar__row">
          {leading != null && <span className="thm-m-dtbar__slot">{leading}</span>}
          <span className="thm-m-dtbar__spacer" />
          {trailing != null && <span className="thm-m-dtbar__slot">{trailing}</span>}
          {status}
        </div>
        {text}
      </div>
    )
  }
  return (
    <div className={cls} data-style={style}>
      {!outer && leading != null && <span className="thm-m-dtbar__slot">{leading}</span>}
      {text}
      {!outer && trailing != null && <span className="thm-m-dtbar__slot">{trailing}</span>}
      {status}
    </div>
  )
}

export interface ToolbarVerticalProps {
  /** `Top Actions`: Duo buttons (Vertical) under the status bar, gap 12. */
  topActions?: ReactNode
  /** `Bottom Actions`: at the foot. */
  bottomActions?: ReactNode
  showStatusBar?: boolean
  /** `Show Camera`: the 48 × 42 space the hinge camera punches out at the top. */
  showCamera?: boolean
  time?: ReactNode
  className?: string
}

/**
 * TDS `_Toolbar - Vertical - iPhone Duo`: an 84 × 678 column by the hinge,
 * 24 at the top, right and foot and 12 at the left, gap 8: the camera
 * space, the vertical status bar and the top actions, the bottom actions.
 */
export function ToolbarVertical({ topActions, bottomActions, showStatusBar = true, showCamera = true, time, className }: ToolbarVerticalProps) {
  return (
    <div className={`thm-m-vtbar${className ? ` ${className}` : ''}`} dir="ltr">
      {showCamera && <span className="thm-m-vtbar__camera" aria-hidden />}
      <div className="thm-m-vtbar__top">
        {showStatusBar && <StatusBar device="duo" type="vertical" time={time} />}
        {topActions && <div className="thm-m-vtbar__actions">{topActions}</div>}
      </div>
      {bottomActions && <div className="thm-m-vtbar__actions" data-at="bottom">{bottomActions}</div>}
    </div>
  )
}

/** The plan badge beside a title: Basic (green), Premium or the generic seal. */
function Badge({ plan = 'basic' }: { plan?: 'basic' | 'premium' }) {
  return (
    <span className="thm-m-ttitle__badge" data-plan={plan}>
      <Icon name={plan === 'premium' ? 'subscription-premium' : 'subscription-basic'} size={22} />
    </span>
  )
}

/** TDS `_Toolbar Title / Brand`: «اشتراك ثمانية» in Serif Display Black 18/22 and the 22 plan badge after it, gap 8, 44 tall. */
export function ToolbarTitleBrand({ label = 'اشتراك ثمانية', showBadge = true, plan, className }: { label?: ReactNode; showBadge?: boolean; plan?: 'basic' | 'premium'; className?: string }) {
  return (
    <span className={`thm-m-ttitle${className ? ` ${className}` : ''}`} data-kind="brand">
      <span className="thm-m-ttitle__label">{label}</span>
      {showBadge && <Badge plan={plan} />}
    </span>
  )
}

/** TDS `_Toolbar Title / Profile`: the user's name (16/20 medium) and the 22 plan badge, gap 8, 44 tall. */
export function ToolbarTitleProfile({ name = 'اسم المستخدم', showBadge = true, plan, className }: { name?: ReactNode; showBadge?: boolean; plan?: 'basic' | 'premium'; className?: string }) {
  return (
    <span className={`thm-m-ttitle${className ? ` ${className}` : ''}`} data-kind="profile">
      <span className="thm-m-ttitle__label">{name}</span>
      {showBadge && <Badge plan={plan} />}
    </span>
  )
}
