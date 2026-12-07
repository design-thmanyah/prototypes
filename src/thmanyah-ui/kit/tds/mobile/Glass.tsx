import { useRef, type HTMLAttributes, type ReactNode } from 'react'
import { Icon, type IconName } from '../../parts/Icon'
import { press } from '../press'
import { Glass, Material } from './LiquidGlass'
import { useBackdropLight } from './GlassBackdrop'
import './Glass.css'

// TDS Mobile/Tablet (Figma 5vngUY5fk3Vppg8vlkDLQy): the iOS 26 "Liquid Glass"
// chrome. The material itself lives in LiquidGlass.tsx (refraction, rim,
// fallbacks); these are the small glass parts built on it. `.thm-m-glass`
// stays as the CSS-only version of the same material for older callers.

export type GlassTone = 'glass' | 'white' | 'flat'

/**
 * TDS mobile glass button (`_Buttons - Top`): a 44 circle with a 24 icon.
 * `glass` is TDS's Tertiary (white icon on glass), `white` its Secondary
 * (black icon on white), `flat` the sheet's close (a plain 12% disc).
 * `size` 40 is the tab bar's circle. Give it `onPress` and it is a control.
 */
export function GlassButton({ icon, tone = 'glass', size = 44, label, filled, onPress, className, ...rest }: Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & { icon: IconName; tone?: GlassTone; size?: 44 | 40 | 36; label?: string; filled?: boolean; onPress?: () => void }) {
  const glyph = <Icon name={icon} size={size === 36 ? 20 : 24} filled={filled} />
  if (tone === 'glass') {
    return (
      <Glass as="span" material="control" {...rest} className={`thm-m-gbtn${className ? ` ${className}` : ''}`} data-tone={tone} data-size={size} data-cursor="hand" {...press(onPress, label)} aria-label={label}>
        {glyph}
      </Glass>
    )
  }
  return (
    <span {...rest} className={`thm-m-gbtn${className ? ` ${className}` : ''}`} data-tone={tone} data-size={size} data-cursor="hand" {...press(onPress, label)} aria-label={label}>
      {glyph}
    </span>
  )
}

/**
 * TDS mobile glass text pill: «تابـع», «26/27». 44 tall, 16 to the sides
 * (12 with an icon), Label/md Medium 14/20 at 75%. `tone="white"` is the
 * white pill with black words. An icon sits at the end (the season's
 * chevron-down) or the start (`iconStart`).
 */
export function GlassPill({ children, icon, iconStart, tone = 'glass', onPress, className, ...rest }: HTMLAttributes<HTMLSpanElement> & { icon?: IconName; iconStart?: IconName; tone?: 'glass' | 'white'; onPress?: () => void }) {
  const body = (
    <>
      {iconStart && <Icon name={iconStart} size={20} />}
      <span className="thm-m-gpill__label">{children}</span>
      {icon && <Icon name={icon} size={20} />}
    </>
  )
  const props = { ...rest, className: `thm-m-gpill${className ? ` ${className}` : ''}`, 'data-tone': tone, 'data-icon': icon || iconStart ? '' : undefined, 'data-cursor': 'hand', ...press(onPress) }
  return tone === 'glass' ? <Glass as="span" material="control" {...props}>{body}</Glass> : <span {...props}>{body}</span>
}

/**
 * TDS Hero Badge: a 25 pill, 12 to the sides, Medium 13/18. Glass grey for a
 * date («23 أبريل، 2026»), a countdown or «منتهية»; red only for «مباشر»
 * and a live clock. Numbers in `<bdi>` stay left to right.
 */
export function HeroBadge({ tone = 'glass', children, className, ...rest }: HTMLAttributes<HTMLSpanElement> & { tone?: 'glass' | 'red' }) {
  const cls = `thm-m-badge${className ? ` ${className}` : ''}`
  if (tone === 'glass') return <Material as="span" {...rest} className={cls} data-tone={tone}>{children}</Material>
  return (
    <span {...rest} className={cls} data-tone={tone}>
      {children}
    </span>
  )
}

