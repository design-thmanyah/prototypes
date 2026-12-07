import { useLayoutEffect, useRef, useState, type HTMLAttributes, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { Icon, type IconName } from '../../parts/Icon'
import { press } from '../press'
import { Glass, GlassLens, type GlassTint, type GlassVariant } from './LiquidGlass'
import { lensStep, useGlassSelection, useGlassSpring } from './GlassMotion'
import './Controls.css'

// The iOS controls of the Mobile Library (Figma 5vngUY5fk3Vppg8vlkDLQy):
// Button (4186:653), Icon Button (4188:714), Button Group (4220:66722),
// Toggle (3535:18) and Segmented Control (3559:87). Every variant and state
// in the library is a prop. Glass variants are cut from LiquidGlass.

export type ButtonHierarchy = 'primary' | 'primary-gold' | 'secondary' | 'tertiary' | 'ghost' | 'danger' | 'disabled'
export type ButtonSize = 'lg' | 'md' | 'sm' | 'xs'

const TINT: Record<ButtonHierarchy, GlassTint | undefined> = {
  primary: 'brand',
  'primary-gold': 'gold',
  secondary: 'secondary',
  tertiary: 'tertiary',
  ghost: undefined,
  danger: 'danger',
  disabled: 'disabled',
}

const ICON: Record<ButtonSize, number> = { lg: 20, md: 20, sm: 16, xs: 14 }

export interface ButtonProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  children: ReactNode
  /**
   * Primary is green: subscribe only. Primary-Gold is premium only. The
   * house primary action is Secondary (the white pill). Tertiary is frosted
   * white, Ghost has no fill, Danger is red ink on a 12% red wash.
   */
  hierarchy?: ButtonHierarchy
  /** lg 44 (Label/lg 16/24, 36 to the sides), md 36 (14/20, 24), sm 32 (14/20, 12), xs 26 (10/12, 8). */
  size?: ButtonSize
  /** The Liquid Glass version (the library's `Glass=true`), for buttons over media or bars. */
  glass?: boolean
  /** Glass variant: `clear` only for controls over playing media (the player); `regular` everywhere else. */
  glassVariant?: GlassVariant
  iconStart?: IconName
  iconEnd?: IconName
  /** Stretch to the row (Button Group). */
  block?: boolean
  onPress?: () => void
}

/** TDS mobile Button (4186:653). A full pill; `hierarchy="disabled"` is also inert. */
export function Button({ children, hierarchy = 'secondary', size = 'lg', glass, glassVariant, iconStart, iconEnd, block, onPress, className, ...rest }: ButtonProps) {
  const inert = hierarchy === 'disabled'
  const body = (
    <>
      {iconStart && <Icon name={iconStart} size={ICON[size]} />}
      <span className="thm-m-btn__label">{children}</span>
      {iconEnd && <Icon name={iconEnd} size={ICON[size]} />}
    </>
  )
  const cls = `thm-m-btn${className ? ` ${className}` : ''}`
  const data = { 'data-hierarchy': hierarchy, 'data-variant': hierarchy === 'primary' ? 'subscribe' : hierarchy === 'primary-gold' ? 'premium' : undefined, 'data-size': size, 'data-block': block || undefined, 'data-cursor': inert ? undefined : 'hand', 'aria-disabled': inert || undefined }
  const handlers = inert ? {} : press(onPress)
  // iOS 26: tertiary buttons are glass unless `glass={false}`
  if ((glass ?? hierarchy === 'tertiary') && TINT[hierarchy]) {
    return (
      <Glass as="span" material="control" variant={glassVariant} tint={TINT[hierarchy]} {...rest} {...data} {...handlers} className={cls} data-glass="">
        {body}
      </Glass>
    )
  }
  return (
    <span {...rest} {...data} {...handlers} className={cls}>
      {body}
    </span>
  )
}

export type IconButtonHierarchy = 'secondary' | 'tertiary' | 'tertiary-outline' | 'ghost'
/** `B large` is the library's 52 (the player's play button). */
export type IconButtonSize = 'xl' | 'lg' | 'md' | 'sm'
const ICON_BTN: Record<IconButtonSize, { box: number; icon: number }> = {
  xl: { box: 52, icon: 28 },
  lg: { box: 44, icon: 20 },
  md: { box: 36, icon: 20 },
  sm: { box: 32, icon: 16 },
}

export interface IconButtonProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  icon: IconName
  /** The accessible name; icon buttons have no words. */
  label: string
  hierarchy?: IconButtonHierarchy
  /** xl 52 (B large), lg 44, md 36, sm 32. Ghost comes in xl and lg only. */
  size?: IconButtonSize
  glass?: boolean
  filled?: boolean
  onPress?: () => void
}

