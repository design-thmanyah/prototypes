import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Icon } from '../../parts/Icon'
import { press } from '../press'
import { Button, IconButton } from './Controls'
import { VideoState } from './ContentCard'
import { Glass, Material } from './LiquidGlass'
import { NavigationBar } from './NavBar'
import { ToolbarButton } from './Toolbar'
import './Heroes.css'

// 􁄻 Hero (Mobile Library 3705:159128): Hero - Home (4647:6794), Hero - Match
// (4687:54559), Hero - Details (4302:879) and Hero - Team & Competition
// (4355:5253), as the library draws them. The older `HeroSection` family in
// Hero.tsx stays for the patterns that use it.

export interface HeroTeam {
  name: ReactNode
  /** The crest; left out, the library's grey placeholder. */
  crest?: string
}

export interface HeroScorer {
  name: ReactNode
  /** «70», «45+2»: the apostrophe is added. */
  minute: string
}

/** Measures the hero, so the mute button's lens lines up with the art under it. */
function useBox() {
  const ref = useRef<HTMLElement | null>(null)
  const [box, setBox] = useState<{ w: number; h: number } | null>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const read = () => setBox((b) => (b && b.w === el.offsetWidth && b.h === el.offsetHeight ? b : { w: el.offsetWidth, h: el.offsetHeight }))
    read()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, box] as const
}

/**
 * The hero's mute button: a 44 glass circle (Icon Button, Tertiary, glass)
 * 16 in from the start edge and 118 down. It refracts a copy of the art
 * through `lens`, so the artwork visibly bends at its rim.
 */
function HeroMute({ cover, crop, art, muted = true, onMute }: { cover?: string; crop?: boolean; art?: { w: number; h: number } | null; muted?: boolean; onMute?: () => void }) {
  const lens = cover && art ? (
    <img className="thm-m-hx__lens" data-crop={crop || undefined} src={cover} alt="" style={{ position: 'absolute', top: -118, insetInlineStart: -16, width: art.w, height: art.h, maxWidth: 'none', objectFit: 'cover' }} />
  ) : undefined
  const label = muted ? 'شغّل الصوت' : 'اكتم الصوت'
  return (
    <Glass as="span" material="control" depth={14} scale={22} lens={lens} className="thm-m-hx__mute" data-cursor={onMute ? 'hand' : undefined} aria-label={label} {...press(onMute, label)}>
      <Icon name={muted ? 'volume-off' : 'volume-full'} size={24} />
    </Glass>
  )
}

/** `Coursel indicator`, Size sm: 6 dots, gap 4; the current one a 20 pill filling white from the start. */
export function HeroIndicator({ count = 3, index = 1, progress = 0.6, onSelect }: { count?: number; index?: number; progress?: number; onSelect?: (i: number) => void }) {
  return (
    <span className="thm-m-hx__dots" role="tablist">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="thm-m-hx__dot" data-on={i === index || undefined} role="tab" aria-selected={i === index} {...press(onSelect ? () => onSelect(i) : undefined, `الشريحة ${i + 1}`)}>
          {i === index && <span style={{ width: `${Math.max(0, Math.min(1, progress)) * 100}%` }} />}
        </span>
      ))}
    </span>
  )
}

/** A club column: the crest and the name. `score`: 52 crests, 12/16 names, 100 wide; otherwise 68, 14/20, 86 wide. */
function Club({ team, score }: { team?: HeroTeam; score: boolean }) {
  return (
    <span className="thm-m-hx__club" data-score={score || undefined}>
      <span className="thm-m-hx__crest">{team?.crest ? <img src={team.crest} alt="" /> : <Icon name="question-mark" size={score ? 18 : 22} />}</span>
      <span className="thm-m-hx__name">{team?.name}</span>
    </span>
  )
}

/** `_Content / Hero Teams`: home at the start, the centre (badge, or scores around it), away at the end. */
function Teams({ home, away, score, badge }: { home?: HeroTeam; away?: HeroTeam; score?: [ReactNode, ReactNode]; badge: ReactNode }) {
  return (
    <div className="thm-m-hx__teams" data-score={score ? '' : undefined}>
      <Club team={home} score={!!score} />
      <span className="thm-m-hx__center">
        {score ? (
          <span className="thm-m-hx__score">
            <span className="thm-m-hx__goal">{score[0]}</span>
            {badge}
            <span className="thm-m-hx__goal">{score[1]}</span>
          </span>
        ) : badge}
      </span>
      <Club team={away} score={!!score} />
    </div>
  )
}

