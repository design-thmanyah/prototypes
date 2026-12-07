import type { CSSProperties, HTMLAttributes, ReactNode } from 'react'
import { Icon, type IconName } from '../../parts/Icon'
import { press } from '../press'
import { Glass } from './LiquidGlass'
import { Button } from './Controls'
import { PlayerFooter, PlayerProgressBar, PlayerSettingsBar, type PlayerEventsButtonProps, type PlayerProgressBarProps, type PlayerSettingsBarProps } from './PlayerBar'
import { PlayerEventPreview, PlayerEventsPanel, type PlayerEventPreviewProps, type PlayerPanelItem } from './PlayerEvents'
import './tokens.css'
import './Player.css'

// The iOS player, from the Mobile Library's 􀊙 Player page (4556:14605):
// Player 4678:948 (landscape, 852×393), Player - Portrait 4693:1053
// (393×222), and the parts they are built from: _Player / Header 4676:93,
// _Player / Controls 4676:130, _Player / Center Message 4691:9830. The
// timeline and bars are in PlayerBar.tsx, the events in PlayerEvents.tsx.
// Arabic geometry. The transport (rewind, play, forward) and the timeline
// keep their media direction in Arabic: they never mirror.

/* ---- _Player / Header -------------------------------------------------- */

export type PlayerHeaderType = 'default' | 'expanded' | 'skip' | 'inline'

export interface PlayerHeaderBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Default (landscape: title, AirPlay, PiP, close), Expanded (a sheet's title over a collapse arrow), Skip (skip the intro, close), Inline (portrait: close, share, cast, PiP). */
  type?: PlayerHeaderType
  title?: ReactNode
  showTitle?: boolean
  showChevron?: boolean
  showAirPlay?: boolean
  showPictureInPicture?: boolean
  showCast?: boolean
  showShare?: boolean
  /** The Skip pill's words. */
  skipLabel?: ReactNode
  onTitle?: () => void
  onClose?: () => void
  onAirPlay?: () => void
  onPictureInPicture?: () => void
  onCast?: () => void
  onShare?: () => void
  onCollapse?: () => void
  onSkip?: () => void
}

function Tool({ icon, label, onPress, size = 24 }: { icon: IconName; label: string; onPress?: () => void; size?: number }) {
  return (
    <span className="thm-m-player-tool" data-cursor={onPress ? 'hand' : undefined} {...press(onPress, label)} aria-label={label}>
      <Icon name={icon} size={size} />
    </span>
  )
}

/**
 * _Player / Header (4676:93): 44 tall. In Arabic the title and its chevron
 * sit at the right, the tools at the left (close outermost).
 */
export function PlayerHeaderBar({
  type = 'default', title, showTitle = true, showChevron = true, showAirPlay = true, showPictureInPicture = true, showCast = true, showShare = true,
  skipLabel = 'مشاهدة الشارة', onTitle, onClose, onAirPlay, onPictureInPicture, onCast, onShare, onCollapse, onSkip, className, ...rest
}: PlayerHeaderBarProps) {
  const cls = `thm-m-player-head${className ? ` ${className}` : ''}`
  if (type === 'expanded') {
    return (
      <div {...rest} className={cls} data-type={type}>
        <span className="thm-m-player-head__title">{title ?? 'المزيد'}</span>
        <Tool icon="arrow-down" label="إخفاء" onPress={onCollapse} />
      </div>
    )
  }
  if (type === 'skip') {
    return (
      <div {...rest} className={cls} data-type={type}>
        <Tool icon="close" label="إغلاق" onPress={onClose} />
        <Glass as="span" material="control" variant="clear" tint="white-12" className="thm-m-player-head__skip" data-cursor={onSkip ? 'hand' : undefined} {...press(onSkip)}>
          {skipLabel}
        </Glass>
      </div>
    )
  }
  if (type === 'inline') {
    return (
      <div {...rest} className={cls} data-type={type}>
        <Tool icon="close" label="إغلاق" onPress={onClose} />
        <span className="thm-m-player-head__tools">
          {showShare && <Tool icon="share" label="مشاركة" onPress={onShare} />}
          {showCast && <Tool icon="cast" label="عرض على التلفاز" onPress={onCast} />}
          {showPictureInPicture && <Tool icon="pip-minimize" label="صورة داخل صورة" onPress={onPictureInPicture} />}
        </span>
      </div>
    )
  }
  return (
    <div {...rest} className={cls} data-type={type}>
      {showTitle ? (
        <span className="thm-m-player-head__title" data-cursor={onTitle ? 'hand' : undefined} {...press(onTitle)}>
          <span>{title ?? 'مباراة الاتحاد والشباب'}</span>
          {showChevron && <Icon name="chevron-right" size={16} />}
        </span>
      ) : (
        <span />
      )}
      <span className="thm-m-player-head__tools">
        {showAirPlay && <Tool icon="airplay" label="AirPlay" onPress={onAirPlay} />}
        {showPictureInPicture && <Tool icon="pip-minimize" label="صورة داخل صورة" onPress={onPictureInPicture} />}
        <Tool icon="close" label="إغلاق" onPress={onClose} />
      </span>
    </div>
  )
}

