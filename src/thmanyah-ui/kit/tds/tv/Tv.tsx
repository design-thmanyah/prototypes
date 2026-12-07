import type { CSSProperties, ReactNode } from 'react'
import { Icon, type IconName } from '../../parts/Icon'
import { tap } from '../../prototype'
import { PlayerRail } from '../Player'
import './Tv.css'

// TDS TV (the TV library in Figma): the same house language on a 960 by 540
// canvas (1080p at half size; scale 2 for a real screen), driven by a remote.
// Focus is the only state that matters, and TDS draws it two ways, never by
// scaling and never with a glow: controls invert to a white fill with black
// words; artwork keeps its look and gets a 2px white ring 4px outside it.
// A current page or an applied option is a 12% white pill. Every part here
// is focusable (data-tv) and runs its handler on OK (Enter) or a click;
// tvKeys() in nav.ts moves focus with the arrows.

const ok = (fn?: () => void, label?: string) => ({ 'data-tv': '', ...(fn ? tap(fn, label) : { tabIndex: 0 }) })

/** A TV button: frosted 12% at rest; focused, white with black words. lg 44, md 36, sm 32. The icon follows the words. */
export function TvButton({ children, icon, size = 'lg', onPress, wide, iconOnly, label }: { children?: ReactNode; icon?: IconName; size?: 'lg' | 'md' | 'sm'; onPress?: () => void; wide?: boolean; iconOnly?: boolean; label?: string }) {
  return (
    <span className="thm-tv-btn" data-size={size} data-wide={wide || undefined} data-icon-only={iconOnly || undefined} {...ok(onPress, label)}>
      {children}
      {icon && <Icon name={icon} size={iconOnly && size === 'lg' ? 24 : 20} />}
    </span>
  )
}

export interface TvNavItem {
  id: string
  label: ReactNode
  icon: IconName
  /** The solid glyph for the current page. */
  iconOn?: IconName
}

/**
 * TV Sidebar: 80 wide at the start edge (the right in Arabic), icons only, at
 * 20% while focus is in the content. Focus it and it opens over the page as a
 * 240 floating panel (90% #1a1a1a, a 40% hairline, 32 corners) with the
 * labels; the focused row is white, the current page a 12% pill.
 */
export function TvSidebar({ items, current, onSelect, user, initial }: { items: TvNavItem[]; current: string; onSelect: (id: string) => void; user?: ReactNode; initial?: ReactNode }) {
  return (
    <nav className="thm-tv-side" aria-label="القائمة" data-tv-group="">
      <div className="thm-tv-side__panel">
        <span className="thm-tv-side__logo thm-logo">ش.ث</span>
        <div className="thm-tv-side__items">
          {items.map((it) => (
            <span key={it.id} className="thm-tv-side__row" data-current={it.id === current || undefined} {...ok(() => onSelect(it.id))}>
              <Icon name={it.id === current && it.iconOn ? it.iconOn : it.icon} size={24} />
              <span className="thm-tv-side__label">{it.label}</span>
            </span>
          ))}
        </div>
        <span className="thm-tv-side__user">
          <span className="thm-tv-side__avatar">{initial}</span>
          <span className="thm-tv-side__label">{user}</span>
        </span>
      </div>
    </nav>
  )
}

/**
 * TV Hero (Home and Show): the cover full bleed under a gradient to black,
 * and at the start a 340 column: the show's wordmark (200 by 120 at most),
 * «برنامج • فئة», the title, and the actions. Home puts «شاهد الآن» and
 * «المزيد من التفاصيل» in a row with a chevron at the far edge that pages
 * the carousel; a show page stacks three full-width buttons and a
 * description.
 */
