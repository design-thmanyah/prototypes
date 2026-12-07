import { useState, type ReactNode } from 'react'
import { Icon, Phone, Stage, Toast, tap, useSteps, type IconName } from '../../kit'
import { Sheet, SheetActions, SheetTop } from '../../kit/tds/mobile'
import { COPY, Demo } from '../thm-trial-tiles'
import { Illo } from './illo'
import { Proof, TILES, unit } from '../thm-trial-figma'
import '../thm-trial-benefits/benefits.css'
import '../thm-trial-final/final.css'
import '../thm-trial-tiles/tiles.css'
import '../thm-trial-figma/figma.css'
import './feature-list.css'

// «ما تشمله باقتك» on the «الاشتراك» page, six ways, lightest to richest.
// The carousel in thm-trial-figma gives every feature a full slide with a
// live demo; these keep the list scannable and open the demo on demand.
//
//   list      one row each: mark, name, status at the end        (Spotify, Hinge)
//   groups    the status is the heading; rows sit under it      (X Premium, F1 TV)
//   grid      two columns of small tiles                        (Forest, Duolingo)
//   table     الأساسية beside المميزة, his plan's column lit     (DAZN, Matter)
//   thumbs    rows led by a small house illustration  (YouTube Premium, Grab; art after Spotify)
//   accordion rows that open in place to the demo and its copy  (Public, Twitch Turbo)
//
// Every layout except the accordion opens a feature's demo in a sheet.
// References and why each was picked: README.md beside this file.

type Status = 'new' | 'used' | 'device' | 'locked'
type Layout = 'list' | 'groups' | 'grid' | 'table' | 'thumbs' | 'accordion' | 'stats'
type Plan = 'premium' | 'basic' | 'all'

// The 4K and HDR marks are badges, drawn inside the same 20 box as the glyphs
// (the same marks as thm-trial-figma)
type Mark = { badge: string } | { icon: IconName }
const MarkBox = ({ mark }: { mark: Mark }) => (
  <span className="tfg-mark" aria-hidden>
    {'badge' in mark ? <span className="tfg-badge">{mark.badge}</span> : <Icon name={mark.icon} size={20} />}
  </span>
)

// The plan's features in the landing page's order, with a short promise for
// the compact layouts
type Feature = { id: string; mark: Mark; name: ReactNode; label: string; promise: ReactNode; premium?: boolean }
const FEATURES: Feature[] = [
  { id: '4k', mark: { badge: '4K' }, name: <>دقة <bdi>4K</bdi></>, label: 'دقة 4K', promise: <>كل مباريات روشن بدقة <bdi>2160p</bdi></>, premium: true },
  { id: 'hdr', mark: { badge: 'HDR' }, name: <>ألوان <bdi>HDR</bdi></>, label: 'ألوان HDR', promise: 'ألوان أعمق في المباريات المباشرة', premium: true },
  { id: 'voice', mark: { icon: 'mic' }, name: 'اختيار التعليق', label: 'اختيار التعليق', promise: 'معلّقك المفضّل أو صوت الملعب' },
  { id: 'events', mark: { icon: 'goal' }, name: 'أحداث المباراة', label: 'أحداث المباراة', promise: 'انتقل إلى أهم اللحظات مباشرة' },
  { id: 'rewind', mark: { icon: 'rewind-15' }, name: 'الرجوع في البث', label: 'الرجوع في البث', promise: 'أعد أي لقطة وأنت تشاهد مباشرة' },
  { id: 'devices', mark: { icon: 'devices' }, name: 'جهازان معًا', label: 'جهازان معًا', promise: 'شاهد على جهازين في الوقت نفسه', premium: true },
  { id: 'multi', mark: { icon: 'split' }, name: 'مباراتان في شاشة', label: 'مباراتان في شاشة', promise: 'مباراتان معًا دون أن تتنقّل' },
]