export type AgeRatingCode = 'G' | 'PG' | 'PG12' | 'PG15' | 'R15' | 'R18'

/** TDS age rating chip: 18 square, 3px corners, a bold 9px code. R18 is red; the rest are white on 20%. */
export function AgeRating({ rating }: { rating: AgeRatingCode }) {
  return <span className="thm-m-age" data-rating={rating} dir="ltr" lang="en">{rating}</span>
}

/** TDS age warning: the chip, then one line at 13/18 and 75% («محتوى للكبار فقط.»). */
export function AgeWarning({ rating, children }: { rating: AgeRatingCode; children: ReactNode }) {
  return (
    <span className="thm-m-agewarn">
      <AgeRating rating={rating} />
      <span>{children}</span>
    </span>
  )
}

/**
 * TDS Scroll Edge Effect: the blur behind a bar where content scrolls under
 * it. Put it first inside the bar; it fills the bar.
 * - `kind` unset: the bars' darkened band (the edge the patterns use), which
 *   at the top runs 16 below the bar.
 * - `kind="soft"` (117:38101): the library's Soft edge, a 60 background
 *   blur faded out from the `edge` (Top, Bottom, Leading, Trailing; leading
 *   is the right in Arabic) with no tint.
 * - `kind="hard"` (117:38114): the library's Hard edge, the same blur at
 *   full strength to a sharp line (Top, Bottom).
 */
export function ScrollEdge({ edge = 'top', kind }: { edge?: 'top' | 'bottom' | 'leading' | 'trailing'; kind?: 'soft' | 'hard' }) {
  const ref = useRef<HTMLSpanElement>(null)
  // Over light content the edge dissolves to light instead of dimming (WWDC25 219)
  const light = useBackdropLight(ref)
  return <span ref={ref} className="thm-m-edge" data-edge={edge} data-kind={kind} data-on-light={light || undefined} aria-hidden />
}

export interface GlassSearchProps {
  value?: string
  placeholder?: string
  /** Makes it a real field: an `<input>` that takes typing. */
  onChange?: (value: string) => void
  onSubmit?: () => void
  /** The field pressed while it is a picture (a minimized tab bar opening search). */
  onPress?: () => void
  /** Focus the input as soon as it mounts (search just opened). */
  autoFocus?: boolean
}

/**
 * TDS mobile search field: 48 tall glass, 32 corners, 12 and 16 to the
 * sides, the placeholder at 16/24 and 50%, the 20 search glyph at the start.
 * Master's is a 44 12% pill; the bars on iPhone use this one. With
 * `onChange` it is a real input with a clear mark; Escape empties it.
 */
export function GlassSearch({ value = '', placeholder = 'ابحث عن أي شيء...', onChange, onSubmit, onPress, autoFocus }: GlassSearchProps) {
  const input = useRef<HTMLInputElement>(null)
  const live = !!onChange
  return (
    <Glass className="thm-m-search" data-target="search" data-cursor={live ? 'text' : 'hand'} onClick={() => input.current?.focus()} {...(!live ? press(onPress, placeholder) : {})}>
      <span className="thm-m-search__icon"><Icon name="search" size={20} /></span>
      {live ? (
        <input
          ref={input}
          className="thm-m-search__input"
          value={value}
          placeholder={placeholder}
          type="search"
          dir="auto"
          autoFocus={autoFocus}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onSubmit?.()
            if (e.key === 'Escape') onChange('')
          }}
        />
      ) : (
        <span className="thm-m-search__value" data-empty={!value || undefined}>{value || placeholder}</span>
      )}
      {live && value && (
        <span className="thm-m-search__clear" onMouseDown={(e) => e.preventDefault()} {...press(() => { onChange(''); input.current?.focus() }, 'امسح')}>
          <Icon name="close-circle-fill" size={18} />
        </span>
      )}
    </Glass>
  )
}
