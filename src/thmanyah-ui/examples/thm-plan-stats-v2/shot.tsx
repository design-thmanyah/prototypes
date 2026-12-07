import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon, Phone, PlaybackTag, type IconName } from '../../kit'
import {
  GlassMenuItem, GlassPill, MobilePlayer, Sheet, SheetToolbar,
  type PlayerPanelItem, type PlayerSettingsBarProps,
} from '../../kit/tds/mobile'
import { club } from '../../assets/thmanyah'
import goodStill from './stills/quality-good.jpg'
import eventsStill from './stills/match-events.jpg'

// Each feature as the app really does it, on the TDS Mobile Library's own
// player (Figma «📡 البث والمشغل», tds-proto `MobilePlayer`): the iPhone held
// sideways, the picture, the header and the footer's settings bar, and the
// feature happening on them in a short loop. Quality and commentary open the
// player's settings sheet from the bar; events open المسبار's preview and
// panel; rewind pulls the live edge back; two devices pulls back to the TV
// behind the phone; two matches lays out a main view and a second one, as
// the multi view does; no ads runs a whole match past its ad breaks.
//
// The picture is Thmanyah's own landing-page footage. Screens are laid out in
// true iOS points; the Phone scales them to the width the card or sheet gives.

const CDN = 'https://r2-bucket.thmanyah.com/assets/app/landing/'
const Clip = ({ file, poster }: { file: string; poster: string }) => (
  <video src={CDN + file} poster={poster} autoPlay muted loop playsInline data-glass-art="" />
)
const MATCH = 'مباراة الهلال ضد الفتح'
const ahli = club('al-ahli').src
const shabab = club('al-shabab').src
// The events footage is Al-Ahli's (green); its match takes that clip
const MATCH2 = 'مباراة الشباب ضد الأهلي'

/** A loop of beats, each with its own length in ms. */
function useBeats(lengths: number[]) {
  const [beat, setBeat] = useState(0)
  useEffect(() => {
    const t = window.setTimeout(() => setBeat((b) => (b + 1) % lengths.length), lengths[beat])
    return () => window.clearTimeout(t)
  }, [beat, lengths])
  return beat
}

/** A value that eases to `to` over `ms` (the progress knob being dragged). */
function useTween(to: number, ms = 700) {
  const [v, setV] = useState(to)
  const from = useRef(to)
  useEffect(() => {
    const start = performance.now()
    const a = from.current
    let raf = 0
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / ms)
      const e = 1 - Math.pow(1 - p, 3)
      const x = a + (to - a) * e
      from.current = x
      setV(x)
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [to, ms])
  return v
}

/** The box the shot fills (the card's art or the sheet's), measured. */
const Box = createContext<{ w: number; h: number }>({ w: 300, h: 200 })

// The iPhone at true size: 852 × 393 points of screen, 13 of band and glass
// on each side, so the Phone's scale is exactly 1 and the camera does all of it.
const EDGE = 13
const PHONE_W = 852 + EDGE * 2

/** Where the camera looks, in screen points: the centre and how wide a slice fills the box. */
export type Focus = { cx: number; cy: number; w: number }
/**
 * At rest the whole iPhone sits in its container, 86% of the box's width
 * (the screen's 852 points plus the band, centred): a real device on its
 * ground, not a screen pasted in. Zooms go in from here and come back.
 */
export const REST: Focus = { cx: 426, cy: 196, w: Math.round(PHONE_W / 0.86) }

/**
 * The iPhone held sideways in its container, the player filling its screen,
 * and a camera: at rest the whole device; for a touch it moves in on the
 * control the finger presses, then comes back so the result plays on the
 * whole phone. The container behind it is plain gray.
 */
