import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon, type IconName } from '../../parts/Icon'
import { press } from '../press'
import { GlassSearch, ScrollEdge } from './Glass'
import { Glass, GlassLens } from './LiquidGlass'
import { lensStep, useGlassSelection } from './GlassMotion'
import './TabBar.css'

/**
 * Apple's `tabBarMinimizeBehavior(.onScrollDown)` for a scroller you own:
 * true once the reader scrolls down past `after` points, false again on any
 * scroll back up or at the top. Pass it to `TabBar minimized` (and
 * `onExpand={reset}` so a tap on the folded bar opens it).
 *
 * ```tsx
 * const scroller = useRef<HTMLDivElement>(null)
 * const [minimized, reset] = useMinimizeOnScroll(scroller)
 * <TabBar minimized={minimized} onExpand={reset} … />
 * ```
 */
export function useMinimizeOnScroll(ref: { readonly current: HTMLElement | null }, { after = 80, slack = 8 }: { after?: number; slack?: number } = {}): [boolean, () => void] {
  const [min, setMin] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let last = el.scrollTop
    const on = () => {
      const y = el.scrollTop
      if (y <= 0) setMin(false)
      else if (y > last + slack && y > after) setMin(true)
      else if (y < last - slack) setMin(false)
      if (Math.abs(y - last) > slack) last = y
    }
    el.addEventListener('scroll', on, { passive: true })
    return () => el.removeEventListener('scroll', on)
  }, [ref, after, slack])
  return [min, () => setMin(false)]
}

export interface TabItem {
  id: string
  label: ReactNode
  /** The outline glyph (iPad, unselected). */
  icon: IconName
  /** The solid glyph: every tab on iPhone, the selected one on iPad. */
  iconOn: IconName
}

/** The iPhone tabs as the file draws them: الرئيسية, لقطات, حسابي (search is the separate circle). */
export const PHONE_TABS: TabItem[] = [
  { id: 'home', label: 'الرئيسية', icon: 'home', iconOn: 'home-fill' },
  { id: 'moments', label: 'لقطات', icon: 'video-play', iconOn: 'video-play-fill' },
  { id: 'account', label: 'حسابي', icon: 'user', iconOn: 'user-fill' },
]

/** The iPad tabs: search is a tab of its own. (The file spells «للقطات»; that is a typo, fixed here.) */
export const TABLET_TABS: TabItem[] = [
  { id: 'home', label: 'رئيسية', icon: 'home', iconOn: 'home-fill' },
  { id: 'moments', label: 'لقطات', icon: 'video-play', iconOn: 'video-play-fill' },
  { id: 'search', label: 'بحث', icon: 'search', iconOn: 'search-fill' },
  { id: 'account', label: 'حسابي', icon: 'user', iconOn: 'user-fill' },
]

/**
 * iOS 26's tab selection: the selected option's pill sits under a glass lens
 * that springs from tab to tab. Press and the lens swells past the bar and
 * magnifies what is under it; drag it along and let go to choose. The pill
 * fades as the glass clears, and comes back when it settles.
 */
