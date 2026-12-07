import type { HTMLAttributes, ReactNode } from 'react'
import { Icon } from '../../parts/Icon'
import { press } from '../press'
import './Alert.css'

export type AlertType = 'error' | 'warning' | 'success' | 'info'

export interface AlertBannerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  type?: AlertType
  title: ReactNode
  description?: ReactNode
  /** The frosted pill: «حدّث طريقة الدفع». */
  primary?: ReactNode
  /** The ghost before it: «أعد المحاولة». */
  secondary?: ReactNode
  /** web: one 68 row (687 wide); mobile: the words stacked, the buttons under them. */
  size?: 'web' | 'mobile'
  /** Hide the leading glyph. */
  noIcon?: boolean
  onPrimary?: () => void
  onSecondary?: () => void
}

/**
 * TDS Web Alert: an inline banner at 16, tinted 12% in its color (error
 * red, warning yellow, success green; info a 6% white) with the filled
 * alert glyph in the solid. The title at 13/18 medium and 85%, the detail
 * at 50%; at the end the ghost and the frosted pill at 12/16. The red is
 * the accent red here, a status, not LIVE. Targets `alert-primary`,
 * `alert-secondary`.
 */
export function AlertBanner({ type = 'error', title, description, primary, secondary, size = 'web', noIcon, onPrimary, onSecondary, className, ...rest }: AlertBannerProps) {
  return (
    <div {...rest} className={`thm-web-alert${className ? ` ${className}` : ''}`} data-type={type} data-size={size} role={type === 'error' ? 'alert' : 'status'}>
      <div className="thm-web-alert__lead">
        {!noIcon && <span className="thm-web-alert__icon"><Icon name="alert-circle-fill" size={18} /></span>}
        <div className="thm-web-alert__text">
          <span className="thm-web-alert__title">{title}</span>
          {description && <span className="thm-web-alert__description">{description}</span>}
        </div>
      </div>
      {(primary || secondary) && (
        <div className="thm-web-alert__actions">
          {secondary && <span className="thm-web-alert__ghost" data-target="alert-secondary" data-cursor="hand" {...press(onSecondary)}>{secondary}</span>}
          {primary && <span className="thm-web-alert__pill" data-target="alert-primary" data-cursor="hand" {...press(onPrimary)}>{primary}</span>}
        </div>
      )}
    </div>
  )
}
