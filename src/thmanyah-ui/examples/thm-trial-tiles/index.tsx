import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { Icon, NavItem, OptionItem, Phone, PlaybackTag, PlayerBar, Stage, StatusBadge, Toast, UserInfo, tap, useSteps, type IconName } from '../../kit'
import { NavBar, Sheet, SheetActions, SheetTop } from '../../kit/tds/mobile'
import { club } from '../../assets/thmanyah'
import { Line, TrialRail } from '../thm-trial-benefits'
import '../thm-trial-final/final.css'
import './tiles.css'

// «اشتراك ثمانية» as a bento of icon tiles, with its edge cases as states.
// Pick a state beside the phone; each restarts on «حسابي».
//
// The tile system: icon (top, at the start), name, then one of three values:
//   a number with its unit (the benefit was used)
//   a short promise of what it does (not tried yet): never a negative
//   «في الباقة المميزة» with the gold seal (the plan doesn't include it)
// Every tile opens its benefit's demo sheet, built after the landing page's
// mobile feature cards: the demo clip, the mark, a heading, one paragraph.
//
// The states:
//   active  the trial, well used
//   zero    nothing watched yet: no zeros, an invitation and the days left
//   low     one match: the numbers 1 and 2 take their own Arabic forms
//   heavy   a long-time subscriber: three- and four-digit numbers
//   basic   the basic plan: four benefits belong to the premium plan
//   ended   the subscription ended: what it gave, and the way back

export type StateId = 'active' | 'zero' | 'low' | 'heavy' | 'basic' | 'ended'
export type Page = 'account' | 'hub' | 'manage'
type Noun = 'match' | 'event' | 'time' | 'hour'
type Value = { n: number; noun: Noun } | 'new' | 'locked'

// Arabic counts: one, two, three to ten and eleven up each take their own form
const FORMS: Record<Noun, [string, string, string, string]> = {
  match: ['مباراة', 'مباراتان', 'مباريات', 'مباراة'],
  event: ['حدث', 'حدثان', 'أحداث', 'حدثًا'],
  time: ['مرة', 'مرتان', 'مرات', 'مرة'],
  hour: ['ساعة', 'ساعتان', 'ساعات', 'ساعة'],
}
const unit = (n: number, noun: Noun) => FORMS[noun][n === 1 ? 0 : n === 2 ? 1 : n <= 10 ? 2 : 3]
const fmt = (n: number) => n.toLocaleString('en-US')
// «في ...» takes the genitive, and one and two drop their digit: في ساعة واحدة, في ساعتين
const inHours = (n: number): ReactNode => (n === 1 ? 'في ساعة واحدة' : n === 2 ? 'في ساعتين' : <>في <bdi>{fmt(n)}</bdi> {unit(n, 'hour')}</>)

