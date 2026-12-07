import type { HTMLAttributes, ReactNode } from 'react'
import { Icon } from '../../parts/Icon'
import { tap } from '../../prototype'
import { press } from '../press'
import { SectionTitle } from '../SectionTitle'
import { Thumbnail } from '../Cards'
import { Material } from './LiquidGlass'
import './Cards.css'

/**
 * A mobile rail (Section page 376:33868): the SectionTitle at Title/md bold
 * 16/20 at the start, the cards 16 below it and 16 apart, running off the
 * end edge. The row scrolls sideways for real.
 */
export function Rail({ title, link, onLink, children, className, ...rest }: Omit<HTMLAttributes<HTMLElement>, 'title'> & { title: ReactNode; link?: ReactNode; onLink?: () => void }) {
  return (
    <section {...rest} className={`thm-m-rail${className ? ` ${className}` : ''}`}>
      <SectionTitle size="sm" title={title} link={link} onLink={onLink} />
      <div className="thm-m-rail__row">{children}</div>
    </section>
  )
}

export interface VideoCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  src?: string
  title: ReactNode
  /** «مدة الفيديو • التاريخ»: joined with a bold dot, 12/16 at 75%. */
  meta?: ReactNode[]
  /** A badge on the thumb's corner (a kit `VideoBadge`). */
  badge?: ReactNode
  /** sm 230, md 270, lg 300 wide (vertical card). */
  size?: 'sm' | 'md' | 'lg'
  onOpen?: () => void
  onMore?: () => void
}

const W = { sm: 230, md: 270, lg: 300 }

// A control inside a pressable card: its press must not open the card too
const inner = (fn: (() => void) | undefined, label: string) => {
  if (!fn) return {}
  const p = tap(fn, label)
  return {
    ...p,
    onClick: (e: { stopPropagation: () => void }) => { e.stopPropagation(); fn() },
    onKeyDown: (e: { key: string; preventDefault: () => void; stopPropagation: () => void }) => { e.stopPropagation(); p.onKeyDown(e) },
  }
}

/**
 * TDS Video card, mobile (Card page 684:1330). What differs from master:
 * the thumb is 16 (not 24) with the 12% hairline on #1a1a1a, and the title
 * is Title/sm 14/18 medium (not 16/20), two lines at most, with a 20 more
 * glyph; the meta at 12/16 and 75%. Built on the kit's `Thumbnail`.
 */
export function VideoCard({ src, title, meta, badge, size = 'sm', onOpen, onMore, className, style, ...rest }: VideoCardProps) {
  return (
    <div {...rest} className={`thm-m-vcard${className ? ` ${className}` : ''}`} style={{ width: W[size], ...style }}>
      <Thumbnail src={src} corner={16} badge={badge} onOpen={onOpen} />
      <div className="thm-m-vcard__head">
        <span className="thm-m-vcard__title">{title}</span>
        <span className="thm-m-vcard__more" data-cursor="hand" {...inner(onMore, 'المزيد')}><Icon name="more" size={20} /></span>
      </div>
      {meta && (
        <span className="thm-m-vcard__meta">
          {meta.map((m, i) => <span key={i}>{i > 0 && <b>·</b>}{m}</span>)}
        </span>
      )}
    </div>
  )
}

export interface ArtTeam {
  name: ReactNode
  crest: string
}

export interface ArtMatchCardProps extends HTMLAttributes<HTMLDivElement> {
  home: ArtTeam
  away: ArtTeam
  /** The cover behind it. */
  cover?: string
  /** The competition mark, top start (27 by 24 in a 50 by 24 box). */
  mark?: string
  live?: boolean
  /** Upcoming: the pill's words («السبت | 9:00 م»). */
  when?: ReactNode
  score?: [ReactNode, ReactNode]
  penalties?: [ReactNode, ReactNode]
  /** Live: the clock between the scores («50:00»). */
  clock?: ReactNode
  /** Upcoming: the bell rung (the pill shows the solid bell). */
  reminded?: boolean
  onOpen?: () => void
  /** Upcoming: the pill pressed. */
  onRemind?: () => void
}

