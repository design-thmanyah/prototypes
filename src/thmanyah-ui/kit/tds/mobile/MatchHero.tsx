import type { ReactNode } from 'react'
import { Icon, type IconName } from '../../parts/Icon'
import { press } from '../press'
import { GlassButton, HeroBadge } from './Glass'
import { HeroActions } from './Hero'
import { Button } from './Controls'
import './MatchHero.css'

export interface MatchSide {
  name: ReactNode
  crest: string
}

export interface Scorer {
  name: ReactNode
  /** «70», «45+2»: the apostrophe is added. */
  minute: string
}

export interface MatchHeroProps {
  state?: 'finished' | 'live' | 'coming'
  home: MatchSide
  away: MatchSide
  score?: [ReactNode, ReactNode]
  /** Penalty scores, under the main ones at 24/28. */
  penalties?: [ReactNode, ReactNode]
  /** The header's two lines: «الجولة 30 . الدوري السعودي», «الأربعاء 1 يونيو». */
  round?: ReactNode
  date?: ReactNode
  /** The badge's words: «منتهية»; the live clock «33:40» (red); the kick-off «20:30». */
  badge?: ReactNode
  venue?: ReactNode
  scorers?: { home: Scorer[]; away: Scorer[] }
  /** coming: the reminder is set (the pill reads «سيصلك تذكير» with the solid bell). */
  reminded?: boolean
  onHighlights?: () => void
  onReplay?: () => void
  onWatch?: () => void
  onRemind?: () => void
  onCalendar?: () => void
}

const min = (m: string) => `${m}'`

/**
 * TDS MatchHeroContent (3:33831): the match page's hero, 16 padding, gap 24.
 * The round and date at 12/16 and 50%; the info row with the home team at
 * the start (74 columns, 52 crests, names 12/16 bold), the 48/54 bold
 * scores, and the status badge between them (glass «منتهية» or a kick-off
 * time; red with the clock when live); the venue with the stadium glyph;
 * the scorers either side of the ball, each leaning toward it; then the
 * actions. Finished: white «الملخص» over glass «الإعادة». Live: white
 * «شاهد الآن». Coming: glass «ذكّرني» and the calendar circle.
 */
export function MatchHero({ state = 'finished', home, away, score, penalties, round, date, badge, venue, scorers, reminded, onHighlights, onReplay, onWatch, onRemind, onCalendar }: MatchHeroProps) {
  const team = (t: MatchSide) => (
    <span className="thm-m-mhero__team">
      <img src={t.crest} alt="" />
      <span>{t.name}</span>
    </span>
  )
  const goals = (i: 0 | 1) =>
    state !== 'coming' && score ? (
      <span className="thm-m-mhero__score">
        <span className="thm-m-mhero__goals">{score[i]}</span>
        {penalties && <span className="thm-m-mhero__pens">{penalties[i]}</span>}
      </span>
    ) : null
  const rows = Math.max(scorers?.home.length ?? 0, scorers?.away.length ?? 0)
  return (
    <div className="thm-m-mhero" data-state={state}>
      {(round || date) && (
        <div className="thm-m-mhero__head">
          {round && <span>{round}</span>}
          {date && <span>{date}</span>}
        </div>
      )}
      <div className="thm-m-mhero__info">
        <div className="thm-m-mhero__row">
          {team(home)}
          {goals(0)}
          <span className="thm-m-mhero__center">
            {badge && <HeroBadge tone={state === 'live' ? 'red' : 'glass'}><bdi>{badge}</bdi></HeroBadge>}
            {penalties && <span className="thm-m-mhero__caption">ركلات الترجيح</span>}
          </span>
          {goals(1)}
          {team(away)}
        </div>
        {venue && (
          <span className="thm-m-mhero__venue">
            <Icon name="stadium" size={12} />
            {venue}
          </span>
        )}
      </div>
      {scorers && rows > 0 && (
        <div className="thm-m-mhero__scorers">
          <span className="thm-m-mhero__col" data-side="home">
            {scorers.home.map((s, i) => (
              <span key={i} className="thm-m-mhero__scorer"><span>{s.name}</span><span className="thm-m-mhero__min">{min(s.minute)}</span></span>
            ))}
          </span>
          <Icon name="goal-fill" size={16} />
          <span className="thm-m-mhero__col" data-side="away">
            {scorers.away.map((s, i) => (
              <span key={i} className="thm-m-mhero__scorer"><span className="thm-m-mhero__min">{min(s.minute)}</span><span>{s.name}</span></span>
            ))}
          </span>
        </div>
      )}
      <div className="thm-m-mhero__actions">
        {state === 'finished' && (
          <>
            <HeroActions kind="watch" label="الملخص" wide onAction={onHighlights} />
            <Button hierarchy="tertiary" glass iconEnd="play-fill" onPress={onReplay}>الإعادة</Button>
          </>
        )}
        {state === 'live' && <HeroActions kind="watch" wide onAction={onWatch} />}
        {state === 'coming' && (
          <span className="thm-m-mhero__coming">
            <HeroActions kind={reminded ? 'reminder-set' : 'reminder'} onAction={onRemind} />
            <GlassButton icon="calendar" label="أضف للتقويم" onPress={onCalendar} />
          </span>
        )}
      </div>
    </div>
  )
}

