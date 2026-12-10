import { useEffect, useState, type ReactNode } from 'react'
import { Icon, NavItem, StatusBadge, tap } from '../../kit'
import { SegmentedControl } from '../../kit/tds/mobile'
import { MatchEventIcon } from '../../kit/tds/mobile/MatchEvents'
import { unit } from '../thm-trial-figma'
import { PHOTO, Photo, planAttr } from './subcard'
import { DurNum } from '../thm-plan-stats/dur'

// النسخة الرابعة (the grill of 10 Dec 2026), built on the Figma section
// «تحفيز استخدام المزايا · أرقامك» and the «إدارة الاشتراك» states.
//
//   الإعدادات card, four slots that never move:
//     1 plan line: name, quality mark (4K HDR / FHD), «تجربة», the glass badge
//     2 status line, only when it says something (trial ending, renewal, a state)
//     3 the figure: what HE used most against a typical subscriber, quality
//       only if he watched in it (a TV), hours rounded; none when on hold
//     4 the nudge: الجولة → TV in 4K → two devices → untried → his numbers,
//       or the state's own action («إعادة تفعيل الاشتراك», ...)
//   No team or match names anywhere: what's coming is «الجولة».
//   الاشتراك: the Figma plan card and foot, «ما شاهدته معنا», «الجولة القادمة»,
//   the untried carousel, and the totals grid from his third match.

export type Billing = 'yearly' | 'monthly' | 'offer'
export type Moment = 'start' | 'middle' | 'charge'
export type SubStatus = 'active' | 'cancelled' | 'grace' | 'hold' | 'paused' | 'partner'
export type Device = 'phone' | 'tv'
export type V4In = {
  basic: boolean; trial: boolean; billing: Billing; moment: Moment; status: SubStatus; device: Device; tonight: boolean
  matches: number; minutes: number; used: Record<string, number>
}

// ── Words ────────────────────────────────────────────────────────────────
const n = (x: number) => <bdi>{x.toLocaleString('en-US')}</bdi>
const featuresWord = (k: number): ReactNode => (k === 1 ? 'ميزة واحدة' : k === 2 ? 'ميزتان' : <>{n(k)} {k <= 10 ? 'مزايا' : 'ميزة'}</>)
export const matchesWord = (k: number): ReactNode => (k === 1 ? 'مباراة واحدة' : k === 2 ? 'مباراتان' : <>{n(k)} {k <= 10 ? 'مباريات' : 'مباراة'}</>)
const inMatches = (k: number): ReactNode => (k === 1 ? 'في مباراة واحدة' : k === 2 ? 'في مباراتين' : <>في {n(k)} {k <= 10 ? 'مباريات' : 'مباراة'}</>)
export const times = (k: number): ReactNode => (k === 1 ? 'مرة واحدة' : k === 2 ? 'مرتان' : <>{n(k)} {unit(k, 'time')}</>)
// Hours are rounded (a count that updates late stays true); counts stay exact
type Dur = { pre: string; num?: number; word: string }
export function about(min: number): Dur {
  if (min < 60) return { pre: 'أقل من', word: 'ساعة' }
  const h = Math.floor(min / 60)
  if (h === 1) return { pre: 'أكثر من', word: 'ساعة' }
  if (h === 2) return { pre: 'أكثر من', word: 'ساعتين' }
  return { pre: 'أكثر من', num: h, word: h <= 10 ? 'ساعات' : 'ساعة' }
}
const durNode = (d: Dur) => <><small className="tp4-pre">{d.pre}</small> {d.num !== undefined && <>{n(d.num)} </>}{d.word}</>

// The prototype's dates (today is Wednesday 10 Dec 2026)
const ROUND = { name: <>الجولة {n(14)}</>, day: 'الجمعة', date: <>{n(12)} ديسمبر</>, count: 9 }
export const PRICE = (basic: boolean, billing: Billing) =>
  billing === 'yearly' ? { now: basic ? 350 : 700, per: 'سنويًا' } : billing === 'offer' ? { now: basic ? 18 : 38, after: basic ? 35 : 70, per: 'شهريًا' } : { now: basic ? 35 : 70, per: 'شهريًا' }

