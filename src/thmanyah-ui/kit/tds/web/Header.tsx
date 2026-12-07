import { useEffect, useRef, type FocusEvent, type HTMLAttributes, type ReactNode } from 'react'
import { Icon } from '../../parts/Icon'
import { SearchField } from '../Controls'
import { press } from '../press'
import './Header.css'

/**
 * TDS Web avatar: the signed-in mark in the site header. A violet 25% disc
 * with the initial in the solid; md 44 (13/18 bold), sm 32 (10/12).
 */
export function SiteAvatar({ initial, size = 'md', open, onPress }: { initial: ReactNode; size?: 'md' | 'sm'; /** Its menu is open: a white ring. */ open?: boolean; onPress?: () => void }) {
  return (
    <span className="thm-web-avatar" data-size={size} data-open={open || undefined} data-menu-anchor="" data-target="avatar" data-cursor="hand" {...press(onPress, 'الحساب')}>
      {initial}
    </span>
  )
}

export interface SiteHeaderProps extends HTMLAttributes<HTMLDivElement> {
  /** The nav links after the wordmark: «الرئيسية», «رياضة», «برامج». */
  links?: ReactNode[]
  /** The current page's link: medium and white. */
  active?: number
  /** The page has scrolled under the header: black with the hairline. Over the hero it is transparent. */
  scrolled?: boolean
  /** Signed in: the avatar's initial. Leave it out for a guest, who gets «الدخول». */
  user?: { initial: ReactNode }
  login?: ReactNode
  /** center: the checkout and sign-in header, 80 tall with only the wordmark in the middle. */
  variant?: 'default' | 'center'
  /** The search is open: the 383 field in place of the glyph. */
  searchOpen?: boolean
  searchValue?: string
  /** The avatar's menu is open (draws the ring); `menu` hangs under it. */
  menuOpen?: boolean
  /** A dropdown hung under the avatar, at the end edge. */
  menu?: ReactNode
  /** Results hung under the open search field: a `DropdownMenu`. */
  searchResults?: ReactNode
  onLogo?: () => void
  onLink?: (index: number) => void
  onLogin?: () => void
  onAvatar?: () => void
  /** The search glyph pressed. */
  onSearch?: () => void
  onSearchChange?: (value: string) => void
  onSearchSubmit?: () => void
  /** «تراجع», Escape, or leaving an empty field. */
  onSearchCancel?: () => void
}

/**
 * TDS Web Navigation: the site header, 68 tall, 16/48 padding. At the
 * start the wordmark (28 high) and the links (16/24 ss01, 75% regular;
 * the current one and a hovered one medium and white, no underline, no
 * pill). At the end the search glyph, then «الدخول» (the white pill) for a
 * guest or the 44 avatar. Transparent over the hero; once the page
 * scrolls, black with the 12% hairline. Targets `nav-<i>`, `search`,
 * `login`, `avatar`.
 */
export function SiteHeader({
  links = [], active, scrolled, user, login = 'الدخول', variant = 'default', searchOpen, searchValue = '', menuOpen, menu, searchResults,
  onLogo, onLink, onLogin, onAvatar, onSearch, onSearchChange, onSearchSubmit, onSearchCancel, className, ...rest
}: SiteHeaderProps) {
  const search = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (searchOpen) search.current?.querySelector('input')?.focus()
  }, [searchOpen])
  const leave = (e: FocusEvent<HTMLDivElement>) => {
    if (!searchValue && !e.currentTarget.contains(e.relatedTarget as Node | null)) onSearchCancel?.()
  }
  if (variant === 'center') {
    return (
      <div {...rest} className={`thm-web-header${className ? ` ${className}` : ''}`} data-variant="center" data-scrolled="">
        <span className="thm-wordmark thm-web-header__logo" role="img" aria-label="ثمانية" {...press(onLogo, 'ثمانية')} />
      </div>
    )
  }
  return (
    <div {...rest} className={`thm-web-header${className ? ` ${className}` : ''}`} data-scrolled={scrolled || undefined}>
      <div className="thm-web-header__start">
        <span className="thm-wordmark thm-web-header__logo" role="img" aria-label="ثمانية" data-cursor="hand" {...press(onLogo, 'ثمانية')} />
        {links.length > 0 && (
          <nav className="thm-web-header__links">
            {links.map((l, i) => (
              <span key={i} className="thm-web-header__link" data-active={active === i || undefined} data-target={`nav-${i}`} data-cursor="hand" aria-current={active === i ? 'page' : undefined} {...press(onLink ? () => onLink(i) : undefined)}>
                {l}
              </span>
            ))}
          </nav>
        )}
      </div>
      <div className="thm-web-header__end">
        {searchOpen ? (
          <div className="thm-web-header__search" ref={search} onBlur={leave}>
            <SearchField value={searchValue} onChange={onSearchChange ?? (() => {})} onSubmit={onSearchSubmit} onCancel={onSearchCancel} />
            {searchResults && <span className="thm-web-header__results">{searchResults}</span>}
          </div>
        ) : (
          <span className="thm-web-header__icon" data-target="search" data-cursor="hand" {...press(onSearch, 'ابحث')}>
            <Icon name="search" size={24} />
          </span>
        )}
        {user ? (
          <span className="thm-web-header__account">
            <SiteAvatar initial={user.initial} open={menuOpen} onPress={onAvatar} />
            {menu && <span className="thm-web-header__menu">{menu}</span>}
          </span>
        ) : (
          <span className="thm-btn thm-web-header__login" data-target="login" data-cursor="hand" {...press(onLogin)}>{login}</span>
        )}
      </div>
    </div>
  )
}
