import type { HTMLAttributes, ReactNode } from 'react'
import { Icon, type IconName } from '../parts/Icon'
import { press } from './press'
import './EmptyState.css'

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** md is a screen's empty state (a 52px icon, an 18px title); sm sits inside a card or a sheet. */
  size?: 'md' | 'sm'
  icon?: IconName
  title: ReactNode
  body?: ReactNode
  /** The call to action: a frosted tertiary pill under the text. */
  action?: ReactNode
  actionIcon?: IconName
  onAction?: () => void
}

/**
 * TDS Empty State: a centered column of an icon at 75%, a bold title, a light
 * body at 75% and an optional frosted pill. No card, no illustration: it sits
 * straight on black where the list would be.
 */
export function EmptyState({ size = 'md', icon = 'placeholder', title, body, action, actionIcon, onAction, className, ...rest }: EmptyStateProps) {
  return (
    <div {...rest} className={`thm-empty${className ? ` ${className}` : ''}`} data-size={size}>
      <div className="thm-empty__content">
        <Icon name={icon} size={size === 'md' ? 52 : 24} className="thm-empty__icon" />
        <div className="thm-empty__text">
          <span className="thm-empty__title">{title}</span>
          {body && <span className="thm-empty__body">{body}</span>}
        </div>
      </div>
      {action && (
        <span className="thm-empty__action" data-target="empty-action" data-cursor="hand" {...press(onAction)}>
          {actionIcon && <Icon name={actionIcon} size={size === 'md' ? 16 : 14} />}
          {action}
        </span>
      )}
    </div>
  )
}