// ── The rule: which feature leads ────────────────────────────────────────
// Each figure against a typical subscriber's; the furthest above typical wins,
// past a floor (an hour, or two uses) so the card never celebrates «مرة واحدة»
const TYPICAL: Record<string, number> = { quality: 240, ads: 300, events: 3, rewind: 3, voice: 2, multi: 1, devices: 2 }
const COUNT_LABEL: Record<string, string> = {
  events: 'انتقلت لأحداث المباراة', rewind: 'رجعت في البث', voice: 'اخترت معلّقك', multi: 'شاهدت مباراتين معًا', devices: 'شاهدت على جهازين',
}
/** Minutes he watched in his plan's quality: FHD shows on any screen, 4K only on a TV */
export const qualityMin = (i: V4In) => (i.basic ? i.used.fhd ?? 0 : i.device === 'tv' ? i.used['4k'] ?? 0 : 0)
export const qualityName = (i: V4In): ReactNode => (i.basic ? <>بجودة <bdi>FHD</bdi></> : <>بدقة <bdi>4K</bdi>{(i.used.hdr ?? 0) > 0 && <> و<bdi>HDR</bdi></>}</>)

export type Hero = { label: ReactNode; figure: ReactNode; sub?: ReactNode }
export type Status = { text: ReactNode; tone: 'neutral' | 'red' | 'yellow' }
export type Act = 'remind' | 'tv' | 'numbers' | 'first' | 'reactivate' | 'payment' | 'resume' | `feature:${string}`
export type Nudge = { line: ReactNode; link: string; act: Act }

const TRY_LINE: Record<string, string> = {
  voice: 'اختيار المعلّق', events: 'أحداث المباراة', rewind: 'الرجوع في البث', multi: 'مباراتان في شاشة',
}

/** What he used most against a typical subscriber, past the floor; null if nothing clears it */
export function topOf(i: V4In): { id: string; v: number } | null {
  const cand: { id: string; v: number; timed: boolean }[] = [
    { id: 'quality', v: qualityMin(i), timed: true },
    { id: 'ads', v: i.minutes, timed: true },
    ...['events', 'rewind', 'voice', 'multi', ...(i.basic ? [] : ['devices'])].map((id) => ({ id, v: i.used[id] ?? 0, timed: false })),
  ].filter((c) => (c.timed ? c.v >= 60 : c.v >= 2))
  return cand.sort((a, b) => b.v / TYPICAL[b.id] - a.v / TYPICAL[a.id])[0] ?? null
}

