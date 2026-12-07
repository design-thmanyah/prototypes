import type { ReactNode } from 'react'
import { Icon, type IconName } from '../../parts/Icon'
import { press } from '../press'
import { Glass } from './LiquidGlass'
import './Menu.css'

// 􀱢 Menu (Figma 5vngUY5fk3Vppg8vlkDLQy, page 3528:16): Menu (3528:310),
// _Menu Item (3528:263), _Menu Section Title (3528:270), _Menu Separator
// (3708:172730). A picker is a menu whose items carry a Selection.

export type MenuItemState = 'default' | 'destructive' | 'disabled'
export type MenuItemSelection = 'none' | 'off' | 'on'

export interface GlassMenuItemProps {
  label: ReactNode
  /** Show Subtitle: a 13/18 line at 85% under the label (the row grows to 64). */
  subtitle?: ReactNode
  /** The 22 glyph at the start (after the check). */
  icon?: IconName
  showIcon?: boolean
  /** Show Chevron: a 16 chevron at the end (a submenu). */
  chevron?: boolean
  /** Default (white), Destructive (#d93620 label and glyph), Disabled (the row at 40%, inert). */
  state?: MenuItemState
  /** None: no check slot. Off: an empty 20 slot at the start. On: the 20 check in it. */
  selection?: MenuItemSelection
  onPress?: () => void
  /** The ARIA role when it is a control: menuitem (default), menuitemradio or menuitemcheckbox. */
  role?: 'menuitem' | 'menuitemradio' | 'menuitemcheckbox' | 'radio'
}

/**
 * TDS `_Menu Item` (3528:263): 206 × 44, 8 to the sides, gap 8. From the
 * start (the right in Arabic): the check slot, the glyph, the label at
 * Body 16/24 (10 above and below, the subtitle 2 under it), the chevron.
 */
export function GlassMenuItem({ label, subtitle, icon, showIcon = true, chevron, state = 'default', selection = 'none', onPress, role = 'menuitem' }: GlassMenuItemProps) {
  const inert = state === 'disabled'
  const checked = selection === 'none' ? undefined : selection === 'on'
  return (
    <span
      className="thm-m-mitem"
      data-state={state}
      data-selection={selection}
      data-cursor={inert ? undefined : 'hand'}
      role={onPress || inert ? role : undefined}
      aria-checked={onPress && role !== 'menuitem' ? checked : undefined}
      aria-disabled={inert || undefined}
      {...(inert ? {} : press(onPress))}
    >
      {selection !== 'none' && <span className="thm-m-mitem__check">{selection === 'on' && <Icon name="check" size={20} />}</span>}
      {showIcon && icon && <span className="thm-m-mitem__icon"><Icon name={icon} size={22} /></span>}
      <span className="thm-m-mitem__text">
        <span className="thm-m-mitem__label">{label}</span>
        {subtitle && <span className="thm-m-mitem__sub">{subtitle}</span>}
      </span>
      {chevron && <span className="thm-m-mitem__chev"><Icon name="chevron-right" size={16} /></span>}
    </span>
  )
}

/** TDS `_Menu Section Title` (3528:270): 206 × 28, 6 above, 4 below, 8 to the sides; 13/18 at 85%. */
export function MenuSectionTitle({ children }: { children: ReactNode }) {
  return <span className="thm-m-msec" role="presentation">{children}</span>
}

/** TDS `_Menu Separator` (3708:172730): 206 × 18, a 1px line at 20% white, 8 in. */
export function MenuSeparator() {
  return <span className="thm-m-msep" role="separator"><span className="thm-m-msep__line" /></span>
}

export interface MenuItem {
  id: string
  label?: ReactNode
  icon?: IconName
  subtitle?: ReactNode
  state?: MenuItemState
  selection?: MenuItemSelection
  chevron?: boolean
  /** A row (default), a section title (its `label` is the text) or a separator. */
  kind?: 'item' | 'section' | 'separator'
}

type Origin = 'top-end' | 'top-start' | 'bottom-end' | 'bottom-start'

/**
 * TDS Menu (3528:310): a 238 Liquid Glass (Large) card with 32 corners, 10
 * above and below, its items 16 in from the sides. Give `items` (rows,
 * section titles, separators) or compose GlassMenuItem / MenuSectionTitle /
 * MenuSeparator as children. `onSelect` makes each row a control. `open`
 * animates it in from its anchor corner (`origin`, default the top end).
 */
export function GlassMenu({ items, children, onSelect, open = true, origin = 'top-end', className }: { items?: MenuItem[]; children?: ReactNode; onSelect?: (id: string) => void; open?: boolean; origin?: Origin; className?: string }) {
  return (
    <Glass
      as="div"
      material="large"
      radius={32}
      className={`thm-m-menu${className ? ` ${className}` : ''}`}
      data-open={open || undefined}
      data-origin={origin}
      role={onSelect ? 'menu' : undefined}
      aria-hidden={!open}
    >
      {items?.map((it) =>
        it.kind === 'separator' ? <MenuSeparator key={it.id} />
        : it.kind === 'section' ? <MenuSectionTitle key={it.id}>{it.label}</MenuSectionTitle>
        : (
          <GlassMenuItem
            key={it.id}
            label={it.label}
            icon={it.icon}
            subtitle={it.subtitle}
            state={it.state}
            selection={it.selection}
            chevron={it.chevron}
            role={it.selection && it.selection !== 'none' ? 'menuitemcheckbox' : 'menuitem'}
            onPress={open && onSelect ? () => onSelect(it.id) : undefined}
          />
        ),
      )}
      {children}
    </Glass>
  )
}

/**
 * A picker: the Menu card whose rows carry Selection Off / On (the check at
 * the start, the right in Arabic). `onSelect` makes it a real single choice.
 */
export function GlassPicker({ items, value, onSelect, className }: { items: { id: string; label: ReactNode; icon?: IconName; subtitle?: ReactNode }[]; value?: string; onSelect?: (id: string) => void; className?: string }) {
  return (
    <Glass as="div" material="large" radius={32} className={`thm-m-menu thm-m-picker${className ? ` ${className}` : ''}`} data-open="" role={onSelect ? 'radiogroup' : undefined}>
      {items.map((it) => (
        <GlassMenuItem
          key={it.id}
          label={it.label}
          icon={it.icon}
          subtitle={it.subtitle}
          selection={it.id === value ? 'on' : 'off'}
          role="radio"
          onPress={onSelect ? () => onSelect(it.id) : undefined}
        />
      ))}
    </Glass>
  )
}
