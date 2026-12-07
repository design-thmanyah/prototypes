import { useLayoutEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type PointerEvent } from 'react'
import { Icon, type IconName } from '../../parts/Icon'
import { press } from '../press'
import { Glass, GlassLens } from './LiquidGlass'
import { lensStep, useGlassSpring } from './GlassMotion'
import './tokens.css'
import './PlayerBar.css'

// The player's timeline and the bars under it, from the Mobile Library's
// 􀊙 Player page (4556:14605): _Player / Event Marker 4676:135, _Player /
// Progress Bar 4676:153, _Player / Settings Bar 4676:329, _Player / Events
// Button 4677:113 and _Player / Footer 4677:308. Geometry is the Arabic
// variants'. The progress bar is a media timeline: it runs left to right in
// Arabic too (never mirrored), and times sit in isolated LTR runs.

export type PlayerEventMarkerState = 'default' | 'active'

/** _Player / Event Marker (4676:135): 8 at 60% black with a 1.5 60% white ring; active 12 with a 2 white ring. */
export function PlayerEventMarker({ state = 'default', className, ...rest }: HTMLAttributes<HTMLSpanElement> & { state?: PlayerEventMarkerState }) {
  return <span {...rest} className={`thm-m-player-marker${className ? ` ${className}` : ''}`} data-state={state} />
}

export type PlayerProgressType = 'default' | 'live' | 'probe'

export interface PlayerProgressBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Default (VOD), Live (at the live edge) or Probe (a match with event markers). */
  type?: PlayerProgressType
  /** Played, 0 to 1. Defaults to the library's drawing: 0.5, Live 1, Probe 0.62. */
  value?: number
  /** Event markers along the track, 0 to 1 (Probe). */
  markers?: number[]
  /** The marker drawn Active (12pt), by index. */
  activeMarker?: number
  /** Called while the knob is dragged or the track tapped, with the new value. Makes the bar a slider. */
  onSeek?: (value: number) => void
  /** Called when a drag ends. */
  onSeekEnd?: (value: number) => void
  /** Tap a marker. */
  onMarker?: (index: number) => void
  /** Accessible name. */
  label?: string
}

const DEFAULT_VALUE: Record<PlayerProgressType, number> = { default: 380 / 756, live: 1, probe: 470 / 756 }
/** Where the library draws the Probe markers on its 756 track. */
export const PLAYER_PROBE_MARKERS = [140 / 756, 300 / 756, 600 / 756, 700 / 756]

const clamp = (v: number) => Math.min(1, Math.max(0, v))

/**
 * _Player / Progress Bar (4676:153): 12 tall, a 2pt track at 30% white with
 * the played part white, a 12 white knob. Live sits at the edge; Probe adds
 * event markers. Left to right in every language.
 *
 * Scrubbing, the knob is iOS 26's glass: it swells on a spring into a clear
 * 36 × 24 lens that magnifies the track and markers under the finger, and
 * shrinks back to the white dot when you let go.
 */
