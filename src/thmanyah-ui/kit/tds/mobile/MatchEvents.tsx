import type { HTMLAttributes, ReactNode } from 'react'
import { Icon, type IconName } from '../../parts/Icon'
import { press } from '../press'
import './MatchEvents.css'

// 􀐯 Match Events (Mobile Library 4681:703): the match page's list of what
// happened, top to bottom in match order. `MatchEvents` (4681:984) is the
// timeline: notes (kick-off, half-time, full-time) between groups;
// `MatchEventsGroup` (4681:702) is one raised block of rows;
// `MatchEventRow` (4749:54796) is one event; `MatchEventNote` (4747:1277) is
// a divider or a pill; `MatchEventIcon` (4720:31) is the 22 event glyphs.
// The time axis runs down the page and never mirrors; minutes and scores
// are Western digits in isolated left-to-right runs.

/** The library's 22 event glyphs (Content / Match Event Icon, 4720:31). */
export type MatchEventKind =
  | 'goal' | 'own-goal' | 'disallowed-goal'
  | 'penalty-scored' | 'penalty-missed' | 'penalty-saved'
  | 'big-chance' | 'offside' | 'handball'
  | 'yellow-card' | 'red-card' | 'second-yellow'
  | 'substitution' | 'injury' | 'var' | 'var-review'
  | 'water-break' | 'added-time' | 'kick-off'
  | 'player-on' | 'player-off' | 'half-time'

/** Every kind, in the library's order. */
export const MATCH_EVENT_KINDS: MatchEventKind[] = [
  'goal', 'own-goal', 'disallowed-goal', 'penalty-scored', 'penalty-missed', 'penalty-saved', 'big-chance', 'offside', 'handball',
  'yellow-card', 'red-card', 'second-yellow', 'substitution', 'injury', 'var', 'var-review', 'water-break', 'added-time', 'kick-off',
  'player-on', 'player-off', 'half-time',
]

/** The library's names for the kinds (the variant names, for labels). */
export const MATCH_EVENT_NAMES: Record<MatchEventKind, string> = {
  goal: 'Goal', 'own-goal': 'Own goal', 'disallowed-goal': 'Disallowed goal', 'penalty-scored': 'Penalty scored', 'penalty-missed': 'Penalty missed',
  'penalty-saved': 'Penalty saved', 'big-chance': 'Big chance', offside: 'Offside', handball: 'Handball', 'yellow-card': 'Yellow card', 'red-card': 'Red card',
  'second-yellow': 'Second yellow → red', substitution: 'Substitution', injury: 'Injury', var: 'VAR', 'var-review': 'VAR review', 'water-break': 'Water break',
  'added-time': 'Added time', 'kick-off': 'Kick-off · second half', 'player-on': 'Player coming on', 'player-off': 'Player coming off', 'half-time': 'Half-time · full-time',
}