/** The dot-joined line (13/18 medium at 75%, 3px dots at 50%): «برنامج • فئة», «فلم • فئة • 2025». */
function Metadata({ items, subscribed }: { items: ReactNode[]; subscribed?: boolean }) {
  return (
    <span className="thm-m-hx__metadata">
      {subscribed && (
        <>
          <span className="thm-m-hx__subtag"><Icon name="subscription-premium" size={14} />للمشتركين فقط</span>
          <span className="thm-m-hx__bar">|</span>
        </>
      )}
      <span className="thm-m-hx__info">
        {items.map((it, i) => <span key={i}>{i > 0 && <i />}<bdi>{it}</bdi></span>)}
      </span>
    </span>
  )
}

/** `_Content / Title Art`: the show's wordmark in a 200 × 80 box. */
function TitleArt({ src, alt, align }: { src?: string; alt?: string; align?: 'start' | 'center' }) {
  return (
    <span className="thm-m-hx__art-title" data-align={align}>
      {src ? <img src={src} alt={alt ?? ''} /> : <span className="thm-m-hx__logo">Logo</span>}
    </span>
  )
}

/** The library's `Arrow, Left` 44 glass circle beside the hero's main pill: «التالي». */
function Next({ onPress }: { onPress?: () => void }) {
  return <IconButton icon="chevron-right" label="التالي" hierarchy="tertiary" size="lg" glass onPress={onPress} />
}

// ---- Hero - Home -----------------------------------------------------------

export type HomeHeroType = 'show' | 'live-event' | 'match'
export type HomeHeroState =
  | 'default' | 'subscribed' | 'not-subscribed'
  | 'upcoming' | 'live' | 'ended'
  | 'full-time' | 'full-time-streaming' | 'cancelled'

export interface HomeHeroProps {
  /** Show · Movie (Default, Subscribed, Not Subscribed), Live Event (Upcoming, Live, Ended), Match (Upcoming, Live, Full Time, Full Time · Streaming, Cancelled). */
  type?: HomeHeroType
  state?: HomeHeroState
  /** The full-bleed art (#1a1a1a without it). */
  cover?: string
  /** A show poster as the art: view its face only, so the drawn title and mark never show twice. */
  crop?: boolean
  /** Show and live event: the wordmark (200 × 80). */
  titleArt?: string
  titleArtAlt?: string
  /** Show: «برنامج • فئة». */
  meta?: ReactNode[]
  /** Show and live event: the episode title, 14/18 medium. */
  title?: ReactNode
  /** Live event, upcoming: the badge («غدًا | 9:00م»); live: the line under the wordmark («اليوم | 9:00م»). Match, upcoming: the badge. */
  date?: ReactNode
  home?: HeroTeam
  away?: HeroTeam
  /** Match: [home, away]. */
  score?: [ReactNode, ReactNode]
  /** Match: the studio line, 13/18 at 85% («الاستديو التحليلي 7:00م»). */
  studio?: ReactNode
  /** Match: «الجولة 30». */
  round?: ReactNode
  /** Match: the competition mark (24 tall). */
  mark?: string
  /** The `Actions` slot; left out, the state's own buttons. */
  actions?: ReactNode
  /** `Show Mute` (off by default). */
  showMute?: boolean
  muted?: boolean
  onMute?: () => void
  /** `Show Indicator` (on by default). */
  showIndicator?: boolean
  slides?: number
  slide?: number
  /** How far the current slide has run, 0 to 1. */
  progress?: number
  onSlide?: (i: number) => void
  /** Live event, upcoming; match, upcoming: the reminder is set. */
  reminded?: boolean
  /** The main pill. */
  onAction?: () => void
  /** The 44 glass circle beside it (match states). */
  onNext?: () => void
  /** 648 by default. */
  height?: number
  className?: string
}

/**
 * TDS Hero - Home (4647:6794), 393 × 648. The art under a fade (clear to
 * 35%, then to black), the content 16 in from the sides, then 24 below it
 * the actions (a 204 pill, and on a match the 44 glass circle at the end),
 * 42 above the foot, with the carousel dots 20 from the bottom. Badges are
 * glass (`Content / Video State`); red only for «مباشر».
 */
