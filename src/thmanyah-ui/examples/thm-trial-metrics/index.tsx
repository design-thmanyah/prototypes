import { useState, type ReactNode } from 'react'
import { Icon, Phone, Stage, tap, type IconName } from '../../kit'
import { NavBar } from '../../kit/tds/mobile'
import '../thm-trial-benefits/benefits.css'
import '../thm-trial-tiles/tiles.css'
import './metrics.css'

// How each benefit on «اشتراك ثمانية» is metered, shown on the page itself.
// The phone is the subscriber's page; beside it, every metric with the event
// that produces it and the rule that decides what counts. Pick a case: the
// page shows what the subscriber would see, and the panel marks the metrics
// that case changes and why. Tap a tile to find its metric, or a metric to
// find its tile. Every number is illustrative.

type Noun = 'match' | 'event' | 'time' | 'hour'
export type MetricId = 'matches' | 'ads' | 'k4' | 'hdr' | 'voice' | 'events' | 'rewind' | 'multi' | 'devices' | 'radio'
type TileId = Exclude<MetricId, 'matches' | 'ads'>
/** A tile shows a counted number, or words: a promise, unavailable, or a call to link. */
type TileValue = { n: number; noun: Noun; hint?: string } | { text: string; tone: 'promise' | 'muted' | 'link' }
type Status = 'counted' | 'derived' | 'unavailable' | 'link' | 'zero'
type Row = { value: string; status: Status; note?: string }
export type Case = {
  id: string
  name: string
  line: string
  lead: { matches: number; hours: number } | null
  tiles: Record<TileId, TileValue>
  rows: Record<MetricId, Row>
  /** The metrics this case is about: marked in the panel. */
  changed: MetricId[]
}

// Arabic counts: one, two, three to ten and eleven up each take their own form
const FORMS: Record<Noun, [string, string, string, string]> = {
  match: ['مباراة', 'مباراتان', 'مباريات', 'مباراة'],
  event: ['حدث', 'حدثان', 'أحداث', 'حدثًا'],
  time: ['مرة', 'مرتان', 'مرات', 'مرة'],
  hour: ['ساعة', 'ساعتان', 'ساعات', 'ساعة'],
}
const unit = (n: number, noun: Noun) => FORMS[noun][n === 1 ? 0 : n === 2 ? 1 : n <= 10 ? 2 : 3]

const METRICS: { id: MetricId; name: string; event: string; rule: string }[] = [
  { id: 'matches', name: 'المباريات', event: 'التشغيل ونبضة كل 30 ثانية', rule: 'تُحسب المباراة بعد 5 دقائق مشاهدة' },
  { id: 'ads', name: 'بدون إعلانات', event: 'ساعات المشاهدة', rule: 'نعرض الساعات, لا عددًا تقديريًّا للإعلانات' },
  { id: 'k4', name: 'دقة 4K', event: 'الدقة المستلمة لكل مقطع', rule: 'ما وصل فعلًا, لا ما اختاره من القائمة' },
  { id: 'hdr', name: 'ألوان HDR', event: 'بث HDR على شاشة تدعمه', rule: 'المباريات المباشرة فقط' },
  { id: 'voice', name: 'اختيار التعليق', event: 'تغيير مسار الصوت', rule: 'الاختيار الفعلي, لا المسار الافتراضي' },
  { id: 'events', name: 'أحداث المباراة', event: 'الضغط على حدث في الشريط أو القائمة', rule: 'مع نوع الحدث: هدف, فرصة, بطاقة' },
  { id: 'rewind', name: 'الرجوع في البث', event: 'الرجوع من حافة البث المباشر', rule: 'لا نحسب البدء من أول المباراة بعد انضمام متأخر' },
  { id: 'multi', name: 'مباراتان في شاشة', event: 'فتح المشاهدة المتعددة', rule: 'على الأجهزة المدعومة فقط' },
  { id: 'devices', name: 'جهازان معًا', event: 'بثّان متزامنان على الحساب', rule: 'نصفه للحساب, لا للشخص' },
  { id: 'radio', name: 'راديو ثمانية', event: 'الاستماع في تطبيق الراديو', rule: 'يحتاج الحساب نفسه في التطبيقين' },
]

