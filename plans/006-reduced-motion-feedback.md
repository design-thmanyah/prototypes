# 006 — Give reduced-motion users gentle feedback, and follow the setting live

- **Status**: DONE
- **Commit**: bf08dc7 + uncommitted DialKit/gold work in `frosted-glass/index.html` (working tree, 2026-12-07)
- **Severity**: LOW
- **Category**: Accessibility
- **Depends on**: none strictly. If 004 is applied, keep its `first || reduce` immediate-swap branch; this plan wraps it in a fade.
- **Estimated scope**: 1 file, ~30 lines plus 2 CSS lines

## Problem

With `prefers-reduced-motion: reduce`:

1. **Replays give no feedback at all.** `playSpin` returns early, so the DialKit replay button and Space do nothing visible. A version switch changes the whole scene in one frame. Reduced motion should mean "gentler", not "nothing". `frosted-glass/index.html` ~line 354:
   ```js
   const playSpin = () => { if (!reduce) spinStart = clock.getElapsedTime() + SPIN.delay; };
   ```
   (If plan 002 is applied, the same `if (reduce) return;` is at the top of `playSpin`.)
2. **The setting is read once.** ~line 329:
   ```js
   const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || still;
   ```
   Changing the OS setting while the page is open has no effect until a reload.

## Target

- No movement under reduced motion. Feedback is **opacity only**, done on the `<canvas>` with a CSS transition. CSS is cheap and off the render loop. Curve: the strong ease-out `cubic-bezier(0.23, 1, 0.32, 1)`.
  - **Replay:** canvas opacity 1 → 0.55 over 150 ms, then back to 1 over 200 ms.
  - **Version switch:** canvas opacity 1 → 0 over 150 ms (the page background is `#000`, so this fades through black). Swap everything while it's hidden, then 0 → 1 over 200 ms.
- `reduce` follows the media query live. If it turns on mid-spin, the badge settles at rest straight away. If it turns off, the next replay spins normally.
- `?still` keeps forcing `reduce` on, as today.

## Repo conventions to follow

- Page CSS lives in the `<style>` block at the top of `frosted-glass/index.html`. Add the canvas transition there.
- Use `cubic-bezier(0.23, 1, 0.32, 1)` exactly.

## Steps

1. In the `<style>` block, add to the `canvas { ... }` rule:
   ```css
   canvas { transition: opacity 150ms cubic-bezier(0.23, 1, 0.32, 1); }
   ```
   Put this as a separate rule under the existing `canvas` rule so you don't have to edit that line.
2. Replace `const reduce = ...` with:
   ```js
   const reduceQuery = matchMedia("(prefers-reduced-motion: reduce)");
   let reduce = reduceQuery.matches || still;
   reduceQuery.addEventListener("change", () => {
     reduce = reduceQuery.matches || still;
     if (reduce) settleNow();
   });
   ```
   and add, after `playSpin` is defined:
   ```js
   function settleNow() {   // drop any spin in progress and rest facing front
     if (typeof spinState !== "undefined") { spinState.x = spinState.target = spinState.v = 0; turnQueued = false; }
     else spinStart = -Infinity;
   }
   ```
   (`spinState` exists if plan 002 was applied. Otherwise the old `spinStart` is used.)
3. Add a canvas dip helper next to `playSpin`:
   ```js
   // reduced motion: answer with a brief dim instead of movement; `mid` runs while dimmed
   function dip(to, mid) {
     canvas.style.transitionDuration = "150ms";
     canvas.style.opacity = String(to);
     setTimeout(() => {
       mid?.();
       canvas.style.transitionDuration = "200ms";
       canvas.style.opacity = "1";
     }, 150);
   }
   ```
4. Make `playSpin` answer under reduced motion. Change its first line from `if (reduce) return;` (or the `if (!reduce)` guard) to:
   ```js
   if (reduce) { if (!still) dip(0.55); return; }
   ```
5. Version switch under reduced motion. In `dial.subscribe`, find the code that swaps the version at once when reduced motion is on: the whole version block today, or the `if (first || reduce)` branch if plan 004 is applied. When `!first && reduce`, run the swap inside `dip(0, () => { ...swap... })`, so it happens while the canvas is hidden. Concretely, with plan 004 applied:
   ```js
   if (first || reduce) {
     const swap = () => {
       shape = SHAPES[version]; pendingRebuild = true;
       bgCanvas.getContext("2d").drawImage(BG[version], 0, 0); bgTex.needsUpdate = true;
       ambient.color.set(P.ambient); glassMat.specularColor.set(P.spec); streak.color.value.set(P.streak);
     };
     first ? swap() : dip(0, swap);
   }
   ```
   The DialKit colours applied by the `setValues` callback will land before the canvas is fully hidden (≤ 150 ms of colour change on a fading canvas). That's acceptable; don't try to defer them.
   Without plan 004, wrap the existing lines from `shape = SHAPES[version];` through `streak.color.value.set(P.streak);` the same way, for the `!first && reduce` case only.

## Boundaries

- Only `frosted-glass/index.html`. Do NOT change behaviour when reduced motion is off.
- Do NOT animate transform, scale or position under reduced motion. Opacity only.
- Do NOT remove `?still` handling.
- If the code doesn't match, STOP and report.

## Verification

- **Mechanical**: no console errors with reduced motion on or off.
- **Feel check** (DevTools → Rendering → "Emulate CSS media feature prefers-reduced-motion: reduce"):
  - On load, the badge appears at rest with no spin.
  - Replay button or Space: the scene dims briefly and comes back, with no movement.
  - Version switch: the scene fades to black, comes back in the other version, and the badge never visibly changes while shown.
  - Toggle the emulation on mid-spin (reduced motion off at load, press Space, switch emulation on). The badge goes to rest facing front, with no error.
  - Toggle it off again and press Space. A normal spin plays.
  - `?still`: replay does nothing at all (no dim), and the badge is at rest.
- **Done when**: every user action gives visible, movement-free feedback under reduced motion, and the setting is followed without a reload.
