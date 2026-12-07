import type { HTMLAttributes, ReactNode } from 'react'
import { Icon } from '../parts/Icon'
import { press } from './press'
import './Filter.css'

/**
 * TDS Filter Chip: a 40px removable pill. Selected, it goes 20% with a solid
 * white hairline and grows a close mark at its end. `glass` is the liquid
 * glass version for chips that float over artwork.
 */
export function FilterChip({ selected, glass, onToggle, children, className, ...rest }: HTMLAttributes<HTMLSpanElement> & { selected?: boolean; glass?: boolean; /** Pressed: select it, or (selected) remove it. */ onToggle?: () => void }) {
  return (
    <span {...rest} className={`thm-chip${className ? ` ${className}` : ''}`} data-selected={selected || undefined} data-glass={glass || undefined} data-cursor="hand" {...press(onToggle)} aria-pressed={onToggle ? !!selected : undefined}>
      <span className="thm-chip__label">{children}</span>
      {selected && <Icon name="close" size={16} />}
    </span>
  )
}

export interface FilterBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  items: ReactNode[]
  /** The index of the selected chip. */
  selected?: number
  /** Selected as a solid white pill (black text) instead of the 12% layer. */
  filled?: boolean
  /** sm is 34 tall, lg 43. */
  size?: 'sm' | 'lg'
  /** Indexes that carry the red dot (something live inside). */
  live?: number[]
  /** A chip pressed: makes the bar real. */
  onSelect?: (index: number) => void
}

/**
 * TDS Filter Bar: tab-like text chips in a row, gap 8, the first at the
 * start (the right). Unselected chips are bare text at 50%; the selected one
 * is a pill. Each chip is a target named `filter-<i>`.
 */
export function FilterBar({ items, selected = 0, filled, size = 'sm', live = [], onSelect, className, ...rest }: FilterBarProps) {
  return (
    <div {...rest} className={`thm-filters${className ? ` ${className}` : ''}`} data-size={size} role={onSelect ? 'tablist' : undefined}>
      {items.map((label, i) => (
        <span
          key={i}
          className="thm-filters__chip"
          data-selected={i === selected || undefined}
          data-filled={(i === selected && filled) || undefined}
          data-target={`filter-${i}`}
          data-cursor="hand"
          {...press(onSelect ? () => onSelect(i) : undefined)}
          role={onSelect ? 'tab' : undefined}
          aria-selected={onSelect ? i === selected : undefined}
        >
          {label}
          {live.includes(i) && <span className="thm-filters__dot" />}
        </span>
      ))}
    </div>
  )
}