export function rules(i: V4In) {
  // Watching his first match ends the start moment early
  const moment: Moment = i.moment === 'start' && i.matches > 0 ? 'middle' : i.moment
  const charge = moment === 'charge'
  const since = i.trial ? 'منذ بدأت تجربتك' : 'منذ اشتراكك'

  // 3 · the figure
  let hero: Hero | null = null
  if (i.status === 'hold') hero = null // no access right now: a figure would read as a reproach
  else if (i.matches === 0) {
    hero = charge
      ? { label: 'الجولة القادمة تبدأ', figure: ROUND.day, sub: <>{n(ROUND.count)} مباريات, كلها ضمن باقتك</> }
      : { label: 'في باقتك', figure: featuresWord(i.basic ? 6 : 8), sub: 'كلها معك من أول مباراة' }
  } else {
    const top = topOf(i)
    const sub = <>{inMatches(i.matches)} {since}</>
    if (!top) hero = { label: 'شاهدت معنا', figure: matchesWord(i.matches), sub: since }
    else if (top.id === 'quality') hero = { label: qualityName(i), figure: durNode(about(top.v)), sub }
    else if (top.id === 'ads') hero = { label: 'بدون إعلانات', figure: durNode(about(top.v)), sub }
    else hero = { label: COUNT_LABEL[top.id], figure: times(top.v), sub }
  }

  // 2 · the status line, only when it says something
  let status: Status | null = null
  if (i.status === 'cancelled') status = { text: <>وصولك مستمر حتى الخميس {n(11)} ديسمبر</>, tone: 'red' }
  else if (i.status === 'grace') status = { text: 'تعذّر تجديد اشتراكك', tone: 'red' }
  else if (i.status === 'hold') status = { text: 'اشتراكك معلق', tone: 'yellow' }
  else if (i.status === 'paused') status = { text: <>متوقف مؤقتًا · يستأنف في {n(12)} يناير</>, tone: 'neutral' }
  else if (charge) {
    const p = PRICE(i.basic, i.billing)
    status = i.trial
      ? { text: i.basic ? 'تنتهي تجربتك غدًا' : 'تنتهي تجربتك بعد يومين', tone: 'neutral' }
      : i.billing === 'yearly'
        ? { text: <>يتجدد في {n(17)} ديسمبر بـ{n(p.now)} ﷼</>, tone: 'neutral' }
        : i.billing === 'offer'
          ? { text: <>ينتهي العرض في {n(17)} ديسمبر · بعده {n(p.after!)} ﷼ شهريًا</>, tone: 'neutral' }
          : { text: <>يتجدد في {n(12)} ديسمبر</>, tone: 'neutral' }
  }

  // 4 · the nudge: a state's own action first, then the usual order
  const usedAny = (id: string) => (i.used[id] ?? 0) > 0
  let nudge: Nudge
  if (i.status === 'cancelled') nudge = { line: <>ينتهي اشتراكك الخميس · الجولة القادمة {ROUND.day}</>, link: 'إعادة تفعيل الاشتراك', act: 'reactivate' }
  else if (i.status === 'grace' || i.status === 'hold') nudge = { line: i.status === 'hold' ? 'وصولك للمزايا متوقف' : 'ليستمر وصولك للمزايا', link: 'تحديث طريقة الدفع', act: 'payment' }
  else if (i.status === 'paused') nudge = { line: <>الجولة القادمة تبدأ {ROUND.day}</>, link: 'استئناف الاشتراك', act: 'resume' }
  else if (i.tonight) nudge = { line: <>مباراة الليلة <bdi>9</bdi> م</>, link: 'ذكّرني', act: 'remind' }
  else if (charge) nudge = { line: i.matches === 0 ? <>ذكّرني قبل أول مباراة في {ROUND.name}</> : <>الجولة القادمة تبدأ {ROUND.day}</>, link: 'ذكّرني', act: 'remind' }
  else if (i.matches === 0) nudge = { line: 'جاهزة لأول مباراة تشاهدها', link: 'اكتشفها', act: 'first' }
  else if (!i.basic && i.device === 'phone') nudge = { line: <>شاهد القادمة على التلفاز بدقة <bdi>4K</bdi></>, link: 'كيف؟', act: 'tv' }
  else if (!i.basic && !usedAny('devices')) nudge = { line: 'جهازان معًا', link: 'جرّبها', act: 'feature:devices' }
  else {
    const next = ['voice', 'events', 'rewind', 'multi'].find((id) => !usedAny(id))
    nudge = next ? { line: TRY_LINE[next], link: 'جرّبها', act: `feature:${next}` } : { line: 'كل ما استمتعت به في مكان واحد', link: 'شوف أرقامك', act: 'numbers' }
  }
  return { moment, hero, status, nudge }
}

// ── The settings card ────────────────────────────────────────────────────
export const QualityMark = ({ basic }: { basic: boolean }) => (
  <span className="tp4-q" data-plan={planAttr(basic)}>{basic ? <bdi>FHD</bdi> : <bdi>4K HDR</bdi>}</span>
)

