#!/usr/bin/env node
// Copies the Thmanyah typeface into kit/fonts from your own licensed copy.
// The font's license forbids redistributing or hosting the files, so the
// skill never ships them: each person runs this once on their machine.
//
//   npm run fonts                      # looks in ~/Downloads/Thmanyah-Font-Family*
//   npm run fonts -- "/path/to/thmanyah typeface"

import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'kit', 'fonts')
const families = ['thmanyahsans', 'thmanyahserifdisplay', 'thmanyahseriftext']

function candidates() {
  if (process.argv[2]) return [resolve(process.argv[2])]
  const downloads = join(homedir(), 'Downloads')
  if (!existsSync(downloads)) return []
  return readdirSync(downloads)
    .filter((name) => /^thmanyah-font-family/i.test(name))
    .map((name) => join(downloads, name))
    .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)
}

// The family folders sit at the root you pass or one level down ("thmanyah typeface")
function typefaceDir(from) {
  for (const dir of [from, join(from, 'thmanyah typeface')]) {
    if (families.every((f) => existsSync(join(dir, f, 'woff2')))) return dir
  }
  return null
}

const found = candidates().map(typefaceDir).find(Boolean)
if (!found) {
  console.error('Thmanyah typeface not found. Pass its folder: npm run fonts -- "/path/to/thmanyah typeface"')
  console.error('It must hold thmanyahsans, thmanyahserifdisplay and thmanyahseriftext, each with a woff2 folder.')
  process.exit(1)
}

mkdirSync(out, { recursive: true })
let n = 0
for (const family of families) {
  for (const file of readdirSync(join(found, family, 'woff2'))) {
    if (!file.endsWith('.woff2')) continue
    copyFileSync(join(found, family, 'woff2', file), join(out, file))
    n++
  }
}
console.log(`Copied ${n} font files from ${found} into kit/fonts (gitignored; never commit or host them).`)
