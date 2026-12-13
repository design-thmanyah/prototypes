import { useState, type ReactNode } from 'react'
import { Icon, NavItem, Phone, Stage, StatusBadge, ThmAvatar, Toast, tap, useSteps, type IconName } from '../../kit'
import { SegmentedControl, TabBar } from '../../kit/tds/mobile'
import { BILLING, DATES, DIRECTIONS, PLAN, STATES, USER, alertBody, price, type Billing, type Direction, type Plan, type State } from './data'
import '../thm-trial-benefits/benefits.css'
import '../thm-feature-list/feature-list.css'
import '../thm-trial-figma/figma.css'
import './account.css'

// «حسابي», revamped. The problem in the live app: the gold seal sits on the
// avatar, so people tap the name to reach their subscription and land on
// بيانات التعريف instead. Every direction here takes the seal off the
// avatar, gives the subscription its own surface that changes with its
// state, and labels the profile as what it is.
//
//   أ  الاشتراك أولًا   the subscription card leads; the profile is a row
//   ب  تبويبان          الاشتراك | الإعدادات: the details with no extra tap
//   ج  بابان واضحان     the current header, split into two doors

type Screen = 'home' | 'manage' | 'profile'

const startDirection = (): Direction => {
  const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('d') : null
  return (DIRECTIONS.find(([k]) => k === q)?.[0] ?? 'card')
}

const Pick = <T extends string>({ label, value, set, options }: { label: string; value: T; set: (v: T) => void; options: [T, string][] }) => (
  <div className="tfl-plan" role="radiogroup" aria-label={label}>
    {options.map(([v, name]) => (
      <span key={v} className="tfl-plan__opt" data-on={value === v || undefined} {...tap(() => set(v))} role="radio" aria-checked={value === v}>{name}</span>
    ))}
  </div>
)

export default function ThmAccountRevamp() {
  const [d, setD] = useState<Direction>(startDirection)
  const [id, setId] = useState(STATES[0].id)
  const [plan, setPlan] = useState<Plan>('premium')
  const [billing, setBilling] = useState<Billing>('appstore')
  const pickDirection = (to: Direction) => {
    setD(to)
    const u = new URL(location.href)
    u.searchParams.set('d', to)
    history.replaceState(null, '', u)
  }
  const s = STATES.find((x) => x.id === id)!
  return (
    <Stage width={1000} height={1060} compact={{ below: 1000, width: 420, height: 1200 }} interactive specimen className="ttb tfl tfg acr">
      {(_s, _rect, stage) => (
        <div className="ttb-stage" data-layout={stage}>
          <div className="tfl-side acr-side">
            <div className="acr-dirs" role="radiogroup" aria-label="الاتجاه">
              {DIRECTIONS.map(([k, name, line]) => (
                <div key={k} className="acr-dir" data-on={d === k || undefined} {...tap(() => pickDirection(k))} role="radio" aria-checked={d === k}>
                  <span className="acr-dir__name">{name}</span>
                  <span className="acr-dir__line">{line}</span>
                </div>
              ))}
            </div>
            <div className="acr-states" role="radiogroup" aria-label="حالة الاشتراك">
              {STATES.map((w) => (
                <span key={w.id} className="acr-state" data-on={id === w.id || undefined} {...tap(() => setId(w.id))} role="radio" aria-checked={id === w.id} title={w.line}>{w.name}</span>
              ))}
            </div>
            <Pick label="الباقة" value={plan} set={setPlan} options={[['premium', 'المميزة'], ['basic', 'الأساسية']]} />
            <Pick label="طريقة الدفع" value={billing} set={setBilling} options={(Object.keys(BILLING) as Billing[]).map((k) => [k, BILLING[k].name])} />
          </div>
          <Phone width={430} dark device="iphone-393" className="ttb-phone">
            <App key={d + id + plan + billing} d={d} s={s} plan={plan} billing={billing} />
          </Phone>
        </div>
      )}
    </Stage>
  )
}

