import { useEffect, useState, type ReactNode } from 'react'
import { Icon, Phone, Stage, tap, type IconName } from '../../kit'
import { NavBar } from '../../kit/tds/mobile'
import '../thm-trial-benefits/benefits.css'
import '../thm-trial-tiles/tiles.css'
import '../thm-trial-viz/viz.css'
import './wrapped.css'

// The usage tiles, now saying how much he enjoyed each benefit, not "N of 8":
// hours in 4K, moments he went back to, replays. Each tile keeps its icon.
// Four iterations, the last ones in the spirit of a year-in-review "Wrapped":
//   icons    icon, label, the amount, and when he enjoyed it across his matches
//   wrapped  the amount set large in Thmanyah Serif Display, read as a sentence
//   spotlight  his most enjoyed benefit leads; the rest support it
//   story    the same tiles, and a full-screen story of his trial behind the hero
// One table of his eight matches drives every figure.

type BenefitId = 'k4' | 'hdr' | 'voice' | 'events' | 'rewind' | 'devices'
type Noun = 'hour' | 'moment' | 'replay'
const FORMS: Record<Noun, [string, string, string, string]> = {
  hour: ['ساعة', 'ساعتان', 'ساعات', 'ساعة'],
  moment: ['لحظة', 'لحظتان', 'لحظات', 'لحظة'],
  replay: ['لقطة', 'لقطتان', 'لقطات', 'لقطة'],
}
const unit = (n: number, noun: Noun) => FORMS[noun][n === 1 ? 0 : n === 2 ? 1 : n <= 10 ? 2 : 3]

// Per match, in the order he watched them: hours for time-based benefits, a count for the rest
type Benefit = { id: BenefitId; name: ReactNode; mark: IconName | 'badge'; badge?: string; noun: Noun; perMatch: number[]; sentence: ReactNode; story: ReactNode }
const BENEFITS: Benefit[] = [
  { id: 'k4', name: <>دقة <bdi>4K</bdi></>, mark: 'badge', badge: '4K', noun: 'hour', perMatch: [1.5, 0, 1.5, 1, 0, 1.5, 2, 1.5], sentence: <>بدقة <bdi>4K</bdi></>, story: <>من مبارياتك كانت بدقة <bdi>4K</bdi>: كل لاعب في مكانه وكل تفصيلة واضحة.</> },
  { id: 'voice', name: 'اختيار التعليق', mark: 'mic', noun: 'hour', perMatch: [1.5, 0, 1.5, 0, 1, 1.5, 0, 1.5], sentence: 'بالتعليق الذي اخترته', story: 'مع المعلّق الذي اخترته, وأكثرها مع فارس عوض.' },
  { id: 'hdr', name: <>ألوان <bdi>HDR</bdi></>, mark: 'badge', badge: 'HDR', noun: 'hour', perMatch: [1.5, 0, 1.5, 0, 0, 1.5, 0, 1.5], sentence: <>بألوان <bdi>HDR</bdi></>, story: <>بألوان <bdi>HDR</bdi>: الملعب كما لو كنت في المدرج.</> },
  { id: 'devices', name: 'جهازان معًا', mark: 'devices', noun: 'hour', perMatch: [0, 1.5, 0, 0, 1, 0, 1.5, 0], sentence: 'على جهازين معًا', story: 'شاهد فيها حسابك على جهازين في الوقت نفسه.' },
  { id: 'events', name: 'أحداث المباراة', mark: 'goal', noun: 'moment', perMatch: [2, 0, 3, 1, 2, 2, 3, 1], sentence: 'رجعت إليها من شريط المشغّل', story: 'قفزت إليها مباشرة من شريط المشغّل, أغلبها أهداف.' },
  { id: 'rewind', name: 'الرجوع في البث', mark: 'rewind-15', noun: 'replay', perMatch: [0, 0, 3, 0, 0, 2, 4, 0], sentence: 'أعدتها وأنت تشاهد مباشرة', story: 'أعدتها أثناء البث المباشر, ثم رجعت للحظة الحالية.' },
]
const total = (b: Benefit) => b.perMatch.reduce((s, x) => s + x, 0)
const MATCHES = 8
const HOURS = 12
// Most enjoyed first; hours outrank counts only within their own kind, so keep the authored order
const SPOT = BENEFITS[0]