// The eight benefits: a fill-drawn house glyph each, and the promise shown
// while the benefit is still untried
const TILES: { id: string; icon: IconName; name: ReactNode; promise: string }[] = [
  { id: '4k', icon: 'quality', name: <>دقة <bdi>4K</bdi></>, promise: 'في كل مباريات روشن' },
  { id: 'hdr', icon: 'tv', name: <>ألوان <bdi>HDR</bdi></>, promise: 'في المباريات المباشرة' },
  { id: 'voice', icon: 'mic', name: 'اختيار التعليق', promise: 'معلّقك أو صوت الملعب' },
  { id: 'events', icon: 'goal', name: 'أحداث المباراة', promise: 'انتقل لأهم اللحظات' },
  { id: 'rewind', icon: 'rewind-15', name: 'الرجوع في البث', promise: 'أعد أي لقطة مباشرة' },
  { id: 'devices', icon: 'devices', name: 'جهازان معًا', promise: 'شاهد على جهازين' },
  { id: 'multi', icon: 'split', name: 'مباراتان في شاشة', promise: 'جرّبها في مباراة قادمة' },
  { id: 'radio', icon: 'volume-full', name: 'راديو ثمانية', promise: 'حمّل التطبيق' },
]
// Each benefit's sheet: the landing page's heading and paragraph for it
// (Figma «صفحة هبوط الاشتراك», mobile cards). Rewind and radio have no card
// there; theirs are written to match.
export const COPY: Record<string, { head: ReactNode; body: string }> = {
  '4k': { head: <>جودة قصوى حتى <bdi>4K</bdi> بدقة <bdi>2160P</bdi></>, body: 'شاهد جميع مباريات دوري روشن بدقة 4K, على الشاشات والأجهزة المتوافقة.' },
  hdr: { head: <>صورة أوضح وألوان أعمق بتقنية <bdi>HDR</bdi></>, body: 'تجربة مشاهدة استثنائية نقدمها لك بتقنية HDR في المباريات المباشرة.' },
  voice: { head: 'الاختيار بين صوت المعلّق أو أجواء الملعب', body: 'اختر بين الاستماع لصوت المعلق وأجواء الملعب أو الاكتفاء بأجواء الملعب حسب تفضيلك.' },
  events: { head: 'تجربة المسبار: راجع أحداث المباراة', body: 'ارجع لما فاتك, وانتقل لأهم أحداث المباراة مباشرة من شريط المشغّل أو قائمة الأحداث, دون مغادرة المشاهدة.' },
  rewind: { head: 'ارجع في البث المباشر متى أردت', body: 'أعد أي لقطة أثناء البث المباشر, ثم عد إلى اللحظة الحالية بضغطة واحدة.' },
  devices: { head: 'جهازان في الوقت نفسه!', body: 'تابع المباريات على جهازين في نفس الوقت وبنفس الاشتراك.' },
  multi: { head: 'مشاهدة مباراتين في الوقت نفسه!', body: 'شاهد أكثر من مباراة في الوقت نفسه على شاشة الجوال أو الجهاز اللوحي دون الحاجة للتنقّل بين المباريات. على الأجهزة المدعومة فقط.' },
  radio: { head: 'راديو ثمانية ضمن باقتك', body: 'اشتراك تطبيق «راديو ثمانية» ضمن الباقة المميزة. حمّل التطبيق وادخل بحسابك نفسه.' },
}

// What makes a sheet his. Not his name: his own history, shown as itself.
// Each used benefit gets a headline that says something true about how he
// watches (a preference, a habit, a share), and under it the evidence in
// the product's own terms: the matches he watched, with their crests; the
// voices he picked, with how often; the kinds of event he jumps to; his own
// two devices. Illustrative, like every number here.
type ClubId = Parameters<typeof club>[0]
type Watched = { home: ClubId; away: ClubId; k4: boolean; hdr: boolean; rewinds: number }
const HISTORY: Watched[] = [
  { home: 'al-hilal', away: 'al-fateh', k4: true, hdr: true, rewinds: 0 },
  { home: 'al-ahli', away: 'al-taawoun', k4: false, hdr: false, rewinds: 0 },
  { home: 'al-ittihad', away: 'al-shabab', k4: true, hdr: true, rewinds: 3 },
  { home: 'al-nassr', away: 'al-ettifaq', k4: true, hdr: false, rewinds: 0 },
  { home: 'al-qadsiah', away: 'al-khaleej', k4: false, hdr: false, rewinds: 0 },
  { home: 'al-hilal', away: 'damac', k4: true, hdr: true, rewinds: 2 },
  { home: 'al-ahli', away: 'al-riyadh', k4: true, hdr: false, rewinds: 4 },
  { home: 'al-ittihad', away: 'al-fayha', k4: true, hdr: true, rewinds: 0 },
]
const MY_VOICES: { name: string; matches: number }[] = [
  { name: 'فارس عوض', matches: 3 },
  { name: 'صوت الملعب', matches: 2 },
  { name: 'مشاري القرني ومناف أبو شقير', matches: 0 },
]
const MY_EVENTS: { kind: string; n: number }[] = [{ kind: 'أهداف', n: 9 }, { kind: 'فرص خطيرة', n: 3 }, { kind: 'بطاقات', n: 2 }]
const MY_DEVICES: { icon: IconName; name: string; where: string }[] = [
  { icon: 'tv', name: 'Apple TV', where: 'الشاشة الكبيرة' },
  { icon: 'mobile', name: 'iPhone 15', where: 'معك أينما كنت' },
]
// States whose history is the one above
const HAS_HISTORY: StateId[] = ['active', 'basic', 'ended']

