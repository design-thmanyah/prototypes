import type { CSSProperties, ReactNode } from 'react'
import { Icon } from '../../kit'
import './art.css'

// The feature art for the thumbnail list: small scenes, not icons.
//
// Each is a match as the broadcast shows it, drawn rather than filmed (the
// grass in its mowing stripes, the stand and its boards, the floodlit air,
// a few players), with one real part of the Thmanyah player laid over it in
// the house glass: the quality badge, the commentary menu, the events rail,
// the «للمباشر» pill. The art is the product, cropped close.
//
// Built on a 224 × 140 canvas and drawn at half size, so every edge lands on
// a device pixel. Each scene has one slow motion (feature-list.css, .tfa-*);
// reduced motion and unavailable features hold the resting frame.

type Cam = 'broadcast' | 'top'
type Player = { x: number; y: number; kit: 'home' | 'away' }

// Where the players stand, in percent of the frame (broadcast camera)
const SQUAD: Player[] = [
  { x: 22, y: 62, kit: 'home' }, { x: 36, y: 54, kit: 'away' }, { x: 47, y: 70, kit: 'home' },
  { x: 58, y: 58, kit: 'away' }, { x: 71, y: 66, kit: 'home' }, { x: 83, y: 55, kit: 'away' },
]

/** A match on screen. `broadcast`: the main camera, the stand at the top and
 *  the grass running away from it. `top`: the tactical camera, straight down. */
export function Pitch({ cam = 'broadcast', players = SQUAD, ball = [52, 64], className, style }: { cam?: Cam; players?: Player[]; ball?: [number, number]; className?: string; style?: CSSProperties }) {
  return (
    <span className={`tfa-pitch${className ? ` ${className}` : ''}`} data-cam={cam} style={style}>
      {cam === 'broadcast' && <span className="tfa-stand"><span className="tfa-boards" /></span>}
      <span className="tfa-plane">
        <svg viewBox="0 0 105 68" preserveAspectRatio="none" className="tfa-lines">
          <g fill="none" stroke="#fff" strokeWidth={1} vectorEffect="non-scaling-stroke">
            <rect x={0.5} y={0.5} width={104} height={67} vectorEffect="non-scaling-stroke" />
            <line x1={52.5} y1={0} x2={52.5} y2={68} vectorEffect="non-scaling-stroke" />
            <ellipse cx={52.5} cy={34} rx={9.15} ry={9.15} vectorEffect="non-scaling-stroke" />
            <rect x={0.5} y={13.85} width={16.5} height={40.3} vectorEffect="non-scaling-stroke" />
            <rect x={88} y={13.85} width={16.5} height={40.3} vectorEffect="non-scaling-stroke" />
            <rect x={0.5} y={24.85} width={5.5} height={18.3} vectorEffect="non-scaling-stroke" />
            <rect x={99} y={24.85} width={5.5} height={18.3} vectorEffect="non-scaling-stroke" />
          </g>
        </svg>
      </span>
      {players.map((p, i) => (
        <span key={i} className="tfa-player" data-kit={p.kit} style={{ left: `${p.x}%`, top: `${p.y}%`, ['--d' as string]: cam === 'top' ? 1 : (0.55 + (p.y - 40) / 45).toFixed(2) }} />
      ))}
      <span className="tfa-ball" style={{ left: `${ball[0]}%`, top: `${ball[1]}%` }} />
      <span className="tfa-air" />
    </span>
  )
}

const Frame = ({ id, children }: { id: string; children: ReactNode }) => (
  <span className="tfa" data-id={id} aria-hidden>
    <span className="tfa-canvas">{children}</span>
  </span>
)

export function Art({ id }: { id: string }) {
  return (
    <Frame id={id}>
      {id === '4k' && <K4 />}
      {id === 'hdr' && <Hdr />}
      {id === 'voice' && <Voice />}
      {id === 'events' && <Events />}
      {id === 'rewind' && <Rewind />}
      {id === 'devices' && <Devices />}
      {id === 'multi' && <Multi />}
    </Frame>
  )
}

// 4K: the same frame twice. Past the seam it is soft and blocky, as a low
// quality stream looks; before it, sharp. The seam drifts across; the house
// badge rides the sharp side.
function K4() {
  return (
    <>
      <Pitch />
      <span className="tfa-k4__low"><Pitch /><span className="tfa-k4__grid" /></span>
      <span className="tfa-seam"><i /></span>
      <span className="tfa-chip tfa-k4__badge"><span className="tfa-badge">4K</span></span>
    </>
  )
}

