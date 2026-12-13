import type { ReactNode } from 'react'
import type { IconName } from '../../kit'

// The states come from Figma «حالات الاشتراك» (💰 Subscription, node 3888:81752),
// the copy from its frames. «غير مشترك» is not in that file; its copy is ours.
export type StateId = 'monthly' | 'yearly' | 'trial' | 'grace' | 'hold' | 'paused' | 'cancelled' | 'none'
export type Plan = 'premium' | 'basic'
export type Billing = 'appstore' | 'gplay' | 'stctv' | 'web' | 'voucher'
export type Direction = 'card' | 'tabs' | 'split'

export const DIRECTIONS: [Direction, string, string][] = [
  ['card', 'أ · الاشتراك أولًا', 'بطاقة الاشتراك تتصدّر الصفحة وتتغيّر مع حالته, والملف الشخصي صفّ واضح تحت «الحساب».'],
  ['tabs', 'ب · تبويبان', 'الاشتراك والإعدادات تبويبان في أعلى الصفحة: تفاصيل الاشتراك كاملة بلا أي ضغطة إضافية.'],
  ['split', 'ج · بابان واضحان', 'الأقرب للحالي: بطاقة الاسم بزر «تعديل» صريح, وتحتها شريط الاشتراك منفصل, وتنبيه أعلى الصفحة عند الحاجة.'],
]

export type Tone = 'success' | 'danger' | 'warning' | 'neutral'
export type State = {
  id: StateId
  name: string
  line: string
  badge?: [string, Tone]
  /** The one line on the card under the plan name. */
  summary: (d: Dates) => ReactNode
  /** The date row on إدارة الاشتراك. */
  dateLabel?: string
  /** The plan card's text on إدارة الاشتراك when the state rewrites it. */
  note?: (d: Dates) => ReactNode
  /** Something is wrong: the red card, and what fixes it. */
  alert?: { tone: 'danger' | 'warning'; title: string }
  /** The action the state asks for. Green means paying, as everywhere. */
  action?: { label: string; kind: 'subscribe' | 'secondary' | 'tertiary' }
  period: 'month' | 'year'
}

type Dates = { renew: ReactNode; end: ReactNode; trialEnd: ReactNode }
export const DATES: Dates = {
  renew: <><bdi>30</bdi> ديسمبر <bdi>2026</bdi></>,
  end: <><bdi>31</bdi> مايو <bdi>2027</bdi></>,
  trialEnd: <><bdi>6</bdi> يناير <bdi>2027</bdi></>,
}