// Glyphs in Thmanyah's icon library, and the ink the event library gives
// them. Two-tone ones colour their paths in CSS (data-kind).
const FROM_LIBRARY: Partial<Record<MatchEventKind, IconName>> = {
  goal: 'goal', 'own-goal': 'goal', 'disallowed-goal': 'disallowed-goal', 'penalty-scored': 'penalty-scored', 'penalty-missed': 'penalty-missed',
  'big-chance': 'attack', 'yellow-card': 'referee-card', 'red-card': 'referee-card', 'second-yellow': 'referee-cards', substitution: 'substitution',
  injury: 'injury', var: 'var', 'var-review': 'var', 'kick-off': 'whistle', 'player-on': 'user-up', 'player-off': 'user-down', 'half-time': 'flag',
}
// The few the icon library lacks, from the event library's own vectors (16 grid).
const DRAWN: Partial<Record<MatchEventKind, string>> = {
  'penalty-saved': 'M9.82 6.46V4.52H4.58v1.94Zm1.97-1.94c.18 0 .32.06.46.19.12.14.2.28.2.46v1.8c0 .12-.02.21-.04.27l-.52 2.58c-.1.34-.29.52-.62.52H4.45c-.35 0-.56-.18-.62-.52l-.52-2.58a.83.83 0 0 1-.04-.27V3.23c0-.32.14-.65.39-.9.26-.26.56-.39.92-.39h5.24c.35 0 .65.13.92.39.26.25.39.58.39.9v1.94c0-.18.07-.32.2-.46.13-.13.27-.19.46-.19ZM4.58 12.92v-1.94h6.55v1.94c0 .19-.06.34-.19.46-.14.12-.29.18-.47.18H5.24a.66.66 0 0 1-.47-.18.6.6 0 0 1-.19-.46Z',
  offside: 'M4.58 2.13a.59.59 0 0 0-1.18 0v11.24a.59.59 0 0 0 1.18 0ZM4.58 2.19l7.6 2.52-7.6 2.52Z',
  handball: 'M2.13 10.27V3.82a.8.8 0 0 1 1.59 0v3.93h.64V1.94a.8.8 0 0 1 1.59 0v5.81h.64V1a.8.8 0 0 1 1.59 0v6.75h.64v-5.5a.8.8 0 0 1 1.59 0v7.38h.48l.9-2.22c.14-.34.43-.61.79-.73l.5-.16a.63.63 0 0 1 .79.83l-1.93 4.79a5.1 5.1 0 0 1-4.71 3.15 5.1 5.1 0 0 1-5.1-5.03Z',
  'water-break': 'M4.56 4.96h6.6v8.99h-6.6ZM6.44 2.63h2.83v2.64H6.44ZM5.82 1.39h4.08v1.78H5.82Z',
  'added-time': 'M8.98 14.11c-.37.06-.74.1-1.13.1-3.6 0-6.54-2.9-6.54-6.46S4.26 1.29 7.86 1.29s6.55 2.91 6.55 6.46c0 .38-.04.75-.1 1.11a4.3 4.3 0 0 0-1.86-.46c-.83 0-1.59.25-2.23.68L8.18 7.88V4.52H7.2V8.4l2.25 1.36a3.8 3.8 0 0 0-.47 4.35Zm2.8-4.42v1.94H9.82v1.29h1.96v1.94h1.31v-1.94h1.96v-1.29h-1.96V9.69Z',
}

/** One event glyph, 16 by default, in the event library's colours (cards yellow and red, own goal and injury red, the substitution arrows green and red). */
export function MatchEventIcon({ kind, size = 16, className }: { kind: MatchEventKind; size?: number; className?: string }) {
  const drawn = DRAWN[kind]
  const cls = `thm-m-mev-icon${className ? ` ${className}` : ''}`
  if (drawn) {
    return (
      <svg className={cls} data-kind={kind} viewBox="0 0 16 16" width={size} height={size} aria-hidden>
        <path d={drawn} fill="currentColor" fillRule="evenodd" />
      </svg>
    )
  }
  return (
    <span className={cls} data-kind={kind} style={{ width: size, height: size }} aria-hidden>
      <Icon name={FROM_LIBRARY[kind] ?? 'goal'} size={size} />
    </span>
  )
}

export interface MatchEventRowProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Home rows hang from the start (the right): minute, glyph, then the text; away rows from the end. */
  side?: 'home' | 'away'
  /** The clip at the far side: a thumbnail (`thumbnail` src) with a play glyph, the play glyph alone, or nothing. */
  media?: 'thumbnail' | 'play' | 'none'
  thumbnail?: string
  kind: MatchEventKind
  /** The player («كريم بنزيما»), Medium 12/16. */
  player: ReactNode
  /** The line under it («هدف بالقدم اليمنى»), 12/16 at 85%. */
  detail?: ReactNode
  /** The club crest after the name. */
  crest?: string
  /** «45'» or «90+3'». Western digits, isolated left to right. */
  minute?: ReactNode
  showDetail?: boolean
  showClubLogo?: boolean
  showMinute?: boolean
  /** The raised #1a1a1a backing, 12 corners (the event the player is on). */
  showHighlight?: boolean
  onPress?: () => void
  /** The clip pressed. */
  onMedia?: () => void
}

