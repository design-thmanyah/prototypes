import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { DialRoot, useDialKitController } from 'dialkit'
import 'dialkit/styles.css'
import { Icon, NavItem, Phone, Stage, StatusBadge, Toast, UserInfo, tap, useSteps, type IconName } from '../../kit'
import { Sheet, SheetTop } from '../../kit/tds/mobile'
import { SectionTitle } from '../../kit/tds'
import { COPY } from '../thm-trial-tiles'
import { TILES, unit } from '../thm-trial-figma'
import { Line } from '../thm-trial-benefits'
import { DurNum, durText } from '../thm-plan-stats/dur'
import { Shot } from './shot'
import { GlassBadge } from './glass-badge'
import { V4Card, V4Plan, v4Pill, PRICE, type Act, type Billing, type CardLook, type Device, type Moment, type SubStatus, type V4In } from './v4'
import { EnjoyedRows, ResearchCard, TryTiles, type Enjoyed, type StripCell } from './research'
import { HEADLINE, SmallBanner } from './banner'
import { FigureCard, ListCard, MiniCard, OneCard, Photo, ProCard, PromoCard, TilesCard, ValueCard, type Feat, type Foot, type Hero } from './subcard'
import '../thm-trial-benefits/benefits.css'
import '../thm-trial-final/final.css'
import '../thm-trial-tiles/tiles.css'
import '../thm-trial-figma/figma.css'
import '../thm-feature-list/feature-list.css'
import '../thm-plan-stats/plan-stats.css'
import './plan-stats-v2.css'

// «الاشتراك · أرقامك», the iteration we are going with (Figma «تحفيز استخدام
// المزايا · أرقامك»), as one clickable flow that starts where most people are:
//
//   الإعدادات       a card under the name and avatar sells what his plan has and
//                   he hasn't tried (عبدالسلام: catch the settings traffic with a
//                   short teaser). Once he has tried everything it shows his numbers.
//   الاشتراك        the plan card, his numbers as a bento, the untried features as
//                   cards. Each card is a product shot of the app (Shot), not a drawing.
//   إدارة الاشتراك  the plan's details, change the plan, cancel (Figma state 5).
//
// A card opens the feature's sheet, which plays the moving demo on the landing
// page's own clips: the «gif» the comment asked for.
//
// The four states are the moments that change what the pages say; trial or
// subscribed and premium or basic are switches.

type Plan = 'premium' | 'basic'
type Period = 'trial' | 'joined'
type StateId = 'none' | 'watched' | 'some' | 'all'
type Screen = 'settings' | 'plan' | 'manage'
// The versions, side by side in one page. v1 is the round we deployed, kept
// as it was. v2 is after محمد / كريم (7 Dec 2026): one subscription card
// replaces the banner and the «إدارة الاشتراك» row, and still illustrations
// replace the moving shots.
// v2 comes in three directions, all close to talabat pro's account card:
// أ the card as it is, ب its small card (?v=2c).
type Version = 'v1' | 'v4' | 'v4b' | 'v4c' | 'v4d' | 'v3' | 'v2' | 'v2c' | 'v2d' | 'v2e' | 'v2f' | 'v2g' | 'v2h' | 'v2i'
const VERSIONS: [Version, string, string, string | null][] = [
  ['v4', '1 · شاشاتك', 'رسمة واحدة لتلفازه وجواله: تمتلئ الشاشة التي شاهد عليها.', null],
  ['v4b', '2 · جرّبها', 'ميزة واحدة من باقته برسمتها وزر واحد.', '4b'],
  ['v4c', '3 · مزاياك', 'رف يسحبه: ما استمتع به أولًا ثم ما لم يجرّبه.', '4c'],
  ['v4d', '4 · جودتك', 'يختار جودة مبارياتك مرة واحدة من البطاقة.', '4d'],
  ['v3', 'السابقة · من البحث', 'رقم واحد وشريط الحالة, والاشتراك صفوفًا تُفتح ومربعات لما لم يجرّبه.', '3'],
]
const startVersion = (): Version => {
  const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('v') : null
  return VERSIONS.find(([, , , p]) => p !== null && p === q)?.[0] ?? 'v4'
}
type State = { id: StateId; name: string; line: string; matches: number; minutes: number; used: Record<string, number> }
const STATES: State[] = [
  { id: 'none', name: 'لم يشاهد بعد', line: 'الإعدادات تعرّفه بمزايا باقته, والاشتراك يعرضها.', matches: 0, minutes: 0, used: {} },
  { id: 'watched', name: 'شاهد ولم يجرّب ميزة', line: 'ما يعمل وحده, ثم ما يختاره بنفسه.', matches: 1, minutes: 130, used: { fhd: 120, '4k': 45, hdr: 45 } },
  { id: 'some', name: 'جرّب بعض المزايا', line: 'أرقام ما جرّبه, ثم ما لم يجرّبه بعد.', matches: 3, minutes: 410, used: { fhd: 380, '4k': 300, hdr: 40, events: 6, rewind: 4 } },
  { id: 'all', name: 'جرّب المزايا كلها', line: 'لا شيء يسوّقه: الإعدادات تعرض أرقامه.', matches: 8, minutes: 1060, used: { fhd: 1000, '4k': 720, hdr: 540, events: 14, rewind: 9, devices: 5, voice: 6, multi: 3 } },
]

