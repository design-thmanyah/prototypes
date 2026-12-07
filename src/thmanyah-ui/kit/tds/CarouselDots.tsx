import type { HTMLAttributes } from 'react'
import { press } from './press'
import './CarouselDots.css'

/**
 * TDS Carousel indicator: a dot, a 20px track and a dot, all white at 40%,
 * under a hero or a rail. The white fill (12px) slides inside the middle
 * track: `at` 0 parks it at the track's start, 1 at its end; anything in
 * between is the motion. It is geometry, not reading order, so it never
 * mirrors.
 */
export function CarouselDots({ at = 0, size = 'sm', onPrev, onNext, className, ...rest }: HTMLAttributes<HTMLSpanElement> & { at?: number; size?: 'sm' | 'lg'; /** The dot at the left pressed (back in Arabic reading is the right; the dots never mirror). */ onPrev?: () => void; onNext?: () => void }) {
  return (
    <span {...rest} className={`thm-dots${className ? ` ${className}` : ''}`} data-size={size} dir="ltr" aria-hidden={!onPrev && !onNext}>
      <span className="thm-dots__dot" {...press(onPrev, 'السابق')} />
      <span className="thm-dots__track">
        <span className="thm-dots__fill" style={{ insetInlineStart: `${Math.min(1, Math.max(0, at)) * 8}px` }} />
      </span>
      <span className="thm-dots__dot" {...press(onNext, 'التالي')} />
    </span>
  )
}