export type TimelineKind = 'goal' | 'key' | 'whistle' | 'sub'

export interface TimelineMark {
  minute: number
  kind: TimelineKind
  /** Goals: the count in the ball's bubble (shown from 2). */
  count?: number
  label?: string
}

const GLYPH: Record<TimelineKind, IconName> = { goal: 'goal', key: 'star-fill', whistle: 'whistle', sub: 'substitution' }

export interface MatchTimelineProps {
  /** live: the bar fills to `minute`. full: the whole bar and «نهاية المباراة». pre: no bar, the countdown line. */
  state?: 'live' | 'full' | 'pre'
  /** The minute played, 0 to 90 (and past it into stoppage). */
  minute?: number
  /** Added time: «+10» in red under «90», and the red stoppage segment. */
  added?: number
  /** The clock shown at the start when not in stoppage («72:00»). */
  clock?: ReactNode
  /**
   * @example
   * events={[
   *   { minute: 12, kind: 'goal', count: 1, label: 'هدف: كريم بنزيما' },
   *   { minute: 45, kind: 'whistle', label: 'نهاية الشوط الأول' },
   *   { minute: 63, kind: 'sub', label: 'تبديل' },
   * ]}
   */
  events?: TimelineMark[]
  /** pre: the line («متبقي 15 دقيقة على بداية المباراة»). */
  pre?: ReactNode
  /** An event's glyph pressed. */
  onEvent?: (index: number) => void
  /** The badge's words: red «مباشر» while live, glass «منتهية» at full time by default. */
  badge?: ReactNode
}

/**
 * TDS `_MatchTimeline` (3:33323): the live strip, 25 tall, gap 12. The
 * minute at the start (34 wide, 12/16 at 75%, «+10» in red in stoppage),
 * the 4px bar in two halves with a 2 gap (12% track, the played part in
 * green #00bc6d as the file draws it, a 2px white tick at each event, the
 * red stoppage segment), its event glyphs 20 above at 12, and the red
 * «مباشر» badge at the end. Match time reads from the start: in Arabic the
 * bar fills from the right.
 */
