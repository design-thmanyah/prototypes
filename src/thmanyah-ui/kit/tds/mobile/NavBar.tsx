import { useRef, type ReactNode } from 'react'
import { Icon } from '../../parts/Icon'
import { press } from '../press'
import { GlassButton, GlassPill, ScrollEdge } from './Glass'
import { Glass } from './LiquidGlass'
import { useBackdropLight } from './GlassBackdrop'
import { StatusBar } from './StatusBar'
import { ToolbarTop, ToolbarTopDuo, ToolbarVertical, type ToolbarTopProps, type ToolbarTopDuoProps, type ToolbarVerticalProps } from './Toolbar'
import './NavBar.css'

/**
 * The toolbar styles of `_Toolbar - Top - iPhone` (137:10070):
 * default (centred title), two-line (centred title over a subtitle),
 * two-line-start (the pair at the start, beside back), large (a 32/38 title
 * block under the controls), compact (no back; a 24 title at the start),
 * subscribe («اشتراك ثمانية» in Serif Display beside the green seal, a
 * close at the end), profile (the user's name and seal, settings at the
 * end), season (back and the «26/27» glass pill).
 */
export type NavStyle = 'default' | 'two-line' | 'two-line-start' | 'large' | 'compact' | 'subscribe' | 'profile' | 'season'

export interface NavBarProps {
  variant?: NavStyle
  title?: ReactNode
  subtitle?: ReactNode
  /** Back pressed. Draws the glass back button at the start (the right in Arabic; the arrow points right). */
  onBack?: () => void
  /** Up to three trailing glass buttons (`GlassButton`, `GlassPill`), at the end (the left in Arabic), gap 8. */
  actions?: ReactNode
  /** season: the pill's words («26/27»). */
  season?: ReactNode
  onSeason?: () => void
  /** subscribe: the close at the end. */
  onClose?: () => void
  /** A row under the toolbar: the 48 `GlassSearch`. */
  search?: ReactNode
  /** A row under the toolbar: a `FilterBar`. */
  filters?: ReactNode
  /** A row under the toolbar: `FilterTabs` (the home hero's «مباريات» «برامج»). */
  tabs?: ReactNode
  /** Space above the toolbar for the status bar when the bar sits at the screen's top (62 on iPhone). */
  safe?: number
  /** The scroll-edge blur. On by default; off over a hero's art. */
  edge?: boolean
}

/**
 * TDS Navigation Bar, iPhone (139:7530): the toolbar row (16 to the sides,
 * 16 below) with back at the start and the trailing group at the end, the
 * title centred at 16/20 medium; then optional search, filter and filter-tab
 * rows. The scroll-edge blur sits behind and runs 16 below.
 */