/**
 * TDS Match card, mobile and tablet (1124:3397): the art-backed 230 by 160
 * card, 18 corners, the 12% hairline, 6 padding over the cover and a fade
 * to 75% black. Top: the competition mark and the state pill (upcoming: 50%
 * black with a 12% edge, the time and a bell at 14; live: red «مباشر» with
 * the signal glyph). Foot: upcoming, two teams (42 crests, 12/16 at 85%)
 * split by a slanted hairline; live, 36 crests, names 10/12 at 50%, and the
 * 24/28 bold scores at 85% around the clock. Not master's 113-tall card.
 */
export function ArtMatchCard({ home, away, cover, mark, live, when, score, penalties, clock, reminded, onOpen, onRemind, className, ...rest }: ArtMatchCardProps) {
  const team = (t: ArtTeam) => (
    <span className="thm-m-amatch__team">
      <img src={t.crest} alt="" />
      <span>{t.name}</span>
    </span>
  )
  return (
    <div {...rest} className={`thm-m-amatch${className ? ` ${className}` : ''}`} data-live={live || undefined} data-cursor="hand" {...press(onOpen)}>
      {cover && <img className="thm-m-amatch__cover" data-glass-art="" src={cover} alt="" />}
      <div className="thm-m-amatch__top">
        <span className="thm-m-amatch__mark">{mark && <img src={mark} alt="" />}</span>
        {live ? (
          <span className="thm-m-amatch__pill" data-live="">مباشر<Icon name="live" size={14} /></span>
        ) : (
          <Material as="span" tint="black" className="thm-m-amatch__pill" data-cursor="hand" {...inner(onRemind, reminded ? 'ألغِ التذكير' : 'ذكّرني')}>
            <bdi>{when}</bdi>
            <Icon name={reminded ? 'bell-fill' : 'bell'} size={14} />
          </Material>
        )}
      </div>
      <div className="thm-m-amatch__foot">
        {live ? (
          <>
            {team(home)}
            <span className="thm-m-amatch__scores">
              <span className="thm-m-amatch__goal">{score?.[0]}{penalties && <small>({penalties[0]})</small>}</span>
              <span className="thm-m-amatch__clock"><bdi>{clock}</bdi></span>
              <span className="thm-m-amatch__goal">{score?.[1]}{penalties && <small>({penalties[1]})</small>}</span>
            </span>
            {team(away)}
          </>
        ) : (
          <>
            {team(home)}
            <span className="thm-m-amatch__slant" />
            {team(away)}
          </>
        )}
      </div>
    </div>
  )
}

/**
 * TDS Live Event card (3217:810): the same 230 by 160 art card with the
 * date pill (or red «مباشر») and a two-line title at its foot, 13/18 medium
 * at the start.
 */
export function LiveEventCard({ cover, title, live, when, reminded, onOpen, onRemind, className, ...rest }: Omit<HTMLAttributes<HTMLDivElement>, 'title'> & { cover?: string; title: ReactNode; live?: boolean; when?: ReactNode; reminded?: boolean; onOpen?: () => void; onRemind?: () => void }) {
  return (
    <div {...rest} className={`thm-m-amatch${className ? ` ${className}` : ''}`} data-live={live || undefined} data-cursor="hand" {...press(onOpen)}>
      {cover && <img className="thm-m-amatch__cover" data-glass-art="" src={cover} alt="" />}
      <div className="thm-m-amatch__top">
        <span />
        {live ? (
          <span className="thm-m-amatch__pill" data-live="">مباشر<Icon name="live" size={14} /></span>
        ) : (
          <Material as="span" tint="black" className="thm-m-amatch__pill" data-cursor="hand" {...inner(onRemind, reminded ? 'ألغِ التذكير' : 'ذكّرني')}>
            <bdi>{when}</bdi>
            <Icon name={reminded ? 'bell-fill' : 'bell'} size={14} />
          </Material>
        )}
      </div>
      <span className="thm-m-amatch__title">{title}</span>
    </div>
  )
}
