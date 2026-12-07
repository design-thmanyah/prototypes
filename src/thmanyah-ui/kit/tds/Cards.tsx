import type { CSSProperties, HTMLAttributes, ReactNode } from 'react'
import { Icon } from '../parts/Icon'
import { press } from './press'
import './Cards.css'

type Art = { src?: string; alt?: string }

const art = ({ src, alt = '' }: Art) => (src ? <img className="thm-art__img" src={src} alt={alt} /> : null)

/**
 * TDS video state badge, the corner mark on a thumbnail. play: a black 50%
 * disc with a play glyph. live: the red pill with «مباشر» and the signal
 * glyph. continue: what's left («34د») with a 30px mini rail that fills from
 * the left and a play glyph. upcoming: a bell and the countdown.
 */
export function VideoBadge({ kind, label, progress = 0.6 }: { kind: 'play' | 'live' | 'continue' | 'upcoming'; label?: ReactNode; progress?: number }) {
  if (kind === 'play') return <span className="thm-vbadge" data-kind="play"><Icon name="play-fill" size={12} /></span>
  return (
    <span className="thm-vbadge" data-kind={kind}>
      {kind === 'live' && <><span>{label ?? 'مباشر'}</span><Icon name="live" size={14} /></>}
      {kind === 'continue' && (
        <>
          <bdi>{label}</bdi>
          <span className="thm-vbadge__rail" dir="ltr"><span style={{ width: `${progress * 100}%` }} /></span>
          <Icon name="play-fill" size={12} />
        </>
      )}
      {kind === 'upcoming' && <><Icon name="bell" size={12} /><bdi>{label}</bdi></>}
    </span>
  )
}

export interface ThumbnailProps extends Art, HTMLAttributes<HTMLDivElement> {
  /** 24 (the default), 20 or 16. */
  corner?: 24 | 20 | 16
  /** The state badge, bottom corner: a `VideoBadge`. */
  badge?: ReactNode
  /** A black 40% wash over the art (under a badge or a lock). */
  dim?: boolean
  onOpen?: () => void
}

/** TDS Card/Thumbnail: 16:9 artwork on #1a1a1a with the 12% hairline. */
export function Thumbnail({ src, alt, corner = 24, badge, dim, onOpen, className, style, ...rest }: ThumbnailProps) {
  return (
    <div {...rest} className={`thm-thumb thm-art${className ? ` ${className}` : ''}`} style={{ '--thm-corner': `${corner}px`, ...style } as CSSProperties} data-dim={dim || undefined} {...press(onOpen)}>
      {art({ src, alt })}
      {badge && <span className="thm-thumb__badge">{badge}</span>}
    </div>
  )
}

export interface CardContentProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode
  description?: ReactNode
  /** The meta line: date, length. Joined with a bold dot. */
  meta?: ReactNode[]
  /** The green seal before the meta: needs a plan. */
  subscription?: boolean
  /** One line, no description: the continue-watching rail. */
  compact?: boolean
  /** The more glyph pressed. */
  onMore?: () => void
}

/**
 * TDS Card/Content: the words under a thumbnail. A 16/20 title (two lines
 * at most) with the more glyph at its end, a description at 50%, then the
 * meta at 75%.
 */
export function CardContent({ title, description, meta, subscription, compact, onMore, className, ...rest }: CardContentProps) {
  return (
    <div {...rest} className={`thm-content${className ? ` ${className}` : ''}`} data-compact={compact || undefined}>
      <div className="thm-content__head">
        <span className="thm-content__title">{title}</span>
        <span className="thm-content__more" {...press(onMore, 'المزيد')}><Icon name="more" size={24} /></span>
      </div>
      {!compact && description && <span className="thm-content__description">{description}</span>}
      {!compact && meta && (
        <span className="thm-content__meta">
          {subscription && <Icon name="subscription-basic" size={16} />}
          {meta.map((m, i) => (
            <span key={i} className="thm-content__meta-item">{i > 0 && <b className="thm-content__sep">·</b>}{m}</span>
          ))}
        </span>
      )}
    </div>
  )
}

/** TDS Moment card: a 9:16 vertical video, 16px corners, the views and a title over the art at its foot. */
export function MomentCard({ src, alt, title, views, width = 164, onOpen, className, style, ...rest }: Art & Omit<HTMLAttributes<HTMLDivElement>, 'title'> & { title: ReactNode; views?: ReactNode; width?: number; onOpen?: () => void }) {
  return (
    <div {...rest} className={`thm-moment thm-art${className ? ` ${className}` : ''}`} style={{ width, ...style }} {...press(onOpen)}>
      {art({ src, alt })}
      <div className="thm-moment__text">
        {views && <span className="thm-moment__views">{views}</span>}
        <span className="thm-moment__title">{title}</span>
      </div>
    </div>
  )
}

/** TDS Show card: a 4:5 poster with no words on it (the poster carries its title). 18px corners on mobile, 24 on web. */
export function ShowCard({ src, alt, width = 170, web, onOpen, className, style, ...rest }: Art & HTMLAttributes<HTMLDivElement> & { width?: number; web?: boolean; onOpen?: () => void }) {
  return (
    <div {...rest} className={`thm-show thm-art${className ? ` ${className}` : ''}`} data-web={web || undefined} style={{ width, ...style }} {...press(onOpen, alt)}>
      {art({ src, alt })}
    </div>
  )
}

/** TDS League card: a 2:3 poster at 16px, its name and season centered under it. */
export function LeagueCard({ src, alt, name, season, width = 160, onOpen, className, style, ...rest }: Art & HTMLAttributes<HTMLDivElement> & { name: ReactNode; season?: ReactNode; width?: number; onOpen?: () => void }) {
  return (
    <div {...rest} className={`thm-league${className ? ` ${className}` : ''}`} style={{ width, ...style }} {...press(onOpen)}>
      <div className="thm-league__art thm-art">{art({ src, alt })}</div>
      <div className="thm-league__caption">
        <span className="thm-league__name">{name}</span>
        {season && <span className="thm-league__season">{season}</span>}
      </div>
    </div>
  )
}

/**
 * TDS Club card. In a rail, a circle (#1a1a1a, the hairline) around the crest
 * with the name under it; `grid` is the 173px square tile with a larger crest.
 */
export function ClubCard({ src, alt, name, size = 'sm', grid, selected, onOpen, className, ...rest }: Art & HTMLAttributes<HTMLDivElement> & { name: ReactNode; size?: 'sm' | 'md'; grid?: boolean; /** Picked (onboarding: choose your clubs): a white ring. */ selected?: boolean; onOpen?: () => void }) {
  return (
    <div {...rest} className={`thm-club${className ? ` ${className}` : ''}`} data-size={size} data-grid={grid || undefined} data-selected={selected || undefined} {...press(onOpen)} aria-pressed={onOpen && selected !== undefined ? selected : undefined}>
      <span className="thm-club__disc">{src && <img src={src} alt={alt ?? ''} />}</span>
      <span className="thm-club__name">{name}</span>
    </div>
  )
}

/** TDS Top 10 numeral: the rank in 110px bold at 20% white with a white outline, beside its poster. */
export function TopTenRank({ n, size = 'md' }: { n: number; size?: 'xs' | 'sm' | 'md' | 'lg' }) {
  return <span className="thm-rank" data-size={size} dir="ltr">{n}</span>
}
