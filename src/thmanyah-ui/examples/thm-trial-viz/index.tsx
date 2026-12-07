import { useState, type ReactNode } from 'react'
import { Icon, Phone, Stage, tap, type IconName } from '../../kit'
import { NavBar } from '../../kit/tds/mobile'
import { club } from '../../assets/thmanyah'
import '../thm-trial-benefits/benefits.css'
import '../thm-trial-tiles/tiles.css'
import './viz.css'

// The usage cards of «اشتراك ثمانية», redrawn as data visualization. One
// table of his eight trial matches drives every view, so the numbers agree:
// each benefit is measured in one unit, the matches it was used in, out of
// eight. Three ways to show it, picked beside the phone:
//   meters   a meter list: a name, a figure and a bar per row, sorted
//   tiles    uniform stat tiles: label, value, an eight-segment meter
//   matrix   his matches as rows, the benefits as columns
// References (Mobbin): Apple Fitness and Fitbit summary cards (label, value,
// micro chart in fixed slots), Brink and Commons (ranked bars with the figure
// at the end), Apple Music Replay (a hero number over label/value pairs).

type ClubId = Parameters<typeof club>[0]
type BenefitId = 'k4' | 'hdr' | 'voice' | 'events' | 'rewind' | 'devices'
type Match = { home: ClubId; away: ClubId } & Record<BenefitId, number>

// His eight matches: 1 = used once in that match, more = how many times
const MATCHES: Match[] = [
  { home: 'al-hilal', away: 'al-fateh', k4: 1, hdr: 1, voice: 1, events: 2, rewind: 0, devices: 0 },
  { home: 'al-ahli', away: 'al-taawoun', k4: 0, hdr: 0, voice: 0, events: 0, rewind: 0, devices: 1 },
  { home: 'al-ittihad', away: 'al-shabab', k4: 1, hdr: 1, voice: 1, events: 3, rewind: 3, devices: 0 },
  { home: 'al-nassr', away: 'al-ettifaq', k4: 1, hdr: 0, voice: 0, events: 1, rewind: 0, devices: 0 },
  { home: 'al-qadsiah', away: 'al-khaleej', k4: 0, hdr: 0, voice: 1, events: 2, rewind: 0, devices: 1 },
  { home: 'al-hilal', away: 'damac', k4: 1, hdr: 1, voice: 1, events: 2, rewind: 2, devices: 0 },
  { home: 'al-ahli', away: 'al-riyadh', k4: 1, hdr: 0, voice: 0, events: 3, rewind: 4, devices: 1 },
  { home: 'al-ittihad', away: 'al-fayha', k4: 1, hdr: 1, voice: 1, events: 1, rewind: 0, devices: 0 },
]
const TOTAL = MATCHES.length

// `short` heads a matrix column; `detail` is the raw count where it differs from the match count
const BENEFITS: { id: BenefitId; name: ReactNode; short: ReactNode; detail?: (n: number) => ReactNode }[] = [
  { id: 'k4', name: <>دقة <bdi>4K</bdi></>, short: <bdi>4K</bdi> },
  { id: 'hdr', name: <>ألوان <bdi>HDR</bdi></>, short: <bdi>HDR</bdi> },
  { id: 'voice', name: 'اختيار التعليق', short: 'التعليق' },
  { id: 'events', name: 'أحداث المباراة', short: 'الأحداث', detail: (n) => <>انتقلت إلى <bdi>{n}</bdi> حدثًا</> },
  { id: 'rewind', name: 'الرجوع في البث', short: 'الرجوع', detail: (n) => <>رجعت <bdi>{n}</bdi> مرات</> },
  { id: 'devices', name: 'جهازان معًا', short: 'جهازان' },
]
const used = (id: BenefitId) => MATCHES.filter((m) => m[id] > 0).length
const sum = (id: BenefitId) => MATCHES.reduce((s, m) => s + m[id], 0)
// Sorted by use: the eye reads the list as a ranking
const RANKED = [...BENEFITS].sort((a, b) => used(b.id) - used(a.id))