// In running text one and two drop their digit: مباراة واحدة, مباراتان
const count = (n: number, noun: Noun): ReactNode => (n === 1 ? `${FORMS[noun][0]} واحدة` : n === 2 ? FORMS[noun][1] : <><bdi>{fmt(n)}</bdi> {unit(n, noun)}</>)

const Pair = ({ m, off }: { m: Watched; off?: boolean }) => (
  <span className="ttl-pair" data-off={off || undefined}><img src={club(m.home).src} alt="" /><img src={club(m.away).src} alt="" /></span>
)

/** The headline and the evidence for one used benefit, from his history. */
function Mine({ id }: { id: string }) {
  if (id === '4k' || id === 'hdr') {
    const key = id === '4k' ? 'k4' : 'hdr'
    const n = HISTORY.filter((m) => m[key]).length
    return (
      <>
        <span className="ttl-demo__head">
          {id === '4k' ? <><bdi>{n}</bdi> من مبارياتك الـ<bdi>{HISTORY.length}</bdi> كانت بدقة <bdi>4K</bdi></> : <>نصف مبارياتك شاهدتها بألوان <bdi>HDR</bdi></>}
        </span>
        <span className="ttl-pairs">{HISTORY.map((m, i) => <Pair key={i} m={m} off={!m[key]} />)}</span>
      </>
    )
  }
  if (id === 'voice') {
    const max = Math.max(...MY_VOICES.map((v) => v.matches))
    return (
      <>
        <span className="ttl-demo__head">تفضّل تعليق فارس عوض</span>
        <span className="ttl-rows">
          {MY_VOICES.map((v) => (
            <span key={v.name} className="ttl-row" data-zero={v.matches === 0 || undefined}>
              <span className="ttl-row__name">{v.name}</span>
              <span className="ttl-row__bar"><span style={{ width: `${(v.matches / max) * 100}%` }} /></span>
              <span className="ttl-row__n">{v.matches ? count(v.matches, 'match') : 'لم تسمعهما بعد'}</span>
            </span>
          ))}
        </span>
      </>
    )
  }
  if (id === 'events') {
    const max = Math.max(...MY_EVENTS.map((e) => e.n))
    return (
      <>
        <span className="ttl-demo__head">أكثر ما تعود إليه: الأهداف</span>
        <span className="ttl-rows">
          {MY_EVENTS.map((e) => (
            <span key={e.kind} className="ttl-row">
              <span className="ttl-row__name">{e.kind}</span>
              <span className="ttl-row__bar"><span style={{ width: `${(e.n / max) * 100}%` }} /></span>
              <span className="ttl-row__n"><bdi>{e.n}</bdi></span>
            </span>
          ))}
        </span>
      </>
    )
  }
  if (id === 'rewind') {
    const top = HISTORY.filter((m) => m.rewinds).sort((a, b) => b.rewinds - a.rewinds)
    return (
      <>
        <span className="ttl-demo__head">أعدت لقطات <bdi>{top.length}</bdi> مباريات</span>
        <span className="ttl-rows">
          {top.map((m, i) => (
            <span key={i} className="ttl-row">
              <span className="ttl-row__name"><Pair m={m} />{club(m.home).nameAr} ضد {club(m.away).nameAr}</span>
              <span className="ttl-row__n">{count(m.rewinds, 'time')}</span>
            </span>
          ))}
        </span>
      </>
    )
  }
  if (id === 'devices') {
    return (
      <>
        <span className="ttl-demo__head">جهازاك يعملان معًا</span>
        <span className="ttl-rows">
          {MY_DEVICES.map((d) => (
            <span key={d.name} className="ttl-row">
              <span className="ttl-row__name"><Icon name={d.icon} size={20} /><bdi>{d.name}</bdi></span>
              <span className="ttl-row__n">{d.where}</span>
            </span>
          ))}
        </span>
      </>
    )
  }
  return null
}

