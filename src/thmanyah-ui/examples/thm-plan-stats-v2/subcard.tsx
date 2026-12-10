import type { ReactNode } from 'react'
import { Icon, tap, type IconName } from '../../kit'
import hdrImg from './banner/hdr.jpg'
import liveImg from './banner/live.jpg'
import qualityImg from './banner/quality.jpg'
import voiceImg from './banner/voice.jpg'
import devicesImg from './banner/devices.webp'
import goodStill from './stills/quality-good.jpg'
import eventsStill from './stills/match-events.jpg'
import gridStill from './stills/three-views-grid.jpg'

// Version 2 of the settings entry (محمد / كريم, 7 Dec 2026), in three
// directions, all built on talabat pro's account card: a card in the plan's
// colour under the name, what the plan got him as one figure, the features as
// small tiles, and a strip at the foot that points at what he hasn't tried.
// It replaces the ads banner and the «إدارة الاشتراك» row. The ground is the
// TDS plan card; the plan colour is a wash, a hairline and the icon chips.
// References on Mobbin: Uber One's «Money saved», Thrive Market's savings
// card, Gopuff FAM's benefit tiles, Coinbase One's «Maximize your savings».

// Each feature's picture, for the sheets and the الاشتراك cards
export const PHOTO: Record<string, { src: string; pos?: string; contain?: boolean; zoom?: number }> = {
  '4k': { src: qualityImg, pos: '60% 30%', zoom: 1.55 },
  hdr: { src: hdrImg, pos: '50% 30%' },
  voice: { src: voiceImg, pos: '45% 20%', zoom: 1.6 },
  multi: { src: gridStill, pos: '50% 50%' },
  devices: { src: devicesImg, contain: true },
  rewind: { src: liveImg, pos: '50% 40%' },
  events: { src: eventsStill, pos: '50% 40%' },
  ads: { src: goodStill, pos: '50% 35%' },
  fhd: { src: qualityImg, pos: '60% 30%', zoom: 1.55 },
}
export const Photo = ({ id }: { id: string }) => {
  const p = PHOTO[id]
  return <img data-contain={p.contain || undefined} src={p.src} alt="" draggable={false} style={{ objectPosition: p.pos, ['--z' as string]: p.zoom ?? 1.12 }} />
}

export type Feat = { id: string; name: ReactNode; value?: ReactNode }
/** The figure the plan got him, and the few words that say what it is:
 *  «6 ساعات» «بدون إعلانات»; before his first match «8 مزايا» «في باقتك» */
export type Hero = { figure: ReactNode; line: ReactNode; art: string }
/** The strip at the foot: what's left, and where it goes */
export type Foot = { line?: ReactNode; link: string; onLink: () => void }
type Props = {
  basic: boolean
  planName: string
  status: ReactNode
  onOpen: () => void
  hero: Hero
  used: Feat[]
  untried: Feat[]
  foot: Foot
  onPick: (id: string) => void
  /** Since when the figure counts: «منذ بدأت تجربتك», «منذ اشتراكك» */
  since?: ReactNode
  /** Every feature he used, ad-free time included, for the list */
  all?: Feat[]
  /** The 3D glass badge (/frosted-glass/), in the plan seal's place */
  glass?: ReactNode
}

