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
| 007 | [Keep the in-app page's text and buttons hidden until their entrance starts](007-hide-ui-until-entrance.md) | HIGH | DONE |
| 008 | [Reorder the in-app entrance: content first, buttons as one group, close last and fade-only](008-entrance-order-and-groups.md) | MEDIUM | DONE |
| 009 | [Make the button press land instantly, and ease only the release](009-instant-press-feedback.md) | MEDIUM | DONE |
| 010 | [Change the button colour together with the new copy when the version switches](010-accent-follows-copy.md) | LOW | DONE |
| 011 | [Let the background glow come up with the badge when the page opens](011-background-glow-reveal.md) | LOW | DONE |
| 012 | [Present the in-app page by sliding it up from the bottom](012-page-slides-up-on-open.md) | LOW | DONE |
| 013 | [Make «لاحقًا» and the close button dismiss the page, then present it again](013-dismiss-and-reopen.md) | LOW | DONE |

## Order and dependencies

1. **001** first, on its own. It fixes the measured ~0.7 s stall that hides the start of the spin, and it makes every later feel check trustworthy.
2. **002** next. It adds `spinState`, `turnQueued`, `releaseAt` and `dt`, which 003, 004 and 005 build on.
3. **003** and **004** both edit the release line and the sub-step loop in `frame()`, so run them one after the other, not in parallel.
4. **005** only needs `dt` from 002. It touches the drag code and could run alongside 003/004 if someone merges carefully, but doing it in order is simpler.
5. **006** last. It wraps 004's immediate-swap branch in a fade and reuses 002's `spinState`.

All plans touch only `frosted-glass/index.html`.

All six were applied on 2026-12-07, together with a render-cost pass (single-sided glass with a separate inner-walls mesh, fixed shader cache keys), which took a frame from ~24 ms to ~7.4 ms of GPU time at 2190×1860. The glass pass stays at full resolution: at half resolution the ٨ seen through it went soft and blocky.

## In-app view plans (007–013)

Written on 2026-12-07 against commit `ae07c28` plus the uncommitted in-app upsell view (`frosted-glass/index.html?app`). They cover how the in-app page appears: audit findings 1–6 plus the missed opportunities 7 (slide up), 8 (dismiss) and 9 (glow reveal). Findings 2, 3 and 6 share one list and one function, so they are a single plan (008).

Run them in order. Each one edits code the next one builds on:

1. **007** first: the visible flash during the warm-up, and the `data-entered` flag that 008 and 012 rely on.
2. **008**: reshapes `ui.rise` and `riseUI()`.
3. **009**, then **010**: both edit the `.cta, .later` transition; 010 relies on 009's `:active` rule staying more specific.
4. **011**: adds `openPage(fresh)`, which 012 calls.
5. **012**: adds the `.page` wrapper, `pageEl` and `presentPage()`.
6. **013** last: builds on `presentPage()` and `presentTimer` from 012.

009, 010 and 011 don't depend on 007/008 and could run in parallel with them, but every plan edits the same file, so running them one at a time is simpler.

All seven were applied on 2026-12-07. Checked in the preview: the copy stays hidden through the warm-up and the slide; the slide runs 874 → 244 → 28 → 0 px at 0 / 100 / 250 / 450 ms; the rise order is headline 180 ms, description 230 ms, buttons 280 ms, close 380 ms (fade only); three quick taps on «لاحقًا» give one dismiss; the model view still works. The feel at full speed wasn't watched live (the preview pane was in the background, which pauses animations); the values were checked by seeking the animations instead.

**Follow-up, same day.** In the in-app view, the staggered copy rise (008) and the background glow reveal (011) read as non-native next to the slide-up (012): iOS presents a screen whole. Both were removed from the in-app view. The page now slides up fully composed and lit, and only the badge spins once it has landed (`PRESENT.openAt` 320 ms). 011's reveal still plays in the model view. The in-app view also got its own background, painted at the screen's shape (top-left glow, black from the middle down, as in the subscription designs), instead of the model view's square one stretched to the phone.
