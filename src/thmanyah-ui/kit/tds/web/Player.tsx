import { useRef, type HTMLAttributes, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { Icon, type IconName } from '../../parts/Icon'
import { press } from '../press'
import './Player.css'

const clamp = (v: number) => Math.min(1, Math.max(0, v))

/** Press or drag along a horizontal track (left to right), arrow keys step it. */
function useScrub(value: number, onChange?: (v: number) => void, step = 0.05) {
  const dragging = useRef(false)
  const at = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    onChange?.(clamp((e.clientX - r.left) / r.width))
  }
  if (!onChange) return {}
  return {
    role: 'slider',
    tabIndex: 0,
    'aria-valuemin': 0,
    'aria-valuemax': 100,
    'aria-valuenow': Math.round(value * 100),
    'data-tap': '',
    onPointerDown: (e: PointerEvent<HTMLElement>) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); at(e) },
    onPointerMove: (e: PointerEvent<HTMLElement>) => { if (dragging.current) at(e) },
    onPointerUp: () => { dragging.current = false },
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); onChange(clamp(value + step)) }
      if (e.key === 'ArrowLeft') { e.preventDefault(); onChange(clamp(value - step)) }
    },
  }
}

/**
 * TDS Web Timeline: a 4 track at 12% with the white played fill and a 16
 * thumb; hovered, the track grows to 8 and the thumb to 22. Live is the
 * whole track white with a 12% stretch still loading at its end. Time runs
 * left to right in Arabic too. `hover` pins the hover look (a still). The
 * thumb is the target `scrubber`.
 */
export function WebTimeline({ at, live, hover, onSeek }: { at: number; live?: boolean; hover?: boolean; onSeek?: (at: number) => void }) {
  const scrub = useScrub(at, onSeek)
  return (
    <div className="thm-web-timeline" dir="ltr" data-live={live || undefined} data-hover={hover || undefined} {...scrub}>
      <span className="thm-web-timeline__track">
        <span className="thm-web-timeline__fill" style={{ width: `${clamp(at) * 100}%` }} />
      </span>
      {!live && <span className="thm-web-timeline__thumb" style={{ left: `${clamp(at) * 100}%` }} data-target="scrubber" />}
    </div>
  )
}

/**
 * TDS Web Streaming icon: a 40 round button around a 24 glyph, bare at
 * rest; hovered, a 45% black disc. Disabled draws the glyph at 40% and
 * takes no press (forward 15 at the live edge).
 */
export function WebIconButton({ icon, label, disabled, hover, onPress, filled }: { icon: IconName; label?: string; disabled?: boolean; hover?: boolean; filled?: boolean; onPress?: () => void }) {
  return (
    <span className="thm-web-pbtn" data-disabled={disabled || undefined} data-hover={hover || undefined} data-target={`player-${icon}`} data-cursor={disabled ? undefined : 'hand'} aria-disabled={disabled || undefined} {...press(disabled ? undefined : onPress, label)}>
      <Icon name={icon} size={24} filled={filled} />
    </span>
  )
}

/**
 * TDS Web live button: a pill (8/16) in blur with «مباشر» and the 8 red
 * dot at the live edge; behind it, «عودة للمباشر» and a white dot, and
 * pressing it jumps back. Hovered, the 45% black. Target `back-to-live`.
 */
export function WebLiveButton({ behind, onBackToLive }: { behind?: boolean; onBackToLive?: () => void }) {
  return (
    <span className="thm-web-live" dir="rtl" data-behind={behind || undefined} data-target="back-to-live" data-cursor={behind ? 'hand' : undefined} {...press(behind ? onBackToLive : undefined)}>
      <span className="thm-web-live__dot" />
      {behind ? 'عودة للمباشر' : 'مباشر'}
    </span>
  )
}

/**
 * TDS Web Volume control: the volume glyph (full, half, off by level);
 * hovered, it opens into a 45% black pill holding an 89 × 3 slider (12%
 * track, white fill). Pressing the glyph mutes and unmutes. `open` pins it
 * open (a still).
 */
