import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

// What lies behind a piece of glass, found on its own. Real Liquid Glass
// bends the screen under it; CSS can't hand us those pixels in every engine,
// so the glass looks for the art it sits on and lays a lined-up copy of it
// inside itself, which the lens filter then bends (Aave's technique, done
// for you). Two kinds of art are found:
// - an ancestor's CSS background (a docs stage, a device frame, a card)
// - an element marked `data-glass-art` that paints before the glass (a
//   hero's cover, a card's poster): an <img> or anything with a background.
// It stops at the first opaque layer. Glass over plain colour finds nothing
// and stays as it was: frosted, which is what iOS shows there too.

interface Layer {
  key: string
  x: number
  y: number
  w: number
  h: number
  radius: string
  style: CSSProperties
  /** Art copied as a snapshot of its DOM (an image, a cover with its scrim). */
  source?: HTMLElement
  sig?: string
}

const SCAN = 14

const hasImage = (cs: CSSStyleDeclaration) => cs.backgroundImage !== 'none' && cs.backgroundImage !== ''
const opaque = (color: string) => {
  const m = color.match(/rgba?\(([^)]+)\)/)
  if (!m) return false
  const p = m[1].split(/[ ,/]+/).filter(Boolean)
  return p.length < 4 || Number(p[3]) >= 0.99
}

function bgStyle(cs: CSSStyleDeclaration): CSSProperties {
  return {
    backgroundImage: cs.backgroundImage,
    backgroundSize: cs.backgroundSize,
    backgroundPosition: cs.backgroundPosition,
    backgroundRepeat: cs.backgroundRepeat,
    backgroundColor: cs.backgroundColor,
    backgroundOrigin: cs.backgroundOrigin,
    backgroundClip: cs.backgroundClip,
  }
}

// ---- How light the art under the glass is --------------------------------
// iOS glass adapts to what it sits on: over light art it deepens so white
// glyphs stay legible. We sample the art's own pixels under the glass.