// With no history to show, the count itself, said plainly
const plain = (id: string, v: { n: number; noun: Noun }): ReactNode => {
  const n = <><bdi>{fmt(v.n)}</bdi> {unit(v.n, v.noun)}</>
  if (id === '4k') return <>شاهدت {n} بدقة <bdi>4K</bdi></>
  if (id === 'hdr') return <>شاهدت {n} بألوان <bdi>HDR</bdi></>
  if (id === 'voice') return <>اخترت التعليق في {n}</>
  if (id === 'events') return <>انتقلت إلى {n} في مبارياتك</>
  if (id === 'rewind') return <>رجعت في البث {n}</>
  if (id === 'devices') return <>شاهدت {n} على جهازين معًا</>
  if (id === 'multi') return <>شاهدت مباراتين معًا في {n}</>
  return <>استمعت {n} في راديو ثمانية</>
}

export type State = {
  id: StateId
  name: string
  line: string
  since: ReactNode
  /** Matches and hours watched; left out, nothing was watched. */
  watched?: { matches: number; hours: number }
  values: Record<string, Value>
  foot: string
}
const m = (n: number): Value => ({ n, noun: 'match' })
export const STATES: State[] = [
  {
    id: 'active', name: 'تجربة نشطة', line: 'الحالة التي صمّمنا عليها: شاهد 8 مباريات واستخدم ست مزايا.',
    since: <>مشترك منذ <bdi>6</bdi> سبتمبر <bdi>2026</bdi></>, watched: { matches: 8, hours: 12 },
    values: { '4k': m(6), hdr: m(4), voice: m(5), events: { n: 14, noun: 'event' }, rewind: { n: 9, noun: 'time' }, devices: m(3), multi: 'new', radio: 'new' }, foot: 'إدارة الاشتراك',
  },
  {
    id: 'zero', name: 'لم يستخدم شيئًا', line: 'لا أصفار: دعوة للمشاهدة والأيام الباقية, والبلاطات تعد بما تفعله.',
    since: <>مشترك منذ <bdi>6</bdi> سبتمبر <bdi>2026</bdi></>,
    values: { '4k': 'new', hdr: 'new', voice: 'new', events: 'new', rewind: 'new', devices: 'new', multi: 'new', radio: 'new' }, foot: 'إدارة الاشتراك',
  },
  {
    id: 'low', name: 'مباراة واحدة', line: 'العددان 1 و2 لهما صيغتان: مباراة, حدثان, ساعتان.',
    since: <>مشترك منذ <bdi>6</bdi> سبتمبر <bdi>2026</bdi></>, watched: { matches: 1, hours: 2 },
    values: { '4k': m(1), hdr: 'new', voice: m(1), events: { n: 2, noun: 'event' }, rewind: 'new', devices: 'new', multi: 'new', radio: 'new' }, foot: 'إدارة الاشتراك',
  },
  {
    id: 'heavy', name: 'مشترك قديم', line: 'أرقام من ثلاث وأربع خانات: هل تبقى في سطر واحد؟',
    since: <>مشترك منذ <bdi>14</bdi> أغسطس <bdi>2025</bdi></>, watched: { matches: 148, hours: 312 },
    values: { '4k': m(131), hdr: m(96), voice: m(120), events: { n: 1240, noun: 'event' }, rewind: { n: 486, noun: 'time' }, devices: m(37), multi: m(12), radio: { n: 58, noun: 'hour' } }, foot: 'إدارة الاشتراك',
  },
  {
    id: 'basic', name: 'الباقة الأساسية', line: 'أربع مزايا ليست في باقته: تظهر بختم المميزة وتفتح ورقة الترقية.',
    since: <>مشترك منذ <bdi>6</bdi> سبتمبر <bdi>2026</bdi></>, watched: { matches: 8, hours: 12 },
    values: { '4k': 'locked', hdr: 'locked', voice: m(5), events: { n: 14, noun: 'event' }, rewind: { n: 9, noun: 'time' }, devices: 'locked', multi: 'new', radio: 'locked' }, foot: 'إدارة الاشتراك',
  },
  {
    id: 'ended', name: 'اشتراك منتهٍ', line: 'يبقى ما حصل عليه ظاهرًا, والزر الأخضر يعيده للاشتراك.',
    since: <>انتهى اشتراكك في <bdi>20</bdi> سبتمبر <bdi>2026</bdi></>, watched: { matches: 8, hours: 12 },
    values: { '4k': m(6), hdr: m(4), voice: m(5), events: { n: 14, noun: 'event' }, rewind: { n: 9, noun: 'time' }, devices: m(3), multi: 'new', radio: 'new' }, foot: 'اشترك من جديد',
  },
]