type Feature = { id: string; name: ReactNode; text: string; premium?: boolean }
const FEATURES: Feature[] = [
  { id: '4k', name: <>دقة <bdi>4K</bdi></>, text: 'دقة 4K', premium: true },
  { id: 'hdr', name: <>ألوان <bdi>HDR</bdi></>, text: 'ألوان HDR', premium: true },
  { id: 'ads', name: 'بدون إعلانات', text: 'بدون إعلانات' },
  { id: 'voice', name: 'اختيار التعليق', text: 'اختيار التعليق' },
  { id: 'events', name: 'أحداث المباراة', text: 'أحداث المباراة' },
  { id: 'rewind', name: 'الرجوع في البث', text: 'الرجوع في البث' },
  { id: 'devices', name: 'جهازان معًا', text: 'جهازان معًا', premium: true },
  { id: 'multi', name: 'مباراتان في شاشة', text: 'مباراتان في شاشة' },
]
// Five numbers have a drawn detail; the others open the feature's demo
// Each feature's sheet: what it is and how it works, in more depth than the
// card. No numbers of his here; the numbers live on the tiles.
const MORE: Record<string, { head?: ReactNode; body?: string; points: ReactNode[] }> = {
  '4k': { points: [<>من شريط المشغّل اختر الجودة «قصوى <bdi>4K</bdi>».</>, <>تحتاج شاشة أو جهازًا يدعم <bdi>4K</bdi>.</>, 'كلما ارتفعت الجودة زاد استهلاك البيانات.'] },
  hdr: { points: [<>يعمل وحده متى دعمت شاشتك <bdi>HDR</bdi>.</>, 'ألوان أغنى وتفاصيل أوضح في الظل والإضاءة.', 'في المباريات المباشرة.'] },
  ads: {
    head: 'المباراة كاملة, بلا فواصل إعلانية',
    body: 'شاهد المباريات والبرامج من البداية إلى النهاية دون أن يقطعها إعلان.',
    points: ['لا فواصل في المباريات ولا في البرامج.', 'في الباقة المجانية يتوقف البث لفاصل كل ربع ساعة تقريبًا.', 'يعمل وحده, ما يحتاج منك أي إعداد.'],
  },
  voice: { points: ['من شريط المشغّل اضغط على اسم المعلّق.', 'اختر معلّقك أو صوت الملعب فقط.', 'غيّر اختيارك متى شئت أثناء المباراة.'] },
  events: { points: ['الأحداث نقاط على شريط المشغّل.', 'اضغط على أي حدث لتنتقل إليه مباشرة.', 'قائمة الأحداث تجمع الأهداف والبطاقات في مكان واحد.'] },
  rewind: { points: ['اسحب المؤشر للخلف لتعيد أي لقطة.', 'اضغط «عودة للمباشر» لترجع للحظة الحالية.'] },
  devices: { body: 'شاهد على التلفاز وعلى جوالك في الوقت نفسه, بالحساب والاشتراك نفسه.', points: ['مباراة على كل جهاز, أو المباراة نفسها على الاثنين.', 'تجد أجهزتك في «الأجهزة المرتبطة» من الإعدادات.'] },
  multi: { points: ['مباراة في الشاشة الرئيسية, والثانية بجانبها.', 'اضغط على أي شاشة ليصلك صوتها.', 'أضف مباراة من «إضافة مباريات».'] },
}
const TIMED = ['4k', 'hdr']
// ميزة واحدة, ميزتان, ٣–١٠ مزايا
const features = (n: number): ReactNode => (n === 1 ? 'ميزة واحدة' : n === 2 ? 'ميزتان' : <><bdi>{n}</bdi> مزايا</>)

type Mark = { badge: string } | { icon: IconName }
const MarkBox = ({ mark }: { mark: Mark }) => (
  <span className="tfg-mark" aria-hidden>
    {'badge' in mark ? <span className="tfg-badge">{mark.badge}</span> : <Icon name={mark.icon} size={20} />}
  </span>
)

