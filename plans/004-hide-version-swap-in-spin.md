# 004 — Swap the badge while it's edge-on, and fade the scene light

- **Status**: DONE
- **Commit**: bf08dc7 + uncommitted DialKit/gold work in `frosted-glass/index.html` (working tree, 2026-12-07)
- **Severity**: MEDIUM
- **Category**: Missed opportunity
- **Depends on**: 002 (uses `spinState`, `turnQueued`, `releaseAt`, `dt`, `playSpin`)
- **Estimated scope**: 1 file, ~80 lines

## Problem

Switching DialKit → Badge → Version (green ⇄ gold) changes everything in one frame while the badge faces the viewer: the outline geometry, glass colours, ٨ streak colour, all light colours and the background. Only then does the spin start. The spin is the perfect place to hide that change, but it isn't used for it.

`frosted-glass/index.html` ~line 408, inside `dial.subscribe`:

```js
  if (badge.version !== version) {
    const first = version === null;
    version = badge.version;
    const P = VERSIONS[version];
    shape = SHAPES[version];
    pendingRebuild = true;
    paintBackground(P.bg);
    ambient.color.set(P.ambient);
    glassMat.specularColor.set(P.spec);
    streak.color.value.set(P.streak);
    if (!first) {
      dial.setValues({ glass: { tint: P.tint, glow: P.glow, depth: P.depth }, lighting: { keyColor: P.key, fillColor: P.fill, rimColor: P.rim } });
      playSpin();
      return;   // setValues calls back in with the new colours
    }
  }
```

Further down, the same subscribe applies the colours directly:

```js
  glassMat.color.set(g.tint);
  glassMat.emissive.set(g.glow);
  glassMat.attenuationColor.set(g.depth);
  ...
  key.intensity = l.key; key.color.set(l.keyColor);
  fill.intensity = l.fill; fill.color.set(l.fillColor);
  rim.intensity = l.rim; rim.color.set(l.rimColor);
```

## Target

- **The badge itself** (geometry, ٨ geometry, glass tint/glow/depth/specular, streak colour) swaps in one frame **at the moment the badge is edge-on** during the spin, so the swap can't be seen. Edge-on is when the spin has turned `EDGE_ON = (Math.PI / 2 - BASE.y) / (2 * Math.PI)` turns from where the new turn started. With `BASE.y = -0.22` that is ≈ 0.285 turns.
- **The scene** (background, ambient, key, fill and rim light colours) cross-fades from the old version to the new one over **360 ms**, using the strong ease-in-out `cubic-bezier(0.77, 0, 0.175, 1)`. The fade starts when the turn is released (after `SPIN.delay`), so it runs together with the fast part of the spin.
- The background cross-fade draws two pre-painted canvases (old and new) into `bgCanvas` with `globalAlpha`. It does NOT re-run `paintBackground` per frame: that function does a full-canvas grain loop and is too slow.
- Under reduced motion (`reduce === true`) there is no spin, so everything swaps at once, as today. Plan 006 improves that.

## Repo conventions to follow

- Version palettes live in `VERSIONS` (`tint, glow, depth, spec, streak, bg[3], ambient, key, fill, rim`). Read colours from there and from `dial.values`.
- The geometry is rebuilt by setting `pendingRebuild = true`; `frame()` calls `rebuild()` at most once per frame. Keep using that.

## Steps

1. Refactor the background painter to paint into any canvas, and pre-paint one canvas per version. Change `function paintBackground([c0, c1, c2])` to `function paintBackground([c0, c1, c2], cv = bgCanvas)`. Inside it:
   - use `const g = cv.getContext("2d")` instead of `bgCanvas.getContext("2d")`;
   - only set `bgTex.needsUpdate = true` when `cv === bgCanvas`.

   After the function, add:
   ```js
   const BG = {};
   for (const k of Object.keys(VERSIONS)) {
     BG[k] = document.createElement("canvas"); BG[k].width = BG[k].height = 1024;
     paintBackground(VERSIONS[k].bg, BG[k]);
   }
   const bgFrom = document.createElement("canvas"); bgFrom.width = bgFrom.height = 1024;   // snapshot for cross-fades
   ```
2. Add a cubic-bezier evaluator near `spring()`:
   ```js
   // CSS-style cubic-bezier(x1, y1, x2, y2) as a function of progress 0..1
   function cubicBezier(x1, y1, x2, y2) {
     const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
     const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
     const X = (u) => ((ax * u + bx) * u + cx) * u, Y = (u) => ((ay * u + by) * u + cy) * u;
     return (p) => {
       if (p <= 0) return 0; if (p >= 1) return 1;
       let lo = 0, hi = 1, u = p;
       for (let i = 0; i < 30; i++) { u = (lo + hi) / 2; if (X(u) < p) lo = u; else hi = u; }
       return Y(u);
     };
   }
   const easeInOut = cubicBezier(0.77, 0, 0.175, 1);
   const SCENE_FADE = 0.36;   // seconds
   ```
3. Add state next to `spinState`:
   ```js
   const EDGE_ON = (Math.PI / 2 - BASE.y) / (2 * Math.PI);   // turns from rest until the badge is edge-on (≈ 0.285)
   let pendingSwap = null;   // { key, at } — swap the badge when the spin passes `at` (turns)
   let sceneFade = null;     // { start, from: {ambient,key,fill,rim}, to: {...}, bgTo }
   ```