function SelectionLens({ selector, index, count, onSelect, axis = 'x', grow, inset = 0, className, pill, children }: {
  selector: string
  /** -1: nothing selected here (the lens hides until pressed). */
  index: number
  count: number
  onSelect?: (i: number) => void
  axis?: 'x' | 'y'
  /** How much wider and taller the glass grows while held. */
  grow: [number, number]
  /** The pill this far inside the option at rest. */
  inset?: number
  className?: string
  /** The pill's class: its colour lives in CSS. */
  pill: string
  /** The options, told which one looks selected now (it follows a drag). */
  children: (on: number) => ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const sel = useGlassSelection(ref, { selector, index: Math.max(0, index), onSelect, axis, count })
  const box = sel.boxes[Math.max(0, Math.min(sel.boxes.length - 1, index))]
  const q = Math.max(0, sel.press)
  const m = Math.min(1, q)
  const glass = Math.round(m * 10) / 10
  const shown = index >= 0 || q > 0.02
  const w = box ? lensStep(box.w - 2 * inset + grow[0] * q) : 2
  const h = box ? lensStep(box.h - 2 * inset + grow[1] * q) : 2
  const cx = box ? (axis === 'x' ? sel.pos : box.x + box.w / 2) : 0
  const cy = box ? (axis === 'y' ? sel.pos : box.y + box.h / 2) : 0
  const ready = !!(box && sel.size)
  return (
    <GlassLens
      ref={ref}
      className={className}
      data-held={m > 0.05 || undefined}
      width={w}
      height={h}
      x={ready ? cx / sel.size!.w : 0.5}
      y={ready ? cy / sel.size!.h : 0.5}
      scale={shown ? 3 + 15 * q : 0}
      depth={8}
      curvature={10}
      chroma={0.25 * glass}
      glow={shown ? 0.12 * glass : 0}
      edgeHighlight={shown ? 0.12 + 0.25 * glass : 0}
      tintOpacity={0.08 * m}
      tintBlur={0}
      shadow={m > 0.05 ? `inset 0 0 0 0.5px rgba(255,255,255,.5), inset 0 1.5px 1px -1px rgba(255,255,255,.75), inset 0 -1.5px 1px -1px rgba(255,255,255,.3), 0 ${(8 * m).toFixed(1)}px ${(20 * m).toFixed(1)}px rgba(0,0,0,${(0.3 * m).toFixed(2)})` : 'none'}
      {...(onSelect ? sel.handlers : {})}
    >
      {ready && shown && <span className={pill} aria-hidden style={{ left: cx - w / 2, top: cy - h / 2, width: w, height: h, opacity: 1 - 0.85 * m }} />}
      {children(index >= 0 || m > 0.05 ? (sel.boxes.length ? sel.near : index) : -1)}
    </GlassLens>
  )
}

/** The tabs capsule: `Liquid Glass - Bar` 4 larger than its row on every side, the tabs overlapping by 10 (gap -10), the selected one on a #121212 pill under a sliding glass lens. */
function Tabs({ items, current, onSelect, tablet }: { items: TabItem[]; current: string; onSelect?: (id: string) => void; tablet?: boolean }) {
  const at = items.findIndex((t) => t.id === current)
  return (
    <Glass material="bar" className="thm-m-tabs" role={onSelect ? 'tablist' : undefined}>
      <SelectionLens selector=".thm-m-tab" index={at} count={items.length} onSelect={onSelect ? (i) => onSelect(items[i].id) : undefined} grow={[16, 18]} className="thm-m-tabs__lens" pill="thm-m-tabs__pill">
        {(lit) =>
          items.map((t, i) => {
            const on = i === lit
            return (
              <span key={t.id} className="thm-m-tab" data-on={on || undefined} data-target={`tab-${t.id}`} data-cursor="hand" {...press(onSelect ? () => onSelect(t.id) : undefined)} role={onSelect ? 'tab' : undefined} aria-selected={onSelect ? t.id === current : undefined}>
                <Icon name={tablet && !on ? t.icon : t.iconOn} size={28} />
                <span className="thm-m-tab__label">{t.label}</span>
              </span>
            )
          })
        }
      </SelectionLens>
    </Glass>
  )
}

/** A round glass on the bar: the 54 search circle (62 glass) or the 40 minimized / close circle (48 glass). */
function Circle({ icon, size, label, onPress, target }: { icon: IconName; size: 54 | 40; label: string; onPress?: () => void; target?: string }) {
  return (
    <Glass as="span" material="bar" className="thm-m-tabbar__circle" data-size={size} data-target={target} data-cursor="hand" aria-label={label} {...press(onPress, label)}>
      <Icon name={icon} size={size === 54 ? 28 : 24} />
    </Glass>
  )
}

export interface TabBarProps {
  /**
   * @example
   * items={[
   *   { id: 'home', label: 'الرئيسية', icon: 'home', iconOn: 'home-fill' },
   *   { id: 'sport', label: 'الرياضة', icon: 'goal', iconOn: 'goal-fill' },
   *   { id: 'account', label: 'حسابي', icon: 'user', iconOn: 'user-fill' },
   * ]}
   */
  items?: TabItem[]
  /** The selected tab's id. `search` is the library's Selected=Search: the search state. */
  current: string
  onSelect?: (id: string) => void
  /** Scrolling: the tabs fold into one 40 circle (the current tab) beside the 48 search field. */
  minimized?: boolean
  /** Search is open: the 48 search field and a 40 close circle replace the tabs. */
  searching?: boolean
  /** `Show Close`: the close circle beside the open search field (on by default). */
  showClose?: boolean
  query?: string
  placeholder?: string
  /** Typing in the open search field. */
  onQuery?: (value: string) => void
  /** The search circle (or the minimized field) pressed: open search. */
  onSearch?: () => void
  /** The close circle pressed: leave search. */
  onCloseSearch?: () => void
  /** The minimized circle pressed: unfold the tabs. */
  onExpand?: () => void
  /** The scroll-edge blur behind the bar. On by default. */
  edge?: boolean
  /** iPhone (393) or the Duo's Horizontal bar (466); the bar fills its width either way. */
  device?: 'iphone' | 'duo'
}

/**
 * TDS `Tab Bar - iPhone` (3524:17), and the Duo's Horizontal bar: the soft
 * bottom edge, 16 / 25 / 25 padding, gap 16. The tabs capsule (54 tall,
 * the glass 62) with Home at the start (the right in Arabic), solid 28
 * icons and 10/12 labels at 75%, the selected tab white on the #121212
 * pill; the 54 search circle at the end. Minimized (89 tall): a 40 circle
 * of the current tab at the start and the 48 search field. Search
 * (Selected=Search): the field at the start and the 40 close circle, 16 to
 * the sides. Every state is real once it has its handlers.
 */
export function TabBar({ items = PHONE_TABS, current, onSelect, minimized, searching, showClose = true, query = '', placeholder = 'ابحث عن أي شيء...', onQuery, onSearch, onCloseSearch, onExpand, edge = true, device = 'iphone' }: TabBarProps) {
  const now = items.find((t) => t.id === current) ?? items[0]
  const mode = searching || current === 'search' ? 'search' : minimized ? 'min' : 'full'
  return (
    <div className="thm-m-tabbar" data-mode={mode} data-device={device}>
      {edge && <ScrollEdge edge="bottom" kind="soft" />}
      {mode === 'full' && (
        <>
          <Tabs items={items} current={current} onSelect={onSelect} />
          <Circle icon="search" size={54} label="بحث" onPress={onSearch} target="tab-search" />
        </>
      )}
      {mode === 'min' && (
        <>
          <Circle icon={now.iconOn} size={40} label={typeof now.label === 'string' ? now.label : 'الصفحة'} onPress={onExpand} target={`tab-${now.id}`} />
          <GlassSearch placeholder={placeholder} onPress={onSearch} />
        </>
      )}
      {mode === 'search' && (
        <>
          <GlassSearch value={query} placeholder={placeholder} onChange={onQuery} autoFocus={!!onQuery} />
          {showClose && <Circle icon="close" size={40} label="إغلاق البحث" onPress={onCloseSearch} target="search-close" />}
        </>
      )}
    </div>
  )
}

/**
 * TDS `Tab Bar - iPad` (3524:388): one 343 × 54 capsule (the glass 351 ×
 * 62), four tabs with search among them. Unselected tabs are outline
 * glyphs with labels at 75%; the selected one solid and white on the
 * #121212 pill. `edge` adds the library's frame: the soft bottom edge and
 * 16 / 25 / 25 around (393 × 95).
 */
export function TabletTabBar({ items = TABLET_TABS, current, onSelect, edge }: { items?: TabItem[]; current: string; onSelect?: (id: string) => void; edge?: boolean }) {
  return (
    <div className="thm-m-tabbar" data-mode="tablet" data-framed={edge || undefined}>
      {edge && <ScrollEdge edge="bottom" kind="soft" />}
      <Tabs items={items} current={current} onSelect={onSelect} tablet />
    </div>
  )
}

/** TDS `_Tab Bar Button - iPhone Duo` (3525:247): 48 × 48, the 24 glyph at 60%; selected, full white on a 44 #121212 circle. */
export function TabBarButtonDuo({ icon, selected, label, onPress, target }: { icon: IconName; selected?: boolean; label?: string; onPress?: () => void; target?: string }) {
  return (
    <span className="thm-m-dtab" data-on={selected || undefined} data-target={target} data-cursor="hand" role={onPress ? 'tab' : undefined} aria-selected={onPress ? !!selected : undefined} aria-label={label} {...press(onPress, label)}>
      <Icon name={icon} size={24} />
    </span>
  )
}

export interface TabBarDuoProps extends Omit<TabBarProps, 'device'> {
  /** Vertical: the 48-wide column on the hinge side (48 × 208, minimized 48 × 108). Horizontal: the iPhone bar at the Duo's 466. */
  orientation?: 'vertical' | 'horizontal'
}

/**
 * TDS `Tab Bar - iPhone Duo` (3525:477). Vertical: a `Liquid Glass - Bar`
 * column at 24 corners holding the tabs (48 each, gap 2), then a 48 search
 * square 12 below; minimized, the column keeps only the current tab;
 * Selected=Search lights the search square. Horizontal is `TabBar` at 466.
 */
export function TabBarDuo({ orientation = 'vertical', items = PHONE_TABS, current, onSelect, minimized, onSearch, onExpand, ...rest }: TabBarDuoProps) {
  if (orientation === 'horizontal') return <TabBar {...rest} items={items} current={current} onSelect={onSelect} minimized={minimized} onSearch={onSearch} onExpand={onExpand} device="duo" />
  const searchOn = current === 'search'
  const shown = minimized && !searchOn ? items.filter((t) => t.id === current) : items
  return (
    <div className="thm-m-dtabbar" data-minimized={minimized || undefined} role={onSelect ? 'tablist' : undefined}>
      <Glass material="bar" radius={24} className="thm-m-dtabbar__col">
        <SelectionLens
          selector=".thm-m-dtab"
          axis="y"
          index={shown.findIndex((t) => t.id === current)}
          count={shown.length}
          onSelect={minimized ? undefined : onSelect ? (i) => onSelect(shown[i].id) : undefined}
          grow={[12, 12]}
          inset={2}
          className="thm-m-dtabbar__lens"
          pill="thm-m-dtabbar__pill"
        >
          {(lit) =>
            shown.map((t, i) => (
              <TabBarButtonDuo
                key={t.id}
                icon={t.iconOn}
                selected={i === lit}
                label={typeof t.label === 'string' ? t.label : t.id}
                target={`tab-${t.id}`}
                onPress={minimized && onExpand ? onExpand : onSelect ? () => onSelect(t.id) : undefined}
              />
            ))
          }
        </SelectionLens>
      </Glass>
      <Glass material="bar" radius={24} className="thm-m-dtabbar__col">
        <TabBarButtonDuo icon="search" selected={searchOn} label="بحث" target="tab-search" onPress={onSearch ?? (onSelect ? () => onSelect('search') : undefined)} />
      </Glass>
    </div>
  )
}