// Two people, so every label shows somewhere: on المميزة he has tried 4K,
// events and rewind, and his television can't show HDR; on الأساسية the three
// premium features are locked
const STATUSES: Record<Plan, Record<string, Status>> = {
  premium: { '4k': 'used', hdr: 'device', voice: 'new', events: 'used', rewind: 'used', devices: 'new', multi: 'new' },
  // Someone who has used everything: the numbers carry the whole section
  all: { '4k': 'used', hdr: 'used', voice: 'used', events: 'used', rewind: 'used', devices: 'used', multi: 'used' },
  basic: { '4k': 'locked', hdr: 'locked', voice: 'used', events: 'new', rewind: 'used', devices: 'locked', multi: 'new' },
}
// Untried first: that is what the section is for
const RANK: Record<Status, number> = { new: 0, used: 1, device: 2, locked: 3 }

const LABEL: Record<Status, string> = {
  new: 'لم تجرّبها بعد',
  used: 'جرّبتها',
  device: 'على الشاشات المتوافقة',
  locked: 'في الباقة المميزة',
}
// No status badges on the features: the section title already says what they are
const StatusTag = (_: { st: Status }) => null

const LAYOUTS: { id: Layout; name: string; line: string }[] = [
  { id: 'list', name: 'قائمة', line: 'سطر لكل ميزة: علامتها, اسمها, وحالتها في الطرف. الأخف, وكلها في شاشة واحدة.' },
  { id: 'groups', name: 'مجموعات بالحالة', line: 'الحالة عنوان, لا وسم: ما لم تجرّبه أولًا بوعده, ثم ما جرّبته مختصرًا.' },
  { id: 'grid', name: 'شبكة', line: 'عمودان من بطاقات صغيرة. أخف من الشريط, وأوضح من القائمة.' },
  { id: 'table', name: 'جدول الباقتين', line: 'الأساسية بجانب المميزة, وعمود باقته مضاء. يشرح الأقفال دون كلام.' },
  { id: 'thumbs', name: 'قائمة بمقاطع صغيرة', line: 'لكل ميزة مقطعها مصغّرًا في بداية السطر: الحركة دون الحجم.' },
  { id: 'accordion', name: 'أكورديون', line: 'صفوف تنفتح في مكانها على العرض ونصه. واحد مفتوح في كل مرة.' },
  { id: 'stats', name: 'أرقامك ثم الباقي', line: 'لمن شاهد شيئًا: ما استخدمه أرقامًا في بطاقات تفتح تفاصيله, وما لم يجرّبه بعدها.' },
]

export default function ThmFeatureList() {
  const [layout, setLayout] = useState<Layout>('list')
  const [plan, setPlan] = useState<Plan>('premium')
  return (
    <Stage width={940} height={1010} compact={{ below: 940, width: 420, height: 1080 }} interactive specimen className="ttb ttf ttl tfg tfl">
      {(_s, _rect, stage) => (
        <div className="ttb-stage" data-layout={stage}>
          <div className="tfl-side">
            <div className="ttb-pick" role="radiogroup" aria-label="الشكل">
              {LAYOUTS.map((w, i) => (
                <div key={w.id} className="ttb-opt" data-on={layout === w.id || undefined} {...tap(() => setLayout(w.id))} role="radio" aria-checked={layout === w.id}>
                  <span className="ttb-opt__n"><bdi>{i + 1}</bdi></span>
                  <span className="ttb-opt__text">
                    <span className="ttb-opt__name">{w.name}</span>
                    <span className="ttb-opt__line">{w.line}</span>
                  </span>
                </div>
              ))}
            </div>
            <div className="tfl-plan" role="radiogroup" aria-label="الباقة">
              {(['premium', 'all', 'basic'] as Plan[]).map((p) => (
                <span key={p} className="tfl-plan__opt" data-on={plan === p || undefined} {...tap(() => setPlan(p))} role="radio" aria-checked={plan === p}>
                  {p === 'premium' ? 'تجربة المميزة' : p === 'all' ? 'جرّبها كلها' : 'الأساسية'}
                </span>
              ))}
            </div>
          </div>
          <Phone width={420} dark className="ttb-phone">
            <Page key={`${layout}-${plan}`} layout={layout} plan={plan} />
          </Phone>
        </div>
      )}
    </Stage>
  )
}

type Row = { f: Feature; st: Status }