const TILES: { id: TileId; icon: IconName; name: ReactNode; promise: string }[] = [
  { id: 'k4', icon: 'quality', name: <>دقة <bdi>4K</bdi></>, promise: 'في كل مباريات روشن' },
  { id: 'hdr', icon: 'tv', name: <>ألوان <bdi>HDR</bdi></>, promise: 'في المباريات المباشرة' },
  { id: 'voice', icon: 'mic', name: 'اختيار التعليق', promise: 'معلّقك أو صوت الملعب' },
  { id: 'events', icon: 'goal', name: 'أحداث المباراة', promise: 'انتقل لأهم اللحظات' },
  { id: 'rewind', icon: 'rewind-15', name: 'الرجوع في البث', promise: 'أعد أي لقطة مباشرة' },
  { id: 'devices', icon: 'devices', name: 'جهازان معًا', promise: 'شاهد على جهازين' },
  { id: 'multi', icon: 'split', name: 'مباراتان في شاشة', promise: 'جرّبها في مباراة قادمة' },
  { id: 'radio', icon: 'volume-full', name: 'راديو ثمانية', promise: 'حمّل التطبيق' },
]
const promise = (id: TileId): TileValue => ({ text: TILES.find((t) => t.id === id)!.promise, tone: 'promise' })

const BASE_TILES: Record<TileId, TileValue> = {
  k4: { n: 6, noun: 'match' },
  hdr: { n: 4, noun: 'match' },
  voice: { n: 5, noun: 'match' },
  events: { n: 14, noun: 'event' },
  rewind: { n: 9, noun: 'time' },
  devices: { n: 3, noun: 'match' },
  multi: promise('multi'),
  radio: promise('radio'),
}
const BASE_ROWS: Record<MetricId, Row> = {
  matches: { value: '8 مباريات', status: 'counted' },
  ads: { value: '12 ساعة', status: 'derived' },
  k4: { value: '6 مباريات', status: 'counted' },
  hdr: { value: '4 مباريات', status: 'counted' },
  voice: { value: '5 مباريات', status: 'counted' },
  events: { value: '14 حدثًا', status: 'counted' },
  rewind: { value: '9 مرات', status: 'counted' },
  multi: { value: '0', status: 'zero' },
  devices: { value: '3 مباريات', status: 'counted' },
  radio: { value: '0', status: 'zero' },
}
const LEAD = { matches: 8, hours: 12 }
const make = (c: Omit<Case, 'tiles' | 'rows' | 'lead'> & { lead?: Case['lead']; tiles?: Partial<Record<TileId, TileValue>>; rows?: Partial<Record<MetricId, Row>> }): Case => ({
  ...c,
  lead: c.lead === undefined ? LEAD : c.lead,
  tiles: { ...BASE_TILES, ...c.tiles },
  rows: { ...BASE_ROWS, ...c.rows },
})

