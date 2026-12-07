import type { CSSProperties, ReactNode } from 'react'
import hdrImg from './banner/hdr.jpg'
import liveImg from './banner/live.jpg'
import qualityImg from './banner/quality.jpg'
import voiceImg from './banner/voice.jpg'
import multiImg from './banner/multi.webp'
import devicesImg from './banner/devices.webp'
import goodStill from './stills/quality-good.jpg'
import eventsStill from './stills/match-events.jpg'

// «Small banner» from the app's ads file (إعلانات تطبيق ثمانية, node 636:34257):
// a 361×162 black card, the feature's picture fading in from the left, a
// glow in the top-right corner (the file's blurred 260pt circle at 50%,
// drawn here as the radial gradient it resolves to), two lines of headline, one line under it
// and a pill button. Gold for premium features, green for the rest, as in
// the file. Each picture keeps the crop the file gives it.

type Art = { src: string; left: number; top: number; w: number; h: number; fit?: 'contain'; fade: string }

const ART: Record<string, Art> = {
  hdr: { src: hdrImg, left: -20, top: -7, w: 254.5, h: 180, fade: 'linear-gradient(-90deg, #000 9.14%, rgba(0,0,0,0) 50%)' },
  live: { src: liveImg, left: -98, top: -62, w: 328, h: 237, fade: 'linear-gradient(267.9deg, #000 4.04%, rgba(0,0,0,0) 88.19%)' },
  quality: { src: qualityImg, left: -25, top: -7, w: 244, h: 174, fade: 'linear-gradient(258deg, #000 12.14%, rgba(0,0,0,0) 54.19%)' },
  multi: { src: multiImg, left: -33, top: -13, w: 279, h: 202, fit: 'contain', fade: 'linear-gradient(259.2deg, #000 9.5%, rgba(0,0,0,0) 61.71%)' },
  voice: { src: voiceImg, left: -59, top: -34, w: 294, h: 212.8, fade: 'linear-gradient(260.3deg, #000 8.5%, rgba(0,0,0,0) 65.82%)' },
  devices: { src: devicesImg, left: -27, top: -38, w: 283, h: 195, fit: 'contain', fade: 'linear-gradient(257.1deg, #000 14.24%, rgba(0,0,0,0) 47.16%)' },
  // The file has no banner for these two; the app's own frames, cropped like «live».
  events: { src: eventsStill, left: -98, top: -38, w: 328, h: 237, fade: 'linear-gradient(262deg, #000 6%, rgba(0,0,0,0) 80%)' },
  ads: { src: goodStill, left: -98, top: -38, w: 328, h: 237, fade: 'linear-gradient(262deg, #000 6%, rgba(0,0,0,0) 80%)' },
}

// The headline the ads file gives each feature (two lines), in its words.
export const HEADLINE: Record<string, { art: keyof typeof ART; lines: [ReactNode, ReactNode]; small?: boolean }> = {
  '4k': { art: 'quality', lines: [<>جودة خارقة حتى <bdi>4K</bdi></>, 'لمباريات مختارة في كل جولة'], small: true },
  hdr: { art: 'hdr', lines: ['صورة أوضح وألوان أعمق', <>بتقنية <bdi>HDR</bdi></>] },
  voice: { art: 'voice', lines: ['اختر ما تسمع', 'بين المعلق والجمهور!'] },
  multi: { art: 'multi', lines: ['تابع مباراتين', 'في نفس الوقت!'] },
  devices: { art: 'devices', lines: ['جهازان في', 'الوقت نفسه!'] },
  rewind: { art: 'live', lines: ['البث المباشر', 'تحت أمرك!'] },
  events: { art: 'events', lines: ['كل أحداث المباراة', 'بلمسة واحدة!'] },
  ads: { art: 'ads', lines: ['المباراة كاملة', 'بدون إعلانات!'] },
}

export function SmallBanner({ art, lines, small, note, cta, gold, onOpen, onCta }: {
  art: keyof typeof ART
  lines: [ReactNode, ReactNode]
  small?: boolean
  note: ReactNode
  cta: ReactNode
  gold?: boolean
  onOpen?: () => void
  onCta?: () => void
}) {
  const a = ART[art]
  const pic: CSSProperties = { left: a.left, top: a.top, width: a.w, height: a.h }
  return (
    <div className="tp2-banner" role="button" tabIndex={0} onClick={onOpen} data-gold={gold || undefined}>
      <span className="tp2-banner__art" aria-hidden>
        <span className="tp2-banner__pic" style={pic}>
          <img src={a.src} alt="" style={{ objectFit: a.fit ?? 'cover' }} />
          <span style={{ backgroundImage: a.fade }} />
        </span>
      </span>
      <span className="tp2-banner__glow" aria-hidden />
      <span className="tp2-banner__body">
        <span className="tp2-banner__copy">
          <span className="tp2-banner__title">
            <span>{lines[0]}</span>
            <span className={small ? 'tp2-banner__sub' : undefined}>{lines[1]}</span>
          </span>
          <span className="tp2-banner__note">{note}</span>
        </span>
        <button
          type="button"
          className="tp2-banner__btn"
          onClick={(e) => { e.stopPropagation(); onCta?.() }}
        >
          {cta}
        </button>
      </span>
    </div>
  )
}
