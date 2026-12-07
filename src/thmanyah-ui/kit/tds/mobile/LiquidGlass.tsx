import {
  createElement, forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState,
  type CSSProperties, type HTMLAttributes, type ReactNode,
} from 'react'
import './tokens.css'
import './LiquidGlass.css'
import { useGlassBackdrop } from './GlassBackdrop'

// Liquid Glass: the one material every glass surface in tds/mobile is cut
// from. Two sources:
//
// 1. The library's Materials page (Figma 5vngUY5fk3Vppg8vlkDLQy, 117:38066):
//    shadow, blur, fill, and the Glass Effect (a white rim, refraction, light
//    from the top left). Small controls bend less; tinted controls swap the
//    fill for a tint.
//
// 2. Aave's "Building glass for the web" (aave.com/design), whose technique
//    this follows:
//    - The glass bends the content it sits on, not a blurred copy of the
//      page. One SVG filter, feDisplacementMap, runs on the content itself
//      (`filter`, which every engine supports), so it works in Chromium,
//      Safari and Firefox, and text under the lens stays selectable.
//    - The map is a small image built on the fly. Red is the horizontal
//      shift, green the vertical, 50% grey none. Outside the lens it is
//      neutral, so only the lens moves. Inside, each pixel is pushed toward
//      the centre in proportion to how far out it sits (a dome when
//      `curvature` is set), faded in across a band `depth` wide at the rim
//      by a soft (erf) step: the middle stays clear and the rim magnifies.
//    - Blue carries the light: a glow and a thin edge highlight, strongest
//      along the `specularAngle` diagonal, added on top of the bent pixels.
//    - Red, green and blue are displaced by slightly different amounts for
//      a faint colour fringe (`chroma`).
//    - The shape is a rounded rectangle, so only one quadrant is computed
//      and mirrored. The map is rebuilt only when the shape changes; moving
//      the lens only moves the filter's region. Safari caches filter output
//      by id, so a new map gets a new id.
//
// Two ways in:
// - <GlassLens> is Aave's component: wrap content, place a lens on it (a
//   switch thumb, a slider handle, a selection pill, a magnifier). Every
//   engine. `refractionTarget` bends a stand-in layer instead (a highlighted
//   copy of the options), so what is under the lens can read differently.
// - <Glass> is a surface (a bar, a button, a sheet) laid over content it
//   does not own. Pass `lens` (a copy of what lies under it, lined up) and
//   the same filter bends that copy, in every engine. Without one it is
//   clear glass: a light fill, a little blur and the lit rim. Like Aave, it
//   does not use an SVG backdrop-filter: that runs in Chromium only, and
//   there it lands in the wrong place under a scaled parent (a phone frame,
//   a docs stage), magnifying and smearing the whole pane.
// Under prefers-reduced-transparency every glass goes solid (LiquidGlass.css).

// ---- the displacement map ------------------------------------------------

export interface LensShape {
  /** Lens width and height, in points. */
  width: number
  height: number
  /** Corner radius in points. Clamped to a capsule. */
  radius?: number
  /** Width of the band at the rim that bends, in points. 0 bends the whole lens. */
  depth?: number
  /** Dome height in points: 0 is a straight ramp, more makes the rim steeper and the middle flatter. */
  curvature?: number
  /** 1 bends straight in from every side; below 1 the corners bend along the nearer axis. */
  splay?: number
  /** The diagonal the light comes from, in degrees (45 lights the top left and bottom right). */
  specularAngle?: number
  /** The soft light across the lens, 0 to 1. */
  glow?: number
  glowSpread?: number
  glowExponent?: number
  /** The thin highlight along the rim, 0 to 1. */
  edgeHighlight?: number
  edgeWidth?: number
  edgeExponent?: number
}

// erf, close enough for a soft step
const erf = (x: number) => Math.tanh(1.7724538509 * x)

/** Slope of a circular dome of height h over half-width a, normalised so its mean over [0, a] is 0.5. */
function dome(h: number, a: number) {
  const d = Math.max(0.01, Math.min(h, a - 1))
  const R = (a * a + d * d) / (2 * d)
  const slope = (x: number) => {
    const c = Math.min(x, R * 0.999)
    return c / Math.sqrt(R * R - c * c)
  }
  let sum = 0
  const N = 200
  for (let i = 0; i <= N; i++) sum += (i === 0 || i === N ? 0.5 : 1) * slope((i / N) * a)
  const mean = sum / N
  const k = mean > 0 ? 0.5 / mean : 1
  return (x: number) => slope(x) * k
}