export const CASES: Case[] = [
  make({ id: 'active', name: 'تجربة نشطة', line: 'كل مقياس محسوب كما عرّفناه. نقطة المقارنة لبقية الحالات.', changed: [] }),
  make({
    id: 'quality', name: 'اختار 4K ووصله أقل', line: 'اختار «قصوى» لكن سرعة اتصاله لم تسمح بها دائمًا.', changed: ['k4'],
    tiles: { k4: { n: 3, noun: 'match', hint: 'سرعة اتصالك حدّت من 4K' } },
    rows: { k4: { value: '3 مباريات', status: 'counted', note: 'اختار «قصوى» في 7 مباريات, ووصلته 4K في 3 فقط. نعرض 3, ونقول له السبب.' } },
  }),
  make({
    id: 'device', name: 'جهاز لا يدعم الميزة', line: 'يشاهد على iPhone 11: لا HDR ولا مشاهدة متعددة.', changed: ['hdr', 'multi'],
    tiles: { hdr: { text: 'غير متاح على جهازك', tone: 'muted' }, multi: { text: 'غير متاح على جهازك', tone: 'muted' } },
    rows: {
      hdr: { value: '—', status: 'unavailable', note: 'جهازه لا يعرض HDR. لا نقول «لم تجرّبها», نقول إنها غير متاحة على جهازه.' },
      multi: { value: '—', status: 'unavailable', note: 'المشاهدة المتعددة غير مدعومة على جهازه, فلا ندعوه لتجربتها.' },
    },
  }),
  make({
    id: 'shared', name: 'حساب تستخدمه العائلة', line: 'بثّان في الوقت نفسه من مدينتين مختلفتين.', changed: ['devices'],
    tiles: { devices: { n: 5, noun: 'time', hint: 'على حسابك' } },
    rows: { devices: { value: '5 مرات', status: 'counted', note: 'البثّان من الرياض وجدة: على الأغلب فرد من العائلة. نقول «على حسابك», لا «شاهدتَ».' } },
  }),
  make({
    id: 'voice', name: 'لم يغيّر المعلّق', line: 'شاهد كل مبارياته بالمسار الافتراضي.', changed: ['voice'],
    tiles: { voice: promise('voice') },
    rows: { voice: { value: '0', status: 'zero', note: 'المسار الافتراضي ليس اختيارًا. لا نعرض «8 مباريات بمعلّقك», بل ندعوه ليختار.' } },
  }),
  make({
    id: 'late', name: 'ينضم متأخرًا', line: 'يفتح المباريات بعد بدايتها ويبدأ من أولها.', changed: ['rewind'],
    tiles: { rewind: { n: 3, noun: 'time' } },
    rows: { rewind: { value: '3 مرات', status: 'counted', note: 'سُجّل 9 رجوعات, 6 منها بدء من أول المباراة بعد انضمام متأخر. نحسب 3 فقط.' } },
  }),
  make({
    id: 'radio', name: 'الراديو غير مربوط', line: 'يستمع في تطبيق الراديو دون تسجيل الدخول.', changed: ['radio'],
    tiles: { radio: { text: 'اربط حسابك', tone: 'link' } },
    rows: { radio: { value: '؟', status: 'link', note: 'لا نرى استماعه. ندعوه لربط حسابه بدل أن نقول «لم تجرّبه».' } },
  }),
  make({
    id: 'new', name: 'أول يوم في التجربة', line: 'فتح مباراة واحدة وشاهد منها 3 دقائق.', changed: ['matches'], lead: null,
    tiles: Object.fromEntries(TILES.map((t) => [t.id, promise(t.id)])) as Record<TileId, TileValue>,
    rows: {
      ...Object.fromEntries(METRICS.map((m) => [m.id, { value: '0', status: 'zero' as Status }])),
      matches: { value: '0', status: 'zero', note: '3 دقائق أقل من حدّ الـ5 دقائق, فلا تُحسب. ولا نعرض «0»: ندعوه للمشاهدة.' },
      ads: { value: '—', status: 'zero' },
    },
  }),
]

const STATUS: Record<Status, string> = { counted: 'محسوب', derived: 'مقدّر', unavailable: 'غير متاح', link: 'يحتاج ربط', zero: 'لا استخدام' }

