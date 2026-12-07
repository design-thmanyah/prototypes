import type { CSSProperties, HTMLAttributes, ReactNode } from 'react'
import { Icon } from '../../parts/Icon'
import { MetaLine } from '../Settings'
import { press } from '../press'
import './Hero.css'

export type HeroPage = 'home' | 'show' | 'match' | 'club' | 'league'

export interface WebHeroProps extends HTMLAttributes<HTMLDivElement> {
  page?: HeroPage
  /** The cover art. It bleeds 68px up under the transparent header. */
  cover?: string
  /** Where the cover is cropped (`object-position`), for a poster that isn't 2:1. */
  coverPosition?: string
  /** Club: the club's colour, glowing from the top centre over black. */
  glow?: string
  /** Under the content, centred at the foot: `CarouselDots` (home only). */
  dots?: ReactNode
}

/**
 * TDS Web Hero Section: the banner at the top of a page, 562 tall (club
 * 312), the content at the start and the foot, 48 from the side and 40
 * from the bottom. The cover runs 68 up under the header, under two
 * scrims: a darkening from the start side (where the words sit) and an
 * eased fade to black at the foot, so the rails below join it without a
 * seam. Pass a `HeroShow`, `HeroMatch`, `HeroClub` or `HeroLeague` as the
 * child.
 */
export function WebHero({ page = 'home', cover, coverPosition, glow, dots, children, className, style, ...rest }: WebHeroProps) {
  return (
    <div {...rest} className={`thm-web-hero${className ? ` ${className}` : ''}`} data-page={page} style={style}>
      <div className="thm-web-hero__cover" style={glow ? ({ '--thm-web-glow': glow } as CSSProperties) : undefined}>
        {cover && <img src={cover} alt="" style={coverPosition ? { objectPosition: coverPosition } : undefined} />}
        <span className="thm-web-hero__scrim" />
      </div>
      <div className="thm-web-hero__content" data-page={page}>{children}</div>
      {dots && <div className="thm-web-hero__dots">{dots}</div>}
    </div>
  )
}

/** The red LIVE badge a hero carries: 25 tall, «مباشر» and the signal glyph. */
export function HeroLiveBadge({ children = 'مباشر' }: { children?: ReactNode }) {
  return (
    <span className="thm-web-hero__live">
      {children}
      <Icon name="live" size={14} />
    </span>
  )
}

/**
 * TDS Web Hero content for Home, a live program, and Show or Movie: the
 * show's wordmark (240 × 144, bottom aligned), the meta line, the episode
 * title (16/20 bold, home only) and a two-line description at 75%, then
 * the white «شاهد الآن» with play and, on home, the 44 frosted next
 * button. Targets `hero-watch`, `hero-next`.
 */
export function HeroShow({ logo, logoAlt = '', live, meta, subscribers, title, description, action = 'شاهد الآن', onWatch, onNext }: {
  logo?: string
  logoAlt?: string
  /** A live program: the red badge above the logo. */
  live?: boolean
  meta?: ReactNode[]
  subscribers?: boolean
  /** The episode's title (home). A show page has none. */
  title?: ReactNode
  description?: ReactNode
  action?: ReactNode
  onWatch?: () => void
  /** The next slide (home). Leave it out and there is no next button. */
  onNext?: () => void
}) {
  return (
    <div className="thm-web-hshow">
      {live && <HeroLiveBadge />}
      {logo && (
        <span className="thm-web-hshow__logo">
          <img src={logo} alt={logoAlt} />
        </span>
      )}
      <div className="thm-web-hshow__text">
        {meta && <MetaLine items={meta} subscribers={subscribers} />}
        {(title || description) && (
          <div className="thm-web-hshow__words">
            {title && <span className="thm-web-hshow__title">{title}</span>}
            {description && <span className="thm-web-hshow__description">{description}</span>}
          </div>
        )}
      </div>
      <div className="thm-web-hshow__actions">
        <span className="thm-btn" data-size="lg" data-target="hero-watch" data-cursor="hand" {...press(onWatch)}>
          {action}
          <Icon name="play-fill" size={20} />
        </span>
        {onNext && (
          <span className="thm-btn thm-web-hshow__next" data-variant="tertiary" data-size="icon-lg" data-target="hero-next" data-cursor="hand" {...press(onNext, 'التالي')}>
            <Icon name="chevron-right" size={24} />
          </span>
        )}
      </div>
    </div>
  )
}

