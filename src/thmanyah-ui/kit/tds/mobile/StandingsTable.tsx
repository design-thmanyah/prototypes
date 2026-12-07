import type { HTMLAttributes, ReactNode } from 'react'
import { Material } from './LiquidGlass'
import { press } from '../press'
import './StandingsTable.css'

// 􀋴 Standings Table (Mobile Library 4683:2448): the league table on the
// match and competition pages. Columns from the start: position, team,
// played, wins:draws:losses (wins at the start, as the «+ / = / -» header reads), goal difference, points. A 2px rule at the
// start edge marks the qualification places (green) and relegation places
// (red); a small triangle over or under the position says which way the
// team moved.

export type StandingsState = 'default' | 'qualified' | 'relegated'
export type StandingsMovement = 'up' | 'down' | 'none'

export interface StandingsTeam {
  position: number
  /** «الأهلي» */
  name: ReactNode
  crest: string
  played: number
  won: number
  drawn: number
  lost: number
  /** Goal difference; shown as is («3», «-2»). */
  difference: number
  points: number
  /** The last match on a glass chip: «1 – 2». */
  lastResult?: ReactNode
  state?: StandingsState
  movement?: StandingsMovement
}

export interface StandingsRowProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  team: StandingsTeam
  /** The row's 12% white backing (Show Highlight). */
  showHighlight?: boolean
  showLastResult?: boolean
  onPress?: () => void
}

const num = (n: ReactNode) => <bdi dir="ltr">{n}</bdi>

/**
 * Content / Standings Row: 32 tall, 8 above and below, 4 between cells,
 * 12% white. Position 24, team fills (16 crest, Medium 14/20 name, the
 * last result on a 20 glass chip, 8 apart), then 30 / 48 / 30 / 30 cells
 * in Medium 14/20.
 */
export function StandingsRow({ team: t, showHighlight = true, showLastResult = true, onPress, className, ...rest }: StandingsRowProps) {
  const state = t.state ?? 'default'
  return (
    <div {...rest} className={`thm-m-standings__row${className ? ` ${className}` : ''}`} data-state={state} data-highlight={showHighlight || undefined} data-cursor={onPress ? 'hand' : undefined} {...press(onPress)}>
      <span className="thm-m-standings__pos" data-move={t.movement ?? 'none'}>{num(t.position)}</span>
      <span className="thm-m-standings__team">
        <img src={t.crest} alt="" />
        <span className="thm-m-standings__name">{t.name}</span>
        {showLastResult && t.lastResult && (
          <Material as="span" tint="white-12" className="thm-m-standings__last"><bdi dir="ltr">{t.lastResult}</bdi></Material>
        )}
      </span>
      <span className="thm-m-standings__cell">{num(t.played)}</span>
      <span className="thm-m-standings__cell thm-m-standings__wdl">
        <span>{t.won}</span><span>:</span><span>{t.drawn}</span><span>:</span><span>{t.lost}</span>
      </span>
      <span className="thm-m-standings__cell">{num(t.difference)}</span>
      <span className="thm-m-standings__cell">{num(t.points)}</span>
    </div>
  )
}

/** Content / Standings Header: the column names at Regular 14/20, 75%. Arabic: «#», «الفريق», «لعب», «+ / = / -», «فارق», «نقاط». */
export function StandingsHeader({ labels }: { labels?: Partial<Record<'position' | 'team' | 'played' | 'wdl' | 'difference' | 'points', ReactNode>> }) {
  const l = { position: '#', team: 'الفريق', played: 'لعب', wdl: '+ / = / -', difference: 'فارق', points: 'نقاط', ...labels }
  return (
    <div className="thm-m-standings__head">
      <span className="thm-m-standings__pos">{l.position}</span>
      <span className="thm-m-standings__team">{l.team}</span>
      <span className="thm-m-standings__cell">{l.played}</span>
      <span className="thm-m-standings__cell thm-m-standings__wdl">{l.wdl}</span>
      <span className="thm-m-standings__cell">{l.difference}</span>
      <span className="thm-m-standings__cell">{l.points}</span>
    </div>
  )
}

export interface StandingsTableProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /**
   * The rows in table order.
   * @example
   * rows={[
   *   { position: 1, name: 'الهلال', crest: club('al-hilal').src, played: 12, won: 9, drawn: 3, lost: 0,
   *     difference: 21, points: 30, state: 'qualified', movement: 'up' },
   * ]}
   */
  rows: StandingsTeam[]
  showHighlight?: boolean
  showLastResult?: boolean
  /** A row pressed. */
  onRow?: (team: StandingsTeam) => void
  headerLabels?: Parameters<typeof StandingsHeader>[0]['labels']
}

/** Standings Table (4683:2448): the header, then the rows, 4 apart. 361 wide; eight rows make 320. */
export function StandingsTable({ rows, showHighlight, showLastResult, onRow, headerLabels, className, ...rest }: StandingsTableProps) {
  return (
    <div {...rest} className={`thm-m-standings${className ? ` ${className}` : ''}`}>
      <StandingsHeader labels={headerLabels} />
      {rows.map((t) => (
        <StandingsRow key={t.position} team={t} showHighlight={showHighlight} showLastResult={showLastResult} onPress={onRow ? () => onRow(t) : undefined} />
      ))}
    </div>
  )
}
