import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type MouseEvent as ReactMouseEvent } from 'react'

// The motion behind iOS 26's interactive glass: a spring for everything that
// moves (the glass never slides on a curve, it springs), and a sliding
// selection you can press, drag and let go, used by the switch, the
// segmented control and the tab bars.

const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * A spring toward `to`. Low `damping` overshoots and wobbles (the glass's
 * jelly); `jump` sets the value without animating (the first layout).
 * Under reduced motion it jumps every time.
 */
export function useGlassSpring(to: number, stiffness = 300, damping = 26, jump = false) {
  const [v, setV] = useState(to)
  const s = useRef({ x: to, vel: 0 })
  useEffect(() => {
    if (jump || reducedMotion()) {
      s.current = { x: to, vel: 0 }
      setV(to)
      return
    }
    let raf = 0
    let last = performance.now()
    const tick = (t: number) => {
      const dt = Math.min(0.032, (t - last) / 1000)
      last = t
      const st = s.current
      st.vel += (-stiffness * (st.x - to) - damping * st.vel) * dt
      st.x += st.vel * dt
      if (Math.abs(st.x - to) > 0.001 || Math.abs(st.vel) > 0.001) {
        setV(st.x)
        raf = requestAnimationFrame(tick)
      } else {
        s.current = { x: to, vel: 0 }
        setV(to)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to, stiffness, damping, jump])
  return v
}

/** A box in the container's own points (the docs may scale the stage; this undoes it). */
export interface GlassBox { x: number; y: number; w: number; h: number }

const same = (a: GlassBox[], b: GlassBox[]) => a.length === b.length && a.every((p, i) => Math.abs(p.x - b[i].x) < 0.5 && Math.abs(p.y - b[i].y) < 0.5 && Math.abs(p.w - b[i].w) < 0.5 && Math.abs(p.h - b[i].h) < 0.5)

export interface GlassSelection {
  /** The options, measured inside the container. */
  boxes: GlassBox[]
  /** The container's size. */
  size: { w: number; h: number } | null
  /** Where the glass is: its centre along the axis, on a spring. */
  pos: number
  /** 0 at rest, 1 held, on a bouncy spring: grow the glass by it. */
  press: number
  /** The option the glass is nearest to now. */
  near: number
  /** Spread on the container. */
  handlers: {
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => void
    onPointerUp: (e: ReactPointerEvent<HTMLElement>) => void
    onPointerCancel: () => void
    onClickCapture: (e: ReactMouseEvent<HTMLElement>) => void
  }
}

/**
 * iOS 26's sliding selection (the tab bar, the segmented control): the glass
 * sits on the selected option and springs to a new one. Press and it swells
 * and jumps under the finger; drag and it follows; let go and the option
 * under it is chosen. A plain tap still reaches the option's own handler.
 */
export function useGlassSelection(
  ref: { current: HTMLElement | null },
  { selector, index, onSelect, axis = 'x', count }: { selector: string; index: number; onSelect?: (i: number) => void; axis?: 'x' | 'y'; count: number },
): GlassSelection {
  const [boxes, setBoxes] = useState<GlassBox[]>([])
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const r = el.getBoundingClientRect()
      const k = r.width / el.offsetWidth || 1
      const next = [...el.querySelectorAll<HTMLElement>(selector)].map((n) => {
        const b = n.getBoundingClientRect()
        return { x: (b.left - r.left) / k, y: (b.top - r.top) / k, w: b.width / k, h: b.height / k }
      })
      setBoxes((prev) => (same(prev, next) ? prev : next))
      setSize((prev) => (prev && prev.w === el.offsetWidth && prev.h === el.offsetHeight ? prev : { w: el.offsetWidth, h: el.offsetHeight }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    el.querySelectorAll(selector).forEach((n) => ro.observe(n))
    return () => ro.disconnect()
  }, [ref, selector, count])

  const at = axis === 'x' ? 'x' : 'y'
  const len = axis === 'x' ? 'w' : 'h'
  const centre = (i: number) => (boxes[i] ? boxes[i][at] + boxes[i][len] / 2 : 0)
  const nearest = (p: number) => {
    let best = 0
    boxes.forEach((_, i) => {
      if (Math.abs(centre(i) - p) < Math.abs(centre(best) - p)) best = i
    })
    return best
  }

  const [drag, setDrag] = useState<number | null>(null)
  const [held, setHeld] = useState(false)
  const settled = useRef(false)
  const ready = boxes.length > 0
  const pos = useGlassSpring(drag ?? centre(Math.max(0, Math.min(boxes.length - 1, index))), 420, 30, ready && !settled.current)
  useEffect(() => {
    if (ready) settled.current = true
  }, [ready])
  const press = useGlassSpring(held ? 1 : 0, 340, 15)

  const st = useRef<{ x0: number; y0: number; moved: boolean } | null>(null)
  const suppress = useRef(false)
  const local = (e: ReactPointerEvent<HTMLElement>) => {
    const el = ref.current
    if (!el) return 0
    const r = el.getBoundingClientRect()
    const k = r.width / el.offsetWidth || 1
    return axis === 'x' ? (e.clientX - r.left) / k : (e.clientY - r.top) / k
  }
  const lo = Math.min(centre(0), centre(boxes.length - 1))
  const hi = Math.max(centre(0), centre(boxes.length - 1))
  const clamp = (p: number) => Math.max(lo, Math.min(hi, p))

  const handlers: GlassSelection['handlers'] = {
    onPointerDown: (e) => {
      if (!onSelect || e.button > 0 || !ready) return
      st.current = { x0: e.clientX, y0: e.clientY, moved: false }
      setHeld(true)
      setDrag(centre(nearest(local(e))))
    },
    onPointerMove: (e) => {
      const s = st.current
      if (!s) return
      if (!s.moved) {
        if (Math.hypot(e.clientX - s.x0, e.clientY - s.y0) < 6) return
        s.moved = true
        e.currentTarget.setPointerCapture?.(e.pointerId)
      }
      setDrag(clamp(local(e)))
    },
    onPointerUp: (e) => {
      const s = st.current
      st.current = null
      setHeld(false)
      setDrag(null)
      if (s?.moved && onSelect) {
        const i = nearest(local(e))
        suppress.current = true
        setTimeout(() => (suppress.current = false), 0)
        if (i !== index) onSelect(i)
      }
    },
    onPointerCancel: () => {
      st.current = null
      setHeld(false)
      setDrag(null)
    },
    onClickCapture: (e) => {
      if (!suppress.current) return
      suppress.current = false
      e.stopPropagation()
      e.preventDefault()
    },
  }
  return { boxes, size, pos, press, near: ready ? nearest(pos) : index, handlers }
}

/** Round a size so a lens that grows on a spring reuses a handful of maps. */
export const lensStep = (v: number, step = 2) => Math.max(step, Math.round(v / step) * step)
