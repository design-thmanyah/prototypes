import { useState, type ReactNode } from 'react'
import { Icon, tap } from '../../kit'
import { SegmentedControl } from '../../kit/tds/mobile'
import { unit } from '../thm-trial-figma'
import { Art, FootStrip, Mark, Seal, planAttr, type Foot, type Hero } from './subcard'

// النسخة الثالثة: what the Mobbin round (10 Dec 2026) found, applied.
//
//   الإعدادات   one number and one nudge (Brink, Careem Plus, Check), the plan's
//               state as a three-column strip (Erewhon: status, expires, savings),
//               «تجربة» on the card's corner (Spotify Your Premium). Before the
//               first match it never shows a zero (Thrive): it counts what's waiting.
//   الاشتراك    «ما استمتعت به» as rows with a rounded figure that open to say how
//               it was counted (YouTube «Premium benefits enjoyed so far»), a
//               «منذ اشتراكك / آخر 30 يومًا» switch for a subscriber (Everyday
//               Extra, Walmart+), and what he hasn't tried as tiles with the
//               drawing and «جرّبها» (Careem «Start using all your benefits»).

// ─────────────────────────────────────────────────────────────────────────
// Rounded figures, as YouTube's «> 4 hrs»: a range is honest about a count
// that updates late, and it settles the dual: «أكثر من ساعتين», never «2 ساعتان».
export function about(min: number): ReactNode {
  if (min < 60) return 'أقل من ساعة'
  const h = Math.floor(min / 60)
  if (h === 1) return 'أكثر من ساعة'
  if (h === 2) return 'أكثر من ساعتين'
  return <>أكثر من <bdi>{h}</bdi> {h <= 10 ? 'ساعات' : 'ساعة'}</>
}
export const times = (n: number): ReactNode => (n === 1 ? 'مرة واحدة' : n === 2 ? 'مرتان' : <><bdi>{n}</bdi> {unit(n, 'time')}</>)

// How each figure is counted, under its row when it opens
const HOW: Record<string, string> = {
  ads: 'ما شاهدته من مباريات وبرامج دون فاصل إعلاني.',
  '4k': 'ما شاهدته بدقة 4K على شاشة تدعمها.',
  hdr: 'ما شاهدته بألوان HDR على شاشة تدعمها.',
  events: 'كم مرة انتقلت إلى حدث من شريط المشغّل أو قائمة الأحداث.',
  rewind: 'كم مرة رجعت في البث لتعيد لقطة.',
  devices: 'كم مرة شاهدت على جهازين في الوقت نفسه.',
  voice: 'كم مرة اخترت معلّقًا أو صوت الملعب.',
  multi: 'كم مرة شاهدت مباراتين في شاشة واحدة.',
}
// One line on what each feature gives, for the tiles
const GIVES: Record<string, string> = {
  ads: 'المباراة كاملة دون فواصل',
  '4k': 'المباريات بأعلى دقة',
  hdr: 'ألوان أغنى في البث المباشر',
  voice: 'معلّقك أو صوت الملعب فقط',
  events: 'انتقل لأي هدف أو بطاقة',
  rewind: 'أعد أي لقطة فاتتك',
  devices: 'على التلفاز والجوال معًا',
  multi: 'تابع مباراتين في وقت واحد',
}

// ─────────────────────────────────────────────────────────────────────────
// The settings card

export type StripCell = { label: string; value: ReactNode }
type CardProps = {
  basic: boolean
  planName: string
  trial: boolean
  hero: Hero
  since?: ReactNode
  strip: StripCell[]
  foot: Foot
  onOpen: () => void
  glass?: ReactNode
}