const mapCache = new Map<string, string>()

/**
 * Builds the displacement map for a lens: a PNG data URL, `size` pixels
 * square, stretched over the lens. Red and green bend, blue is the light,
 * 50% grey everywhere outside the rounded rectangle.
 */
export function lensMap(shape: LensShape, size = 256): string {
  const {
    width, height, radius = Math.min(width, height) / 2, depth = 0, curvature = 0, splay = 1,
    specularAngle = 45, glow = 0, glowSpread = 1, glowExponent = 1.5, edgeHighlight = 0, edgeWidth = 3, edgeExponent = 1.5,
  } = shape
  const key = JSON.stringify([Math.round(width), Math.round(height), Math.round(radius), depth, curvature, splay, specularAngle, glow, glowSpread, glowExponent, edgeHighlight, edgeWidth, edgeExponent, size])
  const hit = mapCache.get(key)
  if (hit) return hit
  if (typeof document === 'undefined') return ''
  const N = Math.max(8, Math.round(size / 2) * 2)
  const canvas = document.createElement('canvas')
  canvas.width = N
  canvas.height = N
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  const img = ctx.createImageData(N, N)
  const px = img.data
  const hw = Math.max(1, width / 2)
  const hh = Math.max(1, height / 2)
  const r = Math.max(0, Math.min(radius, hw, hh))
  // The inner rectangle where the bend has faded out
  const iw = Math.max(0, hw - depth)
  const ih = Math.max(0, hh - depth)
  const ir = Math.max(0, Math.min(r, iw, ih))
  const band = depth > 0 ? 1 / (depth * Math.SQRT2) : 0
  const domeX = curvature > 0 ? dome(curvature, hw) : null
  const domeY = curvature > 0 ? dome(curvature, hh) : null
  const a = (specularAngle * Math.PI) / 180
  const cos = Math.cos(a)
  const sin = Math.sin(a)
  const g0 = (1 - glowSpread) * Math.SQRT2
  const g1 = glowSpread > 0.001 ? 1 / (glowSpread * Math.SQRT2) : 0
  const lit = glow > 0 || edgeHighlight > 0
  const splayReach = 0.5 * Math.min(hw, hh)
  const half = N / 2
  const sdBox = (x: number, y: number, bx: number, by: number, br: number) => {
    const qx = x - bx + br
    const qy = y - by + br
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - br
  }
  const write = (i: number, j: number, R: number, G: number, B: number) => {
    const k = (j * N + i) * 4
    px[k] = R
    px[k + 1] = G
    px[k + 2] = B
    px[k + 3] = 255
  }
  const byte = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255)))
  // One quadrant (x, y ≥ 0 from the centre), written to all four
  for (let j = 0; j < half; j++) {
    const y = ((j + 0.5) / N) * 2 * hh
    for (let i = 0; i < half; i++) {
      const x = ((i + 0.5) / N) * 2 * hw
      const right = half + i
      const left = half - 1 - i
      const down = half + j
      const up = half - 1 - j
      const sd = sdBox(x, y, hw, hh, r)
      if (sd >= 0) {
        write(right, down, 128, 128, 128)
        write(left, down, 128, 128, 128)
        write(right, up, 128, 128, 128)
        write(left, up, 128, 128, 128)
        continue
      }
      // How far out, as a ramp or a dome
      let gx = domeX ? domeX(x) : Math.min(1, x / hw)
      let gy = domeY ? domeY(y) : Math.min(1, y / hh)
      if (splay < 1) {
        const ty = Math.max(0, 1 - (hh - y) / splayReach) * (1 - splay)
        const tx = Math.max(0, 1 - (hw - x) / splayReach) * (1 - splay)
        if (tx > 0.001 || ty > 0.001) {
          const before = Math.hypot(gx, gy)
          gx *= 1 - ty
          gy *= 1 - tx
          const after = Math.hypot(gx, gy)
          if (after > 0.001) {
            gx *= before / after
            gy *= before / after
          }
        }
      }
      // Fade in across the rim band
      const e = depth > 0 ? 0.5 * (1 + erf(sdBox(x, y, iw, ih, ir) * band)) : 1
      // Sample toward the centre: on the right half red drops below 50%, on the left it rises
      const dx = 0.5 * gx * e
      const dy = 0.5 * gy * e
      const Rr = byte(0.5 - dx)
      const Rl = byte(0.5 + dx)
      const Gd = byte(0.5 - dy)
      const Gu = byte(0.5 + dy)
      let Bmain = 128
      let Bcross = 128
      if (lit) {
        const lx = Math.min(1, x / hw)
        const ly = Math.min(1, y / hh)
        // Down-right and up-left share one diagonal, down-left and up-right the other
        const main = Math.abs(lx * cos + ly * sin)
        const cross = Math.abs(lx * cos - ly * sin)
        const rim = edgeHighlight > 0 ? Math.max(0, 1 + sd / edgeWidth) : 0
        const light = (d: number) => {
          let v = 0
          if (glow > 0) v += glow * Math.pow(Math.max(0, Math.min(1, (d - g0) * g1)), glowExponent) * e
          if (edgeHighlight > 0) v += edgeHighlight * rim * Math.pow(d, edgeExponent)
          return Math.round(128 + 127 * Math.min(1, v))
        }
        Bmain = light(main)
        Bcross = light(cross)
      }
      write(right, down, Rr, Gd, Bmain)
      write(left, up, Rl, Gu, Bmain)
      write(left, down, Rl, Gd, Bcross)
      write(right, up, Rr, Gu, Bcross)
    }
  }
  ctx.putImageData(img, 0, 0)
  const url = canvas.toDataURL('image/png')
  if (mapCache.size > 64) mapCache.delete(mapCache.keys().next().value as string)
  mapCache.set(key, url)
  return url
}

