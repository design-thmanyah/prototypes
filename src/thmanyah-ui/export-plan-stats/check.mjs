// Opens the exported HTML from disk, offline, and checks it renders, switches
// state, opens a sheet and plays its embedded video.
import fs from 'node:fs'
import { chromium } from 'playwright-core'
const [file, shots] = process.argv.slice(2)
const exe = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'].find((p) => fs.existsSync(p))
const b = await chromium.launch({ executablePath: exe, args: ['--autoplay-policy=no-user-gesture-required'] })
const ctx = await b.newContext({ offline: true, viewport: { width: 1000, height: 1050 } })
const p = await ctx.newPage()
const errs = []
p.on('pageerror', (e) => errs.push(e.message))
p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
await p.goto('file://' + file)
await p.waitForTimeout(2500)
await p.screenshot({ path: shots + '/a.png' })
const opts = await p.$$('.ttb-opt')
await opts[2].click()
await p.waitForTimeout(600)
const tiles = await p.$$('.tfg-tile')
await tiles[1].click()
await p.waitForTimeout(3000)
const vids = await p.evaluate(() => [...document.querySelectorAll('video')].map((v) => ({ src: v.src.slice(0, 12), t: +v.currentTime.toFixed(2), ready: v.readyState })).filter((v) => v.t > 0))
await p.screenshot({ path: shots + '/b.png' })
console.log(JSON.stringify({ browser: exe, states: opts.length, tiles: tiles.length, playing: vids, errs }, null, 1))
await b.close()