export function HomeHero({
  type = 'show', state, cover, crop, titleArt, titleArtAlt, meta = ['برنامج', 'فئة'], title = 'العنوان الرئيسي للحلقة', date, home, away, score = [4, 3], studio = 'الاستديو التحليلي 7:00م', round = 'الجولة 30', mark,
  actions, showMute, muted = true, onMute, showIndicator = true, slides = 3, slide = 1, progress = 0.6, onSlide, reminded, onAction, onNext, height = 648, className,
}: HomeHeroProps) {
  const [ref, box] = useBox()
  const st: HomeHeroState = state ?? (type === 'show' ? 'default' : 'upcoming')
  const remind = (
    <Button className="thm-m-hx__cta" hierarchy="tertiary" glass iconEnd={reminded ? 'bell-fill' : 'bell'} onPress={onAction}>{reminded ? 'سيصلك تذكير' : 'ذكّرني'}</Button>
  )
  const watch = <Button className="thm-m-hx__cta" hierarchy="secondary" glass iconStart="play-fill" onPress={onAction}>شاهد الآن</Button>
  const details = (white: boolean) => <Button className="thm-m-hx__cta" hierarchy={white ? 'secondary' : 'tertiary'} glass onPress={onAction}>عرض التفاصيل</Button>

  let content: ReactNode
  let own: ReactNode = null
  if (type === 'show') {
    content = (
      <div className="thm-m-hx__body">
        <TitleArt src={titleArt} alt={titleArtAlt} />
        <div className="thm-m-hx__text">
          <Metadata items={meta} subscribed={st === 'subscribed'} />
          {title && <span className="thm-m-hx__title">{title}</span>}
        </div>
      </div>
    )
    own = st === 'not-subscribed'
      ? <Button className="thm-m-hx__cta" hierarchy="secondary" glass iconStart="subscription-basic" onPress={onAction}>اشترك للمشاهدة</Button>
      : watch
  } else if (type === 'live-event') {
    const s = st === 'live' || st === 'ended' ? st : 'upcoming'
    content = (
      <div className="thm-m-hx__stack">
        {s === 'upcoming' && <VideoState state="countdown"><bdi>{date ?? 'غدًا | 9:00م'}</bdi></VideoState>}
        {s === 'live' && <VideoState state="live" flat />}
        <div className="thm-m-hx__body">
          <TitleArt src={titleArt} alt={titleArtAlt} />
          <div className="thm-m-hx__text">
            {s === 'live' && <span className="thm-m-hx__date"><bdi>{date ?? 'اليوم | 9:00م'}</bdi></span>}
            {title && <span className="thm-m-hx__title">{title}</span>}
          </div>
        </div>
      </div>
    )
    own = s === 'upcoming' ? remind : s === 'live' ? watch : null
  } else {
    const s = (['upcoming', 'live', 'full-time', 'full-time-streaming', 'cancelled'] as const).find((x) => x === st) ?? 'upcoming'
    const scored = s === 'live' || s === 'full-time' || s === 'full-time-streaming'
    const badge =
      s === 'live' ? <VideoState state="live" flat />
        : <VideoState state="countdown">{s === 'upcoming' ? <bdi>{date ?? 'غدًا | 9:00م'}</bdi> : s === 'cancelled' ? 'ملغاة' : 'منتهية'}</VideoState>
    content = (
      <div className="thm-m-hx__match">
        <Teams home={home} away={away} score={scored ? score : undefined} badge={badge} />
        <div className="thm-m-hx__minfo">
          {s !== 'cancelled' && studio && <span className="thm-m-hx__studio"><bdi>{studio}</bdi></span>}
          <span className="thm-m-hx__meta">
            <span className="thm-m-hx__round"><bdi>{round}</bdi><i /></span>
            <span className="thm-m-hx__mark">{mark ? <img src={mark} alt="" /> : null}</span>
          </span>
        </div>
      </div>
    )
    own =
      s === 'upcoming' ? <>{remind}<Next onPress={onNext} /></>
        : s === 'live' || s === 'full-time-streaming' ? <>{watch}<Next onPress={onNext} /></>
          : s === 'full-time' ? details(true)
            : <>{details(false)}<Next onPress={onNext} /></>
  }

  const slot = actions ?? own
  return (
    <section ref={ref as never} className={`thm-m-hx${className ? ` ${className}` : ''}`} data-hero="home" data-type={type} data-state={st} style={{ height }}>
      <div className="thm-m-hx__media" data-glass-art="" data-crop={crop || undefined}>{cover && <img src={cover} alt="" />}</div>
      {showMute && <HeroMute cover={cover} crop={crop} art={box} muted={muted} onMute={onMute} />}
      <div className="thm-m-hx__content">{content}</div>
      {slot && <div className="thm-m-hx__actions">{slot}</div>}
      {showIndicator && <span className="thm-m-hx__indicator"><HeroIndicator count={slides} index={slide} progress={progress} onSelect={onSlide} /></span>}
    </section>
  )
}