// The settings entry, in the Figma plan card's own parts: the #1a1a1a card
// with the seal and title, his figures as two Figma tiles inside it, and the
// footer that tucks under it, there only when the plan has something to say
// (the end of a trial, a renewal, a state) with that state's button.
type Tile = { id: string; name: ReactNode; num: ReactNode }
const countNum = (k: number, word: ReactNode) => <span className="tfg-tile__num"><bdi className="tfg-n">{k.toLocaleString('en-US')}</bdi><span className="tfg-unit">{word}</span></span>
const wordNum = (w: ReactNode) => <span className="tfg-tile__num"><span className="tfg-n">{w}</span></span>
const NAME: Record<string, ReactNode> = { events: 'أحداث المباراة', rewind: 'الرجوع في البث', voice: 'اختيار التعليق', multi: 'مباراتان في شاشة', devices: 'جهازان معًا', ads: 'بدون إعلانات' }
function tilesOf(i: V4In): Tile[] {
  if (i.status === 'hold') return []
  if (i.matches === 0) return [
    { id: 'pack', name: 'في باقتك', num: countNum(i.basic ? 6 : 8, 'مزايا') },
    { id: 'round', name: 'الجولة القادمة', num: wordNum(ROUND.day) },
  ]
  const top = topOf(i)
  const q = i.basic ? 'fhd' : '4k'
  const tile = (id: string): Tile =>
    id === 'quality' ? { id: q, name: i.basic ? <>جودة <bdi>FHD</bdi></> : <>دقة <bdi>4K</bdi></>, num: <DurNum min={qualityMin(i)} /> }
    : id === 'ads' ? { id: 'ads', name: NAME.ads, num: <DurNum min={i.minutes} /> }
    : { id, name: NAME[id], num: countNum(i.used[id] ?? 0, unit(i.used[id] ?? 0, 'time')) }
  const first = top?.id ?? 'ads'
  return [tile(first), first === 'ads' ? { id: 'match', name: 'شاهدت', num: countNum(i.matches, unit(i.matches, 'match')) } : tile('ads')]
}

/** The footer line, only when the plan has something to say */
function footOf(i: V4In): { text: ReactNode; alert?: boolean; action?: { label: string; act: Act } } | null {
  const p = PRICE(i.basic, i.billing)
  const charge = rules(i).moment === 'charge'
  if (i.status === 'cancelled') return { text: <>أُلغي اشتراكك. وصولك مستمر حتى <b>{n(11)} ديسمبر</b>.</>, action: { label: 'إعادة تفعيل الاشتراك', act: 'reactivate' } }
  if (i.status === 'grace') return { text: 'تعذّر تجديد اشتراكك بسبب مشكلة في طريقة الدفع.', alert: true, action: { label: 'تحديث طريقة الدفع', act: 'payment' } }
  if (i.status === 'hold') return { text: 'اشتراكك معلق، حدّث وسيلة الدفع لاستعادة وصولك للمزايا.', alert: true, action: { label: 'تحديث طريقة الدفع', act: 'payment' } }
  if (i.status === 'paused') return { text: <>اشتراكك متوقف مؤقتًا ويستأنف في <b>{n(12)} يناير</b>.</>, action: { label: 'استئناف الاشتراك', act: 'resume' } }
  if (i.status === 'partner') return { text: <>تدير اشتراكك من <bdi>stc tv</bdi>.</> }
  if (!charge) return null
  if (i.trial) return { text: <>تنتهي تجربتك المجانية <b>{i.basic ? 'غدًا' : 'بعد يومين'}</b>، بعدها يُخصم منك <b>{n(p.now)}﷼ {p.per}</b>.</> }
  if (i.billing === 'offer') return { text: <>ينتهي العرض في <b>{n(17)} ديسمبر</b>، بعده يتجدد اشتراكك بـ<b>{n(p.after!)}﷼ شهريًا</b>.</> }
  return { text: <>يتجدد اشتراكك في <b>{n(i.billing === 'yearly' ? 17 : 12)} ديسمبر</b> بـ<b>{n(p.now)}﷼</b>.</> }
}

const PlanTitle = ({ basic }: { basic: boolean }) => (
  <span className="tfg-plan__title">
    {basic ? 'الباقة الأساسيــة' : 'الباقة المميــزة'}
    <Icon name={basic ? 'subscription-basic' : 'subscription-premium'} size={22} className={basic ? 'tfg-seal tfg-seal--basic' : 'tfg-seal'} />
  </span>
)
function PlanFoot({ i, onAct, children }: { i: V4In; onAct: (a: Act) => void; children?: ReactNode }) {
  const f = footOf(i)
  if (!f) return null
  return (
    <div className="tfg-plan__foot tp4-foot">
      <span className="tp4-foot__line">
        {f.alert && <Icon name="warning" size={16} className="tfg-plan__alert" />}
        <span className="tfg-body">{f.text}</span>
      </span>
      {f.action && <span className="tfg-btn" data-primary {...tap(() => onAct(f.action!.act))}>{f.action.label}</span>}
      {children}
    </div>
  )
}