type Iteration = 'icons' | 'wrapped' | 'spotlight' | 'story'
const ITERATIONS: { id: Iteration; name: string; line: string; why: string }[] = [
  { id: 'icons', name: 'أيقونة ورقم ومتى', line: 'الأيقونة, ثم الاسم, ثم ما استمتع به, وتحتها مبارياته الثماني بالترتيب.', why: 'يرى الكمية ويرى متى استمتع بها' },
  { id: 'wrapped', name: 'ملخّص بخط ثمانية', line: 'الرقم كبيرًا بخط ثمانية للعناوين, ويُقرأ جملة: «9 ساعات بدقة 4K».', why: 'روح «الملخّص السنوي» داخل البطاقات' },
  { id: 'spotlight', name: 'الأبرز أولًا', line: 'أكثر ميزة استمتع بها في بطاقة كبيرة بجملتها, والبقية تحتها.', why: 'قصة واحدة واضحة بدل ستة أرقام متساوية' },
  { id: 'story', name: 'قصة تجربتك', line: 'نفس البطاقات, وفي الأعلى «شاهد ملخّص تجربتك» يفتح قصة بملء الشاشة.', why: 'لحظة تُشارَك, مثل ملخّص سبوتيفاي' },
]

export default function ThmTrialWrapped() {
  const [it, setIt] = useState<Iteration>('icons')
  return (
    <Stage width={940} height={952} compact={{ below: 940, width: 420, height: 1010 }} interactive specimen className="ttb ttl ttz ttw">
      {(_s, _rect, layout) => (
        <div className="ttb-stage" data-layout={layout}>
          <div className="ttb-pick" role="radiogroup" aria-label="النسخة">
            {ITERATIONS.map((x, i) => (
              <div key={x.id} className="ttb-opt" data-on={it === x.id || undefined} {...tap(() => setIt(x.id))} role="radio" aria-checked={it === x.id}>
                <span className="ttb-opt__n"><bdi>{i + 1}</bdi></span>
                <span className="ttb-opt__text">
                  <span className="ttb-opt__name">{x.name}</span>
                  <span className="ttb-opt__line">{x.line}</span>
                  <span className="ttb-opt__path">{x.why}</span>
                </span>
              </div>
            ))}
          </div>
          <Phone width={400} dark className="ttb-phone">
            <App key={it} it={it} />
          </Phone>
        </div>
      )}
    </Stage>
  )
}

function App({ it }: { it: Iteration }) {
  const [story, setStory] = useState(false)
  return (
    <div className="ttb-app">
      <div className="ttb-scroll">
        <div className="ttl-safe" />
        <NavBar variant="large" title="عبدالرحمن" subtitle={<>مشترك منذ <bdi>6</bdi> سبتمبر <bdi>2026</bdi></>} />
        <div className="ttz-body">
          <div className="ttz-hero ttw-hero">
            <span className="ttz-kpi">
              <span className="ttz-label">شاهدت في التجربة</span>
              <span className="ttz-fig"><bdi className="ttz-fig__n" data-size="hero">{MATCHES}</bdi><span className="ttz-fig__u">مباريات</span></span>
            </span>
            <span className="ttz-kpi">
              <span className="ttz-label">بلا إعلانات</span>
              <span className="ttz-fig"><bdi className="ttz-fig__n">{HOURS}</bdi><span className="ttz-fig__u">ساعة</span></span>
            </span>
            {it === 'story' && <span className="thm-btn ttw-play" data-size="sm" {...tap(() => setStory(true))}><Icon name="play" size={16} />شاهد ملخّص تجربتك</span>}
          </div>

          <section className="ttz-block">
            <div className="ttz-head">
              <span className="ttz-head__title">ما استمتعت به</span>
              <span className="ttz-head__line">من مزايا باقتك, خلال تجربتك</span>
            </div>
            {it === 'spotlight' ? <Spotlight /> : (
              <div className="ttz-grid">
                {BENEFITS.map((b) => (it === 'wrapped' ? <WrappedTile key={b.id} b={b} /> : <IconTile key={b.id} b={b} />))}
              </div>
            )}
          </section>

          <section className="ttz-block">
            <div className="ttz-head">
              <span className="ttz-head__title">لم تجرّبها بعد</span>
              <span className="ttz-head__line">ضمن باقتك, وتنتظرك</span>
            </div>
            <div className="ttz-card ttz-untried">
              {[{ icon: 'split' as IconName, name: 'مباراتان في شاشة', promise: 'جرّبها في مباراة قادمة' }, { icon: 'volume-full' as IconName, name: 'راديو ثمانية', promise: 'حمّل التطبيق' }].map((u) => (
                <div key={u.name} className="ttz-urow"><Icon name={u.icon} size={20} /><span className="ttz-urow__name">{u.name}</span><span className="ttz-urow__promise">{u.promise}</span></div>
              ))}
            </div>
          </section>
        </div>
      </div>
      <div className="ttb-foot ttl-foot" aria-hidden>
        <span className="thm-btn" data-variant="tertiary" data-size="lg">إدارة الاشتراك</span>
      </div>
      {story && <Story onClose={() => setStory(false)} />}
    </div>
  )
}

