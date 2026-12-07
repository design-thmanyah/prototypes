# Animation plans — frosted glass badge

Written by `improve-animations` on 2026-12-07 against `frosted-glass/index.html` (commit `bf08dc7` plus the uncommitted DialKit/gold work). Each plan is self-contained; run them in order.

| # | Plan | Severity | Status |
|---|---|---|---|
| 001 | [Compile and render once before the entrance spin starts](001-warm-up-before-spin.md) | HIGH | DONE |
| 002 | [Run the spin as a live spring so a replay continues from where the badge is](002-spin-as-running-spring.md) | HIGH | DONE |
| 003 | [Stop replays from snapping the scale and the idle sway](003-replay-without-snaps.md) | MEDIUM | DONE |
| 004 | [Swap the badge while it's edge-on, and fade the scene light](004-hide-version-swap-in-spin.md) | MEDIUM | DONE |
| 005 | [Make dragging frame-rate independent and give it momentum](005-drag-time-based-with-fling.md) | MEDIUM | DONE |
| 006 | [Give reduced-motion users gentle feedback, and follow the setting live](006-reduced-motion-feedback.md) | LOW | DONE |

## Order and dependencies

1. **001** first, on its own. It fixes the measured ~0.7 s stall that hides the start of the spin, and it makes every later feel check trustworthy.
2. **002** next. It adds `spinState`, `turnQueued`, `releaseAt` and `dt`, which 003, 004 and 005 build on.
3. **003** and **004** both edit the release line and the sub-step loop in `frame()`, so run them one after the other, not in parallel.
4. **005** only needs `dt` from 002. It touches the drag code and could run alongside 003/004 if someone merges carefully, but doing it in order is simpler.
5. **006** last. It wraps 004's immediate-swap branch in a fade and reuses 002's `spinState`.

All plans touch only `frosted-glass/index.html`.

All six were applied on 2026-12-07, together with a render-cost pass (single-sided glass with a separate inner-walls mesh, fixed shader cache keys), which took a frame from ~24 ms to ~7.4 ms of GPU time at 2190×1860. The glass pass stays at full resolution: at half resolution the ٨ seen through it went soft and blocky.
