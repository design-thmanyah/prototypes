import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import NumberFlow from '@number-flow/react'
import { Icon, Phone, Stage, Toast, tap, useSteps, type IconName } from '../../kit'
import { Sheet, SheetActions, SheetTop, TabBar } from '../../kit/tds/mobile'
import { club } from '../../assets/thmanyah'
import { COPY, Clip, Demo } from '../thm-trial-tiles'
import { Illo } from '../thm-feature-list/illo'
import { dur } from '../thm-plan-stats/dur'
import '../thm-trial-benefits/benefits.css'
import '../thm-trial-final/final.css'
import '../thm-trial-tiles/tiles.css'
import './figma.css'

// «الاشتراك» as drawn in Figma (تفاصيل الاشتراك 20, node 13745:12786), built
// 1:1 from the frame's own values, with the design critique applied.
//
// The tiles and the «مزايا اشتراكك» card led to the same thing: the feature
// demos. Three ways to give each its own job, picked beside the phone:
//   next      the tiles keep the demos; the bottom looks ahead: this week's
//             matches, each with the benefit that makes it better
//   receipts  the tiles open his proof (the matches, the moments, his two
//             devices, no video); the bottom card is the product tour
//   door      the tiles are numbers only; the bottom card is the one door
//   story     one full-screen story of his trial. The tiles give way to its
//             covers, each a question; the numbers appear once, in the story
//
// The flow around it, from Figma: «حسابي» (تفاصيل الاشتراك 17, 13735:6924)
// opens it from the «الاشتراك» row, and «إدارة الاشتراك» (18, 13735:11825)
// opens from its button. Cancelling has its own flow, not drawn here.

type Way = 'next' | 'receipts' | 'door' | 'story'
// The spec (مواصفات صفحة الاشتراك, v5: simplified). At most three blocks:
// the plan card, one line about what he got (a match sentence, or 30-day
// numbers for a long-time subscriber), and a short list of what the plan
// includes. Ended trials and ended subscriptions get pages of their own.
// (v4 notes follow.) One structure for every situation:
// the plan card, the past block, the plan block. The plan card's line and
// button follow the subscription's status; the past block grows with the
// history we have (match cards, then 30-day numbers, past tense once it
// ends); the plan block differs between المميزة and الأساسية.
type Moment2 = { kind: 'rewind' | 'jump'; min: number; n?: number }
// v6: the screen each match was watched on, and the quality that actually reached it
type Game = { home: ClubIdT; away: ClubIdT; day: string; used: string[]; voice?: string; moment?: Moment2; screen?: 'tv' | 'phone'; quality?: '4k' | '1080p' }
type ClubIdT = Parameters<typeof club>[0]
type Plan = 'premium' | 'basic'
type SubStatus = 'trial' | 'active' | 'canceled' | 'paused' | 'grace' | 'ended-trial' | 'ended-sub'
type Profile = {
  id: string; name: string; line: string
  plan: Plan; status: SubStatus
  /** History as matches (a trial, a first month), or as 30-day totals (months of it) */
  games: Game[]; totals?: boolean
  next?: Plan
  screens: boolean
  /** Where he watched most of the time: orders the short list (v6) */
  main?: 'tv' | 'phone'
  /** How he pays; a monthly subscriber is offered the yearly saving (v7) */
  cycle?: 'yearly' | 'monthly'
}
const G_HILAL: Game = { home: 'al-hilal', away: 'al-fateh', day: 'الخميس', used: ['4k', 'hdr'], screen: 'tv', quality: '4k' }
const PROFILES: Profile[] = [
  { id: 'trial-one', name: 'تجربة المميزة · مباراة على التلفاز', line: 'الحالة الأكثر شيوعًا: سطر يذكر التلفاز والجودة, والقائمة تبدأ بالجودة على التلفاز.', plan: 'premium', status: 'trial', screens: true, main: 'tv', games: [G_HILAL] },
  {
    id: 'trial-two', name: 'تجربة المميزة · مباراتان', line: 'شعارات متراكبة وجملة تجمع: التلفاز, ثم الشاشتان معًا.', plan: 'premium', status: 'trial', screens: true, main: 'tv',
    games: [{ home: 'al-ittihad', away: 'al-shabab', day: 'السبت', used: ['4k', 'hdr', 'devices'], screen: 'tv', quality: '4k', moment: { kind: 'rewind', min: 80, n: 2 } }, { ...G_HILAL, voice: 'صوت الملعب', moment: { kind: 'jump', min: 77 } }],
  },
  { id: 'trial-phone', name: 'تجربة المميزة · على الجوال', line: 'شاهد على الجوال: السطر بصوت الملعب, والقائمة تبدأ بجهازين معًا.', plan: 'premium', status: 'trial', screens: true, main: 'phone', games: [{ home: 'al-ahli', away: 'al-riyadh', day: 'الجمعة', used: [], voice: 'صوت الملعب', screen: 'phone' }] },
  { id: 'trial-none', name: 'تجربة المميزة · لم يشاهد', line: 'حالة صغيرة (11%): بطاقة الباقة وقائمة بترتيب صفحة الهبوط.', plan: 'premium', status: 'trial', screens: true, games: [] },
  { id: 'basic-trial', name: 'تجربة الأساسية · 3 أيام', line: 'مزايا الأساسية فقط, بلا ترقية.', plan: 'basic', status: 'trial', screens: true, games: [] },
  { id: 'long', name: 'مشترك · المميزة السنوية', line: 'بطاقة الباقة, وأرقام آخر 30 يومًا, ثم القائمة.', plan: 'premium', status: 'active', screens: true, main: 'tv', games: [], totals: true, cycle: 'yearly' },
  { id: 'long-monthly', name: 'مشترك · المميزة الشهرية', line: 'كالسنوي, وتحت بطاقة الباقة سطر واحد: التوفير بالاشتراك السنوي.', plan: 'premium', status: 'active', screens: true, main: 'tv', games: [], totals: true, cycle: 'monthly' },
  { id: 'canceled', name: 'ملغي والوصول مستمر', line: 'سطره بصيغة الماضي و«فعّل التجديد». بلا مزايا: رآها في مسار الإلغاء.', plan: 'premium', status: 'canceled', screens: true, games: [], totals: true },
  { id: 'paused', name: 'متوقّف · التجديد مؤجل', line: 'بطاقة الباقة وحدها, وزر الاستئناف.', plan: 'basic', status: 'paused', screens: true, games: [] },
  { id: 'grace', name: 'تعثّر الدفع · فترة السماح', line: 'ما حدث, وأن وصوله مستمر حتى موعد, وما يتوقف إن لم يُحدَّث الدفع.', plan: 'premium', status: 'grace', screens: true, games: [], totals: true },
  { id: 'ended-trial', name: 'انتهت التجربة المجانية', line: 'صفحة اشتراك مختصرة: سطر مباراته, وحقيقة التلفاز, والأساسية الشهرية ظاهرة.', plan: 'premium', status: 'ended-trial', screens: true, main: 'tv', games: [G_HILAL] },
  { id: 'ended-sub', name: 'انتهى الاشتراك المدفوع', line: 'العلاقة أولًا: منذ متى كان معنا, ثم العودة بباقته.', plan: 'premium', status: 'ended-sub', screens: true, games: [], totals: true },
]
// Everything he used, for the list's labels
const TOTALS_USED = ['4k', 'hdr', 'events', 'rewind', 'devices']
const usedOf = (p: Profile) => new Set(p.totals ? TOTALS_USED : p.games.flatMap((g) => [
  ...g.used,
  ...(g.voice ? ['voice'] : []),
  ...(g.moment ? [g.moment.kind === 'rewind' ? 'rewind' : 'events'] : []),
]))
const hasHistory = (p: Profile) => !!p.totals || p.games.length > 0

// The plan card and the manage page, by status: the copy from the Figma flows
const PRICE: Record<Plan, ReactNode> = { premium: <><bdi>700</bdi>﷼ سنويًا</>, basic: <><bdi>350</bdi>﷼ سنويًا</> }
const PLAN_NAME: Record<Plan, string> = { premium: 'الباقة المميزة', basic: 'الباقة الأساسية' }
type Facts = { line: ReactNode; button: string; primary?: boolean; alert?: boolean; badge: string; tone: 'trial' | 'on' | 'off' | 'warn'; dateLabel: string; date: ReactNode; account: ReactNode }
const D = (d: string, m: string, y: string) => <><bdi>{d}</bdi> {m} <bdi>{y}</bdi></>
function factsOf(p: Profile): Facts {
  const trialEnd = p.plan === 'basic' ? D('14', 'أغسطس', '2026') : D('21', 'أغسطس', '2026')
  switch (p.status) {
    case 'trial': return {
      line: <>بعد انتهاء تجربتك المجانية في <b>{trialEnd}</b> سيُخصم منك <b>{PRICE[p.plan]}</b>. نذكّرك قبلها بيومين.</>,
      button: 'إدارة الاشتراك', badge: 'تجربة مجانية', tone: 'trial', dateLabel: 'يُجدَّد في', date: trialEnd, account: <>تجربة مجانية حتى {trialEnd}</>,
    }
    case 'active': return { line: p.cycle === 'monthly'
      ? <>يتجدّد اشتراكك في <b>{D('31', 'ديسمبر', '2026')}</b> بـ<b>{p.plan === 'premium' ? <><bdi>70</bdi>﷼ شهريًا</> : <><bdi>50</bdi>﷼ شهريًا</>}</b>.</>
      : <>يتجدّد اشتراكك في <b>{D('31', 'مايو', '2027')}</b> بـ<b>{PRICE[p.plan]}</b>.</>, button: 'إدارة الاشتراك', badge: 'نشط', tone: 'on', dateLabel: 'يُجدَّد في', date: D('31', 'مايو', '2027'), account: <>يتجدّد في {D('31', 'مايو', '2027')}</> }
    case 'canceled': return { line: <>أُلغي اشتراكك. وصولك للمزايا مستمر حتى <b>{D('31', 'مايو', '2027')}</b>. إذا غيّرت رأيك, تقدر تفعّل اشتراكك في أي وقت.</>, button: 'فعّل التجديد', primary: true, badge: 'ملغي', tone: 'off', dateLabel: 'ينتهي في', date: D('31', 'مايو', '2027'), account: <>ينتهي في {D('31', 'مايو', '2027')}</> }
    case 'paused': return { line: <>سيُجدَّد اشتراكك تلقائيًا في <b>{D('30', 'يونيو', '2027')}</b>. تقدر تلغي التأجيل وتستأنف تجديد اشتراكك بنقرة.</>, button: 'استئناف تجديد الاشتراك', primary: true, badge: 'متوقّف لمدة شهر', tone: 'off', dateLabel: 'تاريخ التجديد بعد التأجيل', date: D('30', 'يونيو', '2027'), account: 'متوقّف لمدة شهر' }
    case 'grace': return { line: <>تعذّر تجديد اشتراكك لأن رصيد بطاقتك غير كافٍ. ما زال وصولك مستمرًا حتى <b>{D('4', 'يونيو', '2027')}</b>.</>, button: 'تحديث طريقة الدفع', primary: true, alert: true, badge: 'تعذّر الدفع', tone: 'warn', dateLabel: 'آخر موعد للتحديث', date: D('4', 'يونيو', '2027'), account: 'تعذّر تجديد الاشتراك' }
    case 'ended-trial': return { line: null, button: 'اشترك', badge: 'منتهٍ', tone: 'off', dateLabel: 'انتهى في', date: D('21', 'أغسطس', '2026'), account: 'انتهت التجربة' }
    case 'ended-sub': return { line: null, button: 'أعد الاشتراك', badge: 'منتهٍ', tone: 'off', dateLabel: 'انتهى في', date: D('31', 'مايو', '2026'), account: <>انتهى في {D('31', 'مايو', '2026')}</> }
  }
}