// ---- the filter --------------------------------------------------------------

const NS = 'http://www.w3.org/2000/svg'
let defs: SVGDefsElement | null = null
let serial = 0

function root() {
  if (defs && defs.isConnected) return defs
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('width', '0')
  svg.setAttribute('height', '0')
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none'
  defs = document.createElementNS(NS, 'defs')
  svg.appendChild(defs)
  document.body.appendChild(svg)
  return defs
}

export interface LensFilterInput {
  /** The filtered element's size, in points. */
  width: number
  height: number
  /** The lens, in the element's points. */
  lens: { x: number; y: number; width: number; height: number }
  map: string
  /** Strongest shift, in points (feDisplacementMap's scale). */
  scale: number
  /** Colour fringe, 0 to 1. */
  chroma?: number
  /** Soften the content before it bends, in points. */
  blur?: number
  /** How strongly the map's light (blue) is added. */
  specular?: number
}

/**
 * One lens filter in the page's shared <defs>. `update` moves the lens by
 * its attributes alone; a new map, or a change of structure, rebuilds the
 * filter under a fresh id. Returns the `url(#id)` to put on `filter`.
 */
function createLensFilter() {
  const el = document.createElementNS(NS, 'filter')
  el.setAttribute('filterUnits', 'userSpaceOnUse')
  el.setAttribute('primitiveUnits', 'userSpaceOnUse')
  el.setAttribute('color-interpolation-filters', 'sRGB')
  el.setAttribute('x', '0')
  el.setAttribute('y', '0')
  root().appendChild(el)
  let shape = ''
  let id = ''
  const update = (o: LensFilterInput) => {
    const chroma = o.chroma ?? 0
    const blur = o.blur ?? 0
    const spec = o.specular ?? 1
    el.setAttribute('width', String(o.width))
    el.setAttribute('height', String(o.height))
    const next = `${o.map.length}:${o.map.slice(-48)}|${chroma}|${blur}|${spec}|${o.scale}`
    if (next !== shape) {
      shape = next
      const src = blur > 0 ? 'soft' : 'SourceGraphic'
      const disp = (scale: number, result: string) =>
        `<feDisplacementMap data-lens in="${src}" in2="map" scale="${scale.toFixed(2)}" xChannelSelector="R" yChannelSelector="G" result="${result}"/>`
      const only = (row: number) => {
        const m = ['0 0 0 0 0', '0 0 0 0 0', '0 0 0 0 0', '0 0 0 1 0']
        m[row] = ['1 0 0 0 0', '0 1 0 0 0', '0 0 1 0 0'][row]
        return m.join('  ')
      }
      el.innerHTML =
        `<feFlood flood-color="rgb(128,128,128)" result="bg"/>` +
        `<feImage data-lens href="${o.map}" preserveAspectRatio="none" result="raw"/>` +
        `<feComposite in="raw" in2="bg" operator="over" result="map"/>` +
        (blur > 0 ? `<feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" result="soft"/>` : '') +
        (chroma > 0
          ? disp(o.scale * (1 + 0.2 * chroma), 'dr') + `<feColorMatrix in="dr" type="matrix" values="${only(0)}" result="r"/>` +
            disp(o.scale * (1 + 0.1 * chroma), 'dg') + `<feColorMatrix in="dg" type="matrix" values="${only(1)}" result="g"/>` +
            disp(o.scale, 'db') + `<feColorMatrix in="db" type="matrix" values="${only(2)}" result="b"/>` +
            `<feComposite in="r" in2="g" operator="arithmetic" k2="1" k3="1" result="rg"/>` +
            `<feComposite in="rg" in2="b" operator="arithmetic" k2="1" k3="1" result="lens"/>`
          : disp(o.scale, 'lens')) +
        (spec > 0
          ? `<feColorMatrix in="map" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 1 0 ${(-128 / 255).toFixed(4)}" result="light"/>` +
            `<feComposite in="light" in2="lens" operator="arithmetic" k2="${spec}" k3="1" result="lens"/>`
          : '') +
        `<feFlood data-lens flood-color="black" result="hole"/>` +
        `<feComposite in="SourceGraphic" in2="hole" operator="out" result="rest"/>` +
        `<feComposite in="lens" in2="rest" operator="over"/>`
      // A fresh id for every new map or structure: Safari caches filter output by id
      id = `thm-lens-${++serial}`
      el.setAttribute('id', id)
    }
    const { x, y, width, height } = o.lens
    for (const node of el.querySelectorAll('[data-lens]')) {
      node.setAttribute('x', x.toFixed(2))
      node.setAttribute('y', y.toFixed(2))
      node.setAttribute('width', width.toFixed(2))
      node.setAttribute('height', height.toFixed(2))
    }
    return `url(#${id})`
  }
  return { update, dispose: () => el.remove() }
}

