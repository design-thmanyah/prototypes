import { useCallback, useEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react'
import { Icon } from '../../parts/Icon'
import { SectionTitle } from '../SectionTitle'
import { press } from '../press'
import './Rail.css'

/**
 * TDS Web Carousel Arrow: the paging control at a rail's edge, as tall as
 * the cards' art and reaching over the page gutter. At rest only the 32
 * white glyph shows; hovered, a 90% black fades in from the outer edge and
 * the glyph grows to 36. `dir` is the physical side: in Arabic «left» is
 * more (the rail runs that way), «right» is back. `hover` pins the hover
 * look for a still. Targets `rail-more`, `rail-back`.
 */
export function CarouselArrow({ dir, hover, onPress, className, ...rest }: HTMLAttributes<HTMLSpanElement> & { dir: 'left' | 'right'; hover?: boolean; onPress?: () => void }) {
  return (
    <span
      {...rest}
      className={`thm-web-arrow${className ? ` ${className}` : ''}`}
      data-dir={dir}
      data-hover={hover || undefined}
      data-target={dir === 'left' ? 'rail-more' : 'rail-back'}
      data-cursor="hand"
      {...press(onPress, dir === 'left' ? 'التالي' : 'السابق')}
    >
      {/* A physical side, so the glyph is kept out of the RTL mirroring */}
      <span className="thm-web-arrow__glyph" dir="ltr">
        <Icon name={dir === 'left' ? 'chevron-left' : 'chevron-right'} size={32} />
      </span>
    </span>
  )
}

export interface WebRailProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** The section title (lg 18/22 bold, ss01). */
  title?: ReactNode
  link?: ReactNode
  onLink?: () => void
  /** The cards. They run from the start and overflow past the end edge. */
  children: ReactNode
  /** How tall the arrows stand: the cards' art (179 for video, 236 for shows). Defaults to the whole row. */
  arrowHeight?: number
  /** The page gutter the rail bleeds into, so cards run off the stage's edge (48 on desktop). */
  gutter?: number
  /** Hide the arrows (the match rail starts with none). */
  arrows?: boolean
  /** A page moved: 1 toward more, -1 back. */
  onPage?: (direction: 1 | -1) => void
}

/**
 * TDS Web Section: a SectionTitle over a row of cards, 16 between, cards
 * 20 apart. The row scrolls sideways for real; the carousel arrows page it
 * by a screen of cards and hide at either end (back is hidden until the
 * rail has moved). Arabic rails run toward the left, so more is the left
 * arrow.
 */
export function WebRail({ title, link, onLink, children, arrowHeight, gutter = 48, arrows = true, onPage, className, style, ...rest }: WebRailProps) {
  const row = useRef<HTMLDivElement>(null)
  const [ends, setEnds] = useState({ start: true, end: false })
  const measure = useCallback(() => {
    const el = row.current
    if (!el) return
    const x = Math.abs(el.scrollLeft)
    setEnds({ start: x < 2, end: x + el.clientWidth >= el.scrollWidth - 2 })
  }, [])
  useEffect(() => {
    measure()
    const el = row.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [measure])
  const page = (direction: 1 | -1) => {
    const el = row.current
    if (!el) return
    const rtl = getComputedStyle(el).direction === 'rtl'
    const step = (el.clientWidth - gutter * 2) * direction
    el.scrollBy({ left: rtl ? -step : step, behavior: 'smooth' })
    onPage?.(direction)
  }
  return (
    <section {...rest} className={`thm-web-rail${className ? ` ${className}` : ''}`} style={{ '--thm-web-gutter': `${gutter}px`, ...style } as CSSProperties}>
      {title && <SectionTitle size="md" title={title} link={link} onLink={onLink} />}
      <div className="thm-web-rail__frame">
        <div className="thm-web-rail__row" ref={row} onScroll={measure}>
          {children}
        </div>
        {arrows && (
          <div className="thm-web-rail__arrows" style={arrowHeight ? { height: arrowHeight } : undefined}>
            {!ends.start && <CarouselArrow dir="right" className="thm-web-rail__back" onPress={() => page(-1)} />}
            {!ends.end && <CarouselArrow dir="left" className="thm-web-rail__more" onPress={() => page(1)} />}
          </div>
        )}
      </div>
    </section>
  )
}