export function PlayerProgressBar({ type = 'default', value, markers, activeMarker, onSeek, onSeekEnd, onMarker, label = 'شريط التقدم', className, style, ...rest }: PlayerProgressBarProps) {
  const v = clamp(value ?? DEFAULT_VALUE[type])
  const marks = markers ?? (type === 'probe' ? PLAYER_PROBE_MARKERS : [])
  const ref = useRef<HTMLDivElement>(null)
  const last = useRef(v)
  const [held, setHeld] = useState(false)
  const [w, setW] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setW(el.offsetWidth)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const p = useGlassSpring(held ? 1 : 0, 340, 15)
  const q = Math.max(0, p)
  const m = Math.min(1, q)
  const lw = lensStep(12 + 24 * q)
  const lh = lensStep(12 + 12 * q)
  // Centred on the played edge, kept inside the track like the library's Live knob
  const kx = w ? Math.max(6, Math.min(w - 6, v * w)) / w : v
  const at = (x: number) => {
    const r = ref.current!.getBoundingClientRect()
    return clamp((x - r.left) / r.width)
  }
  const live = onSeek
    ? {
        role: 'slider',
        tabIndex: 0,
        'aria-label': label,
        'aria-valuemin': 0,
        'aria-valuemax': 100,
        'aria-valuenow': Math.round(v * 100),
        'data-cursor': 'hand',
        onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
          if ((e.target as HTMLElement).closest('.thm-m-player-progress__mark[data-tap]')) return
          e.currentTarget.setPointerCapture(e.pointerId)
          e.currentTarget.dataset.dragging = ''
          setHeld(true)
          last.current = at(e.clientX)
          onSeek(last.current)
        },
        onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
          last.current = at(e.clientX)
          onSeek(last.current)
        },
        onPointerUp: (e: PointerEvent<HTMLDivElement>) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
          e.currentTarget.releasePointerCapture(e.pointerId)
          delete e.currentTarget.dataset.dragging
          setHeld(false)
          onSeekEnd?.(last.current)
        },
        onPointerCancel: (e: PointerEvent<HTMLDivElement>) => {
          delete e.currentTarget.dataset.dragging
          setHeld(false)
        },
        onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => {
          // Left is back in every language: the timeline never mirrors
          const step = e.key === 'ArrowLeft' ? -0.02 : e.key === 'ArrowRight' ? 0.02 : 0
          if (!step) return
          e.preventDefault()
          onSeek(clamp(v + step))
          onSeekEnd?.(clamp(v + step))
        },
      }
    : {}
  return (
    <div
      {...rest}
      {...live}
      ref={ref}
      dir="ltr"
      className={`thm-m-player-progress${className ? ` ${className}` : ''}`}
      data-type={type}
      style={{ ['--thm-m-player-progress' as string]: v, ...style } as CSSProperties}
    >
      <GlassLens
        className="thm-m-player-progress__lens"
        width={lw}
        height={lh}
        x={kx}
        y={0.5}
        scale={2 + 10 * q}
        depth={5}
        curvature={6}
        chroma={0.3}
        glow={0.15 * Math.round(m * 10) / 10}
        edgeHighlight={0.35 * Math.round(m * 10) / 10}
        tint="white"
        tintOpacity={Math.max(0.06, 1 - 0.94 * Math.min(1, q * 1.6))}
        tintBlur={0}
        shadow={m > 0.3 ? 'inset 0 0 0 0.5px rgba(255,255,255,.5), inset 0 1.5px 1px -1px rgba(255,255,255,.75), inset 0 -1.5px 1px -1px rgba(255,255,255,.3), 0 4px 12px rgba(0,0,0,.3)' : 'none'}
        refractionTarget={
          <span className="thm-m-player-progress__rail" data-lit="">
            <span className="thm-m-player-progress__track" />
            <span className="thm-m-player-progress__played" />
          </span>
        }
      >
        <span className="thm-m-player-progress__rail">
          <span className="thm-m-player-progress__track" />
          <span className="thm-m-player-progress__played" />
          {marks.map((m, i) => (
            <PlayerEventMarker
              key={i}
              className="thm-m-player-progress__mark"
              state={i === activeMarker ? 'active' : 'default'}
              style={{ ['--at' as string]: m } as CSSProperties}
              {...press(onMarker && (() => onMarker(i)), `حدث ${i + 1}`)}
            />
          ))}
        </span>
      </GlassLens>
    </div>
  )
}

export type PlayerSettingsType = 'live' | 'back-to-live' | 'vod'

export interface PlayerSettingsBarProps extends HTMLAttributes<HTMLDivElement> {
  /** Live (red dot), Back To Live (behind the edge: a 50% dot, tap to return) or VOD (elapsed / duration). */
  type?: PlayerSettingsType
  /** Elapsed time, Western digits (the bar isolates them). */
  time?: string
  /** VOD duration. */
  duration?: string
  quality?: string
  audio?: string
  subtitles?: string
  nextEpisode?: string
  more?: string
  showQuality?: boolean
  showAudio?: boolean
  showSubtitles?: boolean
  showNextEpisode?: boolean
  showMore?: boolean
  showTime?: boolean
  showFullScreen?: boolean
  /** Labels beside the setting icons; off in the portrait player. */
  showLabels?: boolean
  onBackToLive?: () => void
  onQuality?: () => void
  onAudio?: () => void
  onSubtitles?: () => void
  onNextEpisode?: () => void
  onMore?: () => void
  onFullScreen?: () => void
}

function Setting({ icon, label, showLabel, onPress, name }: { icon: IconName; label?: string; showLabel: boolean; onPress?: () => void; name: string }) {
  return (
    <span className="thm-m-player-settings__item" data-cursor={onPress ? 'hand' : undefined} {...press(onPress, label ?? name)}>
      <Icon name={icon} size={20} />
      {showLabel && label && <span className="thm-m-player-settings__label">{label}</span>}
    </span>
  )
}

/**
 * _Player / Settings Bar (4676:329): 20 tall, three groups spread across the
 * width. Arabic: More at the right, the settings in the middle, the status
 * (live / back to live / time) at the left.
 */