function Page({ layout, plan }: { layout: Layout; plan: Plan }) {
  const steps = useSteps()
  const [open, setOpen] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const say = (words: string) => {
    setToast(words)
    steps([[1800, () => setToast(null)]])
  }
  const basic = plan === 'basic'
  const rows: Row[] = FEATURES.map((f, k) => ({ f, k, st: STATUSES[plan][f.id] }))
    .sort((a, b) => RANK[a.st] - RANK[b.st] || a.k - b.k)
  const picked = rows.find((r) => r.f.id === open)
  const pick = (id: string) => setOpen(id)
  // The page shows only what his plan includes: no other plan's features, no upgrade
  const mine = rows.filter((r) => r.st !== 'locked')
  const [stat, setStat] = useState<string | null>(null)
  const pickedStat = TILES.find((t) => t.id === stat)

  return (
    <div className="ttb-app">
      <div className="ttb-scroll">
        <div className="tfg-bar">
          <span className="tfg-back" {...tap(() => say('رجعت إلى حسابي'))} aria-label="رجوع"><Icon name="chevron-left" size={24} /></span>
          <span className="tfg-bar__title">الاشتراك</span>
        </div>
        <div className="tfg-content">
          <div className="tfg-plan">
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
              <span className="tfg-btn" {...tap(() => say('فتحنا إدارة الاشتراك'))}>إدارة الاشتراك</span>
            </div>
            <div className="tfg-plan__foot">
              <span className="tfg-body">بعد انتهاء تجربتك المجانية في <b><bdi>21</bdi> أغسطس <bdi>2026</bdi></b> سيُخصم منك <b><bdi>{basic ? 350 : 700}</bdi>﷼ سنويًا</b>.</span>
            </div>
          </div>

          {layout === 'stats' && <Stats rows={mine} onStat={setStat} onPick={pick} />}
          {layout !== 'stats' && <section className="tfg-section">
            <header className="tfg-head">
              <h2 className="tfg-head__title">{layout === 'groups' || layout === 'table' || !mine.some((r) => r.st === 'new') ? 'ما تشمله باقتك' : 'مزايا لم تجرّبها بعد'}</h2>
              <span className="tfg-body">{layout === 'groups' ? 'ما لم تجرّبه أولًا, ثم كل ما معك.' : layout === 'table' ? 'باقتك بجانب الأخرى, وما جرّبته من كل ميزة.' : 'وكل ما تشمله باقتك, في مكان واحد.'}</span>
            </header>
            {layout === 'list' && <List rows={mine} onPick={pick} />}
            {layout === 'groups' && <Groups rows={mine} onPick={pick} />}
            {layout === 'grid' && <Grid rows={mine} onPick={pick} />}
            {layout === 'table' && <Table rows={mine} plan={basic ? 'basic' : 'premium'} onPick={pick} />}
            {layout === 'thumbs' && <Thumbs rows={mine} onPick={pick} />}
            {layout === 'accordion' && <Accordion rows={mine} />}
          </section>}
        </div>
      </div>

      {/* A feature's sheet: the landing page's demo, its headline and line */}
      <Sheet open={!!picked} onClose={() => setOpen(null)} label="الميزة">
        <SheetTop title={<span>{picked?.f.name}</span>} onGrabber={() => setOpen(null)} onClose={() => setOpen(null)} flatClose />
        {picked && (
          <div className="ttl-demo tfl-sheet" key={picked.f.id}>
            <Demo id={picked.f.id} />
            <StatusTag st={picked.st} />
            <span className="ttl-demo__head">{COPY[picked.f.id].head}</span>
            <span className="ttl-demo__body">{COPY[picked.f.id].body}</span>
          </div>
        )}
        <SheetActions primary="تمام" onPrimary={() => setOpen(null)} fill />
      </Sheet>
      {/* A number's sheet: the detail behind it (the same sheets as thm-trial-figma) */}
      <Sheet open={!!pickedStat} onClose={() => setStat(null)} label="ما فعلته">
        <SheetTop title={<span>{pickedStat?.name}</span>} onGrabber={() => setStat(null)} onClose={() => setStat(null)} flatClose />
        {pickedStat && <div className="tfg-proof" key={pickedStat.id}><Proof id={pickedStat.id} /></div>}
        <SheetActions primary="تمام" onPrimary={() => setStat(null)} fill />
      </Sheet>
      <Toast show={!!toast} className="ttb-toast">{toast ?? ''}</Toast>
    </div>
  )
}