export default function ThmTrialTiles() {
  const [state, setState] = useState<StateId>('active')
  return (
    <Stage width={940} height={952} compact={{ below: 940, width: 420, height: 1010 }} interactive specimen className="ttb ttf ttl">
      {(_s, _rect, stage) => (
        <div className="ttb-stage" data-layout={stage}>
          <div className="ttb-pick" role="radiogroup" aria-label="الحالة">
            {STATES.map((s, i) => (
              <div key={s.id} className="ttb-opt ttl-opt" data-on={state === s.id || undefined} {...tap(() => setState(s.id))} role="radio" aria-checked={state === s.id}>
                <span className="ttb-opt__n"><bdi>{i + 1}</bdi></span>
                <span className="ttb-opt__text">
                  <span className="ttb-opt__name">{s.name}</span>
                  <span className="ttb-opt__line">{s.line}</span>
                </span>
              </div>
            ))}
          </div>
          <Phone width={400} dark className="ttb-phone">
            <App key={state} s={STATES.find((x) => x.id === state)!} />
          </Phone>
        </div>
      )}
    </Stage>
  )
}

export function App({ s, initialPage = 'account', initialSheet = null, initialCancel = false }: { s: State; initialPage?: Page; initialSheet?: string | null; initialCancel?: boolean }) {
  const steps = useSteps()
  const [page, setPage] = useState<Page>(initialPage)
  const [sheet, setSheet] = useState<string | null>(initialSheet)
  const [cancel, setCancel] = useState(initialCancel)
  const [canceled, setCanceled] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const say = (words: string) => {
    setToast(words)
    steps([[1800, () => setToast(null)]])
  }
  const ended = s.id === 'ended'
  const pickedTile = TILES.find((t) => t.id === sheet)
  const pickedValue = sheet ? s.values[sheet] : undefined
  const locked = pickedValue === 'locked'

  return (
    <div className="ttb-app">
      <div className="ttb-scroll" key={page}>
        {page === 'account' && (
          <div className="ttb-account">
            <UserInfo name="عبدالرحمن" phone="+966 53 232 8624" initial="ع" subscribed={!ended} />
            <div className="ttb-list">
              <NavItem icon="subscription" title="اشتراك ثمانية" value={ended ? 'منتهٍ' : s.id === 'heavy' ? 'المميزة' : s.id === 'basic' ? 'الأساسية' : 'تجربة مجانية'} onPress={() => setPage('hub')} />
              <NavItem icon="translate" title="اللغة" value="العربية" aria-hidden />
              <NavItem icon="bell" title="التنبيهات" aria-hidden />
              <NavItem icon="devices" title="الأجهزة المتصلة" aria-hidden />
              <NavItem icon="help" title="مركز المساعدة" aria-hidden />
            </div>
          </div>
        )}

        {page === 'hub' && (
          <>
            <div className="ttl-safe" />
            <NavBar variant="large" title="عبدالرحمن" subtitle={s.since} onBack={() => setPage('account')} />
            <div className="ttl-grid">
              {s.watched ? (
                <div className="ttl-tile ttl-lead">
                  <Icon name="matches" size={24} className="ttl-icon" />
                  <span className="ttl-name">{ended ? 'مشاهداتك مع الاشتراك' : 'مشاهداتك'}</span>
                  <span className="ttl-num"><bdi className="ttl-n">{fmt(s.watched.matches)}</bdi><span className="ttl-unit">{unit(s.watched.matches, 'match')}</span></span>
                  <span className="ttl-sub">{inHours(s.watched.hours)} بلا إعلانات</span>
                </div>
              ) : (
                // Nothing watched: no zero, an invitation and the time left to use it
                <div className="ttl-tile ttl-lead">
                  <Icon name="matches" size={24} className="ttl-icon" />
                  <span className="ttl-empty">لم تشاهد أي مباراة بعد</span>
                  <span className="ttl-sub">باقي <bdi>9</bdi> أيام من تجربتك لتجرّب كل مزاياك.</span>
                  <span className="thm-btn ttl-watch" data-size="sm" {...tap(() => say('فتحنا مباريات اليوم'))}>شاهد مباريات اليوم</span>
                </div>
              )}

              {TILES.map((t) => {
                const v = s.values[t.id]
                return (
                  <div key={t.id} className="ttl-tile" data-kind={typeof v === 'string' ? v : 'used'} data-past={ended || undefined} {...tap(() => setSheet(t.id))}>
                    <Icon name={t.icon} size={24} className="ttl-icon" />
                    <span className="ttl-name">{t.name}</span>
                    {v === 'locked' ? (
                      <span className="ttl-note"><Icon name="subscription-premium" size={14} />في الباقة المميزة</span>
                    ) : v === 'new' ? (
                      <span className="ttl-note">{t.promise}</span>
                    ) : (
                      <span className="ttl-num"><bdi className="ttl-n">{fmt(v.n)}</bdi><span className="ttl-unit">{unit(v.n, v.noun)}</span></span>
                    )}
                  </div>
                )
              })}
            </div>
          </>
        )}

        {page === 'manage' && (
          <>
            <div className="ttb-sticky"><NavBar safe={62} title="إدارة الاشتراك" onBack={() => setPage('hub')} /></div>
            <div className="ttb-body" data-fixed-foot>
              <div className="ttb-plan">
                <div className="ttb-plan__head">
                  <span className="ttb-plan__name">الباقة المميزة <Icon name="subscription-premium" size={20} /></span>
                  <span className="ttb-plan__desc">مشاهدة بدقة <bdi>4K</bdi> وتقنية <bdi>HDR</bdi> ومزايا إضافية.</span>
                </div>
                <div className="ttb-plan__trial"><TrialRail /></div>
              </div>
              <div className="ttb-details">
                <Line label="حالة الاشتراك">{canceled ? <StatusBadge size="sm">ملغي</StatusBadge> : <StatusBadge status="success" size="sm">تجربة مجانية</StatusBadge>}</Line>
                <Line label={canceled ? 'ينتهي في' : 'تنتهي التجربة في'}><bdi>20</bdi> سبتمبر <bdi>2026</bdi></Line>
                <Line label="الباقة"><bdi>70</bdi> ر.س شهريًّا</Line>
                <Line label="طريقة الدفع"><span className="ttb-pay"><span className="ttb-store"><Icon name="apple" size={14} /></span><bdi>App Store</bdi></span></Line>
              </div>
            </div>
          </>
        )}
      </div>

      {page === 'hub' && (
        <div className="ttb-foot ttl-foot">
          {ended
            ? <span className="thm-btn" data-variant="subscribe" data-size="lg" {...tap(() => say('فتحنا صفحة الباقات'))}>{s.foot}</span>
            : <span className="thm-btn" data-variant="tertiary" data-size="lg" {...tap(() => setPage('manage'))}>{s.foot}</span>}
        </div>
      )}
      {page === 'manage' && (
        <div className="ttb-foot">
          <span className="thm-btn" data-variant="tertiary" data-size="lg" {...tap(() => (canceled ? (setCanceled(false), say('تم تفعيل الاشتراك')) : setCancel(true)))}>
            {canceled ? 'فعّل الاشتراك' : 'إلغاء الاشتراك'}
          </span>
        </div>
      )}

      {/* Every tile opens its benefit's sheet: the demo, then what is his */}
      <Sheet open={!!pickedTile} onClose={() => setSheet(null)} label="عرض الميزة">
        <SheetTop title={<span>{pickedTile?.name}</span>} onGrabber={() => setSheet(null)} onClose={() => setSheet(null)} flatClose />
        {pickedTile && pickedValue && (
          <div className="ttl-demo" key={pickedTile.id}>
            <Demo id={pickedTile.id} />
            {typeof pickedValue === 'object' ? (
              HAS_HISTORY.includes(s.id) && pickedTile.id !== 'multi' && pickedTile.id !== 'radio'
                ? <Mine id={pickedTile.id} />
                : <span className="ttl-demo__head">{plain(pickedTile.id, pickedValue)}</span>
            ) : (
              <>
                {locked && <span className="ttl-demo__kicker"><Icon name="subscription-premium" size={14} />في الباقة المميزة</span>}
                <span className="ttl-demo__head">{COPY[pickedTile.id].head}</span>
              </>
            )}
            <span className="ttl-demo__body">{COPY[pickedTile.id].body}</span>
          </div>
        )}
        <SheetActions
          primary={locked ? 'ترقية الباقة' : sheet === 'radio' && pickedValue === 'new' ? 'حمّل راديو ثمانية' : 'تمام'}
          secondary={locked || (sheet === 'radio' && pickedValue === 'new') ? 'ليس الآن' : undefined}
          onPrimary={() => { const id = sheet; const v = pickedValue; setSheet(null); if (locked) say('فتحنا صفحة الباقات'); else if (id === 'radio' && v === 'new') say('سنرسل لك رابط التطبيق') }}
          onSecondary={() => setSheet(null)}
          fill
        />
      </Sheet>

      <Sheet open={cancel} onClose={() => setCancel(false)} label="إلغاء الاشتراك">
        <SheetTop title="متأكد من إلغاء الاشتراك؟" onGrabber={() => setCancel(false)} onClose={() => setCancel(false)} flatClose />
        <div className="ttb-sheet">
          <span className="ttb-sheet__about">بعد نهاية تجربتك ستفقد مزايا الباقة المميزة.</span>
        </div>
        <SheetActions primary="إبقاء الاشتراك" secondary="إلغاء الاشتراك" onPrimary={() => setCancel(false)} onSecondary={() => { setCancel(false); setCanceled(true); say('تم إلغاء الاشتراك') }} fill />
      </Sheet>

      <Toast show={!!toast} className="ttb-toast">{toast ?? ''}</Toast>
    </div>
  )
}

