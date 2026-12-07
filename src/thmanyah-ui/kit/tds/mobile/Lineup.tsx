import type { CSSProperties, HTMLAttributes, ReactNode } from 'react'
import { SectionTitle } from '../SectionTitle'
import { MatchEventIcon } from './MatchEvents'
import { press } from '../press'
import './Lineup.css'

// 􀝊 Lineup & Squad (Mobile Library 4697:31) — PROVISIONAL. The library
// marks this page «🚧 Soon»: the parts below follow the drawings as they
// stand (Player List Item 4682:800, Squad Group 4697:155, _Lineup Row
// 4698:264, Lineup Pitch 4698:937, with Content / Player Avatar, Player
// Rating and Lineup Player) and will change when the page is finished.

export interface LineupPerson {
  /** «كريم بنزيما»; on the pitch the short name («(ك) بنزيما»). */
  name: ReactNode
  /** The shirt number, Medium at 50% beside the name. */
  number?: number
  /** «مهاجم» */
  role?: ReactNode
  /** The match rating («8.2»); its badge colour follows the score. */
  rating?: number
  /** A photo cut out on the club colour. Without one, a silhouette. */
  photo?: string
  /** The club colour behind the photo (Al-Ittihad yellow #fef201 in the library). */
  color?: string
}

/** _Content / Player Rating: a 16 pill, 4 to the sides, black Medium 12/16 on green (8.0+), yellow (7.0–7.9), gold (6.0–6.9) or red (below 6). PROVISIONAL. */
export function PlayerRatingBadge({ value, className }: { value: number; className?: string }) {
  const band = value >= 8 ? 'high' : value >= 7 ? 'good' : value >= 6 ? 'fair' : 'low'
  return <span className={`thm-m-rating${className ? ` ${className}` : ''}`} data-band={band}><bdi dir="ltr">{value.toFixed(1)}</bdi></span>
}

export type PlayerAvatarType = 'list' | 'lineup'
export type PlayerAvatarSize = 'sm' | 'md' | 'lg'
const AVATAR: Record<PlayerAvatarType, Record<PlayerAvatarSize, number>> = { list: { sm: 32, md: 38, lg: 48 }, lineup: { sm: 40, md: 48, lg: 60 } }

/**
 * Content / Player Avatar: the photo on a circle of the club colour, the
 * rating badge over its foot. List 32 / 38 / 48 (the badge centred under
 * it); lineup 40 / 48 / 60 (the badge at the lower left, cut out of the
 * circle). PROVISIONAL.
 */
export function PlayerAvatar({ person, type = 'list', size = 'md', showRating = true }: { person: LineupPerson; type?: PlayerAvatarType; size?: PlayerAvatarSize; showRating?: boolean }) {
  const px = AVATAR[type][size]
  const rated = showRating && person.rating != null
  return (
    <span className="thm-m-avatar" data-type={type} data-rated={rated || undefined} style={{ width: px, height: px, ['--thm-m-avatar-color' as string]: person.color ?? '#fef201' } as CSSProperties}>
      <span className="thm-m-avatar__disc">
        {person.photo ? (
          <img src={person.photo} alt="" />
        ) : (
          <svg viewBox="0 0 48 48" aria-hidden>
            <circle cx="24" cy="19" r="8.5" />
            <path d="M8 48c1.5-10 8-15.5 16-15.5S38.5 38 40 48Z" />
          </svg>
        )}
      </span>
      {rated && <PlayerRatingBadge value={person.rating!} />}
    </span>
  )
}

export interface PlayerListItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  person: LineupPerson
  showNumber?: boolean
  showRole?: boolean
  /** The status column at the far side: the substitution glyph, and under it the minute. */
  showStatus?: boolean
  showMinute?: boolean
  /** A card beside the substitution glyph. */
  showCard?: boolean
  /** «75'» */
  minute?: ReactNode
  card?: 'yellow-card' | 'red-card' | 'second-yellow'
  onPress?: () => void
}

/**
 * Player List Item (4682:800), 361 × 42: a 38 list avatar, 12 to the text
 * (Bold 14/18 name, the number at 50%, the role Regular 12/16 at 50%), the
 * status at the far side. PROVISIONAL.
 */
export function PlayerListItem({ person, showNumber, showRole = true, showStatus, showMinute, showCard, minute, card = 'yellow-card', onPress, className, ...rest }: PlayerListItemProps) {
  return (
    <div {...rest} className={`thm-m-plist${className ? ` ${className}` : ''}`} data-cursor={onPress ? 'hand' : undefined} {...press(onPress)}>
      <PlayerAvatar person={person} type="list" size="md" />
      <span className="thm-m-plist__text">
        <span className="thm-m-plist__name">
          {showNumber && person.number != null && <bdi className="thm-m-plist__number" dir="ltr">{person.number}</bdi>}
          <span>{person.name}</span>
        </span>
        {showRole && person.role && <span className="thm-m-plist__role">{person.role}</span>}
      </span>
      {showStatus && (
        <span className="thm-m-plist__status">
          <span className="thm-m-plist__icons">
            {showCard && <span className="thm-m-plist__icon"><MatchEventIcon kind={card} /></span>}
            <span className="thm-m-plist__icon"><MatchEventIcon kind="substitution" /></span>
          </span>
          {showMinute && minute != null && <bdi className="thm-m-plist__minute" dir="ltr">{minute}</bdi>}
        </span>
      )}
    </div>
  )
}