// ———————————————————————— 1. List ————————————————————————
/** One row each, the status at the end. Rows sit in one card, hairlines between. */
function List({ rows, onPick }: { rows: Row[]; onPick: (id: string) => void }) {
  return (
    <div className="tfl-card">
      {rows.map(({ f, st }) => (
        <div key={f.id} className="tfl-row" data-st={st} {...tap(() => onPick(f.id))}>
          <MarkBox mark={f.mark} />
          <span className="tfl-row__name">{f.name}</span>
          <StatusTag st={st} />
        </div>
      ))}
    </div>
  )
}

// ———————————————————————— 2. Groups ————————————————————————
/** The status as a heading: untried rows carry their promise, the rest are one line. */
function Groups({ rows, onPick }: { rows: Row[]; onPick: (id: string) => void }) {
  const order: Status[] = ['new', 'used', 'device', 'locked']
  return (
    <div className="tfl-groups">
      {order.map((st) => {
        const these = rows.filter((r) => r.st === st)
        if (!these.length) return null
        return (
          <div key={st} className="tfl-group" data-st={st}>
            <span className="tfl-group__title">
              {st === 'used' && <Icon name="check" size={16} />}
              {st === 'locked' && <Icon name="subscription-premium" size={16} />}
              {LABEL[st]}
            </span>
            <div className="tfl-card">
              {these.map(({ f }) => (
                <div key={f.id} className="tfl-row" data-st={st} {...tap(() => onPick(f.id))}>
                  <MarkBox mark={f.mark} />
                  <span className="tfl-row__text">
                    <span className="tfl-row__name">{f.name}</span>
                    {st === 'new' && <span className="tfl-row__sub">{f.promise}</span>}
                  </span>
                  <Icon name="chevron-right" size={18} className="tfl-row__go" />
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ———————————————————————— 3. Grid ————————————————————————
/** Two columns of small tiles: mark, name, status. An odd last tile spans both. */
function Grid({ rows, onPick }: { rows: Row[]; onPick: (id: string) => void }) {
  return (
    <div className="tfl-grid" data-odd={rows.length % 2 === 1 || undefined}>
      {rows.map(({ f, st }) => (
        <div key={f.id} className="tfl-tile" data-st={st} {...tap(() => onPick(f.id))}>
          <MarkBox mark={f.mark} />
          <span className="tfl-tile__name">{f.name}</span>
          <StatusTag st={st} />
        </div>
      ))}
    </div>
  )
}

// ———————————————————————— 4. Table ————————————————————————
/** The two plans side by side; his column lit. His status sits under the name. */
function Table({ rows, plan, onPick }: { rows: Row[]; plan: 'premium' | 'basic'; onPick: (id: string) => void }) {
  // The landing order here: a table compares, it doesn't rank
  const byLanding = FEATURES.flatMap((f) => rows.filter((r) => r.f.id === f.id))
  return (
    <div className="tfl-table" data-plan={plan}>
      <div className="tfl-table__head">
        <span />
        <span className="tfl-table__col" data-col="basic" data-mine={plan === 'basic' || undefined}>الأساسية</span>
        <span className="tfl-table__col" data-col="premium" data-mine={plan === 'premium' || undefined}><Icon name="subscription-premium" size={14} />المميزة</span>
      </div>
      {byLanding.map(({ f, st }) => (
        <div key={f.id} className="tfl-table__row" {...tap(() => onPick(f.id))}>
          <span className="tfl-table__name">
            <span>{f.name}</span>
            {st === 'locked' && <span className="tfl-table__st" data-st={st}>{LABEL[st]}</span>}
          </span>
          <span className="tfl-table__cell" data-mine={plan === 'basic' || undefined}>{f.premium ? <i className="tfl-dash" /> : <Icon name="check" size={18} />}</span>
          <span className="tfl-table__cell" data-mine={plan === 'premium' || undefined}><Icon name="check" size={18} /></span>
        </div>
      ))}
    </div>
  )
}

// ———————————————————————— 5. Thumbnails ————————————————————————
/** A small house illustration at the start of each row (illo.tsx); the promise under the name. */
function Thumbs({ rows, onPick }: { rows: Row[]; onPick: (id: string) => void }) {
  return (
    <div className="tfl-thumbs">
      {rows.map(({ f, st }) => (
        <div key={f.id} className="tfl-thumb" data-st={st} {...tap(() => onPick(f.id))}>
          <span className="tfl-thumb__art" data-id={f.id}><Illo id={f.id} /></span>
          <span className="tfl-thumb__text">
            <span className="tfl-row__name">{f.name}</span>
            <span className="tfl-row__sub">{f.promise}</span>
          </span>
        </div>
      ))}
    </div>
  )
}

// ———————————————————————— 6. Accordion ————————————————————————
/** Rows that open in place to the landing page's demo and copy. The first untried one starts open. */
function Accordion({ rows }: { rows: Row[] }) {
  const [at, setAt] = useState<string | null>(rows.find((r) => r.st === 'new')?.f.id ?? null)
  return (
    <div className="tfl-card tfl-acc">
      {rows.map(({ f, st }) => {
        const on = at === f.id
        return (
          <div key={f.id} className="tfl-acc__item" data-on={on || undefined}>
            <div className="tfl-row" data-st={st} {...tap(() => setAt(on ? null : f.id))} role="button" aria-expanded={on}>
              <MarkBox mark={f.mark} />
              <span className="tfl-row__name">{f.name}</span>
              <StatusTag st={st} />
              <Icon name="chevron-down" size={18} className="tfl-acc__chev" />
            </div>
            <div className="tfl-acc__body">
              <div className="tfl-acc__inner">
                {on && (
                  <div className="ttl-demo tfl-acc__demo">
                    <Demo id={f.id} />
                    <span className="tfl-acc__head">{COPY[f.id].head}</span>
                    <span className="ttl-demo__body">{COPY[f.id].body}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ———————————————————————— 7. Stats, then the rest ————————————————————————
/** For someone who has watched: what he used as numbers in a bento (each opens
 *  its detail sheet), then what he hasn't tried yet as the thumbnail list. */
const PROOFS = ['4k', 'hdr', 'events', 'rewind', 'devices']
function Stats({ rows, onStat, onPick }: { rows: Row[]; onStat: (id: string) => void; onPick: (id: string) => void }) {
  const used = TILES.filter((t) => t.n !== undefined && rows.some((r) => r.f.id === t.id && r.st === 'used'))
  const rest = rows.filter((r) => r.st !== 'used')
  // Five numbers have a drawn detail; the other two open the feature's demo
  const open = (id: string) => (PROOFS.includes(id) ? onStat(id) : onPick(id))
  return (
    <>
      <section className="tfg-section">
        <header className="tfg-head">
          <h2 className="tfg-head__title">ما استمتعت به</h2>
          <span className="tfg-body">خلال تجربتك حتى الآن.</span>
        </header>
        <div className="tfg-tiles" data-odd={used.length % 2 === 1 || undefined}>
          <div className="tfg-tile tfg-lead">
            <bdi className="tfg-n tfg-n--lead">8</bdi>
            <span className="tfg-lead__text">مباريات شاهدتها في تجربتك,<br />في <bdi>16</bdi> ساعة بلا إعلانات.</span>
          </div>
          {used.map((t) => (
            <div key={t.id} className="tfg-tile" {...tap(() => open(t.id))}>
              <span className="tfg-tile__head"><MarkBox mark={t.mark} /><span className="tfg-tile__name">{t.name}</span></span>
              <span className="tfg-tile__num"><bdi className="tfg-n">{t.n}</bdi><span className="tfg-unit">{unit(t.n!, t.noun!)}</span></span>
            </div>
          ))}
        </div>
      </section>
      {rest.length > 0 && (
        <section className="tfg-section">
          <header className="tfg-head">
            <h2 className="tfg-head__title">مزايا لم تجرّبها بعد</h2>
            <span className="tfg-body">وكلها ضمن باقتك.</span>
          </header>
          <Thumbs rows={rest} onPick={onPick} />
        </section>
      )}
    </>
  )
}

