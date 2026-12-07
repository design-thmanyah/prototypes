import type { ReactNode } from 'react'
import { press } from '../press'
import './Highlighted.css'

/**
 * TDS Highlighted Section (3:33751): a 393-tall block of art fading to black
 * at its foot, the title at the start (24/28 bold, ss01), then a rail of
 * video cards (Default) or a `MiniStandings` table (Default2).
 */
export function HighlightedSection({ art, title, children, height = 393 }: { art?: string; title: ReactNode; children?: ReactNode; height?: number }) {
  return (
    <section className="thm-m-hsec" style={{ minHeight: height }}>
      <div className="thm-m-hsec__art">{art && <img data-glass-art="" src={art} alt="" />}</div>
      <span className="thm-m-hsec__title">{title}</span>
      <div className="thm-m-hsec__body">{children}</div>
    </section>
  )
}

export interface StandingRow {
  id: string
  rank: number
  crest: string
  name: ReactNode
  played: number
  /** Wins, draws, losses: «1:0:3». */
  record: [number, number, number]
  diff: number
  points: number
  /** The last result pill («2 - 1»). */
  form?: string
  /** Moved up: the green triangle over the rank. */
  up?: boolean
}

/**
 * TDS mini standings (Highlighted Section, Default2): a header row at 12/16
 * and 50% («# الفريق لعب +/=/- فارق نقاط»), then 36-tall rows: the rank,
 * a 16 crest, the name at 14 medium, the last result as a glass pill, the
 * numbers at 14. The highlighted row (your club) carries a 2px green bar at
 * the start edge; a club that moved up a green triangle over its rank.
 * `onSelect` makes each row a control.
 */
export function MiniStandings({ rows, highlight, onSelect }: { rows: StandingRow[]; highlight?: string; onSelect?: (id: string) => void }) {
  return (
    <div className="thm-m-table" role="table">
      <div className="thm-m-table__row" data-head="" role="row">
        <span>#</span>
        <span className="thm-m-table__team">الفريق</span>
        <span>لعب</span>
        <span className="thm-m-table__wide" dir="ltr">+ / = / -</span>
        <span>فارق</span>
        <span>نقاط</span>
      </div>
      {rows.map((r) => (
        <div key={r.id} className="thm-m-table__row" role="row" data-on={r.id === highlight || undefined} data-cursor={onSelect ? 'hand' : undefined} {...press(onSelect ? () => onSelect(r.id) : undefined)}>
          <span className="thm-m-table__rank" data-up={r.up || undefined}>{r.rank}</span>
          <span className="thm-m-table__team">
            <img src={r.crest} alt="" />
            <span className="thm-m-table__name">{r.name}</span>
            {r.form && <span className="thm-m-table__form" dir="ltr">{r.form}</span>}
          </span>
          <span>{r.played}</span>
          <span className="thm-m-table__wide" dir="ltr">{r.record.join(':')}</span>
          <span dir="ltr">{r.diff > 0 ? `+${r.diff}` : r.diff}</span>
          <span className="thm-m-table__pts">{r.points}</span>
        </div>
      ))}
    </div>
  )
}