const UNTRIED: { icon: IconName; name: string; promise: string }[] = [
  { icon: 'split', name: 'مباراتان في شاشة', promise: 'جرّبها في مباراة قادمة' },
  { icon: 'volume-full', name: 'راديو ثمانية', promise: 'حمّل التطبيق' },
]

type View = 'meters' | 'tiles' | 'matrix'
const VIEWS: { id: View; name: string; line: string; why: string }[] = [
  { id: 'meters', name: 'قائمة مقاييس', line: 'اسم وشريط ورقم لكل ميزة, مرتّبة من الأكثر استخدامًا.', why: 'الأسهل مقارنةً: وحدة واحدة وأشرطة على خط واحد' },
  { id: 'tiles', name: 'بلاطات موحّدة', line: 'كل بلاطة: الاسم, ثم الرقم, ثم ثماني خانات بعدد مبارياته.', why: 'شكل البلاطات الذي أحببته, بقراءة واحدة في كل بلاطة' },
  { id: 'matrix', name: 'مصفوفة المباريات', line: 'مبارياته صفوفًا والمزايا أعمدة: أين استخدم كل ميزة.', why: 'الأغنى: يرى مبارياته نفسها لا أرقامًا فقط' },
]

export default function ThmTrialViz() {
  const [view, setView] = useState<View>('meters')
  return (
    <Stage width={940} height={952} compact={{ below: 940, width: 420, height: 1010 }} interactive specimen className="ttb ttl ttz">
      {(_s, _rect, layout) => (
        <div className="ttb-stage" data-layout={layout}>
          <div className="ttb-pick" role="radiogroup" aria-label="طريقة العرض">
            {VIEWS.map((v, i) => (
              <div key={v.id} className="ttb-opt" data-on={view === v.id || undefined} {...tap(() => setView(v.id))} role="radio" aria-checked={view === v.id}>
                <span className="ttb-opt__n"><bdi>{i + 1}</bdi></span>
                <span className="ttb-opt__text">
                  <span className="ttb-opt__name">{v.name}</span>
                  <span className="ttb-opt__line">{v.line}</span>
                  <span className="ttb-opt__path">{v.why}</span>
                </span>
              </div>
            ))}
          </div>
          <Phone width={400} dark className="ttb-phone">
            <div className="ttb-app">
              <div className="ttb-scroll" key={view}>
                <div className="ttl-safe" />
                <NavBar variant="large" title="عبدالرحمن" subtitle={<>مشترك منذ <bdi>6</bdi> سبتمبر <bdi>2026</bdi></>} />
                <div className="ttz-body">
                  <Hero />
                  {view === 'meters' && <Meters />}
                  {view === 'tiles' && <Tiles />}
                  {view === 'matrix' && <Matrix />}
                  <Untried />
                </div>
              </div>
              <div className="ttb-foot ttl-foot" aria-hidden>
                <span className="thm-btn" data-variant="tertiary" data-size="lg">إدارة الاشتراك</span>
              </div>
            </div>
          </Phone>
        </div>
      )}
    </Stage>
  )
}

/** The hero: one big figure, one supporting figure beside it, labels above both. */
function Hero() {
  return (
    <div className="ttz-hero">
      <span className="ttz-kpi">
        <span className="ttz-label">شاهدت في التجربة</span>
        <span className="ttz-fig"><bdi className="ttz-fig__n" data-size="hero">{TOTAL}</bdi><span className="ttz-fig__u">مباريات</span></span>
      </span>
      <span className="ttz-kpi">
        <span className="ttz-label">بلا إعلانات</span>
        <span className="ttz-fig"><bdi className="ttz-fig__n">12</bdi><span className="ttz-fig__u">ساعة</span></span>
      </span>
    </div>
  )
}

function Head({ title, line }: { title: string; line: string }) {
  return (
    <div className="ttz-head">
      <span className="ttz-head__title">{title}</span>
      <span className="ttz-head__line">{line}</span>
    </div>
  )
}