/** Squad Group (4697:155): a Section Title (sm) over its players, 16 apart, 8 above and below the list. PROVISIONAL. */
export function SquadGroup({ title, children, className, ...rest }: Omit<HTMLAttributes<HTMLDivElement>, 'title'> & { title: ReactNode }) {
  return (
    <div {...rest} className={`thm-m-squad${className ? ` ${className}` : ''}`}>
      <SectionTitle size="sm" title={title} />
      <div className="thm-m-squad__items">{children}</div>
    </div>
  )
}

export interface LineupPlayerProps {
  person: LineupPerson
  size?: PlayerAvatarSize
  showNumber?: boolean
  showRating?: boolean
  /** The badges down the far side of the avatar (black 60% circles, 12 glyphs). */
  showCard?: boolean
  card?: 'yellow-card' | 'red-card' | 'second-yellow'
  showSubstitution?: boolean
  showInjury?: boolean
  /** Goals and assists, counted, down the near side. */
  goals?: number
  assists?: number
  onPress?: () => void
}

/** Content / Lineup Player: 80 × 60, 88 × 68, 100 × 80 by size. The lineup avatar, the short name (Medium 12/16) with its number at 50%, 4 under it. PROVISIONAL. */
export function LineupPlayer({ person, size = 'md', showNumber = true, showRating = true, showCard, card = 'yellow-card', showSubstitution, showInjury, goals, assists, onPress }: LineupPlayerProps) {
  return (
    <span className="thm-m-lplayer" data-size={size} data-cursor={onPress ? 'hand' : undefined} {...press(onPress)}>
      <span className="thm-m-lplayer__figure">
        <PlayerAvatar person={person} type="lineup" size={size} showRating={showRating} />
        <span className="thm-m-lplayer__marks" data-at="far">
          {showCard && <span className="thm-m-lplayer__mark"><MatchEventIcon kind={card} size={12} /></span>}
          {showSubstitution && <span className="thm-m-lplayer__mark"><MatchEventIcon kind="substitution" size={12} /></span>}
          {showInjury && <span className="thm-m-lplayer__mark"><MatchEventIcon kind="injury" size={12} /></span>}
        </span>
        <span className="thm-m-lplayer__marks" data-at="near">
          {!!goals && <span className="thm-m-lplayer__mark" data-count dir="ltr"><span>{goals}</span><MatchEventIcon kind="goal" size={12} /></span>}
          {!!assists && <span className="thm-m-lplayer__mark" data-count dir="ltr"><span>{assists}</span><MatchEventIcon kind="big-chance" size={12} /></span>}
        </span>
      </span>
      <span className="thm-m-lplayer__name">
        {showNumber && person.number != null && <bdi className="thm-m-lplayer__number" dir="ltr">{person.number}</bdi>}
        <span>{person.name}</span>
      </span>
    </span>
  )
}

/** _Lineup Row (4698:264), 361 × 96: one line of the formation, its players sharing the width (90 each for four), centred. PROVISIONAL. */
export function LineupRow({ children, className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div {...rest} className={`thm-m-lrow${className ? ` ${className}` : ''}`}>{children}</div>
}

export interface LineupPitchProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** «4-2-3-1», Medium 16/24 over the pitch. Western digits. */
  formation?: ReactNode
  /** The lines of players as drawn, top to bottom: the forwards at the halfway line, the goalkeeper at the bottom. */
  rows: ReactNode[]
}

/**
 * Lineup Pitch (4698:937), 361 × 548: the formation, 24 over a 361 × 500
 * pitch (12 corners, green 18%, a 12% rim). The markings at 20%: the
 * halfway line and centre circle at the top, the box, six-yard box and arc
 * at the bottom. The rows spread down it, 12 from the top, 4 from the
 * bottom. The pitch never mirrors. PROVISIONAL.
 */
export function LineupPitch({ formation, rows, className, ...rest }: LineupPitchProps) {
  return (
    <div {...rest} className={`thm-m-pitch${className ? ` ${className}` : ''}`}>
      {formation && <bdi className="thm-m-pitch__formation" dir="ltr">{formation}</bdi>}
      <div className="thm-m-pitch__field">
        <svg className="thm-m-pitch__markings" viewBox="0 0 361 500" aria-hidden>
          <rect x="0" y="40" width="361" height="2" fill="#fff" stroke="none" />
          <circle cx="181" cy="41" r="46" />
          <rect x="89" y="439" width="184" height="64" />
          <rect x="135" y="479" width="92" height="24" />
          <path d="M135 438 A46 20 0 0 1 227 438" />
        </svg>
        <div className="thm-m-pitch__rows">
          {rows.map((r, i) => <LineupRow key={i}>{r}</LineupRow>)}
        </div>
      </div>
    </div>
  )
}
