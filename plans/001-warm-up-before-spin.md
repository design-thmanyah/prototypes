# 001 — Compile and render once before the entrance spin starts

- **Status**: DONE
- **Commit**: bf08dc7 + uncommitted DialKit/gold work in `frosted-glass/index.html` (plans written against the working tree on 2026-12-07)
- **Severity**: HIGH
- **Category**: Performance
- **Estimated scope**: 1 file (`frosted-glass/index.html`), ~15 lines

## Problem

The entrance spin is the whole point of this prototype: a 360° spring turn that plays when a bottom sheet opens. Its fast part happens early (half a turn at 0.30 s, peak ~2 turns/s).

On a fresh load the first `renderer.render` compiles the glass `MeshPhysicalMaterial` (transmission, custom `onBeforeCompile`) and the ٨ material. Measured with a `longtask` PerformanceObserver on the local preview: **a 695 ms long task starting ~769 ms after navigation**, plus **a second 681 ms long task at ~1908 ms**. The spin is started on the clock *before* that first render, so the first stall swallows the 120 ms delay and the fastest half-turn. The viewer first sees the badge already deep into its turn. The second stall lands inside the spin's settle (the spin settles at ~1.65 s).

Current code, `frosted-glass/index.html` ~line 458 and the loop start:

```js
if (!still) playSpin();   // as if the sheet had just opened

// ── Loop ─────────────────────────────────────────────────────────────────────
const q = new THREE.Quaternion(), qd = new THREE.Quaternion(), e = new THREE.Euler();
function frame() {
  ...
}
frame();
```

`playSpin` reads the clock (`spinStart = clock.getElapsedTime() + SPIN.delay`), which is also what starts the `THREE.Clock` (it auto-starts on first read).

## Target

1. Nothing is visible until every shader is compiled and one full frame (with its transmission pass) has been rendered off-screen.
2. The clock starts and the spin is armed **after** that warm-up, on the first frame the viewer actually sees.
3. The cause of the second ~680 ms stall is found and either removed by the same warm-up or reported.

## Repo conventions to follow

- Three.js r169 from jsDelivr via the import map at the top of the file. `renderer.compileAsync(scene, camera)` exists in r169; use it. No new dependencies.
- The module already uses top-level `await` (e.g. `const SHAPES = Object.fromEntries(await Promise.all(...))`), so awaiting here is fine.

## Steps

1. Directly above `if (!still) playSpin();` add the warm-up. Hide the canvas while it runs so the warm-up frame is never seen:

   ```js
   // Warm-up: compile every shader and render one full frame (transmission pass included)
   // before anything is shown or timed. Otherwise the first render stalls ~0.7 s and the
   // stall eats the start of the entrance spin.
   canvas.style.visibility = "hidden";
   model.scale.setScalar(still ? 1 : POP.from);
   await renderer.compileAsync(scene, camera);
   renderer.render(scene, camera);
   await new Promise(requestAnimationFrame);
   canvas.style.visibility = "";
   clock.start();   // time starts now, on the first frame the viewer sees
   ```

2. Leave `if (!still) playSpin();` and `frame();` after it, unchanged.

3. Find the second stall. In Chrome, open DevTools → Performance, tick "Disable cache" in Network, start recording, reload `http://localhost:4191/frosted-glass/`, stop after 4 s. Find the long task about 1.1 s after the first one and read its heaviest bottom-up frames.
   - If it is shader work (`getProgram`, `compileShader`, `linkProgram`, `WebGLRenderer.compile`): some material changes program after the first frame. A likely cause is a property whose change alters shader defines. Find which material it is (log `renderer.info.programs.length` each frame for the first 3 s and note when it grows). Then make the warm-up render in step 1 happen with that property already in its final state (e.g. move the warm-up after `dial.subscribe(..., true)` has run, which it already is if you placed it as in step 1).
   - If it is texture upload or mipmap generation (`texImage2D`, `generateMipmap`) for the transmission render target or the background `CanvasTexture`, add a second `renderer.render(scene, camera)` inside the warm-up and check again.
   - If it is anything else, or you can't remove it within these boundaries, **stop and report** the top 5 bottom-up frames. Don't guess.

## Boundaries

- Only `frosted-glass/index.html`. Do NOT change the spin spring, its delay or any DialKit control.
- Do NOT change materials, geometry or lighting values to make compilation cheaper.
- If the code above doesn't match what you find, STOP and report instead of improvising.

## Verification

- **Mechanical**: load `http://localhost:4191/frosted-glass/` (python http.server from the repo root, port 4191) with the console open. There should be no errors. Then paste this in the console within 1 s of load:
  ```js
  new PerformanceObserver(l => l.getEntries().forEach(e => console.log("longtask", Math.round(e.startTime), Math.round(e.duration)))).observe({ type: "longtask", buffered: true });
  ```
  Compare the timestamps with the first visible frame: no long task over 100 ms between the first visible frame and 2 s after it.
- **Feel check**: hard-reload 5 times and watch only the badge:
  - The first frame you see is the badge facing you, slightly small (84%). It is never already turned.
  - The turn starts fast and smooth with no hitch in the first half-turn. It overshoots slightly (~5°) and settles.
  - With `?still` in the URL, the badge appears at rest at full size, with no spin.
  - Record the screen at 60 fps and step frame by frame through the first 0.5 s. No frame should hold for more than 2 frames.
- **Done when**: the long-task check above passes, and a frame-by-frame recording shows the spin starting from 0°.
