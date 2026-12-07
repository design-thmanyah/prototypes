import type { KeyboardEvent } from 'react'

// The remote. On TV nothing is hovered or clicked: focus moves with the
// arrows, OK (Enter) presses, Back (Escape or Backspace) goes back. Every
// focusable TV part carries data-tv; tvKeys() moves focus to the nearest one
// in the arrow's direction, the way a TV app's focus engine does, and keeps
// it in view (a rail scrolls sideways, the page scrolls down under the
// hero). The arrows are physical: Left is left in Arabic too.

type Dir = 'left' | 'right' | 'up' | 'down'
const DIRS: Record<string, Dir> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }

function nearest(from: Element, all: HTMLElement[], dir: Dir) {
  const a = from.getBoundingClientRect()
  const ax = a.left + a.width / 2
  const ay = a.top + a.height / 2
  let best: HTMLElement | null = null
  let score = Infinity
  for (const el of all) {
    if (el === from) continue
    const b = el.getBoundingClientRect()
    if (!b.width || !b.height) continue
    const bx = b.left + b.width / 2
    const by = b.top + b.height / 2
    const dx = bx - ax
    const dy = by - ay
    // Ahead in the arrow's direction, measured edge to edge so a wide hero
    // button and a narrow card still line up
    const ahead =
      dir === 'left' ? b.right <= a.left + 1 : dir === 'right' ? b.left >= a.right - 1 : dir === 'up' ? b.bottom <= a.top + 1 : b.top >= a.bottom - 1
    if (!ahead) continue
    const main = dir === 'left' || dir === 'right' ? Math.abs(dx) : Math.abs(dy)
    const cross = dir === 'left' || dir === 'right' ? Math.abs(dy) : Math.abs(dx)
    const s = main + cross * 2.5
    if (s < score) {
      score = s
      best = el
    }
  }
  return best
}

/**
 * A keydown handler for a TV screen's root. Spread it, with tabIndex -1, on
 * the element that holds the screen:
 *
 *   <div className="thm-tv" onKeyDown={tvKeys({ onBack })} tabIndex={-1}>
 *
 * Arrows move focus between [data-tv] parts; Escape and Backspace call
 * `onBack` (except inside a text field).
 */
export function tvKeys({ onBack }: { onBack?: () => void } = {}) {
  return (e: KeyboardEvent<HTMLElement>) => {
    const dir = DIRS[e.key]
    if (dir) {
      const root = e.currentTarget
      const all = Array.from(root.querySelectorAll<HTMLElement>('[data-tv]:not([aria-disabled="true"])'))
      const from = document.activeElement && root.contains(document.activeElement) ? document.activeElement : null
      let next = from ? nearest(from, all, dir) : all[0]
      // Entering a group (the sidebar) lands on its current item, not the
      // nearest one, as TV apps do
      const group = next?.closest('[data-tv-group]')
      if (next && group && from && !group.contains(from)) {
        next = group.querySelector<HTMLElement>('[data-tv][data-current]') ?? next
      }
      if (next) {
        e.preventDefault()
        next.focus({ preventScroll: true })
        next.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
      }
      return
    }
    if (e.key === 'Escape' || (e.key === 'Backspace' && !(e.target instanceof HTMLInputElement))) {
      if (onBack) {
        e.preventDefault()
        onBack()
      }
    }
  }
}
