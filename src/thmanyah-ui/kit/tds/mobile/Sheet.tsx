import type { ReactNode } from 'react'
import { Icon, type IconName } from '../../parts/Icon'
import { press } from '../press'
import { Glass } from './LiquidGlass'
import { Button } from './Controls'
import { IllustrationBeNice } from './Illustration'
import './Sheet.css'

// 􀽺 Sheet (Figma 5vngUY5fk3Vppg8vlkDLQy, page 3278:19): the Sheet set
// (3552:9657, iPhone and iPad), Sheet - iPhone Duo (4058:9960), the sheet
// toolbars (3489:796, 3556:8168), _Sheet Message (3550:7493), _Overlay
// (3502:3452) and _Close Button - Sheet (4298:6622).

export type ScrimLevel = 20 | 45 | 65 | 80

/**
 * TDS `_Overlay` (3502:3452): black over the whole screen. The library's
 * component is 65%; every Sheet and Alert overrides it to 45%
 * (alpha-black-45). Fades with `open`; `onPress` makes it dismiss.
 */
export function Scrim({ level = 45, open = true, onPress }: { level?: ScrimLevel; open?: boolean; onPress?: () => void }) {
  return <span className="thm-m-scrim" data-level={level} data-open={open || undefined} aria-hidden={!onPress} {...(open ? press(onPress, 'إغلاق') : {})} />
}

/** The sheet grabber: a 36 × 5 bar, #333 added (plus-lighter), 5 down a 16 strip. `onPress` closes the sheet. */
export function Grabber({ onPress }: { onPress?: () => void }) {
  return (
    <span className="thm-m-grabber" data-target="grabber" data-cursor="hand" {...press(onPress, 'إغلاق')}>
      <span className="thm-m-grabber__bar" />
    </span>
  )
}

// ---- buttons -------------------------------------------------------------

export type SheetDevice = 'iphone' | 'ipad' | 'duo'

/**
 * `_Toolbar Button` (Hierarchy Tertiary, Type Icon, Glass): a 44 glass
 * circle (48 on iPhone Duo) with a 24 glyph at 75%. The toolbar's Leading
 * and Trailing slots hold these.
 */
export function SheetToolbarButton({ icon, label, onPress, device = 'iphone' }: { icon: IconName; label: string; onPress?: () => void; device?: SheetDevice }) {
  return (
    <Glass as="span" material="control" className="thm-m-stbtn" data-device={device === 'duo' ? 'duo' : undefined} data-cursor="hand" aria-label={label} {...press(onPress, label)}>
      <Icon name={icon} size={24} />
    </Glass>
  )
}

/**
 * `_Close Button - Sheet` (4298:6622): 44. Glass=true is the toolbar's glass
 * button with the close glyph; Glass=false a flat disc, #787880 at 16%
 * added over the sheet. `tone="message"` is the Sheet Message's own close,
 * the same disc at 32%.
 */
export function SheetCloseButton({ glass, onPress, tone, device = 'iphone', label = 'إغلاق' }: { glass?: boolean; onPress?: () => void; tone?: 'message'; device?: SheetDevice; label?: string }) {
  if (glass) return <SheetToolbarButton icon="close" label={label} onPress={onPress} device={device} />
  return (
    <span className="thm-m-sclose" data-tone={tone} data-cursor="hand" data-target="sheet-close" aria-label={label} {...press(onPress, label)}>
      <Icon name="close" size={24} />
    </span>
  )
}

// ---- toolbar -------------------------------------------------------------

