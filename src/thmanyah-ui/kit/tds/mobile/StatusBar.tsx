import type { ReactNode } from 'react'
import './StatusBar.css'

// The system status bars of the Mobile Library's Navigation Bar page
// (3278:18): `_Status Bar - iPhone` (1060:15397), `_Status Bar - iPad`
// (4321:3082) and `_Status Bar - iPhone Duo` (3401:8305). The system draws
// them, so they stay left to right in Arabic as the library draws them.

/** Cellular, 19 × 12: four bars. */
function Cellular() {
  return (
    <svg className="thm-m-sbar__glyph" width="19" height="12" viewBox="0 0 19 12" aria-hidden>
      <rect x="0" y="7.5" width="3.2" height="4.5" rx="1" fill="currentColor" />
      <rect x="5.1" y="5.2" width="3.2" height="6.8" rx="1" fill="currentColor" />
      <rect x="10.2" y="2.8" width="3.2" height="9.2" rx="1" fill="currentColor" />
      <rect x="15.3" y="0" width="3.2" height="12" rx="1" fill="currentColor" />
    </svg>
  )
}

/** Wi-Fi, 17 × 12: three arcs over a dot, as one fan. */
function Wifi({ w = 17, h = 12 }: { w?: number; h?: number }) {
  return (
    <svg className="thm-m-sbar__glyph" width={w} height={h} viewBox="0 0 17 12" aria-hidden>
      <path d="M8.5 2.3c2.4 0 4.6.9 6.3 2.5.1.1.3.1.4 0l1.2-1.2c.1-.1.1-.3 0-.4C14.3 1.2 11.5 0 8.5 0S2.7 1.2.6 3.2c-.1.1-.1.3 0 .4l1.2 1.2c.1.1.3.1.4 0C3.9 3.2 6.1 2.3 8.5 2.3Z" fill="currentColor" />
      <path d="M8.5 6.1c1.3 0 2.6.5 3.6 1.4.1.1.3.1.4 0l1.2-1.2c.1-.1.1-.3 0-.4-1.4-1.3-3.2-2-5.2-2s-3.8.7-5.2 2c-.1.1-.1.3 0 .4l1.2 1.2c.1.1.3.1.4 0 1-.9 2.3-1.4 3.6-1.4Z" fill="currentColor" />
      <path d="M10.9 9c.1-.1.1-.3 0-.4-.6-.6-1.5-.9-2.4-.9s-1.8.3-2.4.9c-.1.1-.1.3 0 .4l2.2 2.2c.1.1.3.1.4 0Z" fill="currentColor" />
    </svg>
  )
}

/** Battery, 27 × 13: a 35% rim, the cap at 40%, the charge solid. */
function Battery() {
  return (
    <svg className="thm-m-sbar__glyph" width="27" height="13" viewBox="0 0 27 13" aria-hidden>
      <rect x="0.5" y="0.5" width="24" height="12" rx="3.8" fill="none" stroke="currentColor" strokeOpacity="0.35" />
      <path d="M26 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" fill="currentColor" fillOpacity="0.4" />
      <rect x="2" y="2" width="21" height="9" rx="2.5" fill="currentColor" />
    </svg>
  )
}

/** The Duo's levels, 46 × 46: the battery as a 41 ring (3 thick, open at the foot), Wi-Fi inside, four signal dots in the gap. */
function DuoLevels() {
  return (
    <svg className="thm-m-sbar__glyph" width="46" height="46" viewBox="0 0 46 46" aria-hidden>
      <path d="M12.6 39.4A19 19 0 1 1 33.4 39.4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(14 16) scale(1.06)"><Wifi /></g>
      <circle cx="14" cy="38" r="2" fill="currentColor" />
      <circle cx="20" cy="40.6" r="2" fill="currentColor" />
      <circle cx="26" cy="40.6" r="2" fill="currentColor" />
      <circle cx="32" cy="38" r="2" fill="currentColor" />
    </svg>
  )
}

export type StatusBarDevice = 'iphone' | 'ipad' | 'duo'

export interface StatusBarProps {
  device?: StatusBarDevice
  /** iPhone: the 125 × 37 Dynamic Island in the middle (on by default). */
  dynamicIsland?: boolean
  /** Duo: Horizontal (98 × 48, the time beside the ring) or Vertical (48 × 83, the time over it). */
  type?: 'horizontal' | 'vertical'
  /** The clock. «9:41» as the library draws it. */
  time?: ReactNode
  /** iPad: the date before the clock. */
  date?: ReactNode
  /** iPad: the battery percentage. */
  battery?: ReactNode
  className?: string
}

/**
 * The iOS status bar. iPhone: 393 × 62, the clock (SF 17/22 semibold) in a
 * 130 column at the start, the island, the levels (cellular, Wi-Fi,
 * battery, gap 7) in a 130 column at the end; without the island the two
 * sit in 104 columns, 16 in. iPad: 1194 × 42, 10 / 33 / 8 / 33, the date and
 * clock (12, gap 8) against the levels and «100%» (gap 4). Duo: the clock in
 * SF Rounded Bold 16/19 beside or over the ring of levels.
 */
export function StatusBar({ device = 'iphone', dynamicIsland = true, type = 'horizontal', time = '9:41', date = 'Mon Jun 10', battery = '100%', className }: StatusBarProps) {
  const cls = `thm-m-sbar${className ? ` ${className}` : ''}`
  if (device === 'duo') {
    return (
      <div className={cls} dir="ltr" data-device="duo" data-type={type} aria-hidden>
        <span className="thm-m-sbar__time">{time}</span>
        <DuoLevels />
      </div>
    )
  }
  if (device === 'ipad') {
    return (
      <div className={cls} dir="ltr" data-device="ipad" aria-hidden>
        <span className="thm-m-sbar__side">
          <span className="thm-m-sbar__date">{date}</span>
          <span className="thm-m-sbar__time">{time}</span>
        </span>
        <span className="thm-m-sbar__side">
          <Cellular />
          <Wifi />
          <span className="thm-m-sbar__pct">{battery}</span>
          <Battery />
        </span>
      </div>
    )
  }
  return (
    <div className={cls} dir="ltr" data-device="iphone" data-island={dynamicIsland || undefined} aria-hidden>
      <span className="thm-m-sbar__side" data-side="time"><span className="thm-m-sbar__time">{time}</span></span>
      {dynamicIsland && <span className="thm-m-sbar__island" />}
      <span className="thm-m-sbar__side" data-side="levels"><Cellular /><Wifi /><Battery /></span>
    </div>
  )
}
