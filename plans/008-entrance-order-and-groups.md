# 008 — Reorder the in-app entrance: content first, buttons as one group, close last and fade-only

- **Status**: DONE
- **Commit**: ae07c28 (plus the uncommitted in-app view in `frosted-glass/index.html`)
- **Severity**: MEDIUM
- **Category**: Purpose / Physicality & origin / Cohesion (covers audit findings 2, 3 and 6, which all change the same list and function)
- **Estimated scope**: 1 file, ~15 lines
- **Depends on**: 007 (it adds `phone.dataset.entered = ""` at the top of `riseUI()`; keep that line)

## Problem

`riseUI()` rises five elements in DOM-list order, each 10px with a 50ms stagger:

```js
// frosted-glass/index.html:556-560 — current
const ui = {
  title: document.getElementById("app-title"), sub: document.getElementById("app-sub"),
  copy: phone.querySelector(".copy"),
  rise: [phone.querySelector(".close"), document.getElementById("app-title"), document.getElementById("app-sub"), phone.querySelector(".cta"), phone.querySelector(".later")],
};
```

Three things are wrong with that:

1. **Order (finding 2):** the close button is first, so the first thing that moves on an upsell page is the way out. The eye should go badge → headline → offer → pay button, and only then notice the exit.
2. **Close physics (finding 3):** the close button sits in the top bar region next to the status bar. Top-bar controls don't rise from below; a 10px upward travel there reads as the screen's top edge loosening. It should only fade.
3. **Button group (finding 6):** `.cta` and `.later` rise 50ms apart as separate items. They are one action group, so this reads as two small hops.

## Target

| Step | Element | Keyframes | Delay | Duration | Easing |
|---|---|---|---|---|---|
| 1 | `#app-title` | opacity 0→1, `translateY(10px)`→`none` | 180ms | 300ms | `cubic-bezier(0.23, 1, 0.32, 1)` |
| 2 | `#app-sub` | same | 230ms | 300ms | same |
| 3 | `.actions` (both buttons together) | same | 280ms | 300ms | same |
| 4 | `.close` | opacity 0→1 only | 380ms | 200ms | same |

- The 180ms base delay stays: it lands the copy while the badge's spin is in its fast part.
- The close button starts 100ms after the button group, not 50ms. It is a separate, quieter beat.
- All animations keep `fill: "backwards"`.
- Under reduced motion (`reduce === true`), every element fades opacity 0→1 over 300ms with no delay and no transform. Keep this behaviour.

## Repo conventions to follow

- `EASE_OUT` is already defined: `const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";` (line 561). Use it.
- The motion is WAAPI (`el.animate`), with prior animations cancelled first (`el.getAnimations().forEach((a) => a.cancel())`). Keep that pattern so a replay restarts cleanly.

## Steps

1. Replace the `rise:` entry of `ui` (line 560) with a list of step objects:
   ```js
   rise: [
     { el: document.getElementById("app-title"), delay: 180 },
     { el: document.getElementById("app-sub"),   delay: 230 },
     { el: phone.querySelector(".actions"),      delay: 280 },
     { el: phone.querySelector(".close"),        delay: 380, fadeOnly: true, duration: 200 },   // top-bar control: fades, never travels
   ],
   ```
2. Replace the body of `riseUI()` (keep the `phone.dataset.entered = "";` line from plan 007 as its first line):
   ```js
   function riseUI() {
     phone.dataset.entered = "";
     ui.rise.forEach(({ el, delay, fadeOnly, duration = 300 }) => {
       el.getAnimations().forEach((a) => a.cancel());
       const move = !reduce && !fadeOnly;
       el.animate(move
         ? [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }]
         : [{ opacity: 0 }, { opacity: 1 }],
         { duration: reduce ? 300 : duration, delay: reduce ? 0 : delay, easing: EASE_OUT, fill: "backwards" });
     });
   }
   ```
3. Search the file for any other use of `ui.rise` (for example in a later plan's code). If one exists and expects plain elements, STOP and report.

## Boundaries

- Do NOT change the CSS press styles (plan 009), the copy swap in `setAppCopy` (plan 010) or anything in the WebGL frame loop.
- Do NOT change the delays' base (180ms) or the 10px distance.
- The `.cta` and `.later` buttons must no longer be animated individually by `riseUI()`.

## Verification

- **Mechanical**: open `?app`. After the entrance, in the console, run `[...document.querySelectorAll('#phone .cta, #phone .later')].map(e => e.getAnimations().length)`: it returns `[0, 0]`. The group animation lives on `.actions`.
- **Feel check** (DevTools > Animations, 10% speed, reload `?app`):
  - The order is headline → description → both buttons together → close.
  - The two buttons move as one block; their spacing never changes mid-rise.
  - The close button fades in place: in slow motion, its top edge stays at the same y in every frame.
  - The DialKit «أعد الحركة» button replays the same order with nothing stuck halfway (each replay cancels the previous run).
  - With reduced motion on: everything fades together, with no movement.
- **Done when**: the four-step order above plays, and the close button never translates.
