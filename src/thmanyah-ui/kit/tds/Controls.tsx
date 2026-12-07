import { useRef, useState, type HTMLAttributes, type ReactNode } from 'react'
import { Icon } from '../parts/Icon'
import { press } from './press'
import './Controls.css'

// TDS's own tick, an 18px rounded check: green on the 12% box. A checked box
// never fills green.
const TICK = 'M10.9795 6.08301C11.5993 5.47217 12.6003 5.4724 13.2178 6.08301C13.8353 6.69396 13.8353 7.6869 13.2178 8.29785L9.31445 12.1611C8.69461 12.7719 7.69366 12.7716 7.07617 12.1611C7.06679 12.1519 7.05792 12.1413 7.04883 12.1318C7.04317 12.1262 7.03684 12.1209 7.03125 12.1152L4.94434 9.98242C4.3369 9.36162 4.35503 8.37158 4.98242 7.77051C5.60978 7.16949 6.61022 7.18608 7.21777 7.80664L8.21094 8.82227L10.9795 6.08301Z'

/**
 * TDS Checkbox: an 18px box at 4px, 12% white in every state, the green
 * tick when checked (a green bar when mixed). A label at 12/16 and 85%
 * beside it, the box at the start. `onChange` makes it a real checkbox.
 */
export function Checkbox({ checked, mixed, disabled, focus, onChange, children }: { checked?: boolean; mixed?: boolean; disabled?: boolean; focus?: boolean; onChange?: (checked: boolean) => void; children?: ReactNode }) {
  return (
    <span
      className="thm-check"
      data-disabled={disabled || undefined}
      data-target="checkbox"
      data-cursor="hand"
      {...press(onChange && !disabled ? () => onChange(!checked) : undefined)}
      role={onChange ? 'checkbox' : undefined}
      aria-checked={onChange ? (mixed ? 'mixed' : !!checked) : undefined}
    >
      <span className="thm-check__box" data-focus={focus || undefined}>
        <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden>
          {checked && !mixed && <path d={TICK} fill="currentColor" className="thm-check__mark" />}
          {mixed && <rect x="4" y="8" width="10" height="2" rx="1" fill="currentColor" className="thm-check__mark" />}
        </svg>
      </span>
      {children && <span className="thm-check__label">{children}</span>}
    </span>
  )
}

/**
 * TDS Radio: a 1.5px ring, 50% white with a 6% fill; checked, the ring goes
 * white with an 8px white dot. With a label (14/20) and an optional hint
 * (12/16 at 50%) beside it. `onSelect` makes it a real radio.
 */
export function Radio({ checked, disabled, size = 'lg', label, hint, onSelect }: { checked?: boolean; disabled?: boolean; size?: 'sm' | 'lg'; label?: ReactNode; hint?: ReactNode; onSelect?: () => void }) {
  return (
    <span
      className="thm-radio"
      data-disabled={disabled || undefined}
      data-cursor="hand"
      {...press(onSelect && !disabled ? onSelect : undefined)}
      role={onSelect ? 'radio' : undefined}
      aria-checked={onSelect ? !!checked : undefined}
    >
      <span className="thm-radio__ring" data-checked={checked || undefined} data-size={size} />
      {label && (
        <span className="thm-radio__text">
          <span className="thm-radio__label">{label}</span>
          {hint && <span className="thm-radio__hint">{hint}</span>}
        </span>
      )}
    </span>
  )
}

/**
 * TDS Radio Card: a payment method. A 16px card with a 20% hairline (white
 * when checked), the radio and its words at the start, the method's logos
 * (30px slots) at the end. `onSelect` makes the whole card the control.
 */
export function RadioCard({ checked, label, hint, logos, onSelect, className, ...rest }: HTMLAttributes<HTMLDivElement> & { checked?: boolean; label: ReactNode; hint?: ReactNode; logos?: ReactNode; onSelect?: () => void }) {
  return (
    <div {...rest} className={`thm-radio-card${className ? ` ${className}` : ''}`} data-checked={checked || undefined} data-cursor="hand" {...press(onSelect)} role={onSelect ? 'radio' : undefined} aria-checked={onSelect ? !!checked : undefined}>
      <Radio checked={checked} label={label} hint={hint} />
      {logos && <span className="thm-radio-card__logos">{logos}</span>}
    </div>
  )
}