/* ---- _Player / Controls ------------------------------------------------ */

export type PlayerControlsState = 'playing' | 'paused' | 'ended'

export interface PlayerControlsProps extends HTMLAttributes<HTMLDivElement> {
  /** Playing shows pause; Paused shows play; Ended shows replay. */
  state?: PlayerControlsState
  /** The ±15 buttons either side. */
  showSeek?: boolean
  /** Play, pause or replay (by state). */
  onPrimary?: () => void
  onRewind?: () => void
  onForward?: () => void
}

/** _Player / Controls (4676:130): 240×48, rewind 15 (32), the 48 primary, forward 15 (32), 64 apart. Left to right in every language. */
export function PlayerControls({ state = 'playing', showSeek = true, onPrimary, onRewind, onForward, className, ...rest }: PlayerControlsProps) {
  const primary: { icon: IconName; label: string } =
    state === 'playing' ? { icon: 'pause', label: 'إيقاف مؤقت' } : state === 'paused' ? { icon: 'play-fill', label: 'تشغيل' } : { icon: 'rewatch', label: 'إعادة' }
  return (
    <div {...rest} dir="ltr" className={`thm-m-player-controls${className ? ` ${className}` : ''}`} data-state={state} data-seek={showSeek || undefined}>
      {showSeek && <Tool icon="rewind-15" label="رجوع ١٥ ثانية" onPress={onRewind} size={32} />}
      <span className="thm-m-player-controls__primary" data-cursor={onPrimary ? 'hand' : undefined} {...press(onPrimary, primary.label)}>
        <Icon name={primary.icon} size={48} />
      </span>
      {showSeek && <Tool icon="forward-15" label="تقديم ١٥ ثانية" onPress={onForward} size={32} />}
    </div>
  )
}

/* ---- _Player / Center Message ----------------------------------------- */

export type PlayerCenterMessageType = 'casting' | 'replay'

export interface PlayerCenterMessageProps extends HTMLAttributes<HTMLDivElement> {
  /** Casting (on the TV, with a stop pill) or Replay (the video ended). */
  type?: PlayerCenterMessageType
  message?: ReactNode
  stopLabel?: ReactNode
  onStop?: () => void
  onReplay?: () => void
}

/** _Player / Center Message (4691:9830): a 48 glyph over a 14/20 line, 8 apart; Casting adds a 32 tertiary glass pill. */
export function PlayerCenterMessage({ type = 'casting', message, stopLabel = 'إيقاف العرض', onStop, onReplay, className, ...rest }: PlayerCenterMessageProps) {
  const text = message ?? (type === 'casting' ? 'يتم العرض على التلفاز' : 'إعادة')
  return (
    <div {...rest} className={`thm-m-player-message${className ? ` ${className}` : ''}`} data-type={type}>
      <span className="thm-m-player-message__icon" data-cursor={type === 'replay' && onReplay ? 'hand' : undefined} {...press(type === 'replay' ? onReplay : undefined, 'إعادة')}>
        <Icon name={type === 'casting' ? 'cast' : 'rewatch'} size={48} />
      </span>
      <span className="thm-m-player-message__text">{text}</span>
      {type === 'casting' && (
        <Button hierarchy="tertiary" size="sm" glass glassVariant="clear" onPress={onStop} className="thm-m-player-message__stop">
          {stopLabel}
        </Button>
      )}
    </div>
  )
}

