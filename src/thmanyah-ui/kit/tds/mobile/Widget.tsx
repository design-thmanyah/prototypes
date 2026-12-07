import type { ReactNode } from 'react'
import { press } from '../press'
import { Icon, type IconName } from '../../parts/Icon'
import type { TimelineMark, TimelineKind } from './MatchHero'
import './Widget.css'

// TDS Mobile Library, 􀥎 Widgets (350:23265): the home-screen widget
// (3740:225307) and its two contents, Match (4562:89759) and Match Timeline
// (4562:89760). The surface is a black-to-#171717 tile, 28 corners, lit by
// six inset shadows (a 1px #666 rim top and bottom, a soft #222 glow), with
// the widget's name under it at 13/18. Contents sit in an 18 inset.

export interface WidgetTeam {
  name: ReactNode
  crest: string
}

export type WidgetDevice = 'iphone' | 'ipad'
export type WidgetSize = 'small' | 'medium' | 'large' | 'extra-large'

export interface WidgetProps {
  device?: WidgetDevice
  /** iPhone: small 165², medium 350 × 164, large 350 × 365. iPad: small 136², medium 300 × 136, large 300², extra-large 628 × 300 (iPad only). */
  size?: WidgetSize
  /** The app's name under the tile («thmanyah»). */
  name?: ReactNode
  showName?: boolean
  /** The Content slot: a `WidgetMatch` or `WidgetMatchTimeline`. */
  children?: ReactNode
  /** The widget pressed: open the app there. */
  onPress?: () => void
  className?: string
}

/** The home-screen widget frame (3740:225307). */
export function Widget({ device = 'iphone', size = 'small', name = 'thmanyah', showName = true, children, onPress, className }: WidgetProps) {
  const sz = device === 'iphone' && size === 'extra-large' ? 'large' : size
  return (
    <div className={`thm-m-wgt${className ? ` ${className}` : ''}`} data-device={device} data-size={sz}>
      <div className="thm-m-wgt__surface" data-cursor={onPress ? 'hand' : undefined} {...press(onPress, typeof name === 'string' ? name : undefined)}>
        {children}
      </div>
      {showName && <span className="thm-m-wgt__name" dir="auto">{name}</span>}
    </div>
  )
}

function Club({ team }: { team: WidgetTeam }) {
  return (
    <span className="thm-m-wgt__club">
      <img src={team.crest} alt="" />
      <span>{team.name}</span>
    </span>
  )
}

export interface WidgetMatchProps {
  home: WidgetTeam
  away: WidgetTeam
  /** The competition mark, 24 tall, on top. */
  mark?: string
  /** «يبدأ الشوط الثاني بعد», 10/12 at 75%. */
  caption?: ReactNode
  /** «9:27», 38 bold at 85%. */
  countdown?: ReactNode
}

/** Widget Content · Match (4562:89759), 314 × 87: crests at the sides, the mark, the caption and the countdown between. The home team at the start. */
export function WidgetMatch({ home, away, mark, caption, countdown }: WidgetMatchProps) {
  return (
    <div className="thm-m-wgt-match">
      <Club team={home} />
      <span className="thm-m-wgt-match__center">
        {mark && <img className="thm-m-wgt__mark" src={mark} alt="" />}
        <span className="thm-m-wgt-match__clock">
          {caption && <span className="thm-m-wgt__caption">{caption}</span>}
          {countdown != null && <bdi className="thm-m-wgt-match__count" dir="ltr">{countdown}</bdi>}
        </span>
      </span>
      <Club team={away} />
    </div>
  )
}

export interface WidgetMatchTimelineProps {
  home: WidgetTeam
  away: WidgetTeam
  mark?: string
  /** [home, away]. */
  score: [ReactNode, ReactNode]
  /** Under the score: «استراحة», «الدقيقة 72». */
  caption?: ReactNode
  /** The minute played, 0 to 90; the bar fills to it. */
  minute?: number
  /** Added time: the red stoppage segment fills by it (out of ten). */
  added?: number
  events?: TimelineMark[]
  /** In place of the drawn bar, any strip (the old `MatchTimeline`). */
  strip?: ReactNode
}

const GLYPH: Record<TimelineKind, IconName> = { goal: 'goal-fill', key: 'star-fill', whistle: 'whistle', sub: 'substitution' }

/**
 * Widget Content · Match Timeline (4562:89760), 314 × 167: the score at 32
 * bold over the period, then a 62 band (white 12%, its bottom corners at
 * 28) with the 6px bar: two halves and the stoppage, gap 2, played in green
 * with a 2px white tick per event, the event glyphs 8 above at 12. Match
 * time reads from the start, as on `MatchTimeline`.
 */
