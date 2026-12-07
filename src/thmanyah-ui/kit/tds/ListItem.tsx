import type { HTMLAttributes, ReactNode } from 'react'
import { Icon } from '../parts/Icon'
import { press } from './press'
import './ListItem.css'

export interface LeadingVisualProps {
  /** club: the crest in a #1a1a1a circle. league: the mark in a rounded square. player: a round photo, with its rating hanging under it. */
  type?: 'club' | 'league' | 'player' | 'placeholder'
  src?: string
  size?: 'lg' | 'md'
  /** Club only: the crest bare, no disc (36, or 30 at md). */
  bare?: boolean
  /** Player only: the match rating under the photo. */
  rating?: number
}

/**
 * TDS Leading Visual: what leads a list row. Club crests sit in circles,
 * league marks in rounded squares, both on #1a1a1a with 12px padding.
 */
export function LeadingVisual({ type = 'placeholder', src, size = 'lg', bare, rating }: LeadingVisualProps) {
  return (
    <span className="thm-lead" data-type={type} data-size={size} data-bare={bare || undefined}>
      {src && <img src={src} alt="" />}
      {type === 'player' && rating !== undefined && <PlayerRating score={rating} />}
    </span>
  )
}

/**
 * TDS Player Rating: a 16px pill. Green from 8.0 (one of the few places
 * green isn't about paying), yellow 7 to 7.9, gold 6 to 6.9, red under 6
 * (with white text).
 */
export function PlayerRating({ score }: { score: number }) {
  const tone = score >= 8 ? 'high' : score >= 7 ? 'good' : score >= 6 ? 'fair' : 'low'
  return <span className="thm-rating" data-tone={tone}>{score.toFixed(1)}</span>
}

/** TDS referee card mark, 16px: yellow, red, or the second yellow (a yellow behind a red). */
export function RefCard({ type = 'yellow', size = 16 }: { type?: 'yellow' | 'red' | 'double'; size?: number }) {
  return <Icon name={type === 'double' ? 'referee-cards' : 'referee-card'} size={size} className={`thm-refcard thm-refcard--${type}`} />
}

/** TDS Follow / Following: the white sm pill «تابع», or the frosted «تتابعه» once followed. Target `follow`. */
export function FollowButton({ following, children, onClick }: { following?: boolean; children?: ReactNode; onClick?: () => void }) {
  return (
    <span className="thm-btn" data-size="sm" data-variant={following ? 'tertiary' : undefined} data-target="follow" data-cursor="hand" {...press(onClick)} aria-pressed={onClick ? !!following : undefined}>
      {children ?? (following ? 'تتابعه' : 'تابع')}
    </span>
  )
}

export type EventKind = 'goal' | 'own-goal' | 'yellow' | 'red' | 'second-yellow' | 'penalty-scored' | 'penalty-missed' | 'substitution' | 'disallowed' | 'injury' | 'whistle'

const GLYPH: Record<EventKind, Parameters<typeof Icon>[0]['name']> = {
  goal: 'goal-fill', 'own-goal': 'goal-fill', yellow: 'referee-card', red: 'referee-card', 'second-yellow': 'referee-cards',
  'penalty-scored': 'penalty-scored', 'penalty-missed': 'penalty-missed', substitution: 'substitution', disallowed: 'disallowed-goal',
  injury: 'injury', whistle: 'whistle',
}

/**
 * TDS Event Type: a match event's glyph on a 20% white disc (24 with a 16
 * glyph; lg 30 with a 20 glyph). Cards keep their colors, an own goal is
 * red, a substitution two-tone: green up (on), red down (off).
 */
export function EventIcon({ kind, size = 'sm' }: { kind: EventKind; size?: 'sm' | 'lg' }) {
  return (
    <span className="thm-event-icon" data-kind={kind} data-size={size}>
      <Icon name={GLYPH[kind]} size={size === 'lg' ? 20 : 16} />
    </span>
  )
}

/**
 * TDS list item Metadata trailing: a player's events in the match, each a
 * 24px disc over its minute («75'»).
 */
export function EventTally({ events }: { events: { kind: EventKind; minute: ReactNode }[] }) {
  return (
    <span className="thm-tally">
      {events.map((e, i) => (
        <span key={i} className="thm-tally__item">
          <EventIcon kind={e.kind} />
          <bdi className="thm-tally__minute">{e.minute}</bdi>
        </span>
      ))}
    </span>
  )
}

export interface ListItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** A `LeadingVisual`. */
  lead?: ReactNode
  title: ReactNode
  subtitle?: ReactNode
  /** A shirt number beside the title, at 50%. */
  number?: ReactNode
  /** The end: a `FollowButton`, an `EventTally`, a number. */
  trailing?: ReactNode
  size?: 'lg' | 'md'
  /** The row pressed (not its trailing control): open it. */
  onOpen?: () => void
}

/**
 * TDS List Item: a club, league or player row. 56 tall at lg (46 at md), the
 * visual at the start (the right), a bold 14/18 title over a 12/16 subtitle
 * at 50%, the trailing element at the end. No fill, no divider: rows sit
 * straight on black.
 */
export function ListItem({ lead, title, subtitle, number, trailing, size = 'lg', onOpen, className, ...rest }: ListItemProps) {
  return (
    <div {...rest} className={`thm-li${className ? ` ${className}` : ''}`} data-size={size}>
      <div className="thm-li__main" {...press(onOpen)}>
        {lead}
        <div className="thm-li__text">
          <span className="thm-li__head">
            <span className="thm-li__title">{title}</span>
            {number !== undefined && <span className="thm-li__number">{number}</span>}
          </span>
          {subtitle && <span className="thm-li__subtitle">{subtitle}</span>}
        </div>
      </div>
      {trailing}
    </div>
  )
}

/**
 * TDS Timeline Event: one event of a match on the centre line. The minute
 * over the icon, the names hanging to one side: `side="start"` for the home
 * team (the right in Arabic), `end` for the away team. A substitution
 * colors the incoming player green and the outgoing red.
 */
export function TimelineEvent({ kind, minute, primary, secondary, side = 'start', size = 'sm' }: { kind: EventKind; minute: ReactNode; primary: ReactNode; secondary?: ReactNode; side?: 'start' | 'end'; size?: 'sm' | 'lg' }) {
  const names = (
    <span className="thm-tl__names">
      <span className="thm-tl__primary">{primary}</span>
      {secondary && <span className="thm-tl__secondary">{secondary}</span>}
    </span>
  )
  return (
    <div className="thm-tl" data-size={size} data-side={side} data-sub={kind === 'substitution' || undefined}>
      <bdi className="thm-tl__minute">{minute}</bdi>
      <div className="thm-tl__row">
        <span className="thm-tl__side">{side === 'start' && names}</span>
        <EventIcon kind={kind} size={size} />
        <span className="thm-tl__side">{side === 'end' && names}</span>
      </div>
    </div>
  )
}

/** TDS Timeline period marker: a 12% card with the period's name over the whistle. */
export function PeriodMarker({ children }: { children: ReactNode }) {
  return (
    <div className="thm-period">
      <span>{children}</span>
      <EventIcon kind="whistle" />
    </div>
  )
}
