import { useEffect, type HTMLAttributes, type ReactNode } from 'react'
import { Icon, type IconName } from '../../parts/Icon'
import { press } from '../press'
import './Modal.css'

/**
 * TDS Web close icon: a 32 hit area around a 28 disc at 6% with the 20
 * close glyph; hovered, the disc grows to 32 at 12% and the glyph to 24.
 * Target `close`.
 */
export function CloseButton({ onClose, hover, className }: { onClose?: () => void; hover?: boolean; className?: string }) {
  return (
    <span className={`thm-web-close${className ? ` ${className}` : ''}`} data-hover={hover || undefined} data-target="close" data-cursor="hand" {...press(onClose, 'إغلاق')}>
      <span className="thm-web-close__disc" />
      <Icon name="close" size={20} />
    </span>
  )
}

/**
 * The page under a dialog: a 60% black scrim, blurred, the dialog centred
 * on it (or held to the foot as a sheet). Pressing the scrim or Escape
 * closes it. Put it inside the stage's frame, over the page.
 */
export function ModalLayer({ open = true, sheet, onClose, children }: { open?: boolean; /** Mobile: the dialog sits on the foot as a bottom sheet. */ sheet?: boolean; onClose?: () => void; children: ReactNode }) {
  useEffect(() => {
    if (!open || !onClose) return
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="thm-web-layer" data-sheet={sheet || undefined}>
      <span className="thm-web-layer__scrim" onClick={onClose} aria-hidden />
      <div className="thm-web-layer__dialog" role="dialog" aria-modal="true">{children}</div>
    </div>
  )
}

export interface MessageDialogProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** start (the default) or center; `illustration` centres the art instead of the icon. */
  alignment?: 'start' | 'center'
  icon?: IconName
  /** Sticker art instead of the icon (about 97 × 67). */
  illustration?: ReactNode
  title: ReactNode
  body?: ReactNode
  primary?: ReactNode
  secondary?: ReactNode
  /** Mobile: a bottom sheet with its top corners rounded, the buttons stacked. */
  mobile?: boolean
  /** The primary in the error red's danger pill, for a destructive confirm. */
  danger?: boolean
  onPrimary?: () => void
  onSecondary?: () => void
  onClose?: () => void
}

/**
 * TDS Web Modal Message: a 448 #1a1a1a card at 32, 24 padding, 28 between
 * its parts. A 56 disc at 12% with a 32 glyph, the title (24/28 medium,
 * ss01) over the body at 75%, then two equal 44 buttons: the white pill
 * and the frosted opposite. On mobile it is a bottom sheet, 20/24 title,
 * the buttons stacked. Targets `dialog-primary`, `dialog-secondary`.
 */
export function MessageDialog({ alignment = 'start', icon = 'warning', illustration, title, body, primary, secondary, mobile, danger, onPrimary, onSecondary, onClose, className, ...rest }: MessageDialogProps) {
  return (
    <div {...rest} className={`thm-web-message${className ? ` ${className}` : ''}`} data-align={illustration ? 'center' : alignment} data-mobile={mobile || undefined}>
      {onClose && <CloseButton className="thm-web-message__close" onClose={onClose} />}
      {illustration ? <span className="thm-web-message__art">{illustration}</span> : <span className="thm-web-message__icon"><Icon name={icon} size={32} /></span>}
      <div className="thm-web-message__text">
        <span className="thm-web-message__title">{title}</span>
        {body && <span className="thm-web-message__body">{body}</span>}
      </div>
      {(primary || secondary) && (
        <div className="thm-web-message__actions">
          {primary && <span className="thm-btn" data-size="lg" data-variant={danger ? 'danger' : undefined} data-target="dialog-primary" data-cursor="hand" {...press(onPrimary)}>{primary}</span>}
          {secondary && <span className="thm-btn" data-size="lg" data-variant="tertiary" data-target="dialog-secondary" data-cursor="hand" {...press(onSecondary)}>{secondary}</span>}
        </div>
      )}
    </div>
  )
}

export interface WebModalProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode
  description?: ReactNode
  /** The 12% line under the header, inset 24. */
  line?: boolean
  children?: ReactNode
  primary?: ReactNode
  secondary?: ReactNode
  /** The primary waits (a disabled glass pill) until the form is ready. */
  ready?: boolean
  /** 616 (the default) or 516, the Action Form modal's width. */
  width?: number
  onPrimary?: () => void
  onSecondary?: () => void
  onClose?: () => void
}

/**
 * TDS Web Modal: the container dialog, 616 wide, #1a1a1a at 32. The header
 * (32/24/24 padding) carries the title (20/24 medium, ss01) and an optional
 * description at 75% at the start, the close button at the end; the body
 * is yours (24 padding); the footer a 12% rule over the white pill and the
 * ghost opposite, at the end. Targets `modal-primary`, `modal-secondary`.
 */
export function WebModal({ title, description, line, children, primary, secondary, ready = true, width = 616, onPrimary, onSecondary, onClose, className, style, ...rest }: WebModalProps) {
  return (
    <div {...rest} className={`thm-web-modal${className ? ` ${className}` : ''}`} style={{ width, ...style }}>
      <div className="thm-web-modal__head" data-line={line || undefined}>
        <div className="thm-web-modal__heading">
          <span className="thm-web-modal__title">{title}</span>
          {description && <span className="thm-web-modal__description">{description}</span>}
        </div>
        {onClose && <CloseButton onClose={onClose} />}
      </div>
      {children && <div className="thm-web-modal__body">{children}</div>}
      {(primary || secondary) && (
        <div className="thm-web-modal__foot">
          <span className="thm-web-modal__rule" />
          <div className="thm-web-modal__actions">
            {primary && (
              <span
                className="thm-btn"
                data-size="lg"
                data-variant={ready ? undefined : 'disabled'}
                aria-disabled={!ready || undefined}
                data-target="modal-primary"
                data-cursor={ready ? 'hand' : undefined}
                {...press(ready ? onPrimary : undefined)}
              >
                {primary}
              </span>
            )}
            {secondary && <span className="thm-btn" data-size="lg" data-variant="ghost" data-target="modal-secondary" data-cursor="hand" {...press(onSecondary)}>{secondary}</span>}
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * TDS Web Action Form Modal: the kit's `ActionForm` (sign in, the code, a
 * password) in a 516 #1a1a1a card at 32, 32/24/24 padding, the close
 * button at the end of its head.
 */
export function ActionFormModal({ children, onClose }: { children: ReactNode; onClose?: () => void }) {
  return (
    <div className="thm-web-formmodal">
      {onClose && <CloseButton className="thm-web-formmodal__close" onClose={onClose} />}
      {children}
    </div>
  )
}