function App({ d, s, plan, billing }: { d: Direction; s: State; plan: Plan; billing: Billing }) {
  const steps = useSteps()
  const [screen, setScreen] = useState<Screen>('home')
  const [dir, setDir] = useState<'in' | 'back'>('in')
  const [tab, setTab] = useState(0)
  const [dnd, setDnd] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const say = (words: string) => {
    setToast(words)
    steps([[1800, () => setToast(null)]])
  }
  const go = (to: Screen, back = false) => {
    setDir(back ? 'back' : 'in')
    setScreen(to)
  }
  const store = BILLING[billing].store
  const act = () => {
    if (!s.action) return go('manage')
    if (s.id === 'none') return say('فتحنا الباقات')
    if (s.action.kind === 'secondary' && store) return say(`فتحنا ${store}`)
    say(s.action.label === 'تحديث طريقة الدفع' ? 'فتحنا طرق الدفع' : 'تمّ, رجع اشتراكك')
  }
  const ctx: Ctx = { s, plan, billing, go, say, act, dnd, setDnd }

  return (
    <div className="ttb-app acr-app">
      <div className="tfg-screen" data-dir={dir} key={screen}>
        {screen === 'home' && (
          <div className="ttb-scroll">
            {d === 'card' && <CardHome {...ctx} />}
            {d === 'tabs' && <TabsHome {...ctx} tab={tab} setTab={setTab} />}
            {d === 'split' && <SplitHome {...ctx} />}
          </div>
        )}
        {screen === 'manage' && (
          <div className="ttb-scroll">
            <Bar title="إدارة الاشتراك" onBack={() => go('home', true)} />
            <div className="acr-pad"><Manage {...ctx} /></div>
          </div>
        )}
        {screen === 'profile' && (
          <div className="ttb-scroll">
            <Bar title="المعلومات الشخصية" onBack={() => go('home', true)} />
            <Profile say={say} />
          </div>
        )}
      </div>
      {screen === 'home' && (
        <div className="tfg-tabbar">
          <TabBar current="account" onSelect={(t) => t !== 'account' && say('هذا النموذج لصفحة حسابي فقط')} onSearch={() => say('هذا النموذج لصفحة حسابي فقط')} />
        </div>
      )}
      <Toast show={!!toast} className="ttb-toast">{toast ?? ''}</Toast>
    </div>
  )
}

type Ctx = {
  s: State
  plan: Plan
  billing: Billing
  go: (to: Screen, back?: boolean) => void
  say: (w: string) => void
  act: () => void
  dnd: boolean
  setDnd: (v: boolean) => void
}

const Bar = ({ title, onBack }: { title: string; onBack: () => void }) => (
  <div className="tfg-bar">
    <span className="tfg-back" {...tap(onBack)} aria-label="رجوع"><Icon name="chevron-left" size={24} /></span>
    <span className="tfg-bar__title">{title}</span>
  </div>
)

const Seal = ({ plan, size = 20 }: { plan: Plan; size?: number }) => (
  <Icon name={PLAN[plan].seal} size={size} className={plan === 'basic' ? 'tfg-seal tfg-seal--basic' : 'tfg-seal'} />
)

const ActionBtn = ({ s, billing, onPress, block }: { s: State; billing: Billing; onPress: () => void; block?: boolean }) => {
  if (!s.action) return null
  const out = s.action.kind === 'secondary' && !!BILLING[billing].store
  return (
    <span className="thm-btn acr-btn" data-variant={s.action.kind} data-size="md" data-block={block || undefined} {...tap(onPress)}>
      {s.action.label}
      {out && <Icon name="external" size={16} />}
    </span>
  )
}

const Alert = ({ s, billing, compact }: { s: State; billing: Billing; compact?: boolean }) =>
  s.alert ? (
    <div className="acr-alert" data-tone={s.alert.tone}>
      <Icon name="alert-circle-fill" size={18} className="acr-alert__icon" />
      <span className="acr-alert__text">
        <span className="acr-alert__title">{s.alert.title}</span>
        {!compact && <span className="acr-alert__body">{alertBody(billing)}</span>}
      </span>
    </div>
  ) : null

// ── The rows every direction keeps, grouped ─────────────────────────────────
type RowDef = { icon: IconName; title: string; subtitle?: ReactNode; value?: string; toggle?: boolean }
const PREFS: RowDef[] = [
  { icon: 'translate', title: 'اللغة', value: 'العربية' },
  { icon: 'bell', title: 'الإشعارات', subtitle: 'إشعارات المباريات وتحديثات التطبيق' },
  { icon: 'bell-off', title: 'لا تنبهّني', subtitle: 'فترة هدوء من إشعارات المباريات', toggle: true },
  { icon: 'volume-full', title: 'تفضيلات الصوت', value: 'المعلّقين' },
]

function Rows({ rows, ctx }: { rows: RowDef[]; ctx: Ctx }) {
  return (
    <>
      {rows.map((r) => r.toggle
        ? <NavItem key={r.title} icon={r.icon} title={r.title} subtitle={r.subtitle} toggle on={ctx.dnd} onPress={() => ctx.setDnd(!ctx.dnd)} />
        : <NavItem key={r.title} icon={r.icon} title={r.title} subtitle={r.subtitle} value={r.value} onPress={() => ctx.say(`فتحنا ${r.title}`)} />)}
    </>
  )
}