/* ---- Media -------------------------------------------------------------- */

function Media({ media, className, style }: { media?: ReactNode; className: string; style?: CSSProperties }) {
  return (
    <div className={className} style={style}>
      {typeof media === 'string' ? <img data-glass-art="" src={media} alt="" /> : media}
    </div>
  )
}

/* ---- Player (landscape) ------------------------------------------------- */

export type MobilePlayerType = 'video' | 'live' | 'probe' | 'probe-events'

export interface MobilePlayerProps extends HTMLAttributes<HTMLDivElement> {
  /** Video (VOD), Live, Probe (a match with events on the timeline) or Probe · Events (the events panel open). */
  type?: MobilePlayerType
  /** The frame: an image URL or your own node (a <video>). A 20% white plate without one. */
  media?: ReactNode
  /** Header, transport, footer and the scrim. Off: the picture alone. */
  showControls?: boolean
  /** Probe: the preview over a marker. */
  showEventPreview?: boolean
  showOverlay?: boolean
  /** The Overlay slot: anything over the picture (a poll, a sheet). */
  overlay?: ReactNode
  /** Transport state. */
  state?: PlayerControlsState
  header?: PlayerHeaderBarProps
  progress?: PlayerProgressBarProps
  settings?: PlayerSettingsBarProps
  eventsButton?: PlayerEventsButtonProps
  /** Event Preview, and where on the timeline (0 to 1) it stands; by default over the third marker. */
  preview?: PlayerEventPreviewProps & { at?: number }
  /** Probe · Events: the panel's rows. */
  events?: PlayerPanelItem[]
  activeEvent?: number
  onEvent?: (index: number) => void
  onClosePanel?: () => void
  onPrimary?: () => void
  onRewind?: () => void
  onForward?: () => void
  /** Tap the picture (show or hide the controls). */
  onMediaPress?: () => void
}

/**
 * Player (4678:948): 852×393, the iPhone held sideways. A 16:9 picture
 * (698×393) on black under a 40% scrim; the header 12 from the top, the
 * transport centred, the footer 20 from the bottom, all 48 in from the sides.
 * Probe · Events opens the 320 events panel at the right and shrinks the
 * picture to 484×272 beside it.
 */
export function MobilePlayer({
  type = 'video', media, showControls = true, showEventPreview = false, showOverlay = false, overlay, state = 'playing',
  header, progress, settings, eventsButton, preview, events = [], activeEvent, onEvent, onClosePanel, onPrimary, onRewind, onForward, onMediaPress,
  className, ...rest
}: MobilePlayerProps) {
  const transport = <PlayerControls state={state} onPrimary={onPrimary} onRewind={onRewind} onForward={onForward} className="thm-m-player__controls" />
  if (type === 'probe-events') {
    return (
      <div {...rest} className={`thm-m-player${className ? ` ${className}` : ''}`} data-type={type}>
        <PlayerEventsPanel className="thm-m-player__panel" events={events} active={activeEvent} onEvent={onEvent} onClose={onClosePanel} />
        <div className="thm-m-player__stage" {...(onMediaPress ? { onClick: (e) => e.target === e.currentTarget && onMediaPress() } : {})}>
          <Media media={media} className="thm-m-player__media" />
          {showControls && <span className="thm-m-player__scrim" />}
          {showControls && transport}
        </div>
        {showOverlay && <div className="thm-m-player__overlay">{overlay}</div>}
        {showControls && (
          <>
            <PlayerProgressBar type="probe" {...progress} className="thm-m-player__progress" />
            <span className="thm-m-player__airplay">
              <Tool icon="airplay" label="AirPlay" onPress={header?.onAirPlay} />
            </span>
          </>
        )}
      </div>
    )
  }
  const footer = type === 'probe' ? 'probe' : type
  const markers = progress?.markers ?? (type === 'probe' ? undefined : [])
  const at = preview?.at ?? 600 / 756
  return (
    <div {...rest} className={`thm-m-player${className ? ` ${className}` : ''}`} data-type={type} data-controls={showControls || undefined}>
      <Media media={media} className="thm-m-player__media" />
      {showControls && <span className="thm-m-player__scrim" />}
      {onMediaPress && <span className="thm-m-player__hit" onClick={onMediaPress} />}
      {showOverlay && <div className="thm-m-player__overlay">{overlay}</div>}
      {showControls && (
        <>
          <PlayerHeaderBar type="default" {...header} className="thm-m-player__header" />
          {transport}
          <PlayerFooter type={footer} progress={{ ...progress, markers }} settings={settings} events={eventsButton} className="thm-m-player__footer" />
        </>
      )}
      {showEventPreview && type === 'probe' && (
        <PlayerEventPreview {...preview} className="thm-m-player__preview" style={{ ['--at' as string]: at, ...preview?.style } as CSSProperties} />
      )}
    </div>
  )
}