export function MatchTimeline({ state = 'live', minute = 0, added, clock, events = [], pre = 'متبقي 15 دقيقة على بداية المباراة', onEvent, badge = state === 'full' ? 'منتهية' : 'مباشر' }: MatchTimelineProps) {
  const m = state === 'full' ? 90 : Math.max(0, minute)
  const half = (from: number) => Math.min(1, Math.max(0, (m - from) / 45))
  const stoppage = state === 'live' && m > 90
  const pos = (at: number) => `${(Math.min(at, 90) / 90) * 100}%`
  return (
    <div className="thm-m-tl" data-state={state}>
      {state === 'pre' ? (
        <span className="thm-m-tl__pre">{pre}</span>
      ) : (
        <>
          <span className="thm-m-tl__minute">
            {state === 'full' ? 'نهاية المباراة' : stoppage || added ? <><bdi>90</bdi><bdi className="thm-m-tl__added">+{added ?? m - 90}</bdi></> : <bdi>{clock ?? `${Math.floor(m)}:00`}</bdi>}
          </span>
          <span className="thm-m-tl__track">
            <span className="thm-m-tl__events">
              {events.filter((e) => e.minute <= m || state === 'full').map((e, i) => (
                <span key={i} className="thm-m-tl__event" style={{ insetInlineStart: pos(e.minute) }} title={e.label} {...press(onEvent ? () => onEvent(i) : undefined, e.label)}>
                  <Icon name={GLYPH[e.kind]} size={12} />
                  {e.kind === 'goal' && e.count && e.count > 1 && <span className="thm-m-tl__count">{e.count}</span>}
                </span>
              ))}
            </span>
            <span className="thm-m-tl__bar">
              {[0, 45].map((from) => (
                <span key={from} className="thm-m-tl__half">
                  <span className="thm-m-tl__played" style={{ width: `${half(from) * 100}%` }} />
                  {from === 45 && stoppage && <span className="thm-m-tl__stoppage" />}
                </span>
              ))}
              {events.filter((e) => e.minute <= m || state === 'full').map((e, i) => (
                <span key={i} className="thm-m-tl__tick" style={{ insetInlineStart: pos(e.minute) }} />
              ))}
            </span>
          </span>
        </>
      )}
      {/* Red is for LIVE only */}
      <HeroBadge tone={state === 'live' ? 'red' : 'glass'}>{badge}</HeroBadge>
    </div>
  )
}

/**
 * TDS `_MatchHeader`, penalty shootout (3:33666): the competition mark on
 * top, 52 crests at the sides, «2 / 2» at 24 bold with the slash at 50%, and
 * five 8px dots a team under it: green scored, red missed, 12% to come. The
 * penalty glyph sits between the rows. The home team at the start.
 */
export function ShootoutHeader({ home, away, mark, kicks }: { home: MatchSide; away: MatchSide; mark?: string; kicks: [('scored' | 'missed' | null)[], ('scored' | 'missed' | null)[]] }) {
  const tally = (k: ('scored' | 'missed' | null)[]) => k.filter((x) => x === 'scored').length
  const dots = (k: ('scored' | 'missed' | null)[]) => (
    <span className="thm-m-shoot__dots">
      {Array.from({ length: Math.max(5, k.length) }, (_, i) => <span key={i} data-kick={k[i] ?? 'pending'} />)}
    </span>
  )
  return (
    <div className="thm-m-shoot">
      {mark && <img className="thm-m-shoot__mark" src={mark} alt="" />}
      <div className="thm-m-shoot__row">
        <img className="thm-m-shoot__crest" src={home.crest} alt="" />
        <span className="thm-m-shoot__score" dir="ltr">
          <bdi>{tally(kicks[1])}</bdi>
          <span className="thm-m-shoot__slash">/</span>
          <bdi>{tally(kicks[0])}</bdi>
        </span>
        <img className="thm-m-shoot__crest" src={away.crest} alt="" />
      </div>
      <div className="thm-m-shoot__kicks">
        {dots(kicks[0])}
        <Icon name="penalty-scored" size={16} />
        {dots(kicks[1])}
      </div>
    </div>
  )
}

/**
 * TDS `_MatchHeader`, live (3:33690): 52 crests, the big «2 / 2» (40 bold,
 * a thin 50% slash), the competition mark at the end, then the timeline.
 */
export function LiveMatchHeader({ home, away, score, mark, children }: { home: MatchSide; away: MatchSide; score: [ReactNode, ReactNode]; mark?: string; children?: ReactNode }) {
  return (
    <div className="thm-m-lhead">
      <div className="thm-m-lhead__row">
        <img className="thm-m-shoot__crest" src={home.crest} alt="" />
        <span className="thm-m-lhead__score" dir="ltr">
          <bdi>{score[1]}</bdi>
          <span className="thm-m-shoot__slash">/</span>
          <bdi>{score[0]}</bdi>
        </span>
        <img className="thm-m-shoot__crest" src={away.crest} alt="" />
        {mark && <img className="thm-m-lhead__mark" src={mark} alt="" />}
      </div>
      {children}
    </div>
  )
}