const Group = ({ title, children, inset }: { title?: string; children: ReactNode; inset?: boolean }) => (
  <section className="acr-group" data-inset={inset || undefined}>
    {title && <h2 className="acr-group__title">{title}</h2>}
    <div className="acr-group__rows">{children}</div>
  </section>
)

const SignOut = ({ say }: { say: (w: string) => void }) => (
  <div className="acr-signout" {...tap(() => say('هذا نموذج, لن نسجّل خروجك'))}>
    <Icon name="power" size={20} />
    سجّل خروجك
  </div>
)

const Version = () => <span className="acr-version">نسخة التطبيق <bdi>v1.49.0</bdi></span>

// ── أ · الاشتراك أولًا ─────────────────────────────────────────────────────
function SubCard({ s, plan, billing, go, act }: Ctx) {
  const none = s.id === 'none'
  return (
    <div className="acr-sub" data-state={s.id} data-target="sub" data-cursor="hand" {...tap(() => go('manage'))}>
      <div className="acr-sub__head">
        <span className="acr-sub__eyebrow">اشتراكك</span>
        {s.badge && !s.alert && <StatusBadge status={s.badge[1]} size="sm">{s.badge[0]}</StatusBadge>}
      </div>
      <div className="acr-sub__plan">
        {none ? <span className="acr-sub__name">اشترك في ثمانية</span> : <><span className="acr-sub__name">{PLAN[plan].name}</span><Seal plan={plan} size={22} /></>}
      </div>
      <span className="acr-sub__line" data-tone={s.alert?.tone}>{s.summary(DATES)}</span>
      {!none && !s.alert && <span className="acr-sub__meta">{price(plan, s.period)} · {BILLING[billing].label}</span>}
      {s.alert && <Alert s={s} billing={billing} />}
      <div className="acr-sub__foot" onClick={(e) => e.stopPropagation()}>
        {s.action
          ? <ActionBtn s={s} billing={billing} onPress={act} />
          : <span className="thm-btn acr-btn" data-variant="tertiary" data-size="md" {...tap(() => go('manage'))}>إدارة الاشتراك</span>}
        {!none && plan === 'basic' && !s.alert && s.id !== 'cancelled' && s.id !== 'paused' && (
          <span className="acr-upsell" {...tap(() => go('manage'))}><Icon name="subscription-premium" size={16} className="tfg-seal" />رقِّ إلى المميزة</span>
        )}
      </div>
    </div>
  )
}

function CardHome(ctx: Ctx) {
  return (
    <div className="acr-page">
      <h1 className="acr-title">حسابي</h1>
      <SubCard {...ctx} />
      <Group title="الحساب">
        <div className="acr-me" {...tap(() => ctx.go('profile'))} data-cursor="hand">
          <ThmAvatar initial={USER.initial} size={40} />
          <span className="acr-me__text">
            <span className="acr-me__title">المعلومات الشخصية</span>
            <span className="acr-me__sub">{USER.name} · <bdi>{USER.phone}</bdi></span>
          </span>
          <Icon name="chevron-right" size={20} />
        </div>
        <NavItem icon="devices" title="الأجهزة المرتبطة" value="جهازان" onPress={() => ctx.say('فتحنا الأجهزة المرتبطة')} />
      </Group>
      <Group title="التفضيلات"><Rows rows={PREFS} ctx={ctx} /></Group>
      <Group title="الدعم">
        <NavItem icon="help" title="مركز المساعدة" onPress={() => ctx.say('فتحنا مركز المساعدة')} />
      </Group>
      <SignOut say={ctx.say} />
      <Version />
    </div>
  )
}

