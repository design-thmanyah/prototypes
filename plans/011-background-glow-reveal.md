# 011 — Let the background glow come up with the badge when the page opens

- **Status**: DONE
- **Commit**: ae07c28 (plus the uncommitted in-app view in `frosted-glass/index.html`)
- **Severity**: LOW (missed opportunity)
- **Category**: Missed opportunities
- **Estimated scope**: 1 file, ~20 lines

## Problem

The scene's coloured glow (green, or gold for premium) is a canvas texture used as `scene.background`. It is at full strength from the first frame, while the badge starts small (`POP.from`, 0.84) and pops up as it spins. The light appears before the object it seems to come from, so the badge reads as placed on a lit backdrop. If the glow rises with the badge's pop, the badge reads as the light source. This is a once-per-open moment, so it can afford ~700ms.

```js
// frosted-glass/index.html:166 — current
scene.background = bgTex;
```

```js
// frosted-glass/index.html:855 — current: the entrance's starting state, set before the warm-up
if (!still && !reduce) { popState.x = POP.from; swayAmt = 0; riseState.x = -style.rise; }   // the entrance starts small and still (and low, for the flip)
```

```js
// frosted-glass/index.html:606-609 — current
function openPage() {
  playSpin();
  if (view === "app") riseUI();
}
```

three r172 multiplies a plain-texture background by `scene.backgroundIntensity` in its background shader (`texColor.rgb *= backgroundIntensity`), so dimming the glow is one uniform and costs nothing per frame.

## Target

- On a *fresh* open of the page (initial load, or a change of the DialKit «View»), the background starts at intensity **0.25**. It eases to **1.0** over **700ms** with `cubic-bezier(0.23, 1, 0.32, 1)`, starting when the spin releases (`SPIN.delay` seconds after `openPage`), so the light swells as the badge pops.
- The «أعد الحركة» replay button does NOT dim the background. A visible background snapping dark would be a jump. (Plan 013 later routes the in-app replay through a fresh open, with the page off-screen, where the dim is hidden.)
- The version cross-fade (`startSceneFade`, which redraws `bgCanvas`) is independent: it changes colour, this changes intensity. Both may run at once.
- **Reduced motion**: no reveal. Intensity stays 1.
- `?still`: no reveal. Intensity stays 1.

## Repo conventions to follow

- Easing helpers are built with `cubicBezier(x1, y1, x2, y2)` (line 509). An example is `const easeInOut = cubicBezier(0.77, 0, 0.175, 1);` at line 520. Add the new curve next to it.
- Timed scene effects run inside `frame()` from the clock time `t`, like the `sceneFade` block (around line 811). Imitate it.
- `settleNow()` (line ~612) is where reduced motion snaps every running effect to rest.

## Steps

1. After line 520 (`const easeInOut = …`), add:
   ```js
   const easeOut = cubicBezier(0.23, 1, 0.32, 1);
   const BG_REVEAL = { from: 0.25, duration: 0.7 };   // the glow swells with the badge's pop on a fresh open
   let bgReveal = null;                                // { start } in clock seconds while it runs
   ```
2. Change `openPage` to take a `fresh` flag:
   ```js
   function openPage(fresh = false) {
     playSpin();
     if (fresh && !reduce && !still) {
       scene.backgroundIntensity = BG_REVEAL.from;
       bgReveal = { start: clock.getElapsedTime() + SPIN.delay };   // rises from the moment the spin lets go
     }
     if (view === "app") riseUI();
   }
   ```
3. In `setView`, change `if (started) openPage();` to `if (started) openPage(true);`.
4. At the warm-up end, change `if (!still) openPage();` to `if (!still) openPage(true);`. If plan 007 already changed this line to `if (!still) openPage(); else phone.dataset.entered = "";`, make it `if (!still) openPage(true); else phone.dataset.entered = "";`.
5. On line 855 (the entrance starting state), add `scene.backgroundIntensity = BG_REVEAL.from;` inside the braces. This makes the warm-up frames already dim, so nothing flashes bright before the reveal:
   ```js
   if (!still && !reduce) { popState.x = POP.from; swayAmt = 0; riseState.x = -style.rise; scene.backgroundIntensity = BG_REVEAL.from; }
   ```
6. In `frame()`, directly after the `if (sceneFade) { … }` block, add:
   ```js
   if (bgReveal) {
     const p = Math.min(Math.max((t - bgReveal.start) / BG_REVEAL.duration, 0), 1);
     scene.backgroundIntensity = BG_REVEAL.from + (1 - BG_REVEAL.from) * easeOut(p);
     if (p >= 1) bgReveal = null;
   }
   ```
7. In `settleNow()`, add `bgReveal = null; scene.backgroundIntensity = 1;`.
8. In `onAction`, leave the replay as `openPage()` (no `true`).

## Boundaries

- Do NOT touch `paintBackground`, `bgCanvas`, `startSceneFade` or the scene light colours.
- Do NOT change the badge's materials or lights. Only the background dims.
- `easeOut` must not replace `EASE_OUT` (the CSS string used by WAAPI). They are different types.

## Verification

- **Mechanical**: right after load, `scene` isn't global. Instead, confirm visually, and confirm there are no console errors.
- **Feel check**:
  - Reload `?app` and the model view: the glow behind the badge starts dark and swells as the badge pops and turns, finishing as the spin settles. There is no bright frame first.
  - Switch View between المجسم and داخل التطبيق: each switch replays the swell.
  - Press «أعد الحركة»: the badge spins, and the background does not dim.
  - Switch Version mid-reveal: the colour cross-fade and the swell both complete; it ends at full gold (or green).
  - With reduced motion on, reload: the background is at full strength from the start.
- **Done when**: every fresh open shows the glow rising with the badge, and nothing else ever dims it.