function Landscape({ children, focus = REST }: { children: ReactNode; focus?: Focus }) {
  const box = useContext(Box)
  const k = box.w / focus.w
  const x = box.w / 2 - k * (EDGE + focus.cx)
  const y = box.h / 2 - k * (EDGE + focus.cy)
  return (
    <span className="tp2-cam" style={{ transform: `translate(${x}px, ${y}px) scale(${k})` }}>
      <Phone width={PHONE_W} device="iphone-393" orientation="landscape" status={false} dark className="tp2-device tp2-device--land">
        {children}
      </Phone>
    </span>
  )
}

/** The player's settings sheet (Figma «Quality» / «Audio & Commentary»): a landscape sheet over the picture. */
function SettingsSheet({ open, title, items, value }: { open: boolean; title: string; items: { id: string; label: ReactNode; plan?: 'basic' | 'premium' }[]; value: string }) {
  return (
    <Sheet open={open} orientation="landscape" scrim={20} showActions={false} header={<SheetToolbar title={title} />} label={title}>
      <span className="tp2-sheet-list">
        {items.map((it) => (
          <GlassMenuItem
            key={it.id}
            label={<span className="tp2-opt">{it.label}{it.plan && <Icon name={`subscription-${it.plan}`} size={14} />}</span>}
            showIcon={false}
            selection={it.id === value ? 'on' : 'off'}
            role="menuitemradio"
          />
        ))}
      </span>
    </Sheet>
  )
}

const live = (s: PlayerSettingsBarProps = {}): PlayerSettingsBarProps => ({ type: 'live', time: '71:40', ...s })
const header = { title: MATCH }
const header2 = { title: MATCH2 }

/** A finger on the glass: the kit's touch cursor, landing where the player is pressed (screen points). */
function Touch({ at, on }: { at: [number, number]; on: boolean }) {
  return (
    <span className="tp2-touch" style={{ left: at[0], top: at[1] }}>
      <span className="ss-cursor" data-style="touch" data-touching={on || undefined} data-pressed={on || undefined}>
        <span className="ss-cursor__press"><span className="ss-cursor__dot" /></span>
      </span>
    </span>
  )
}

// Where things sit on the 852 × 393 player (measured from MobilePlayer):
// the settings bar's labels at y 353–373, quality at x 348–412, commentary at
// 436–527, the live status at 48–131; the landscape sheet at 276–576 × 147–375.
const AT_QUALITY: [number, number] = [380, 363]
const AT_AUDIO: [number, number] = [481, 363]
/** In on the settings bar: the label the finger presses, and the room the sheet opens into. */
const F_SHEET: Focus = { cx: 426, cy: 250, w: 520 }
/** The four-row quality sheet stands taller (103–375). */
const F_SHEET4: Focus = { cx: 426, cy: 236, w: 600 }
// A sheet's last row, centred on its label (measured)
const ROW_LAST = 337
// The probe bar runs 48–804 at y 335; a point's x on it
const markX = (at: number) => 48 + at * 756
const AT_LAST: [number, number] = [470, ROW_LAST]

/* ---- دقة 4K -------------------------------------------------------------- */
// The whole phone, the picture soft → in on the bar → the finger on «عالية» →
// the sheet → the finger on «قصوى 4K» → it closes, the camera pulls back and
// the whole screen sharpens, the bar reading «قصوى».
const Q_BEATS = [1300, 700, 450, 700, 650, 3200]
function Quality() {
  const b = useBeats(Q_BEATS)
  const open = b === 3 || b === 4
  const sharp = b === 5
  return (
    <Landscape focus={b === 0 || sharp ? REST : F_SHEET4}>
      <MobilePlayer
        type="live"
        className="tp2-player"
        data-soft={!sharp || undefined}
        data-sheet={open || undefined}
        media={
          <span className="tp2-q">
            <Clip file="quality-pixelated.mp4" poster={goodStill} />
            <span className="tp2-q__sharp"><Clip file="quality-good.mp4" poster={goodStill} /></span>
          </span>
        }
        header={header}
        progress={{ value: 1 }}
        settings={live({ quality: sharp ? 'قصوى' : 'عالية' })}
        showOverlay
        overlay={
          <SettingsSheet
            open={open}
            title="الجودة"
            value={b === 4 ? 'max' : 'high'}
            items={[{ id: 'auto', label: 'تلقائي' }, { id: 'mid', label: 'متوسطة' }, { id: 'high', label: 'عالية' }, { id: 'max', label: <>قصوى <bdi>4K</bdi></>, plan: 'premium' }]}
          />
        }
      />
      <Touch at={b === 4 ? AT_LAST : AT_QUALITY} on={b === 2 || b === 4} />
    </Landscape>
  )
}