// HDR: a night match. The floodlights come up from flat to their full range
// and the grass takes the light; the HDR tag the player shows sits in the corner.
function Hdr() {
  return (
    <>
      <Pitch className="tfa-hdr__pitch" />
      <span className="tfa-hdr__lights">
        <i style={{ left: '14%' }} /><i style={{ left: '50%' }} /><i style={{ left: '86%' }} />
      </span>
      <span className="tfa-hdr__pool" />
      <span className="tfa-chip tfa-hdr__tag"><span className="tfa-tag">HDR</span></span>
    </>
  )
}

// Commentary: the player's own «صوت المعلق» menu, close up and cropped by the
// frame, his voice ticked. The tick moves between the two voices.
function Voice() {
  return (
    <>
      <Pitch />
      <span className="tfa-scrim" data-side="start" />
      <span className="tfa-glass tfa-menu" dir="rtl">
        <span className="tfa-menu__title"><Icon name="mic" size={16} />صوت المعلق</span>
        <span className="tfa-menu__row tfa-menu__row--a">فارس عوض<Icon name="check" size={20} /></span>
        <span className="tfa-menu__row tfa-menu__row--b">صوت الملعب<Icon name="check" size={20} /></span>
      </span>
    </>
  )
}

// Events: the player rail with his match's moments on it. The playhead runs
// left to right, as the player does; each moment lifts as it is passed.
const MOMENTS: { at: number; kind: 'goal' | 'card' | 'chance' }[] = [
  { at: 18, kind: 'goal' }, { at: 41, kind: 'chance' }, { at: 63, kind: 'card' }, { at: 84, kind: 'goal' },
]
function Events() {
  return (
    <>
      <Pitch ball={[66, 58]} />
      <span className="tfa-scrim" data-side="bottom" />
      <span className="tfa-rail" dir="ltr">
        <span className="tfa-rail__track"><span className="tfa-rail__fill tfa-events__fill" /></span>
        {MOMENTS.map((m, i) => (
          <span key={i} className="tfa-moment" data-kind={m.kind} style={{ left: `${m.at}%`, animationDelay: `${(m.at / 100) * 4}s` }}>
            {m.kind === 'goal' ? <Icon name="goal" size={14} /> : <i />}
          </span>
        ))}
      </span>
    </>
  )
}

// Rewind: the 15-second button in the glass, and under it the rail behind
// live with the white «للمباشر» pill. The playhead steps back, then catches up.
function Rewind() {
  return (
    <>
      <Pitch ball={[40, 60]} />
      <span className="tfa-scrim" data-side="bottom" />
      <span className="tfa-glass tfa-rw__btn"><Icon name="rewind-15" size={30} /></span>
      <span className="tfa-rail tfa-rw__rail" dir="ltr">
        <span className="tfa-rail__track"><span className="tfa-rail__fill tfa-rw__fill" /></span>
        <span className="tfa-rw__live" dir="rtl"><Icon name="back" size={12} />للمباشر</span>
      </span>
    </>
  )
}

// Two devices: the television in the dark and the phone on its side in front
// of it, the same match on both, both lighting the room
function Devices() {
  return (
    <>
      <span className="tfa-room" />
      <span className="tfa-tv">
        <span className="tfa-screen"><Pitch /></span>
      </span>
      <span className="tfa-tv__stand" />
      <span className="tfa-phone">
        <span className="tfa-screen"><Pitch cam="top" players={TOP} ball={[50, 50]} /></span>
      </span>
    </>
  )
}

// Two matches, one screen: the phone on its side, split down the middle, a
// different match and camera on each half
const TOP: Player[] = [
  { x: 30, y: 30, kit: 'home' }, { x: 42, y: 66, kit: 'away' }, { x: 58, y: 40, kit: 'home' }, { x: 70, y: 70, kit: 'away' }, { x: 78, y: 34, kit: 'away' },
]
function Multi() {
  return (
    <>
      <span className="tfa-room" />
      <span className="tfa-phone tfa-phone--big">
        <span className="tfa-screen tfa-split">
          <Pitch />
          <Pitch cam="top" players={TOP} ball={[46, 54]} className="tfa-pitch--b" />
        </span>
      </span>
    </>
  )
}
