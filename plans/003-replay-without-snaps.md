# 003 — Stop replays from snapping the scale and the idle sway

- **Status**: DONE
- **Commit**: bf08dc7 + uncommitted DialKit/gold work in `frosted-glass/index.html` (working tree, 2026-12-07)
- **Severity**: MEDIUM
- **Category**: Physicality & origin
- **Depends on**: 002 (uses `spinState`, `turnQueued`, `releaseAt`, `dt`)
- **Estimated scope**: 1 file, ~30 lines

## Problem

On a replay (DialKit replay button, Space, or a version switch), three things jump in a single frame while the badge is in full view:

1. **Scale** drops from 1.00 to 0.84 at once. `frosted-glass/index.html` ~line 471:
   ```js
   const pop = st > 0 ? POP.from + (1 - POP.from) * spring(st, POP.zeta, POP.omega) : (st > -SPIN.delay ? POP.from : 1);
   ```
2. **Idle sway** is cut off. The sway weight `s` goes from 1 to 0 at once, so the tilt (up to 0.05 rad on X and 0.09 rad ≈ 5° on Y) and the bob (`model.position.y`, up to 0.04) snap back to rest. ~lines 474–476:
   ```js
   const settleAt = Math.min(6 / (SPIN.zeta * SPIN.omega), 4);   // ≈ 1.5 s with the default spring
   const settle = Math.min(Math.max((st - settleAt) / 0.8, 0), 1);
   const s = reduce ? 0 : sway * (Number.isFinite(spinStart) ? settle * settle * (3 - 2 * settle) : 1);
   ```

On first load nobody sees it, because the badge starts small. On every replay it's a visible jump.

## Target

- **Scale** is a live spring (ζ = `POP.zeta` = 0.62, ω = `POP.omega` = 9 rad/s), like the spin in plan 002.
  - On a replay its target becomes `POP.from` (0.84) for the delay window, then 1 when the turn is released. This gives a small dip-and-pop from wherever it is, never a jump.
  - On first load it starts *at* `POP.from`, as today.
- **Sway weight** is a smoothed value `swayAmt` in [0, 1]:
  - It heads to 0 while a turn is queued or the spin is moving, with time constant 0.12 s (a fast ease-out).
  - It heads back to 1 once the spin is at rest, with time constant 0.5 s.
  - It is frame-rate independent: `swayAmt += (goal - swayAmt) * (1 - Math.exp(-dt / tau))`.
- Remove `spinStart`, `st`, `settleAt` and `settle`: nothing uses them after this.

## Repo conventions to follow

- Plan 002's pattern: state object plus fixed 1/240 s semi-implicit Euler sub-steps inside `frame()`. Reuse the same loop, adding the pop spring alongside.
- `sway` (0 or 1) is the DialKit "idle sway" toggle. Keep multiplying by it.

## Steps

1. Next to `const spinState = ...` add:
   ```js
   const popState = { x: 1, v: 0, target: 1 };   // model scale, a live spring
   let swayAmt = 1;                               // idle sway weight, eased in and out
   ```
2. In `playSpin`, delete the line `spinStart = releaseAt;` and add `popState.target = POP.from;` after `turnQueued = true;`. Delete `let spinStart = -Infinity;`.
3. Where the entrance spin is first played (`if (!still) playSpin();`, after the plan 001 warm-up if present), make the first appearance start small:
   ```js
   if (!still && !reduce) { popState.x = POP.from; swayAmt = 0; }
   if (!still) playSpin();   // as if the sheet had just opened
   ```
4. In `frame()`, in the release line from plan 002, also release the pop:
   ```js
   if (turnQueued && t >= releaseAt) { spinState.target += 1; turnQueued = false; popState.target = 1; }
   ```
5. Inside the same sub-step `for` loop, after the spin lines, add:
   ```js
     const kp = POP.omega * POP.omega, cp = 2 * POP.zeta * POP.omega;
     popState.v += (-kp * (popState.x - popState.target) - cp * popState.v) * h;
     popState.x += popState.v * h;
   ```
6. Replace the `const pop = ...` line and `model.scale.setScalar(pop);` with:
   ```js
   model.scale.setScalar(popState.x);
   ```
7. Replace the three lines `const settleAt`, `const settle` and `const s = ...` with:
   ```js
   // idle sway eases out fast when a spin starts and back in slowly once it has settled
   const spinning = turnQueued || Math.abs(spinState.x - spinState.target) > 0.002 || Math.abs(spinState.v) > 0.01;
   const goal = spinning ? 0 : 1;
   swayAmt += (goal - swayAmt) * (1 - Math.exp(-dt / (goal < swayAmt ? 0.12 : 0.5)));
   const s = reduce ? 0 : sway * swayAmt;
   ```
8. Delete the `const st = t - spinStart;` line.

## Boundaries

- Only `frosted-glass/index.html`. Do NOT change the `POP` or `SPIN` defaults or the DialKit config.
- Do NOT touch the drag code (plan 005) or the version switch (plan 004).
- If plan 002 is not applied, STOP: this plan builds on it.

## Verification

- **Mechanical**: no console errors. Run `grep -n "spinStart\|settleAt" frosted-glass/index.html`; it should return nothing.
- **Feel check**:
  - Wait until the badge is idly swaying, then press Space. The sway fades out within about 0.15 s and the bob stops. There's no single-frame jump in tilt or height.
  - On replay, the badge dips slightly in size during the 120 ms delay and pops back as it turns. It never visibly shrinks in one frame.
  - Record at 60 fps and step through the replay press frame by frame. The scale and tilt change smoothly across every frame.
  - After the spin settles, the sway eases back in over about 1–1.5 s.
  - Turn off DialKit → Spin → Idle sway. The badge rests completely still between spins.
- **Done when**: no replay produces a discontinuity in scale, tilt or height in a frame-by-frame recording.