/** The benefit's mark: a house glyph, or an outlined format badge (4K, HDR), both 24 tall. */
function Mark({ b, size = 24 }: { b: Benefit; size?: number }) {
  return b.mark === 'badge'
    ? <bdi className="ttw-badge" style={{ height: size, fontSize: size * 0.46 }}>{b.badge}</bdi>
    : <Icon name={b.mark} size={size} className="ttw-glyph" />
}

/** When he enjoyed it: one bar per match, in the order he watched (time runs left to right). */
function Matches({ b, tall }: { b: Benefit; tall?: boolean }) {
  const max = Math.max(...b.perMatch)
  return (
    <span className="ttw-bars" data-tall={tall || undefined} dir="ltr" role="img" aria-label="حسب المباراة">
      {b.perMatch.map((x, i) => <span key={i} data-zero={x === 0 || undefined} style={{ height: x ? `${(x / max) * 100}%` : undefined }} />)}
    </span>
  )
}

const Amount = ({ b, className }: { b: Benefit; className?: string }) => {
  const n = total(b)
  return <span className={`ttz-fig ${className ?? ''}`}><bdi className="ttz-fig__n">{n}</bdi><span className="ttz-fig__u">{unit(n, b.noun)}</span></span>
}

function IconTile({ b }: { b: Benefit }) {
  return (
    <div className="ttz-tile ttw-tile">
      <Mark b={b} />
      <span className="ttz-label">{b.name}</span>
      <Amount b={b} />
      <Matches b={b} />
    </div>
  )
}

function WrappedTile({ b }: { b: Benefit }) {
  const n = total(b)
  return (
    <div className="ttz-tile ttw-tile ttw-wrapped">
      <Mark b={b} />
      <bdi className="ttw-serif">{n}</bdi>
      <span className="ttw-sentence"><b>{unit(n, b.noun)}</b> {b.sentence}</span>
    </div>
  )
}

function Spotlight() {
  const rest = BENEFITS.slice(1)
  const n = total(SPOT)
  return (
    <div className="ttw-spot">
      <div className="ttz-tile ttw-tile ttw-lead">
        <span className="ttw-lead__top"><Mark b={SPOT} size={28} /><span className="ttw-kicker">أكثر ما استمتعت به</span></span>
        <span className="ttw-lead__fig"><bdi className="ttw-serif">{n}</bdi><span className="ttw-sentence"><b>{unit(n, SPOT.noun)}</b> {SPOT.story}</span></span>
        <Matches b={SPOT} tall />
      </div>
      <div className="ttz-grid">
        {rest.map((b) => (
          <div key={b.id} className="ttz-tile ttw-tile ttw-small">
            <span className="ttw-small__top"><Mark b={b} size={20} /><span className="ttz-label">{b.name}</span></span>
            <Amount b={b} />
          </div>
        ))}
      </div>
    </div>
  )
}

/** A full-screen story of the trial: one card per benefit, tap to move, it advances on its own. */
function Story({ onClose }: { onClose: () => void }) {
  const cards = BENEFITS.length + 1
  const [at, setAt] = useState(0)
  useEffect(() => {
    const t = window.setTimeout(() => (at < cards - 1 ? setAt(at + 1) : onClose()), 4200)
    return () => window.clearTimeout(t)
  }, [at, cards, onClose])
  const b = at > 0 ? BENEFITS[at - 1] : null
  return (
    <div className="ttw-story" role="dialog" aria-label="ملخّص تجربتك">
      <div className="ttw-story__segs">
        {Array.from({ length: cards }, (_, i) => <span key={i}><i data-state={i < at ? 'done' : i === at ? 'now' : undefined} key={i === at ? `now${at}` : i} /></span>)}
      </div>
      <span className="ttw-story__close" {...tap(onClose, 'إغلاق')}><Icon name="close" size={20} /></span>
      <div className="ttw-story__card" key={at}>
        {b ? (
          <>
            <Mark b={b} size={44} />
            <bdi className="ttw-story__n">{total(b)}</bdi>
            <span className="ttw-story__unit">{unit(total(b), b.noun)}</span>
            <span className="ttw-story__line">{b.story}</span>
            <Matches b={b} tall />
          </>
        ) : (
          <>
            <span className="ttw-story__kicker">تجربتك حتى الآن</span>
            <bdi className="ttw-story__n">{MATCHES}</bdi>
            <span className="ttw-story__unit">مباريات</span>
            <span className="ttw-story__line">في <bdi>{HOURS}</bdi> ساعة بلا إعلان واحد. وهذا ما استمتعت به فيها.</span>
          </>
        )}
      </div>
      <span className="ttw-story__prev" {...tap(() => setAt((a) => Math.max(0, a - 1)), 'السابق')} />
      <span className="ttw-story__next" {...tap(() => (at < cards - 1 ? setAt(at + 1) : onClose()), 'التالي')} />
    </div>
  )
}