export function TvHero({ art, logo, meta, title, description, actions, onNext, dots, variant = 'home' }: { art?: string; logo?: string; meta?: ReactNode[]; title?: ReactNode; description?: ReactNode; actions: ReactNode; onNext?: () => void; dots?: ReactNode; variant?: 'home' | 'show' }) {
  return (
    <section className="thm-tv-hero" data-variant={variant}>
      {art && <img className="thm-tv-hero__art" src={art} alt="" />}
      <div className="thm-tv-hero__content">
        {logo && <img className="thm-tv-hero__logo" src={logo} alt="" />}
        {meta && (
          <span className="thm-tv-meta">
            {meta.map((m, i) => <span key={i}>{i > 0 && <i className="thm-tv-meta__dot" />}{m}</span>)}
          </span>
        )}
        {title && <span className="thm-tv-hero__title">{title}</span>}
        {description && <span className="thm-tv-hero__description">{description}</span>}
        <div className="thm-tv-hero__actions">{actions}</div>
        {variant === 'show' && <Icon name="arrow-down" size={16} className="thm-tv-hero__down" />}
      </div>
      {onNext && <span className="thm-tv-hero__next" {...ok(onNext, 'التالي')}><Icon name="chevron-right" size={24} /></span>}
      {dots && <div className="thm-tv-hero__dots">{dots}</div>}
    </section>
  )
}

/** TV rail: a 14/18 bold title, 16 below it a row of cards 12 apart that runs off the end edge. The title dims to 20% while its rail has focus. */
export function TvRail({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <section className="thm-tv-rail">
      <span className="thm-tv-rail__title">{title}</span>
      <div className="thm-tv-rail__track">{children}</div>
    </section>
  )
}

export type TvCardKind = 'video' | 'show' | 'moment' | 'league' | 'club' | 'movie'

/**
 * TV card: artwork at TV sizes (video 238 by 134, show 156 by 195, moment 146
 * by 263, league 146 by 220, movie 112 by 150, club a 100 circle). Focused,
 * it keeps its look and gets the white ring 4px outside. A video card carries
 * its title (two lines) and meta under the art; `progress` adds the 8px
 * continue bar; `rank` the outlined top-10 numeral.
 */
export function TvCard({ kind = 'video', src, title, meta, subscription, progress, rank, badge, color, onOpen }: { kind?: TvCardKind; src?: string; title?: ReactNode; meta?: ReactNode[]; subscription?: boolean; progress?: number; rank?: number; badge?: ReactNode; color?: string; onOpen?: () => void }) {
  return (
    <div className="thm-tv-card" data-kind={kind} data-ranked={rank ? '' : undefined}>
      {rank !== undefined && <span className="thm-tv-card__rank" dir="ltr">{rank}</span>}
      <span className="thm-tv-card__art" style={color ? ({ '--thm-tv-club': color } as CSSProperties) : undefined} {...ok(onOpen, typeof title === 'string' ? title : undefined)}>
        {src && <img src={src} alt="" />}
        {badge && <span className="thm-tv-card__badge">{badge}</span>}
        {progress !== undefined && <span className="thm-tv-card__progress" dir="ltr"><span style={{ width: `${progress * 100}%` }} /></span>}
      </span>
      {kind === 'video' && title && (
        <span className="thm-tv-card__text">
          <span className="thm-tv-card__title">{title}</span>
          {meta && (
            <span className="thm-tv-card__meta">
              {meta.map((m, i) => <span key={i}>{i > 0 && <b> . </b>}{m}</span>)}
              {subscription && <Icon name="subscription-basic" size={14} />}
            </span>
          )}
        </span>
      )}
    </div>
  )
}

/**
 * TV settings row: a 20 icon and a 14/18 title (a subtitle at 50%), a value
 * and the chevron, or a switch, at the end. Focused it turns white with black
 * words; the open row keeps a 12% pill while focus works in the next pane.
 */