// Every control lives in DialKit (as in «زجاج ثمانية»): the version, the
// member's state and his numbers, the screen and sheet, and the card's look.
const FEAT_OPTS = [{ value: 'none', label: 'بلا ورقة' }, ...FEATURES.map((f) => ({ value: f.id, label: f.text }))]
const SCREENS = [{ value: 'settings', label: 'الإعدادات' }, { value: 'plan', label: 'الاشتراك' }, { value: 'manage', label: 'إدارة الاشتراك' }]
const USE_KEYS = ['fhd', '4k', 'hdr', 'events', 'rewind', 'devices', 'voice', 'multi'] as const
const usage = (st: State) => Object.fromEntries(USE_KEYS.map((k) => [k, st.used[k] ?? 0])) as Record<(typeof USE_KEYS)[number], number>
const S0 = STATES.find((x) => x.id === 'some')!
const DIAL = {
  version: { type: 'select' as const, options: VERSIONS.map(([k, name]) => ({ value: k, label: name })), default: 'v4' },
  reset: { type: 'action' as const, label: 'أعد الضبط' },
  member: {
    state: { type: 'select' as const, options: STATES.map((x, i) => ({ value: x.id, label: `${i + 1} · ${x.name}` })), default: 'some' },
    period: { type: 'select' as const, options: [{ value: 'trial', label: 'تجربة' }, { value: 'joined', label: 'مشترك' }], default: 'trial' },
    plan: { type: 'select' as const, options: [{ value: 'premium', label: 'المميزة' }, { value: 'basic', label: 'الأساسية' }], default: 'premium' },
    matches: [S0.matches, 0, 40, 1] as [number, number, number, number],
    adFree: [S0.minutes, 0, 3000, 10] as [number, number, number, number],
  },
  v4: {
    billing: { type: 'select' as const, options: [{ value: 'yearly', label: 'سنوي' }, { value: 'monthly', label: 'شهري' }, { value: 'offer', label: 'شهري بالعرض' }], default: 'yearly' },
    moment: { type: 'select' as const, options: [{ value: 'start', label: 'البداية' }, { value: 'middle', label: 'المنتصف' }, { value: 'charge', label: 'قبل الخصم' }], default: 'middle' },
    status: { type: 'select' as const, options: [{ value: 'active', label: 'نشط' }, { value: 'cancelled', label: 'ملغي (وصول مستمر)' }, { value: 'grace', label: 'فترة السماح' }, { value: 'hold', label: 'معلق' }, { value: 'paused', label: 'متوقف مؤقتًا' }, { value: 'partner', label: 'عبر شريك (stc tv)' }], default: 'active' },
    device: { type: 'select' as const, options: [{ value: 'tv', label: 'تلفاز' }, { value: 'phone', label: 'جوال فقط' }], default: 'tv' },
    tonight: false,
  },
  used: {
    fhd: [300, 0, 1500, 5] as [number, number, number, number],
    '4k': [usage(S0)['4k'], 0, 1500, 5] as [number, number, number, number],
    hdr: [usage(S0).hdr, 0, 1500, 5] as [number, number, number, number],
    events: [usage(S0).events, 0, 50, 1] as [number, number, number, number],
    rewind: [usage(S0).rewind, 0, 50, 1] as [number, number, number, number],
    devices: [usage(S0).devices, 0, 50, 1] as [number, number, number, number],
    voice: [usage(S0).voice, 0, 50, 1] as [number, number, number, number],
    multi: [usage(S0).multi, 0, 50, 1] as [number, number, number, number],
    _collapsed: true,
  },
  screen: {
    page: { type: 'select' as const, options: SCREENS, default: 'settings' },
    sheet: { type: 'select' as const, options: FEAT_OPTS, default: 'none' },
    account: true,
    phone: { type: 'text' as const, default: '0532328624' },
    gap: [20, 4, 48, 1] as [number, number, number, number],
    top: [78, 40, 140, 1] as [number, number, number, number],
    push: [280, 0, 900, 10] as [number, number, number, number],
  },
  card: {
    surface: [0.08, 0, 0.24, 0.005] as [number, number, number, number],
    border: [0, 0, 0.6, 0.01] as [number, number, number, number],
    wash: [0, 0, 0.3, 0.005] as [number, number, number, number],
    radius: [24, 0, 40, 1] as [number, number, number, number],
    pad: [16, 8, 32, 1] as [number, number, number, number],
    figure: [28, 18, 56, 1] as [number, number, number, number],
    line: [14, 11, 20, 1] as [number, number, number, number],
    tile: [0.06, 0, 0.2, 0.005] as [number, number, number, number],
    tileGap: [8, 0, 20, 1] as [number, number, number, number],
    foot: [0.05, 0, 0.2, 0.005] as [number, number, number, number],
    since: true,
    glass: true,
    glassSize: [88, 48, 140, 1] as [number, number, number, number],
    _collapsed: true,
  },
}

