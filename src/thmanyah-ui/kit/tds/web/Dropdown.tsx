import { useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react'
import { Icon, type IconName } from '../../parts/Icon'
import { press } from '../press'
import './Dropdown.css'

/**
 * TDS Web Language switch: a 12% track at 34 with 2px padding and two 28
 * cells, «E» and «ع» at 12/16. The current language is a white cell with
 * black text, the other 50% white. Letters, not flags. Target `lang-switch`.
 */
export function LanguageSwitch({ value = 'ar', onChange }: { value?: 'ar' | 'en'; onChange?: (value: 'ar' | 'en') => void }) {
  return (
    <span className="thm-web-lang" dir="ltr" data-target="lang-switch" role={onChange ? 'radiogroup' : undefined}>
      {(['en', 'ar'] as const).map((l) => (
        <span
          key={l}
          className="thm-web-lang__cell"
          data-active={value === l || undefined}
          data-cursor="hand"
          lang={l}
          {...press(onChange ? () => onChange(l) : undefined, l === 'en' ? 'English' : 'العربية')}
          role={onChange ? 'radio' : undefined}
          aria-checked={onChange ? value === l : undefined}
        >
          {l === 'en' ? 'E' : 'ع'}
        </span>
      ))}
    </span>
  )
}

export interface DropdownItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  icon?: IconName
  /** A club's crest (16) in place of the icon. */
  crest?: string
  label: ReactNode
  /** The green seal before the label: a paid option. */
  subscription?: boolean
  /** The 24 check at the end. */
  selected?: boolean
  /** Something at the end instead of the check: a `LanguageSwitch`. */
  end?: ReactNode
  /** Pins the hover look (a still). */
  hover?: boolean
  onSelect?: () => void
}

/**
 * TDS Web Dropdown item: 42 tall, 12 padding; an 18 icon at 50% (or a 16
 * crest) and the label at 14/20 and 75% at the start, a white check at the
 * end when it is the current one. Hovered: a 6% fill at 12, label and icon
 * white.
 */
export function DropdownItem({ icon, crest, label, subscription, selected, end, hover, onSelect, className, ...rest }: DropdownItemProps) {
  return (
    <div {...rest} className={`thm-web-ditem${className ? ` ${className}` : ''}`} data-hover={hover || undefined} data-selected={selected || undefined} data-cursor="hand" {...press(onSelect)} role={onSelect ? 'menuitem' : undefined}>
      <span className="thm-web-ditem__lead">
        {crest ? <img className="thm-web-ditem__crest" src={crest} alt="" /> : icon && <Icon name={icon} size={18} />}
        {subscription && <Icon name="subscription-basic" size={14} />}
        <span className="thm-web-ditem__label">{label}</span>
      </span>
      {end ?? (selected && <Icon name="check" size={24} className="thm-web-ditem__check" />)}
    </div>
  )
}

/**
 * TDS Web Dropdown: a 238 #1a1a1a panel at 20 with the 12% hairline and
 * 8 padding, items stacked with no gap, no shadow. With `onClose` a press
 * outside it or Escape closes it.
 */
export function DropdownMenu({ width = 238, onClose, children, className, style, ...rest }: HTMLAttributes<HTMLDivElement> & { width?: number; onClose?: () => void }) {
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!onClose) return
    const down = (e: PointerEvent) => {
      const t = e.target as Element | null
      if (panel.current && t && !panel.current.contains(t) && !t.closest('[data-menu-anchor]')) onClose()
    }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('pointerdown', down)
    window.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', down)
      window.removeEventListener('keydown', key)
    }
  }, [onClose])
  return (
    <div {...rest} ref={panel} className={`thm-web-dropdown${className ? ` ${className}` : ''}`} style={{ width, ...style }} role="menu">
      {children}
    </div>
  )
}
