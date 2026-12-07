import { useCallback, useEffect, useRef } from 'react'

// Prototypes: helpers for interactive stages (Stage `interactive`), where a
// real click or tap changes the scene instead of a script. See
// references/prototype.md.

/**
 * Run timed steps from a click handler: a pill shows a spinner, then a check,
 * then the sheet closes. Each step runs `at` ms after the call. A new call
 * cancels the steps still pending, and unmounting cancels them all, so a
 * double tap or leaving the screen never lands a stale step.
 *
 *   const steps = useSteps()
 *   onClick={() => steps([[0, () => set('busy')], [900, () => set('done')], [1800, close]])}
 */
export function useSteps() {
  const timers = useRef<number[]>([])
  const cancel = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
  }, [])
  useEffect(() => cancel, [cancel])
  return useCallback(
    (steps: [at: number, run: () => void][]) => {
      cancel()
      timers.current = steps.map(([at, run]) => window.setTimeout(run, at))
    },
    [cancel],
  )
}

/**
 * Props that make any element a real control in a prototype: click and the
 * Enter or Space keys run `onTap`, it takes focus, and the stage gives it the
 * hand cursor (data-tap). Keep `data-target` beside it if a film also aims at it.
 *
 *   <span className="thm-btn" {...tap(() => setSheet(true))}>اشترك الآن</span>
 */
export function tap(onTap: () => void, label?: string) {
  return {
    'data-tap': '',
    role: 'button',
    tabIndex: 0,
    'aria-label': label,
    onClick: onTap,
    onKeyDown: (e: { key: string; preventDefault: () => void }) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        onTap()
      }
    },
  } as const
}