/* ---- ألوان HDR ----------------------------------------------------------- */
// The whole phone, the picture flat → the camera leans in as a white edge
// carries the HDR picture across the screen → the HDR tag, then back out.
const H_BEATS = [1300, 2400, 2200]
function Hdr() {
  const b = useBeats(H_BEATS)
  return (
    <Landscape focus={b === 1 ? { cx: 426, cy: 196, w: 860 } : REST}>
      <MobilePlayer
        type="live"
        className="tp2-player"
        showControls={false}
        media={
          <span className="tp2-hdr" data-on={b >= 1 || undefined} data-done={b === 2 || undefined}>
            <Clip file="quality-good.mp4" poster={goodStill} />
            <span className="tp2-hdr__hdr"><Clip file="quality-good.mp4" poster={goodStill} /></span>
            <span className="tp2-hdr__edge" />
          </span>
        }
        showOverlay
        overlay={<span className="tp2-tag" data-on={b >= 1 || undefined}><PlaybackTag selected>HDR</PlaybackTag></span>}
      />
    </Landscape>
  )
}

/* ---- بدون إعلانات --------------------------------------------------------- */
// The whole phone at kick-off → in on the timeline, where the free plan's ad
// breaks would fall (one about every 13 minutes, a small «إعلان» over each).
// The match runs to the final whistle in a few seconds, the camera riding the
// knob, and each break is cleared as the knob reaches it: nothing stops the
// picture → back out, «المباراة كاملة بلا فواصل».
const BREAKS = [13, 26, 39, 52, 65, 78].map((m) => m / 90)
const A_BEATS = [1100, 4800, 2600]
function NoAds() {
  const b = useBeats(A_BEATS)
  const value = useTween(b === 0 ? 0.02 : 1, b === 1 ? 4400 : 300)
  const minute = Math.round(value * 90)
  const cx = Math.min(592, Math.max(260, markX(value)))
  return (
    <Landscape focus={b === 1 ? { cx, cy: 300, w: 560 } : REST}>
      <MobilePlayer
        type="live"
        className="tp2-player"
        media={<Clip file="match-events.mp4" poster={eventsStill} />}
        header={header2}
        progress={{ value }}
        settings={live({ time: `${String(minute).padStart(2, '0')}:00`, showMore: false })}
        showOverlay
        overlay={
          <>
            {BREAKS.map((at) => (
              <span key={at} className="tp2-break" style={{ left: markX(at) }} data-gone={value >= at || undefined}>
                <span className="tp2-break__chip">إعلان</span>
              </span>
            ))}
            <span className="tp2-chip tp2-chip--top" data-on={b === 2 || undefined}><GlassPill>المباراة كاملة بلا فواصل</GlassPill></span>
          </>
        }
      />
    </Landscape>
  )
}