// ---- the bar over a hero ---------------------------------------------------

function HeroNav({ device = 'iphone', onBack, onShare, follow, following, onFollow, season, onSeason }: { device?: 'iphone' | 'ipad'; onBack?: () => void; onShare?: () => void; follow?: boolean; following?: boolean; onFollow?: () => void; season?: ReactNode; onSeason?: () => void }) {
  return (
    <div className="thm-m-hx__nav">
      <NavigationBar
        device={device}
        dynamicIsland={false}
        leading={<ToolbarButton icon="chevron-left" ariaLabel="رجوع" onPress={onBack} />}
        trailing={
          <>
            {season && <ToolbarButton type="text" label={<bdi>{season}</bdi>} iconTrailing="chevron-down" onPress={onSeason} />}
            {follow && <ToolbarButton type="text" label={following ? 'تتابعه' : 'تابع'} hierarchy={following ? 'secondary' : 'tertiary'} onPress={onFollow} />}
            <ToolbarButton icon="share" ariaLabel="مشاركة" onPress={onShare} />
          </>
        }
      />
    </div>
  )
}

interface NavProps {
  /** `Show Navigation Bar` (on by default): the status bar and the toolbar, back at the start, share at the end. */
  showNavigationBar?: boolean
  /** Replace the bar. */
  nav?: ReactNode
  onBack?: () => void
  onShare?: () => void
}

// ---- Hero - Match ----------------------------------------------------------

export type MatchPageHeroState = 'upcoming' | 'live' | 'full-time' | 'cancelled'

export interface MatchPageHeroProps extends NavProps {
  state?: MatchPageHeroState
  /** The art behind the top 320 (white 20% without it). */
  cover?: string
  crop?: boolean
  home?: HeroTeam
  away?: HeroTeam
  /** [home, away]. */
  score?: [ReactNode, ReactNode]
  /** «الجولة 30». */
  round?: ReactNode
  /** «الدوري السعودي». */
  competition?: ReactNode
  /** Upcoming and full time: «الأربعاء 1 يونيو». */
  date?: ReactNode
  /** The badge's words: upcoming «8 أغسطس | 9:00 م», live the minute «23'», full time «انتهت», cancelled «ملغاة». */
  badge?: ReactNode
  venue?: ReactNode
  /** Live and full time. */
  scorers?: { home: HeroScorer[]; away: HeroScorer[] }
  /** `Show Actions` (on by default; cancelled has none). */
  showActions?: boolean
  actions?: ReactNode
  reminded?: boolean
  onRemind?: () => void
  onCalendar?: () => void
  onWatch?: () => void
  onHighlights?: () => void
  onReplay?: () => void
  className?: string
}

/**
 * TDS Hero - Match (4687:54559), the match page's top: 393 wide, the art
 * over the top 320 under the fade, the bar on it, and the content from 200
 * down, gap 24. The round and competition (13/18 at 85%) and the date
 * (12/16 at 75%), the clubs (68 crests and 14/20 names before kick-off; 52
 * and 12/16 around the 40/46 scores after), the glass badge (red with the
 * minute while live), the venue, the scorers leaning to the ball, then the
 * actions: «ذكّرني» and the calendar circle; a full-width white «شاهد
 * الآن»; white «الملخص» over glass «الإعادة».
 */