/** 1. A meter list: the name and the figure on one line, the bar under them, all bars on one scale. */
function Meters() {
  return (
    <section className="ttz-block">
      <Head title="في مبارياتك الثماني" line="في كم مباراة استخدمت كل ميزة" />
      <div className="ttz-card">
        {RANKED.map((b) => {
          const n = used(b.id)
          return (
            <div key={b.id} className="ttz-meter">
              <span className="ttz-meter__name">{b.name}</span>
              <span className="ttz-meter__fig"><bdi>{n}</bdi> من <bdi>{TOTAL}</bdi></span>
              <span className="ttz-bar" role="img" aria-label={`${n} من ${TOTAL}`}><span style={{ width: `${(n / TOTAL) * 100}%` }} /></span>
              {b.detail && <span className="ttz-meter__detail">{b.detail(sum(b.id))}</span>}
            </div>
          )
        })}
      </div>
    </section>
  )
}

/** 2. Uniform stat tiles: label, value, then the same eight-segment meter in every tile. */
function Tiles() {
  return (
    <section className="ttz-block">
      <Head title="في مبارياتك الثماني" line="في كم مباراة استخدمت كل ميزة" />
      <div className="ttz-grid">
        {RANKED.map((b) => {
          const n = used(b.id)
          return (
            <div key={b.id} className="ttz-tile">
              <span className="ttz-label">{b.name}</span>
              <span className="ttz-fig"><bdi className="ttz-fig__n">{n}</bdi><span className="ttz-fig__u">من <bdi>{TOTAL}</bdi> مباريات</span></span>
              <span className="ttz-segs" role="img" aria-label={`${n} من ${TOTAL}`}>
                {MATCHES.map((_, i) => <span key={i} data-on={i < n || undefined} />)}
              </span>
              <span className="ttz-tile__detail">{b.detail ? b.detail(sum(b.id)) : ' '}</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}

/** 3. His matches as rows, the benefits as columns; a column total closes each. */
function Matrix() {
  return (
    <section className="ttz-block">
      <Head title="مبارياتك الثماني" line="كل صف مباراة, وكل نقطة ميزة استخدمتها فيها" />
      <div className="ttz-card ttz-matrix">
        <div className="ttz-mrow ttz-mrow--head">
          <span className="ttz-mrow__lead" />
          {BENEFITS.map((b) => <span key={b.id} className="ttz-mcol">{b.short}</span>)}
        </div>
        {MATCHES.map((m, i) => (
          <div key={i} className="ttz-mrow">
            <span className="ttz-mrow__lead"><img src={club(m.home).src} alt="" /><img src={club(m.away).src} alt="" /></span>
            {BENEFITS.map((b) => (
              <span key={b.id} className="ttz-mcell">
                <span className="ttz-dot" data-on={m[b.id] > 0 || undefined}>{m[b.id] > 1 ? <bdi>{m[b.id]}</bdi> : null}</span>
              </span>
            ))}
          </div>
        ))}
        <div className="ttz-mrow ttz-mrow--foot">
          <span className="ttz-mrow__lead">المجموع</span>
          {BENEFITS.map((b) => <bdi key={b.id} className="ttz-mcol ttz-mcol--n">{used(b.id)}</bdi>)}
        </div>
      </div>
      <span className="ttz-key"><span className="ttz-dot" data-on /> استخدمتها <span className="ttz-dot" data-on><bdi>3</bdi></span> عدد المرات <span className="ttz-dot" /> لم تستخدمها</span>
    </section>
  )
}

function Untried() {
  return (
    <section className="ttz-block">
      <Head title="لم تجرّبها بعد" line="ضمن باقتك, وتنتظرك" />
      <div className="ttz-card ttz-untried">
        {UNTRIED.map((u) => (
          <div key={u.name} className="ttz-urow">
            <Icon name={u.icon} size={20} />
            <span className="ttz-urow__name">{u.name}</span>
            <span className="ttz-urow__promise">{u.promise}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