/**
 * Whether this browser runs SVG filters as a backdrop-filter (Chromium only,
 * Aave's support table). The glass no longer relies on it: under a scaled
 * parent Chromium misplaces the filter. Kept for callers who test for it.
 */
export function backdropRefraction(): boolean {
  if (typeof window === 'undefined' || typeof CSS === 'undefined') return false
  if (window.matchMedia?.('(prefers-reduced-transparency: reduce)').matches) return false
  const ua = navigator.userAgent
  const chromium = /Chrom(e|ium)\//.test(ua) && !/CriOS|FxiOS/.test(ua)
  return chromium && CSS.supports('backdrop-filter', 'url(#a) blur(1px)')
}

const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-transparency: reduce)').matches

/** The element's layout size (not its scaled screen size: the phone frame scales whole screens), kept current. */
function useSize(ref: { current: HTMLElement | null }) {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const read = () => {
      const w = el.offsetWidth
      const h = el.offsetHeight
      setSize((s) => (s && s.w === w && s.h === h ? s : w && h ? { w, h } : null))
    }
    read()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return size
}

/** Keeps a lens filter for as long as the caller is mounted. */
function useLensFilter() {
  const f = useRef<ReturnType<typeof createLensFilter> | null>(null)
  useEffect(() => () => {
    f.current?.dispose()
    f.current = null
  }, [])
  return (o: LensFilterInput) => {
    if (typeof document === 'undefined') return null
    if (!f.current) f.current = createLensFilter()
    return f.current.update(o)
  }
}

/**
 * Watches an element's size and keeps a whole-element lens filter matched
 * to it: what `Glass` uses. Returns `url(#id)`, or null while there is none.
 */
