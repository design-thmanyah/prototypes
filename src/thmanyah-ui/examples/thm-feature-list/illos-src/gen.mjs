// Draws the feature illustrations to one standard, so the set reads as one
// family: the 120 grid cropped to 16:10 (y 22.5 to 97.5), the same -6° tilt,
// the same extrusion (down-left, 2 by 3.6), the same black hairline, and the
// house palette only: #00BC6D face, #AFE4B6 side, white details, black.
// 4K and devices are kept from illos-v1 as they were.
// Run: node illos-src/gen.mjs   (then check bounds: nothing may leave the frame)
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const v1 = (name) => fs.readFileSync(path.join(here, '..', 'illos-v1', `${name}.svg`), 'utf8')
const FACE = '#00BC6D', SIDE = '#AFE4B6', INK = 'black', HAIR = 0.6
const DX = -2, DY = 3.6, STEPS = 6

// One extruded solid: the side as stacked copies, its back edge outlined,
// then the face. `shape` is SVG markup without fill or stroke.
let n = 0
function solid(shape, face = FACE) {
  const id = `s${n++}`
  const steps = Array.from({ length: STEPS }, (_, i) => {
    const t = (i + 1) / STEPS
    return `<use href="#${id}" transform="translate(${(DX * t).toFixed(2)} ${(DY * t).toFixed(2)})"/>`
  }).join('')
  return {
    def: `<g id="${id}">${shape}</g>`,
    body: `<g fill="${SIDE}" stroke="${SIDE}" stroke-width="${HAIR}">${steps}</g>`
      + `<use href="#${id}" transform="translate(${DX} ${DY})" fill="${SIDE}" stroke="${INK}" stroke-width="${HAIR}"/>`
      + `<use href="#${id}" fill="${face}" stroke="${INK}" stroke-width="${HAIR}"/>`,
  }
}

// layers: an array of solids and plain markup, drawn in order
function svg(name, note, layers, scale = 1) {
  const defs = layers.filter((l) => typeof l !== 'string').map((l) => l.def).join('\n  ')
  const body = layers.map((l) => (typeof l === 'string' ? l : l.body)).join('\n  ')
  fs.writeFileSync(path.join(here, '..', 'illos', `${name}.svg`), `<svg viewBox="0 22.5 120 75" fill="none" xmlns="http://www.w3.org/2000/svg">
<!-- ${note} (illos-src/gen.mjs) -->
<defs>
  ${defs}
</defs>
<g transform="translate(60 60) rotate(-6) scale(${scale}) translate(-60 -60)" stroke-linejoin="round" stroke-linecap="round">
  ${body}
</g>
</svg>
`)
  n = 0
}
const line = (d, w = 2.4, c = 'white') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`
const box = (x, y, w, h, r, fill, stroke = INK) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${HAIR}"/>`

// A match, as little as reads: the white of the screen, the halfway line and
// the centre circle. No boxes, no players: at this size they were noise.
function pitch(x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) * 0.2
  return box(x, y, w, h, 2.5, 'white')
    + line(`M${cx} ${y + 0.8} L${cx} ${y + h - 0.8}`, 1.8, FACE)
    + `<circle cx="${cx}" cy="${cy}" r="${r}" stroke="${FACE}" stroke-width="1.8" fill="none"/>`
}

// No ads: the tile's own sign, a megaphone with its grip, one stroke through it
{
  // the grip goes first, so the horn's body sits over its top
  const horn = solid(`<path d="M51 62 L60 64.6 L62.8 82.4 Q63.3 85.4 60.1 85.4 L56.5 85.4 Q54.3 85.4 53.9 83.2 Z"/><rect x="36" y="51" width="13" height="18" rx="3.5"/><path d="M48 52.5 L78 38 Q81 36.6 81 40 L81 80 Q81 83.4 78 82 L48 67.5 Z"/>`)
  const bar = solid(`<rect x="30" y="54" width="60" height="8" rx="4" transform="rotate(52 60 58)"/>`, 'white')
  svg('ads', 'No ads: a megaphone struck through', [horn, bar], 1.1)
}