interface Box4 { x: number; y: number; w: number; h: number }
const images = new Map<string, HTMLImageElement>()
function imageFor(url: string) {
  let im = images.get(url)
  if (!im) {
    im = new Image()
    im.decoding = 'async'
    im.onload = () => kick()
    im.src = url
    images.set(url, im)
  }
  return im.complete && im.naturalWidth ? im : null
}
let pad: CanvasRenderingContext2D | null | undefined
function ctx() {
  if (pad === undefined) {
    const c = document.createElement('canvas')
    c.width = c.height = 6
    pad = c.getContext('2d', { willReadFrequently: true })
  }
  return pad
}
const posOf = (t: string | undefined, free: number) => {
  if (!t || t === 'center') return free / 2
  if (t === 'left' || t === 'top') return 0
  if (t === 'right' || t === 'bottom') return free
  if (t.endsWith('%')) return (free * parseFloat(t)) / 100
  return parseFloat(t) || 0
}
/** Where a picture is drawn in its box (object-fit / background-size), in client px. */
function drawn(box: Box4, iw: number, ih: number, fit: string, position: string): Box4 {
  let w = box.w
  let h = box.h
  if (fit === 'cover' || fit === 'contain') {
    const k = fit === 'cover' ? Math.max(box.w / iw, box.h / ih) : Math.min(box.w / iw, box.h / ih)
    w = iw * k
    h = ih * k
  } else if (fit === 'auto' || fit === 'none') {
    w = iw
    h = ih
  }
  const [px, py] = position.split(/\s+/)
  return { x: box.x + posOf(px, box.w - w), y: box.y + posOf(py, box.h - h), w, h }
}
const clip = (a: Box4, b: Box4): Box4 | null => {
  const x = Math.max(a.x, b.x)
  const y = Math.max(a.y, b.y)
  const r = Math.min(a.x + a.w, b.x + b.w)
  const t = Math.min(a.y + a.h, b.y + b.h)
  return r > x && t > y ? { x, y, w: r - x, h: t - y } : null
}
/** Mean luminance (0–1) of `img` drawn at `d`, under `target`, clipped to `box`; with the area it covered. */
const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
/** Under `target`: the mean perceived lightness (0–1, gamma), the 80th-percentile relative luminance (WCAG, linear) and the area. */
function sample(img: HTMLImageElement, d: Box4, box: Box4, target: Box4): { lum: number; hi: number; area: number } | null {
  const c = ctx()
  const v = clip(clip(d, box) ?? d, target)
  if (!c || !v) return null
  const iw = img.naturalWidth
  const ih = img.naturalHeight
  try {
    c.clearRect(0, 0, 6, 6)
    c.drawImage(img, ((v.x - d.x) / d.w) * iw, ((v.y - d.y) / d.h) * ih, (v.w / d.w) * iw, (v.h / d.h) * ih, 0, 0, 6, 6)
    const px = c.getImageData(0, 0, 6, 6).data
    let sum = 0
    let wsum = 0
    const rel: number[] = []
    for (let i = 0; i < px.length; i += 4) {
      const a = px[i + 3] / 255
      if (!a) continue
      sum += ((0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255) * a
      wsum += a
      rel.push((0.2126 * lin(px[i] / 255) + 0.7152 * lin(px[i + 1] / 255) + 0.0722 * lin(px[i + 2] / 255)) * a)
    }
    rel.sort((x, y) => x - y)
    return wsum ? { lum: sum / wsum, hi: rel[Math.floor(rel.length * 0.8)] ?? 0, area: v.w * v.h } : null
  } catch {
    return null
  }
}
const rectOf = (n: Element): Box4 => {
  const r = n.getBoundingClientRect()
  return { x: r.left, y: r.top, w: r.width, h: r.height }
}
/** How light the art under `g` is: art images first (they paint over backgrounds), then the background. Null if unknown. */
function lightness(g: Box4, arts: HTMLElement[], bg: HTMLElement | null): { lum: number; hi: number } | null {
  let sum = 0
  let hi = 0
  let area = 0
  for (const a of arts) {
    for (const img of a instanceof HTMLImageElement ? [a] : [...a.querySelectorAll('img')]) {
      if (!img.complete || !img.naturalWidth) continue
      const cs = getComputedStyle(img)
      const box = rectOf(img)
      const r = sample(img, drawn(box, img.naturalWidth, img.naturalHeight, cs.objectFit, cs.objectPosition), box, g)
      if (r) {
        sum += r.lum * r.area
        hi += r.hi * r.area
        area += r.area
      }
    }
  }
  if (area < g.w * g.h * 0.8 && bg) {
    const cs = getComputedStyle(bg)
    const url = cs.backgroundImage.match(/url\(["']?([^"')]+)["']?\)/)?.[1]
    const img = url ? imageFor(url) : null
    if (img) {
      const box = rectOf(bg)
      const size = cs.backgroundSize.split(/\s+/)[0]
      const r = sample(img, drawn(box, img.naturalWidth, img.naturalHeight, size === 'cover' || size === 'contain' ? size : size === 'auto' ? 'auto' : 'fill', cs.backgroundPosition), box, g)
      if (r) {
        sum += r.lum * r.area
        hi += r.hi * r.area
        area += r.area
      }
    }
  }
  return area ? { lum: sum / area, hi: hi / area } : null
}

/** The layers behind `el`, in its own unscaled points, bottom first, and how light they are under it. */
function scan(el: HTMLElement): { layers: Layer[]; light: { lum: number; hi: number } | null } {
  const g = el.getBoundingClientRect()
  const k = g.width / (el.offsetWidth || 1) || 1
  if (!g.width || !g.height) return { layers: [], light: null }
  const glass = { x: g.left, y: g.top, w: g.width, h: g.height }
  const found: HTMLElement[] = []
  let under: HTMLElement | null = null
  const at = (n: Element) => {
    const r = n.getBoundingClientRect()
    return { x: (r.left - g.left) / k, y: (r.top - g.top) / k, w: r.width / k, h: r.height / k }
  }
  const layers: Layer[] = []
  const seen = new Set<Element>()
  let node: HTMLElement | null = el.parentElement
  for (let i = 0; node && i < SCAN; i++, node = node.parentElement) {
    // Glass on glass: the outer glass already bends; the inner one stays frosted
    if (node.classList.contains('thm-glass')) return { layers: [], light: null }
    // Art painted before the glass, inside this ancestor
    const arts = [...node.querySelectorAll<HTMLElement>('[data-glass-art]')].filter(
      (a) => !seen.has(a) && !a.contains(el) && !el.contains(a) && !!(a.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING),
    )
    for (const a of arts.reverse()) {
      seen.add(a)
      const cs = getComputedStyle(a)
      if (cs.display === 'none' || cs.visibility === 'hidden') continue
      const box = at(a)
      if (box.x > el.offsetWidth || box.y > el.offsetHeight || box.x + box.w < 0 || box.y + box.h < 0) continue
      if (a.querySelector('video') || a instanceof HTMLVideoElement) continue
      const imgs = a instanceof HTMLImageElement ? [a] : [...a.querySelectorAll('img')]
      const sig = `${a.className}|${a.getAttribute('style') ?? ''}|${imgs.map((m) => m.currentSrc || m.src).join(',')}|${a.childElementCount}`
      layers.push({ key: `art${layers.length}`, ...box, radius: cs.borderRadius, source: a, sig, style: { opacity: cs.opacity } })
      found.push(a)
    }
    const cs = getComputedStyle(node)
    if (hasImage(cs) || opaque(cs.backgroundColor)) {
      // Only worth copying if it is art; a flat colour under the glass needs no bend
      if (hasImage(cs)) {
        layers.push({ key: `bg${i}`, ...at(node), radius: cs.borderRadius, style: bgStyle(cs) })
        under = node
      }
      else if (layers.length) layers.push({ key: `bg${i}`, ...at(node), radius: cs.borderRadius, style: { backgroundColor: cs.backgroundColor } })
      break
    }
  }
  return { layers: layers.reverse(), light: layers.length ? lightness(glass, found, under) : null }
}

const sameLayers = (a: Layer[], b: Layer[]) =>
  a.length === b.length &&
  a.every((l, i) => {
    const m = b[i]
    return l.key === m.key && l.source === m.source && l.sig === m.sig && Math.abs(l.x - m.x) < 0.5 && Math.abs(l.y - m.y) < 0.5 && Math.abs(l.w - m.w) < 0.5 && Math.abs(l.h - m.h) < 0.5 && JSON.stringify(l.style) === JSON.stringify(m.style)
  })

// One set of page listeners for every glass: things move when sheets slide,
// pages scroll, images load and stages resize
const watchers = new Set<() => void>()
let raf = 0
const kick = () => {
  if (raf) return
  raf = requestAnimationFrame(() => {
    raf = 0
    watchers.forEach((w) => w())
  })
}
let bound = false
function watch(fn: () => void) {
  watchers.add(fn)
  if (!bound && typeof window !== 'undefined') {
    bound = true
    window.addEventListener('resize', kick)
    document.addEventListener('scroll', kick, true)
    document.addEventListener('load', kick, true)
    document.addEventListener('transitionend', kick, true)
    document.addEventListener('animationend', kick, true)
    // Late layout (fonts, lazy previews) settles within a second or two
    ;[120, 600, 1500].forEach((t) => setTimeout(kick, t))
  }
  return () => {
    watchers.delete(fn)
  }
}

/**
 * The art behind `ref`, as a lined-up copy to put in the glass's lens, or
 * null when it sits on nothing worth bending.
 */
/**
 * What lies behind a glass: `copy`, the art to bend in its lens; `light`,
 * whether that art is light (with hysteresis, so it doesn't flicker); and
 * `hi`, the art's 80th-percentile relative luminance (WCAG), or null when
 * unknown, for keeping glyphs at 4.5:1.
 */
export function useGlassBackdrop(ref: { current: HTMLElement | null }, enabled: boolean): { copy: ReactNode; light: boolean; hi: number | null } {
  const [layers, setLayers] = useState<Layer[]>([])
  const [light, setLight] = useState(false)
  const [hi, setHi] = useState<number | null>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !enabled) {
      setLayers((l) => (l.length ? [] : l))
      setLight(false)
      setHi(null)
      return
    }
    const run = () => {
      // Pressed glass is scaled: keep the copy it had
      if ('glassPressed' in el.dataset) return
      const { layers: next, light: seen } = scan(el)
      setLayers((l) => (sameLayers(l, next) ? l : next))
      // Hysteresis, so glass over mid-tones doesn't flicker as things move
      if (seen) setLight((was) => (was ? seen.lum > 0.5 : seen.lum > 0.58))
      else setLight(false)
      // Quantised, so a scroll doesn't re-render every frame
      setHi(seen ? Math.round(seen.hi * 50) / 50 : null)
    }
    run()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(kick) : null
    ro?.observe(el)
    const stop = watch(run)
    return () => {
      ro?.disconnect()
      stop()
    }
  }, [ref, enabled])
  if (!layers.length) return { copy: null, light: false, hi: null }
  const copy = layers.map((l) =>
    l.source ? (
      <Clone key={l.key} source={l.source} sig={l.sig ?? ''} style={{ position: 'absolute', left: l.x, top: l.y, width: l.w, height: l.h, borderRadius: l.radius, overflow: 'hidden', ...l.style }} />
    ) : (
      <span key={l.key} style={{ position: 'absolute', left: l.x, top: l.y, width: l.w, height: l.h, borderRadius: l.radius, ...l.style }} />
    ),
  )
  return { copy, light, hi }
}