export function TvRow({ icon, title, subtitle, value, toggle, on, subscription, open, onPress }: { icon?: IconName; title: ReactNode; subtitle?: ReactNode; value?: ReactNode; toggle?: boolean; on?: boolean; subscription?: boolean; open?: boolean; onPress?: () => void }) {
  return (
    <span className="thm-tv-row" data-open={open || undefined} {...ok(onPress)} role={toggle ? 'switch' : 'button'} aria-checked={toggle ? !!on : undefined}>
      <span className="thm-tv-row__lead">
        {icon && <Icon name={icon} size={20} />}
        <span className="thm-tv-row__text">
          <span className="thm-tv-row__title">{title}{subscription && <Icon name="subscription-basic" size={16} />}</span>
          {subtitle && <span className="thm-tv-row__subtitle">{subtitle}</span>}
        </span>
      </span>
      {toggle ? (
        <span className="thm-tv-toggle" data-on={on || undefined}><span /></span>
      ) : (
        <span className="thm-tv-row__end">
          {value && <span className="thm-tv-row__value">{value}</span>}
          <Icon name="chevron-right" size={18} />
        </span>
      )}
    </span>
  )
}

/**
 * TV option: one row of a sheet (a language, a commentator, a quality), 40
 * tall. Focused, a white pill; applied, a 12% pill and a check at the end.
 */
export function TvOption({ name, tag, applied, disabled, subscription, onPress }: { name: ReactNode; tag?: ReactNode; applied?: boolean; disabled?: boolean; subscription?: boolean; onPress?: () => void }) {
  return (
    <span className="thm-tv-option" data-applied={applied || undefined} aria-disabled={disabled || undefined} {...ok(disabled ? undefined : onPress)} role="radio" aria-checked={!!applied}>
      <span className="thm-tv-option__name">
        {name}
        {subscription && <Icon name="subscription-basic" size={14} />}
        {tag && <span className="thm-tv-option__tag">{tag}</span>}
      </span>
      {applied && <Icon name="check" size={22} />}
    </span>
  )
}

const KEYS = [
  ['ا', 'ب', 'ت', 'ث', 'ج', 'ح'],
  ['خ', 'د', 'ذ', 'ر', 'ز', 'س'],
  ['ش', 'ص', 'ض', 'ط', 'ظ', 'ع'],
  ['غ', 'ف', 'ق', 'ك', 'ل', 'م'],
  ['ن', 'ه', 'ة', 'و', 'ي', 'ى'],
  ['ء', 'أ', '1', '2', '3', '4'],
  ['5', '6', '7', '8', '9', '0'],
]

/**
 * TV search keyboard: the Arabic letters in rows of six, 28 by 32 keys in
 * Serif Text, then delete, space and the language key. A focused key is
 * white with a black glyph. `onKey` gets the letter, ' ', or 'delete'.
 */
export function TvKeyboard({ onKey }: { onKey: (key: string) => void }) {
  return (
    <div className="thm-tv-kbd">
      {KEYS.map((row, r) => (
        <div key={r} className="thm-tv-kbd__row">
          {row.map((k) => <span key={k} className="thm-tv-kbd__key" {...ok(() => onKey(k), k)}>{k}</span>)}
        </div>
      ))}
      <div className="thm-tv-kbd__row">
        <span className="thm-tv-kbd__key" data-wide {...ok(() => onKey('delete'), 'حذف')}><Icon name="arrow-left" size={16} /></span>
        <span className="thm-tv-kbd__key" data-wide {...ok(() => onKey(' '), 'مسافة')}>مسافة</span>
        <span className="thm-tv-kbd__key" data-wide data-lang {...ok(() => onKey('lang'), 'English')}>EN</span>
      </div>
    </div>
  )
}

/** TV toast: not a pill on TV, a #1a1a1a card with 16 corners, an alert glyph at the start. */
export function TvToast({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <div className="thm-tv-toast" data-show={show || undefined} role="status">
      <Icon name="alert-circle" size={24} />
      <span>{children}</span>
    </div>
  )
}