/* ---- اختيار التعليق -------------------------------------------------------- */
const V_BEATS = [1300, 700, 450, 700, 650, 3000]
function Voice() {
  const b = useBeats(V_BEATS)
  const open = b === 3 || b === 4
  const done = b === 5
  return (
    <Landscape focus={b === 0 ? REST : done ? { cx: 450, cy: 280, w: 560 } : F_SHEET}>
      <MobilePlayer
        type="live"
        className="tp2-player"
        data-sheet={open || undefined}
        media={<Clip file="quality-good.mp4" poster={goodStill} />}
        header={header}
        progress={{ value: 1 }}
        settings={live({ audio: done ? 'صوت الملعب' : 'فارس عوض' })}
        showOverlay
        overlay={
          <SettingsSheet
            open={open}
            title="الصوت والتعليق"
            value={b === 4 ? 'stadium' : 'faris'}
            items={[{ id: 'faris', label: 'فارس عوض' }, { id: 'abdullah', label: 'عبدالله الحربي' }, { id: 'stadium', label: 'صوت الملعب فقط', plan: 'basic' }]}
          />
        }
      />
      <Touch at={b === 4 ? AT_LAST : AT_AUDIO} on={b === 2 || b === 4} />
    </Landscape>
  )
}

/* ---- أحداث المباراة -------------------------------------------------------- */
const MARKS = [0.12, 0.31, 0.52, 0.79]
const PANEL: PlayerPanelItem[] = [
  { kind: 'kick-off', player: 'بداية المباراة', media: 'play', at: 0 },
  { kind: 'yellow', minute: "'14", player: 'بطاقة صفراء على لاعب الشباب', clubLogo: shabab, at: MARKS[0] },
  { kind: 'goal', minute: "'38", player: 'هدف للأهلي', detail: 'من ركلة ركنية', clubLogo: ahli, media: 'thumbnail', thumbnail: eventsStill, at: MARKS[1] },
  { note: 'نهاية الشوط الأول', value: '1 - 0' },
  { kind: 'goal', minute: "'61", player: 'هدف للأهلي', clubLogo: ahli, media: 'thumbnail', thumbnail: eventsStill, at: MARKS[2] },
]
// The «'38» row in the events panel (measured)
const AT_ROW_38: [number, number] = [720, 172]
// The whole phone → in on the timeline, the finger on a marker, its preview →
// the panel opens (whole phone) → in on the 38' goal, pressed → back out as
// the picture jumps to it (back-to-live 38:02).
const E_BEATS = [1100, 600, 1500, 1300, 600, 500, 2200]
const E_FOCUS: Focus[] = [
  REST,
  { cx: markX(MARKS[2]), cy: 270, w: 520 },
  { cx: markX(MARKS[2]), cy: 270, w: 520 },
  REST,
  { cx: 650, cy: 196, w: 520 },
  { cx: 650, cy: 196, w: 520 },
  REST,
]
function Events() {
  const b = useBeats(E_BEATS)
  const panel = b >= 3 && b <= 5
  const jumped = b === 6
  const value = useTween(jumped ? MARKS[1] : 0.9, 600)
  return (
    <Landscape focus={E_FOCUS[b]}>
      <MobilePlayer
        type={panel ? 'probe-events' : 'probe'}
        className="tp2-player"
        media={<Clip file="match-events.mp4" poster={eventsStill} />}
        header={header2}
        progress={{ value, markers: MARKS, activeMarker: b === 2 ? 2 : jumped ? 1 : undefined }}
        settings={live({ type: jumped ? 'back-to-live' : 'live', time: jumped ? '38:02' : '71:40', showMore: false })}
        eventsButton={{}}
        showEventPreview={b === 2}
        preview={{ at: MARKS[2], thumbnail: eventsStill, player: 'هدف للأهلي', minute: "'61", kind: 'goal', clubLogo: ahli }}
        events={PANEL}
        activeEvent={b === 5 ? 2 : 4}
      />
      <Touch at={b >= 4 ? AT_ROW_38 : [markX(MARKS[2]), 335]} on={b === 2 || b === 5} />
    </Landscape>
  )
}

