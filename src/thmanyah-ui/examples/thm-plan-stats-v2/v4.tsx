import { useRef, useState, type ReactNode } from 'react'
import { Icon, NavItem, StatusBadge, tap } from '../../kit'
import { SegmentedControl } from '../../kit/tds/mobile'
import { unit } from '../thm-trial-figma'
import { Art, PHOTO, Photo, planAttr } from './subcard'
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

/** The settings card, four directions (PATTERNS.md §2), each a different
 *  mechanism inside the same shell (head: title + seal + chevron; PlanFoot):
 *    screens  1 · شاشاتك   the screens his plan covers, drawn as slots, filled
 *                          where he has watched; no words
 *    try      2 · جرّبها    one untried feature of his plan, its drawing and a
 *                          button that opens it
 *    remind   3 · ذكّرني    one switch: remind me before the round
 *    receipt  4 · الإيصال   at a charge only, two or three plain lines of what
 *                          he used, above the price in the foot
 *  Hold, grace and paused: the head alone (and the foot). No usage figure
 *  for a light user, never a zero. */
export type CardLook = 'screens' | 'try' | 'remind' | 'receipt'

const untriedOf = (i: V4In) => V4_FEATURES(i.basic).filter((f) => figureOf(i, f.id) <= 0)
/** An inner control: its tap stays its own, the card's tap does not fire */
const inner = (fn: () => void, label?: string) => ({
  role: 'button' as const, tabIndex: 0, 'aria-label': label, 'data-cursor': 'hand',
  onClick: (e: { stopPropagation: () => void }) => { e.stopPropagation(); fn() },
  onKeyDown: (e: { key: string; preventDefault: () => void; stopPropagation: () => void }) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); fn() }
  },
})
const quiet = (i: V4In) => i.status === 'hold' || i.status === 'grace' || i.status === 'paused'

/** 1 · the screens he owns: filled where he has watched, an outline where not */
function Screens({ i, onAct }: { i: V4In; onAct: (a: Act) => void }) {
  const two = !i.basic && (i.used.devices ?? 0) > 0
  const tvOn = (i.device === 'tv' && i.matches > 0) || two
  const phoneOn = (i.device === 'phone' && i.matches > 0) || two
  const live = i.status !== 'cancelled' && !i.basic
  const slot = (kind: 'phone' | 'tv', on: boolean, act: Act | null) => {
    const name = kind === 'phone' ? 'الجوال' : i.basic ? 'التلفاز · FHD' : 'التلفاز · 4K HDR'
    const label = on ? name : `${name} · لم تشاهد عليه بعد`
    const props = live && act ? inner(() => onAct(act), label) : { role: 'img' as const, 'aria-label': label }
    return (
      <span key={kind} className="tp6-screen" data-kind={kind} data-on={on || undefined} {...props}>
        {kind === 'tv' && (
          <span className="tp6-screen__q" aria-hidden>
            {(i.basic ? ['FHD'] : ['4K', 'HDR']).map((q) => <span key={q} className="tfg-badge">{q}</span>)}
          </span>
        )}
      </span>
    )
  }
  return (
    <span className="tp6-screens">
      {!i.basic && slot('phone', phoneOn, !phoneOn && tvOn ? 'feature:devices' : null)}
      {slot('tv', tvOn, tvOn ? null : 'tv')}
    </span>
  )
}

