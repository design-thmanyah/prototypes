import type { HTMLAttributes, ReactNode } from 'react'
import { Icon, type IconName } from '../../parts/Icon'
import { press } from '../press'
import { Material } from './LiquidGlass'
import './tokens.css'
import './PlayerEvents.css'

// A match's events inside the player, from the Mobile Library's 􀊙 Player
// page (4556:14605): _Player / Event Preview 4677:139 (the frame over a
// marker on the timeline) and _Player Events Panel 4678:220 (the side panel
// of the landscape player, its rows the library's Content / Match Event Row
// and Match Event Note). Arabic geometry; minutes in isolated LTR runs.

/** The events the player draws, each with the library's Match Event Icon. */
export type PlayerEventKind =
  | 'kick-off' | 'goal' | 'own-goal' | 'disallowed' | 'yellow' | 'red' | 'second-yellow'
  | 'substitution' | 'player-on' | 'player-off' | 'big-chance' | 'penalty-scored' | 'penalty-missed' | 'var' | 'injury' | 'whistle'

const GLYPH: Record<PlayerEventKind, IconName> = {
  'kick-off': 'whistle', goal: 'goal-fill', 'own-goal': 'goal-fill', disallowed: 'disallowed-goal', yellow: 'referee-card', red: 'referee-card',
  'second-yellow': 'referee-cards', substitution: 'substitution', 'player-on': 'user-up', 'player-off': 'user-down', 'big-chance': 'attack',
  'penalty-scored': 'penalty-scored', 'penalty-missed': 'penalty-missed', var: 'var', injury: 'injury', whistle: 'whistle',
}

/** Content / Match Event Icon: a 16 glyph in its event's colour (cards yellow or red, own goal red, coming on green). */
export function PlayerEventGlyph({ kind, size = 16 }: { kind: PlayerEventKind; size?: number }) {
  return (
    <span className="thm-m-player-glyph" data-kind={kind}>
      <Icon name={GLYPH[kind]} size={size} />
    </span>
  )
}

export interface PlayerEventPreviewProps extends HTMLAttributes<HTMLDivElement> {
  /** The moment's frame (an image URL); a 20% white plate without one. */
  thumbnail?: string
  /** Who, as the chip reads it: «ستيفن بيرغوين». */
  player?: ReactNode
  /** «'25». */
  minute?: string
  kind?: PlayerEventKind
  /** The club's logo, in the 32 disc beside the chip. */
  clubLogo?: string
  showThumbnail?: boolean
  showClub?: boolean
  onPress?: () => void
}

/**
 * _Player / Event Preview (4677:139): 210 wide, a 210×118 frame (radius 8,
 * 20% rim) over a glass chip (player, minute, event glyph) and the club's
 * disc, 6 apart.
 */
export function PlayerEventPreview({ thumbnail, player = 'ستيفن بيرغوين', minute = "'25", kind = 'goal', clubLogo, showThumbnail = true, showClub = true, onPress, className, ...rest }: PlayerEventPreviewProps) {
  return (
    <div {...rest} {...press(onPress, typeof player === 'string' ? player : undefined)} data-cursor={onPress ? 'hand' : undefined} className={`thm-m-player-preview${className ? ` ${className}` : ''}`}>
      {showThumbnail && (
        <span className="thm-m-player-preview__thumb">{thumbnail && <img src={thumbnail} alt="" />}</span>
      )}
      <span className="thm-m-player-preview__event">
        {showClub && (
          <Material as="span" tint="black" className="thm-m-player-preview__club">
            {clubLogo && <img src={clubLogo} alt="" />}
          </Material>
        )}
        <Material as="span" tint="black" className="thm-m-player-preview__chip">
          <PlayerEventGlyph kind={kind} />
          <span className="thm-m-player-preview__label">
            {player} <bdi dir="ltr">{minute}</bdi>
          </span>
        </Material>
      </span>
    </div>
  )
}

export interface PlayerEvent {
  kind: PlayerEventKind
  /** «'23», «1'»; none for kick-off. */
  minute?: string
  /** The bold line: the player, or what happened («بداية المباراة»). */
  player: ReactNode
  /** The 85% line under it: «صناعة كريم بنزيما». */
  detail?: ReactNode
  clubLogo?: string
  /** Media: none, a play button, or a thumbnail with a play button (a clip to jump to). */
  media?: 'none' | 'play' | 'thumbnail'
  thumbnail?: string
  /** Where it sits on the timeline, 0 to 1, for the progress bar's markers. */
  at?: number
}