export function NavBar({ variant = 'default', title, subtitle, onBack, actions, season, onSeason, onClose, search, filters, tabs, safe = 0, edge = true }: NavBarProps) {
  const back = onBack && variant !== 'compact' && variant !== 'subscribe' && variant !== 'profile' ? <GlassButton icon="arrow-left" label="رجوع" onPress={onBack} data-target="back" /> : null
  const centred = variant === 'default' || variant === 'two-line'
  return (
    <div className="thm-m-nav" data-variant={variant} style={safe ? { paddingTop: safe } : undefined}>
      {edge && <ScrollEdge edge="top" />}
      <div className="thm-m-nav__row">
        <div className="thm-m-nav__lead">
          {back}
          {variant === 'season' && season && <GlassPill icon="chevron-down" onPress={onSeason} data-target="season"><bdi>{season}</bdi></GlassPill>}
          {variant === 'two-line-start' && (
            <span className="thm-m-nav__stack" data-align="start">
              <span className="thm-m-nav__t2">{title}</span>
              {subtitle && <span className="thm-m-nav__sub">{subtitle}</span>}
            </span>
          )}
          {variant === 'compact' && <span className="thm-m-nav__compact">{title}</span>}
          {variant === 'subscribe' && (
            <span className="thm-m-nav__brand">
              <span className="thm-m-nav__serif">{title ?? 'اشتراك ثمانية'}</span>
              <span className="thm-m-nav__seal"><Icon name="subscription-fill" size={22} /></span>
            </span>
          )}
          {variant === 'profile' && (
            <span className="thm-m-nav__brand">
              <span className="thm-m-nav__name">{title}</span>
              <span className="thm-m-nav__seal"><Icon name="subscription-fill" size={18} /></span>
            </span>
          )}
        </div>
        {centred && title && (
          <span className="thm-m-nav__title">
            <span className={variant === 'two-line' ? 'thm-m-nav__t2' : undefined}>{title}</span>
            {variant === 'two-line' && subtitle && <span className="thm-m-nav__sub">{subtitle}</span>}
          </span>
        )}
        <div className="thm-m-nav__trail">
          {actions}
          {variant === 'subscribe' && <GlassButton icon="close" label="إغلاق" onPress={onClose} />}
        </div>
      </div>
      {variant === 'large' && (
        <div className="thm-m-nav__large">
          <span className="thm-m-nav__display">{title}</span>
          {subtitle && <span className="thm-m-nav__sub">{subtitle}</span>}
        </div>
      )}
      {search && <div className="thm-m-nav__extra" data-row="search">{search}</div>}
      {filters && <div className="thm-m-nav__extra" data-row="filters">{filters}</div>}
      {tabs && <div className="thm-m-nav__extra" data-row="tabs">{tabs}</div>}
    </div>
  )
}

export interface NavigationBarProps extends Omit<ToolbarTopProps, 'className'> {
  /** iPhone (393 × 122: the 62 status bar over the 60 toolbar) or iPad (1194 × 102: the 42 status bar). */
  device?: 'iphone' | 'ipad'
  /** `Show Status Bar` (on by default). */
  showStatusBar?: boolean
  /** iPhone: the status bar's Dynamic Island. */
  dynamicIsland?: boolean
  /** `Scroll Edge Effect`: the soft top edge behind the whole bar, for content scrolling under it. */
  scrollEdge?: boolean
  /**
   * `Show Accessory`: a row under the toolbar (filter tabs, a search field), 16 to the sides, 8 below, gap 8.
   * @example
   * accessory={<FilterTabs variant="library" items={[{ id: 'all', label: 'الكل' }, { id: 'shows', label: 'برامج' }]} current={filter} onSelect={setFilter} />}
   */
  accessory?: ReactNode
  className?: string
}

/**
 * TDS `Navigation Bar` (3398:32991), the library's own: the status bar and
 * `_Toolbar - Top - iPhone` stacked, an optional accessory row and the soft
 * scroll edge behind. The same toolbar runs the iPad's 1194 width. `NavBar`
 * above is the older composition the patterns use; this one follows the
 * library's slots (`leading`, `trailing`, `center`, `style`).
 */
export function NavigationBar({ device = 'iphone', showStatusBar = true, dynamicIsland = true, scrollEdge, accessory, className, ...toolbar }: NavigationBarProps) {
  const ref = useRef<HTMLDivElement>(null)
  // Over light art the status bar and the title go dark, with the glass
  const light = useBackdropLight(ref)
  return (
    <div ref={ref} className={`thm-m-navbar${className ? ` ${className}` : ''}`} data-device={device} data-on-light={light || undefined}>
      {scrollEdge && <ScrollEdge edge="top" kind="soft" />}
      {showStatusBar && <StatusBar device={device} dynamicIsland={dynamicIsland} />}
      <ToolbarTop {...toolbar} />
      {accessory && <div className="thm-m-navbar__accessory">{accessory}</div>}
    </div>
  )
}

export interface NavigationBarDuoProps {
  /** Horizontal: the 466 × 82 top bar of the inner screen. Vertical: the 84 × 678 column by the hinge. */
  orientation?: 'horizontal' | 'vertical'
  /** Horizontal: the top toolbar (style defaults to Leading 2 Line). */
  toolbar?: Omit<ToolbarTopDuoProps, 'className'>
  /** Vertical: the column's slots. */
  vertical?: Omit<ToolbarVerticalProps, 'className'>
  scrollEdge?: boolean
  accessory?: ReactNode
  className?: string
}

