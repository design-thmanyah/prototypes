import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Glass } from './LiquidGlass'
import { Button } from './Controls'
import { Scrim } from './Sheet'
import './Alert.css'

export type AlertButtonLayout = 'stacked' | 'side-by-side'

export interface GlassAlertProps {
  open: boolean
  title: ReactNode
  /** The Message (the library's name). */
  message?: ReactNode
  /** Older name for `message`. */
  description?: ReactNode
  showMessage?: boolean
  /** Side-by-Side: two buttons in a row. Stacked: the buttons full width, one under the other. Defaults to Stacked when there is a destructive action. */
  buttonLayout?: AlertButtonLayout
  /** The grey Tertiary action («إلغاء»). */
  cancel?: ReactNode
  /** The white Secondary action («تأكيد»). Optional. */
  confirm?: ReactNode
  /** The red Danger action («حذف»), Stacked between the two. Optional. */
  destructive?: ReactNode
  onCancel?: () => void
  onConfirm?: () => void
  onDestructive?: () => void
  /**
   * The control that presents it: the alert springs out of it and back into it (HIG: presentations grow from their source). Without one it pops in at the centre.
   * @example
   * const opener = useRef<HTMLSpanElement>(null)
   * <span ref={opener} {...tap(() => setOpen(true))}>سجّل الخروج</span>
   * <GlassAlert open={open} source={opener} title="تبي تسجّل الخروج؟" confirm="سجّل الخروج" cancel="تراجع" onCancel={close} onConfirm={signOut} />
   */
  source?: { readonly current: HTMLElement | null }
}

/**
 * TDS Alert (3531:3126) over its parent (place it inside the screen): the
 * 45% overlay, then a 300 Liquid Glass (Large) card in the middle, 14
 * padding, 36 corners (concentric with its 44 capsules: 22 + 14). The text (8 / 8 / 24 / 8, gap 10): the title at
 * Headline/md 20/24 and the message at 14/20 and 85%, both at the start.
 * Then the lg buttons, gap 8: Side-by-Side puts the cancel at the start
 * (the right in Arabic) and the white confirm at the end; Stacked runs
 * confirm, destructive, cancel. It pops in from 1.1 and fades, as iOS
 * alerts do.
 */
export function GlassAlert({ open, title, message, description, showMessage = true, buttonLayout, cancel = 'حسنًا', confirm, destructive, onCancel, onConfirm, onDestructive, source }: GlassAlertProps) {
  const card = useRef<HTMLElement>(null)
  const [origin, setOrigin] = useState<string>()
  // Where the source sits, in the card's own (unscaled) points: the card grows from there
  useLayoutEffect(() => {
    const s = source?.current
    const c = card.current
    const wrap = c?.offsetParent as HTMLElement | null
    if (!s || !c || !wrap) return setOrigin(undefined)
    const w = wrap.getBoundingClientRect()
    const k = w.width / (wrap.offsetWidth || 1)
    const r = s.getBoundingClientRect()
    const x = (r.left + r.width / 2 - w.left) / k - c.offsetLeft
    const y = (r.top + r.height / 2 - w.top) / k - c.offsetTop
    setOrigin(`${Math.round(x)}px ${Math.round(y)}px`)
  }, [open, source])
  const layout = buttonLayout ?? (destructive ? 'stacked' : 'side-by-side')
  const text = message ?? description
  const btnCancel = <Button key="cancel" hierarchy="tertiary" size="lg" block onPress={onCancel} data-target="alert-cancel">{cancel}</Button>
  const btnConfirm = confirm && <Button key="confirm" hierarchy="secondary" size="lg" block onPress={onConfirm} data-target="alert-confirm">{confirm}</Button>
  const btnDanger = destructive && <Button key="destructive" hierarchy="danger" size="lg" block onPress={onDestructive} data-target="alert-destructive">{destructive}</Button>
  return (
    <div className="thm-m-alertwrap" data-open={open || undefined} aria-hidden={!open}>
      <Scrim level={45} open={open} />
      <Glass ref={card} as="div" material="large" radius={36} className="thm-m-alert" role="alertdialog" aria-modal={open} data-from={origin ? '' : undefined} style={origin ? { transformOrigin: origin } : undefined}>
        <div className="thm-m-alert__text">
          <span className="thm-m-alert__title">{title}</span>
          {showMessage && text && <span className="thm-m-alert__msg">{text}</span>}
        </div>
        <div className="thm-m-alert__buttons" data-layout={layout}>
          {layout === 'stacked' ? [btnConfirm, btnDanger, btnCancel] : [btnCancel, btnDanger, btnConfirm]}
        </div>
      </Glass>
    </div>
  )
}