/** 2 · one feature, one action, easiest first by real adoption */
const TRY_ORDER = ['voice', 'rewind', 'events', '4k', 'devices', 'multi', 'hdr']
function Try({ i, onAct }: { i: V4In; onAct: (a: Act) => void }) {
  const left = untriedOf(i)
  const f = TRY_ORDER.map((id) => left.find((x) => x.id === id)).find(Boolean)
  // Swap only when the one shown was tried, never on first paint
  const prev = useRef(f?.id)
  const swap = useRef(false)
  if (f && prev.current !== f.id) {
    swap.current = !!prev.current && !left.some((x) => x.id === prev.current)
    prev.current = f.id
  }
  if (!f) return null
  const act: Act = f.id === '4k' && i.device === 'phone' ? 'tv' : `feature:${f.id}`
  return (
    <span key={f.id} className="tp6-try" data-swap={swap.current || undefined}>
      <span className="tp6-try__text">
        <span className="tp6-try__name">{f.name}</span>
        <span className="tfg-try" {...inner(() => onAct(act))}>جرّبها</span>
      </span>
      <Art id={f.id} basic={i.basic} className="tp2-art tp6-try__art" />
    </span>
  )
}

/** 3 · one switch, the same for every member. White only: green means pay */
function Remind({ i, onAct }: { i: V4In; onAct: (a: Act) => void }) {
  const [on, setOn] = useState(false)
  const label = i.tonight ? 'ذكّرني قبل مباراة الليلة' : 'ذكّرني قبل الجولة'
  const flip = () => { const next = !on; setOn(next); if (next) onAct('remind') }
  return (
    <span className="tp6-remind">
      <span className="tfg-body"><b>{label}</b></span>
      <span className="tp6-switch" {...inner(flip, label)} role="switch" aria-checked={on} data-on={on || undefined}><span className="tp6-switch__knob" /></span>
    </span>
  )
}

/** 4 · what he used, beside the price, only when the price shows and only
 *  if two or more lines clear the floor */
function Receipt({ i }: { i: V4In }) {
  const name = (id: string): ReactNode => (id === 'quality' ? (i.basic ? <>جودة <bdi>FHD</bdi></> : <>دقة <bdi>4K</bdi></>) : NAME[id])
  const lines = [
    { id: 'quality', v: qualityMin(i), timed: true },
    { id: 'ads', v: i.minutes, timed: true },
    ...['events', 'rewind', 'voice', 'multi', ...(i.basic ? [] : ['devices'])].map((id) => ({ id, v: i.used[id] ?? 0, timed: false })),
  ].filter((c) => (c.timed ? c.v >= 60 : c.v >= 2))
    .sort((a, b) => b.v / TYPICAL[b.id] - a.v / TYPICAL[a.id])
    .slice(0, 3)
  if (lines.length < 2) return null
  const amount = (c: (typeof lines)[number]) => {
    if (!c.timed) return times(c.v)
    const d = about(c.v)
    return <>{d.pre} {d.num !== undefined && <>{n(d.num)} </>}{d.word}</>
  }
  return (
    <span className="tp6-receipt">
      {lines.map((c) => (
        <span key={c.id} className="tp6-receipt__line">
          <span className="tfg-body">{name(c.id)}</span>
          <span className="tfg-body"><b>{amount(c)}</b></span>
        </span>
      ))}
    </span>
  )
}

export function V4Card({ i, look = 'screens', onAct, onOpen }: { i: V4In; look?: CardLook; onAct: (a: Act) => void; onOpen: () => void }) {
  const open = { ...tap(onOpen), 'data-target': 'sub', 'data-cursor': 'hand' }
  const foot = footOf(i)
  const st = i.status
  const body = quiet(i) ? null
    : look === 'screens' ? <Screens i={i} onAct={onAct} />
    : look === 'try' ? (st === 'cancelled' ? null : <Try i={i} onAct={onAct} />)
    : look === 'remind' ? (st === 'cancelled' ? null : <Remind i={i} onAct={onAct} />)
    : foot && (st === 'active' || st === 'cancelled') ? <Receipt i={i} /> : null
  return (
    <div className="tfg-plan tp4-entry" data-plan={planAttr(i.basic)} data-look={look} data-alert={foot?.alert || undefined}>
      <div className="tfg-plan__card tp4-entry__card" {...open}>
        <span className="tp4-entry__head"><PlanTitle basic={i.basic} /><Icon name="chevron-right" size={20} className="tp4-chev" /></span>
        {body}
      </div>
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
