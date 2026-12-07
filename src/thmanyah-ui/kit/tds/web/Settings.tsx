import type { HTMLAttributes, ReactNode } from 'react'
import { Icon, type IconName } from '../../parts/Icon'
import { Ring } from '../Settings'
import { press } from '../press'
import './Settings.css'

export interface SettingsNavItemProps extends HTMLAttributes<HTMLDivElement> {
  icon: IconName
  label: ReactNode
  /** The current section: a 6% fill, the label white, the icon its filled twin. */
  selected?: boolean
  /** The red 8 dot at the end: something needs attention there. */
  dot?: boolean
  onPress?: () => void
}

/**
 * TDS Web Settings Navigation List item: a 48 row at 12, a 24 icon and the
 * label (16/24 medium) at the start, 75% at rest. Selected or hovered it
 * takes a 6% fill and goes white; selected also fills the icon. Target
 * `settings-<label>` is yours to add.
 */
export function SettingsNavItem({ icon, label, selected, dot, onPress, className, ...rest }: SettingsNavItemProps) {
  return (
    <div {...rest} className={`thm-web-snav${className ? ` ${className}` : ''}`} data-selected={selected || undefined} data-cursor="hand" aria-current={selected ? 'page' : undefined} {...press(onPress)}>
      <span className="thm-web-snav__lead">
        <Icon name={icon} size={24} filled={selected} />
        <span className="thm-web-snav__label">{label}</span>
      </span>
      {dot && <span className="thm-web-snav__dot" />}
    </div>
  )
}

export interface SettingsSection {
  id: string
  icon: IconName
  label: ReactNode
  dot?: boolean
}

export interface SettingsSidebarProps extends Omit<HTMLAttributes<HTMLElement>, 'onSelect'> {
  user: { name: ReactNode; phone?: ReactNode; initial: ReactNode; subscribed?: boolean }
  /** The completion card; leave it out once the profile is whole. */
  completion?: { done: number; total: number; eyebrow: ReactNode; title: ReactNode }
  sections: SettingsSection[]
  selected?: string
  footer?: ReactNode[]
  onUser?: () => void
  onCompletion?: () => void
  onSelect?: (id: string) => void
  onFooter?: (index: number) => void
}

/**
 * TDS Web Settings Sidebar: 315 wide on a 20% black, 32/24 padding. The
 * small user info (a 48 green avatar with the seal, the name at 16/20, the
 * phone at 50% as an LTR run, a chevron at the end) and the completion
 * card (the mint ring with «0/0», the red dot and the nudge), a rule, the
 * section list, a rule, and the quiet links at the foot.
 */
export function SettingsSidebar({ user, completion, sections, selected, footer = ['شروط الاستخدام', 'مركز المساعدة'], onUser, onCompletion, onSelect, onFooter, className, ...rest }: SettingsSidebarProps) {
  return (
    <aside {...rest} className={`thm-web-sidebar${className ? ` ${className}` : ''}`}>
      <div className="thm-web-sidebar__head">
        <div className="thm-web-suser" data-target="user" data-cursor="hand" {...press(onUser)}>
          <span className="thm-web-suser__lead">
            <span className="thm-web-suser__avatar">
              {user.initial}
              {user.subscribed && <Icon name="subscription-basic" size={14} className="thm-web-suser__seal" />}
            </span>
            <span className="thm-web-suser__text">
              <span className="thm-web-suser__name">{user.name}</span>
              {user.phone && <bdi className="thm-web-suser__phone">{user.phone}</bdi>}
            </span>
          </span>
          <Icon name="chevron-right" size={24} />
        </div>
        {completion && (
          <div className="thm-web-scomplete" data-target="complete" data-cursor="hand" {...press(onCompletion)}>
            <span className="thm-web-scomplete__text">
              <span className="thm-web-scomplete__eyebrow"><span className="thm-web-scomplete__dot" />{completion.eyebrow}</span>
              <span className="thm-web-scomplete__title">{completion.title}</span>
            </span>
            <span className="thm-web-scomplete__ring">
              <Ring value={completion.total ? completion.done / completion.total : 0} size={37} stroke={2.6} />
              <span dir="ltr">{completion.done}/{completion.total}</span>
            </span>
          </div>
        )}
      </div>
      <span className="thm-web-sidebar__rule" />
      <nav className="thm-web-sidebar__nav">
        {sections.map((s) => (
          <SettingsNavItem key={s.id} icon={s.icon} label={s.label} dot={s.dot} selected={selected === s.id} data-target={`settings-${s.id}`} onPress={onSelect ? () => onSelect(s.id) : undefined} />
        ))}
      </nav>
      <span className="thm-web-sidebar__rule" />
      <div className="thm-web-sidebar__foot">
        {footer.map((f, i) => <span key={i} className="thm-web-sidebar__link" data-cursor="hand" {...press(onFooter ? () => onFooter(i) : undefined)}>{f}</span>)}
      </div>
    </aside>
  )
}