// The feature illustrations in the plan's colour: green on الأساسية, and the
// same drawings recoloured gold on المميزة (./illos-gold, the face #E2B719 as
// the seal, the side #F3E09A)
const GREEN = import.meta.glob<string>('../thm-feature-list/illos/*.svg', { eager: true, query: '?url', import: 'default' })
const GOLD = import.meta.glob<string>('./illos-gold/*.svg', { eager: true, query: '?url', import: 'default' })
export const Art = ({ id, basic, className = 'tp2-art' }: { id: string; basic: boolean; className?: string }) => (
  <span className={className} aria-hidden>
    <img src={basic ? GREEN[`../thm-feature-list/illos/${id}.svg`] : GOLD[`./illos-gold/${id}.svg`]} alt="" draggable={false} />
  </span>
)
export const Seal = ({ basic, size = 20 }: { basic: boolean; size?: number }) => (
  <Icon name={basic ? 'subscription-basic' : 'subscription-premium'} size={basic ? Math.round(size * 0.9) : size} className="tp2-seal" />
)
const PlanRow = ({ basic, planName, status, onOpen, bare }: Pick<Props, 'basic' | 'planName' | 'status' | 'onOpen'> & { bare?: boolean }) => (
  <div className="tp2-planrow" {...tap(onOpen)} data-target="sub" data-cursor="hand">
    <span className="tp2-planrow__name">{!bare && <Seal basic={basic} size={18} />}{planName}</span>
    <span className="tp2-planrow__status">{status}</span>
  </div>
)
const Figure = ({ hero }: { hero: Hero }) => (
  <div className="tp2-hero">
    <span className="tp2-hero__figure">{hero.figure}</span>
    <span className="tp2-hero__line">{hero.line}</span>
  </div>
)
export const FootStrip = ({ foot }: { foot: Foot }) => (
  <div className="tp2-foot" {...tap(foot.onLink)}>
    {foot.line && <span className="tp2-foot__line">{foot.line}</span>}
    <span className="tp2-foot__link">{foot.link}<Icon name="chevron-right" size={16} /></span>
  </div>
)
// A feature: its drawing, his number if he used it, its name. One he hasn't
// used has no number, and that is the whole difference.
const Feature = ({ f, basic, onPick, className }: { f: Feat; basic: boolean; onPick: (id: string) => void; className: string }) => (
  <div className={className} data-fresh={f.value === undefined || undefined} {...tap(() => onPick(f.id))}>
    <Art id={f.id} basic={basic} />
    {f.value !== undefined && <span className="tp2-feat__val">{f.value}</span>}
    <span className="tp2-feat__name">{f.name}</span>
  </div>
)

// ─────────────────────────────────────────────────────────────────────────
// أ · بطاقة برو. talabat pro's card: the plan, one big figure, three
// features, a strip in the plan's colour at the foot.