export type BadgeColor = 'glass' | 'black' | 'red' | 'green' | 'yellow' | 'white'

/**
 * TDS Badge: one label, no icon. md 25 tall at 13/18 (lg 34, sm 20, xs 16).
 * `glass` (12% white, blurred, 75% text) is the default; red is LIVE only,
 * green only for what's paid. `square` is TDS's "Pill" shape: 4px corners.
 */
export function ThmBadge({ color = 'glass', size = 'md', square, children }: { color?: BadgeColor; size?: 'lg' | 'md' | 'sm' | 'xs'; square?: boolean; children: ReactNode }) {
  return <span className="thm-badge" data-color={color} data-size={size} data-square={square || undefined}>{children}</span>
}

/**
 * TDS StatusBadge: a quiet status label in a tinted box, 8px corners (4 when
 * small), regular weight. Danger, success and warning are 10 to 12% tints
 * with the solid as text.
 */
export function StatusBadge({ status = 'neutral', size = 'md', children }: { status?: 'neutral' | 'danger' | 'success' | 'warning'; size?: 'md' | 'sm' | 'xs'; children: ReactNode }) {
  return <span className="thm-status" data-status={status} data-size={size}>{children}</span>
}

/**
 * TDS Search Field: a 44px 12% pill, no border, the search glyph at the
 * start, a light placeholder. Focused, the caret shows and «تراجع» appears
 * outside it at the end. With `onChange` it is a real field: «تراجع» clears
 * it and lets go, the clear mark empties it, Enter runs `onSubmit`.
 * Target `search`.
 */
export function SearchField({ value = '', placeholder = 'ابحث عن أي شيء...', focused, cancel = 'تراجع', onChange, onSubmit, onCancel }: { value?: string; placeholder?: string; focused?: boolean; cancel?: ReactNode; onChange?: (value: string) => void; onSubmit?: () => void; onCancel?: () => void }) {
  const [hasFocus, setHasFocus] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const live = !!onChange
  const active = live ? hasFocus || !!value : focused
  return (
    <div className="thm-search">
      <div className="thm-search__field" data-target="search" data-cursor="text" onClick={() => input.current?.focus()}>
        <Icon name="search" size={20} />
        {live ? (
          <input
            ref={input}
            className="thm-input__field thm-search__input"
            value={value}
            placeholder={placeholder}
            type="search"
            dir="auto"
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setHasFocus(true)}
            onBlur={() => setHasFocus(false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSubmit?.()
              if (e.key === 'Escape') { onChange(''); input.current?.blur(); onCancel?.() }
            }}
          />
        ) : (
          <span className="thm-search__value">
            {value ? <span className="thm-search__text">{value}</span> : !focused && <span className="thm-search__placeholder">{placeholder}</span>}
            {focused && <span className="thm-input__caret" />}
            {focused && !value && <span className="thm-search__placeholder">{placeholder}</span>}
          </span>
        )}
        {value && (
          <span className="thm-input__clear" onMouseDown={(e) => e.preventDefault()} {...press(live ? () => { onChange?.(''); input.current?.focus() } : undefined, 'امسح')}>
            <Icon name="close-circle-fill" size={18} />
          </span>
        )}
      </div>
      {active && (
        <span
          className="thm-search__cancel"
          data-target="search-cancel"
          data-cursor="hand"
          onMouseDown={(e) => e.preventDefault()}
          {...press(live ? () => { onChange?.(''); input.current?.blur(); setHasFocus(false); onCancel?.() } : undefined)}
        >
          {cancel}
        </span>
      )}
    </div>
  )
}

/**
 * TDS Watching Button: the white lg pill that resumes. Play, the label
 * («أكمل الحلقة 2»), and a 42px rail of what's watched, black on 20% black.
 * Target `resume`.
 */
export function WatchButton({ children, progress = 0.65, size = 'lg', onClick }: { children: ReactNode; progress?: number; size?: 'lg' | 'md'; onClick?: () => void }) {
  return (
    <span className="thm-btn thm-watch" data-size={size === 'lg' ? 'lg' : undefined} data-target="resume" data-cursor="hand" {...press(onClick)}>
      <Icon name="play-fill" size={20} />
      {children}
      <span className="thm-watch__rail" dir="ltr"><span style={{ width: `${progress * 100}%` }} /></span>
    </span>
  )
}