export default function ThmPlanStatsV2() {
  const dial = useDialKitController('الاشتراك · أرقامك', DIAL, {
    onAction: (a) => { if (a === 'reset') dial.resetValues() },
  })
  const d = dial.values
  // The four v4 versions are one design with four settings cards
  const ver = d.version as Version
  const v: Version = ver.startsWith('v4') ? 'v4' : ver
  const cardLook: CardLook = ({ v4: 'screens', v4b: 'try', v4c: 'shelf', v4d: 'quality' } as Record<string, CardLook>)[ver] ?? 'screens'
  const st = STATES.find((x) => x.id === d.member.state)!
  // A state loads its numbers; the sliders stay free to tweak after
  const [loaded, setLoaded] = useState(d.member.state)
  useEffect(() => {
    if (d.member.state === loaded) return
    setLoaded(d.member.state)
    dial.setValues({ member: { matches: st.matches, adFree: st.minutes }, used: usage(st) })
  }, [d.member.state])
  // The version stays in the address, so a link opens on it (read once, before it is rewritten)
  const [linked] = useState(startVersion)
  const v0 = useRef(true)
  useEffect(() => {
    if (v0.current) { v0.current = false; if (linked !== ver) return }
    const u = new URL(location.href)
    const param = VERSIONS.find(([k]) => k === ver)?.[3]
    if (param) u.searchParams.set('v', param)
    else u.searchParams.delete('v')
    history.replaceState(null, '', u)
  }, [ver])
  useEffect(() => {
    if (linked !== 'v4') dial.setValue('version', linked)
  }, [])
  const used: Record<string, number> = {}
  for (const k of USE_KEYS) if (d.used[k] > 0) used[k] = d.used[k]
  const s: State = { ...st, matches: d.member.matches, minutes: d.member.adFree, used }
  const c = d.card
  const look = {
    '--k-surface': c.surface, '--k-border': c.border, '--k-wash': c.wash, '--k-radius': `${c.radius}px`, '--k-pad': `${c.pad}px`,
    '--k-figure': `${c.figure}px`, '--k-line': `${c.line}px`, '--k-tile': c.tile, '--k-tile-gap': `${c.tileGap}px`, '--k-foot': c.foot,
    '--k-gap': `${d.screen.gap}px`, '--k-top': `${d.screen.top}px`, '--k-push': `${d.screen.push}ms`,
  } as CSSProperties
  return (
    <>
      <DialRoot position="top-left" theme="dark" productionEnabled />
      <Stage width={520} height={1010} compact={{ below: 520, width: 420, height: 1010 }} interactive specimen className="ttb ttf ttl tfg tfl tps tp2">
        {(_s, _rect, stage) => (
          <div className="ttb-stage" data-layout={stage} style={look}>
            <Phone width={420} dark className="ttb-phone">
              <App key={v} v={v} s={s} plan={d.member.plan as Plan} period={d.member.period as Period}
                screen={d.screen.page as Screen} onScreen={(to) => dial.setValue('screen.page', to)}
                demo={d.screen.sheet === 'none' ? null : d.screen.sheet} onDemo={(f) => dial.setValue('screen.sheet', f ?? 'none')}
                account={d.screen.account} x4={{ ...(d.v4 as unknown as X4), card: cardLook }} setStatus={(st) => dial.setValue('v4.status', st)} glass={c.glass} glassSize={c.glassSize} surface={c.surface} phone={d.screen.phone} showSince={c.since} />
            </Phone>
          </div>
        )}
      </Stage>
    </>
  )
}

type X4 = { billing: Billing; moment: Moment; status: SubStatus; device: Device; tonight: boolean; card: CardLook }
type AppProps = {
  x4: X4; setStatus: (s: SubStatus) => void
  v: Version; s: State; plan: Plan; period: Period
  screen: Screen; onScreen: (to: Screen) => void
  demo: string | null; onDemo: (f: string | null) => void
  account: boolean; glass: boolean; glassSize: number; surface: number; phone: string; showSince: boolean
}