export function ProCard({ hero, used, untried, foot, onPick, ...plan }: Props) {
  const tiles = [...used, ...untried].slice(0, 3)
  return (
    <div className="tp2-sub tp2-pro" data-plan={plan.basic ? 'basic' : 'premium'}>
      <div className="tp2-pro__body">
        <div className="tp2-pro__head" data-glass={!!plan.glass || undefined}>
          <div className="tp2-pro__lead">
            <PlanRow {...plan} bare={!!plan.glass} />
            <Figure hero={hero} />
          </div>
          {plan.glass}
        </div>
        <div className="tp2-tiles">
          {tiles.map((f) => <Feature key={f.id} f={f} basic={plan.basic} onPick={onPick} className="tp2-feat tp2-tile" />)}
        </div>
      </div>
      <FootStrip foot={foot} />
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────
// ب · مختصرة. talabat's small card: the figure as a headline, what's left
// under it, one pill, the drawing at the side. The whole card opens the plan.

export function MiniCard({ hero, foot, ...plan }: Props) {
  return (
    <div className="tp2-sub tp2-mini" data-plan={plan.basic ? 'basic' : 'premium'} {...tap(plan.onOpen)} data-target="sub" data-cursor="hand">
      <div className="tp2-mini__text">
        <span className="tp2-mini__plan"><Seal basic={plan.basic} size={16} />{plan.planName}</span>
        <span className="tp2-mini__head">{hero.figure} {hero.line}</span>
        {foot.line && <span className="tp2-mini__sub">{foot.line}</span>}
        <span className="thm-btn tp2-mini__cta" data-variant="tertiary" data-size="sm" {...tap(foot.onLink)}>{foot.link}</span>
      </div>
      <Art id={hero.art} basic={plan.basic} className="tp2-mini__art" />
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════
// The reference round (8 Dec 2026): talabat pro, Careem Plus, Amazon Prime,
// YouTube Premium and Uber's account screen, each read for one idea, all on
// the flat surface (an 8% white layer, no plan-colour border or wash).

// The glyph each feature has in the app's player; 4K and HDR are badges
const MARK: Record<string, { badge: string } | { icon: IconName }> = {
  '4k': { badge: '4K' }, hdr: { badge: 'HDR' }, fhd: { badge: 'FHD' }, ads: { icon: 'megaphone-off' }, voice: { icon: 'mic' },
  events: { icon: 'goal' }, rewind: { icon: 'rewind-15' }, devices: { icon: 'devices' }, multi: { icon: 'split' },
}
export const Mark = ({ id }: { id: string }) => {
  const m = MARK[id]
  return (
    <span className="tp2-mark" aria-hidden>
      {'badge' in m ? <span className="tp2-mark__badge">{m.badge}</span> : <Icon name={m.icon} size={20} />}
    </span>
  )
}
export const planAttr = (basic: boolean) => (basic ? 'basic' : 'premium')

// ج · سطر القيمة (talabat pro + Uber). أ with the three notes: the figure as
// Uber's value row (what it is on the start side, the number large on the
// end side), the time it counts over under the label, and «جرّبها» where a
// number would be on a feature he hasn't tried, as talabat's «Try Now».
export function ValueCard({ hero, used, untried, foot, onPick, since, ...plan }: Props) {
  const tiles = [...used, ...untried].slice(0, 3)
  return (
    <div className="tp2-sub tp2-pro" data-plan={planAttr(plan.basic)}>
      <div className="tp2-pro__body">
        <PlanRow {...plan} />
        <div className="tp2-vrow">
          <span className="tp2-vrow__text">
            <span className="tp2-vrow__label">{hero.line}</span>
            {since && <span className="tp2-vrow__since">{since}</span>}
          </span>
          <span className="tp2-vrow__num">{hero.figure}</span>
        </div>
        <div className="tp2-tiles">
          {tiles.map((f) => (
            <div key={f.id} className="tp2-feat tp2-tile" {...tap(() => onPick(f.id))}>
              <Art id={f.id} basic={plan.basic} />
              {f.value !== undefined
                ? <span className="tp2-feat__val">{f.value}</span>
                : <span className="tp2-feat__try">جرّبها</span>}
              <span className="tp2-feat__name">{f.name}</span>
            </div>
          ))}
        </div>
      </div>
      <FootStrip foot={foot} />
    </div>
  )
}

// د · بطاقة عرض (Uber's promo tile). A headline, one line that says what he
// gets, the drawing of what to try next running off the corner, and no
// button: the whole tile opens the plan.
export function PromoCard({ hero, untried, foot, since, ...plan }: Props) {
  const art = untried[0]?.id ?? hero.art
  return (
    <div className="tp2-sub tp2-promo" data-plan={planAttr(plan.basic)} {...tap(plan.onOpen)} data-target="sub" data-cursor="hand">
      <span className="tp2-promo__text">
        <span className="tp2-promo__plan"><Seal basic={plan.basic} size={16} />{plan.planName}</span>
        <span className="tp2-promo__head">{hero.figure} {hero.line}{since && <> {since}</>}</span>
        {foot.line && <span className="tp2-promo__sub">{foot.line}</span>}
      </span>
      <Art id={art} basic={plan.basic} className="tp2-promo__art" />
    </div>
  )
}

// هـ · قائمة (YouTube Premium). What he enjoyed as plain rows: the glyph,
// the feature, his figure on the end side; one he hasn't tried says «جرّبها».
// The plan and its date head the list; the strip opens the rest.
export function ListCard({ all = [], untried, foot, onPick, ...plan }: Props) {
  const rows = [...all, ...untried].slice(0, 4)
  const more = all.length + untried.length - rows.length
  return (
    <div className="tp2-sub tp2-list" data-plan={planAttr(plan.basic)}>
      <div className="tp2-list__body">
        <PlanRow {...plan} />
        <div className="tp2-list__rows">
          {rows.map((f) => (
            <div key={f.id} className="tp2-lrow" {...tap(() => onPick(f.id))}>
              <Mark id={f.id} />
              <span className="tp2-lrow__name">{f.name}</span>
              {f.value !== undefined
                ? <span className="tp2-lrow__val">{f.value}</span>
                : <span className="tp2-lrow__try">جرّبها</span>}
            </div>
          ))}
        </div>
      </div>
      <FootStrip foot={more > 0 ? { line: foot.line, link: 'كل المزايا', onLink: foot.onLink } : foot} />
    </div>
  )
}

// و · رقم واحد (Careem Plus). Only the figure, what it counts and when the
// plan renews. No features, no button: the detail is one tap away.
export function FigureCard({ hero, since, ...plan }: Props) {
  return (
    <div className="tp2-sub tp2-one" data-plan={planAttr(plan.basic)} {...tap(plan.onOpen)} data-target="sub" data-cursor="hand">
      {plan.glass}
      <span className="tp2-one__plan">{!plan.glass && <Seal basic={plan.basic} size={18} />}{plan.planName}</span>
      <span className="tp2-one__label">{hero.line}{since && <> {since}</>}</span>
      <span className="tp2-one__num">{hero.figure}</span>
      <span className="tp2-one__date">{plan.status}</span>
    </div>
  )
}

// ز · مربعات (Uber's account screen). One fact per tile on the same flat
// surface: the figure as a value tile, then what's left as a promo tile.
export function TilesCard({ hero, untried, foot, since, ...plan }: Props) {
  const art = untried[0]?.id ?? hero.art
  return (
    <div className="tp2-stack" data-plan={planAttr(plan.basic)}>
      <div className="tp2-sub tp2-vtile" {...tap(plan.onOpen)} data-target="sub" data-cursor="hand">
        <span className="tp2-vrow__text">
          <span className="tp2-vtile__plan"><Seal basic={plan.basic} size={16} />{plan.planName}</span>
          <span className="tp2-vrow__label">{hero.line}</span>
          {since && <span className="tp2-vrow__since">{since}</span>}
        </span>
        <span className="tp2-vrow__num">{hero.figure}</span>
      </div>
      <div className="tp2-sub tp2-promo" {...tap(foot.onLink)}>
        <span className="tp2-promo__text">
          <span className="tp2-promo__head tp2-promo__head--sm">{foot.line ?? foot.link}</span>
          <span className="tp2-promo__sub">{untried.length > 0 ? untried.slice(0, 2).map((f, i) => <span key={f.id}>{i > 0 && ' و'}{f.name}</span>) : 'شوف أرقامك كاملة'}</span>
        </span>
        <Art id={art} basic={plan.basic} className="tp2-promo__art" />
      </div>
    </div>
  )
}

// ح · أوبر ون (Uber One's page). The figure said as one sentence, the
// number in the plan's colour inside it, on its own inner tile; then the
// features as rows with their glyph in the plan's colour: what he hasn't
// tried, or once he has tried everything, what he got. Uber's gold glow is
// left out: the colour lives in the number and the glyphs, not the ground.
export function OneCard({ hero, used, untried, onPick, since, ...plan }: Props) {
  const fresh = untried.length > 0
  // The ad-free time is already the sentence, so it isn't a row too
  const rows = (fresh ? untried : used).slice(0, 3)
  return (
    <div className="tp2-sub tp2-uone" data-plan={planAttr(plan.basic)}>
      <PlanRow {...plan} />
      <div className="tp2-uone__line" {...tap(plan.onOpen)} data-target="sub" data-cursor="hand">
        <span className="tp2-uone__num">{hero.figure}</span> {hero.line}{since && <> {since}</>}
      </div>
      <div className="tp2-uone__group">
        <span className="tp2-uone__title">{fresh ? 'في باقتك ولم تجرّبها' : 'ما استمتعت به'}</span>
        {rows.map((f) => (
          <div key={f.id} className="tp2-lrow tp2-uone__row" {...tap(() => onPick(f.id))}>
            <Mark id={f.id} />
            <span className="tp2-lrow__name">{f.name}</span>
            {f.value !== undefined && <span className="tp2-lrow__val">{f.value}</span>}
          </div>
        ))}
      </div>
    </div>
  )
}