export default function ThmTrialMetrics() {
  const [caseId, setCaseId] = useState('active')
  const [focus, setFocus] = useState<MetricId | null>(null)
  const c = CASES.find((x) => x.id === caseId)!
  const pick = (id: string) => { setCaseId(id); setFocus(null) }
  const toggle = (id: MetricId) => setFocus((f) => (f === id ? null : id))

  return (
    <Stage width={940} height={952} compact={{ below: 940, width: 420, height: 1010 }} interactive specimen className="ttb ttl ttm">
      {(_s, _rect, layout) => (
        <div className="ttb-stage" data-layout={layout}>
          <aside className="ttm-panel">
            <span className="ttm-title">كيف نقيس كل ميزة</span>
            <span className="ttm-window">النافذة: أيام التجربة. اضغط بلاطة لترى مقياسها.</span>
            <div className="ttm-cases" role="radiogroup" aria-label="الحالة">
              {CASES.map((x) => (
                <span key={x.id} className="thm-btn" data-size="sm" data-variant={caseId === x.id ? undefined : 'tertiary'} {...tap(() => pick(x.id))} role="radio" aria-checked={caseId === x.id}>{x.name}</span>
              ))}
            </div>
            <span className="ttm-line">{c.line}</span>
            <div className="ttm-rows">
              {METRICS.map((m) => {
                const r = c.rows[m.id]
                const changed = c.changed.includes(m.id)
                return (
                  <div key={m.id} className="ttm-row" data-on={focus === m.id || (focus === 'matches' && m.id === 'ads') || undefined} data-changed={changed || undefined} {...tap(() => toggle(m.id))}>
                    <span className="ttm-row__name">{m.name}</span>
                    <bdi className="ttm-row__value">{r.value}</bdi>
                    <span className="ttm-st" data-s={r.status}>{STATUS[r.status]}</span>
                    <span className="ttm-row__rule">{m.event} · {m.rule}</span>
                    {r.note && <span className="ttm-row__note">{r.note}</span>}
                  </div>
                )
              })}
            </div>
          </aside>

          <MetricsPhone c={c} focus={focus} onFocus={toggle} />
        </div>
      )}
    </Stage>
  )
}

/** The subscriber's page for one metering case: also used by the board. */
export function MetricsPhone({ c, focus = null, onFocus }: { c: Case; focus?: MetricId | null; onFocus?: (id: MetricId) => void }) {
  return (
    <Phone width={400} dark className="ttb-phone">
      <div className="ttb-app">
        <div className="ttb-scroll" key={c.id}>
          <div className="ttl-safe" />
          <NavBar variant="large" title="عبدالرحمن" subtitle={<>مشترك منذ <bdi>6</bdi> سبتمبر <bdi>2026</bdi></>} />
          <div className="ttl-grid">
            {c.lead ? (
              <div className="ttl-tile ttl-lead" data-focus={focus === 'matches' || focus === 'ads' || undefined} {...tap(() => onFocus?.('matches'))}>
                <Icon name="matches" size={24} className="ttl-icon" />
                <span className="ttl-name">مشاهداتك</span>
                <span className="ttl-num"><bdi className="ttl-n">{c.lead.matches}</bdi><span className="ttl-unit">{unit(c.lead.matches, 'match')}</span></span>
                <span className="ttl-sub">في <bdi>{c.lead.hours}</bdi> {unit(c.lead.hours, 'hour')} بلا إعلانات</span>
              </div>
            ) : (
              <div className="ttl-tile ttl-lead" data-focus={focus === 'matches' || undefined} {...tap(() => onFocus?.('matches'))}>
                <Icon name="matches" size={24} className="ttl-icon" />
                <span className="ttl-empty">لم تشاهد أي مباراة بعد</span>
                <span className="ttl-sub">باقي <bdi>13</bdi> يومًا من تجربتك لتجرّب كل مزاياك.</span>
                <span className="thm-btn ttl-watch" data-size="sm">شاهد مباريات اليوم</span>
              </div>
            )}
            {TILES.map((t) => {
              const v = c.tiles[t.id]
              const counted = 'n' in v
              return (
                <div key={t.id} className="ttl-tile" data-kind={counted ? 'used' : 'new'} data-tone={counted ? undefined : v.tone} data-focus={focus === t.id || undefined} {...tap(() => onFocus?.(t.id))}>
                  <Icon name={t.icon} size={24} className="ttl-icon" />
                  <span className="ttl-name">{t.name}</span>
                  {counted ? (
                    <>
                      <span className="ttl-num"><bdi className="ttl-n">{v.n}</bdi><span className="ttl-unit">{unit(v.n, v.noun)}</span></span>
                      {v.hint && <span className="ttm-hint">{v.hint}</span>}
                    </>
                  ) : (
                    <span className="ttl-note">{v.text}</span>
                  )}
                </div>
              )
            })}
          </div>
        </div>
        <div className="ttb-foot ttl-foot" aria-hidden>
          <span className="thm-btn" data-variant="tertiary" data-size="lg">إدارة الاشتراك</span>
        </div>
      </div>
    </Phone>
  )
}
