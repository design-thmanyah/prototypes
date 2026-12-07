import type { CSSProperties, HTMLAttributes, ReactNode } from 'react'
import { Icon } from '../../parts/Icon'
import { Thumbnail, VideoBadge } from '../Cards'
import { press } from '../press'
import './Cards.css'

export type WebVideoState = 'default' | 'upcoming' | 'live' | 'watched' | 'continue'

export interface WebVideoCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  layout?: 'vertical' | 'horizontal'
  state?: WebVideoState
  src?: string
  alt?: string
  title: ReactNode
  /** Horizontal only: two lines at 50%. */
  description?: ReactNode
  /** The meta line, joined with a bold white dot: «32 دقيقة», «قبل يومين». Continue watching drops it. */
  meta?: ReactNode[]
  /** Upcoming: the countdown «23:59:59». Continue: what's left «34د». */
  label?: ReactNode
  /** Continue: how much is watched, 0 to 1. */
  progress?: number
  /** Pins the horizontal card's hover panel (a still). */
  hover?: boolean
  /** Vertical width; 318 by default (338 at most). */
  width?: number
  onOpen?: () => void
}

/** The state mark on a web thumbnail. Upcoming is a bare black pill with the countdown, watched a 24 disc with the rewatch glyph. */
function WebBadge({ state, label, progress }: { state: WebVideoState; label?: ReactNode; progress?: number }) {
  if (state === 'live') return <VideoBadge kind="live" />
  if (state === 'continue') return <VideoBadge kind="continue" label={label} progress={progress} />
  if (state === 'upcoming') return <span className="thm-web-vbadge" data-kind="upcoming"><bdi>{label}</bdi></span>
  if (state === 'watched') return <span className="thm-web-vbadge" data-kind="watched"><Icon name="rewatch" size={12} /></span>
  return null
}

/**
 * TDS Web Video card. Vertical: the 318 × 179 thumbnail at 24 with the 12%
 * hairline, then the title (16/20 medium, two lines) and the meta at 75%.
 * Horizontal: a 538 row, the 358 × 202 thumbnail at the start and the
 * words at the end (18/22 title, description at 50%, the meta); hovered, a
 * 6% panel at 32 rounds out behind it. The states sit on the thumbnail:
 * upcoming countdown, the red live pill, watched, continue with its rail.
 * The card is the target `video`.
 */
export function WebVideoCard({ layout = 'vertical', state = 'default', src, alt, title, description, meta, label, progress, hover, width, onOpen, className, style, ...rest }: WebVideoCardProps) {
  const showMeta = state !== 'continue' && meta && meta.length > 0
  return (
    <div
      {...rest}
      className={`thm-web-vcard${className ? ` ${className}` : ''}`}
      data-layout={layout}
      data-hover={hover || undefined}
      data-target="video"
      data-cursor="hand"
      style={layout === 'vertical' && width ? { width, ...style } : style}
      {...press(onOpen)}
    >
      <Thumbnail className="thm-web-vcard__thumb" src={src} alt={alt} badge={<WebBadge state={state} label={label} progress={progress} />} />
      <div className="thm-web-vcard__content">
        <span className="thm-web-vcard__title">{title}</span>
        {layout === 'horizontal' && description && <span className="thm-web-vcard__description">{description}</span>}
        {showMeta && (
          <span className="thm-web-vcard__meta">
            {meta!.map((m, i) => (
              <span key={i} className="thm-web-vcard__meta-item">{i > 0 && <b className="thm-web-vcard__sep">.</b>}{m}</span>
            ))}
          </span>
        )}
      </div>
    </div>
  )
}

/**
 * TDS Web Club card: a 142 circle filled with the club's own colour (Al
 * Nassr's yellow, Al Hilal's blue), the 12% hairline and a 90 crest, the
 * name under it at 14/18 medium. Target `club`.
 */
export function WebClubCard({ crest, name, color, onOpen }: { crest?: string; name: ReactNode; /** The club's brand colour. */ color?: string; onOpen?: () => void }) {
  return (
    <div className="thm-web-club" data-target="club" data-cursor="hand" {...press(onOpen)}>
      <span className="thm-web-club__disc" style={color ? ({ '--thm-web-club': color } as CSSProperties) : undefined}>
        {crest && <img src={crest} alt="" />}
      </span>
      <span className="thm-web-club__name">{name}</span>
    </div>
  )
}