export function WidgetMatchTimeline({ home, away, mark, score, caption, minute = 45, added, events = [], strip }: WidgetMatchTimelineProps) {
  const m = Math.max(0, minute)
  const half = (from: number) => Math.min(1, Math.max(0, (m - from) / 45))
  const shown = events.filter((e) => e.minute <= m)
  const inHalf = (from: number) => shown.filter((e) => (from === 0 ? e.minute <= 45 : e.minute > 45))
  const at = (e: TimelineMark, from: number) => `${((Math.min(e.minute, 90) - from) / 45) * 100}%`
  return (
    <div className="thm-m-wgt-tl">
      <div className="thm-m-wgt-tl__info">
        <Club team={home} />
        <span className="thm-m-wgt-tl__center">
          {mark && <img className="thm-m-wgt__mark" src={mark} alt="" />}
          <span className="thm-m-wgt-tl__score-block">
            <span className="thm-m-wgt-tl__score" dir="ltr"><bdi>{score[1]}</bdi><span>-</span><bdi>{score[0]}</bdi></span>
            {caption && <span className="thm-m-wgt__caption">{caption}</span>}
          </span>
        </span>
        <Club team={away} />
      </div>
      <div className="thm-m-wgt-tl__band">
        {strip ?? (
          <span className="thm-m-wgt-tl__bar">
            {[0, 45].map((from) => (
              <span key={from} className="thm-m-wgt-tl__half">
                <span className="thm-m-wgt-tl__played" style={{ width: `${half(from) * 100}%` }} />
                {inHalf(from).map((e, i) => (
                  <span key={i} className="thm-m-wgt-tl__mark" style={{ insetInlineStart: at(e, from) }} title={e.label}>
                    <span className="thm-m-wgt-tl__glyph" data-kind={e.kind}>
                      <Icon name={GLYPH[e.kind]} size={12} />
                      {e.kind === 'goal' && e.count && e.count > 1 && <span className="thm-m-wgt-tl__count">{e.count}</span>}
                    </span>
                    <span className="thm-m-wgt-tl__tick" />
                  </span>
                ))}
              </span>
            ))}
            <span className="thm-m-wgt-tl__half thm-m-wgt-tl__stoppage">
              <span className="thm-m-wgt-tl__played" data-live="" style={{ width: `${Math.min(1, (added ?? (m > 90 ? m - 90 : 0)) / 10) * 100}%` }} />
            </span>
          </span>
        )}
      </div>
    </div>
  )
}

export interface MatchWidgetProps {
  home: WidgetTeam
  away: WidgetTeam
  /** The competition mark, centred on top. */
  mark?: string
  /** default: the countdown under its caption (Medium). opta: the score and the period, with the timeline strip below (Large). */
  variant?: 'default' | 'opta'
  /** default: «يبدأ الشوط الثاني بعد»; opta: «استراحة». */
  caption?: ReactNode
  /** default: the countdown («9:27»). */
  countdown?: ReactNode
  /** opta: the score. */
  score?: [ReactNode, ReactNode]
  /** opta: the strip in the band (a `MatchTimeline`); left out, the widget draws its own bar from `minute` and `events`. */
  timeline?: ReactNode
  minute?: number
  events?: TimelineMark[]
  /** phone: iPhone sizes; pad: iPad sizes. */
  size?: 'phone' | 'pad'
  /** The app's name under the tile; off by default. */
  name?: ReactNode
  /** The widget pressed: open the match. */
  onOpen?: () => void
}

/**
 * The match widget, ready made: Medium with the countdown (`default`) or
 * Large with the score and timeline (`opta`), on iPhone or iPad.
 */
export function MatchWidget({ home, away, mark, variant = 'default', caption, countdown, score, timeline, minute, events, size = 'phone', name, onOpen }: MatchWidgetProps) {
  return (
    <Widget device={size === 'pad' ? 'ipad' : 'iphone'} size={variant === 'opta' ? 'large' : 'medium'} name={name} showName={name != null} onPress={onOpen} className="thm-m-widget">
      {variant === 'opta' ? (
        <WidgetMatchTimeline home={home} away={away} mark={mark} score={score ?? [0, 0]} caption={caption} strip={timeline} minute={minute} events={events} />
      ) : (
        <WidgetMatch home={home} away={away} mark={mark} caption={caption} countdown={countdown} />
      )}
    </Widget>
  )
}