// ── ب · تبويبان ────────────────────────────────────────────────────────────
function TabsHome(ctx: Ctx & { tab: number; setTab: (n: number) => void }) {
  const { tab, setTab } = ctx
  return (
    <div className="acr-page">
      <div className="acr-ident">
        <ThmAvatar initial={USER.initial} size={48} />
        <span className="acr-ident__text">
          <span className="acr-ident__name">{USER.name}</span>
          <bdi className="acr-ident__phone">{USER.phone}</bdi>
        </span>
      </div>
      <div className="acr-seg">
        <SegmentedControl segments={['الاشتراك', 'الإعدادات']} value={tab} onChange={setTab} size="large" />
      </div>
      {tab === 0 ? (
        <div className="acr-tab" key="sub"><Manage {...ctx} inline /></div>
      ) : (
        <div className="acr-tab" key="set">
          <Group title="الحساب">
            <NavItem icon="user" title="المعلومات الشخصية" subtitle="الاسم والجوال والبريد" onPress={() => ctx.go('profile')} />
            <NavItem icon="devices" title="الأجهزة المرتبطة" value="جهازان" onPress={() => ctx.say('فتحنا الأجهزة المرتبطة')} />
          </Group>
          <Group title="التفضيلات"><Rows rows={PREFS} ctx={ctx} /></Group>
          <Group title="الدعم">
            <NavItem icon="help" title="مركز المساعدة" onPress={() => ctx.say('فتحنا مركز المساعدة')} />
          </Group>
          <SignOut say={ctx.say} />
          <Version />
        </div>
      )}
    </div>
  )
}

// ── ج · بابان واضحان ───────────────────────────────────────────────────────
function SplitHome(ctx: Ctx) {
  const { s, plan, billing, go, act } = ctx
  const none = s.id === 'none'
  return (
    <div className="acr-page">
      <h1 className="acr-title">حسابي</h1>
      {s.alert && (
        <div className="acr-banner" data-tone={s.alert.tone}>
          <Icon name="alert-circle-fill" size={20} className="acr-alert__icon" />
          <span className="acr-banner__text">
            <span className="acr-alert__title">{s.alert.title}</span>
            <span className="acr-alert__body">{s.id === 'hold' ? 'توقّفت المزايا حتى تحدّث طريقة الدفع.' : 'المزايا تعمل الآن, حدّث طريقة الدفع قبل أن تتوقف.'}</span>
          </span>
          <ActionBtn s={s} billing={billing} onPress={act} />
        </div>
      )}
      <div className="acr-doors">
        <div className="acr-door acr-door--me">
          <ThmAvatar initial={USER.initial} size={56} />
          <span className="acr-ident__text">
            <span className="acr-ident__name">{USER.name}</span>
            <bdi className="acr-ident__phone">{USER.phone}</bdi>
          </span>
          <span className="thm-btn acr-edit" data-variant="tertiary" data-size="sm" {...tap(() => go('profile'))}><Icon name="edit" size={16} />تعديل</span>
        </div>
        <div className="acr-door acr-door--sub" data-cursor="hand" {...tap(() => (none ? act() : go('manage')))}>
          <span className="acr-door__seal">{none ? <Icon name="subscription" size={22} /> : <Seal plan={plan} size={22} />}</span>
          <span className="acr-door__text">
            <span className="acr-door__title">{none ? 'اشترك في ثمانية' : PLAN[plan].name}</span>
            <span className="acr-door__line">{s.alert ? <>يتجدّد في {DATES.end}</> : s.summary(DATES)}</span>
          </span>
          {s.badge && !s.alert && s.id !== 'monthly' && s.id !== 'yearly' && <StatusBadge status={s.badge[1]} size="sm">{s.badge[0]}</StatusBadge>}
          {none ? <span className="thm-btn acr-btn" data-variant="subscribe" data-size="sm">اشترك</span> : <Icon name="chevron-right" size={20} />}
        </div>
      </div>
      <Group inset>
        <NavItem icon="devices" title="الأجهزة المرتبطة" value="جهازان" onPress={() => ctx.say('فتحنا الأجهزة المرتبطة')} />
      </Group>
      <Group inset><Rows rows={PREFS} ctx={ctx} /></Group>
      <Group inset>
        <NavItem icon="help" title="مركز المساعدة" onPress={() => ctx.say('فتحنا مركز المساعدة')} />
      </Group>
      <SignOut say={ctx.say} />
      <Version />
    </div>
  )
}