export function PlayerSettingsBar({
  type = 'live', time = '51:32', duration = '10:00', quality = 'قصوى', audio = 'فارس عوض', subtitles = 'مغلقة', nextEpisode = 'الحلقة التالية', more = 'المزيد',
  showQuality = true, showAudio = true, showSubtitles = false, showNextEpisode = false, showMore = true, showTime = true, showFullScreen = false, showLabels = true,
  onBackToLive, onQuality, onAudio, onSubtitles, onNextEpisode, onMore, onFullScreen, className, ...rest
}: PlayerSettingsBarProps) {
  return (
    <div {...rest} className={`thm-m-player-settings${className ? ` ${className}` : ''}`} data-type={type}>
      {showMore && <Setting icon="library" label={more} showLabel={showLabels} onPress={onMore} name="المزيد" />}
      <span className="thm-m-player-settings__group">
        {showFullScreen && <Setting icon="full-screen" showLabel={false} onPress={onFullScreen} name="ملء الشاشة" />}
        {showNextEpisode && <Setting icon="play-next-fill" label={nextEpisode} showLabel={showLabels} onPress={onNextEpisode} name="الحلقة التالية" />}
        {showSubtitles && <Setting icon="translate" label={subtitles} showLabel={showLabels} onPress={onSubtitles} name="الترجمة" />}
        {showAudio && <Setting icon="volume-full" label={audio} showLabel={showLabels} onPress={onAudio} name="الصوت" />}
        {showQuality && <Setting icon="quality" label={quality} showLabel={showLabels} onPress={onQuality} name="الجودة" />}
      </span>
      <span className="thm-m-player-settings__status">
        {showTime && (
          <bdi dir="ltr" className="thm-m-player-settings__time">
            {type === 'vod' ? `${time} / ${duration}` : time}
          </bdi>
        )}
        {type !== 'vod' && (
          <span
            className="thm-m-player-settings__live"
            data-cursor={type === 'back-to-live' && onBackToLive ? 'hand' : undefined}
            {...press(type === 'back-to-live' ? onBackToLive : undefined, 'عودة للمباشر')}
          >
            <span className="thm-m-player-settings__dot" />
            <span>{type === 'live' ? 'مباشر' : 'عودة للمباشر'}</span>
          </span>
        )}
      </span>
    </div>
  )
}

export type PlayerEventsButtonType = 'events' | 'last-event'

export interface PlayerEventsButtonProps extends HTMLAttributes<HTMLSpanElement> {
  /** Events (opens the panel) or Last Event (the latest one: club, minute, what). */
  type?: PlayerEventsButtonType
  showClubLogo?: boolean
  /** Club logo image (Last Event). */
  clubLogo?: string
  /** Last Event minute, as the library writes it: «'90+3». */
  minute?: string
  /** The label: «أحداث المباراة», or the last event («هدف»). */
  label?: string
  onPress?: () => void
}

/** _Player / Events Button (4677:113): a 24 glass pill, 40% black with a 20% rim, 12/16 label and a 12 chevron. */
export function PlayerEventsButton({ type = 'events', showClubLogo = true, clubLogo, minute = "'90+3", label, onPress, className, ...rest }: PlayerEventsButtonProps) {
  const text = label ?? (type === 'events' ? 'أحداث المباراة' : 'هدف')
  return (
    <Glass
      as="span"
      material="control"
      variant="clear"
      tint="black"
     
      {...rest}
      {...press(onPress, text)}
      data-cursor={onPress ? 'hand' : undefined}
      className={`thm-m-player-events-btn${className ? ` ${className}` : ''}`}
      data-type={type}
    >
      {/* 24 tall: a 36 hit area around it (HIG minimum 28) */}
      {onPress && <span className="thm-m-hit" aria-hidden />}
      <Icon name="chevron-right" size={12} />
      <span>{text}</span>
      {type === 'last-event' && (
        <>
          <bdi dir="ltr" className="thm-m-player-events-btn__minute">{minute}</bdi>
          {showClubLogo && clubLogo && <img className="thm-m-player-events-btn__logo" src={clubLogo} alt="" />}
        </>
      )}
    </Glass>
  )
}

export type PlayerFooterType = 'video' | 'live' | 'probe'

export interface PlayerFooterProps extends HTMLAttributes<HTMLDivElement> {
  /** Video (VOD bar), Live, or Probe (a match: events button over a marked timeline). */
  type?: PlayerFooterType
  progress?: Omit<PlayerProgressBarProps, 'type'> & { type?: PlayerProgressType }
  settings?: PlayerSettingsBarProps
  events?: PlayerEventsButtonProps
}

const FOOTER_PROGRESS: Record<PlayerFooterType, PlayerProgressType> = { video: 'default', live: 'live', probe: 'probe' }
const FOOTER_SETTINGS: Record<PlayerFooterType, PlayerSettingsType> = { video: 'vod', live: 'live', probe: 'live' }

/** _Player / Footer (4677:308): the progress bar over the settings bar, 12 apart; Probe adds the events button above (80 tall). */
export function PlayerFooter({ type = 'video', progress, settings, events, className, ...rest }: PlayerFooterProps) {
  return (
    <div {...rest} className={`thm-m-player-footer${className ? ` ${className}` : ''}`} data-type={type}>
      {type === 'probe' && (
        <div className="thm-m-player-footer__accessory">
          <PlayerEventsButton {...events} />
        </div>
      )}
      <PlayerProgressBar type={FOOTER_PROGRESS[type]} {...progress} />
      <PlayerSettingsBar type={FOOTER_SETTINGS[type]} {...settings} />
    </div>
  )
}