export const STATES: State[] = [
  { id: 'monthly', name: 'نشط · شهري', line: 'الحالة الأكثر شيوعًا.', badge: ['نشط', 'success'], period: 'month', dateLabel: 'يتجدّد في', summary: (d) => <>يتجدّد في {d.renew}</> },
  { id: 'yearly', name: 'نشط · سنوي', line: 'الدفع مرة في السنة.', badge: ['نشط', 'success'], period: 'year', dateLabel: 'يتجدّد في', summary: (d) => <>يتجدّد في {d.end}</> },
  { id: 'trial', name: 'تجربة مجانية', line: 'متى تنتهي, وكم سيُخصم بعدها.', badge: ['تجربة مجانية', 'success'], period: 'year', dateLabel: 'تنتهي التجربة في', summary: (d) => <>تجربتك المجانية حتى {d.trialEnd}</> },
  {
    id: 'grace', name: 'فترة السماح', line: 'فشل الدفع, والمزايا ما زالت تعمل.', badge: ['نشط', 'success'], period: 'year', dateLabel: 'يتجدّد في',
    summary: () => 'تعذّر تجديد اشتراكك',
    alert: { tone: 'danger', title: 'تعذّر تجديد اشتراكك' },
    action: { label: 'تحديث طريقة الدفع', kind: 'secondary' },
  },
  {
    id: 'hold', name: 'الحساب المعلّق', line: 'فشل الدفع وتوقفت المزايا.', badge: ['معلّق', 'warning'], period: 'year', dateLabel: 'يتجدّد في',
    summary: () => 'اشتراكك معلّق',
    note: () => 'اشتراكك معلّق. حدّث وسيلة الدفع لاستعادة وصولك للمزايا.',
    alert: { tone: 'danger', title: 'تعذّر تجديد اشتراكك' },
    action: { label: 'تحديث طريقة الدفع', kind: 'secondary' },
  },
  {
    id: 'paused', name: 'موقوف مؤقتًا', line: 'أوقفه بنفسه, ويُستأنف في موعد.', badge: ['متوقّف مؤقتًا', 'neutral'], period: 'year', dateLabel: 'يُستأنف في',
    summary: (d) => <>متوقّف مؤقتًا حتى {d.end}</>,
    note: () => 'استأنف اشتراكك لتستمتع بكل ما تقدّمه ثمانية حصريًا للمشتركين.',
    action: { label: 'استئناف الاشتراك', kind: 'subscribe' },
  },
  {
    id: 'cancelled', name: 'ملغي', line: 'ألغاه, والمزايا حتى نهاية المدة.', badge: ['ملغي', 'danger'], period: 'year', dateLabel: 'ينتهي في',
    summary: (d) => <>ينتهي في {d.end}</>,
    note: (d) => <>أُلغي اشتراكك, ووصولك للمزايا مستمر حتى {d.end}. إذا غيّرت رأيك, تقدر تفعّل اشتراكك في أي وقت.</>,
    action: { label: 'إعادة تفعيل الاشتراك', kind: 'subscribe' },
  },
  {
    id: 'none', name: 'غير مشترك', line: 'لم يشترك بعد, أو انتهى اشتراكه.', period: 'year',
    summary: () => 'المباريات كاملة بلا إعلانات, وبأعلى جودة',
    action: { label: 'اشترك الآن', kind: 'subscribe' },
  },
]

export const BILLING: Record<Billing, { name: string; label: ReactNode; icon?: IconName; store?: string }> = {
  appstore: { name: 'App Store', label: <bdi>App Store</bdi>, icon: 'apple', store: 'App Store' },
  gplay: { name: 'Google Play', label: <bdi>Google Play</bdi>, icon: 'google', store: 'Google Play' },
  stctv: { name: 'stc tv', label: <bdi>stc tv</bdi>, store: 'stc tv' },
  web: { name: 'موقع ثمانية', label: <bdi>Mastercard •••• 4322</bdi>, icon: 'credit-card' },
  voucher: { name: 'قسيمة', label: 'قسيمة', icon: 'voucher' },
}

export const PLAN = {
  premium: { name: 'الباقة المميــزة', short: 'المميزة', seal: 'subscription-premium' as IconName, text: <>استمتع بأعلى جودة مشاهدة <bdi>4K</bdi> بتقنية <bdi>HDR</bdi>, ومحتوى مميز وحصري, ومزايا أكثر ضمن باقتك.</>, month: 70, year: 700 },
  basic: { name: 'الباقة الأساسيــة', short: 'الأساسية', seal: 'subscription-basic' as IconName, text: <>مشاهدة بجودة عالية <bdi>(FHD)</bdi> بدقة <bdi>1080p</bdi> ومزايا رئيسية.</>, month: 35, year: 350 },
}

export const price = (plan: Plan, period: 'month' | 'year'): ReactNode =>
  period === 'month' ? <><bdi>{PLAN[plan].month}</bdi>﷼ شهريًا</> : <><bdi>{PLAN[plan].year}</bdi>﷼ سنويًا</>

/** The alert's body, from Figma: a store-billed plan is fixed in that store. */
export const alertBody = (billing: Billing): ReactNode => {
  const b = BILLING[billing]
  return b.store
    ? <>تعذّر تفعيل اشتراكك بسبب مشكلة في طريقة الدفع. ولأن اشتراكك عبر {b.label} ستحتاج إلى تحديث طريقة الدفع من هناك.</>
    : 'تعذّر تفعيل اشتراكك بسبب مشكلة في طريقة الدفع. حدّث بطاقتك ليستمر اشتراكك.'
}

export const USER = { name: 'عبدالرحمن', family: 'السالم', phone: '0532328624', email: 'abdulrahman@example.com', initial: 'ع' }