/** The settings card, four bold directions, each a football object. All
 *  keep the plan's seal and the state footer under them:
 *    ticket   a season ticket, one hole punched per match, his seat is 4K
 *    lineup   his plan's features as a lineup on a pitch, the untried ones
 *             empty shirts waiting on the bench
 *    board    a split-flap stadium board that flips to his numbers
 *    season   his subscription as match commentary, ending with a
 *             suggested substitution: the feature he hasn't tried */
export type CardLook = 'ticket' | 'lineup' | 'board' | 'season'

const em = (x: ReactNode) => <em className="tp4-em">{x}</em>
const hoursOf = (min: number) => Math.floor(min / 60)
const untriedOf = (i: V4In) => V4_FEATURES(i.basic).filter((f) => figureOf(i, f.id) <= 0)

function Ticket({ i }: { i: V4In }) {
  const HOLES = 10
  const k = Math.min(i.matches, HOLES)
  return (
    <span className="tp5-ticket">
      <span className="tp5-ticket__main">
        <span className="tp5-kicker">تذكرة الموسم</span>
        <PlanTitle basic={i.basic} />
        <span className="tp5-holes" aria-hidden>{Array.from({ length: HOLES }, (_, x) => <span key={x} data-on={x < k || undefined} />)}</span>
        <span className="tfg-body">{i.matches === 0 ? <>أول ثقب في تذكرتك: {ROUND.name}، يوم {ROUND.day}</> : <>حضرت معنا {em(matchesWord(i.matches))} هذا الموسم</>}</span>
      </span>
      <span className="tp5-ticket__stub">
        <span className="tp5-kicker">مقعدك</span>
        <bdi className="tp5-seat">{i.basic ? 'FHD' : '4K'}</bdi>
        <span className="tp5-kicker">بلا إعلانات</span>
      </span>
    </span>
  )
}

function Lineup({ i }: { i: V4In }) {
  const list = V4_FEATURES(i.basic)
  const rows = [list.slice(0, 1), list.slice(1, 4), list.slice(4, 7), list.slice(7)].filter((r) => r.length)
  const used = list.filter((f) => figureOf(i, f.id) > 0).length
  return (
    <>
      <span className="tp5-pitch" aria-hidden>
        <span className="tp5-pitch__box" data-end="start" /><span className="tp5-pitch__box" data-end="end" />
        {rows.map((r, x) => (
          <span key={x} className="tp5-pitch__line">
            {r.map((f) => <span key={f.id} className="tp5-shirt" data-on={figureOf(i, f.id) > 0 || undefined}><MarkBox id={f.id} /></span>)}
          </span>
        ))}
      </span>
      <span className="tfg-body">في تشكيلتك {em(<>{n(used)} من {n(list.length)}</>)}، والبقية تنتظر على الدكة.</span>
    </>
  )
}

/** One split-flap digit: it flips through the numbers to its own */
function Flap({ to, delay }: { to: number; delay: number }) {
  const [d, setD] = useState(0)
  useEffect(() => {
    if (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches) { setD(to); return }
    setD(0)
    let cur = 0, t: number
    const step = () => { if (cur === to) return; cur += 1; setD(cur); t = window.setTimeout(step, 70) }
    t = window.setTimeout(step, delay)
    return () => clearTimeout(t)
  }, [to, delay])
  return <span className="tp5-flap"><span key={d} className="tp5-flap__d">{d}</span></span>
}
function Board({ i }: { i: V4In }) {
  const list = V4_FEATURES(i.basic)
  const cells = [
    { v: Math.min(i.matches, 99), label: 'مباريات' },
    { v: Math.min(hoursOf(i.minutes), 99), label: 'ساعات بلا إعلانات' },
    { v: list.filter((f) => figureOf(i, f.id) > 0).length, label: 'مزايا جرّبتها' },
  ]
  return (
    <span className="tp5-board">
      {cells.map((c, x) => (
        <span key={c.label} className="tp5-board__cell">
          <bdi className="tp5-board__digits" dir="ltr"><Flap to={Math.floor(c.v / 10)} delay={200 + x * 160} /><Flap to={c.v % 10} delay={260 + x * 160} /></bdi>
          <span className="tp5-board__label">{c.label}</span>
        </span>
      ))}
    </span>
  )
}