/** TDS mobile Icon Button (4188:714): a circle, the glyph centred. */
export function IconButton({ icon, label, hierarchy = 'tertiary', size = 'lg', glass, filled, onPress, className, ...rest }: IconButtonProps) {
  const { icon: glyph } = ICON_BTN[size]
  const cls = `thm-m-ibtn${className ? ` ${className}` : ''}`
  const data = { 'data-hierarchy': hierarchy, 'data-size': size, 'data-cursor': 'hand', 'aria-label': label }
  const body = <Icon name={icon} size={glyph} filled={filled} />
  // iOS 26: tertiary icon buttons are glass unless `glass={false}`
  if ((glass ?? (hierarchy === 'tertiary' || hierarchy === 'tertiary-outline')) && hierarchy !== 'ghost') {
    return (
      <Glass as="span" material="control" tint={hierarchy === 'secondary' ? 'secondary' : 'tertiary'} {...rest} {...data} {...press(onPress, label)} className={cls} data-glass="">
        {body}
      </Glass>
    )
  }
  return <span {...rest} {...data} {...press(onPress, label)} className={cls}>{body}</span>
}

/** TDS Button Group (4220:66722): buttons stacked (gap 8, 345 wide in a sheet) or side by side, each filling its share. */
export function ButtonGroup({ layout = 'vertical', children, className, ...rest }: HTMLAttributes<HTMLDivElement> & { layout?: 'vertical' | 'horizontal' }) {
  return <div {...rest} className={`thm-m-btngroup${className ? ` ${className}` : ''}`} data-layout={layout}>{children}</div>
}

export interface ToggleProps {
  on: boolean
  onChange?: (on: boolean) => void
  disabled?: boolean
  /** The accessibility marks inside the track (| when on, ○ when off). */
  axLabel?: boolean
  /** Force the pressed look (the knob grows into glass); otherwise it follows the pointer. */
  pressed?: boolean
  label?: string
}

/**
 * TDS mobile Toggle (3535:18): a 64 × 28 track, a 38 × 24 white knob two in.
 * Off: 12% white, the knob at the start. On: green, the knob at the end. In
 * Arabic the start is the right. Disabled is the same at 50%.
 *
 * The knob is iOS 26's interactive glass: press and it swells on a spring
 * into a 58 × 38 clear lens that bends and brightens the track under it;
 * drag it across and let go to choose, or tap. It springs, never slides.
 */
export function Toggle({ on, onChange, disabled, axLabel, pressed, label }: ToggleProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [down, setDown] = useState(false)
  const [drag, setDrag] = useState<number | null>(null)
  const [rtl, setRtl] = useState(true)
  const g = useRef<{ x0: number; t0: number; k: number; moved: boolean } | null>(null)
  const swallow = useRef(false)
  useLayoutEffect(() => {
    if (ref.current) setRtl(getComputedStyle(ref.current).direction === 'rtl')
  }, [])
  const live = !!onChange && !disabled
  const p = useGlassSpring(pressed || down ? 1 : 0, 340, 15)
  const t = useGlassSpring(drag ?? (on ? 1 : 0), 380, 24)
  const q = Math.max(0, p)
  // Rest: 38 × 24, centred 21 from either end. Held: 58 × 38, centred 23
  const w = lensStep(38 + 20 * q)
  const h = lensStep(24 + 14 * q)
  const c = 21 + 2 * q + (22 - 4 * q) * Math.max(0, Math.min(1, t))
  // The lens's box is the track plus 6 around, so the swollen knob bends inside it
  const x = (6 + (rtl ? 64 - c : c)) / 76
  const glass = Math.round(Math.min(1, q) * 10) / 10
  const track = (lit?: boolean) => (
    <span className="thm-m-toggle__track" data-lit={lit || undefined}>
      {axLabel && <span className="thm-m-toggle__ax" aria-hidden />}
    </span>
  )
  const end = () => {
    const s = g.current
    g.current = null
    setDown(false)
    if (s?.moved && onChange) {
      const next = (drag ?? (on ? 1 : 0)) > 0.5
      swallow.current = true
      setTimeout(() => (swallow.current = false), 0)
      if (next !== on) onChange(next)
    }
    setDrag(null)
  }
  const handlers = live
    ? {
        ...press(() => {
          if (swallow.current) swallow.current = false
          else onChange(!on)
        }, label),
        onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
          if (e.button > 0) return
          const el = e.currentTarget
          g.current = { x0: e.clientX, t0: on ? 1 : 0, k: el.getBoundingClientRect().width / el.offsetWidth || 1, moved: false }
          setDown(true)
        },
        onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
          const s = g.current
          if (!s) return
          const dx = ((e.clientX - s.x0) / s.k) * (rtl ? -1 : 1)
          if (!s.moved && Math.abs(dx) < 4) return
          if (!s.moved) {
            s.moved = true
            e.currentTarget.setPointerCapture?.(e.pointerId)
          }
          setDrag(Math.max(0, Math.min(1, s.t0 + dx / 22)))
        },
        onPointerUp: end,
        onPointerCancel: () => {
          g.current = null
          setDown(false)
          setDrag(null)
        },
      }
    : {}
  return (
    <span
      ref={ref}
      {...handlers}
      className="thm-m-toggle"
      aria-checked={on}
      aria-disabled={disabled || undefined}
      aria-label={label}
      data-on={on || undefined}
      data-pressed={pressed || down || undefined}
      data-disabled={disabled || undefined}
      data-cursor={live ? 'hand' : undefined}
      // After press(), which would make it a plain button
      role="switch"
    >
      <GlassLens
        className="thm-m-toggle__lens"
        width={w}
        height={h}
        x={x}
        y={0.5}
        scale={4 + 10 * q}
        depth={6}
        curvature={8}
        chroma={0.3}
        glow={0.15 * glass}
        edgeHighlight={0.35 * glass}
        tint="white"
        tintOpacity={Math.max(0.08, 1 - 0.92 * Math.min(1, q * 1.6))}
        tintBlur={q > 0.05 ? 0.5 : 0}
        shadow={q > 0.3 ? 'inset 0 0 0 0.5px rgba(255,255,255,.5), inset 0 1.5px 1px -1px rgba(255,255,255,.75), inset 0 -1.5px 1px -1px rgba(255,255,255,.3), 0 7px 12px rgba(0,0,0,.25)' : '0 3px 8px rgba(0,0,0,.15), 0 3px 1px rgba(0,0,0,.06)'}
        refractionTarget={track(true)}
      >
        {track()}
      </GlassLens>
    </span>
  )
}

