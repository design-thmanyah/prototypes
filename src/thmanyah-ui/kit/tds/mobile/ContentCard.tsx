import type { CSSProperties, HTMLAttributes, ReactNode } from 'react'
import { Icon, type IconName } from '../../parts/Icon'
import { tap } from '../../prototype'
import { press } from '../press'
import { Material } from './LiquidGlass'
import './ContentCard.css'

// 􀏭 Card (Mobile Library 4222:1236, Content Card) and the small parts it is
// built from: `Content / Video State` (the glass badges over artwork, also
// used by the heroes) and `Content / Top 10` (the outlined rank).

export type VideoStateKind = 'default' | 'watched' | 'continue-watching' | 'upcoming' | 'countdown' | 'live'
/** xs: on the 160 thumb (horizontal small); sm: the 230 card; md: 270 and the heroes; lg: 300. */
export type VideoStateSize = 'xs' | 'sm' | 'md' | 'lg'

export interface VideoStateProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  state?: VideoStateKind
  size?: VideoStateSize
  /** upcoming / countdown: the words («تاريخ المباراة», «غدًا | 9:00م», «منتهية», «ملغاة»). live: «مباشر» by default. continue-watching: the time left («34د»). */
  children?: ReactNode
  /** continue-watching: how much is watched, 0 to 1 (the bar never mirrors). */
  progress?: number
  /** upcoming: the bell is rung (solid bell). */
  reminded?: boolean
  /** upcoming: the pill is a control (set a reminder). */
  onPress?: () => void
  /** live: the plain red pill (the library's `Glass=false`, on the hero and the large card). */
  flat?: boolean
}

const CIRCLE: Record<VideoStateSize, number> = { xs: 20, sm: 24, md: 26, lg: 26 }

/**
 * TDS `Content / Video State`. Default: a glass circle with the play glyph
 * (black 40%, a 0.5 white 20% edge). Watched: the rewatch glyph on black
 * 50%. Continue watching: a pill with the time left, a 30 by 4 bar (white
 * 40% track, white fill, left to right in every language) and play.
 * Upcoming: a black 50% glass pill with the bell and the date. Countdown: a
 * white 12% glass pill («غدًا | 9:00م», «منتهية»). Live: red «مباشر» with
 * the signal glyph; red is for live only.
 */
export function VideoState({ state = 'default', size = 'md', children, progress = 0.6, reminded, onPress, flat, className, ...rest }: VideoStateProps) {
  const cls = `thm-m-vs${className ? ` ${className}` : ''}`
  const small = size === 'xs' || size === 'sm'
  const glyph = small ? 12 : 14
  if (state === 'default' || state === 'watched') {
    const d = CIRCLE[size]
    return (
      <Material as="span" {...rest} className={cls} data-state={state} data-size={size} style={{ width: d, height: d, ...rest.style }} aria-label={state === 'watched' ? 'أعد المشاهدة' : 'شغّل'}>
        <Icon name={state === 'watched' ? 'rewatch' : 'play-fill'} size={glyph} />
      </Material>
    )
  }
  if (state === 'continue-watching') {
    return (
      <Material as="span" {...rest} className={cls} data-state={state} data-size={size}>
        <Icon name="play-fill" size={size === 'xs' ? 12 : 14} />
        <span className="thm-m-vs__bar" dir="ltr" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
          <span style={{ width: `${Math.max(0, Math.min(1, progress)) * 100}%` }} />
        </span>
        <bdi className="thm-m-vs__words">{children ?? '34د'}</bdi>
      </Material>
    )
  }
  if (state === 'live') {
    const body = (
      <>
        <Icon name="live" size={small ? 14 : 16} />
        <span className="thm-m-vs__words">{children ?? 'مباشر'}</span>
      </>
    )
    return flat ? (
      <span {...rest} className={cls} data-state={state} data-size={size} data-flat="">{body}</span>
    ) : (
      <Material as="span" tint="red" {...rest} className={cls} data-state={state} data-size={size}>{body}</Material>
    )
  }
  const bell: IconName = reminded ? 'bell-fill' : 'bell'
  return (
    <Material as="span" {...rest} {...(state === 'upcoming' ? press(onPress, reminded ? 'ألغِ التذكير' : 'ذكّرني') : {})} className={cls} data-state={state} data-size={size} data-cursor={state === 'upcoming' && onPress ? 'hand' : undefined}>
      {state === 'upcoming' && <Icon name={bell} size={small ? 14 : 16} />}
      <bdi className="thm-m-vs__words">{children}</bdi>
    </Material>
  )
}