function Season({ i, onAct }: { i: V4In; onAct: (a: Act) => void }) {
  const now = ({ start: 14, middle: 58, charge: 86 } as const)[rules(i).moment]
  const top = topOf(i)
  const next = untriedOf(i)[0]
  type Row = { min: ReactNode; icon: ReactNode; text: ReactNode; sub?: boolean; act?: Act }
  const rows: Row[] = [{ min: <bdi dir="ltr">1′</bdi>, icon: <MatchEventIcon kind="kick-off" size={16} />, text: i.trial ? 'بدأت تجربتك' : 'انطلق اشتراكك' }]
  if (i.matches === 0) rows.push({ min: 'قريبًا', icon: <Icon name="calendar" size={16} />, text: <>أول مباراة لك: {ROUND.name}، {ROUND.day}</> })
  else {
    if (top && top.id !== 'ads') rows.push({ min: <bdi dir="ltr">{Math.round(now * 0.45)}′</bdi>, icon: <MatchEventIcon kind="goal" size={16} />, text: top.id === 'quality' ? <>{durNode(about(top.v))} {i.basic ? <>بجودة <bdi>FHD</bdi></> : <>بدقة <bdi>4K</bdi></>}</> : <>{NAME[top.id]} {em(times(top.v))}</> })
    if (i.minutes >= 60) rows.push({ min: <bdi dir="ltr">{Math.round(now * 0.75)}′</bdi>, icon: <MarkBox id="ads" />, text: <>{em(durNode(about(i.minutes)))} بلا إعلانات</> })
  }
  if (next) rows.push({ min: 'الآن', icon: <MatchEventIcon kind="substitution" size={16} />, text: <>تبديل مقترح: {em(next.name)} إلى الملعب</>, sub: true, act: `feature:${next.id}` })
  return (
    <span className="tp5-season">
      {rows.map((r, x) => (
        <span key={x} className="tp5-season__row" data-sub={r.sub || undefined}
          {...(r.act ? { onClick: (e: { stopPropagation: () => void }) => { e.stopPropagation(); onAct(r.act!) }, role: 'button' } : {})}>
          <span className="tp5-season__min">{r.min}</span>
          <span className="tp5-season__dot">{r.icon}</span>
          <span className="tp5-season__text">{r.text}</span>
        </span>
      ))}
    </span>
  )
}

export function V4Card({ i, look = 'ticket', onAct, onOpen }: { i: V4In; look?: CardLook; onAct: (a: Act) => void; onOpen: () => void }) {
  const hold = i.status === 'hold'
  const open = { ...tap(onOpen), 'data-target': 'sub', 'data-cursor': 'hand' }
  const head = <span className="tp4-entry__head"><PlanTitle basic={i.basic} /><Icon name="chevron-right" size={20} className="tp4-chev" /></span>
  return (
    <div className="tfg-plan tp4-entry" data-plan={planAttr(i.basic)} data-look={look} data-alert={footOf(i)?.alert || undefined}>
      {look === 'ticket' && !hold ? <div {...open} className="tp5-ticket-wrap"><Ticket i={i} /></div>
        : (
          <div className="tfg-plan__card tp4-entry__card" {...open}>
            {look === 'board' ? <span className="tp4-entry__head"><span className="tp5-kicker">لوحة موسمك</span><Icon name="chevron-right" size={20} className="tp4-chev" /></span> : head}
            {!hold && look === 'lineup' && <Lineup i={i} />}
            {!hold && look === 'board' && <Board i={i} />}
            {!hold && look === 'season' && <Season i={i} onAct={onAct} />}
          </div>
        )}
      <PlanFoot i={i} onAct={onAct} />
    </div>
  )
}

