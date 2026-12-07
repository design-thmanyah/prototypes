import type { HTMLAttributes, ReactNode } from 'react'
import { Material } from './LiquidGlass'
import { press } from '../press'
import './FixtureCard.css'

// 􁗈 Fixture Card (Mobile Library 4695:10317): one match in a fixtures
// list. The home team at the start (the right), the away team at the end,
// the scores beside them once the match has begun, the status in the
// middle on a glass badge. Red only while the match is live (and its
// stream still is, «Full Time · Streaming»).

export type FixtureState = 'upcoming' | 'live' | 'full-time' | 'full-time-streaming' | 'cancelled'

export interface FixtureTeam {
  /** «الاتحاد» */
  name: ReactNode
  crest: string
}

export interface FixtureCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Upcoming, Live, Full Time, Full Time · Streaming, Cancelled. */
  state?: FixtureState
  home: FixtureTeam
  away: FixtureTeam
  /** [home, away]. Shown from kick-off on (not upcoming, not cancelled). */
  score?: [ReactNode, ReactNode]
  /** The line over the badge on a played or cancelled match: «الخميس 7 يونيو». */
  date?: ReactNode
  /** The badge text. Upcoming: the date and time («8 أغسطس | 9:00 م»); live: the clock («23'»). Full time and cancelled default to «انتهت» and «ملغاة». */
  status?: ReactNode
  /** The competition under the badge: «كأس الملك». */
  competition?: ReactNode
  onPress?: () => void
}

const STATUS: Partial<Record<FixtureState, string>> = { 'full-time': 'انتهت', 'full-time-streaming': 'انتهت', cancelled: 'ملغاة' }

/**
 * Fixture Card (4695:10317): 361 × 113, 16 padding, 16 corners on 10%
 * white (a 12% red wash while live). Teams 64 wide: a 52 crest over the
 * name (Medium 10/12). Scores Bold 32/38 in 55 columns. The middle stacks
 * the date (Medium 12/16, 75%), the badge (a 25 glass pill, Medium 13/18)
 * and the competition (Medium 12/16, 75%), 4 apart.
 */
export function FixtureCard({ state = 'upcoming', home, away, score, date, status, competition, onPress, className, ...rest }: FixtureCardProps) {
  const red = state === 'live' || state === 'full-time-streaming'
  const scored = state === 'live' || state === 'full-time' || state === 'full-time-streaming'
  const team = (t: FixtureTeam, side: 'home' | 'away') => (
    <span className="thm-m-fixture__team" data-side={side}>
      <img src={t.crest} alt="" />
      <span>{t.name}</span>
    </span>
  )
  const badge = status ?? STATUS[state]
  return (
    <div {...rest} className={`thm-m-fixture${className ? ` ${className}` : ''}`} data-state={state} data-cursor={onPress ? 'hand' : undefined} {...press(onPress)}>
      {team(home, 'home')}
      {scored && <span className="thm-m-fixture__score"><bdi dir="ltr">{score?.[0] ?? 0}</bdi></span>}
      <span className="thm-m-fixture__info">
        {date && state !== 'upcoming' && state !== 'live' && <span className="thm-m-fixture__line">{date}</span>}
        {badge != null && (
          <Material as="span" tint={red ? 'red' : 'white-12'} className="thm-m-fixture__badge" data-red={red || undefined}>
            <bdi>{badge}</bdi>
          </Material>
        )}
        {competition && <span className="thm-m-fixture__line">{competition}</span>}
      </span>
      {scored && <span className="thm-m-fixture__score"><bdi dir="ltr">{score?.[1] ?? 0}</bdi></span>}
      {team(away, 'away')}
    </div>
  )
}
