import type { HTMLAttributes } from 'react'
import { press } from '../press'
import './PosterCard.css'

export type PosterCardSize = 'small' | 'medium'

export interface PosterCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The poster (2:3 for a film, 4:5 for a show). */
  src?: string
  /** The accessible name: the title the poster draws. */
  title?: string
  size?: PosterCardSize
  onOpen?: () => void
}

function Poster({ kind, src, title, size = 'small', onOpen, className, ...rest }: PosterCardProps & { kind: 'movie' | 'show' }) {
  return (
    <div {...rest} className={`thm-m-poster${className ? ` ${className}` : ''}`} data-kind={kind} data-size={size} role={onOpen ? undefined : 'img'} aria-label={title} data-cursor={onOpen ? 'hand' : undefined} {...press(onOpen, title)}>
      {src && <img data-glass-art="" src={src} alt="" />}
    </div>
  )
}

/** TDS Movie Card (4306:166): the 2:3 poster at 16 corners on #1a1a1a. Small 115 × 172, Medium 152 × 228. */
export function MovieCard(props: PosterCardProps) {
  return <Poster kind="movie" {...props} />
}

/** TDS Show Card (4306:175): the 4:5 poster at 16 corners on #1a1a1a. Small 128 × 160, Medium 170 × 212. */
export function ShowCard(props: PosterCardProps) {
  return <Poster kind="show" {...props} />
}