// A feature's status for this person (spec §5)
type Status = 'next' | 'new' | 'used' | 'device' | 'locked'
const PREMIUM_ONLY = ['4k', 'hdr', 'devices']
const NEEDS_SCREEN = ['4k', 'hdr']
const statusOf = (id: string, p: Profile): Status =>
  p.plan === 'basic' && PREMIUM_ONLY.includes(id) ? (p.next === 'premium' ? 'next' : 'locked')
    : usedOf(p).has(id) ? 'used'
    : NEEDS_SCREEN.includes(id) && !p.screens ? 'device'
    : 'new'
const STATUS_RANK: Record<Status, number> = { next: 0, new: 1, used: 2, device: 3, locked: 4 }

type Noun = 'match' | 'hour' | 'moment' | 'replay' | 'time'
// Arabic counts: one, two, three to ten and eleven up each take their own form
const FORMS: Record<Noun, [string, string, string, string]> = {
  match: ['مباراة', 'مباراتان', 'مباريات', 'مباراة'],
  hour: ['ساعة', 'ساعتان', 'ساعات', 'ساعة'],
  moment: ['لحظة', 'لحظتان', 'لحظات', 'لحظة'],
  replay: ['لقطة', 'لقطتان', 'لقطات', 'لقطة'],
  time: ['مرة', 'مرتان', 'مرات', 'مرة'],
}
export const unit = (n: number, noun: Noun) => FORMS[noun][n === 1 ? 0 : n === 2 ? 1 : n <= 10 ? 2 : 3]
// In running text one and two drop their digit: لقطة واحدة, لقطتان
const count = (n: number, noun: Noun): ReactNode => (n === 1 ? `${FORMS[noun][0]} واحدة` : n === 2 ? FORMS[noun][1] : <><bdi>{n}</bdi> {unit(n, noun)}</>)

// The 4K and HDR marks are badges, drawn inside the same 20 box as the glyphs
type Mark = { badge: string } | { icon: IconName }
type Tile = { id: string; mark: Mark; name: ReactNode; n?: number; noun?: Noun; line: ReactNode }
export const TILES: Tile[] = [
  { id: '4k', mark: { badge: '4K' }, name: <>دقة <bdi>4K</bdi></>, n: 12, noun: 'hour', line: <>شاهدت <bdi>12</bdi> ساعة بدقة <bdi>4K</bdi>, كل لاعب في مكانه وكل تفصيلة واضحة.</> },
  { id: 'hdr', mark: { badge: 'HDR' }, name: <>ألوان <bdi>HDR</bdi></>, n: 9, noun: 'hour', line: <>شاهدت <bdi>9</bdi> ساعات بألوان <bdi>HDR</bdi>, بالعشب والأطقم كما هي في الملعب.</> },
  { id: 'events', mark: { icon: 'goal' }, name: 'أحداث المباراة', n: 14, noun: 'moment', line: <>انتقلت إلى <bdi>14</bdi> لحظة من أهم لحظات مبارياتك.</> },
  { id: 'rewind', mark: { icon: 'rewind-15' }, name: 'الرجوع في البث', n: 9, noun: 'replay', line: <>أعدت <bdi>9</bdi> لقطات وأنت تشاهد مباشرة.</> },
  { id: 'devices', mark: { icon: 'devices' }, name: 'جهازان معًا', n: 5, noun: 'match', line: <>شاهدت <bdi>5</bdi> مباريات على جهازين في الوقت نفسه.</> },
  { id: 'voice', mark: { icon: 'mic' }, name: 'اختيار التعليق', n: 6, noun: 'match', line: <>شاهدت <bdi>6</bdi> مباريات بالتعليق الذي اخترته.</> },
  { id: 'multi', mark: { icon: 'split' }, name: 'مباراتان في شاشة', n: 3, noun: 'time', line: <>تابعت مباراتين في شاشة واحدة <bdi>3</bdi> مرات.</> },
]

const MarkBox = ({ mark }: { mark: Mark }) => (
  <span className="tfg-mark" aria-hidden>
    {'badge' in mark ? <span className="tfg-badge">{mark.badge}</span> : <Icon name={mark.icon} size={20} />}
  </span>
)

// His trial: eight matches, and what each one used. Every tile's number adds
// up from here (4K 12 hours, HDR 9, 9 replays, 5 on two devices, 14 moments).
type ClubId = Parameters<typeof club>[0]
type Screen2 = 'tv' | 'phone' | 'both'
type Watched = { home: ClubId; away: ClubId; day: string; k4: number; hdr: number; replays: number; on: Screen2 }
const HISTORY: Watched[] = [
  { home: 'al-hilal', away: 'al-fateh', day: 'الخميس', k4: 2, hdr: 2, replays: 0, on: 'both' },
  { home: 'al-ahli', away: 'al-taawoun', day: 'الجمعة', k4: 0, hdr: 0, replays: 0, on: 'tv' },
  { home: 'al-ittihad', away: 'al-shabab', day: 'السبت', k4: 2, hdr: 2, replays: 3, on: 'both' },
  { home: 'al-nassr', away: 'al-ettifaq', day: 'الثلاثاء', k4: 2, hdr: 0, replays: 0, on: 'phone' },
  { home: 'al-qadsiah', away: 'al-khaleej', day: 'الخميس', k4: 0, hdr: 0, replays: 0, on: 'both' },
  { home: 'al-hilal', away: 'damac', day: 'الجمعة', k4: 2, hdr: 2, replays: 2, on: 'tv' },
  { home: 'al-ahli', away: 'al-riyadh', day: 'السبت', k4: 2, hdr: 2, replays: 4, on: 'both' },
  { home: 'al-ittihad', away: 'al-fayha', day: 'الأحد', k4: 2, hdr: 1, replays: 0, on: 'both' },
]
// The 14 moments he jumped to, by minute: goals, chances, cards
type Moment = { min: number; kind: 'goal' | 'chance' | 'card'; m: number }
const ALL_MOMENTS: Moment[] = [
  { min: 12, kind: 'goal', m: 0 }, { min: 33, kind: 'chance', m: 2 }, { min: 38, kind: 'goal', m: 2 }, { min: 44, kind: 'card', m: 5 },
  { min: 57, kind: 'goal', m: 6 }, { min: 67, kind: 'goal', m: 6 }, { min: 77, kind: 'goal', m: 0 }, { min: 79, kind: 'chance', m: 7 },
  { min: 80, kind: 'goal', m: 2 }, { min: 82, kind: 'card', m: 6 }, { min: 84, kind: 'goal', m: 5 }, { min: 86, kind: 'chance', m: 3 },
  { min: 88, kind: 'goal', m: 7 }, { min: 90, kind: 'goal', m: 6 },
]
const KIND: Record<Moment['kind'], string> = { goal: 'هدف', chance: 'فرصة خطيرة', card: 'بطاقة' }
const vs = (m: Watched) => <>{club(m.home).nameAr} × {club(m.away).nameAr}</>

// This week, before the trial ends: each match with what makes it better
type Fixture = { teams: [ClubId, ClubId][]; when: string; mark: Mark; why: ReactNode; isNew?: boolean }
const NEXT: Fixture[] = [
  { teams: [['al-hilal', 'al-nassr']], when: 'الجمعة, 9:00 م', mark: { badge: '4K' }, why: <>بدقة <bdi>4K</bdi> وألوان <bdi>HDR</bdi></> },
  { teams: [['al-ittihad', 'al-shabab'], ['al-ahli', 'al-qadsiah']], when: 'السبت, 8:30 م', mark: { icon: 'split' }, why: 'تُلعبان معًا: شاهدهما في شاشة واحدة', isNew: true },
  { teams: [['al-ettifaq', 'al-khaleej']], when: 'الأحد, 7:00 م', mark: { icon: 'mic' }, why: 'اختر التعليق أو صوت الملعب' },
]