/* ---- الرجوع في البث -------------------------------------------------------- */
// The whole phone at the live edge → in on the bar → the finger carries the
// knob back to 58:12, the status «عودة للمباشر» → out to the whole phone →
// in on the status, pressed → the knob runs back to live, out again.
const R_BEATS = [1000, 600, 1100, 1300, 600, 450, 1300]
const R_FOCUS: Focus[] = [
  REST,
  { cx: 560, cy: 300, w: 600 },
  { cx: 560, cy: 300, w: 600 },
  REST,
  { cx: 260, cy: 300, w: 560 },
  { cx: 260, cy: 300, w: 560 },
  REST,
]
function Rewind() {
  const b = useBeats(R_BEATS)
  const behind = b >= 2 && b <= 5
  const value = useTween(behind ? 0.6 : 1, b === 2 ? 1000 : 600)
  return (
    <Landscape focus={R_FOCUS[b]}>
      <MobilePlayer
        type="live"
        className="tp2-player"
        media={<Clip file="match-events.mp4" poster={eventsStill} />}
        header={header2}
        progress={{ value }}
        settings={live({ type: behind ? 'back-to-live' : 'live', time: behind ? '58:12' : '71:40', showMore: false })}
      />
      <Touch at={b >= 4 ? [90, 363] : [48 + value * 756, 335]} on={b === 2 || b === 5} />
    </Landscape>
  )
}

/* ---- جهازان معًا ----------------------------------------------------------- */
// Two screens on one subscription: the iPhone held sideways with one match,
// then the camera pulls back to the TV behind it coming on with another, the
// TV player's own chrome (Figma «TV - Sport»: the title and live tag at the
// top, the rail and the round buttons at the foot), which then clears.

/** A scene larger than one device, in its own units, and a camera on it. */
function Scene({ focus, children }: { focus: Focus; children: ReactNode }) {
  const box = useContext(Box)
  const k = box.w / focus.w
  return (
    <span className="tp2-cam" style={{ transform: `translate(${box.w / 2 - k * focus.cx}px, ${box.h / 2 - k * focus.cy}px) scale(${k})` }}>
      {children}
    </span>
  )
}

const TV_BUTTONS: IconName[] = ['video-play', 'mic', 'grid', 'statistics', 'playback', 'tv-guide', 'pause']

/** The TV (960 × 540 of screen) on its stand, playing a match in the TV player. */
function Tv({ on, chrome, title, media, focusGrid }: { on: boolean; chrome: boolean; title: string; media: ReactNode; focusGrid?: boolean }) {
  return (
    <span className="tp2-tv">
      <span className="tp2-tv__screen" data-on={on || undefined}>
        <span className="tp2-tv__media">{media}</span>
        <span className="tp2-tv__chrome" data-on={chrome || undefined}>
          <span className="tp2-tv__top">
            <span className="tp2-tv__title">{title}</span>
            <span className="tp2-tv__meta">
              <span className="tp2-tv__live">مباشر</span><i />الجولة الرابعة<i />دوري روشن السعودي
            </span>
          </span>
          <span className="tp2-tv__foot">
            <span className="tp2-tv__rail" />
            <span className="tp2-tv__btns">
              {TV_BUTTONS.map((n, i) => (
                <span key={n} className="tp2-tv__btn" data-on={(focusGrid && n === 'grid') || undefined} data-gap={i === 1 || undefined}>
                  <Icon name={n} size={16} />
                  {focusGrid && n === 'grid' && <span className="tp2-tv__btnlabel">عرض متعدد</span>}
                </span>
              ))}
            </span>
          </span>
        </span>
      </span>
      <span className="tp2-tv__stand" />
    </span>
  )
}

