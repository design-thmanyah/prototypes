import type { HTMLAttributes, ReactNode } from 'react'
import { press } from './press'
import './MatchCard.css'

export interface Team {
  name: ReactNode
  /** The crest's image: `club('al-ittihad').src`. Leave out for a TBD side (a ? disc). */
  crest?: string
}

export type MatchStatus = 'live' | 'ft' | 'upcoming' | 'tbd'

/**
 * TDS match status pill: 25 tall, 13/18 medium. Live is the solid red pill
 * with the clock in white; every other state is a 12% frosted pill at 75%.
 */
export function MatchPill({ status, children }: { status: MatchStatus; children: ReactNode }) {
  return (
    <span className="thm-match-pill" data-status={status}>
      <bdi>{children}</bdi>
    </span>
  )
}

export interface MatchCardProps extends HTMLAttributes<HTMLDivElement> {
  home: Team
  away: Team
  /** Scores; leave out before kick-off. */
  score?: [ReactNode, ReactNode]
  /** Penalty scores under the main ones. */
  penalties?: [ReactNode, ReactNode]
  status?: MatchStatus
  /** The pill's words: the clock when live («30:34»), «انتهت» at full time, the kick-off time when upcoming. */
  label?: ReactNode
  date?: ReactNode
  league?: ReactNode
  /** mobile: 113 tall, 52px crests, 32px scores, a 6% fill. web: no fill, 32px crests, 18px scores. tablet: a wide row, league and date at the ends. */
  size?: 'mobile' | 'web' | 'tablet'
  /** The card pressed: open the match. */
  onOpen?: () => void
}

/**
 * TDS Match Card. The home team at the start (the right in Arabic), the away
 * team at the end, the scores beside their crests and the status between
 * them. Live adds the 12% red wash to the card and turns the pill red.
 */
export function MatchCard({ home, away, score, penalties, status = 'upcoming', label, date, league, size = 'mobile', onOpen, className, ...rest }: MatchCardProps) {
  const side = (team: Team) => (
    <div className="thm-match__team">
      {team.crest ? <img className="thm-match__crest" src={team.crest} alt="" /> : <span className="thm-match__crest thm-match__crest--tbd">?</span>}
      <span className="thm-match__name">{team.name}</span>
    </div>
  )
  const goals = (i: 0 | 1) => (
    <div className="thm-match__score">
      {score && <span className="thm-match__goals">{score[i]}</span>}
      {penalties && <span className="thm-match__pens">({penalties[i]})</span>}
    </div>
  )
  const middle = (
    <div className="thm-match__status">
      {size !== 'tablet' && date && <span className="thm-match__meta">{date}</span>}
      {label && <MatchPill status={status}>{label}</MatchPill>}
      {size !== 'tablet' && league && <span className="thm-match__meta">{league}</span>}
    </div>
  )
  const row = (
    <>
      {side(home)}
      {goals(0)}
      {middle}
      {goals(1)}
      {side(away)}
    </>
  )
  return (
    <div {...rest} className={`thm-match${className ? ` ${className}` : ''}`} data-size={size} data-status={status} {...press(onOpen)}>
      {size === 'tablet' ? (
        <>
          <span className="thm-match__meta">{date}</span>
          <div className="thm-match__center">{row}</div>
          <span className="thm-match__meta">{league}</span>
        </>
      ) : row}
    </div>
  )
}
