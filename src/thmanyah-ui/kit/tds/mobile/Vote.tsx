import type { ReactNode } from 'react'
import { Icon } from '../../parts/Icon'
import { Count } from '../../motion'
import { press } from '../press'
import './Vote.css'

export interface VoteOption {
  id: string
  /** A 16 crest (28 on tablet), or words («تعادل») in 12/16 bold. */
  crest?: string
  label?: ReactNode
}

export interface VoteCardProps {
  title?: ReactNode
  /** The vote count («6325»); «صوت» is added. */
  votes?: number
  /** League: home, draw, away. Knockout: two. */
  options: VoteOption[]
  /** The option voted for: the card turns to its results. */
  voted?: string
  /** Each option's share, 0 to 100, shown once voted. */
  results?: Record<string, number>
  onVote?: (id: string) => void
  onClose?: () => void
  tablet?: boolean
}

/**
 * TDS Vote (305:27496): a 12% card, 12 corners, 16 padding, gap 20. The
 * header: «من سيفوز؟» at 16/20 bold, the vote count at 14/20 and 50%, a 16
 * close. Then a 36 row of cells (8 corners, a .5px 12% edge): crests or
 * «تعادل». Voting turns the card to its results: the leading cell fills to
 * 20% white from the start edge and every share rolls up from 0, the
 * leader's in bold white, the rest regular at 75%.
 */
export function VoteCard({ title = 'من سيفوز؟', votes, options, voted, results = {}, onVote, onClose, tablet }: VoteCardProps) {
  const done = voted !== undefined
  const lead = done ? options.reduce((a, b) => ((results[b.id] ?? 0) > (results[a.id] ?? 0) ? b : a)).id : undefined
  return (
    <div className="thm-m-vote" data-voted={done || undefined} data-tablet={tablet || undefined}>
      <div className="thm-m-vote__head">
        <span className="thm-m-vote__title">{title}</span>
        <span className="thm-m-vote__end">
          {votes !== undefined && (
            <span className="thm-m-vote__count">
              <bdi>{done ? <Count value={votes} format={(n) => String(Math.round(n))} /> : votes}</bdi> صوت
            </span>
          )}
          {onClose && <span className="thm-m-vote__close" data-cursor="hand" {...press(onClose, 'إغلاق')}><Icon name="close" size={16} /></span>}
        </span>
      </div>
      <div className="thm-m-vote__options" role={onVote && !done ? 'radiogroup' : undefined}>
        {options.map((o) => {
          const pct = results[o.id] ?? 0
          return (
            <span
              key={o.id}
              className="thm-m-vote__cell"
              data-lead={o.id === lead || undefined}
              data-mine={o.id === voted || undefined}
              data-cursor={!done && onVote ? 'hand' : undefined}
              {...press(!done && onVote ? () => onVote(o.id) : undefined)}
              role={!done && onVote ? 'radio' : undefined}
              aria-checked={!done && onVote ? false : undefined}
            >
              <span className="thm-m-vote__fill" />
              {o.crest && <img src={o.crest} alt="" />}
              {o.label && <span className="thm-m-vote__label">{o.label}</span>}
              {done && <span className="thm-m-vote__pct" dir="ltr"><Count value={pct} format={(n) => `${Math.round(n)}%`} /></span>}
            </span>
          )
        })}
      </div>
    </div>
  )
}