/** TDS `Content / Top 10`: the rank in outlined bold (white 20% fill, a 90% white edge), 70 / 80 / 110 / 130 by size. */
export function TopTen({ rank = 1, size = 'md', className }: { rank?: number; size?: VideoStateSize; className?: string }) {
  return <span className={`thm-m-top10${className ? ` ${className}` : ''}`} data-size={size} aria-label={`المركز ${rank}`}>{rank}</span>
}

export interface ContentCardTeam {
  name?: ReactNode
  crest: string
}

export type ContentCardType = 'video' | 'match' | 'live-event'
export type ContentCardState = 'default' | 'upcoming' | 'live' | 'full-time' | 'watched' | 'continue-watching'
export type ContentCardSize = 'small' | 'medium' | 'large'
export type ContentCardLayout = 'vertical' | 'horizontal'

export interface ContentCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Video (default, watched, continue-watching), Match (upcoming, live, full-time), Live Event (upcoming, live). */
  type?: ContentCardType
  state?: ContentCardState
  /** Vertical: Small 230, Medium 270, Large 300. Horizontal (video and live event): Small and Medium, both 400. */
  size?: ContentCardSize
  layout?: ContentCardLayout
  /** The outlined rank over the thumbnail's start edge. */
  showTop10?: boolean
  rank?: number
  /** The thumbnail art. */
  src?: string
  /** Two lines at most (Title/sm 14/18 medium); one line on a match card. */
  title: ReactNode
  /** The line under the title, joined with a bold dot: «مدة الفيديو . التاريخ», «الآن». */
  meta?: ReactNode[]
  /** Horizontal: the description (Small: under the row at 75%; Medium: under the title at 50%). Two lines. */
  description?: ReactNode
  /** Upcoming: the pill's words («تاريخ المباراة»). */
  when?: ReactNode
  reminded?: boolean
  /**
   * Continue watching: the time left («34د») and how much is watched (0 to 1).
   * @example
   * state="continue-watching" remaining="34د" progress={0.6}
   */
  remaining?: ReactNode
  progress?: number
  /** Match: the competition mark, top end of the thumbnail. */
  mark?: string
  /**
   * @example
   * home={{ crest: club('al-hilal').src }} away={{ crest: club('al-nassr').src }}
   */
  home?: ContentCardTeam
  away?: ContentCardTeam
  /**
   * Match: [home, away].
   * @example
   * score={[2, 1]}
   */
  score?: [ReactNode, ReactNode]
  /** Match, live: the clock between the scores («50:00»). */
  clock?: ReactNode
  onOpen?: () => void
  onMore?: () => void
  onRemind?: () => void
}

const VS_SIZE: Record<string, VideoStateSize> = { 'vertical-small': 'sm', 'vertical-medium': 'md', 'vertical-large': 'lg', 'horizontal-small': 'xs', 'horizontal-medium': 'sm' }

// A control inside a pressable card: its press must not open the card too
const inner = (fn: (() => void) | undefined, label: string) => {
  if (!fn) return {}
  const p = tap(fn, label)
  return {
    ...p,
    onClick: (e: { stopPropagation: () => void }) => { e.stopPropagation(); fn() },
    onKeyDown: (e: { key: string; preventDefault: () => void; stopPropagation: () => void }) => { e.stopPropagation(); p.onKeyDown(e) },
  }
}

/**
 * TDS Content Card (4222:1236). Vertical: the thumbnail (230 × 130 at 16,
 * 270 × 152 at 20, 300 × 169 at 24; #1a1a1a with a 1px white 12% edge),
 * then 12 below it the details: the title at 14/18 medium beside the 20
 * more glyph (gap 12), and the meta line at 12/16 and 75%. Horizontal: the
 * thumbnail at the start (160 × 90 at 12, or 240 × 135 at 16), the details
 * beside it, and on Small the description under the row.
 *
 * On the thumbnail: video states at the bottom end (play, rewatch, the
 * continue-watching pill); live events and matches carry the state pill at
 * the top start and the competition mark at the top end. A match fades to
 * 70% black and shows its clubs at the foot: before kick-off two crests
 * split by a slanted hairline, then the scores (85% while live, with the
 * clock; white at full time, split by the hairline). The home side sits at
 * the start (the right in Arabic).
 */