export function useGlassFilter(ref: { current: HTMLElement | null }, opts: GlassOptions & { radius?: number | 'pill'; enabled: boolean }) {
  const size = useSize(ref)
  const filter = useLensFilter()
  const [url, setUrl] = useState<string | null>(null)
  const { radius, enabled, material = 'regular' } = opts
  const p = useMemo(() => {
    if (!size) return null
    const m = Math.min(size.w, size.h)
    const d = MATERIAL[material]
    return {
      r: radius === 'pill' || radius === undefined ? m / 2 : radius,
      depth: opts.depth ?? opts.bevel ?? Math.max(4, d.depth * m),
      curvature: opts.curvature ?? d.curvature * m,
      scale: opts.scale ?? d.scale * m,
    }
  }, [size, radius, material, opts.depth, opts.bevel, opts.curvature, opts.scale])
  const { chroma = 0.2, glow = 0.1, edgeHighlight = 0.3, specularAngle = 45, splay = 1 } = opts
  useLayoutEffect(() => {
    if (!enabled || !size || !p) {
      setUrl(null)
      return
    }
    const map = lensMap({ width: size.w, height: size.h, radius: p.r, depth: p.depth, curvature: p.curvature, splay, specularAngle, glow, edgeHighlight }, mapSizeFor(size.w, size.h))
    setUrl(filter({ width: size.w, height: size.h, lens: { x: 0, y: 0, width: size.w, height: size.h }, map, scale: p.scale, chroma }))
    // filter is stable per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, size, p, chroma, glow, edgeHighlight, specularAngle, splay])
  return url
}

const mapSizeFor = (w: number, h: number) => Math.min(512, Math.max(64, Math.ceil(Math.max(w, h) / 32) * 32))

// ---- GlassLens: Aave's glass on content --------------------------------------

export interface GlassLensProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, Omit<LensShape, 'width' | 'height'> {
  /** What the lens sits on: it bends these very pixels. */
  children?: ReactNode
  /** Lens size, in points. */
  width: number
  height: number
  /** Lens centre as a fraction of the container (0.5, 0.5 is the middle). Physical, not mirrored. */
  x?: number
  y?: number
  /** Strongest shift in points. A third of the lens's short side by default. */
  scale?: number
  /** Colour fringe, 0 to 1. */
  chroma?: number
  /** Soften the content before it bends, in points. */
  blur?: number
  /** The lens's fill: a colour at `tintOpacity` (white at 12%). */
  tint?: string
  tintOpacity?: number
  /** A hair of backdrop blur under the fill, which smooths the bent pixels (Aave's 0.5). */
  tintBlur?: number
  /** The lens's shadow, a CSS box-shadow. */
  shadow?: string
  /** Bend this layer under the lens instead of `children` (a highlighted copy, a fill). It shows only inside the lens. */
  refractionTarget?: ReactNode
  /** Draw the lens's outline, for tuning. */
  showOutline?: boolean
}

/**
 * Aave's glass: a lens laid on content, bending the content's own pixels.
 * The content renders normally everywhere else and stays live (selectable,
 * clickable). Works in every engine. Move it with `x` and `y`: only the
 * filter's region moves; the map is rebuilt when the lens changes shape.
 *
 * ```tsx
 * // A switch thumb: the lens bends a copy of the track's fill
 * <GlassLens width={36} height={24} radius={12} x={on ? 0.72 : 0.28} refractionTarget={<Fill />}>
 *   <Track />
 * </GlassLens>
 * ```
 */
export const GlassLens = forwardRef<HTMLDivElement, GlassLensProps>(function GlassLens(
  {
    children, width, height, radius, x = 0.5, y = 0.5, scale, chroma = 0.2, blur = 0,
    depth = 10, curvature, splay = 1, specularAngle = 45, glow = 0.1, glowSpread, glowExponent, edgeHighlight = 0.25, edgeWidth, edgeExponent,
    tint = 'white', tintOpacity = 0.12, tintBlur = 0.5, shadow = '0 6px 20px rgba(0,0,0,.18), 0 1px 3px rgba(0,0,0,.12)',
    refractionTarget, showOutline, className, style, ...rest
  },
  forwarded,
) {
  const ref = useRef<HTMLDivElement>(null)
  useImperativeHandle(forwarded, () => ref.current as HTMLDivElement)
  const size = useSize(ref)
  const filter = useLensFilter()
  const [url, setUrl] = useState<string | null>(null)
  const [off, setOff] = useState(false)
  useEffect(() => setOff(reduced()), [])
  const r = Math.min(radius ?? Math.min(width, height) / 2, width / 2, height / 2)
  const map = useMemo(
    () => lensMap({ width, height, radius: r, depth, curvature: curvature ?? Math.min(width, height) / 3, splay, specularAngle, glow, glowSpread, glowExponent, edgeHighlight, edgeWidth, edgeExponent }, mapSizeFor(width, height)),
    [width, height, r, depth, curvature, splay, specularAngle, glow, glowSpread, glowExponent, edgeHighlight, edgeWidth, edgeExponent],
  )
  const left = size ? x * size.w - width / 2 : 0
  const top = size ? y * size.h - height / 2 : 0
  useLayoutEffect(() => {
    if (!size || off) {
      setUrl(null)
      return
    }
    setUrl(filter({ width: size.w, height: size.h, lens: { x: left, y: top, width, height }, map, scale: scale ?? Math.min(width, height) / 3, chroma, blur }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size, off, left, top, width, height, map, scale, chroma, blur])
  const clip = size ? `inset(${top}px ${size.w - left - width}px ${size.h - top - height}px ${left}px round ${r}px)` : 'inset(50%)'
  return (
    <div {...rest} ref={ref} className={`thm-lens${className ? ` ${className}` : ''}`} style={style}>
      <div className="thm-lens__content" style={url && !refractionTarget ? { filter: url } : undefined}>{children}</div>
      {refractionTarget && (
        <div className="thm-lens__target" aria-hidden style={{ clipPath: clip, filter: url ?? undefined }}>{refractionTarget}</div>
      )}
      <div
        className="thm-lens__glass"
        aria-hidden
        data-outline={showOutline || undefined}
        style={{
          transform: `translate(${left}px, ${top}px)`,
          width,
          height,
          borderRadius: r,
          background: `color-mix(in srgb, ${tint} ${tintOpacity * 100}%, transparent)`,
          backdropFilter: tintBlur > 0 ? `blur(${tintBlur}px)` : undefined,
          WebkitBackdropFilter: tintBlur > 0 ? `blur(${tintBlur}px)` : undefined,
          boxShadow: shadow,
          visibility: size ? undefined : 'hidden',
        }}
      />
    </div>
  )
})

// ---- Interactive glass: the press ------------------------------------------

/**
 * Apple's interactive Liquid Glass on any element: while a finger is down
 * it sets `data-glass-pressed` (the CSS swells it on a spring) and keeps
 * `--glass-x` / `--glass-y` at the touch point, where the light gathers.
 * The pointer is followed without re-rendering. `Glass` calls it for you.
 */
export function useGlassPress(ref: { current: HTMLElement | null }, enabled = true) {
  useEffect(() => {
    const el = ref.current
    if (!el || !enabled) return
    el.dataset.glassInteractive = ''
    const at = (e: PointerEvent) => {
      const b = el.getBoundingClientRect()
      if (!b.width || !b.height) return
      el.style.setProperty('--glass-x', `${(((e.clientX - b.left) / b.width) * 100).toFixed(1)}%`)
      el.style.setProperty('--glass-y', `${(((e.clientY - b.top) / b.height) * 100).toFixed(1)}%`)
    }
    const down = (e: PointerEvent) => {
      if (e.button > 0) return
      at(e)
      // A button grows by about a fifth; a wide field or bar by a few points
      const long = Math.max(el.offsetWidth, el.offsetHeight) || 44
      el.style.setProperty('--glass-press', String(Math.min(1.14, 1 + 8 / long).toFixed(3)))
      el.dataset.glassPressed = ''
    }
    const move = (e: PointerEvent) => {
      if ('glassPressed' in el.dataset) at(e)
    }
    const up = () => {
      delete el.dataset.glassPressed
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    el.addEventListener('pointerleave', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      el.removeEventListener('pointerleave', up)
      delete el.dataset.glassInteractive
      delete el.dataset.glassPressed
    }
  }, [ref, enabled])
}

// ---- Glass: the material as a surface ----------------------------------------

export type GlassMaterial = 'regular' | 'large' | 'control' | 'bar'

/** The tints of `Liquid Glass - Regular - Small` (117:38147). */
export type GlassTint =
  | 'tertiary' | 'secondary' | 'brand' | 'danger' | 'disabled'
  | 'yellow' | 'red' | 'green' | 'black' | 'white-12' | 'gold'

/**
 * Apple's two glass variants (HIG Materials). `regular`, the default, works
 * over anything and adapts: small glass flips light over light content (dark
 * glyphs), large glass only grows more opaque. `clear` is for controls over
 * rich media only (the player): it never flips, and over bright media it dims
 * itself (Apple's 35%) so bold white glyphs stay legible. Don't mix the two
 * in one view.
 */
export type GlassVariant = 'regular' | 'clear'

export interface GlassOptions {
  /** Regular, Large (sheets: darker), control (the 48 buttons), bar (the tab bar). */
  material?: GlassMaterial
  /** `regular` (default, adaptive) or `clear` (over media only, with dimming). */
  variant?: GlassVariant
  tint?: GlassTint
  /** Bend what lies behind: the `lens` copy, or else the art the glass finds under itself (an ancestor's background, `data-glass-art`). On by default. */
  refract?: boolean
  /** Width of the bending band at the rim, in points. Defaults by material and size. */
  depth?: number
  /** Older name for `depth`. */
  bevel?: number
  /** Dome height in points: steeper rim, flatter middle. Defaults by material and size. */
  curvature?: number
  /** Strongest shift in points. Defaults by material and size. */
  scale?: number
  /** Colour fringe, 0 to 1. 0.2 by default. */
  chroma?: number
  splay?: number
  /** Light: the glow, the rim highlight and the diagonal it comes from. */
  glow?: number
  edgeHighlight?: number
  specularAngle?: number
}

export interface GlassProps extends GlassOptions, HTMLAttributes<HTMLElement> {
  as?: 'div' | 'span' | 'nav' | 'section' | 'header' | 'footer' | 'button'
  /** Corner radius in points; 'pill' for a full capsule (the default). */
  radius?: number | 'pill'
  /** A copy of the content under the glass, positioned to line up with it; it is bent inside the glass (every engine). Without it the glass finds the art behind it itself. */
  lens?: ReactNode
  /** Apple's interactive glass: it swells on a spring under the finger and lights where it is touched. On whenever the glass has `onClick`. */
  interactive?: boolean
  children?: ReactNode
}

/** Tints that are (nearly) opaque: they carry their own ink, never dimmed or flipped. */
const SOLID = new Set<GlassTint>(['secondary', 'brand', 'green', 'gold', 'yellow', 'red'])

/**
 * The black overlay that keeps white glyphs at 4.5:1 over art whose bright
 * end has relative luminance `hi`: the background under the glyph must not
 * pass 0.183 (1.05 / 4.5 - 0.05); 0.15 leaves room for the sheen and the rim.
 * `floor` is a minimum (clear glass over bright media dims 35%).
 */
export function dimFor(hi: number, floor = 0): string {
  const need = hi <= 0.15 ? 0 : 1 - 0.15 / hi
  return Math.min(0.85, Math.max(floor, need)).toFixed(2)
}

/** Bend defaults, as fractions of the glass's short side. */
const MATERIAL: Record<GlassMaterial, { depth: number; curvature: number; scale: number }> = {
  regular: { depth: 0.12, curvature: 0.3, scale: 0.22 },
  large: { depth: 0.1, curvature: 0.25, scale: 0.16 },
  control: { depth: 0.2, curvature: 0.33, scale: 0.34 },
  bar: { depth: 0.18, curvature: 0.33, scale: 0.3 },
}

/**
 * Liquid Glass as a surface: a capsule (or `radius`) of the material, a rim
 * lit from the top left, its shadow, and a solid fallback. Give it `lens`, a
 * lined-up copy of what lies under it, and Aave's refraction bends that copy
 * across the rim. Children sit on top, unbent. To bend content you own (a
 * thumb, a handle, a selection), use `GlassLens`.
 *
 * ```tsx
 * <Glass material="bar" className="my-tabbar">…</Glass>
 * <Glass material="control" tint="secondary" as="button">…</Glass>
 * <Glass lens={<img src={art} style={{ … same box as the art … }} />}>…</Glass>
 * ```
 */
export const Glass = forwardRef<HTMLElement, GlassProps>(function Glass(
  { as = 'div', material = 'regular', variant = 'regular', tint, refract = true, depth, bevel, curvature, scale, chroma, splay, glow, edgeHighlight, specularAngle, radius = 'pill', lens, interactive, className, style, children, ...rest },
  forwarded,
) {
  const ref = useRef<HTMLElement>(null)
  useImperativeHandle(forwarded, () => ref.current as HTMLElement)
  // No lens given: find the art behind the glass and bend a copy of that
  const behind = useGlassBackdrop(ref, refract && !lens)
  const copy = lens ?? behind.copy
  const want = refract && !!copy
  const url = useGlassFilter(ref, { material, radius, depth, bevel, curvature, scale, chroma, splay, glow, edgeHighlight, specularAngle, enabled: want })
  useGlassPress(ref, interactive ?? !!rest.onClick)
  const s: CSSProperties & Record<string, string | number> = { ...style }
  if (radius !== 'pill') s['--thm-glass-radius'] = `${radius}px`
  // Contrast (HIG: 4.5:1 for text). Over art we can see, dim the glass just
  // enough that white glyphs clear 4.5:1 against the brightest fifth of what
  // is behind; flipped-light glass and solid tints carry dark glyphs instead.
  const small = material !== 'large' && variant !== 'clear'
  if (behind.hi !== null && !SOLID.has(tint as GlassTint) && !(behind.light && small)) {
    s['--thm-glass-dim'] = dimFor(behind.hi, variant === 'clear' && behind.light ? 0.35 : 0)
  }
  return createElement(
    as,
    {
      ...rest,
      ref,
      className: `thm-glass${className ? ` ${className}` : ''}`,
      'data-material': material,
      'data-variant': variant === 'clear' ? 'clear' : undefined,
      'data-tint': tint,
      // Light content behind: small regular glass flips light, large thickens, clear dims (LiquidGlass.css)
      'data-glass-light': behind.light || undefined,
      // Art behind it: glyphs go full white (dimmed greys fail 4.5:1 over art)
      'data-glass-over': behind.hi !== null || undefined,
      // What it measured behind (relative luminance, 80th percentile): for audits
      'data-glass-hi': behind.hi ?? undefined,
      style: s,
    },
    // The copy covers the real backdrop, so it takes the material's frost itself
    copy ? <span className="thm-glass__lens" aria-hidden style={{ filter: `${url ?? ''} blur(var(--thm-glass-blur)) saturate(1.4)` }}>{copy}</span> : null,
    <span className="thm-glass__rim" aria-hidden />,
    children,
  )
})

// ---- Material: the content layer's blur ---------------------------------------

export type MaterialThickness = 'ultra-thin' | 'thin' | 'regular' | 'thick'

export interface MaterialProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'span' | 'button'
  /** Thicker reads better over busy art; Apple's standard materials. `thin` by default. */
  thickness?: MaterialThickness
  /** The same tints as Glass: `black`, `white-12`, `red` (live, solid) and so on. */
  tint?: GlassTint
  children?: ReactNode
}

/**
 * A standard material (Apple's ultra-thin to thick): a blur and a fill, no
 * lens, no lit rim, no press swell. Liquid Glass is only for the controls and
 * bars that float over content; anything that is part of the content (a
 * badge on a poster, a chip in a card, a cell in a table) wears a Material.
 *
 * ```tsx
 * <Material as="span" tint="white-12" className="my-badge">منتهية</Material>
 * ```
 */
export const Material = forwardRef<HTMLElement, MaterialProps>(function Material(
  { as = 'span', thickness = 'thin', tint, className, children, ...rest },
  ref,
) {
  return createElement(
    as,
    { ...rest, ref, className: `thm-material${className ? ` ${className}` : ''}`, 'data-thickness': thickness, 'data-tint': tint },
    children,
  )
})

/** The props a plain element needs to wear the glass without refraction (CSS only). */
export const glassClass = (material: GlassMaterial = 'regular', tint?: GlassTint) => ({
  className: 'thm-glass',
  'data-material': material,
  'data-tint': tint,
})