export interface SegmentedControlProps {
  segments: ReactNode[]
  /** The selected segment's index. */
  value: number
  onChange?: (index: number) => void
  /** Small 32 tall, Large 50. */
  size?: 'small' | 'large'
  disabled?: boolean
  /** In a bar over content (a toolbar's centre): the track becomes Liquid Glass and adapts to what is under it. On a page, leave it off (glass is for the bar layer only). */
  glass?: boolean
}

/**
 * TDS mobile Segmented Control (3559:87): a 12% capsule, 2 in, segments
 * sharing the width with 4 between. The selected one is a 20% pill with
 * Medium white words; the rest are Regular at 85%. 14/20 throughout.
 *
 * The pill is iOS 26's sliding glass: it springs to the segment you choose;
 * press and it swells into a clear lens that magnifies the words under it,
 * drag it along and let go to choose.
 */
export function SegmentedControl({ segments, value, onChange, size = 'small', disabled, glass: onGlass }: SegmentedControlProps) {
  const ref = useRef<HTMLDivElement>(null)
  const live = !!onChange && !disabled
  const sel = useGlassSelection(ref, { selector: '.thm-m-seg__item', index: value, onSelect: live ? onChange : undefined, count: segments.length })
  const box = sel.boxes[Math.max(0, Math.min(sel.boxes.length - 1, value))]
  const q = Math.max(0, sel.press)
  const glass = Math.round(Math.min(1, q) * 10) / 10
  const w = box ? lensStep(box.w + 12 * q) : 0
  const h = box ? lensStep(box.h + 10 * q) : 0
  const lit = sel.boxes.length ? sel.near : value
  const track = { className: 'thm-m-seg', role: 'tablist', 'data-size': size, 'data-disabled': disabled || undefined, 'data-held': q > 0.05 || undefined, ...(live ? sel.handlers : {}) }
  const lens = (
      <GlassLens
        ref={ref}
        className="thm-m-seg__lens"
        width={Math.max(2, w)}
        height={Math.max(2, h)}
        x={box && sel.size ? sel.pos / sel.size.w : 0.5}
        y={box && sel.size ? (box.y + box.h / 2) / sel.size.h : 0.5}
        scale={3 + 11 * q}
        depth={6}
        curvature={6}
        chroma={0.25 * glass}
        glow={0.12 * glass}
        edgeHighlight={0.15 + 0.2 * glass}
        tintOpacity={0.06 * Math.min(1, q)}
        tintBlur={0}
        shadow={q > 0.05 ? `inset 0 0 0 0.5px rgba(255,255,255,.5), inset 0 1.5px 1px -1px rgba(255,255,255,.75), inset 0 -1.5px 1px -1px rgba(255,255,255,.3), 0 ${(4 * Math.min(1, q)).toFixed(1)}px ${(12 * Math.min(1, q)).toFixed(1)}px rgba(0,0,0,${(0.25 * Math.min(1, q)).toFixed(2)})` : 'none'}
      >
        <div className="thm-m-seg__row">
          {box && sel.size && (
            <span
              className="thm-m-seg__pill"
              aria-hidden
              style={{ left: sel.pos - w / 2, top: box.y + box.h / 2 - h / 2, width: w, height: h, opacity: 1 - 0.85 * Math.min(1, q) }}
            />
          )}
          {segments.map((s, i) => (
            <span key={i} className="thm-m-seg__item" role="tab" aria-selected={i === value} data-on={i === lit || undefined} data-cursor={live ? 'hand' : undefined} {...(live ? press(() => onChange(i)) : {})}>
              {s}
            </span>
          ))}
        </div>
      </GlassLens>
  )
  return onGlass ? <Glass as="div" material="bar" interactive={false} {...track}>{lens}</Glass> : <div {...track}>{lens}</div>
}