export function ResearchCard({ basic, planName, trial, hero, since, strip, foot, onOpen, glass }: CardProps) {
  return (
    <div className="tp2-sub tp2-rc" data-plan={planAttr(basic)}>
      <div className="tp2-rc__body" {...tap(onOpen)} data-target="sub" data-cursor="hand">
        <span className="tp2-rc__plan">
          {!glass && <Seal basic={basic} size={18} />}{planName}
          {trial && <span className="tp2-rc__pill">تجربة</span>}
        </span>
        <span className="tp2-rc__label">{hero.line}{since && <> {since}</>}</span>
        <span className="tp2-rc__num">{hero.figure}</span>
        {glass}
      </div>
      <div className="tp2-rc__strip">
        {strip.map((c) => (
          <span key={c.label} className="tp2-rc__cell">
            <span className="tp2-rc__cell-label">{c.label}</span>
            <span className="tp2-rc__cell-value">{c.value}</span>
          </span>
        ))}
      </div>
      <FootStrip foot={foot} />
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────
// The الاشتراك page's two sections

export type Enjoyed = { id: string; name: ReactNode; min?: number; n?: number }

/** «ما استمتعت به»: rows with a rounded figure, each opens to say how it was counted.
 *  A subscriber can see the last 30 days; a trial is shorter than that, so it has one range. */
export function EnjoyedRows({ rows, trial, sinceLine }: { rows: Enjoyed[]; trial: boolean; sinceLine: ReactNode }) {
  const [range, setRange] = useState(0)
  const [open, setOpen] = useState<string | null>('ads')
  // the last 30 days: a share of the total, the way a month of a year would read
  const scale = (x: number) => (range === 0 ? x : Math.max(0, Math.round(x * 0.36)))
  const shown = rows
    .map((r) => ({ ...r, min: r.min === undefined ? undefined : scale(r.min), n: r.n === undefined ? undefined : scale(r.n) }))
    .filter((r) => (r.min ?? r.n ?? 0) > 0)
  return (
    <section className="tfg-section">
      <header className="tfg-head">
        <h2 className="tfg-head__title">ما استمتعت به</h2>
        <span className="tfg-body">{range === 0 ? sinceLine : 'خلال آخر 30 يومًا.'}</span>
      </header>
      {!trial && (
        <div className="tp2-range">
          <SegmentedControl segments={['منذ اشتراكك', 'آخر 30 يومًا']} value={range} onChange={setRange} />
        </div>
      )}
      <div className="tp2-enjoyed">
        {shown.map((r) => (
          <div key={r.id} className="tp2-erow" data-open={open === r.id || undefined} {...tap(() => setOpen(open === r.id ? null : r.id))}>
            <div className="tp2-erow__line">
              <Mark id={r.id} />
              <span className="tp2-erow__name">{r.name}</span>
              <span className="tp2-erow__val">{r.min !== undefined ? about(r.min) : times(r.n!)}</span>
              <Icon name="chevron-down" size={16} className="tp2-erow__chev" />
            </div>
            <div className="tp2-erow__how"><span>{HOW[r.id]}</span></div>
          </div>
        ))}
      </div>
    </section>
  )
}

/** What he hasn't tried, as Careem's benefit tiles: the name, what it gives,
 *  «جرّبها», the drawing at the end. Before his first match it is the whole plan. */
export function TryTiles({ items, basic, first, onPick }: { items: { id: string; name: ReactNode }[]; basic: boolean; first: boolean; onPick: (id: string) => void }) {
  return (
    <section className="tfg-section">
      <header className="tfg-head">
        <h2 className="tfg-head__title">{first ? 'ما تشمله باقتك' : 'ابدأ بمزايا لم تجرّبها'}</h2>
        <span className="tfg-body">{first ? 'كلها معك من أول مباراة.' : 'وكلها ضمن باقتك.'}</span>
      </header>
      <div className="tp2-try" data-plan={planAttr(basic)}>
        {items.map((f) => (
          <div key={f.id} className="tp2-try__tile" {...tap(() => onPick(f.id))}>
            <span className="tp2-try__text">
              <span className="tp2-try__name">{f.name}</span>
              <span className="tp2-try__gives">{GIVES[f.id]}</span>
              <span className="tp2-try__cta">جرّبها<Icon name="chevron-right" size={14} /></span>
            </span>
            <Art id={f.id} basic={basic} className="tp2-try__art" />
          </div>
        ))}
      </div>
    </section>
  )
}