// The landing page's own demo clips, streamed from Thmanyah's CDN
const CDN = 'https://r2-bucket.thmanyah.com/assets/app/landing/'
export const Clip = ({ file, className }: { file: string; className?: string }) => <video className={className} src={CDN + file} autoPlay muted loop playsInline />
/** One view of the multi-view clip: it is a 2 by 2 grid of four camera views in one file. */
const View = ({ q, className }: { q: 'tl' | 'tr' | 'bl' | 'br'; className?: string }) => (
  <span className={`ttl-view${className ? ` ${className}` : ''}`} data-q={q}><Clip file="three-views-grid.mp4" /></span>
)

/**
 * A benefit's demo, rebuilt the way app.thmanyah.com/subscribe builds it:
 * the same clips with the player's UI over them, and the same behaviour.
 *   4k       two clips stacked, sharp and pixelated; the quality menu picks
 *            which shows. It demonstrates itself until an option is tapped.
 *   hdr      one clip under a flat half; drag the handle (it sweeps until then)
 *   voice    one camera view under the commentary menu, his voice checked
 *   events   the match-events clip under the events chip and timeline
 *   devices  the same match on his television and, sideways and full screen, on his phone
 *   multi    three camera views, one behind and two in front
 *   rewind   not on the landing page: the player bar going behind live and back
 *   radio    no demo exists for it, so the sheet has none
 */