/**
 * Whether the art behind `ref` is light: for what sits on art without glass
 * of its own (a bar's title, the status bar, the scroll edge), so its glyphs
 * flip dark with the glass around them, as iOS does.
 */
export function useBackdropLight(ref: { current: HTMLElement | null }, enabled = true): boolean {
  return useGlassBackdrop(ref, enabled).light
}

/** A snapshot of marked art, laid into the lens at the art's own box. Its classes come along, so its scrims (::after) do too. */
function Clone({ source, sig, style }: { source: HTMLElement; sig: string; style: CSSProperties }) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const host = ref.current
    if (!host) return
    const c = source.cloneNode(true) as HTMLElement
    c.removeAttribute('data-glass-art')
    c.removeAttribute('id')
    c.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'))
    c.querySelectorAll('[data-glass-art]').forEach((n) => n.removeAttribute('data-glass-art'))
    c.setAttribute('aria-hidden', 'true')
    Object.assign(c.style, { position: 'absolute', inset: '0', left: '0', top: '0', right: 'auto', bottom: 'auto', width: '100%', height: '100%', margin: '0', transform: 'none', zIndex: 'auto', opacity: '1', animation: 'none', transition: 'none' })
    host.replaceChildren(c)
  }, [source, sig])
  return <span ref={ref} style={style} />
}