// ── The الاشتراك page ────────────────────────────────────────────────────
type Feature = { id: string; name: ReactNode }
const MARKS: Record<string, { badge: string } | { icon: 'megaphone-off' | 'goal' | 'rewind-15' | 'devices' | 'mic' | 'split' }> = {
  fhd: { badge: 'FHD' }, '4k': { badge: '4K' }, hdr: { badge: 'HDR' }, ads: { icon: 'megaphone-off' }, events: { icon: 'goal' },
  rewind: { icon: 'rewind-15' }, devices: { icon: 'devices' }, voice: { icon: 'mic' }, multi: { icon: 'split' },
}
const MarkBox = ({ id }: { id: string }) => {
  const m = MARKS[id]
  return <span className="tfg-mark" aria-hidden>{'badge' in m ? <span className="tfg-badge">{m.badge}</span> : <Icon name={m.icon} size={20} />}</span>
}
export const V4_FEATURES = (basic: boolean): Feature[] => [
  basic ? { id: 'fhd', name: <>جودة <bdi>FHD</bdi></> } : { id: '4k', name: <>دقة <bdi>4K</bdi></> },
  ...(basic ? [] : [{ id: 'hdr', name: <>ألوان <bdi>HDR</bdi></> }]),
  { id: 'ads', name: 'بدون إعلانات' },
  { id: 'voice', name: 'اختيار التعليق' },
  { id: 'events', name: 'أحداث المباراة' },
  { id: 'rewind', name: 'الرجوع في البث' },
  ...(basic ? [] : [{ id: 'devices', name: 'جهازان معًا' }]),
  { id: 'multi', name: 'مباراتان في شاشة' },
]
const TIMED_IDS = ['fhd', '4k', 'hdr', 'ads']
/** What he has a figure for. 4K and HDR count only when watched on a TV */
const figureOf = (i: V4In, id: string): number => {
  if (id === 'ads') return i.minutes
  if ((id === '4k' || id === 'hdr') && i.device !== 'tv') return 0
  return i.used[id] ?? 0
}

const STATUS_WORD = (i: V4In) =>
  i.status === 'cancelled' ? 'ملغي' : i.status === 'hold' ? 'معلق' : i.status === 'paused' ? 'متوقف مؤقتًا' : i.status === 'grace' ? 'تعذّر الدفع' : i.trial ? 'تجربة مجانية' : 'نشط'

/** «ما استمتعت به»: the Figma tile grid, his figures since he joined */
function Enjoyed({ i, list, onPick }: { i: V4In; list: Feature[]; onPick: (id: string) => void }) {
  const [range, setRange] = useState(0)
  const scale = (x: number) => (range === 0 ? x : Math.round(x * 0.36))
  const rows = list.map((f) => ({ ...f, v: scale(figureOf(i, f.id)) })).filter((f) => f.v > 0)
  if (rows.length === 0) return null
  return (
    <section className="tfg-section">
      <header className="tfg-head">
        <h2 className="tfg-head__title">ما استمتعت به</h2>
        <span className="tfg-body">{range === 1 ? 'خلال آخر 30 يومًا.' : i.trial ? 'منذ بدأت تجربتك.' : <>منذ اشتراكك في {n(12)} أكتوبر.</>}</span>
      </header>
      {!i.trial && i.matches >= 3 && <div className="tp2-range"><SegmentedControl segments={['منذ اشتراكك', 'آخر 30 يومًا']} value={range} onChange={setRange} /></div>}
      <div className="tfg-tiles" data-odd={rows.length % 2 === 1 || undefined}>
        {rows.map((f) => (
          <div key={f.id} className="tfg-tile" {...tap(() => onPick(f.id))}>
            <span className="tfg-tile__head"><MarkBox id={f.id} /><span className="tfg-tile__name">{f.name}</span></span>
            {TIMED_IDS.includes(f.id) ? <DurNum min={f.v} /> : countNum(f.v, unit(f.v, 'time'))}
          </div>
        ))}
      </div>
    </section>
  )
}

/** The Figma plan card (title, description, the footer with the state's
 *  words and button), at the top of الاشتراك */
