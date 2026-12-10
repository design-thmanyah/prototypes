import { useEffect, useRef, useState } from 'react'

// The frosted-glass subscription badge (/frosted-glass/), the WebGL one, in
// the subscription card. It runs in a frame in its embed mode: no panel, the
// card's colour as the background the glass refracts, the badge filling the
// frame. It spins as the page opens; a plan change swaps it mid-spin; drag it
// to turn it. In dev the page comes from the static server on 4173
// (launch.json «prototypes-static»); deployed, it is the site's /frosted-glass/.
const ROOT = import.meta.env.DEV ? 'http://localhost:4173/frosted-glass/' : '../frosted-glass/'
const hex = (surface: number) => Math.round(255 * surface).toString(16).padStart(2, '0').repeat(3)

/** `rest`: wait facing front, and spin only when `spin` changes (v4: a moment that means something) */
export function GlassBadge({ plan, surface = 0.08, size = 88, fill = 0.82, rest = false, spin = 0 }: { plan: 'premium' | 'basic'; surface?: number; size?: number; fill?: number; rest?: boolean; spin?: number }) {
  const ref = useRef<HTMLIFrameElement>(null)
  const version = plan === 'basic' ? 'green' : 'gold'
  const bg = hex(surface)
  // the address is fixed at mount; later changes go in as messages, so the scene never reloads
  const [src] = useState(() => `${ROOT}?embed&plan=${version}&bg=${bg}&fill=${fill}${rest ? '&rest' : ''}`)
  const [shown, setShown] = useState(false)
  const mounted = useRef(false)
  useEffect(() => {
    if (!mounted.current) { mounted.current = true; return }
    ref.current?.contentWindow?.postMessage({ type: 'thm-glass', plan: version, bg }, '*')
  }, [version, bg])
  // a spin that waited for the frame to load plays as soon as it is up
  const loaded = useRef(false)
  const pending = useRef(spin > 0)
  useEffect(() => {
    if (spin === 0) return
    if (loaded.current) ref.current?.contentWindow?.postMessage({ type: 'thm-glass', spin: true }, '*')
    else pending.current = true
  }, [spin])
  const onLoad = () => {
    loaded.current = true
    setTimeout(() => {
      setShown(true)
      if (pending.current) { pending.current = false; ref.current?.contentWindow?.postMessage({ type: 'thm-glass', spin: true }, '*') }
    }, 250)
  }
  return (
    <span className="tp2-glass3d" style={{ width: size, height: size }} data-shown={shown || undefined} onClick={(e) => e.stopPropagation()}>
      {/* the scene warms up before its first frame; the frame fades in as it starts */}
      <iframe ref={ref} src={src} title="شارة الباقة" tabIndex={-1} onLoad={onLoad} />
    </span>
  )
}
