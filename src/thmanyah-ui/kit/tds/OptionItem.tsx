import type { HTMLAttributes, ReactNode } from 'react'
import { Icon, type IconName } from '../parts/Icon'
import { press } from './press'
import './OptionItem.css'

/**
 * TDS playback label: a 24 by 16 tag with a 4px corner (عربي, EN, HDR) beside
 * an audio or subtitle option. Selected, it is solid white with the letters
 * knocked out.
 */
export function PlaybackTag({ selected, disabled, children }: { selected?: boolean; disabled?: boolean; children: ReactNode }) {
  return (
    <span className="thm-tag" data-selected={selected || undefined} data-disabled={disabled || undefined}>
      <span className="thm-tag__text">{children}</span>
    </span>
  )
}

/**
 * TDS option switch: the 64 by 28 iOS-style switch Option Item uses (not the
 * 35 by 20 settings Toggle). On is the brand green track with the white knob
 * at the end.
 */
export function OptionSwitch({ on, disabled }: { on?: boolean; disabled?: boolean }) {
  return (
    <span className="thm-switch" data-on={on || undefined} data-disabled={disabled || undefined} aria-hidden>
      <span className="thm-switch__knob" />
    </span>
  )
}

export interface OptionItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'onChange'> {
  name: ReactNode
  /** select: a check when selected. toggle: the 64px switch. icon: a 16px glyph beside the name. */
  type?: 'select' | 'toggle' | 'icon'
  selected?: boolean
  disabled?: boolean
  size?: 'sm' | 'lg'
  /** The green subscription seal: the option needs a plan. */
  subscription?: boolean
  /** A playback tag: عربي, EN, HDR. */
  tag?: ReactNode
  icon?: IconName
  /** Pressed: pick it (select), or flip it (toggle). Makes the row real. */
  onChange?: (selected: boolean) => void
}

/**
 * TDS Option Item: one row of a playback or settings sheet (audio, subtitles,
 * quality). 24px tall, no fill, no divider: the name and its seal and tag at
 * the start (the right), the check or switch at the end.
 */
export function OptionItem({ name, type = 'select', selected, disabled, size = 'sm', subscription, tag, icon = 'placeholder', onChange, className, ...rest }: OptionItemProps) {
  const seal = size === 'lg' ? 16 : 14
  return (
    <div {...rest} className={`thm-option${className ? ` ${className}` : ''}`} data-type={type} data-size={size} data-selected={selected || undefined} data-disabled={disabled || undefined} data-cursor={disabled ? undefined : 'hand'} {...press(onChange && !disabled ? () => onChange(type === 'select' ? true : !selected) : undefined)} role={onChange ? (type === 'toggle' ? 'switch' : 'radio') : undefined} aria-checked={onChange ? !!selected : undefined} aria-disabled={disabled || undefined}>
      <span className="thm-option__label">
        {type === 'icon' && <Icon name={icon} size={16} className="thm-option__icon" />}
        <span className="thm-option__name">{name}</span>
        {subscription && <Icon name="subscription-basic" size={seal} />}
        {tag && <PlaybackTag selected={selected} disabled={disabled}>{tag}</PlaybackTag>}
      </span>
      {type === 'select' && selected && <Icon name="check" size={24} className="thm-option__check" />}
      {type === 'toggle' && <OptionSwitch on={selected && !disabled} disabled={disabled} />}
    </div>
  )
}