/**
 * Content / Match Event Row (4749:54796): 4 padding, 8 gaps; 42 tall, 44
 * with a clip. The minute (Medium 12, 32 wide) sits at the row's outer
 * edge, then the glyph in a 24 circle at 10% white, then the player and
 * the detail; the clip (54 × 36, 8 corners) at the far side.
 */
export function MatchEventRow({ side = 'home', media = 'none', thumbnail, kind, player, detail, crest, minute, showDetail = true, showClubLogo = true, showMinute = true, showHighlight, onPress, onMedia, className, ...rest }: MatchEventRowProps) {
  return (
    <div {...rest} className={`thm-m-mev-row${className ? ` ${className}` : ''}`} data-side={side} data-media={media} data-highlight={showHighlight || undefined} data-cursor={onPress ? 'hand' : undefined} {...press(onPress, typeof player === 'string' ? player : undefined)}>
      <span className="thm-m-mev-row__minute">{showMinute && minute != null ? <bdi dir="ltr">{minute}</bdi> : null}</span>
      <span className="thm-m-mev-row__glyph"><MatchEventIcon kind={kind} /></span>
      <span className="thm-m-mev-row__text">
        <span className="thm-m-mev-row__name">
          <span className="thm-m-mev-row__player">{player}</span>
          {showClubLogo && crest && <img src={crest} alt="" />}
        </span>
        {showDetail && detail && <span className="thm-m-mev-row__detail">{detail}</span>}
      </span>
      {media !== 'none' && (
        <span className="thm-m-mev-row__media" data-cursor={onMedia ? 'hand' : undefined} {...press(onMedia, 'شاهد اللقطة')}>
          {media === 'thumbnail' && thumbnail && <img src={thumbnail} alt="" />}
          <Icon name="play-fill" size={16} />
        </span>
      )}
    </div>
  )
}

export interface MatchEventNoteProps extends HTMLAttributes<HTMLDivElement> {
  /** divider: the pill between two 1px rules at 20% (kick-off, half-time, full-time). pill: the pill alone, inside a group (a water break). */
  type?: 'divider' | 'pill'
  label: ReactNode
  /** The glyph before the label. */
  icon?: MatchEventKind
  /** The score at the break («1-1») or the minute («33'»), Medium 12, left to right. */
  value?: ReactNode
}

/** Content / Match Event Note (4747:1277): a 28 pill at 5% white, 6 × 12 padding, 6 gaps; Regular 12/16 label, Medium value; 36 tall. */
export function MatchEventNote({ type = 'divider', label, icon, value, className, ...rest }: MatchEventNoteProps) {
  return (
    <div {...rest} className={`thm-m-mev-note${className ? ` ${className}` : ''}`} data-type={type}>
      {type === 'divider' && <span className="thm-m-mev-note__rule" />}
      <span className="thm-m-mev-note__pill">
        <span className="thm-m-mev-note__label">{label}</span>
        {icon && <MatchEventIcon kind={icon} />}
        {value != null && <bdi className="thm-m-mev-note__value" dir="ltr">{value}</bdi>}
      </span>
      {type === 'divider' && <span className="thm-m-mev-note__rule" />}
    </div>
  )
}

/** Match Events Group (4681:702): rows and pills on a 12% white block, 18 corners, 8 padding, 20 between rows. 361 wide. */
export function MatchEventsGroup({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div {...rest} className={`thm-m-mev-group${className ? ` ${className}` : ''}`}>{children}</div>
}

/** Match Events (4681:984): the timeline, notes and groups 12 apart, 361 wide (the screen less its 16 margins). */
export function MatchEvents({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div {...rest} className={`thm-m-mev${className ? ` ${className}` : ''}`}>{children}</div>
}