export function Demo({ id }: { id: string }) {
  if (id === 'radio') return null
  return (
    <div className="ttl-demo__media" data-id={id}>
      {id === '4k' && <Quality />}
      {id === 'hdr' && <Hdr />}
      {id === 'voice' && <Voice />}
      {id === 'events' && <Events />}
      {id === 'rewind' && <Rewind />}
      {id === 'devices' && (
        <>
          <span className="ttl-tv"><Clip file="quality-good.mp4" /></span>
          {/* The phone turned sideways, the match full screen on it */}
          <span className="ttl-handset"><Clip file="quality-good.mp4" /></span>
        </>
      )}
      {id === 'multi' && (
        <>
          <View q="tl" className="ttl-multi__back" />
          <View q="tr" className="ttl-multi__a" />
          <View q="bl" className="ttl-multi__b" />
        </>
      )}
    </div>
  )
}

const QUALITIES = [{ name: 'قصوى', tag: '4K', sharp: true }, { name: 'عالية', sharp: true }, { name: 'متوسطة', sharp: false }, { name: 'منخفضة', sharp: false }]
function Quality() {
  const [at, setAt] = useState(0)
  const [auto, setAuto] = useState(true)
  // Until he picks one, it shows the difference itself: highest, lowest, highest
  useEffect(() => {
    if (!auto) return
    const t = window.setInterval(() => setAt((a) => (a === 0 ? 3 : 0)), 2600)
    return () => window.clearInterval(t)
  }, [auto])
  return (
    <>
      <Clip file="quality-pixelated.mp4" />
      <Clip file="quality-good.mp4" className="ttl-sharp" />
      <span className="ttl-sharp-off" data-on={!QUALITIES[at].sharp || undefined} />
      <div className="ttf-menu thm-m-glass">
        <span className="ttf-menu__title">الجودة</span>
        {QUALITIES.map((q, i) => <OptionItem key={q.name} name={q.name} tag={q.tag} selected={at === i} onChange={() => { setAuto(false); setAt(i) }} />)}
      </div>
    </>
  )
}