/** TDS `Navigation Bar - iPhone Duo` (4055:4696): the Duo top toolbar (or the vertical one), the accessory row under it and the soft edge. */
export function NavigationBarDuo({ orientation = 'horizontal', toolbar, vertical, scrollEdge, accessory, className }: NavigationBarDuoProps) {
  if (orientation === 'vertical') {
    return (
      <div className={`thm-m-navbar${className ? ` ${className}` : ''}`} data-device="duo" data-orientation="vertical">
        {scrollEdge && <ScrollEdge edge="leading" kind="soft" />}
        <ToolbarVertical {...vertical} />
      </div>
    )
  }
  return (
    <div className={`thm-m-navbar${className ? ` ${className}` : ''}`} data-device="duo" data-orientation="horizontal">
      {scrollEdge && <ScrollEdge edge="top" kind="soft" />}
      <ToolbarTopDuo {...toolbar} />
      {accessory && <div className="thm-m-navbar__accessory">{accessory}</div>}
    </div>
  )
}

export interface FilterTabProps {
  label: ReactNode
  /** Selected: white with black ink and the 16 close mark at the end (8 in); otherwise the tertiary glass. */
  selected?: boolean
  onPress?: () => void
  /** The selected tab's close mark pressed. Falls back to `onPress`. */
  onClear?: () => void
}

/** TDS `_Filter Tab` (4498:3312): 36 tall, 8 by 12, Body 14/20 regular; selected adds the close mark at the end (gap 4, 8 in). */
export function FilterTab({ label, selected, onPress, onClear }: FilterTabProps) {
  const name = typeof label === 'string' ? label : undefined
  if (selected) {
    return (
      <span className="thm-m-ftab2" data-on="" data-cursor={onPress ? 'hand' : undefined} role="tab" aria-selected {...press(onClear ?? onPress, name)}>
        <span className="thm-m-ftab2__label">{label}</span>
        <Icon name="close" size={16} />
      </span>
    )
  }
  return (
    <Glass as="span" material="control" tint="tertiary" className="thm-m-ftab2" data-cursor={onPress ? 'hand' : undefined} role="tab" aria-selected={false} {...press(onPress, name)}>
      <span className="thm-m-ftab2__label">{label}</span>
    </Glass>
  )
}

/**
 * TDS Filter Tabs. `variant="library"` is the library's `Filter Tabs`
 * (4498:3379): `_Filter Tab`s from the start, gap 8, scrolling sideways;
 * tapping a tab selects it, tapping the selected one clears it
 * (`onSelect(undefined)`). The default (`hero`) is the older home-hero row
 * the patterns use: centred glass pills, 16 by 12, Label/lg 16/24.
 */
export function FilterTabs({ items, current, onSelect, variant = 'hero' }: { items: { id: string; label: ReactNode }[]; current?: string; onSelect?: (id: string) => void; variant?: 'hero' | 'library' }) {
  if (variant === 'library') {
    return (
      <div className="thm-m-ftabs2" role="tablist">
        {items.map((it) => (
          <FilterTab
            key={it.id}
            label={it.label}
            selected={it.id === current}
            onPress={onSelect ? () => onSelect(it.id) : undefined}
            onClear={onSelect ? () => (onSelect as (id: string | undefined) => void)(undefined) : undefined}
          />
        ))}
      </div>
    )
  }
  return (
    <div className="thm-m-ftabs" role={onSelect ? 'tablist' : undefined}>
      {items.map((it) => (
        <Glass as="span" material="control" key={it.id} className="thm-m-ftab" data-on={it.id === current || undefined} data-cursor="hand" {...press(onSelect ? () => onSelect(it.id) : undefined)} role={onSelect ? 'tab' : undefined} aria-selected={onSelect ? it.id === current : undefined}>
          {it.label}
        </Glass>
      ))}
    </div>
  )
}
