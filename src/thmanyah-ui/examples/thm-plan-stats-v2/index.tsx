import { useState, type ReactNode } from 'react'
import { Icon, NavItem, Phone, Stage, StatusBadge, Toast, UserInfo, tap, useSteps, type IconName } from '../../kit'
import { Sheet, SheetTop } from '../../kit/tds/mobile'
import { COPY } from '../thm-trial-tiles'
import { TILES, unit } from '../thm-trial-figma'
import { Line } from '../thm-trial-benefits'
import { DurNum, durText } from '../thm-plan-stats/dur'
import { Shot } from './shot'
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
type Version = 'v1' | 'v2' | 'v2c' | 'v2d' | 'v2e' | 'v2f' | 'v2g' | 'v2h' | 'v2i'
const VERSIONS: [Version, string, string, string | null][] = [
  ['v2', 'النسخة الثانية أ · بطاقة برو', 'رقم كبير, ثلاث مزايا, وشريط بلون الباقة لما لم يجرّبه.', null],
  ['v2c', 'النسخة الثانية ب · مختصرة', 'عنوان وسطر وزر, والرسمة على الجانب.', '2c'],
  ['v2d', 'المراجع ج · سطر القيمة', 'طلبات برو وأوبر: الرقم في سطر, منذ متى, و«جرّبها» مكان الرقم.', '2d'],
  ['v2e', 'المراجع د · بطاقة عرض', 'أوبر: عنوان وسطر, والرسمة تخرج من الزاوية, بلا زر.', '2e'],
  ['v2f', 'المراجع هـ · قائمة', 'يوتيوب بريميوم: ما استمتع به صفوفًا, ورقمه في آخر الصف.', '2f'],
  ['v2g', 'المراجع و · رقم واحد', 'كريم بلس: الرقم وموعد التجديد فقط.', '2g'],
  ['v2h', 'المراجع ز · مربعات', 'شاشة حساب أوبر: الرقم في مربع, وما بقي في مربع.', '2h'],
  ['v2i', 'المراجع ح · أوبر ون', 'الرقم جملة واحدة بلون الباقة, وتحتها المزايا صفوفًا.', '2i'],
  ['v1', 'النسخة الأولى · البانر', 'بانر الإعلانات فوق «إدارة الاشتراك», ولقطات متحركة.', '1'],
]
const startVersion = (): Version => {
  const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('v') : null
  return VERSIONS.find(([, , , p]) => p !== null && p === q)?.[0] ?? 'v2'
}
type State = { id: StateId; name: string; line: string; matches: number; minutes: number; used: Record<string, number> }
const STATES: State[] = [
  { id: 'none', name: 'لم يشاهد بعد', line: 'الإعدادات تعرّفه بمزايا باقته, والاشتراك يعرضها.', matches: 0, minutes: 0, used: {} },
  { id: 'watched', name: 'شاهد ولم يجرّب ميزة', line: 'ما يعمل وحده, ثم ما يختاره بنفسه.', matches: 1, minutes: 130, used: { '4k': 45, hdr: 45 } },
  { id: 'some', name: 'جرّب بعض المزايا', line: 'أرقام ما جرّبه, ثم ما لم يجرّبه بعد.', matches: 3, minutes: 410, used: { '4k': 300, hdr: 40, events: 6, rewind: 4 } },
  { id: 'all', name: 'جرّب المزايا كلها', line: 'لا شيء يسوّقه: الإعدادات تعرض أرقامه.', matches: 8, minutes: 1060, used: { '4k': 720, hdr: 540, events: 14, rewind: 9, devices: 5, voice: 6, multi: 3 } },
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

const Pick = <T extends string>({ label, value, set, options }: { label: string; value: T; set: (v: T) => void; options: [T, string][] }) => (
  <div className="tfl-plan" role="radiogroup" aria-label={label}>
    {options.map(([v, name]) => (
      <span key={v} className="tfl-plan__opt" data-on={value === v || undefined} {...tap(() => set(v))} role="radio" aria-checked={value === v}>{name}</span>
    ))}
  </div>
)

export default function ThmPlanStatsV2() {
  const [id, setId] = useState<StateId>('some')
  const [plan, setPlan] = useState<Plan>('premium')
  const [period, setPeriod] = useState<Period>('trial')
  const [v, setV] = useState<Version>(startVersion)
  const pickVersion = (to: Version) => {
    setV(to)
    const u = new URL(location.href)
    const param = VERSIONS.find(([k]) => k === to)![3]
    if (param) u.searchParams.set('v', param)
    else u.searchParams.delete('v')
    history.replaceState(null, '', u)
  }
  const s = STATES.find((x) => x.id === id)!
  return (
    <Stage width={940} height={1010} compact={{ below: 940, width: 420, height: 1140 }} interactive specimen className="ttb ttf ttl tfg tfl tps tp2">
      {(_s, _rect, stage) => (
        <div className="ttb-stage" data-layout={stage}>
          <div className="tfl-side">
            <label className="tp2-version">
              <span className="tp2-version__box">
                <select value={v} onChange={(e) => pickVersion(e.target.value as Version)} aria-label="النسخة">
                  {VERSIONS.map(([k, name]) => <option key={k} value={k}>{name}</option>)}
                </select>
                <Icon name="chevron-down" size={18} className="tp2-version__chev" />
              </span>
              <span className="tp2-version__line">{VERSIONS.find(([k]) => k === v)![2]}</span>
            </label>
            <div className="ttb-pick" role="radiogroup" aria-label="الحالة">
              {STATES.map((w, i) => (
                <div key={w.id} className="ttb-opt" data-on={id === w.id || undefined} {...tap(() => setId(w.id))} role="radio" aria-checked={id === w.id}>
                  <span className="ttb-opt__n"><bdi>{i + 1}</bdi></span>
                  <span className="ttb-opt__text">
                    <span className="ttb-opt__name">{w.name}</span>
                    <span className="ttb-opt__line">{w.line}</span>
                  </span>
                </div>
              ))}
            </div>
            <Pick label="الاشتراك" value={period} set={setPeriod} options={[['trial', 'تجربة'], ['joined', 'مشترك']]} />
            <Pick label="الباقة" value={plan} set={setPlan} options={[['premium', 'المميزة'], ['basic', 'الأساسية']]} />
          </div>
          <Phone width={420} dark className="ttb-phone">
            <App key={v + id + plan + period} v={v} s={s} plan={plan} period={period} />
          </Phone>
        </div>
      )}
    </Stage>
  )
}

function App({ v, s, plan, period}: { v: Version; s: State; plan: Plan; period: Period }) {
  const steps = useSteps()
  const [screen, setScreen] = useState<Screen>('settings')
  const [dir, setDir] = useState<'in' | 'back'>('in')
  const [toast, setToast] = useState<string | null>(null)
  const [demo, setDemo] = useState<string | null>(null)
  const say = (words: string) => {
    setToast(words)
    steps([[1800, () => setToast(null)]])
  }
  const go = (to: Screen, back = false) => {
    setDir(back ? 'back' : 'in')
    setScreen(to)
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
  const since = s.matches === 0 ? undefined : trial ? 'منذ بدأت تجربتك' : 'منذ اشتراكك'
  // The ad-free time is the figure; the tiles are the rest
  const tilesUsed = used.filter((f) => f.id !== 'ads')
  const head = {
    basic,
    planName: basic ? 'الباقة الأساسية' : 'الباقة المميزة',
    status: trial ? <>تجربة حتى <bdi>6</bdi> ديسمبر</> : <>حتى <bdi>12</bdi> أكتوبر <bdi>2027</bdi></>,
    onOpen: () => go('plan'),
  }

  return (
    <div className="ttb-app">
      <div className="tfg-screen" data-dir={dir} key={screen}>
        {screen === 'settings' && isV2 && (
          <div className="ttb-scroll">
            <div className="tp2-settings tp2-settings--v2" data-look="flat">
              {/* No seal on the avatar: the card's colour says which plan */}
              <UserInfo name="عبدالرحمن" phone="0532328624" initial="ع" onOpen={() => say('فتحنا ملفك')} />
              {v === 'v2' && <ProCard {...head} hero={hero} used={tilesUsed} untried={untried} foot={foot} onPick={pick} />}
              {v === 'v2c' && <MiniCard {...head} hero={hero} used={tilesUsed} untried={untried} foot={foot} onPick={pick} />}
              {v === 'v2d' && <ValueCard {...head} hero={hero} used={tilesUsed} untried={untried} foot={foot} onPick={pick} since={since} />}
              {v === 'v2e' && <PromoCard {...head} hero={hero} used={tilesUsed} untried={untried} foot={foot} onPick={pick} since={since} />}
              {v === 'v2f' && <ListCard {...head} hero={hero} used={tilesUsed} all={used} untried={untried} foot={foot} onPick={pick} />}
              {v === 'v2g' && <FigureCard {...head} hero={hero} used={tilesUsed} untried={untried} foot={foot} onPick={pick} since={since} />}
              {v === 'v2i' && <OneCard {...head} hero={hero} used={tilesUsed} untried={untried} foot={foot} onPick={pick} since={since} />}
              {v === 'v2h' && <TilesCard {...head} hero={hero} used={tilesUsed} untried={untried} foot={foot} onPick={pick} since={since} />}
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
            <div className="tfg-content">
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

              {s.minutes > 0 && (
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

              {rest.length > 0 && (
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
            </div>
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
              <Line label="حالة الاشتراك">{trial ? <StatusBadge status="success" size="sm">تجربة مجانية</StatusBadge> : <StatusBadge status="success" size="sm">نشط</StatusBadge>}</Line>
              <Line label={trial ? 'تنتهي التجربة في' : 'يُجدَّد في'}>{trial ? <><bdi>6</bdi> ديسمبر <bdi>2026</bdi></> : <><bdi>12</bdi> أكتوبر <bdi>2027</bdi></>}</Line>
              <Line label="السعر"><bdi>{price}</bdi>﷼ سنويًا</Line>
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
