import { useRef, useState, type HTMLAttributes, type ReactNode } from 'react'
import { Icon, type IconName } from '../parts/Icon'
import { press } from './press'
import './ActionForm.css'

export type InputState = 'default' | 'focused' | 'typing' | 'filled' | 'error'

export interface ThmInputProps {
  /** text, or phone: the 🇸🇦 +966 key and the number stay left to right in Arabic. */
  type?: 'text' | 'phone' | 'email'
  value?: string
  placeholder?: string
  /** Pins the look (a film). Leave it out with `onChange` and the field follows real focus and typing. */
  state?: InputState
  /** The helper line under an errored field, in the error red. With `onChange`, any error turns the field red. */
  error?: ReactNode
  size?: 'sm' | 'lg'
  /** The label above the field, 13/18 with ss01. */
  label?: ReactNode
  /** The hint under it at 50% (replaced by the error when there is one). */
  hint?: ReactNode
  disabled?: boolean
  /** A trailing 18px glyph at the end (TDS's name field carries `user`). */
  icon?: IconName
  /** Makes it a real field: an `<input>` you can focus and type into. */
  onChange?: (value: string) => void
  /** Enter in the field. */
  onSubmit?: () => void
}

/**
 * TDS Input as Action Form draws it: 12px corners, 16px padding, a 20%
 * hairline. Focused and typing fill 5% with a solid white border and
 * ring-secondary-sm; typing shows the caret and the clear mark at the end.
 * Filled is the default border with the value in white; error turns the
 * border red and adds the helper line. With `onChange` it is a real input
 * whose state follows focus and value; without, a picture of one. The field
 * is the target `input`.
 */
export function ThmInput({ type = 'text', value = '', placeholder, state, error, size = 'sm', label, hint, disabled, icon, onChange, onSubmit }: ThmInputProps) {
  const [focused, setFocused] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const live = !!onChange
  const shown: InputState = state ?? (live && error ? 'error' : focused ? (value ? 'typing' : 'focused') : value ? 'filled' : 'default')
  const active = shown === 'focused' || shown === 'typing'
  const phone = type === 'phone'
  return (
    <div className="thm-input" data-size={size} data-disabled={disabled || undefined}>
      {label && <span className="thm-input__label">{label}</span>}
      <div className="thm-input__box" onClick={() => input.current?.focus()} data-state={disabled ? 'disabled' : shown} data-target="input" data-cursor="text" dir={phone ? 'ltr' : undefined}>
        {phone && (
          <span className="thm-input__key">
            <span className="thm-input__flag">🇸🇦</span>
            <span>+966</span>
          </span>
        )}
        {live ? (
          <input
            ref={input}
            className="thm-input__field"
            value={value}
            placeholder={placeholder}
            disabled={disabled}
            type={phone ? 'tel' : type === 'email' ? 'email' : 'text'}
            inputMode={phone ? 'tel' : undefined}
            dir={phone || type === 'email' ? 'ltr' : 'auto'}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={(e) => { if (e.key === 'Enter') onSubmit?.() }}
          />
        ) : (
          <span className="thm-input__value">
            {active && !value && <span className="thm-input__caret" />}
            {value ? <span className="thm-input__text">{value}</span> : <span className="thm-input__placeholder">{placeholder}</span>}
            {active && value && <span className="thm-input__caret" />}
          </span>
        )}
        {shown === 'typing' && value ? (
          <span
            className="thm-input__clear"
            onMouseDown={(e) => e.preventDefault()}
            {...press(live ? () => { onChange?.(''); input.current?.focus() } : undefined, 'امسح')}
          >
            <Icon name="close-circle-fill" size={18} />
          </span>
        ) : icon && <Icon name={icon} size={18} className="thm-input__clear" />}
      </div>
      {shown === 'error' && error ? <span className="thm-input__error">{error}</span> : hint && <span className="thm-input__hint">{hint}</span>}
    </div>
  )
}

/**
 * TDS OTP field: six 52px cells, gap 8, digits in an LTR run. `focus` is the
 * cell taking the next digit; `error` reddens every cell and adds the message.
 * With `onChange` it takes real typing (digits only) through one hidden
 * input laid over the cells; `onComplete` runs when the last cell fills.
 */
export function OtpField({ digits = '', length = 6, focus, error, onChange, onComplete }: { digits?: string; length?: number; focus?: boolean; error?: ReactNode; onChange?: (digits: string) => void; onComplete?: (digits: string) => void }) {
  const [focused, setFocused] = useState(false)
  const live = !!onChange
  const active = live ? focused : focus
  return (
    <div className="thm-otp">
      <div className="thm-otp__cells" dir="ltr" data-target="otp" data-cursor="text">
        {Array.from({ length }, (_, i) => {
          const d = digits[i]
          const state = error ? 'error' : active && i === Math.min(digits.length, length - 1) && !(digits.length === length && i === length - 1 && d) ? 'focused' : d ? 'filled' : 'default'
          return (
            <span key={i} className="thm-otp__cell" data-state={state}>
              {d}
              {state === 'focused' && !d && <span className="thm-input__caret" />}
            </span>
          )
        })}
        {live && (
          <input
            className="thm-otp__input"
            value={digits}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={length}
            aria-label="رمز التحقق"
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onChange={(e) => {
              const next = e.target.value.replace(/\D/g, '').slice(0, length)
              onChange(next)
              if (next.length === length) onComplete?.(next)
            }}
          />
        )}
      </div>
      {error && <span className="thm-input__error">{error}</span>}
    </div>
  )
}

export interface ActionFormProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode
  description?: ReactNode
  /** The field: a `ThmInput` or an `OtpField`. */
  field: ReactNode
  /** The full-width action: a disabled glass pill until `ready`, then the white pill. */
  action: ReactNode
  ready?: boolean
  /** An optional ghost button under the action. */
  secondary?: ReactNode
  /** Under the field, before the action: the OTP's expiry timer, for one. */
  note?: ReactNode
  size?: 'sm' | 'lg'
  /** The action pressed (only once `ready`). */
  onAction?: () => void
  onSecondary?: () => void
}

/**
 * TDS Action Form: one question per step (sign in, a phone number, the code,
 * a name). A title, a description at 50%, one field, and a 44px action that
 * stays disabled until there is a value. The action is the target `action`.
 */
export function ActionForm({ title, description, field, action, ready, secondary, note, size = 'sm', onAction, onSecondary, className, ...rest }: ActionFormProps) {
  return (
    <div {...rest} className={`thm-form${className ? ` ${className}` : ''}`} data-size={size}>
      <div className="thm-form__container">
        <div className="thm-form__head">
          <span className="thm-form__title">{title}</span>
          {description && <span className="thm-form__description">{description}</span>}
        </div>
        {field}
        {note && <div className="thm-form__note">{note}</div>}
      </div>
      <div className="thm-form__actions">
        <span
          className="thm-btn thm-form__action"
          data-size="lg"
          data-variant={ready ? undefined : 'disabled'}
          data-target="action"
          data-cursor={ready ? 'hand' : undefined}
          aria-disabled={!ready || undefined}
          {...press(ready ? onAction : undefined)}
        >
          {action}
        </span>
        {secondary && <span className="thm-btn thm-form__action" data-size="lg" data-variant="ghost" data-target="secondary" data-cursor="hand" {...press(onSecondary)}>{secondary}</span>}
      </div>
    </div>
  )
}
