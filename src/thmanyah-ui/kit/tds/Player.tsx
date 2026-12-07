import { useRef, type HTMLAttributes, type PointerEvent, type ReactNode } from 'react'
import { Icon, type IconName } from '../parts/Icon'
import { PlaybackTag } from './OptionItem'
import { press } from './press'
import './Player.css'

/**
 * TDS progress rail: a 2px track at 40% with a 50% buffered layer, the white
 * played fill and a 12px white thumb. Media time runs left to right in
 * Arabic too, so the rail never mirrors. `at` and `buffered` are 0 to 1.
 * The thumb is the target `scrubber`.
 */
export function PlayerRail({ at, buffered = 1, onSeek }: { at: number; buffered?: number; /** Press or drag along the rail (0 to 1); the arrow keys step 5%. Makes it a real slider. */ onSeek?: (at: number) => void }) {
  const pct = (v: number) => `${Math.min(1, Math.max(0, v)) * 100}%`
  const dragging = useRef(false)
  const seekTo = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    onSeek?.(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)))
  }
  const live = onSeek
    ? {
        role: 'slider',
        tabIndex: 0,
        'aria-valuemin': 0,
        'aria-valuemax': 100,
        'aria-valuenow': Math.round(at * 100),
        'data-tap': '',
        onPointerDown: (e: PointerEvent<HTMLDivElement>) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); seekTo(e) },
        onPointerMove: (e: PointerEvent<HTMLDivElement>) => { if (dragging.current) seekTo(e) },
        onPointerUp: () => { dragging.current = false },
        onKeyDown: (e: { key: string; preventDefault: () => void }) => {
          if (e.key === 'ArrowRight') { e.preventDefault(); onSeek(Math.min(1, at + 0.05)) }
          if (e.key === 'ArrowLeft') { e.preventDefault(); onSeek(Math.max(0, at - 0.05)) }
        },
      }
    : {}
  return (
    <div className="thm-rail" dir="ltr" data-live={onSeek ? '' : undefined} {...live}>
      <span className="thm-rail__track">
        <span className="thm-rail__buffer" style={{ width: pct(buffered) }} />
        <span className="thm-rail__fill" style={{ width: pct(at) }} />
      </span>
      <span className="thm-rail__thumb" style={{ left: pct(at) }} data-target="scrubber" data-cursor="hand" />
    </div>
  )
}

export interface PlayerSetting {
  icon: IconName
  label: ReactNode
  /** The HDR tag before the quality setting. */
  hdr?: boolean
}

export interface PlayerBarProps extends HTMLAttributes<HTMLDivElement> {
  /** live: the red dot, «مباشر» and the time, no rail. behind: the white «للمباشر» pill, the rail. show: the rail and «elapsed / length». */
  mode?: 'live' | 'behind' | 'show'
  /** 0 to 1 along the rail. */
  at?: number
  time?: ReactNode
  settings?: PlayerSetting[]
  /** The end item: «المزيد», or «الحلقات» for a series. */
  more?: ReactNode
  moreIcon?: IconName
  onSeek?: (at: number) => void
  onSetting?: (index: number) => void
  onBackToLive?: () => void
  onMore?: () => void
}

/**
 * TDS Player bar: the rail over a settings row of the video player, 650
 * wide. The row keeps its ends in Arabic (live or the time on the left, «المزيد»
 * on the right, as on every player); only each setting reads right to left,
 * its icon leading on the right of its words. Settings are targets
 * `setting-<i>`.
 */
export function PlayerBar({ mode = 'show', at = 0, time, settings = [], more = 'المزيد', moreIcon = 'library', onSeek, onSetting, onBackToLive, onMore, className, ...rest }: PlayerBarProps) {
  return (
    <div {...rest} className={`thm-pbar${className ? ` ${className}` : ''}`}>
      {mode !== 'live' && <PlayerRail at={at} onSeek={onSeek} />}
      <div className="thm-pbar__row" dir="ltr">
        <div className="thm-pbar__start">
          {mode === 'behind' ? (
            <span className="thm-pbar__back" dir="rtl" data-target="back-to-live" data-cursor="hand" {...press(onBackToLive)}>
              <Icon name="back" size={14} />
              للمباشر
            </span>
          ) : mode === 'live' ? (
            <span className="thm-pbar__live" dir="rtl">
              <span className="thm-pbar__dot" />
              مباشر
            </span>
          ) : null}
          {time && <span className="thm-pbar__time">{time}</span>}
        </div>
        <div className="thm-pbar__settings">
          {settings.map((s, i) => (
            <span key={i} className="thm-pbar__item" dir="rtl" data-target={`setting-${i}`} data-cursor="hand" {...press(onSetting ? () => onSetting(i) : undefined)}>
              <Icon name={s.icon} size={20} />
              {s.label}
              {s.hdr && <PlaybackTag>HDR</PlaybackTag>}
            </span>
          ))}
        </div>
        <div className="thm-pbar__end">
          <span className="thm-pbar__item" dir="rtl" data-target="player-more" data-cursor="hand" {...press(onMore)}>
            <Icon name={moreIcon} size={20} />
            {more}
          </span>
        </div>
      </div>
    </div>
  )
}

/**
 * TDS Playback Controls: rewind 15, play or pause, forward 15, white glyphs
 * at 32, 48, 32 with 64 between, no containers. Media glyphs never mirror.
 */
export function PlaybackControls({ playing = true, onPlayPause, onRewind, onForward }: { playing?: boolean; onPlayPause?: () => void; onRewind?: () => void; onForward?: () => void }) {
  return (
    <div className="thm-transport" dir="ltr">
      <span data-target="rewind" data-cursor="hand" {...press(onRewind, 'رجوع 15 ثانية')}><Icon name="rewind-15" size={32} /></span>
      <span data-target="play" data-cursor="hand" {...press(onPlayPause, playing ? 'إيقاف مؤقت' : 'تشغيل')}><Icon name={playing ? 'pause' : 'play'} filled={!playing} size={48} /></span>
      <span data-target="forward" data-cursor="hand" {...press(onForward, 'تقديم 15 ثانية')}><Icon name="forward-15" size={32} /></span>
    </div>
  )
}

/**
 * TDS Player Header: the title at the start (a back chevron, the green seal
 * when it needs a plan, the title), the actions at the end: close,
 * picture in picture, AirPlay at 24.
 */
export function PlayerHeader({ title, subscription, actions = ['close', 'pip-minimize', 'airplay'], onBack, onAction }: { title: ReactNode; subscription?: boolean; actions?: IconName[]; onBack?: () => void; onAction?: (action: IconName) => void }) {
  return (
    <div className="thm-phead">
      <span className="thm-phead__title">
        <span className="thm-phead__back" {...press(onBack, 'رجوع')}><Icon name="chevron-right" size={18} /></span>
        {subscription && <Icon name="subscription-basic" size={16} />}
        <span>{title}</span>
      </span>
      <span className="thm-phead__actions">
        {actions.map((a) => <span key={a} data-target={`player-${a}`} data-cursor="hand" {...press(onAction ? () => onAction(a) : undefined, a)}><Icon name={a} size={24} /></span>)}
      </span>
    </div>
  )
}

/** TDS Subtitles: a black 50% box, 8px corners, 16/24 white, centered, two lines at most. */
export function Caption({ children }: { children: ReactNode }) {
  return (
    <div className="thm-caption">
      <span className="thm-caption__box">{children}</span>
    </div>
  )
}