export interface SheetToolbarProps {
  /** Inline: the title centred at Title/md 16/20. Leading: the title at the start (the right in Arabic) at 18/22, no leading slot. */
  style?: 'inline' | 'leading'
  /** iPhone Duo's toolbar: 74 tall, 48 buttons. */
  device?: SheetDevice
  title?: ReactNode
  showTitle?: boolean
  showGrabber?: boolean
  onGrabber?: () => void
  /** The Leading slot, at the start (the right in Arabic): usually one SheetToolbarButton. */
  leading?: ReactNode
  showLeading?: boolean
  /** The Trailing slot, at the end (the left in Arabic). */
  trailing?: ReactNode
  showTrailing?: boolean
  /** Show Close: a glass close at the very end. Given `onClose`, it shows. */
  showClose?: boolean
  onClose?: () => void
  /** The close as the flat disc (`_Close Button - Sheet` Glass=false). */
  flatClose?: boolean
}

/**
 * `_Toolbar - Sheet - iPhone` (3489:796) and `- iPhone Duo` (3556:8168):
 * the grabber strip (16), then a row 16 to the sides with gap 24: the
 * Leading slot at the start, the title, the Trailing slot and the close at
 * the end; 10 below. 70 tall (74 on Duo, whose row is 48).
 */
export function SheetToolbar({
  style = 'inline', device = 'iphone', title, showTitle = true, showGrabber = true, onGrabber,
  leading, showLeading = true, trailing, showTrailing = true, showClose, onClose, flatClose,
}: SheetToolbarProps) {
  const close = (showClose ?? !!onClose) && <SheetCloseButton glass={!flatClose} onPress={onClose} device={device} />
  const lead = style === 'inline' && showLeading && leading
  return (
    <div className="thm-m-stb" data-style={style} data-device={device === 'duo' ? 'duo' : undefined}>
      {showGrabber && <Grabber onPress={onGrabber} />}
      <div className="thm-m-stb__row">
        <span className="thm-m-stb__side">{lead}</span>
        {showTitle && title && <span className="thm-m-stb__title">{title}</span>}
        <span className="thm-m-stb__side" data-end="">
          {showTrailing && trailing}
          {close}
        </span>
      </div>
    </div>
  )
}

export interface SheetTopProps {
  grabber?: boolean
  onGrabber?: () => void
  title?: ReactNode
  /** Title-left style: the title at the start (the right in Arabic). The library's Leading style. */
  titleStart?: boolean
  /** A glass button at the start (the right in Arabic). */
  leading?: ReactNode
  /** Draws the close at the end (the left in Arabic). */
  onClose?: () => void
  /** The close as a flat 16% disc instead of glass. */
  flatClose?: boolean
  /** Other trailing buttons, before the close. */
  trailing?: ReactNode
}

/**
 * The sheet's top (kept for existing screens): `SheetToolbar` under its
 * older names. With the grabber off it keeps the 16 strip, as before.
 */
export function SheetTop({ grabber = true, onGrabber, title, titleStart, leading, onClose, flatClose, trailing }: SheetTopProps) {
  return (
    <>
      {!grabber && <span className="thm-m-stb__gap" />}
      <SheetToolbar style={titleStart ? 'leading' : 'inline'} title={title} showGrabber={grabber} onGrabber={onGrabber} leading={leading} trailing={trailing} onClose={onClose} flatClose={flatClose} />
    </>
  )
}

// ---- the sheet -----------------------------------------------------------

/** The library's Sheet Style: Medium, Message, Full Screen, Full Screen · Stacked. */
export type SheetStyle = 'medium' | 'message' | 'full-screen' | 'stacked'