// ── إدارة الاشتراك (Figma «حالات الاشتراك»), or inline in ب ─────────────────
function Manage({ s, plan, billing, act, say, inline }: Ctx & { inline?: boolean }) {
  const none = s.id === 'none'
  const b = BILLING[billing]
  if (none) {
    return (
      <div className="acr-manage">
        <div className="acr-pitch">
          <span className="acr-pitch__title">اشترك في ثمانية</span>
          <span className="acr-pitch__body">المباريات المباشرة كاملة بلا فواصل إعلانية, بدقة تصل إلى <bdi>4K</bdi>, واختيار المعلّق, وجهازان معًا.</span>
          <div className="acr-pitch__plans">
            {(['premium', 'basic'] as Plan[]).map((p) => (
              <div key={p} className="acr-pitch__plan" {...tap(() => say('فتحنا الباقات'))}>
                <span className="acr-pitch__name"><Seal plan={p} size={18} />{PLAN[p].name}</span>
                <span className="acr-pitch__price">{price(p, 'year')}</span>
              </div>
            ))}
          </div>
        </div>
        <ActionBtn s={s} billing={billing} onPress={act} block />
      </div>
    )
  }
  return (
    <div className="acr-manage">
      <div className="tfg-plan">
        <div className="tfg-plan__card">
          <div className="tfg-plan__text">
            <span className="tfg-plan__title">{PLAN[plan].name}<Seal plan={plan} size={22} /></span>
            <span className="tfg-body">{s.note ? s.note(DATES) : PLAN[plan].text}</span>
          </div>
        </div>
        {s.id === 'trial' && (
          <div className="tfg-plan__foot">
            <span className="tfg-body">بعد انتهاء تجربتك المجانية في <b>{DATES.trialEnd}</b> سيُخصم منك <b>{price(plan, 'year')}</b>.</span>
          </div>
        )}
      </div>
      <div className="ttb-details acr-lines">
        <Line label="حالة الاشتراك">{s.badge && <StatusBadge status={s.badge[1]} size="sm">{s.badge[0]}</StatusBadge>}</Line>
        <Line label={s.dateLabel ?? 'يتجدّد في'}>{s.id === 'trial' ? DATES.trialEnd : s.id === 'monthly' ? DATES.renew : DATES.end}</Line>
        <Line label="الباقة">{price(plan, s.period)}</Line>
        <Line label="طريقة الدفع"><span className="ttb-pay">{b.icon && <span className="ttb-store"><Icon name={b.icon} size={14} /></span>}{b.label}</span></Line>
      </div>
      <Alert s={s} billing={billing} />
      <div className="acr-manage__foot" data-inline={inline || undefined}>
        {s.action && <ActionBtn s={s} billing={billing} onPress={act} block />}
        {!s.action && <span className="thm-btn acr-btn" data-variant="tertiary" data-size="lg" data-block {...tap(() => say(b.store ? `فتحنا ${b.store}` : 'فتحنا الباقات'))}>{plan === 'basic' ? 'الترقية إلى المميزة' : 'تغيير الباقة'}</span>}
        {s.id !== 'cancelled' && s.id !== 'hold' && <span className="acr-cancel" {...tap(() => say(b.store ? `الإلغاء من ${b.store}` : 'فتحنا إلغاء الاشتراك'))}>إلغاء الاشتراك</span>}
      </div>
    </div>
  )
}

const Line = ({ label, children }: { label: ReactNode; children: ReactNode }) => (
  <div className="ttb-line">
    <span className="ttb-line__label">{label}</span>
    <span className="ttb-line__value">{children}</span>
  </div>
)

// ── المعلومات الشخصية (the live «بيانات التعريف», relabelled) ───────────────
function Profile({ say }: { say: (w: string) => void }) {
  const F = ({ label, value, locked, note }: { label: string; value: ReactNode; locked?: boolean; note?: ReactNode }) => (
    <label className="acr-field">
      <span className="acr-field__label">{label}</span>
      <span className="acr-field__box" data-locked={locked || undefined}>
        {value}
        {locked && <Icon name="lock" size={16} />}
      </span>
      {note && <span className="acr-field__note">{note}</span>}
    </label>
  )
  const help = <>لتغييره تواصل مع <b {...tap(() => say('فتحنا المحادثة مع فريقنا'))}>خدمة العملاء</b>.</>
  return (
    <div className="acr-profile">
      <div className="acr-profile__head">
        <ThmAvatar initial={USER.initial} size={88} />
      </div>
      <F label="اسمك الأول" value={USER.name} />
      <F label="اسم عائلتك" value={USER.family} />
      <F label="رقم جوالك" value={<bdi>{USER.phone}</bdi>} locked note={help} />
      <F label="بريدك" value={<bdi>{USER.email}</bdi>} locked note={help} />
      <span className="thm-btn acr-btn" data-variant="secondary" data-size="lg" data-block {...tap(() => say('حفظنا بياناتك'))}>حفظ</span>
      <div className="acr-delete" {...tap(() => say('فتحنا حذف الحساب'))}>
        <span className="acr-delete__title">حذف الحساب</span>
        <span className="acr-delete__line">سيُعطّل حسابك لمدة <bdi>30</bdi> يومًا قبل حذفه نهائيًا.</span>
      </div>
    </div>
  )
}