export function WebVolume({ level, muted, open, onChange, onMute }: { level: number; muted?: boolean; open?: boolean; onChange?: (level: number) => void; onMute?: () => void }) {
  const v = muted ? 0 : clamp(level)
  const icon: IconName = v === 0 ? 'volume-off' : v < 0.5 ? 'volume-half' : 'volume-full'
  const scrub = useScrub(v, onChange, 0.1)
  return (
    <span className="thm-web-volume" data-open={open || undefined}>
      <span className="thm-web-pbtn" data-target="volume" data-cursor="hand" {...press(onMute, v === 0 ? 'شغّل الصوت' : 'اكتم الصوت')}>
        <Icon name={icon} size={24} />
      </span>
      <span className="thm-web-volume__slider" {...scrub}>
        <span className="thm-web-volume__track">
          <span className="thm-web-volume__fill" style={{ width: `${v * 100}%` }} />
        </span>
      </span>
    </span>
  )
}

export interface WebPlayerBarProps extends HTMLAttributes<HTMLDivElement> {
  /** match: the live button after the transport; video: the time «07:33 / 33:12». */
  kind?: 'match' | 'video'
  /** 0 to 1 along the timeline. */
  at?: number
  playing?: boolean
  /** Match: watching at the live edge (forward 15 disabled, the red dot). */
  live?: boolean
  time?: ReactNode
  volume?: number
  muted?: boolean
  /** The glyphs at the right: quality, poll, full screen. */
  actions?: IconName[]
  onSeek?: (at: number) => void
  onPlayPause?: () => void
  onRewind?: () => void
  onForward?: () => void
  onBackToLive?: () => void
  onVolume?: (level: number) => void
  onMute?: () => void
  onAction?: (action: IconName) => void
}

/**
 * TDS Web Player controls: the bar at the foot of the web player, 32/40
 * padding over a black fade. The timeline on top; under it, at the left,
 * the 40 icon buttons (pause, back 15, forward 15, volume) and the live
 * button or the time, at the right quality and full screen. It runs left
 * to right in Arabic as well: media chrome is not mirrored.
 */
export function WebPlayerBar({ kind = 'video', at = 0, playing = true, live, time, volume = 0.8, muted, actions = ['quality', 'full-screen'], onSeek, onPlayPause, onRewind, onForward, onBackToLive, onVolume, onMute, onAction, className, ...rest }: WebPlayerBarProps) {
  return (
    <div {...rest} className={`thm-web-pbar${className ? ` ${className}` : ''}`} dir="ltr">
      <WebTimeline at={kind === 'match' && live ? 1 : at} live={kind === 'match' && live} onSeek={onSeek} />
      <div className="thm-web-pbar__row">
        <div className="thm-web-pbar__start">
          <span className="thm-web-pbar__buttons">
            <WebIconButton icon={playing ? 'pause' : 'play'} filled={!playing} label={playing ? 'إيقاف مؤقت' : 'تشغيل'} onPress={onPlayPause} />
            <WebIconButton icon="rewind-15" label="رجوع 15 ثانية" onPress={onRewind} />
            <WebIconButton icon="forward-15" label="تقديم 15 ثانية" disabled={kind === 'match' && live} onPress={onForward} />
            <WebVolume level={volume} muted={muted} onChange={onVolume} onMute={onMute} />
          </span>
          {kind === 'match' ? <WebLiveButton behind={!live} onBackToLive={onBackToLive} /> : time && <span className="thm-web-pbar__time">{time}</span>}
        </div>
        <div className="thm-web-pbar__end">
          {actions.map((a) => <WebIconButton key={a} icon={a} label={a} onPress={onAction ? () => onAction(a) : undefined} />)}
        </div>
      </div>
    </div>
  )
}

/**
 * TDS Web Player header: across the top of the web player over a black
 * fade. The title (24/28 medium, ss01) on the right with the 40 chevron
 * after it, pointing back toward it; close and picture in picture, 40 each, at the far left.
 * Targets `player-back`, `player-close`, `player-pip`.
 */
export function WebPlayerHeader({ title, actions = ['close', 'pip'], onBack, onAction }: { title: ReactNode; actions?: IconName[]; onBack?: () => void; onAction?: (action: IconName) => void }) {
  return (
    <div className="thm-web-phead" dir="ltr">
      <span className="thm-web-phead__actions">
        {actions.map((a) => <WebIconButton key={a} icon={a} label={a === 'close' ? 'إغلاق' : a} onPress={onAction ? () => onAction(a) : undefined} />)}
      </span>
      <span className="thm-web-phead__title" dir="rtl">
        <span>{title}</span>
        <span className="thm-web-pbtn" data-target="player-back" data-cursor="hand" {...press(onBack, 'رجوع')}><Icon name="chevron-left" size={24} /></span>
      </span>
    </div>
  )
}