// Scene units: the TV at 430,150 (976 × 556 with its bezel), the iPhone at 60% in front of its lower corner
const PHONE_S = 0.6
const D_PHONE: Focus = { cx: 140 + (PHONE_W * PHONE_S) / 2, cy: 640 + (419 * PHONE_S) / 2, w: 640 }
const D_ALL: Focus = { cx: 779, cy: 520, w: 1400 }
const D_BEATS = [1400, 3400, 2200]
function Devices() {
  const b = useBeats(D_BEATS)
  return (
    <Scene focus={b === 0 ? D_PHONE : D_ALL}>
      <span className="tp2-scene__tv" style={{ left: 430, top: 150 }}>
        <Tv on={b >= 1} chrome={b === 1} title={MATCH} media={<Clip file="quality-good.mp4" poster={goodStill} />} />
      </span>
      <span className="tp2-scene__phone" style={{ left: 140, top: 640, transform: `scale(${PHONE_S})` }}>
        <Phone width={PHONE_W} device="iphone-393" orientation="landscape" status={false} dark className="tp2-device tp2-device--land">
          <MobilePlayer
            type="live"
            className="tp2-player"
            media={<Clip file="match-events.mp4" poster={eventsStill} />}
            header={header2}
            progress={{ value: 1 }}
            settings={live({ showMore: false })}
          />
        </Phone>
      </span>
    </Scene>
  )
}

/* ---- مباراتان في شاشة ------------------------------------------------------- */
// As the app lays it out (Figma «TV - Sport - Multi view»): one main view,
// large, with the white focus ring and the sound pill, and the second match
// smaller beside it, their feet aligned, on black. The whole phone with one
// match → the picture settles into the main view and the second slides in →
// the finger on the second view → the ring and the sound move to it.
const M_BEATS = [1300, 2400, 600, 2600, 700]
const M_FOCUS: Focus[] = [REST, { cx: 426, cy: 196, w: 880 }, { cx: 560, cy: 215, w: 760 }, { cx: 560, cy: 215, w: 760 }, REST]
// The second view's centre (screen points, measured from the layout below)
const AT_SECOND: [number, number] = [698, 282]
function Multi() {
  const b = useBeats(M_BEATS)
  const split = b >= 1 && b <= 3
  const second = b === 3
  return (
    <Landscape focus={M_FOCUS[b]}>
      <MobilePlayer
        type="live"
        className="tp2-player tp2-player--multi"
        data-split={split || undefined}
        media={null}
        header={header}
        progress={{ value: 1 }}
        settings={live()}
        showOverlay
        overlay={
          <span className="tp2-multi">
            <span className="tp2-multi__view" data-v="main" data-focus={(split && !second) || undefined}>
              <Clip file="quality-good.mp4" poster={goodStill} />
              <span className="tp2-multi__ring" />
              <span className="tp2-multi__sound">الهلال والفتح<Icon name="volume-full-fill" size={16} /></span>
            </span>
            <span className="tp2-multi__view" data-v="second" data-focus={second || undefined}>
              <Clip file="match-events.mp4" poster={eventsStill} />
              <span className="tp2-multi__ring" />
              <span className="tp2-multi__sound">الشباب والأهلي<Icon name="volume-full-fill" size={16} /></span>
            </span>
          </span>
        }
      />
      <Touch at={AT_SECOND} on={b === 2} />
    </Landscape>
  )
}

const SHOTS: Record<string, () => ReactNode> = { '4k': Quality, hdr: Hdr, ads: NoAds, voice: Voice, events: Events, rewind: Rewind, devices: Devices, multi: Multi }

/** A feature's moving product shot. `size` picks the card or the sheet scale. */
/** A feature's moving product shot, framed to the box it is given (a card's art or the sheet's). */
export function Shot({ id, size = 'card' }: { id: string; size?: 'card' | 'sheet' }) {
  const S = SHOTS[id]
  const ref = useRef<HTMLSpanElement>(null)
  const [box, setBox] = useState(size === 'card' ? { w: 300, h: 200 } : { w: 361, h: 240 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setBox({ w: el.offsetWidth, h: el.offsetHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  if (!S) return null
  return (
    <Box.Provider value={box}>
      <span ref={ref} className="tp2-shot" data-size={size} data-id={id} aria-hidden>
        <S />
      </span>
    </Box.Provider>
  )
}
