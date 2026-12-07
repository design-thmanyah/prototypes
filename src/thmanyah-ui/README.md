# Thmanyah UI

By Mohamed Hassan (Thmanyah design team).

Stageshow fitted to Thmanyah: a skill and a small React kit for product
illustrations, cursor stories and motion design, in the house design language
(Arabic, right to left, dark; light only for landing pages). Start with
`SKILL.md`, then `references/thmanyah.md`.

Forked from Stageshow (MIT, see `LICENSE` and `NOTICE.md`). What changed: a
`dir` / `lang` / `look` prop on `Stage` (defaults `rtl`, `ar`, `thmanyah`, and
`theme="dark"`), a kit that mirrors its layout under `dir="rtl"`, the house look
in `kit/thmanyah.css` (the Thmanyah Design System's tokens in the shadcn preset `b1VlJS2S`'s structure),
Thmanyah's icon set in `kit/icons/thmanyah/`,
direction-aware framing checks in `scripts/`, and Thmanyah gold examples.

## Install

```sh
npx skills add design-thmanyah/skills --skill thmanyah-ui
```

To work on the skill, or to run the playground, clone the repo
and link this folder into your agent's skills folder (for Claude Code,
`~/.claude/skills`):

```sh
git clone https://github.com/design-thmanyah/skills.git thmanyah-skills
ln -s "$PWD/thmanyah-skills/skills/thmanyah-ui" ~/.claude/skills/thmanyah-ui
```

## Fonts

The Thmanyah typeface's license forbids redistributing or hosting its files, so
they are not in this repo. Copy them in from your own licensed copy once:

```sh
npm run fonts                                # finds ~/Downloads/Thmanyah-Font-Family*
npm run fonts -- "/path/to/thmanyah typeface"
```

## Preview

Requires Node 20.19 or later. From this folder:

```sh
npm install
npm run dev
```

On macOS and Linux, open **http://thmanyah-ui.localhost:1355**; the Thmanyah
examples are listed first. On Windows,
Vite starts directly; open the local URL it prints (normally **http://127.0.0.1:5173**).
Portless is installed automatically on supported platforms. If npm skipped
optional dependencies on macOS or Linux, run `npm install --include=optional`.

The playground includes the gold
examples, nine visual styles, and labeled bad/good teaching pairs.
Pause, replay, slow down, or advance one frame. Phone changes the available
width to 358px; Reduced motion shows each scene's still. The viewer and its
controls stay outside the example's isolated clock.

## The guide

The skill explained in its own design language lives on the design team's
site, at `/skills/thmanyah-ui` (repo `design-thmanyah/thmanyah-design-site`).

## Use the kit

Copy `kit/` into your React project. Its components import their own CSS:

```tsx
import { Stage, Window, type Act } from './kit'
```

Copy an example as a starting point. Keep its relative kit imports, copy any
assets it imports, and adapt the composition and look to your product. These
are authored illustrations: a scripted `a.click()` draws feedback; `a.set()`
changes the scene. They do not automate real application controls.

Real-product studies (Figma, Linear, Slack, Raycast and others) are included in
`examples/` and listed under **Real products** in the playground. Some import
`lucide-react`, which the playground installs. When copying a study into a
different project, keep its local assets and install that icon dependency or
adapt the icons.

The kit supports React 18 and later. It needs no third-party animation runtime. The
playground uses Vite; filming uses `playwright-core` and locally installed
Chrome (or `CHROME_PATH`: Playwright's cached Chromium works,
`~/Library/Caches/ms-playwright/chromium-*/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`). Those tools are not runtime dependencies of a demo.

## Verify

```sh
npm run typecheck
npm run check:css
node scripts/film.mjs '<your URL>' --select '.your-demo' --gate
node scripts/film.mjs '<your URL>' --select '.your-demo' --width 390 --gate
node scripts/film.mjs '<your URL>' --select '.your-demo' --states --gate
```

For the bundled viewer, use `?capture=hero-demo` as the filming URL. The ordinary
viewer contains an iframe; use the direct capture route on native clocks. See
`references/rehearse.md` for coverage, phone, hover, reduced-motion, and visual
review. No automated clean result replaces watching the motion.

## Contents

- `kit/`: portable React source and styles.
- `examples/`: gold scenes and reference specimens.
- `teaching/`: explicitly flawed/corrected pairs, separate from gold.
- `references/`: design judgment, APIs, and verification guidance.
- `assets/`: local icon assets used by examples.
- `scripts/`: verification tools, independent of the host's markup.
- `playground/`: the standalone local viewer.

The skill, kit, examples and verification tools are included in this folder.
See `NOTICE.md` for third-party names and optional assets.