// HDR: the exposures it is made of, fanned behind the face that carries it,
// and a glint for the highlights it keeps
{
  const back = solid(`<rect x="33" y="35" width="46" height="42" rx="7" transform="rotate(-14 56 56)"/>`, SIDE)
  const mid = solid(`<rect x="36" y="37" width="46" height="42" rx="7" transform="rotate(-6 59 58)"/>`, 'white')
  const front = solid(`<rect x="39" y="40" width="48" height="42" rx="7"/>`)
  const letters = v1('hdr').match(/<path d="([^"]+)" fill="white"/)[1]
  const glint = `<path d="M86 31 Q87 36.5 92 37.5 Q87 38.5 86 44 Q85 38.5 80 37.5 Q85 36.5 86 31 Z" fill="white" stroke="${INK}" stroke-width="${HAIR}"/>`
  svg('hdr', 'HDR: stacked exposures, the front one lettered', [back, mid, front,
    `<g transform="translate(63 61) scale(0.98) translate(-60 -60.2)"><path d="${letters}" fill="white" fill-rule="evenodd" stroke="${INK}" stroke-width="0.44"/></g>`, glint], 1.13)
}

// Commentary: the microphone on its stand, its voice going out both ways
{
  const mic = solid(`
    <rect x="49" y="28" width="22" height="36" rx="11"/>
    <path d="M41 50 L41 54 A19 19 0 0 0 79 54 L79 50 L74 50 L74 54 A14 14 0 0 1 46 54 L46 50 Z"/>
    <rect x="57.5" y="72" width="5" height="10"/>
    <rect x="46" y="81" width="28" height="6" rx="3"/>`)
  svg('voice', 'Commentary: a microphone, its voice going out both ways', [mic,
    line('M54 37 L66 37') + line('M54 43 L66 43') + line('M54 49 L66 49'),
    line('M35 41 Q29.5 50 35 59', 3.2) + line('M27 35 Q18.5 50 27 65', 3.2) + line('M85 41 Q90.5 50 85 59', 3.2) + line('M93 35 Q101.5 50 93 65', 3.2)])
}

// Events: the moments list as the app shows it beside the player, each row
// a thumbnail and its line; the one he picked is lit. Only the list: the
// match beside it made it too much.
{
  const frame = solid(`<rect x="28" y="30" width="64" height="58" rx="6"/>`)
  const rows = [0, 1, 2].map((i) => {
    const y = 35 + i * 17, on = i === 1
    return box(33, y, 54, 14.5, 3, on ? 'white' : FACE, on ? INK : 'none')
      + box(70, y + 2, 15, 10.5, 2, on ? FACE : SIDE)
      + (on ? `<path d="M75.6 ${y + 4.5} L81 ${y + 7.25} L75.6 ${y + 10} Z" fill="white"/>` : '')
      + line(`M37 ${y + 5} L62 ${y + 5}`, 2, on ? INK : 'white')
      + line(`M37 ${y + 9.8} L52 ${y + 9.8}`, 2, on ? INK : SIDE)
  }).join('')
  svg('events', 'Events: the list of moments', [frame, rows], 1.04)
}

// Rewind: kept from v1, at its own size (scaled up it ran out of the frame)
fs.writeFileSync(path.join(here, '..', 'illos', 'rewind.svg'), v1('rewind'))

// Two in one: one screen, no stand. The main match large, the second small
// beside it, as the app lays them out
{
  const screen = solid(`<rect x="15" y="31" width="90" height="58" rx="6"/>`)
  svg('multi', 'Two in one: one screen, a main match and a smaller one', [screen,
    pitch(44, 35, 57, 50),
    pitch(19, 61, 22, 15)])
}

for (const name of ['4k', 'devices']) fs.writeFileSync(path.join(here, '..', 'illos', `${name}.svg`), v1(name))
console.log('drew ads, hdr, voice, events, multi; kept 4k, devices, rewind')