export type SubscriptionState = 'subscribed' | 'free' | 'canceled' | 'stc'

export interface SubscriptionCardProps extends HTMLAttributes<HTMLDivElement> {
  state?: SubscriptionState
  /** premium: the gold seal. */
  plan?: 'basic' | 'premium'
  /** The renewal line: «يتجدد اشتراكك في 31 مايو 2026». */
  renews?: ReactNode
  /** Canceled: the line under the card about what renewing now costs. */
  note?: ReactNode
  onChangePlan?: () => void
  onCancel?: () => void
  /** «اشترك الآن» (free) or «جدد اشتراكك» (canceled): the green pill, because it sells the plan. */
  onSubscribe?: () => void
  /** STC: «نساعدك؟». */
  onHelp?: () => void
}

/**
 * TDS Web Subscription Card: a 6% card at 16, 16 padding. The title is the
 * seal and «مشترك» or «غير مشترك» in Serif Display Black 20/24, then the
 * lines at 75%. Subscribed: a rule and, at the start, the frosted «تغيير
 * خطة الاشتراك», at the end the danger «إلغاء الاشتراك». Free and canceled:
 * the green «اشترك الآن» / «جدد اشتراكك» at the end, the one green on the
 * page because it sells the plan. STC: the operator's note under a rule.
 * Targets `change-plan`, `cancel`, `subscribe`.
 */
export function SubscriptionCard({ state = 'subscribed', plan = 'basic', renews, note, onChangePlan, onCancel, onSubscribe, onHelp, className, ...rest }: SubscriptionCardProps) {
  const subscribed = state === 'subscribed' || state === 'stc'
  const seal: IconName = !subscribed ? 'subscription' : plan === 'premium' ? 'subscription-premium' : 'subscription-basic'
  const open = state === 'free' || state === 'canceled'
  return (
    <div className="thm-web-subwrap">
      <div {...rest} className={`thm-web-sub${className ? ` ${className}` : ''}`} data-state={state}>
        <div className="thm-web-sub__top">
          <div className="thm-web-sub__words">
            <span className="thm-web-sub__title">
              <Icon name={seal} size={22} />
              {subscribed ? 'مشترك' : 'غير مشترك'}
            </span>
            {state === 'canceled' && <span className="thm-web-sub__strong">اشتراكك مُلغى</span>}
            <span className="thm-web-sub__line">{open ? 'اشترك لتستمتع بكل ما تقدّمه ثمانية حصريًا للمشتركين.' : 'أنت تستمتع بكل ما تقدّمه ثمانية حصريًا للمشتركين'}</span>
            {state === 'subscribed' && renews && <span className="thm-web-sub__line">{renews}</span>}
          </div>
          {open && (
            <span className="thm-btn" data-variant="subscribe" data-target="subscribe" data-cursor="hand" {...press(onSubscribe)}>
              {state === 'free' ? 'اشترك الآن' : 'جدد اشتراكك'}
            </span>
          )}
        </div>
        {state === 'subscribed' && (
          <>
            <span className="thm-web-sub__rule" />
            <div className="thm-web-sub__actions">
              <span className="thm-btn" data-variant="tertiary" data-target="change-plan" data-cursor="hand" {...press(onChangePlan)}>تغيير خطة الاشتراك</span>
              <span className="thm-btn" data-variant="danger" data-target="cancel" data-cursor="hand" {...press(onCancel)}>إلغاء الاشتراك</span>
            </div>
          </>
        )}
        {state === 'stc' && (
          <>
            <span className="thm-web-sub__rule" />
            <span className="thm-web-sub__stc">
              <span className="thm-web-sub__stc-mark" lang="en">stc</span>
              <span>
                أنت مشترك في ثمانية عبر (<bdi>STCtv</bdi>)، لتدير اشتراكك أدره فضلًا من صفحة الاشتراكات هناك.{' '}
                <b className="thm-web-sub__help" data-cursor="hand" {...press(onHelp)}>نساعدك؟</b>
              </span>
            </span>
          </>
        )}
      </div>
      {state === 'canceled' && note && <span className="thm-web-sub__note">{note}</span>}
    </div>
  )
}