4. Add two functions after `rebuild()`:
   ```js
   function applyBadge(k) {             // the badge's own look, swapped in one frame
     const P = VERSIONS[k], g = dial.values.glass;
     shape = SHAPES[k]; pendingRebuild = true;
     glassMat.color.set(g.tint); glassMat.emissive.set(g.glow); glassMat.attenuationColor.set(g.depth);
     glassMat.specularColor.set(P.spec); streak.color.value.set(P.streak);
   }
   function startSceneFade(k, t) {      // scene light cross-fades with the spin
     const P = VERSIONS[k], l = dial.values.lighting;
     bgFrom.getContext("2d").drawImage(bgCanvas, 0, 0);
     sceneFade = {
       start: t,
       from: { ambient: ambient.color.clone(), key: key.color.clone(), fill: fill.color.clone(), rim: rim.color.clone() },
       to: { ambient: new THREE.Color(P.ambient), key: new THREE.Color(l.keyColor), fill: new THREE.Color(l.fillColor), rim: new THREE.Color(l.rimColor) },
       bgTo: BG[k],
     };
   }
   ```
   `applyBadge` and `startSceneFade` reference `dial`, which is declared later with `const`. That's fine: they are only called after it exists.
5. Rewrite the version block in `dial.subscribe` to:
   ```js
     if (badge.version !== version) {
       const first = version === null;
       version = badge.version;
       const P = VERSIONS[version];
       if (first || reduce) {           // nothing to hide it behind: swap at once
         shape = SHAPES[version]; pendingRebuild = true;
         bgCanvas.getContext("2d").drawImage(BG[version], 0, 0); bgTex.needsUpdate = true;
         ambient.color.set(P.ambient); glassMat.specularColor.set(P.spec); streak.color.value.set(P.streak);
       } else {
         pendingSwap = { key: version, at: null };   // `at` is set when the turn is released
       }
       if (!first) {
         dial.setValues({ glass: { tint: P.tint, glow: P.glow, depth: P.depth }, lighting: { keyColor: P.key, fillColor: P.fill, rimColor: P.rim } });
         playSpin();
         return;   // setValues calls back in with the new colours
       }
     }
   ```
   Delete the startup line that paints the background through `paintBackground(P.bg)` in this block; the `first` branch above replaces it.
6. In the same subscribe, guard the colour lines so a pending swap or a running fade owns them:
   ```js
     if (!pendingSwap) { glassMat.color.set(g.tint); glassMat.emissive.set(g.glow); glassMat.attenuationColor.set(g.depth); }
     ...
     key.intensity = l.key; fill.intensity = l.fill; rim.intensity = l.rim;
     if (!sceneFade && !pendingSwap) { key.color.set(l.keyColor); fill.color.set(l.fillColor); rim.color.set(l.rimColor); }
   ```
   (Replace the three existing `key/fill/rim` lines and the three `glassMat` colour lines.)
7. In `frame()`, extend the release line from plan 002 (keep any additions from plan 003):
   ```js
   if (turnQueued && t >= releaseAt) {
     spinState.target += 1; turnQueued = false;
     if (pendingSwap) { pendingSwap.at = spinState.target - 1 + EDGE_ON; startSceneFade(pendingSwap.key, t); }
   }
   ```
8. In `frame()`, after the sub-step loop and **before** the `if (pendingRebuild)` line runs, i.e. move `if (pendingRebuild) { rebuild(); pendingRebuild = false; }` to just after this block:
   ```js
   if (pendingSwap && pendingSwap.at !== null && spinState.x >= pendingSwap.at) { applyBadge(pendingSwap.key); pendingSwap = null; }
   if (sceneFade) {
     const p = Math.min((t - sceneFade.start) / SCENE_FADE, 1), w = easeInOut(p), F = sceneFade;
     ambient.color.copy(F.from.ambient).lerp(F.to.ambient, w);
     key.color.copy(F.from.key).lerp(F.to.key, w);
     fill.color.copy(F.from.fill).lerp(F.to.fill, w);
     rim.color.copy(F.from.rim).lerp(F.to.rim, w);
     const g2 = bgCanvas.getContext("2d");
     g2.globalAlpha = 1; g2.drawImage(bgFrom, 0, 0);
     g2.globalAlpha = w; g2.drawImage(F.bgTo, 0, 0); g2.globalAlpha = 1;
     bgTex.needsUpdate = true;
     if (p >= 1) sceneFade = null;
   }
   ```
   The `pendingRebuild` → `rebuild()` call must run after `applyBadge` in the same frame, so the new geometry is drawn on the swap frame.

## Boundaries

- Only `frosted-glass/index.html`. Do NOT change `VERSIONS` values, `SPIN`/`POP`, or the DialKit config.
- Do NOT re-run `paintBackground` per frame.
- If plan 002 is not applied, STOP.

## Verification

- **Mechanical**: no console errors. Switch versions 10 times rapidly; there should be no errors and the final state must match the selected version.
- **Feel check**:
  - Switch green → gold. The badge keeps its green face until it turns edge-on, then comes back around gold. In a 60 fps recording, step to the swap frame: the badge must be edge-on, or within ±15° of it, on that frame.
  - The background and the light on the glass warm up smoothly over about a third of a second, at the same pace as the spin. There's no single-frame colour jump in the background.
  - Switch back to green mid-spin. It finishes cleanly on green, with no flicker between versions.
  - Gold then thickness slider: still rebuilds live.
  - With `prefers-reduced-motion: reduce` emulated (DevTools → Rendering), switching swaps at once with no spin, as before.
- **Done when**: a frame-by-frame recording of a version switch shows no change on the badge's face while it's visible, and no single-frame background jump.
