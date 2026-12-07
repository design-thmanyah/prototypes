import { useState, type CSSProperties, type ReactNode } from 'react'
import { Icon } from '../../parts/Icon'
import { press } from '../press'
import { MetaLine } from '../Settings'
import { GlassButton, HeroBadge } from './Glass'
import { Button } from './Controls'
import './Hero.css'

/**
 * TDS hero mute button: glass 44, `volume-off` at 24 (`volume-full` when the
 * sound is on). It sits 16 from the start edge (the right in Arabic) under
 * the bar. `onToggle` makes it real.
 */
export function MuteButton({ muted = true, onToggle, className }: { muted?: boolean; onToggle?: () => void; className?: string }) {
  return <GlassButton className={`thm-m-mute${className ? ` ${className}` : ''}`} icon={muted ? 'volume-off' : 'volume-full'} label={muted ? 'شغّل الصوت' : 'اكتم الصوت'} onPress={onToggle} data-target="mute" />
}

export type HeroActionKind = 'watch' | 'latest' | 'reminder' | 'reminder-set'

/**
 * TDS Hero action buttons (773:20820): a 44 row, gap 8. The main pill is
 * white for «شاهد الآن» / «أحدث حلقة» (play), glass for «ذكّرني» (bell)
 * and «سيصلك تذكير» (the solid bell). `onCast` adds the cast circle at the
 * start, `onMore` the chevron circle at the end (pointing left in Arabic).
 * `wide` stretches the main pill.
 */
export function HeroActions({ kind = 'watch', label, wide, onAction, onCast, onMore }: { kind?: HeroActionKind; label?: ReactNode; wide?: boolean; onAction?: () => void; onCast?: () => void; onMore?: () => void }) {
  const white = kind === 'watch' || kind === 'latest'
  const words = label ?? { watch: 'شاهد الآن', latest: 'أحدث حلقة', reminder: 'ذكّرني', 'reminder-set': 'سيصلك تذكير' }[kind]
  const icon = white ? 'play-fill' : kind === 'reminder' ? 'bell' : 'bell-fill'
  return (
    <div className="thm-m-hacts" data-wide={wide || undefined}>
      {onCast && <GlassButton icon="cast" label="بث للشاشة" onPress={onCast} />}
      {white ? (
        <span className="thm-btn thm-m-hacts__main thm-m-tint" data-size="lg" data-kind={kind} data-target="hero-action" data-cursor="hand" {...press(onAction)}>
          {words}
          <Icon name={icon} size={20} />
        </span>
      ) : (
        <Button className="thm-m-hacts__main" hierarchy="tertiary" glass iconEnd={icon} onPress={onAction} data-kind={kind} data-target="hero-action">
          {words}
        </Button>
      )}
      {onMore && <GlassButton icon="chevron-right" label="المزيد" onPress={onMore} />}
    </div>
  )
}

export interface HeroSectionProps {
  /** home 648, show 560, match 662, league 421, club 330 (the file's heights). */
  page?: 'home' | 'show' | 'match' | 'league' | 'club'
  /** The cover art (full bleed). Leave out for a plain #1a1a1a. */
  cover?: string
  /** A CSS background behind (or instead of) the cover: the club's colour on a club page. */
  tint?: string
  /** A show poster as the cover: view the face only, so its drawn title and mark never show twice. */
  crop?: boolean
  /**
   * The bar over the hero (a `NavBar` without its edge).
   * @example
   * nav={<NavBar edge={false} onBack={back} />}
   */
  nav?: ReactNode
  /** Draws the mute button. */
  muted?: boolean
  onMute?: () => void
  /** The bottom content: `HeroMatchContent`, `HeroContent`, `HeroDetails`, `HeroEntity`, `MatchHero`. */
  children?: ReactNode
  /** Override the height (the file's are for 852-tall screens). */
  height?: number
  className?: string
}

const HEIGHT = { home: 648, show: 560, match: 662, league: 421, club: 330 }

/**
 * TDS Hero Section (3:33704): the top of a page. A full-bleed cover under
 * `_HeroOverlay` (clear to 42%, then to 80% black; show pages fade to solid
 * black), the bar and mute button over it, and the content at its foot, 16
 * to the sides and 20 above the bottom.
 */
export function HeroSection({ page = 'home', cover, tint, crop, nav, muted, onMute, children, height, className }: HeroSectionProps) {
  return (
    <section className={`thm-m-hero${className ? ` ${className}` : ''}`} data-page={page} style={{ height: height ?? HEIGHT[page], ...(tint ? ({ '--thm-m-tint': tint } as CSSProperties) : null) }}>
      <div className="thm-m-hero__art" data-glass-art="" data-crop={crop || undefined}>{cover && <img src={cover} alt="" />}</div>
      <div className="thm-m-hero__nav">{nav}</div>
      {muted !== undefined && <MuteButton muted={muted} onToggle={onMute} />}
      <div className="thm-m-hero__content">{children}</div>
    </section>
  )
}