/**
 * TDS Web Payment card row: a 122 × 70 card tile (6% at 12, the network's
 * mark at its foot), then a badge (green «الإفتراضية» on the default card,
 * red «منتهية» on an expired one, 16 tall at 4) over the number at 16/24
 * medium, the last digits an LTR run; the more glyph at the end. Target
 * `card-more`.
 */
export function PaymentCardRow({ brand = 'VISA', last4, status, onMore }: { brand?: ReactNode; last4: string; status?: 'default' | 'expired'; onMore?: () => void }) {
  return (
    <div className="thm-web-pay">
      <span className="thm-web-pay__lead">
        <span className="thm-web-pay__tile"><span className="thm-web-pay__brand" lang="en">{brand}</span></span>
        <span className="thm-web-pay__info">
          {status && <span className="thm-web-pay__badge" data-status={status}>{status === 'default' ? 'الإفتراضية' : 'منتهية'}</span>}
          <bdi className="thm-web-pay__number" dir="ltr">•••• {last4}</bdi>
        </span>
      </span>
      <span className="thm-web-pay__more" data-target="card-more" data-cursor="hand" data-menu-anchor="" {...press(onMore, 'خيارات البطاقة')}>
        <Icon name="more" size={22} />
      </span>
    </div>
  )
}

export type TransactionStatus = 'paid' | 'failed' | 'refunded' | 'pending'

const STATUS_LABEL: Record<TransactionStatus, string> = { paid: 'مدفوعة', failed: 'فشل الدفع', refunded: 'مُستردّة', pending: 'بانتظار الدفع' }

/** TDS Web transaction status: a 26 badge at 4. Paid green on a 10% green, failed the error red on 10% red, refunded and pending white on 12%. */
export function TransactionBadge({ status }: { status: TransactionStatus }) {
  return <span className="thm-web-tbadge" data-status={status}>{STATUS_LABEL[status]}</span>
}

export interface Transaction {
  date: ReactNode
  /** The amount paid, in riyals. */
  total?: number
  /** An offer: the struck price before it. */
  was?: number
  /** Paid with a voucher: «قسيمة» in place of the amount. */
  voucher?: boolean
  status: TransactionStatus
}

/**
 * TDS Web Transactions table: a header row at 13/18 medium and 50%
 * («التاريخ», «الإجمالي», «الحالة»), then 44 rows on a 6% hairline: the
 * date at 85%, the total with the riyal sign (an offer strikes the old
 * price at 40%), the status badge, and the download glyph at the end.
 * Rows are divs (the stage resets tables). Targets `download-<i>`.
 */
export function TransactionsTable({ rows, onDownload, className, ...rest }: HTMLAttributes<HTMLDivElement> & { rows: Transaction[]; onDownload?: (index: number) => void }) {
  return (
    <div {...rest} className={`thm-web-tx${className ? ` ${className}` : ''}`} role="table">
      <div className="thm-web-tx__row" data-head="" role="row">
        <span className="thm-web-tx__date" role="columnheader">التاريخ</span>
        <span className="thm-web-tx__total" role="columnheader">الإجمالي</span>
        <span className="thm-web-tx__status" role="columnheader">الحالة</span>
        <span className="thm-web-tx__dl" />
      </div>
      {rows.map((r, i) => (
        <div key={i} className="thm-web-tx__row" role="row">
          <span className="thm-web-tx__date" role="cell">{r.date}</span>
          <span className="thm-web-tx__total" role="cell">
            {r.voucher ? 'قسيمة' : (
              <>
                <bdi>{r.total} ر.س</bdi>
                {r.was !== undefined && <s className="thm-web-tx__was"><bdi>{r.was} ر.س</bdi></s>}
              </>
            )}
          </span>
          <span className="thm-web-tx__status" role="cell"><TransactionBadge status={r.status} /></span>
          <span className="thm-web-tx__dl" role="cell" data-target={`download-${i}`} data-cursor="hand" {...press(onDownload ? () => onDownload(i) : undefined, 'نزّل الفاتورة')}>
            <Icon name="download" size={20} />
          </span>
        </div>
      ))}
    </div>
  )
}