export interface WebHeroTeam {
  name: ReactNode
  crest?: string
  score?: number
  /** Penalties, «(3)» after the score. */
  pens?: number
}

/**
 * TDS Web Hero content for a Match: the status (the red «مباشر» live, a
 * frosted kickoff time upcoming, a frosted «انتهت» finished), two team
 * rows (64 crests, names 24/28 bold, scores 32/38 bold with penalties at
 * 75%), the picture tags, the meta line at 75% (and the venue when it is
 * upcoming), and «شاهد الآن» unless it hasn't started. Target `hero-watch`.
 */
export function HeroMatch({ status, kickoff, home, away, tags = ['HDR 10', 'Dolby Vision'], meta, venue, action = 'شاهد الآن', onWatch }: {
  status: 'live' | 'upcoming' | 'finished'
  /** The kickoff time for an upcoming match: «21:00». */
  kickoff?: ReactNode
  home: WebHeroTeam
  away: WebHeroTeam
  /** The picture tags in their outlined boxes. */
  tags?: ReactNode[]
  /** «الدوري السعودي · الجولة 30 · الأربعاء، 4 يونيو». */
  meta?: ReactNode
  venue?: ReactNode
  action?: ReactNode
  onWatch?: () => void
}) {
  const team = (t: WebHeroTeam) => (
    <div className="thm-web-hmatch__team">
      <span className="thm-web-hmatch__crest">{t.crest && <img src={t.crest} alt="" />}</span>
      <span className="thm-web-hmatch__name">{t.name}</span>
      {status !== 'upcoming' && t.score !== undefined && (
        <span className="thm-web-hmatch__score" dir="ltr">
          {t.pens !== undefined && <span className="thm-web-hmatch__pens">({t.pens})</span>}
          <span>{t.score}</span>
        </span>
      )}
    </div>
  )
  return (
    <div className="thm-web-hmatch">
      <span className="thm-web-hmatch__status" data-status={status}>
        {status === 'live' ? 'مباشر' : status === 'finished' ? 'انتهت' : <bdi>{kickoff}</bdi>}
      </span>
      <div className="thm-web-hmatch__teams">
        {team(home)}
        {team(away)}
      </div>
      {tags.length > 0 && (
        <div className="thm-web-hmatch__tags" dir="ltr">
          {tags.map((t, i) => <span key={i} className="thm-web-hmatch__tag">{t}</span>)}
        </div>
      )}
      {(meta || venue) && (
        <span className="thm-web-hmatch__meta">
          {meta}
          {venue && status === 'upcoming' && <span className="thm-web-hmatch__venue"><Icon name="stadium" size={14} />{venue}</span>}
        </span>
      )}
      {status !== 'upcoming' && (
        <span className="thm-btn" data-size="lg" data-target="hero-watch" data-cursor="hand" {...press(onWatch)}>
          {action}
          <Icon name="play-fill" size={20} />
        </span>
      )}
    </div>
  )
}

/** TDS Web Hero content for a Club: the crest at 100 over its name (32/38 bold, ss01). Give the hero the club's `glow`. */
export function HeroClub({ crest, name }: { crest?: string; name: ReactNode }) {
  return (
    <div className="thm-web-hclub">
      {crest && <img src={crest} alt="" />}
      <span className="thm-web-hclub__name">{name}</span>
    </div>
  )
}

/** TDS Web Hero content for a League: the competition badge over its name, white on the competition's art. */
export function HeroLeague({ badge, name }: { badge?: string; name: ReactNode }) {
  return (
    <div className="thm-web-hleague">
      {badge && <img src={badge} alt="" />}
      <span className="thm-web-hleague__name">{name}</span>
    </div>
  )
}