// A QR code's look, from a seed: finder squares in three corners, modules
// elsewhere. A picture of a code (it doesn't scan), as the file draws it.
function qrCells(seed: string, n = 25) {
  let h = 0
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const rnd = () => ((h = (h * 1103515245 + 12345) >>> 0) >>> 16) & 1
  const cells: [number, number][] = []
  const finder = (x: number, y: number) => x < 7 && y < 7
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const f = finder(x, y) || finder(n - 1 - x, y) || finder(x, n - 1 - y)
      if (f) {
        const lx = x < 7 ? x : n - 1 - x
        const ly = y < 7 ? y : n - 1 - y
        if (lx === 0 || ly === 0 || lx === 6 || ly === 6 || (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4)) cells.push([x, y])
      } else if (Math.abs(x - n / 2) > 3 || Math.abs(y - n / 2) > 3) {
        if (rnd()) cells.push([x, y])
      }
    }
  return { cells, n }
}

/** TV QR panel (sign in, help): the code on a 12% panel, 16 corners, the mark at its centre. */
export function TvQr({ value, size = 193 }: { value: string; size?: 193 | 145 }) {
  const { cells, n } = qrCells(value)
  return (
    <span className="thm-tv-qr" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${n} ${n}`} aria-hidden>
        {cells.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill="#fff" />)}
      </svg>
      <span className="thm-tv-qr__mark thm-logo">ش.ث</span>
    </span>
  )
}

/**
 * TV player info bar: 30 in from the screen's edges at the foot. The title and
 * a small next button, the rail (left to right, always), then live or the
 * time at the start and the setting pills at the end. Pills and the title
 * button invert when focused; the thumb takes Left and Right to seek.
 */
export function TvInfoBar({ title, at, mode = 'vod', time, pills, onTitle, onSeek, onBackToLive }: { title: ReactNode; at: number; mode?: 'live' | 'behind' | 'vod'; time?: ReactNode; pills: { icon: IconName; label: ReactNode; onPress?: () => void }[]; onTitle?: () => void; onSeek?: (at: number) => void; onBackToLive?: () => void }) {
  return (
    <div className="thm-tv-info">
      <div className="thm-tv-info__head">
        <span className="thm-tv-info__title">{title}</span>
        <span className="thm-tv-info__more" {...ok(onTitle, 'تفاصيل')}><Icon name="arrow-right" size={16} /></span>
      </div>
      <div
        className="thm-tv-info__seek"
        data-tv=""
        tabIndex={0}
        role="slider"
        aria-valuenow={Math.round(at * 100)}
        onKeyDown={(e) => {
          if (!onSeek) return
          if (e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); onSeek(Math.min(1, at + 0.02)) }
          if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); onSeek(Math.max(0, at - 0.02)) }
        }}
      >
        <PlayerRail at={at} onSeek={onSeek} />
      </div>
      <div className="thm-tv-info__row">
        <div className="thm-tv-info__start" dir="ltr">
          {mode === 'live' && <span className="thm-tv-info__live"><i />مباشر</span>}
          {mode === 'behind' && <span className="thm-tv-info__back" {...ok(onBackToLive)}><Icon name="back" size={16} />للمباشر</span>}
          {time && <span className="thm-tv-info__time">{time}</span>}
        </div>
        <div className="thm-tv-info__pills">
          {pills.map((p, i) => (
            <span key={i} className="thm-tv-btn" data-size="sm" {...ok(p.onPress)}>
              <Icon name={p.icon} size={16} />
              {p.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

/** TV option sheet: the floating panel (≈300 wide, 24 corners) a player setting opens, a centred header over its options. */
export function TvSheet({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div className="thm-tv-sheet" role="dialog" aria-label={typeof title === 'string' ? title : undefined}>
      <span className="thm-tv-sheet__title">{title}</span>
      <div className="thm-tv-sheet__list">{children}</div>
    </div>
  )
}