function Hdr() {
  const box = useRef<HTMLSpanElement>(null)
  const [pos, setPos] = useState<number | null>(null)
  const drag = (e: PointerEvent<HTMLSpanElement>) => {
    const r = box.current?.getBoundingClientRect()
    if (!r || (e.type === 'pointermove' && e.buttons === 0)) return
    setPos(Math.min(0.9, Math.max(0.1, (e.clientX - r.left) / r.width)))
  }
  return (
    <>
      <Clip file="quality-good.mp4" />
      <span className="ttl-hdr" dir="ltr" ref={box} onPointerDown={drag} onPointerMove={drag}>
        <span className="ttl-hdr__flat" data-held={pos !== null || undefined} style={pos !== null ? { width: `${pos * 100}%` } : undefined} />
        <span className="ttl-hdr__tag"><PlaybackTag selected>HDR</PlaybackTag></span>
      </span>
    </>
  )
}

const VOICES = ['فارس عوض', 'صوت الملعب', 'مشاري القرني ومناف أبو شقير']
function Voice() {
  const [at, setAt] = useState(0) // his most-picked voice
  return (
    <>
      <View q="br" className="ttl-fill" />
      <div className="ttf-menu ttl-menu-wide thm-m-glass">
        <span className="ttf-menu__title">صوت المعلق</span>
        {VOICES.map((v, i) => <OptionItem key={v} name={v} selected={at === i} onChange={() => setAt(i)} />)}
      </div>
    </>
  )
}

function Events() {
  return (
    <>
      <Clip file="match-events.mp4" />
      <div className="ttl-ev" dir="ltr">
        <span className="ttl-ev__chip thm-m-glass" dir="rtl">أحداث المباراة <bdi>7'</bdi></span>
        <span className="ttl-ev__line">
          {[14, 36, 55, 78, 86].map((x, i) => <span key={x} className="ttl-ev__dot" style={{ left: `${x}%`, animationDelay: `${i * 1.2}s` }} />)}
        </span>
        <span className="ttl-ev__time"><bdi>45:32</bdi><span className="ttl-ev__live" /></span>
      </div>
    </>
  )
}

function Rewind() {
  const [behind, setBehind] = useState(false)
  // Live, then back to an earlier moment, then live again
  useEffect(() => {
    const t = window.setInterval(() => setBehind((b) => !b), 2800)
    return () => window.clearInterval(t)
  }, [])
  return (
    <>
      <Clip file="match-events.mp4" />
      <div className="ttl-demo__bar" dir="ltr">
        <PlayerBar mode={behind ? 'behind' : 'live'} at={behind ? 0.62 : 1} time={behind ? '67:12' : '71:40'} onBackToLive={() => setBehind(false)} />
      </div>
    </>
  )
}