export interface SheetProps {
  open: boolean
  /** The scrim pressed: close. */
  onClose?: () => void
  /**
   * Medium: a Liquid Glass (Large) card 8 in from the sides and bottom, 32
   * corners. Message: the same card holding a Sheet Message. Full Screen:
   * a solid #1c1c1e sheet 64 from the top, 32 top corners. Stacked: that
   * sheet over a dimmed page 16 in, 10 higher.
   */
  style?: SheetStyle
  /** iPhone (393), iPad (a centred 540 card), iPhone Duo (outer 466). */
  device?: SheetDevice
  /** iPhone landscape: a 300 card (Message 352) centred, 18 above the bottom; md buttons. */
  orientation?: 'portrait' | 'landscape'
  /** Older names: bottom → medium, full → full-screen (stacked → stacked), floating → message, inspector → medium. */
  variant?: 'bottom' | 'full' | 'floating' | 'inspector'
  scrim?: ScrimLevel
  /** Older name for style="stacked" with variant="full". */
  stacked?: boolean
  /** Full Screen as glass instead of the solid #1c1c1e. (Medium and Message are always glass.) */
  glass?: boolean
  /** Card width override, in points. */
  width?: number
  /** The Header slot (a SheetToolbar, or a Grabber for Message). */
  header?: ReactNode
  showHeader?: boolean
  /** The Actions Area (a SheetActions). */
  actions?: ReactNode
  showActions?: boolean
  children?: ReactNode
  label?: string
}

const FROM_VARIANT: Record<NonNullable<SheetProps['variant']>, SheetStyle> = { bottom: 'medium', full: 'full-screen', floating: 'message', inspector: 'medium' }

/**
 * TDS Sheet (3552:9657, Duo 4058:9960) over its parent (place it inside the
 * screen): the 45% overlay, then the surface, a column with gap 8 (16 for
 * Message, 10 in landscape) and 16 below: Header, Content, Actions Area.
 * Always mounted so it can animate; `open` drives it (rising from the
 * bottom with iOS's curve; on iPad it rises and fades in the middle).
 */
export function Sheet({ open, onClose, style, device = 'iphone', orientation = 'portrait', variant = 'bottom', scrim = 45, stacked, glass, width, header, showHeader = true, actions, showActions = true, children, label }: SheetProps) {
  const s: SheetStyle = style ?? (variant === 'full' && stacked ? 'stacked' : FROM_VARIANT[variant])
  const full = s === 'full-screen' || s === 'stacked'
  const land = !full && device === 'iphone' && orientation === 'landscape'
  const body = (
    <>
      {showHeader && header}
      {children}
      {showActions && actions}
    </>
  )
  return (
    <div className="thm-m-sheetwrap" data-open={open || undefined} aria-hidden={!open}>
      <Scrim level={scrim} open={open} onPress={onClose} />
      {s === 'stacked' && <span className="thm-m-sheet__behind" aria-hidden />}
      <div
        className="thm-m-sheet"
        data-style={s}
        data-device={device}
        data-orientation={land ? 'landscape' : undefined}
        role="dialog"
        aria-modal={open}
        aria-label={label}
        style={width ? { width } : undefined}
      >
        {full && !glass ? (
          <div className="thm-m-sheet__surface">{body}</div>
        ) : (
          <Glass material="large" radius={38} className="thm-m-sheet__surface" data-flat={full || undefined}>{body}</Glass>
        )}
      </div>
    </div>
  )
}

/** The sheet's Content slot: 16 to the sides, gap 16. Fills the height in Full Screen. */
export function SheetContent({ children, className }: { children?: ReactNode; className?: string }) {
  return <div className={`thm-m-sheet__content${className ? ` ${className}` : ''}`}>{children}</div>
}

export interface SheetActionsProps {
  primary: ReactNode
  secondary?: ReactNode
  onPrimary?: () => void
  onSecondary?: () => void
  /** Fill=Yes: both full width (white over grey, the library's Button Group). Fill=No: a hug-width white pill over a ghost text button. */
  fill?: boolean
  /** lg 44 (portrait), md 36 (iPhone landscape). */
  size?: 'lg' | 'md'
  /** A 12/16 line at 75%, centred, above the buttons (legal text). */
  description?: ReactNode
  /** A fade from transparent to the sheet above the buttons, for content that scrolls under. */
  fade?: boolean
}

/**
 * The sheet's Actions Area: 16 to the sides, a vertical Button Group (gap
 * 8): the white Secondary pill over the grey Tertiary.
 */