export default function ThmTrialFigma() {
  const [pid, setPid] = useState('trial-one')
  const profile = PROFILES.find((x) => x.id === pid)!
  return (
    <Stage width={940} height={1010} compact={{ below: 940, width: 420, height: 1080 }} interactive specimen className="ttb ttf ttl tfg">
      {(_s, _rect, stage) => (
        <div className="ttb-stage" data-layout={stage}>
          <div className="ttb-pick tfg-pick" role="radiogroup" aria-label="المستخدم">
            {PROFILES.map((w, i) => (
              <div key={w.id} className="ttb-opt" data-on={pid === w.id || undefined} {...tap(() => setPid(w.id))} role="radio" aria-checked={pid === w.id}>
                <span className="ttb-opt__n"><bdi>{i + 1}</bdi></span>
                <span className="ttb-opt__text">
                  <span className="ttb-opt__name">{w.name}</span>
                  <span className="ttb-opt__line">{w.line}</span>
                </span>
              </div>
            ))}
          </div>
          <Phone width={420} dark className="ttb-phone">
            <Flow key={pid} profile={profile} />
          </Phone>
        </div>
      )}
    </Stage>
  )
}

// Spec §4.2: a 30-day tile shows only when its number flatters the plan
const FLATTERS = (t: Tile) => (t.n ?? 0) >= 5