export function ContentCard({
  type = 'video', state = 'default', size = 'small', layout = 'vertical', showTop10, rank = 1, src, title, meta, description, when, reminded, remaining, progress,
  mark, home, away, score, clock, onOpen, onMore, onRemind, className, ...rest
}: ContentCardProps) {
  const horizontal = layout === 'horizontal' && type !== 'match'
  const sz = horizontal && size === 'large' ? 'medium' : size
  const vs = VS_SIZE[`${horizontal ? 'horizontal' : 'vertical'}-${sz}`]
  const st: ContentCardState =
    type === 'video' ? (['default', 'watched', 'continue-watching'].includes(state) ? state : 'default')
      : type === 'live-event' ? (state === 'live' ? 'live' : 'upcoming')
        : state === 'live' || state === 'full-time' ? state : 'upcoming'

  const pill =
    st === 'live' ? <VideoState state="live" size={vs} flat={vs === 'lg'} />
      : st === 'full-time' ? <VideoState state="countdown" size={vs}>منتهيـة</VideoState>
        : st === 'upcoming' ? <VideoState state="upcoming" size={vs} reminded={reminded} onPress={onRemind} onClick={(e) => e.stopPropagation()}>{when ?? 'تاريخ المبـاراة'}</VideoState>
          : null

  const crest = (t?: ContentCardTeam) => (
    <span className="thm-m-cc__club">{t?.crest ? <img src={t.crest} alt="" /> : <Icon name="question-mark" size={16} />}</span>
  )

  const thumb = (
    <div className="thm-m-cc__thumb" data-type={type}>
      {src && <img className="thm-m-cc__art" data-glass-art="" src={src} alt="" />}
      {type === 'match' && <span className="thm-m-cc__fade" />}
      {type !== 'video' && (
        <div className="thm-m-cc__info">
          {pill}
          <span className="thm-m-cc__mark">{mark && <img src={mark} alt="" />}</span>
        </div>
      )}
      {type === 'match' && (
        <div className="thm-m-cc__teams" data-state={st}>
          {crest(home)}
          {st === 'upcoming' ? (
            <span className="thm-m-cc__slant" />
          ) : (
            <span className="thm-m-cc__score" dir="rtl">
              <span className="thm-m-cc__goal">{score?.[0] ?? 0}</span>
              {st === 'live' ? <bdi className="thm-m-cc__clock" dir="ltr">{clock ?? '50:00'}</bdi> : <span className="thm-m-cc__slant" data-score="" />}
              <span className="thm-m-cc__goal">{score?.[1] ?? 0}</span>
            </span>
          )}
          {crest(away)}
        </div>
      )}
      {type === 'video' && (
        <span className="thm-m-cc__vstate">
          <VideoState state={st as VideoStateKind} size={vs} progress={progress}>{remaining}</VideoState>
        </span>
      )}
      {showTop10 && !horizontal && <TopTen rank={rank} size={vs} />}
    </div>
  )

  const metaLine = meta && meta.length > 0 && (
    <span className="thm-m-cc__meta">
      {meta.map((m, i) => <span key={i}>{i > 0 && <b>.</b>}<bdi>{m}</bdi></span>)}
    </span>
  )
  const moreGlyph: IconName = horizontal && type === 'live-event' && st === 'upcoming' ? (reminded ? 'bell-fill' : 'bell') : 'more'
  const moreFn = moreGlyph === 'more' ? onMore : onRemind
  const head = (
    <span className="thm-m-cc__head">
      <span className="thm-m-cc__title" data-lines={type === 'match' ? 1 : 2}>{title}</span>
      <span className="thm-m-cc__more" data-cursor={moreFn ? 'hand' : undefined} {...inner(moreFn, moreGlyph === 'more' ? 'المزيد' : 'ذكّرني')}><Icon name={moreGlyph} size={20} /></span>
    </span>
  )

  const style = { ...rest.style } as CSSProperties
  return (
    <div {...rest} style={style} className={`thm-m-cc${className ? ` ${className}` : ''}`} data-type={type} data-state={st} data-size={sz} data-layout={horizontal ? 'horizontal' : 'vertical'} data-top10={showTop10 || undefined} data-cursor={onOpen ? 'hand' : undefined} {...press(onOpen)}>
      {horizontal ? (
        <>
          <div className="thm-m-cc__row">
            {thumb}
            <div className="thm-m-cc__details">
              {head}
              {sz === 'medium' && description && <span className="thm-m-cc__desc">{description}</span>}
              {metaLine}
            </div>
          </div>
          {sz === 'small' && description && <span className="thm-m-cc__desc">{description}</span>}
        </>
      ) : (
        <>
          {thumb}
          <div className="thm-m-cc__details">
            {head}
            {metaLine}
          </div>
        </>
      )}
    </div>
  )
}