export interface PlayerEventRowProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onPlay'> {
  event: PlayerEvent
  /** Highlighted (the one playing): a #1a1a1a plate, radius 12. */
  active?: boolean
  onPress?: () => void
  onPlay?: () => void
}

/** Content / Match Event Row as the events panel draws it (Side=Home): minute, glyph disc, the lines, the media. */
export function PlayerEventRow({ event, active, onPress, onPlay, className, ...rest }: PlayerEventRowProps) {
  const media = event.media ?? 'none'
  return (
    <div
      {...rest}
      {...press(onPress, typeof event.player === 'string' ? event.player : undefined)}
      data-cursor={onPress ? 'hand' : undefined}
      className={`thm-m-player-ev${className ? ` ${className}` : ''}`}
      data-active={active || undefined}
      data-media={media}
    >
      {event.minute && <bdi dir="ltr" className="thm-m-player-ev__minute">{event.minute}</bdi>}
      <span className="thm-m-player-ev__icon"><PlayerEventGlyph kind={event.kind} /></span>
      <span className="thm-m-player-ev__text">
        <span className="thm-m-player-ev__name">
          <span>{event.player}</span>
          {event.clubLogo && <img src={event.clubLogo} alt="" />}
        </span>
        {event.detail && <span className="thm-m-player-ev__detail">{event.detail}</span>}
      </span>
      {media !== 'none' && (
        <span
          className="thm-m-player-ev__media"
          data-media={media}
          data-cursor={onPlay ? 'hand' : undefined}
          {...press(onPlay && (() => onPlay()), 'شاهد اللقطة')}
          onClick={(e) => {
            e.stopPropagation()
            onPlay?.()
          }}
        >
          {media === 'thumbnail' && event.thumbnail && <img src={event.thumbnail} alt="" />}
          <Icon name="play-fill" size={16} />
        </span>
      )}
    </div>
  )
}

/** Content / Match Event Note, Type=Divider: a 5% pill (period, glyph, score) between two 20% rules. */
export function PlayerEventNote({ label, value, kind = 'kick-off' }: { label: ReactNode; value?: string; kind?: PlayerEventKind }) {
  return (
    <div className="thm-m-player-note">
      <span className="thm-m-player-note__rule" />
      <span className="thm-m-player-note__pill">
        <span>{label}</span>
        <PlayerEventGlyph kind={kind} />
        {value && <bdi dir="ltr">{value}</bdi>}
      </span>
      <span className="thm-m-player-note__rule" />
    </div>
  )
}

export type PlayerPanelItem = PlayerEvent | { note: ReactNode; value?: string; kind?: PlayerEventKind }

export interface PlayerEventsPanelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode
  /** Rows and dividers, top to bottom. */
  events?: PlayerPanelItem[]
  /** Index into `events` of the highlighted row. */
  active?: number
  onClose?: () => void
  onEvent?: (index: number) => void
  /** Or your own rows (the library's Events slot). */
  children?: ReactNode
}

/**
 * _Player Events Panel (4678:220): 320 wide, black with a 20% rule on its
 * inner edge; a header (bold 18/22 title, close) over a scrolling list,
 * rows 16 apart.
 */
export function PlayerEventsPanel({ title = 'أحداث المباراة', events = [], active, onClose, onEvent, children, className, ...rest }: PlayerEventsPanelProps) {
  return (
    <div {...rest} className={`thm-m-player-panel${className ? ` ${className}` : ''}`}>
      <div className="thm-m-player-panel__head">
        <span className="thm-m-player-panel__title">{title}</span>
        <span className="thm-m-player-panel__close" data-cursor={onClose ? 'hand' : undefined} {...press(onClose, 'إغلاق')}>
          <Icon name="close" size={24} />
        </span>
      </div>
      <div className="thm-m-player-panel__list">
        {children ??
          events.map((e, i) =>
            'note' in e ? (
              <PlayerEventNote key={i} label={e.note} value={e.value} kind={e.kind} />
            ) : (
              <PlayerEventRow key={i} event={e} active={i === active} onPress={onEvent && (() => onEvent(i))} onPlay={e.media && e.media !== 'none' && onEvent ? () => onEvent(i) : undefined} />
            ),
          )}
      </div>
    </div>
  )
}
