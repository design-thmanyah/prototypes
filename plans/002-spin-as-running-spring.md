# 002 — Run the spin as a live spring so a replay continues from where the badge is

- **Status**: DONE
- **Commit**: bf08dc7 + uncommitted DialKit/gold work in `frosted-glass/index.html` (working tree, 2026-12-07)
- **Severity**: HIGH
- **Category**: Interruptibility
- **Estimated scope**: 1 file, ~40 lines changed

## Problem

The spin angle comes from a closed-form spring evaluated at "time since the spin started". Any replay sets a new start time, so a replay **during** a spin makes the badge jump from its current angle (e.g. 200°) straight back to 0°. Replays happen from the DialKit replay button, the Space key, and every version switch.

`frosted-glass/index.html` ~line 353:

```js
let spinStart = -Infinity;
const playSpin = () => { if (!reduce) spinStart = clock.getElapsedTime() + SPIN.delay; };
```

`frame()` ~line 469:

```js
  const st = t - spinStart;
  const spin = spring(st, SPIN.zeta, SPIN.omega);
  const spinVel = (spring(st + 1 / 240, SPIN.zeta, SPIN.omega) - spin) * 240;   // turns per second
```

## Target

The spin is a damped spring whose state (position `x` in turns, velocity `v` in turns/s) is integrated every frame toward an integer `target`.

- A replay adds one turn to the target, after `SPIN.delay` seconds. A replay mid-spin keeps the current angle and speed and simply turns one more time.
- With zero starting velocity it must trace the same curve as today's closed form: ζ = 0.8, ω = 5 rad/s (stiffness 25, damping 8, mass 1). That gives half a turn at 0.30 s, ~5.5° of overshoot at 1.05 s, and settled by 1.65 s.
- Integration uses semi-implicit Euler in fixed sub-steps of 1/240 s, so it is stable and identical at 60 and 120 Hz.

## Repo conventions to follow

- `SPIN` (`{ delay, zeta, omega, lean }`) is filled from DialKit via `fromSpring(...)` in `dial.subscribe`. Keep reading `SPIN.zeta`, `SPIN.omega` and `SPIN.delay` live each frame, so the DialKit spring control keeps working.
- Keep the existing `spring(t, zeta, omega)` function: `POP` (scale) and the idle-sway fade still use it until plan 003.

## Steps

1. Replace the two lines `let spinStart = -Infinity;` and `const playSpin = ...` with:

   ```js
   // The spin is a live spring (in turns) chasing an integer target. A replay adds a turn
   // after SPIN.delay, so a replay mid-spin carries on from the current angle and speed.
   const spinState = { x: 0, v: 0, target: 0 };
   let turnQueued = false, releaseAt = Infinity;
   let spinStart = -Infinity;   // still used by the scale pop and sway fade (see plan 003)
   const playSpin = () => {
     if (reduce) return;
     turnQueued = true;
     releaseAt = clock.getElapsedTime() + SPIN.delay;
     spinStart = releaseAt;
   };
   ```

2. In `frame()`, add a frame delta right after `const t = clock.getElapsedTime();`. Use this, not `clock.getDelta()`: mixing the two corrupts the clock.

   ```js
   const dt = Math.min(t - lastT, 1 / 20); lastT = t;   // seconds since last frame, capped after tab switches
   ```
   and declare `let lastT = 0;` next to `const q = new THREE.Quaternion(), ...` above `function frame()`.

3. Replace the three lines `const st = ...`, `const spin = ...` and `const spinVel = ...` with:

   ```js
   const st = t - spinStart;
   if (turnQueued && t >= releaseAt) { spinState.target += 1; turnQueued = false; }
   // semi-implicit Euler, fixed 1/240 s sub-steps: same motion at any frame rate
   const k = SPIN.omega * SPIN.omega, c = 2 * SPIN.zeta * SPIN.omega;
   for (let n = Math.ceil(dt * 240), h = dt / n, i = 0; i < n; i++) {
     spinState.v += (-k * (spinState.x - spinState.target) - c * spinState.v) * h;
     spinState.x += spinState.v * h;
   }
   // once at rest, fold back to 0 (whole turns look identical) so the numbers stay small
   if (!turnQueued && Math.abs(spinState.x - spinState.target) < 1e-4 && Math.abs(spinState.v) < 1e-4) {
     spinState.x = spinState.target = spinState.v = 0;
   }
   const spin = spinState.x, spinVel = spinState.v;   // turns, turns per second
   ```

4. Leave the rest of `frame()` unchanged (the `pop`, `settle`, `s` and `e.set(...)` lines). They already use `spin`, `spinVel` and `st`.

## Boundaries

- Only `frosted-glass/index.html`. Do NOT change the `SPIN`/`POP` defaults, the DialKit config, the lean formula, or the scale/sway logic (that is plan 003).
- Do NOT remove `spring()` or `fromSpring()`.
- If the code doesn't match the excerpts, STOP and report.

## Verification

- **Mechanical**: no console errors on load. In the console, check that the curve matches the old one. This needs a temporary debug handle: add `window.__spin = spinState;`, remove it before you finish. Sample `__spin.x` at 0.30 s after release; it should be 0.5 ± 0.03.
- **Feel check**:
  - Load the page: the entrance spin looks exactly as before (one turn, slight overshoot, settles).
  - Press Space at the moment the badge is edge-on, mid-turn. It must **not** jump back. It keeps turning in the same direction and finishes one extra full turn.
  - Press Space 5 times quickly. Each press adds at most one queued turn per delay window. There are no jumps, and it ends facing front.
  - In DialKit → Spin → Spring, switch to Time and set bounce to 0. The spin has no overshoot.
  - With DevTools "Rendering → Frame rendering stats", compare a 60 Hz and a 120 Hz display (or throttle with the CPU 4× slowdown). The duration is the same.
- **Done when**: a replay mid-spin never changes the angle discontinuously, and the default spin's timing matches the spec in the file's comment block.