export function MatchPageHero({
  state = 'upcoming', cover, crop, home, away, score = [4, 3], round = 'الجولة 30', competition = 'الدوري السعودي', date = 'الأربعاء 1 يونيو', badge, venue = 'ملعب الشباب', scorers,
  showActions = true, actions, reminded, onRemind, onCalendar, onWatch, onHighlights, onReplay, showNavigationBar = true, nav, onBack, onShare, className,
}: MatchPageHeroProps) {
  const scored = state === 'live' || state === 'full-time'
  const words = badge ?? { upcoming: '8 أغسطس | 9:00 م', live: "23'", 'full-time': 'انتهت', cancelled: 'ملغاة' }[state]
  const pill = state === 'live'
    ? <Material as="span" tint="red" className="thm-m-hx__badge" data-tone="red"><bdi>{words}</bdi></Material>
    : <Material as="span" tint="white-12" className="thm-m-hx__badge"><bdi>{words}</bdi></Material>
  const rows = scorers ? Math.max(scorers.home.length, scorers.away.length) : 0
  const own =
    state === 'upcoming' ? (
      <div className="thm-m-hx__row">
        <Button className="thm-m-hx__cta" hierarchy="tertiary" glass iconEnd={reminded ? 'bell-fill' : 'bell'} onPress={onRemind}>{reminded ? 'سيصلك تذكير' : 'ذكّرني'}</Button>
        <IconButton icon="calendar" label="أضف للتقويم" hierarchy="tertiary" size="lg" glass onPress={onCalendar} />
      </div>
    ) : state === 'live' ? (
      <Button hierarchy="secondary" glass block iconStart="play-fill" onPress={onWatch}>شاهد الآن</Button>
    ) : state === 'full-time' ? (
      <>
        <Button hierarchy="secondary" glass block iconStart="play-fill" onPress={onHighlights}>الملخص</Button>
        <Button hierarchy="tertiary" glass block iconStart="play-fill" onPress={onReplay}>الإعادة</Button>
      </>
    ) : null
  const slot = actions ?? own
  return (
    <section className={`thm-m-hx${className ? ` ${className}` : ''}`} data-hero="match" data-state={state}>
      <div className="thm-m-hx__media" data-glass-art="" data-crop={crop || undefined}>{cover && <img src={cover} alt="" />}</div>
      {showNavigationBar && (nav ?? <HeroNav onBack={onBack} onShare={onShare} />)}
      <div className="thm-m-hx__content">
        <div className="thm-m-hx__match">
          <div className="thm-m-hx__top">
            <span className="thm-m-hx__round2"><bdi>{round}</bdi><i /><span>{competition}</span></span>
            {state !== 'live' && date && <span className="thm-m-hx__day">{date}</span>}
          </div>
          <Teams home={home} away={away} score={scored ? score : undefined} badge={pill} />
          {venue && <span className="thm-m-hx__venue"><Icon name="stadium" size={12} />{venue}</span>}
          {scored && scorers && rows > 0 && (
            <div className="thm-m-hx__scorers">
              <span className="thm-m-hx__col" data-side="home">
                {scorers.home.map((s, i) => <span key={i}>{s.name} <bdi dir="ltr">{s.minute}'</bdi></span>)}
              </span>
              <Icon name="goal-fill" size={16} />
              <span className="thm-m-hx__col" data-side="away">
                {scorers.away.map((s, i) => <span key={i}><bdi dir="ltr">'{s.minute}</bdi> {s.name}</span>)}
              </span>
            </div>
          )}
        </div>
      </div>
      {showActions && slot && <div className="thm-m-hx__actions">{slot}</div>}
    </section>
  )
}

// ---- Hero - Details --------------------------------------------------------

export interface DetailsHeroProps extends NavProps {
  /** iPhone 393 × 560; iPad 1194 × 600 (the content at the start, 393 wide). */
  device?: 'iphone' | 'ipad'
  cover?: string
  /** A show poster as the art: view its face only. */
  crop?: boolean
  titleArt?: string
  titleArtAlt?: string
  /** «فلم • فئة • 2025». */
  meta?: ReactNode[]
  /** Two lines, then «المزيد» in bold white; pressing it opens the rest. */
  description?: ReactNode
  /** The main pill's words. */
  action?: ReactNode
  onAction?: () => void
  /** `Show Mute`. */
  showMute?: boolean
  muted?: boolean
  onMute?: () => void
  /** `Show Follow`: «تابع» in the bar. */
  showFollow?: boolean
  following?: boolean
  onFollow?: () => void
  className?: string
}

/**
 * TDS Hero - Details (4302:879), a show or film page. iPhone: the art over
 * the top 389, the content from 260 down, centred, gap 12: the wordmark,
 * the meta line, a full-width white «شاهد الآن» and the description at
 * 13/18. iPad: the art fills 1194 × 600 under a fade from the start side
 * and the foot; the content stands at the start, 393 wide and 100 above the
 * foot, gap 16, the description at 14/20 and a hugging pill.
 */
export function DetailsHero({
  device = 'iphone', cover, crop, titleArt, titleArtAlt, meta = ['فلم', 'فئة', '2025'], description = 'وصف موجز وجذاب للمحتوى، يجذب اهتمام المشاهد ويشرح فكرته الرئيسية في سطرين أو ثلاثة.', action = 'شاهد الآن', onAction,
  showMute, muted = true, onMute, showFollow, following, onFollow, showNavigationBar = true, nav, onBack, onShare, className,
}: DetailsHeroProps) {
  const [ref, box] = useBox()
  const [open, setOpen] = useState(false)
  const ipad = device === 'ipad'
  const art = box ? { w: box.w, h: ipad ? box.h : 389 } : null
  const about = description && (
    <span className="thm-m-hx__about" data-open={open || undefined}>
      <span className="thm-m-hx__desc">{description}</span>
      {!open && <b data-cursor="hand" {...press(() => setOpen(true), 'المزيد')}> المزيد</b>}
    </span>
  )
  const pill = <Button hierarchy="secondary" glass block={!ipad} iconStart="play-fill" onPress={onAction}>{action}</Button>
  return (
    <section ref={ref as never} className={`thm-m-hx${className ? ` ${className}` : ''}`} data-hero="details" data-device={device}>
      <div className="thm-m-hx__media" data-glass-art="" data-crop={crop || undefined}>{cover && <img src={cover} alt="" />}</div>
      {showNavigationBar && (nav ?? <HeroNav device={device} onBack={onBack} onShare={onShare} follow={showFollow} following={following} onFollow={onFollow} />)}
      {showMute && <HeroMute cover={cover} crop={crop} art={art} muted={muted} onMute={onMute} />}
      <div className="thm-m-hx__content">
        <div className="thm-m-hx__details">
          <TitleArt src={titleArt} alt={titleArtAlt} align={ipad ? 'start' : 'center'} />
          <Metadata items={meta} />
          {ipad ? <>{about}<span className="thm-m-hx__row">{pill}</span></> : <>{pill}{about}</>}
        </div>
      </div>
    </section>
  )
}

// ---- Hero - Team & Competition ---------------------------------------------

export interface TeamHeroProps extends NavProps {
  device?: 'iphone' | 'ipad'
  /** Art behind; or a `tint` (the club's colour). */
  cover?: string
  crop?: boolean
  tint?: string
  /** The crest or competition mark, in a 68 × 100 slot. */
  mark?: string
  name: ReactNode
  /** «تابع» in the bar. */
  showFollow?: boolean
  following?: boolean
  onFollow?: () => void
  /** The season pill in the bar («2026/27»). */
  season?: ReactNode
  onSeason?: () => void
  className?: string
}

/**
 * TDS Hero - Team & Competition (4355:5253). iPhone 393 × 421: the mark in
 * its 68 × 100 slot over the name at 24/28 bold, centred, 16 above the
 * foot. iPad 1194 × 600: both at the start, 100 above the foot. The bar
 * carries share, «تابع» and the season.
 */
export function TeamHero({ device = 'iphone', cover, crop, tint, mark, name, showFollow = true, following, onFollow, season, onSeason, showNavigationBar = true, nav, onBack, onShare, className }: TeamHeroProps) {
  return (
    <section className={`thm-m-hx${className ? ` ${className}` : ''}`} data-hero="team" data-device={device} style={tint ? ({ '--thm-m-hx-tint': tint } as CSSProperties) : undefined}>
      <div className="thm-m-hx__media" data-glass-art="" data-crop={crop || undefined}>{cover && <img src={cover} alt="" />}</div>
      {showNavigationBar && (nav ?? <HeroNav device={device} onBack={onBack} onShare={onShare} follow={showFollow} following={following} onFollow={onFollow} season={season} onSeason={onSeason} />)}
      <div className="thm-m-hx__content">
        <div className="thm-m-hx__entity">
          <span className="thm-m-hx__slot">{mark && <img src={mark} alt="" />}</span>
          <span className="thm-m-hx__entity-name">{name}</span>
        </div>
      </div>
    </section>
  )
}
