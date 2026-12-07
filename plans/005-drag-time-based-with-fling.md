# 005 — Make dragging frame-rate independent and give it momentum

- **Status**: DONE
- **Commit**: bf08dc7 + uncommitted DialKit/gold work in `frosted-glass/index.html` (working tree, 2026-12-07)
- **Severity**: MEDIUM
- **Category**: Interruptibility
- **Depends on**: 002 (uses `dt` in `frame()`; if 002 isn't applied, add the `dt`/`lastT` lines from 002 step 2 first)
- **Estimated scope**: 1 file, ~25 lines

## Problem

Dragging the badge turns it. On release it eases back to the reference pose. Two problems:

1. **The easing is per frame, not per second.** On a 120 Hz display the badge returns twice as fast as on 60 Hz. `frosted-glass/index.html` ~line 465:
   ```js
   if (!dragging) { target.x *= 0.96; target.y *= 0.96; }   // ease back to the reference pose
   pose.x += (target.x - pose.x) * 0.12;
   pose.y += (target.y - pose.y) * 0.12;
   ```
2. **No momentum.** Letting go mid-flick stops the badge dead and it just drifts home. The pointer handlers (~line 295) only track position:
   ```js
   canvas.addEventListener("pointerdown", (e) => { dragging = true; last = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
   canvas.addEventListener("pointermove", (e) => {
     if (!dragging) return;
     target.y += (e.clientX - last[0]) * 0.006;
     target.x += (e.clientY - last[1]) * 0.006;
     last = [e.clientX, e.clientY];
   });
   const release = () => { dragging = false; };
   ```

## Target

- The same feel at 60 Hz as today, expressed per second:
  - Return to rest: `target *= Math.exp(-dt / 0.408)`. This is 0.96 per frame at 60 fps: τ = −1 / (60 · ln 0.96) = 0.408 s.
  - Pose follow: `pose += (target - pose) * (1 - Math.exp(-dt / 0.130))`. This is 0.12 per frame at 60 fps: τ = −1 / (60 · ln 0.88) = 0.130 s.
- **Fling:** during a drag, track pointer velocity (rad/s, smoothed over moves). On release, that velocity keeps pushing `target` and decays with time constant 0.25 s. Clamp each axis to ±6 rad/s so a hard flick can't send it wild. The existing return-to-rest still applies on top, so it always comes home.
- Grabbing the badge during a fling stops the fling at once.

## Repo conventions to follow

- Drag constants are inline numbers next to the code (`0.006` rad per px). Keep that style: one comment per constant.
- `dt` is seconds since last frame, capped at 1/20, computed at the top of `frame()` (plan 002).

## Steps

1. Replace `let dragging = false, last = null;` with:
   ```js
   let dragging = false, last = null;
   const fling = { x: 0, y: 0 };   // rad/s carried after release
   ```
2. Replace the three pointer handlers and `release` with:
   ```js
   canvas.addEventListener("pointerdown", (e) => {
     dragging = true; last = [e.clientX, e.clientY, e.timeStamp];
     fling.x = fling.y = 0;           // grabbing stops any fling
     canvas.setPointerCapture(e.pointerId);
   });
   canvas.addEventListener("pointermove", (e) => {
     if (!dragging) return;
     const dx = (e.clientX - last[0]) * 0.006, dy = (e.clientY - last[1]) * 0.006;   // 0.006 rad per px
     const dtm = Math.max((e.timeStamp - last[2]) / 1000, 1 / 240);
     target.y += dx; target.x += dy;
     // smoothed pointer velocity, so one jittery event doesn't decide the fling
     fling.y += (dx / dtm - fling.y) * 0.4;
     fling.x += (dy / dtm - fling.x) * 0.4;
     last = [e.clientX, e.clientY, e.timeStamp];
   });
   const release = (e) => {
     if (!dragging) return;
     dragging = false;
     // a pause before letting go means no fling
     if (e && e.timeStamp - last[2] > 80) fling.x = fling.y = 0;
     fling.x = Math.max(-6, Math.min(6, fling.x));
     fling.y = Math.max(-6, Math.min(6, fling.y));
   };
   ```
   Keep the two `addEventListener` lines for `pointerup` and `pointercancel` as they are.
3. In `frame()`, replace the three easing lines with:
   ```js
   if (!dragging) {
     target.x += fling.x * dt; target.y += fling.y * dt;
     const decay = Math.exp(-dt / 0.25);            // fling dies out in ~0.75 s
     fling.x *= decay; fling.y *= decay;
     const home = Math.exp(-dt / 0.408);            // = 0.96 per frame at 60 fps
     target.x *= home; target.y *= home;
   }
   const follow = 1 - Math.exp(-dt / 0.130);        // = 0.12 per frame at 60 fps
   pose.x += (target.x - pose.x) * follow;
   pose.y += (target.y - pose.y) * follow;
   ```

## Boundaries

- Only `frosted-glass/index.html`. Do NOT change the spin, the scale pop, the sway or DialKit.
- Do NOT add a library for gestures.
- Do NOT make a fling trigger a full spin. That's a separate idea, out of scope.
- If the code doesn't match, STOP and report.

## Verification

- **Mechanical**: no console errors. Click without moving: nothing should move (fling stays 0).
- **Feel check**:
  - Drag slowly and let go after holding still for a moment. The badge returns home exactly as before: same speed, no extra drift.
  - Flick sideways and release mid-motion. The badge keeps turning briefly in the flick direction, slows, then comes home. It never spins more than about half a turn.
  - Grab the badge during a fling. It stops under the finger at once.
  - Compare a 60 Hz and a 120 Hz display (or use Chrome's CPU throttling to drop the frame rate). The return home takes the same time.
  - On a phone (touch), a flick feels like the desktop one, with no jitter at release.
- **Done when**: the return time is the same at any frame rate, and a flick carries visible momentum.