/* ---- Player - Portrait ---------------------------------------------------- */

export type PlayerPortraitState = 'controls' | 'clean' | 'casting' | 'ended'

export interface PlayerPortraitProps extends HTMLAttributes<HTMLDivElement> {
  /** Controls (all chrome), Clean (the picture and its progress line), Casting, Ended. */
  state?: PlayerPortraitState
  media?: ReactNode
  showHeader?: boolean
  showControls?: boolean
  showSettingsBar?: boolean
  showProgressBar?: boolean
  showOverlay?: boolean
  overlay?: ReactNode
  /** Transport state (Controls). */
  playback?: PlayerControlsState
  header?: PlayerHeaderBarProps
  progress?: PlayerProgressBarProps
  settings?: PlayerSettingsBarProps
  message?: PlayerCenterMessageProps
  onPrimary?: () => void
  onRewind?: () => void
  onForward?: () => void
  onMediaPress?: () => void
}

/**
 * Player - Portrait (4693:1053): 393×222, inline at the top of a page. The
 * Inline header 2 from the top, the transport centred, the settings bar
 * (icons only, full screen) 16 in, and the progress bar on the bottom edge,
 * full width. Casting and Ended dim the picture to 25% under a center message.
 */
export function PlayerPortrait({
  state = 'controls', media, showHeader = true, showControls = true, showSettingsBar = true, showProgressBar = true, showOverlay = false, overlay,
  playback = 'playing', header, progress, settings, message, onPrimary, onRewind, onForward, onMediaPress, className, ...rest
}: PlayerPortraitProps) {
  const chrome = state === 'controls'
  return (
    <div {...rest} className={`thm-m-player-portrait${className ? ` ${className}` : ''}`} data-state={state}>
      <Media media={media} className="thm-m-player-portrait__media" />
      {state !== 'clean' && <span className="thm-m-player-portrait__scrim" />}
      {onMediaPress && <span className="thm-m-player__hit" onClick={onMediaPress} />}
      {showOverlay && <div className="thm-m-player__overlay">{overlay}</div>}
      {chrome && showHeader && <PlayerHeaderBar type="inline" {...header} className="thm-m-player-portrait__header" />}
      {chrome && showControls && <PlayerControls state={playback} onPrimary={onPrimary} onRewind={onRewind} onForward={onForward} className="thm-m-player-portrait__controls" />}
      {chrome && showSettingsBar && (
        <PlayerSettingsBar type="live" showLabels={false} showMore={false} showAudio={false} showFullScreen {...settings} className="thm-m-player-portrait__settings" />
      )}
      {(state === 'casting' || state === 'ended') && (
        <PlayerCenterMessage type={state === 'casting' ? 'casting' : 'replay'} {...message} className="thm-m-player-portrait__message" />
      )}
      {showProgressBar && <PlayerProgressBar type={chrome ? 'live' : 'default'} value={chrome ? undefined : 1} {...progress} className="thm-m-player-portrait__progress" />}
    </div>
  )
}