export function V4PlanCard({ i, onAct }: { i: V4In; onAct: (a: Act) => void }) {
  const p = PRICE(i.basic, i.billing)
  const f = footOf(i)
  const plain = i.trial ? <>بعد انتهاء تجربتك المجانية في <b>{n(12)} ديسمبر <bdi>2026</bdi></b> سيُخصم منك <b>{n(p.now)}﷼ {p.per}</b>.</>
    : i.billing === 'offer' ? <>ينتهي العرض في <b>{n(17)} ديسمبر <bdi>2026</bdi></b>، بعده يتجدد اشتراكك بـ<b>{n(p.after!)}﷼ شهريًا</b>.</>
    : <>يتجدد اشتراكك في <b>{i.billing === 'yearly' ? <>{n(12)} أكتوبر <bdi>2027</bdi></> : <>{n(12)} يناير <bdi>2027</bdi></>}</b> بـ<b>{n(p.now)}﷼ {p.per}</b>.</>
  return (
    <div className="tfg-plan" data-alert={f?.alert || undefined}>
      <div className="tfg-plan__card">
        <div className="tfg-plan__text">
          <PlanTitle basic={i.basic} />
          <span className="tfg-body">{i.basic
            ? <>مشاهدة بجودة عالية (<bdi>FHD</bdi>) بدقة <bdi>1080p</bdi> ومزايا رئيسية.</>
            : <>استمتع بأعلى جودة مشاهدة <bdi>4K</bdi> بتقنية <bdi>HDR</bdi>، ومحتوى مميز وحصري، ومزايا أكثر ضمن باقتك.</>}</span>
        </div>
      </div>
      {f && i.status !== 'active'
        ? <PlanFoot i={i} onAct={onAct} />
        : <div className="tfg-plan__foot tp4-foot"><span className="tfg-body">{plain}</span></div>}
    </div>
  )
}

/** Everything under the bar on الاشتراك, in Spotify's and talabat pro's
 *  order: the plan card (name, renewal, the state's button) first, then
 *  «ما استمتعت به», the untried carousel, and «إدارة الاشتراك» last */
export function V4Plan({ i, onPick, onManage, onAct }: { i: V4In; onPick: (id: string) => void; onManage: () => void; onAct: (a: Act) => void }) {
  const list = V4_FEATURES(i.basic)
  const untried = list.filter((x) => figureOf(i, x.id) <= 0)
  const manage = <NavItem icon="subscription" title="إدارة الاشتراك" value={STATUS_WORD(i)} onPress={onManage} data-target="manage" />
  return (
    <div className="tfg-content tp4-page">
      <V4PlanCard i={i} onAct={onAct} />
      {i.matches > 0 && <Enjoyed i={i} list={list} onPick={onPick} />}
      {untried.length > 0 && (
        <section className="tfg-section">
          <header className="tfg-head">
            <h2 className="tfg-head__title">{i.matches === 0 ? 'ما تشمله باقتك' : 'مزايا لم تجرّبها بعد'}</h2>
            <span className="tfg-body">وكلها ضمن باقتك.</span>
          </header>
          <div className="tps-cards">
            {untried.map((x) => (
              <div key={x.id} className="tps-card" {...tap(() => onPick(x.id))}>
                <span className="tps-card__art tp2-card__art" data-still>{PHOTO[x.id] && <Photo id={x.id} />}</span>
                <span className="tps-card__name">{x.name}</span>
              </div>
            ))}
          </div>
        </section>
      )}
      {/* the end of the page: the old management page, as a settings row */}
      <div className="tp4-options">{manage}</div>
    </div>
  )
}

/** The «إدارة الاشتراك» status pill, as Figma's states have it */
export const v4Pill = (status: SubStatus, trial: boolean) =>
  status === 'cancelled' ? <StatusBadge status="danger" size="sm">ملغي</StatusBadge>
  : status === 'hold' ? <StatusBadge status="warning" size="sm">معلق</StatusBadge>
  : status === 'paused' ? <StatusBadge status="neutral" size="sm">متوقف مؤقتًا</StatusBadge>
  : <StatusBadge status="success" size="sm">{trial ? 'تجربة مجانية' : 'نشط'}</StatusBadge>