export function SheetActions({ primary, secondary, onPrimary, onSecondary, fill = true, size = 'lg', description, fade }: SheetActionsProps) {
  return (
    <div className="thm-m-sacts" data-fill={fill || undefined} data-fade={fade || undefined}>
      {description && <span className="thm-m-sacts__desc">{description}</span>}
      <Button hierarchy="secondary" size={size} block={fill} onPress={onPrimary} data-target="sheet-primary">{primary}</Button>
      {secondary && <Button hierarchy={fill ? 'tertiary' : 'ghost'} size={size} block={fill} onPress={onSecondary} data-target="sheet-secondary">{secondary}</Button>}
    </div>
  )
}

// ---- message -------------------------------------------------------------

export interface SheetMessageProps {
  /** Icon: a 56 disc at the start with the close across from it, text at the start. Illustration: a 120 illustration, centred. Custom: a media slot (96 tall by default), centred. */
  media?: 'icon' | 'illustration' | 'custom'
  /** The 32 glyph in the Icon media's disc. */
  icon?: IconName
  /** The Illustration media (Be Nice by default). */
  illustration?: ReactNode
  /** The Custom media slot (a 96 tall, 20-corner 12% placeholder by default). */
  custom?: ReactNode
  title: ReactNode
  description?: ReactNode
  showDescription?: boolean
  /** Show Close (Icon media): the flat 32% disc at the end. */
  showClose?: boolean
  onClose?: () => void
}

/**
 * TDS `_Sheet Message` (3550:7493), 345 wide: media, then (gap 20) the
 * title at Headline/md 20/24 over (gap 4) the description at 14/20 and 85%.
 */
export function SheetMessage({ media = 'icon', icon = 'bell', illustration, custom, title, description, showDescription = true, showClose = true, onClose }: SheetMessageProps) {
  return (
    <div className="thm-m-smsg" data-media={media}>
      {media === 'icon' ? (
        <div className="thm-m-smsg__head">
          <span className="thm-m-smsg__disc"><Icon name={icon} size={32} /></span>
          {showClose && <SheetCloseButton tone="message" onPress={onClose} />}
        </div>
      ) : media === 'illustration' ? (
        <div className="thm-m-smsg__art">{illustration ?? <IllustrationBeNice />}</div>
      ) : (
        <div className="thm-m-smsg__media">{custom ?? <span className="thm-m-smsg__placeholder" />}</div>
      )}
      <div className="thm-m-smsg__text">
        <span className="thm-m-smsg__title">{title}</span>
        {showDescription && description && <span className="thm-m-smsg__desc">{description}</span>}
      </div>
    </div>
  )
}

export interface MessageSheetProps {
  /** The 56 disc's 32 glyph. */
  icon?: IconName
  /** An illustration instead of the disc (the Illustration media, 120). */
  image?: ReactNode
  title: ReactNode
  description?: ReactNode
  primary?: ReactNode
  secondary?: ReactNode
  onPrimary?: () => void
  onSecondary?: () => void
  /** Draws the close at the end (the left in Arabic). */
  onClose?: () => void
}

/**
 * The content of a Message sheet, whole: the grabber, the Sheet Message in
 * its area (16 to the sides) and the actions. Put it in
 * `<Sheet style="message">` (or the older variant="floating").
 */
export function MessageSheet({ icon, image, title, description, primary, secondary, onPrimary, onSecondary, onClose }: MessageSheetProps) {
  return (
    <>
      <Grabber onPress={onClose} />
      <div className="thm-m-sheet__area">
        <SheetMessage media={image ? 'illustration' : 'icon'} icon={icon} illustration={image} title={title} description={description} showClose={!!onClose} onClose={onClose} />
      </div>
      {primary && <SheetActions primary={primary} secondary={secondary} onPrimary={onPrimary} onSecondary={onSecondary} />}
    </>
  )
}
