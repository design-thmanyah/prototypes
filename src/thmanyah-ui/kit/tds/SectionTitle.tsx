import type { HTMLAttributes, ReactNode } from 'react'
import { Icon, type IconName } from '../parts/Icon'
import { press } from './press'
import './SectionTitle.css'

export interface SectionTitleProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** xs 14, sm 16, md 18, lg 24 (all bold). */
  size?: 'xs' | 'sm' | 'md' | 'lg'
  title: ReactNode
  /** A line under the title, at 75% (md and lg). */
  subtitle?: ReactNode
  /** A trailing text link at 50%: «عرض الكل». */
  link?: ReactNode
  /** A trailing frosted pill instead of a link. */
  button?: ReactNode
  buttonIcon?: IconName
  /** Low emphasis: one quiet 13px line at 75%, for a minor group label. */
  low?: boolean
  onLink?: () => void
  onButton?: () => void
}

/**
 * TDS Section Title: the heading over a rail or a list. The title at the
 * start (the right), the link or pill at the end, on one line.
 */
export function SectionTitle({ size = 'md', title, subtitle, link, button, buttonIcon, low, onLink, onButton, className, ...rest }: SectionTitleProps) {
  return (
    <div {...rest} className={`thm-section${className ? ` ${className}` : ''}`} data-size={size} data-low={low || undefined}>
      <div className="thm-section__text">
        <span className="thm-section__title">{title}</span>
        {subtitle && <span className="thm-section__subtitle">{subtitle}</span>}
      </div>
      {link && <span className="thm-section__link" data-target="section-link" data-cursor="hand" {...press(onLink)}>{link}</span>}
      {button && (
        <span className="thm-section__button" data-target="section-button" data-cursor="hand" {...press(onButton)}>
          {button}
          {buttonIcon && <Icon name={buttonIcon} size={16} />}
        </span>
      )}
    </div>
  )
}