function App({ x4, setStatus, v, s, plan, period, screen, onScreen, demo, onDemo, account, glass, glassSize, surface, phone, showSince }: AppProps) {
  const steps = useSteps()
  const [dir, setDir] = useState<'in' | 'back'>('in')
  const [toast, setToast] = useState<string | null>(null)
  // Quality (4 · جودتك): his choice, null until he taps; reset when the
  // member's state or plan changes (each state has its own default)
  const q4Key = `${s.id}/${plan}`
  const [q4Pick, setQ4Pick] = useState<{ key: string; q: 'auto' | 'max' } | null>(null)
  const q4 = q4Pick?.key === q4Key ? q4Pick.q : null
  const setQ4 = (q: 'auto' | 'max') => setQ4Pick({ key: q4Key, q })
  useEffect(() => { setQ4Pick((was) => (was && was.key !== q4Key ? null : was)) }, [q4Key])
  const setDemo = onDemo
  const say = (words: string) => {
    setToast(words)
    steps([[1800, () => setToast(null)]])
  }
  const go = (to: Screen, back = false) => {
    setDir(back ? 'back' : 'in')
    onScreen(to)
  }

  const basic = plan === 'basic'
  const trial = period === 'trial'
  const mine = FEATURES.filter((f) => !(basic && f.premium))
  const tiles = TILES.filter((t) => s.used[t.id] !== undefined && mine.some((f) => f.id === t.id))
  const rest = mine.filter((f) => s.used[f.id] === undefined && !(f.id === 'ads' && s.minutes > 0))
  const pick = (fid: string) => setDemo(fid)
  const pickedDemo = FEATURES.find((f) => f.id === demo)
  const price = basic ? 350 : 700
  const planName = basic ? 'الباقة الأساسيــة' : 'الباقة المميــزة'
  const seal = <Icon name={basic ? 'subscription-basic' : 'subscription-premium'} size={basic ? 16 : 18} className={basic ? 'tfg-seal tfg-seal--basic' : 'tfg-seal'} />

  // The settings card: the app's ads banner, selling what he hasn't tried
  // yet, or, once there is nothing left to sell, his own numbers.
  const lead = rest[0]?.id ?? (basic ? 'ads' : '4k')
  const leadF = FEATURES.find((f) => f.id === lead)
  const banner = rest.length > 0
    ? {
        ...HEADLINE[lead],
        note: s.matches === 0 ? <>{features(mine.length)} في باقتك</> : <>باقي {features(rest.length)} ما جرّبتها</>,
        cta: 'جرّبها الآن',
        gold: !!leadF?.premium,
        onCta: () => pick(lead),
      }
    : {
        art: (basic ? 'live' : 'quality') as const,
        lines: [<>{durText(s.minutes)} مشاهدة</>, 'بدون إعلانات'] as [ReactNode, ReactNode],
        note: 'جرّبت كل مزايا باقتك',
        cta: 'شوف أرقامك',
        gold: !basic,
        onCta: () => go('plan'),
      }

  const isV2 = v !== 'v1'
  // v2: his figure for each feature he used, ad-free time first
  const valueOf = (fid: string): ReactNode | undefined => {
    if (fid === 'ads') return s.minutes > 0 ? durText(s.minutes) : undefined
    const n = s.used[fid]
    if (n === undefined) return undefined
    return TIMED.includes(fid) ? durText(n) : <><bdi>{n.toLocaleString('en-US')}</bdi> {unit(n, 'time')}</>
  }
  const used: Feat[] = mine.filter((f) => valueOf(f.id) !== undefined).map((f) => ({ id: f.id, name: f.name, value: valueOf(f.id) }))
    .sort((x, y) => (x.id === 'ads' ? -1 : y.id === 'ads' ? 1 : 0))
  const untried: Feat[] = rest.map((f) => ({ id: f.id, name: f.name }))
  // The figure the plan got him. Ad-free time is the one every match gives,
  // so it leads; before his first match, the count of what's waiting
  const hero: Hero = s.matches === 0
    ? { figure: features(mine.length), line: 'في باقتك', art: untried[0]?.id ?? 'ads' }
    : { figure: durText(s.minutes), line: 'بدون إعلانات', art: 'ads' }
  const foot: Foot = s.matches === 0
    ? { line: 'جاهزة لأول مباراة تشاهدها', link: 'اكتشفها', onLink: () => go('plan') }
    : untried.length > 0
      ? { line: <>باقي {features(untried.length)} ما جرّبتها</>, link: 'اكتشفها', onLink: () => go('plan') }
      : { line: 'جرّبت كل مزايا باقتك', link: 'شوف أرقامك', onLink: () => go('plan') }
  const since = !showSince || s.matches === 0 ? undefined : trial ? 'منذ بدأت تجربتك' : 'منذ اشتراكك'
  // The ad-free time is the figure; the tiles are the rest
  const tilesUsed = used.filter((f) => f.id !== 'ads')
  const head = {
    basic,
    planName: basic ? 'الباقة الأساسية' : 'الباقة المميزة',
    status: trial ? <>تجربة حتى <bdi>6</bdi> ديسمبر</> : <>حتى <bdi>12</bdi> أكتوبر <bdi>2027</bdi></>,
    onOpen: () => go('plan'),
    glass: glass ? <GlassBadge plan={plan} surface={surface} size={glassSize} /> : undefined,
  }
  // v3: the plan's state as three facts (Erewhon), and what he enjoyed as rows (YouTube)
  const strip: StripCell[] = trial
    ? [{ label: 'الحالة', value: 'تجربة مجانية' }, { label: 'تنتهي في', value: <><bdi>6</bdi> ديسمبر</> }, { label: 'معك منذ', value: <><bdi>22</bdi> نوفمبر</> }]
    : [{ label: 'الحالة', value: 'نشط' }, { label: 'يتجدد في', value: <><bdi>12</bdi> أكتوبر <bdi>2027</bdi></> }, { label: 'معك منذ', value: <>أكتوبر <bdi>2026</bdi></> }]
  const enjoyed: Enjoyed[] = [
    ...(s.minutes > 0 ? [{ id: 'ads', name: 'بدون إعلانات', min: s.minutes }] : []),
    ...mine.filter((f) => f.id !== 'ads' && s.used[f.id] !== undefined)
      .map((f) => (TIMED.includes(f.id) ? { id: f.id, name: f.name, min: s.used[f.id] } : { id: f.id, name: f.name, n: s.used[f.id] })),
  ]

  // v4: the member as the grill described him, and what each nudge does
  const i4: V4In = { basic, trial, billing: x4.billing, moment: x4.moment, status: x4.status, device: x4.device, tonight: x4.tonight, matches: s.matches, minutes: s.minutes, used: s.used }
  const act = (a: Act) => {
    if (a.startsWith('feature:')) return pick(a.slice(8))
    if (a === 'numbers' || a === 'first') return go('plan')
    if (a === 'remind') return say('سنذكّرك قبل الجولة')
    if (a === 'quality:max') { setQ4('max'); return say(basic ? 'ستبدأ مبارياتك بجودة FHD' : 'ستبدأ مبارياتك بدقة 4K على التلفاز') }
    if (a === 'quality:auto') { setQ4('auto'); return say('عادت الجودة تلقائية') }
    if (a === 'tv') return say(basic ? 'افتح ثمانية على التلفاز وسجّل الدخول بحسابك' : 'افتح ثمانية على التلفاز واختر «قصوى 4K»')
    setStatus('active')
    say(a === 'payment' ? 'حدّثنا طريقة الدفع, اشتراكك مستمر' : a === 'resume' ? 'استأنفنا اشتراكك' : 'عاد اشتراكك, يتجدد كالمعتاد')
  }

  return (
    <div className="ttb-app">
      <div className="tfg-screen" data-dir={dir} key={screen}>
        {screen === 'settings' && isV2 && (
          <div className="ttb-scroll">
            <div className="tp2-settings tp2-settings--v2" data-look="flat">
              {/* No avatar header: the subscription card leads, and his account
                  follows as a row under «حسابك» (Careem's account screen) */}
              {v === 'v4' && <V4Card i={i4} look={x4.card} onAct={act} onOpen={() => go('plan')} quality={q4 ?? (s.id === 'all' ? 'max' : 'auto')} />}
              {v === 'v3' && <ResearchCard basic={basic} planName={head.planName} trial={trial} hero={hero} since={since} strip={strip} foot={foot} onOpen={head.onOpen} glass={head.glass} />}
              {v === 'v2' && <ProCard {...head} hero={hero} used={tilesUsed} untried={untried} foot={foot} onPick={pick} />}
              {v === 'v2c' && <MiniCard {...head} hero={hero} used={tilesUsed} untried={untried} foot={foot} onPick={pick} />}
              {v === 'v2d' && <ValueCard {...head} hero={hero} used={tilesUsed} untried={untried} foot={foot} onPick={pick} since={since} />}
              {v === 'v2e' && <PromoCard {...head} hero={hero} used={tilesUsed} untried={untried} foot={foot} onPick={pick} since={since} />}
              {v === 'v2f' && <ListCard {...head} hero={hero} used={tilesUsed} all={used} untried={untried} foot={foot} onPick={pick} />}
              {v === 'v2g' && <FigureCard {...head} hero={hero} used={tilesUsed} untried={untried} foot={foot} onPick={pick} since={since} />}
              {v === 'v2i' && <OneCard {...head} hero={hero} used={tilesUsed} untried={untried} foot={foot} onPick={pick} since={since} />}
              {v === 'v2h' && <TilesCard {...head} hero={hero} used={tilesUsed} untried={untried} foot={foot} onPick={pick} since={since} />}
              {account && (
                <div className="tp2-account">
                  <SectionTitle title="حسابك" />
                  <NavItem icon="user" title="المعلومات الشخصية" subtitle={<bdi>{phone}</bdi>} onPress={() => say('فتحنا ملفك')} />
                </div>
              )}
              <div className="ttb-list">
                <NavItem icon="translate" title="اللغة" value="العربية" aria-hidden />
                <NavItem icon="bell" title="الإشعارات" aria-hidden />
                <NavItem icon="devices" title="الأجهزة المرتبطة" aria-hidden />
                <NavItem icon="mic" title="تفضيلات الصوت" value="المعلّقين" aria-hidden />
                <NavItem icon="help" title="مركز المساعدة" aria-hidden />
                <NavItem icon="lock" title="سياسة الخصوصية" aria-hidden />
                <NavItem icon="power-logout" title="تسجيل الخروج" aria-hidden />
              </div>
            </div>
          </div>
        )}

        {screen === 'settings' && v === 'v1' && (
          <div className="ttb-scroll">
            <div className="tp2-settings">
              <UserInfo name="عبدالرحمن" phone="0532328624" initial="ع" subscribed onOpen={() => say('فتحنا ملفك')} />
              {/* The entry: the app's «Small banner» from the ads file, under the name */}
              <SmallBanner {...banner} onOpen={() => go('plan')} />
              <div className="ttb-list">
                <NavItem icon="subscription" title="إدارة الاشتراك" subtitle={trial ? <>تجربة حتى <bdi>6</bdi> ديسمبر <bdi>2026</bdi></> : <>حتى <bdi>12</bdi> أكتوبر <bdi>2027</bdi></>} value="سنوي" onPress={() => go('plan')} />
                <NavItem icon="translate" title="اللغة" value="العربية" aria-hidden />
                <NavItem icon="bell" title="الإشعارات" aria-hidden />
                <NavItem icon="devices" title="الأجهزة المرتبطة" aria-hidden />
                <NavItem icon="mic" title="تفضيلات الصوت" value="المعلّقين" aria-hidden />
                <NavItem icon="help" title="مركز المساعدة" aria-hidden />
                <NavItem icon="lock" title="سياسة الخصوصية" aria-hidden />
                <NavItem icon="power-logout" title="تسجيل الخروج" aria-hidden />
              </div>
            </div>
          </div>
        )}

        {screen === 'plan' && (
          <div className="ttb-scroll">
            <div className="tfg-bar">
              <span className="tfg-back" {...tap(() => go('settings', true))} aria-label="رجوع"><Icon name="chevron-left" size={24} /></span>
              <span className="tfg-bar__title">الاشتراك</span>
            </div>
            {v === 'v4' && <V4Plan i={i4} onPick={(id) => (id === 'fhd' ? say('جودة FHD تعمل وحدها في كل مباراة') : pick(id))} onManage={() => go('manage')} onAct={act} />}
            {v !== 'v4' && <div className="tfg-content">
              <div className="tfg-plan">
                <div className="tfg-plan__card">
                  <div className="tfg-plan__text">
                    <span className="tfg-plan__title">
                      <Icon name={basic ? 'subscription-basic' : 'subscription-premium'} size={22} className={basic ? 'tfg-seal tfg-seal--basic' : 'tfg-seal'} />
                      {planName}
                    </span>
                    <span className="tfg-body">{basic
                      ? 'مشاهدة بجودة عالية (FHD) بدقة 1080p ومزايا رئيسية.'
                      : <>استمتع بأعلى جودة مشاهدة <bdi>4K</bdi> بتقنية <bdi>HDR</bdi>, ومحتوى مميز وحصري, ومزايا أكثر ضمن باقتك.</>}</span>
                  </div>
                  <span className="tfg-btn" {...tap(() => go('manage'))}>إدارة الاشتراك</span>
                </div>
                <div className="tfg-plan__foot">
                  <span className="tfg-body">{trial
                    ? <>بعد انتهاء تجربتك المجانية في <b><bdi>6</bdi> ديسمبر <bdi>2026</bdi></b> سيُخصم منك <b><bdi>{price}</bdi>﷼ سنويًا</b>.</>
                    : <>يتجدد اشتراكك في <b><bdi>12</bdi> أكتوبر <bdi>2027</bdi></b> بـ<b><bdi>{price}</bdi>﷼ سنويًا</b>.</>}</span>
                </div>
              </div>

              {v === 'v3' && s.minutes > 0 && (
                <EnjoyedRows rows={enjoyed} trial={trial} sinceLine={trial ? 'خلال تجربتك حتى الآن.' : <>منذ اشتراكك في <bdi>12</bdi> أكتوبر <bdi>2026</bdi>.</>} />
              )}
              {v === 'v3' && rest.length > 0 && <TryTiles items={rest} basic={basic} first={s.matches === 0} onPick={pick} />}

              {v !== 'v3' && s.minutes > 0 && (
                <section className="tfg-section">
                  <header className="tfg-head">
                    <h2 className="tfg-head__title">ما استمتعت به</h2>
                    <span className="tfg-body">{trial ? 'خلال تجربتك حتى الآن.' : <>منذ اشتراكك في <bdi>12</bdi> أكتوبر.</>}</span>
                  </header>
                  <div className="tfg-tiles" data-odd={(tiles.length + 1) % 2 === 1 || undefined}>
                    <div className="tfg-tile" {...tap(() => pick('ads'))}>
                      <span className="tfg-tile__head"><MarkBox mark={{ icon: 'megaphone-off' }} /><span className="tfg-tile__name">بدون إعلانات</span></span>
                      <DurNum min={s.minutes} />
                    </div>
                    {tiles.map((t) => (
                      <div key={t.id} className="tfg-tile" {...tap(() => pick(t.id))}>
                        <span className="tfg-tile__head"><MarkBox mark={t.mark} /><span className="tfg-tile__name">{t.name}</span></span>
                        {TIMED.includes(t.id) ? <DurNum min={s.used[t.id]} /> : <span className="tfg-tile__num"><bdi className="tfg-n">{s.used[t.id].toLocaleString('en-US')}</bdi><span className="tfg-unit">{unit(s.used[t.id], 'time')}</span></span>}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {v !== 'v3' && rest.length > 0 && (
                <section className="tfg-section">
                  <header className="tfg-head">
                    <h2 className="tfg-head__title">{s.matches === 0 ? 'ما تشمله باقتك' : 'مزايا لم تجرّبها بعد'}</h2>
                    <span className="tfg-body">{s.matches === 0 ? 'كلها معك من أول مباراة.' : 'وكلها ضمن باقتك.'}</span>
                  </header>
                  <div className="tps-cards">
                    {rest.map((f) => (
                      <div key={f.id} className="tps-card" {...tap(() => pick(f.id))}>
                        <span className="tps-card__art tp2-card__art" data-still={isV2 || undefined}>{isV2 ? <Photo id={f.id} /> : <Shot id={f.id} />}</span>
                        <span className="tps-card__name">{f.name}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>}
          </div>
        )}

        {screen === 'manage' && (
          <div className="ttb-scroll">
            <div className="tfg-bar">
              <span className="tfg-back" {...tap(() => go('plan', true))} aria-label="رجوع"><Icon name="chevron-left" size={24} /></span>
              <span className="tfg-bar__title">إدارة الاشتراك</span>
            </div>
            <div className="ttb-details tp2-manage">
              <Line label="الباقة">{basic ? 'الباقة الأساسيــة' : 'الباقة المميــزة'}</Line>
              <Line label="حالة الاشتراك">{v === 'v4' ? v4Pill(x4.status, trial) : trial ? <StatusBadge status="success" size="sm">تجربة مجانية</StatusBadge> : <StatusBadge status="success" size="sm">نشط</StatusBadge>}</Line>
              {v === 'v4' ? (
                x4.status === 'cancelled' ? <Line label="ينتهي في"><bdi>11</bdi> ديسمبر <bdi>2026</bdi></Line>
                : x4.status === 'paused' ? <Line label="يستأنف في"><bdi>12</bdi> يناير <bdi>2027</bdi></Line>
                : trial ? <Line label="تنتهي التجربة في"><bdi>12</bdi> ديسمبر <bdi>2026</bdi></Line>
                : <Line label="يُجدَّد في">{x4.moment === 'charge' ? <><bdi>{x4.billing === 'yearly' ? 17 : 12}</bdi> ديسمبر <bdi>2026</bdi></> : x4.billing === 'yearly' ? <><bdi>12</bdi> أكتوبر <bdi>2027</bdi></> : <><bdi>12</bdi> يناير <bdi>2027</bdi></>}</Line>
              ) : <Line label={trial ? 'تنتهي التجربة في' : 'يُجدَّد في'}>{trial ? <><bdi>6</bdi> ديسمبر <bdi>2026</bdi></> : <><bdi>12</bdi> أكتوبر <bdi>2027</bdi></>}</Line>}
              <Line label="السعر">{v === 'v4' ? <><bdi>{PRICE(basic, x4.billing).now}</bdi>﷼ {PRICE(basic, x4.billing).per}</> : <><bdi>{price}</bdi>﷼ سنويًا</>}</Line>
              <Line label="طريقة الدفع"><span className="ttb-pay"><span className="ttb-store"><Icon name="apple" size={14} /></span><bdi>App Store</bdi></span></Line>
            </div>
            <div className="tp2-manage__foot">
              <span className="thm-btn" data-variant="tertiary" data-size="lg" {...tap(() => say('فتحنا الباقات'))}>تغيير الباقة</span>
              <span className="tp2-manage__cancel" {...tap(() => say('فتحنا إلغاء الاشتراك'))}>إلغاء الاشتراك</span>
            </div>
          </div>
        )}
      </div>

      {/* Sheets as in Figma «ورقة التعريف»: the close button, no button at the foot */}
      <Sheet open={!!pickedDemo} onClose={() => setDemo(null)} label="الميزة">
        <SheetTop title={<span>{pickedDemo?.name}</span>} onGrabber={() => setDemo(null)} onClose={() => setDemo(null)} flatClose />
        {pickedDemo && (
          <div className="ttl-demo tfl-sheet tp2-sheet" key={pickedDemo.id}>
            {/* The feature's moving mockup, its title and its text. v2 plays it
                without the finger (the meeting dropped the fake touch) */}
            <span className="tp2-sheet-shot" data-nofinger={isV2 || undefined}><Shot id={pickedDemo.id} size="sheet" /></span>
            <span className="ttl-demo__head">{MORE[pickedDemo.id]?.head ?? COPY[pickedDemo.id]?.head}</span>
            <span className="ttl-demo__body">{MORE[pickedDemo.id]?.body ?? COPY[pickedDemo.id]?.body}</span>
            {!isV2 && (
              <ul className="tp2-points">
                {MORE[pickedDemo.id]?.points.map((pt, i) => <li key={i}><Icon name="check" size={16} />{pt}</li>)}
              </ul>
            )}
          </div>
        )}
      </Sheet>
      <Toast show={!!toast} className="ttb-toast">{toast ?? ''}</Toast>
    </div>
  )
}