export interface MobileHeroTeam {
  name: ReactNode
  crest: string
}

/**
 * The home hero's match variant: two 86 club columns (68 crests, names 14/18
 * bold) around the glass countdown badge, the meta lines at 13/18 and 75%
 * with the competition mark (18 tall), the action, then the carousel dots.
 * The home team at the start (the right in Arabic).
 */
export function HeroMatchContent({ home, away, badge, meta, round, mark, action, dots }: { home: MobileHeroTeam; away: MobileHeroTeam; badge?: ReactNode; meta?: ReactNode; round?: ReactNode; mark?: string; action?: ReactNode; dots?: ReactNode }) {
  const team = (t: MobileHeroTeam) => (
    <span className="thm-m-hmatch__team">
      <img src={t.crest} alt="" />
      <span>{t.name}</span>
    </span>
  )
  return (
    <div className="thm-m-hmatch">
      <div className="thm-m-hmatch__row">
        {team(home)}
        {badge}
        {team(away)}
      </div>
      <div className="thm-m-hmatch__meta">
        {meta && <span>{meta}</span>}
        {(round || mark) && (
          <span className="thm-m-hmatch__round">
            {round}
            {mark && <><b>·</b><img src={mark} alt="" /></>}
          </span>
        )}
      </div>
      {action}
      {dots}
    </div>
  )
}

/**
 * TDS HeroContent (774:15455): a centred column. The top badge (upcoming: a
 * glass date; live: the red «مباشر»; ended: none), the show's wordmark
 * (~210 by 80), «برنامج • فئة», the episode title 14/20 medium, then the
 * action: glass «ذكّرني» before it airs, white «شاهد الآن» once it is live
 * or over. `episode` adds the 44 chevron beside it.
 */
export function HeroContent({ state = 'live', date, logo, meta = ['برنامج', 'فئة'], title, reminded, episode, onAction, onMore }: { state?: 'upcoming' | 'live' | 'ended'; date?: ReactNode; logo?: string; meta?: ReactNode[]; title?: ReactNode; reminded?: boolean; episode?: boolean; onAction?: () => void; onMore?: () => void }) {
  return (
    <div className="thm-m-hcontent">
      {state === 'upcoming' && date && <HeroBadge><bdi>{date}</bdi></HeroBadge>}
      {state === 'live' && <HeroBadge tone="red">مباشر</HeroBadge>}
      {logo && <img className="thm-m-hcontent__logo" src={logo} alt="" />}
      <MetaLine items={meta} />
      {title && <span className="thm-m-hcontent__title">{title}</span>}
      <HeroActions kind={state === 'upcoming' ? (reminded ? 'reminder-set' : 'reminder') : 'watch'} onAction={onAction} onMore={episode ? onMore : undefined} />
    </div>
  )
}

/**
 * TDS HeroDetails (3:34049), the show or film page: the wordmark in a 321
 * by 80 box, the meta line (with the duration and the subscriber tag when
 * asked), a full-width white «شاهد الآن», and the description at 13/18 and
 * 75%, clipped to two lines with «المزيد» in bold white; pressing it opens
 * the rest.
 */
export function HeroDetails({ logo, meta = ['برنامج', 'فئة'], subscribers, action = 'شاهد الآن', description, onAction }: { logo?: string; meta?: ReactNode[]; subscribers?: boolean; action?: ReactNode; description?: ReactNode; onAction?: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="thm-m-hdetails">
      {logo && <span className="thm-m-hdetails__logo"><img src={logo} alt="" /></span>}
      <MetaLine items={meta} subscribers={subscribers} />
      <span className="thm-btn thm-m-tint thm-m-hdetails__cta" data-size="lg" data-target="watch" data-cursor="hand" {...press(onAction)}>
        {action}
        <Icon name="play-fill" size={20} />
      </span>
      {description && (
        <span className="thm-m-hdetails__about">
          <span className="thm-m-hdetails__desc" data-open={open || undefined}>{description}</span>
          {!open && <b className="thm-m-hdetails__more" data-cursor="hand" {...press(() => setOpen(true), 'المزيد')}>المزيد</b>}
        </span>
      )}
    </div>
  )
}

/** League and club pages: the mark (~64) over the name at 20 bold, centred. */
export function HeroEntity({ mark, name }: { mark: string; name: ReactNode }) {
  return (
    <div className="thm-m-hentity">
      <img src={mark} alt="" />
      <span>{name}</span>
    </div>
  )
}