export function Page({ profile, onBack, onManage }: { profile: Profile; onBack?: () => void; onManage?: () => void }) {
  const steps = useSteps()
  const [tile, setTile] = useState<string | null>(null)
  const [feature, setFeature] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const say = (words: string) => {
    setToast(words)
    steps([[1800, () => setToast(null)]])
  }
  const p = profile
  const ended = p.status === 'ended-trial' || p.status === 'ended-sub'
  const f = factsOf(p)
  const basic = p.plan === 'basic'
  const tiles = p.totals && p.status === 'active' ? TILES.filter((t) => t.n !== undefined && TOTALS_USED.includes(t.id) && FLATTERS(t)) : []
  const pickedTile = TILES.find((t) => t.id === tile)
  const pickedFeature = FEATURES.find((x) => x.id === feature)
  // Which blocks this situation shows (spec §3)
  const showLine = p.status === 'trial' || p.status === 'canceled' || p.status === 'grace'
  const showList = p.status === 'trial' || p.status === 'active'

  return (
    <div className="ttb-app">
      <div className="ttb-scroll">
        {/* The toolbar: the title centred, the glass back button at the start */}
        <div className="tfg-bar">
          <span className="tfg-back" {...tap(() => (onBack ? onBack() : say('رجعت إلى حسابي')))} aria-label="رجوع"><Icon name="chevron-left" size={24} /></span>
          <span className="tfg-bar__title">الاشتراك</span>
        </div>

        {p.status === 'ended-trial' ? <EndedTrial p={p} say={say} />
          : p.status === 'ended-sub' ? <EndedSub p={p} say={say} />
          : (
        <div className="tfg-content tfg-content--v5">
          {/* The plan card: the same shape for everyone; its line and button follow the status */}
          <div className="tfg-plan" data-alert={f.alert || undefined}>
            <div className="tfg-plan__card">
              <div className="tfg-plan__text">
                <span className="tfg-plan__title">
                  <Icon name={basic ? 'subscription-basic' : 'subscription-premium'} size={22} className={basic ? 'tfg-seal tfg-seal--basic' : 'tfg-seal'} />
                  {basic ? 'الباقة الأساسيــة' : 'الباقة المميــزة'}
                </span>
                <span className="tfg-body">{basic
                  ? 'مشاهدة بجودة عالية (FHD) بدقة 1080p ومزايا رئيسية.'
                  : <>استمتع بأعلى جودة مشاهدة <bdi>4K</bdi> بتقنية <bdi>HDR</bdi>, ومحتوى مميز وحصري, ومزايا أكثر ضمن باقتك.</>}</span>
              </div>
              <span className="tfg-btn" data-primary={f.primary || undefined} {...tap(() => (f.button === 'إدارة الاشتراك' && onManage ? onManage() : say(`${f.button}: هنا يبدأ مساره`)))}>{f.button}</span>
            </div>
            <div className="tfg-plan__foot">
              {f.alert && <Icon name="alert-circle" size={18} className="tfg-plan__alert" />}
              <span className="tfg-body">{f.line}</span>
            </div>
          </div>

          {/* What he got: one line under the plan card, as if it continued it */}
          {/* A monthly subscriber: one line, the yearly saving */}
          {p.status === 'active' && p.cycle === 'monthly' && (
            <div className="tfg-yearly" {...tap(() => say('هنا يبدأ التحويل للسنوي'))}>
              <span className="tfg-yearly__text"><b>وفّر <bdi>17%</bdi> بالاشتراك السنوي</b><span><bdi>700</bdi>﷼ سنويًا, أي <bdi>58</bdi>﷼ في الشهر بدلًا من <bdi>70</bdi>﷼.</span></span>
              <Icon name="chevron-right" size={18} className="tfg-yearly__go" />
            </div>
          )}

          {/* What he got: one line under the plan card (trial, cancelled, grace) */}
          {showLine && hasHistory(p) && <GotLine p={p} />}

          {/* The plan's value on his screen, in the premium trial: the TV for TV watchers, two screens for the rest */}
          {p.status === 'trial' && p.plan === 'premium' && (p.main === 'tv' ? <TvBlock p={p} /> : <HouseholdBlock p={p} />)}

          {/* A long-time subscriber: the month's numbers */}
          {tiles.length > 0 && (
            <section className="tfg-section">
              <header className="tfg-head">
                <h2 className="tfg-head__title">ما استمتعت به</h2>
                <span className="tfg-body">خلال آخر <bdi>30</bdi> يومًا.</span>
              </header>
              <div className="tfg-tiles" data-odd={tiles.length % 2 === 1 || undefined}>
                <div className="tfg-tile tfg-lead">
                  <bdi className="tfg-n tfg-n--lead">14</bdi>
                  <span className="tfg-lead__text">مباراة شاهدتها خلال آخر <bdi>30</bdi> يومًا,<br />في <bdi>28</bdi> ساعة بلا إعلانات.</span>
                </div>
                {tiles.map((t) => (
                  <div key={t.id} className="tfg-tile" {...tap(() => setTile(t.id))}>
                    <span className="tfg-tile__head"><MarkBox mark={t.mark} /><span className="tfg-tile__name">{t.name}</span></span>
                    <span className="tfg-tile__num"><bdi className="tfg-n">{t.n}</bdi><span className="tfg-unit">{unit(t.n!, t.noun!)}</span></span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* What the plan includes: a short list, no live demos */}
          {showList && <ShortList p={p} onOpen={setFeature} />}

          {/* Grace: a reason to fix it now. He didn't choose to leave, so loss is fair here. */}
          {p.status === 'grace' && <ShortList p={p} onOpen={setFeature} stops />}
        </div>
        )}
      </div>

      {/* A feature's demo, for whoever taps its line */}
      <Sheet open={!!pickedFeature} onClose={() => setFeature(null)} label="عرض الميزة">
        <SheetTop title={<span>{pickedFeature?.name}</span>} onGrabber={() => setFeature(null)} onClose={() => setFeature(null)} flatClose />
        {pickedFeature && (
          <div className="ttl-demo" key={pickedFeature.id}>
            <Demo id={pickedFeature.id} />
            <span className="ttl-demo__head">{COPY[pickedFeature.id].head}</span>
            <span className="ttl-demo__body">{COPY[pickedFeature.id].body}</span>
          </div>
        )}
        <SheetActions primary="تمام" onPrimary={() => setFeature(null)} fill />
      </Sheet>

      {/* A 30-day tile's sheet: the detail for that feature */}
      <Sheet open={!!pickedTile} onClose={() => setTile(null)} label="ما فعلته">
        <SheetTop title={<span>{pickedTile?.name}</span>} onGrabber={() => setTile(null)} onClose={() => setTile(null)} flatClose />
        {pickedTile && <div className="tfg-proof" key={pickedTile.id}><Proof id={pickedTile.id} /></div>}
        <SheetActions primary="تمام" onPrimary={() => setTile(null)} fill />
      </Sheet>

      <Toast show={!!toast} className="ttb-toast">{toast ?? ''}</Toast>
    </div>
  )
}

// ———————————————————————————— v5 parts ————————————————————————————

/** What he got, in one sentence (spec v6 §4.1): up to two things, ordered by
 *  what the trial data links to subscribing, not by what was used most:
 *  the TV and its quality, two screens at once, the commentary, a rewind. */
function gotSentence(p: Profile): ReactNode {
  if (p.totals) {
    if (p.status === 'canceled') return <>مع الباقة المميزة شاهدت <bdi>14</bdi> مباراة هذا الشهر.</>
    return <>شاهدت <bdi>14</bdi> مباراة هذا الشهر, أغلبها على التلفاز.</>
  }
  const gs = p.games
  const parts: ReactNode[] = []
  // 1. The TV, with the quality that actually reached it (only when measured)
  const tv = gs.find((g) => g.screen === 'tv')
  if (tv) parts.push(tv.quality ? <>على التلفاز بدقة <bdi>{tv.quality === '4k' ? '4K' : '1080p'}</bdi></> : 'على التلفاز')
  // 2. Two screens at once
  if (gs.some((g) => g.used.includes('devices'))) parts.push('على شاشتين في الوقت نفسه')
  // 3. The commentary he chose
  const voiced = gs.find((g) => g.voice)
  if (parts.length < 2 && voiced) parts.push(voiced.voice === 'صوت الملعب' ? 'بصوت الملعب' : `بتعليق ${voiced.voice}`)
  // 4. A goal he went back to, twice or more
  const replay = gs.find((g) => g.moment?.kind === 'rewind' && (g.moment.n ?? 0) >= 2)
  if (parts.length < 2 && replay) parts.push(<>رجعت لهدف {club(replay.home).nameAr} {replay.moment!.n === 2 ? 'مرتين' : <><bdi>{replay.moment!.n}</bdi> مرات</>}</>)
  const two = parts.slice(0, 2)
  const how = two.length === 0 ? 'دون إعلانات' : two.length === 1 ? two[0] : <>{two[0]}, و{two[1]}</>
  const what = gs.length === 1 ? <>{club(gs[0].home).nameAr} × {club(gs[0].away).nameAr}</> : gs.length === 2 ? 'مباراتين' : <><bdi>{gs.length}</bdi> مباريات</>
  return <>شاهدت <b>{what}</b> {how}.</>
}

/** The line itself: the clubs' crests, stacked, then the sentence */
function GotLine({ p }: { p: Profile }) {
  const clubs = p.games.flatMap((g) => [g.home, g.away]).filter((c, i, a) => a.indexOf(c) === i).slice(0, 4)
  return (
    <div className="tfg-got">
      {clubs.length > 0
        ? <span className="tfg-got__crests">{clubs.map((c) => <img key={c} src={club(c).src} alt="" />)}</span>
        : <Icon name="subscription-premium" size={22} className="tfg-seal" />}
      <span className="tfg-got__text">{gotSentence(p)}</span>
    </div>
  )
}

// One short line per feature: the list never needs the landing page's paragraphs
const SHORT: Record<string, ReactNode> = {
  '4k': <>أعلى جودة, حتى <bdi>2160p</bdi></>,
  hdr: 'ألوان أعمق وإضاءة أوضح',
  voice: 'معلّقك, أو صوت الملعب وحده',
  events: 'انتقل لأهم لحظات المباراة',
  rewind: 'أعد أي لقطة وأنت تشاهد مباشرة',
  devices: 'شاهد على جهازين في الوقت نفسه',
  multi: 'مباراتان في شاشة واحدة',
}
// On the TV the plan's difference is plain: 4K instead of 480p (spec v6 §5)
const TV_QUALITY = <>على التلفاز: حتى <bdi>4K</bdi> مع الباقة, بدلًا من <bdi>480p</bdi></>
// Order by where he watches: the TV leads with quality, the phone with two devices
const ORDER: Record<'tv' | 'phone', string[]> = { tv: ['4k', 'hdr', 'devices'], phone: ['devices', '4k', 'hdr'] }

/** «ما تشمله باقتك» as a short list (spec v6 §5), or, in the grace period, what stops.
 *  No "tried" labels: what he tried doesn't predict whether he subscribes. */
function ShortList({ p, onOpen, stops }: { p: Profile; onOpen: (id: string) => void; stops?: boolean }) {
  const lead = p.main && hasHistory(p) ? ORDER[p.main] : []
  const rank = (id: string) => (lead.includes(id) ? lead.indexOf(id) : lead.length)
  const items = FEATURES
    .filter((x) => !(p.plan === 'basic' && PREMIUM_ONLY.includes(x.id)))
    .filter((x) => !stops || PREMIUM_ONLY.includes(x.id) || ['voice', 'multi'].includes(x.id))
    .map((x, k) => ({ x, k, device: NEEDS_SCREEN.includes(x.id) && !p.screens }))
    .sort((a, b) => rank(a.x.id) - rank(b.x.id) || a.k - b.k)
  return (
    <section className="tfg-section">
      <header className="tfg-head">
        <h2 className="tfg-head__title">{stops ? 'ما يتوقف إن لم يُحدَّث الدفع' : 'ما تشمله باقتك'}</h2>
        {stops && <span className="tfg-body">بعد <bdi>4</bdi> يونيو, تعود مشاهدتك إلى الجودة العادية دون هذه المزايا.</span>}
      </header>
      {/* Each row led by its illustration (thm-feature-list «قائمة بمقاطع صغيرة», the web library's illustration style) */}
      <div className="tfg-thumbs" data-stops={stops || undefined}>
        {items.map(({ x, device }) => (
          <div key={x.id} className="tfg-thumb" data-device={device || undefined} {...tap(() => onOpen(x.id))}>
            <span className="tfg-thumb__art"><Illo id={x.id} /></span>
            <span className="tfg-thumb__text">
              <span className="tfg-thumb__name">{x.name}</span>
              <span className="tfg-thumb__line">{x.id === '4k' && p.main === 'tv' && hasHistory(p) ? TV_QUALITY : SHORT[x.id]}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}

/** Spec §7.1: the trial ended. A short subscribe page, personal in its first line. */
function EndedTrial({ p, say }: { p: Profile; say: (w: string) => void }) {
  const [plan, setPlan] = useState<Plan>('premium')
  const [yearly, setYearly] = useState(true)
  const price = (pl: Plan) => yearly ? (pl === 'premium' ? 700 : 350) : (pl === 'premium' ? 70 : 50)
  return (
    <div className="tfg-content tfg-content--v5">
      <header className="tfg-end__head">
        <span className="tfg-end__kicker">انتهت تجربتك المجانية في {D('21', 'أغسطس', '2026')}</span>
        <h1 className="tfg-end__title">أكمل مشاهدتك مع ثمانية</h1>
        {hasHistory(p) && <span className="tfg-end__got"><GotLine p={{ ...p, status: 'trial' }} /></span>}
      </header>
      <div className="tfg-cycle" role="radiogroup" aria-label="دورة الدفع">
        <span data-on={yearly || undefined} {...tap(() => setYearly(true))}>سنوي</span>
        <span data-on={!yearly || undefined} {...tap(() => setYearly(false))}>شهري</span>
      </div>
      <div className="tfg-plans" role="radiogroup" aria-label="الباقة">
        {(['premium', 'basic'] as Plan[]).map((pl) => (
          <div key={pl} className="tfg-plancard" data-on={plan === pl || undefined} {...tap(() => setPlan(pl))}>
            <span className="tfg-plancard__top">
              <Icon name={pl === 'premium' ? 'subscription-premium' : 'subscription-basic'} size={20} className={pl === 'premium' ? 'tfg-seal' : 'tfg-seal tfg-seal--basic'} />
              <span className="tfg-plancard__name">{PLAN_NAME[pl]}</span>
              {pl === p.plan && <span className="tfg-plancard__tried">جرّبتها</span>}
              <span className="tfg-plancard__radio" />
            </span>
            <span className="tfg-plancard__what">{pl === 'premium' ? <>دقة <bdi>4K</bdi> وألوان <bdi>HDR</bdi>, وجهازان معًا, وكل المزايا.</> : <>كل المباريات بدقة <bdi>1080p</bdi>, ومزايا رئيسية.</>}</span>
            {pl === 'premium' && p.main === 'tv' && <span className="tfg-plancard__tv"><Icon name="tv" size={16} />{TV_QUALITY}</span>}
            <span className="tfg-plancard__price"><bdi>{price(pl)}</bdi>﷼ {yearly ? 'سنويًا' : 'شهريًا'}<span className="tfg-plancard__alt">{yearly ? <>أو <bdi>{pl === 'premium' ? 70 : 50}</bdi>﷼ شهريًا</> : <>أو <bdi>{pl === 'premium' ? 700 : 350}</bdi>﷼ سنويًا</>}</span></span>
          </div>
        ))}
      </div>
      <span className="tfg-subscribe" {...tap(() => say('هنا تبدأ صفحة الدفع'))}>اشترك في {PLAN_NAME[plan]}</span>
      <span className="tfg-textbtn" {...tap(() => say('هنا تبدأ إعادة التجربة'))}>فعّل تجربتك من جديد</span>
    </div>
  )
}

/** Spec §7.2: a paid subscription ended. The relationship first, then the way back. */
function EndedSub({ p, say }: { p: Profile; say: (w: string) => void }) {
  return (
    <div className="tfg-content tfg-content--v5">
      <header className="tfg-end__head">
        <span className="tfg-end__kicker">انتهى اشتراكك في {D('31', 'مايو', '2026')}</span>
        <h1 className="tfg-end__title">اشتقنا لك</h1>
      </header>
      <div className="tfg-bond">
        <span className="tfg-bond__since"><Icon name="subscription-premium" size={18} className="tfg-seal" />كنت معنا منذ سبتمبر <bdi>2025</bdi></span>
        <span className="tfg-bond__n"><bdi className="tfg-n tfg-n--lead">63</bdi><span>مباراة شاهدتها مع الباقة المميزة, منها <bdi>40</bdi> بدقة <bdi>4K</bdi>.</span></span>
      </div>
      <section className="tfg-section">
        <header className="tfg-head"><h2 className="tfg-head__title">الجديد منذ غادرت</h2></header>
        <div className="tfg-list">
          <div className="tfg-list__row"><MarkBox mark={{ icon: 'goal' }} /><span className="tfg-list__text"><span className="tfg-list__name">موسم دوري روشن الجديد بدأ</span><span className="tfg-list__line">كل مبارياته مباشرة على ثمانية.</span></span></div>
          <div className="tfg-list__row"><MarkBox mark={{ icon: 'split' }} /><span className="tfg-list__text"><span className="tfg-list__name">مباراتان في شاشة</span><span className="tfg-list__line">ميزة جديدة في الباقة المميزة.</span></span></div>
        </div>
      </section>
      <div className="tfg-back-plan">
        <span className="tfg-subscribe" {...tap(() => say('هنا تبدأ صفحة الدفع'))}>أعد الاشتراك في {PLAN_NAME[p.plan]}</span>
        <span className="tfg-back-plan__line">{PRICE[p.plan]}, كما كان اشتراكك. <span className="tfg-textlink" {...tap(() => say('هنا يبدأ تغيير الباقة'))}>تغيير الباقة</span></span>
      </div>
    </div>
  )
}

const STATUS_LABEL: Record<Status, ReactNode> = {
  next: <><Icon name="subscription-premium" size={14} />في باقتك القادمة</>,
  new: 'لم تجرّبها بعد',
  used: <><Icon name="check" size={14} />جرّبتها</>,
  device: 'على الشاشات المتوافقة',
  locked: <><Icon name="subscription-premium" size={14} />في الباقة المميزة</>,
}

/** Spec §5: the plan block's header, by situation */
function railHead(p: Profile, labelled: boolean, anyNew: boolean): { title: string; sub: ReactNode } {
  if (p.status === 'canceled') return { title: 'ما يبقى معك', sub: <>كل مزايا باقتك, حتى {D('31', 'مايو', '2027')}.</> }
  if (p.status === 'ended-trial' || p.status === 'ended-sub') return { title: 'ما يعود معك', sub: 'إن فعّلت تجربتك من جديد.' }
  if (p.status === 'paused') return { title: 'كل ما تشمله باقتك', sub: 'ما ينتظرك حين تستأنف التجديد.' }
  if (p.next) return { title: 'ما يأتي مع باقتك القادمة', sub: <>من {D('14', 'أغسطس', '2026')}, مع الباقة المميزة, ثم بقية مزاياك.</> }
  if (p.plan === 'basic' && !labelled) return { title: 'ما تشمله باقتك', sub: <>كل المباريات بدقة <bdi>1080p</bdi>, ومزايا المميزة متى أردت الترقية.</> }
  if (!labelled) return { title: 'ما تشمله باقتك', sub: 'كل ما ستشاهد به مبارياتك خلال تجربتك.' }
  return anyNew
    ? { title: 'مزايا لم تجرّبها بعد', sub: 'وكل ما تشمله باقتك, في مكان واحد.' }
    : { title: 'كل ما تشمله باقتك', sub: 'جرّبتها كلها. هذه تذكرة بما معك.' }
}

// ———————————————————————————— Match cards ————————————————————————————

const Pair2 = ({ g, plain }: { g: Game; plain?: boolean }) => (
  <span className={plain ? 'tfg-pair2 tfg-pair2--plain' : 'tfg-pair2'}>
    <img src={club(g.home).src} alt="" /><span>{club(g.home).nameAr}</span><span className="tfg-fix__vs">×</span><span>{club(g.away).nameAr}</span><img src={club(g.away).src} alt="" />
  </span>
)

// How he watched a match: a label for each thing that happened, never for what didn't
type Label = { id: string; mark: Mark; text: ReactNode; meant: ReactNode }
function labelsOf(g: Game): Label[] {
  const out: Label[] = []
  if (g.used.includes('4k')) out.push({ id: '4k', mark: { badge: '4K' }, text: <>بدقة <bdi>4K</bdi></>, meant: 'كل لاعب في مكانه, وكل تفصيلة واضحة.' })
  if (g.used.includes('hdr')) out.push({ id: 'hdr', mark: { badge: 'HDR' }, text: <>بألوان <bdi>HDR</bdi></>, meant: 'العشب والأطقم بألوانها كما في الملعب.' })
  if (g.used.includes('devices')) out.push({ id: 'devices', mark: { icon: 'devices' }, text: 'على جهازين', meant: 'على جهازين في الوقت نفسه, بالاشتراك نفسه.' })
  if (g.voice) out.push({ id: 'voice', mark: { icon: 'mic' }, text: g.voice === 'صوت الملعب' ? 'بصوت الملعب' : `بتعليق ${g.voice}`, meant: 'اخترت ما تسمعه مع المباراة.' })
  if (g.used.includes('multi')) out.push({ id: 'multi', mark: { icon: 'split' }, text: 'مع مباراة أخرى في الشاشة', meant: 'مباراتان معًا, دون أن تتنقّل بينهما.' })
  return out
}
// The moment: a count only when it is two or more
const momentText = (m: Moment2): ReactNode => {
  const times = !m.n || m.n < 2 ? null : m.n === 2 ? ' مرتين' : <> <bdi>{m.n}</bdi> مرات</>
  return m.kind === 'rewind'
    ? <>رجعت لهدف الدقيقة <bdi>{m.min}'</bdi>{times}</>
    : <>انتقلت لهدف الدقيقة <bdi>{m.min}'</bdi></>
}

/** One match in detail: the moment playing, then each way he watched it */
function GameDetail({ g }: { g: Game }) {
  const m = g.moment
  return (
    <div className="tfg-gdetail">
      <div className="tfg-gdetail__media">
        <Clip file={m ? 'match-events.mp4' : 'quality-good.mp4'} />
        {m ? (
          <span className="tfg-gdetail__tag"><Icon name={m.kind === 'rewind' ? 'rewind-15' : 'goal'} size={14} />الدقيقة <bdi>{m.min}'</bdi>{m.n && m.n >= 2 ? <> · <bdi>×{m.n}</bdi></> : null}</span>
        ) : g.used.includes('4k') ? <span className="tfg-gdetail__tag"><bdi>4K</bdi></span> : null}
      </div>
      <div className="tfg-gdetail__rows">
        {m && (
          <div className="tfg-gdetail__row">
            <MarkBox mark={{ icon: m.kind === 'rewind' ? 'rewind-15' : 'goal' }} />
            <span><b>{momentText(m)}</b><span>{m.kind === 'rewind' ? 'أعدت اللقطة وأنت تشاهد مباشرة, ثم عدت للحظة الحالية.' : 'من شريط المشغّل, دون أن تفوّت شيئًا.'}</span></span>
          </div>
        )}
        {labelsOf(g).map((l) => (
          <div key={l.id} className="tfg-gdetail__row">
            <MarkBox mark={l.mark} />
            <span><b>{l.text}</b><span>{l.meant}</span></span>
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * The features carousel on the page (spec §3.3): one slide per feature, a
 * live demo, the name, the landing page's headline and line, and a status
 * label. Untried first for anyone with usage; landing order, unlabelled, for
 * none. Only the slide in view plays; its neighbours hold a still frame.
 */
function FeatureRail({ profile }: { profile: Profile }) {
  // No history: no "used/untried" labels, landing order. A plan label (not in
  // your plan, in your coming plan) always shows, and those slides go last or first.
  const labelled = hasHistory(profile)
  const planOnly = (st: Status) => st === 'locked' || st === 'next'
  const slides = FEATURES.map((f, k) => {
    const st = statusOf(f.id, profile)
    return { f, k, st: labelled || planOnly(st) ? st : ('new' as Status), show: labelled || planOnly(st) }
  }).sort((a, b) => (labelled || planOnly(a.st) || planOnly(b.st) ? STATUS_RANK[a.st] - STATUS_RANK[b.st] : 0) || a.k - b.k)
  const head = railHead(profile, labelled, slides.some((x) => x.st === 'new' && x.show))
  const track = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  const onScroll = () => {
    const el = track.current
    if (!el) return
    const step = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? 1
    setAt(Math.min(slides.length - 1, Math.round(Math.abs(el.scrollLeft) / (step + 12))))
  }
  const go = (i: number) => {
    const el = track.current
    const slide = el?.children[i] as HTMLElement | undefined
    if (!el || !slide) return
    const a = slide.getBoundingClientRect(), b = el.getBoundingClientRect()
    el.scrollBy({ left: a.right - (b.right - 16), behavior: still() ? 'auto' : 'smooth' })
  }
  // Only the slide in view plays; the rest hold their frame. Reduced motion: all still.
  useEffect(() => {
    const el = track.current
    if (!el) return
    Array.from(el.children).forEach((c, i) => c.querySelectorAll('video').forEach((v) => {
      if (i === at && !still()) v.play().catch(() => {})
      else v.pause()
    }))
  })
  return (
    <section className="tfg-section">
      <header className="tfg-head">
        <h2 className="tfg-head__title">{head.title}</h2>
        <span className="tfg-body">{head.sub}</span>
      </header>
      <div className="tfg-car tfg-car--page" ref={track} onScroll={onScroll}>
        {slides.map(({ f, st, show }, i) => (
          <div key={f.id} className="tfg-slide ttl-demo" data-st={show ? st : undefined} aria-label={`${typeof f.name === 'string' ? f.name : f.id}, ${i + 1} من ${slides.length}`}>
            {Math.abs(i - at) <= 1 ? <Demo id={f.id} /> : <div className="ttl-demo__media" />}
            <span className="tfg-slide__row">
              <span className="ttl-demo__kicker"><MarkBox mark={f.mark} /><span>{f.name}</span></span>
              {show && (st === 'next' || st === 'locked') && <span className="tfg-status" data-st={st}>{STATUS_LABEL[st]}</span>}
            </span>
            <span className="ttl-demo__head">{COPY[f.id].head}</span>
            <span className="ttl-demo__body">{COPY[f.id].body}</span>
          </div>
        ))}
      </div>
      <div className="tfg-dots" role="tablist" aria-label="المزايا">
        {slides.map(({ f }, i) => (
          <span key={f.id} className="tfg-dot" data-on={i === at || undefined} {...tap(() => go(i))} role="tab" aria-selected={i === at} aria-label={`${i + 1} من ${slides.length}`} />
        ))}
      </div>
    </section>
  )
}

const still = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
// The motion tokens, as figma.css defines them: --tfg-ease-out for anything
// entering, --tfg-ease-drawer for screens. NumberFlow takes the same curve.
const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)'

/** The sheet's lead: his number, rolling up from 0 with NumberFlow (each
 *  digit spins into place; it respects reduced motion), and what it counts */
export function Big({ n, lt, children }: { n: number; lt?: boolean; children: ReactNode }) {
  const [v, setV] = useState(0)
  useEffect(() => {
    // Starts as the sheet settles, so the roll is the one motion in view
    const id = setTimeout(() => setV(n), 320)
    return () => clearTimeout(id)
  }, [n])
  return (
    <span className="tfg-big">
      {/* Under an hour the sign leads, on the number's right, mirrored (dur.tsx) */}
      <span className="tfg-n tfg-n--lead tfg-flow" dir="rtl">
        {lt && <span className="tps-lt">&lt;</span>}
        <bdi dir="ltr"><NumberFlow value={v} willChange spinTiming={{ duration: 900, easing: EASE_OUT }} transformTiming={{ duration: 600, easing: EASE_OUT }} /></bdi>
      </span>
      <span>{children}</span>
    </span>
  )
}

/** The closing line: it changes with what he taps, so it fades between states */
const Note = ({ id, children }: { id: string | number; children: ReactNode }) => (
  <span className="tfg-note" key={id}>{children}</span>
)

/**
 * His detail for one benefit: each drawn the way the benefit works.
 *   4k       a lens: outside it the match as it would be without 4K, inside it as he saw it
 *   hdr      one frame split by a line he drags: without HDR, and as he saw it
 *   events   the 90 minutes played back once, his moments landing as the playhead passes
 *   rewind   the goal he went back to most, and one line for the rest
 *   devices  his two screens as lanes, joined where both ran the same match
 */
// value: his own number, so the sheet says what the tile said. Minutes for
// 4K and HDR, times for the rest. Without it, this page's sample history.
export function Proof({ id, value }: { id: string; value?: number }) {
  if (id === '4k') return <Sharp value={value} />
  if (id === 'hdr') return <Colours value={value} />
  if (id === 'events') return <Minutes value={value} />
  if (id === 'rewind') return <Back value={value} />
  if (id === 'devices') return <Lanes value={value} />
  return null
}

// Halves of 45 minutes: شوط واحد, شوطان, 3 أشواط, 16 شوطًا
const halves = (min: number): ReactNode => {
  const h = Math.floor(min / 45)
  return h === 1 ? 'شوطًا كاملًا' : h === 2 ? 'شوطين كاملين' : <><bdi>{h}</bdi> {h <= 10 ? 'أشواط كاملة' : 'شوطًا كاملًا'}</>
}

function Sharp({ value }: { value?: number }) {
  const stage = useRef<HTMLDivElement>(null)
  const glass = useRef<HTMLSpanElement>(null)
  const zoom = useRef<HTMLSpanElement>(null)
  const dim = useRef<HTMLSpanElement>(null)
  const goal = useRef({ x: 0.62, y: 0.45 })
  const pos = useRef({ x: 0.62, y: 0.45 })
  const raf = useRef(0)
  const held = useRef(false)
  const [taken, setTaken] = useState(false)
  const Z = 2.4, L = 112

  // Writes the lens straight to the DOM: transforms only, no React render a frame
  const paint = () => {
    const el = stage.current
    if (!el) return
    const w = el.offsetWidth, h = el.offsetHeight
    const cx = pos.current.x * w, cy = pos.current.y * h
    if (glass.current) glass.current.style.transform = `translate(${cx - L / 2}px, ${cy - L / 2}px)`
    if (zoom.current) {
      zoom.current.style.width = `${w * Z}px`
      zoom.current.style.height = `${h * Z}px`
      zoom.current.style.transform = `translate(${-(cx * Z - L / 2)}px, ${-(cy * Z - L / 2)}px)`
    }
    // The dark ring is painted once, three times the stage, and only moved
    if (dim.current) dim.current.style.transform = `translate(${cx - w * 1.5}px, ${cy - h * 1.5}px)`
  }
  // The lens eases toward its goal: a slow wander until he takes it, his
  // finger after. Once it has settled under a still finger the loop sleeps.
  const run = () => {
    if (raf.current) return
    const t0 = performance.now()
    const tick = (t: number) => {
      if (!held.current) {
        const s = (t - t0) / 1000
        goal.current = { x: 0.5 + 0.28 * Math.sin(s * 0.55), y: 0.5 + 0.16 * Math.sin(s * 1.05) }
      }
      const q = pos.current, g = goal.current
      q.x += (g.x - q.x) * 0.22
      q.y += (g.y - q.y) * 0.22
      paint()
      if (held.current && Math.abs(g.x - q.x) + Math.abs(g.y - q.y) < 0.0008) {
        raf.current = 0
        return
      }
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }
  useLayoutEffect(() => {
    paint()
    // Reduced motion: the lens waits, still, for his finger
    if (!still()) run()
    return () => { cancelAnimationFrame(raf.current); raf.current = 0 }
  }, [])
  // Two copies of one clip drift apart; keep the lens on the same frame
  useEffect(() => {
    const id = setInterval(() => {
      const [a, b] = Array.from(stage.current?.querySelectorAll('video') ?? [])
      if (a && b && Math.abs(a.currentTime - b.currentTime) > 0.12) b.currentTime = a.currentTime
    }, 800)
    return () => clearInterval(id)
  }, [])
  const aim = (e: React.PointerEvent) => {
    const r = stage.current!.getBoundingClientRect()
    goal.current = { x: Math.min(0.92, Math.max(0.08, (e.clientX - r.left) / r.width)), y: Math.min(0.88, Math.max(0.12, (e.clientY - r.top) / r.height)) }
    if (still()) { pos.current = { ...goal.current }; paint() } else run()
  }
  return (
    <>
      {(() => {
        const min = value ?? 720, d = dur(min)
        return <Big n={d.n} lt={d.lt}>{d.word} بدقة <bdi>4K</bdi>{min >= 45 ? <>, أي {halves(min)} بأعلى دقة.</> : ', على شاشة تدعمها.'}</Big>
      })()}
      <div className="tfg-lens" ref={stage} data-held={taken || undefined}
        onPointerDown={(e) => { held.current = true; setTaken(true); e.currentTarget.setPointerCapture(e.pointerId); aim(e) }}
        onPointerMove={(e) => e.buttons && aim(e)}>
        {/* Outside the lens: the same match at a lower quality */}
        <Clip file="quality-pixelated.mp4" />
        <span className="tfg-lens__dim" ref={dim} />
        <span className="tfg-lens__glass" ref={glass}>
          <span className="tfg-lens__zoom" ref={zoom}><Clip file="quality-good.mp4" /></span>
          <span className="tfg-lens__rim" />
          <span className="tfg-lens__tag"><bdi>4K</bdi></span>
        </span>
        <span className="tfg-lens__hint">{taken ? <>خارج العدسة <bdi>720p</bdi></> : 'اسحب العدسة'}</span>
      </div>
      <Note id={taken ? 1 : 0}>{taken ? <>هذا الفرق الذي شاهدته <b><bdi>12</bdi> ساعة</b>: الرقم على القميص والعشب تحت القدم.</> : 'العدسة تُريك مبارياتك كما شاهدتها, وخارجها كما كانت ستبدو دون 4K.'}</Note>
    </>
  )
}

/**
 * HDR: one frame, split by a line he drags. Without HDR on one side, as he
 * saw it on the other. On open the line glides once from the edge to the
 * middle, showing the difference before he touches it.
 */
function Colours({ value }: { value?: number }) {
  const stage = useRef<HTMLDivElement>(null)
  const [x, setX] = useState(still() ? 50 : 88)
  const [drag, setDrag] = useState(false)
  useEffect(() => {
    if (still()) return
    const id = setTimeout(() => setX(50), 420)
    return () => clearTimeout(id)
  }, [])
  const aim = (e: React.PointerEvent) => {
    const r = stage.current!.getBoundingClientRect()
    setX(Math.min(94, Math.max(6, ((e.clientX - r.left) / r.width) * 100)))
  }
  const matches = HISTORY.filter((m) => m.hdr > 0).length
  return (
    <>
      {value === undefined
        ? <Big n={9}>ساعات بألوان <bdi>HDR</bdi>, في <bdi>{matches}</bdi> مباريات.</Big>
        : (() => { const d = dur(value); return <Big n={d.n} lt={d.lt}>{d.word} بألوان <bdi>HDR</bdi>{value >= 45 ? <>, أي {halves(value)} بألوان الملعب.</> : ', على شاشة تدعمها.'}</Big> })()}
      <div className="tfg-hdr" ref={stage} dir="ltr" data-drag={drag || undefined}
        onPointerDown={(e) => { setDrag(true); e.currentTarget.setPointerCapture(e.pointerId); aim(e) }}
        onPointerMove={(e) => e.buttons && aim(e)}
        onPointerUp={() => setDrag(false)}>
        <Clip file="quality-good.mp4" />
        {/* The flat side: the same frame, its colour and highlights pressed down */}
        <span className="tfg-hdr__flat" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }} />
        <span className="tfg-hdr__split" style={{ transform: `translateX(${x}%)` }}><i /></span>
        <span className="tfg-hdr__tag" data-side="flat">بدون <bdi>HDR</bdi></span>
        <span className="tfg-hdr__tag" data-side="hdr"><bdi>HDR</bdi></span>
      </div>
      <Note id="all">اسحب الخط: العشب أخضر كما في الملعب, والأطقم بألوانها, والإضاءة بلا بهتان.</Note>
    </>
  )
}

// The events playback: the playhead runs 0' to 90' in RUN ms after WAIT ms.
// CSS plays it (figma.css, .tfg-min); each mark's delay is its minute's moment.
const WAIT = 420, RUN = 1700
const at = (min: number) => WAIT + (min / 90) * RUN

function Minutes({ value }: { value?: number }) {
  const [on, setOn] = useState<number | null>(null)
  // His moments only: the first n, so the marks count what the tile counts
  const MOMENTS = ALL_MOMENTS.slice(0, value ?? ALL_MOMENTS.length)
  const late = MOMENTS.filter((x) => x.min >= 75).length * 2 > MOMENTS.length
  // Five-minute bins, a bin's moments stacked upward: where they pile up reads at a glance
  const BINS = 18
  const bin = (min: number) => Math.min(BINS - 1, Math.floor(min / 5))
  const lift = MOMENTS.map((x, i) => MOMENTS.slice(0, i).filter((y) => bin(y.min) === bin(x.min)).length)
  const pick = on === null ? null : MOMENTS[on]
  const x = (min: number) => `${((bin(min) + 0.5) / BINS) * 100}%`
  return (
    <>
      {value === undefined
        ? <Big n={14}>لحظة انتقلت إليها مباشرة, دون أن تفوّت شيئًا.</Big>
        : <Big n={MOMENTS.length}>{unit(MOMENTS.length, 'time')} انتقلت فيها إلى لحظة مهمة, دون أن تفوّت شيئًا.</Big>}
      <div className="tfg-min" dir="ltr" style={{ ['--wait' as string]: `${WAIT}ms`, ['--run' as string]: `${RUN}ms` }}>
        {late && <span className="tfg-min__late" style={{ animationDelay: `${at(75)}ms` }} aria-hidden><span>آخر ربع ساعة</span></span>}
        <span className="tfg-min__half" aria-hidden />
        {MOMENTS.map((m, i) => (
          <span key={i} className="tfg-min__mark" data-kind={m.kind} data-on={on === i || undefined} data-dim={(on !== null && on !== i) || undefined}
            style={{ left: x(m.min), bottom: 32 + lift[i] * 21, animationDelay: `${at(m.min)}ms` }} {...tap(() => setOn(on === i ? null : i))}>
            {m.kind === 'goal' ? <Icon name="goal" size={14} /> : <i />}
          </span>
        ))}
        {pick && (
          <span className="tfg-min__tip" key={on} style={{ left: x(pick.min), bottom: 32 + (lift[on!] + 1) * 21 + 4 }}>
            <bdi>{pick.min}'</bdi> {KIND[pick.kind]}
          </span>
        )}
        <span className="tfg-min__line"><span /></span>
        <span className="tfg-min__run" aria-hidden><i /></span>
        <span className="tfg-min__ticks"><bdi>0'</bdi><bdi>45'</bdi><bdi>90'</bdi></span>
      </div>
      <span className="tfg-legend"><span><Icon name="goal" size={14} />أهداف</span><span><i data-kind="chance" />فرص خطيرة</span><span><i data-kind="card" />بطاقات</span></span>
      <Note id={on ?? 'all'}>{pick ? <><b>الدقيقة <bdi>{pick.min}'</bdi>:</b> {KIND[pick.kind]} في {vs(HISTORY[pick.m])}.</> : late ? <>تحب النهايات: أغلب لحظاتك في <b>آخر ربع ساعة</b>. اضغط أي لحظة.</> : <>كل علامة لحظة انتقلت إليها. اضغط أي لحظة.</>}</Note>
    </>
  )
}

// Where his 9 replays were: each one a moment he already jumped to (MOMENTS),
// so the two sheets agree. Per match: 4, 3 and 2.
const REPLAYS: { m: number; min: number; n: number }[] = [
  { m: 6, min: 67, n: 4 },
  { m: 2, min: 38, n: 1 }, { m: 2, min: 80, n: 2 },
  { m: 5, min: 84, n: 2 },
]

/**
 * Rewind: one idea, not a chart. The goal he went back to most, playing, with
 * how many times; one line for the rest.
 */
function Back({ value }: { value?: number }) {
  // His replays, most first, cut to his number so the sheet adds up to the tile
  const all = [...REPLAYS].sort((a, b) => b.n - a.n)
  const mine: typeof REPLAYS = []
  let left = value ?? all.reduce((a, r) => a + r.n, 0)
  for (const r of all) { if (left <= 0) break; mine.push({ ...r, n: Math.min(r.n, left) }); left -= r.n }
  const n = mine.reduce((a, r) => a + r.n, 0)
  const top = mine[0]
  const rest = [...new Set(mine.slice(1).map((r) => r.m))].filter((x) => x !== top.m)
  const m = HISTORY[top.m]
  return (
    <>
      {value === undefined
        ? <Big n={n}>لقطات أعدتها وأنت تشاهد مباشرة.</Big>
        : <Big n={n}>{unit(n, 'time')} رجعت فيها لتعيد لقطة وأنت تشاهد مباشرة.</Big>}
      <div className="tfg-replay">
        <Clip file="match-events.mp4" />
        {top.n > 1 && <span className="tfg-replay__count"><Icon name="rewind-15" size={16} /><bdi>×{top.n}</bdi></span>}
        <span className="tfg-replay__text"><b>{mine.length > 1 || top.n > 1 ? 'أكثر لقطة أعدتها' : 'اللقطة التي أعدتها'}</b><span>هدف {club(m.home).nameAr} في الدقيقة <bdi>{top.min}'</bdi>, أمام {club(m.away).nameAr}.</span></span>
      </div>
      {rest.length > 0 && <Note id="all">والبقية أهداف أيضًا, في {rest.map((x, i) => <span key={x}>{i > 0 && ' و'}{vs(HISTORY[x])}</span>)}.</Note>}
    </>
  )
}

function Lanes({ value }: { value?: number }) {
  const [on, setOn] = useState<number | null>(null)
  const both = HISTORY.filter((m) => m.on === 'both').length
  const tv = HISTORY.filter((m) => m.on !== 'phone').length
  const phone = HISTORY.filter((m) => m.on !== 'tv').length
  const m = on === null ? null : HISTORY[on]
  return (
    <>
      {value === undefined
        ? <Big n={both}>مباريات كان فيها جهازاك يعملان في الوقت نفسه.</Big>
        : <Big n={value}>{unit(value, 'time')} عمل فيها جهازاك في الوقت نفسه.</Big>}
      <div className="tfg-lanes" data-picked={on !== null || undefined}>
        <span className="tfg-lanes__who">
          <span><Icon name="tv" size={20} /><span><bdi>Apple TV</bdi><small><bdi>{tv}</bdi> مباريات</small></span></span>
          <span><Icon name="mobile" size={20} /><span><bdi>iPhone 15</bdi><small><bdi>{phone}</bdi> مباريات</small></span></span>
        </span>
        <span className="tfg-lanes__grid">
          {HISTORY.map((x, i) => (
            <span key={i} className="tfg-lanes__col" data-both={x.on === 'both' || undefined} data-on={on === i || undefined} style={{ animationDelay: `${i * 60}ms` }} {...tap(() => setOn(on === i ? null : i))}>
              <i data-fill={x.on !== 'phone' || undefined}>{x.on !== 'phone' && <Icon name="tv" size={14} />}</i>
              <span className="tfg-lanes__link" style={{ animationDelay: `${400 + i * 60}ms` }} />
              <i data-fill={x.on !== 'tv' || undefined}>{x.on !== 'tv' && <Icon name="mobile" size={14} />}</i>
            </span>
          ))}
        </span>
      </div>
      <Note id={on ?? 'all'}>{m ? <><b>{m.day}:</b> {vs(m)}, {m.on === 'both' ? <>على <bdi>Apple TV</bdi> و<bdi>iPhone</bdi> معًا.</> : m.on === 'tv' ? <>على <bdi>Apple TV</bdi> فقط.</> : <>على <bdi>iPhone</bdi> فقط.</>}</> : <>الأعمدة البيضاء مباريات عمل فيها الجهازان معًا, بالاشتراك نفسه. اضغط أي عمود.</>}</Note>
    </>
  )
}

// Every feature the plan includes, in the landing page's order. Radio has no
// demo, so it stays out of the tour.
const FEATURES: { id: string; mark: Mark; name: ReactNode }[] = [
  { id: '4k', mark: { badge: '4K' }, name: <>دقة <bdi>4K</bdi></> },
  { id: 'hdr', mark: { badge: 'HDR' }, name: <>ألوان <bdi>HDR</bdi></> },
  { id: 'voice', mark: { icon: 'mic' }, name: 'اختيار التعليق' },
  { id: 'events', mark: { icon: 'goal' }, name: 'أحداث المباراة' },
  { id: 'rewind', mark: { icon: 'rewind-15' }, name: 'الرجوع في البث' },
  { id: 'devices', mark: { icon: 'devices' }, name: 'جهازان معًا' },
  { id: 'multi', mark: { icon: 'split' }, name: 'مباراتان في شاشة' },
]

/** A snapping carousel: the next slide peeks in, dots under it. Only the
 *  slide in view and its neighbours run their demo, so seven clips never
 *  play at once. */
function Features({ start }: { start: number }) {
  const track = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(start)
  // Bring slide i to the start edge by scrolling the track alone (not
  // scrollIntoView: that also scrolls the clipped app, which slid the closed
  // sheet up into view)
  const to = (i: number, smooth: boolean) => {
    const el = track.current
    const slide = el?.children[i] as HTMLElement | undefined
    if (!el || !slide) return
    const pad = 16
    const a = slide.getBoundingClientRect()
    const b = el.getBoundingClientRect()
    const rtl = getComputedStyle(el).direction === 'rtl'
    el.scrollBy({ left: rtl ? a.right - (b.right - pad) : a.left - (b.left + pad), behavior: smooth ? 'smooth' : 'auto' })
  }
  // Open on the tapped feature without a visible scroll
  useLayoutEffect(() => to(start, false), [start])
  const onScroll = () => {
    const el = track.current
    if (!el) return
    const step = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? 1
    setAt(Math.min(FEATURES.length - 1, Math.round(Math.abs(el.scrollLeft) / (step + 12))))
  }
  const go = (i: number) => to(i, true)
  return (
    <div className="tfg-features">
      <div className="tfg-car" ref={track} onScroll={onScroll}>
        {FEATURES.map((f, i) => (
          <div key={f.id} className="tfg-slide ttl-demo" aria-hidden={i !== at}>
            {Math.abs(i - at) <= 1 ? <Demo id={f.id} /> : <div className="ttl-demo__media" />}
            <span className="ttl-demo__kicker"><MarkBox mark={f.mark} /><span>{f.name}</span></span>
            <span className="ttl-demo__head">{COPY[f.id].head}</span>
            <span className="ttl-demo__body">{COPY[f.id].body}</span>
          </div>
        ))}
      </div>
      <div className="tfg-dots" role="tablist" aria-label="المزايا">
        {FEATURES.map((f, i) => (
          <span key={f.id} className="tfg-dot" data-on={i === at || undefined} {...tap(() => go(i))} role="tab" aria-selected={i === at} aria-label={`الميزة ${i + 1}`} />
        ))}
      </div>
    </div>
  )
}

// ———————————————————————————— The flow ————————————————————————————

type Screen = 'account' | 'sub' | 'manage'
/** «حسابي» → «الاشتراك» → «إدارة الاشتراك», each screen sliding in. */
function Flow({ profile }: { profile: Profile }) {
  // A usage switch lands on the page itself; the flow around it stays one tap away
  const [screen, setScreen] = useState<Screen>('sub')
  // Forward slides in from the left (this is right to left), back from the right
  const [dir, setDir] = useState<'in' | 'back'>('in')
  const go = (to: Screen, d: 'in' | 'back') => { setDir(d); setScreen(to) }
  return (
    <div className="tfg-screen" data-dir={dir} key={screen}>
      {screen === 'sub' ? <Page profile={profile} onBack={() => go('account', 'back')} onManage={() => go('manage', 'in')} />
        : screen === 'manage' ? <Manage profile={profile} onBack={() => go('sub', 'back')} />
        : <Account profile={profile} onSubscription={() => go('sub', 'in')} />}
    </div>
  )
}

function useSay() {
  const steps = useSteps()
  const [toast, setToast] = useState<string | null>(null)
  const say = (words: string) => {
    setToast(words)
    steps([[1800, () => setToast(null)]])
  }
  return [toast, say] as const
}

// The account rows as the file lists them (titles 14/18 medium, values and
// subtitles at 50%), with the notifications row's placeholder subtitle written
// and its icon a bell rather than the speaker it borrowed
const ROWS: { icon: IconName; title: string; value?: string; sub?: string }[] = [
  { icon: 'translate', title: 'اللغة', value: 'العربية' },
  { icon: 'bell', title: 'الإشعارات', sub: 'المباريات والأهداف وما تتابعه' },
  { icon: 'devices', title: 'الأجهزة المرتبطة' },
  { icon: 'volume-full', title: 'تفضيلات الصوت', value: 'المعلقين' },
  { icon: 'help', title: 'مركز المساعدة' },
  { icon: 'shield', title: 'سياسة الخصوصية' },
]

/** «حسابي»: the user, a line, the settings rows, the tab bar. */
function Account({ profile, onSubscription }: { profile: Profile; onSubscription: () => void }) {
  const [toast, say] = useSay()
  const f = factsOf(profile)
  return (
    <div className="ttb-app">
      <div className="ttb-scroll tfg-account">
        <div className="tfg-user" {...tap(() => say('فتحنا ملفك الشخصي'))}>
          <span className="tfg-avatar">
            <span className="tfg-avatar__disc">ع</span>
            <Icon name="subscription-basic" size={22} className="tfg-avatar__seal" />
          </span>
          <span className="tfg-user__text">
            <span className="tfg-user__name">عبدالرحمن</span>
            <bdi className="tfg-user__phone">0532328624</bdi>
          </span>
          <Icon name="chevron-right" size={24} className="tfg-user__go" />
        </div>
        <div className="tfg-rows">
          <div className="tfg-row" {...tap(onSubscription)}>
            <Icon name="subscription" size={24} />
            <span className="tfg-row__text">
              <span className="tfg-row__title">الاشتراك</span>
              <span className="tfg-row__sub">{f.account}</span>
            </span>
            <span className="tfg-row__value">{profile.plan === 'basic' ? 'الأساسية' : 'المميزة'}</span>
            <Icon name="chevron-right" size={20} />
          </div>
          {ROWS.map((r) => (
            <div key={r.title} className="tfg-row" {...tap(() => say(`فتحنا ${r.title}`))}>
              <Icon name={r.icon} size={24} />
              <span className="tfg-row__text">
                <span className="tfg-row__title">{r.title}</span>
                {r.sub && <span className="tfg-row__sub">{r.sub}</span>}
              </span>
              {r.value && <span className="tfg-row__value">{r.value}</span>}
              <Icon name="chevron-right" size={20} />
            </div>
          ))}
          <div className="tfg-row" {...tap(() => say('هذا نموذج, لن نسجّل خروجك'))}>
            <Icon name="power" size={24} />
            <span className="tfg-row__text"><span className="tfg-row__title">تسجيل الخروج</span></span>
          </div>
        </div>
      </div>
      <div className="tfg-tabbar">
        <TabBar current="account" onSelect={(id) => id !== 'account' && say('هذا النموذج لصفحة حسابي فقط')} onSearch={() => say('هذا النموذج لصفحة حسابي فقط')} />
      </div>
      <Toast show={!!toast} className="ttb-toast">{toast ?? ''}</Toast>
    </div>
  )
}

/** «إدارة الاشتراك»: the plan's facts as label and value rows, cancel at the
 *  foot. Cancelling has its own flow, outside this prototype. */
function Manage({ profile, onBack }: { profile: Profile; onBack: () => void }) {
  const [toast, say] = useSay()
  const f = factsOf(profile)
  const ending = profile.status === 'canceled' || profile.status === 'ended-trial' || profile.status === 'ended-sub'
  return (
    <div className="ttb-app">
      <div className="ttb-scroll">
        <div className="tfg-bar">
          <span className="tfg-back" {...tap(onBack)} aria-label="رجوع"><Icon name="chevron-left" size={24} /></span>
          <span className="tfg-bar__title">إدارة الاشتراك</span>
        </div>
        <div className="tfg-facts">
          <div className="tfg-fact"><span className="tfg-fact__label">الباقة</span><span className="tfg-fact__value">{PLAN_NAME[profile.next ?? profile.plan]}</span></div>
          <div className="tfg-fact"><span className="tfg-fact__label">حالة الاشتراك</span><span className="tfg-state" data-tone={f.tone}>{f.badge}</span></div>
          <div className="tfg-fact"><span className="tfg-fact__label">{f.dateLabel}</span><span className="tfg-fact__value">{f.date}</span></div>
          <div className="tfg-fact"><span className="tfg-fact__label">السعر</span><span className="tfg-fact__value">{PRICE[profile.next ?? profile.plan]}</span></div>
          <div className="tfg-fact">
            <span className="tfg-fact__label">طريقة الدفع</span>
            <span className="tfg-fact__value tfg-pay"><span className="tfg-pay__chip"><Icon name="apple" size={18} /></span><bdi>App Store</bdi></span>
          </div>
        </div>
      </div>
      <div className="tfg-foot">
        {ending || f.primary
          ? <span className="tfg-foot__btn tfg-foot__btn--white" {...tap(() => say(`${f.button}: هنا يبدأ مساره`))}>{f.button}</span>
          : <span className="tfg-foot__btn tfg-foot__btn--quiet" {...tap(() => say('هنا يبدأ مسار الإلغاء'))}>إلغاء الاشتراك</span>}
      </div>
      <Toast show={!!toast} className="ttb-toast">{toast ?? ''}</Toast>
    </div>
  )
}

// ———————————————————————— The plan's value on his screen (spec v7 §4.3) ————————————————————————

/** For TV watchers: what the plan does on his screen. one frame, split by a line he drags. 480p as a
 *  non-subscriber sees it on a TV, 4K as the plan shows it. */
function TvBlock({ p }: { p: Profile }) {
  const stage = useRef<HTMLDivElement>(null)
  const [x, setX] = useState(still() ? 50 : 86)
  const [drag, setDrag] = useState(false)
  useEffect(() => {
    if (still()) return
    const id = setTimeout(() => setX(50), 420)
    return () => clearTimeout(id)
  }, [])
  // Two copies of one clip drift apart; keep them on the same frame
  useEffect(() => {
    const id = setInterval(() => {
      const [a, b] = Array.from(stage.current?.querySelectorAll('video') ?? [])
      if (a && b && Math.abs(a.currentTime - b.currentTime) > 0.12) b.currentTime = a.currentTime
    }, 800)
    return () => clearInterval(id)
  }, [])
  const aim = (e: React.PointerEvent) => {
    const r = stage.current!.getBoundingClientRect()
    setX(Math.min(94, Math.max(6, ((e.clientX - r.left) / r.width) * 100)))
  }
  const onTv = p.main === 'tv'
  return (
    <section className="tfg-section">
      <header className="tfg-head">
        <h2 className="tfg-head__title">{onTv ? <>على تلفازك <bdi>Samsung</bdi></> : 'على التلفاز'}</h2>
        <span className="tfg-body">{onTv ? 'بعد التجربة, هذا الفرق على شاشتك.' : <>باقتك تعمل على التلفاز أيضًا: حتى <bdi>4K</bdi> بدلًا من <bdi>480p</bdi>.</>}</span>
      </header>
      <div className="tfg-tv" ref={stage} dir="ltr" data-drag={drag || undefined}
        onPointerDown={(e) => { setDrag(true); e.currentTarget.setPointerCapture(e.pointerId); aim(e) }}
        onPointerMove={(e) => e.buttons && aim(e)} onPointerUp={() => setDrag(false)}>
        <span className="tfg-tv__screen">
          <Clip file="quality-good.mp4" />
          <span className="tfg-tv__low" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}><Clip file="quality-pixelated.mp4" /></span>
          <span className="tfg-hdr__split" style={{ transform: `translateX(${x}%)` }}><i /></span>
          <span className="tfg-hdr__tag" data-side="flat">دون الباقة · <bdi>480p</bdi></span>
          <span className="tfg-hdr__tag" data-side="hdr">مع الباقة · <bdi>4K</bdi></span>
        </span>
        <span className="tfg-tv__stand" aria-hidden />
      </div>
    </section>
  )
}

/** For everyone else: the plan shared at home. one plan, the TV and a phone at the same time */
function HouseholdBlock({ p }: { p: Profile }) {
  const did = usedOf(p).has('devices')
  return (
    <div className="tfg-house">
      <span className="tfg-house__art" aria-hidden>
        <span className="tfg-house__tv"><Clip file="quality-good.mp4" /></span>
        <span className="tfg-house__phone"><Clip file="quality-good.mp4" /></span>
      </span>
      <span className="tfg-house__title">{did ? 'شاهدت على شاشتين في الوقت نفسه' : 'اشتراك واحد, شاشتان في الوقت نفسه'}</span>
      <span className="tfg-house__body">أنت على التلفاز, وأحد أفراد بيتك على الجوال, بالاشتراك نفسه ودون أن ينقطع أحدكما.</span>
    </div>
  )
}

