# 013 — Make «لاحقًا» and the close button dismiss the page, then present it again

- **Status**: DONE
- **Commit**: ae07c28 (plus the uncommitted in-app view in `frosted-glass/index.html`)
- **Severity**: LOW (missed opportunity)
- **Category**: Missed opportunities (dead controls; exit motion)
- **Estimated scope**: 1 file, ~30 lines
- **Depends on**: 012 (`pageEl`, `presentPage`, `data-presented`), 009 (press styles). Run after them.

## Problem

The close button (`.close`) and «لاحقًا» (`.later`) look tappable and show press feedback, but do nothing. On the real upsell they dismiss the page. In the demo, tapping them is the most natural thing a viewer tries, and a dead button reads as broken. There is also no way to watch the opening again in the in-app view without the page snapping. The «أعد الحركة» replay only re-spins the badge and re-rises the copy in place.

```js
// frosted-glass/index.html:694-697 — current
onAction: (path) => {
  if (path.endsWith("replay")) openPage();
  if (path === "reset") dial.resetValues();
},
```

## Target

- **Dismiss**: tapping `.close` or `.later` slides `.page` down, `transform: none` → `translateY(100%)`, over **250ms** with `cubic-bezier(0.32, 0.72, 0, 1)`. The exit is faster than the 450ms present: a dismissal answers the user, so it gets out of the way.
- While dismissed, the screen shows black with the phone chrome (status bar, island, home indicator).
- After a **900ms** gap, `presentPage()` (plan 012) presents it again: slide-up, spin, rise and glow (plan 011). The demo loops on its own whenever the viewer dismisses.
- **Replay in the in-app view**: «أعد الحركة» dismisses with a short **300ms** gap and re-presents, so the replay shows the whole opening with no visible snap. In the model view it stays `openPage()`.
- **Guarding**: while a dismiss or its gap is running, more taps on close, later or replay are ignored. The page's own buttons can't be hit anyway while it is off-screen (`pointer-events: none` during the exit).
- **Reduced motion**: no slide. `.page` fades opacity 1 → 0 over 150ms `cubic-bezier(0.23, 1, 0.32, 1)`, waits the same gap, then `presentPage()` fades it back.
- «استعرض الباقات» (`.cta`) stays as it is: it would open the plans screen, which is out of scope.

## Repo conventions to follow

- WAAPI with `getAnimations().forEach((a) => a.cancel())` before starting, as in `riseUI` and plan 012's `presentPage`.
- `presentTimer` from plan 012 is a `setTimeout` handle. Clear it when dismissing so an open in progress can't fire into a dismissed page.

## Steps

1. After `presentPage` (plan 012), add:
   ```js
   const DISMISS = { duration: 250, easing: "cubic-bezier(0.32, 0.72, 0, 1)", gap: 900 };
   let dismissing = false;
   function dismissPage(gap = DISMISS.gap) {
     if (dismissing || view !== "app") return;
     dismissing = true;
     clearTimeout(presentTimer);
     pageEl.getAnimations().forEach((a) => a.cancel());
     pageEl.style.pointerEvents = "none";
     const out = reduce
       ? pageEl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: EASE_OUT, fill: "forwards" })
       : pageEl.animate([{ transform: "none" }, { transform: "translateY(100%)" }], { duration: DISMISS.duration, easing: DISMISS.easing, fill: "forwards" });
     out.finished.then(() => setTimeout(() => {
       pageEl.style.pointerEvents = "";
       dismissing = false;
       presentPage();          // cancels the held exit and slides (or fades) the page back in
     }, gap)).catch(() => { pageEl.style.pointerEvents = ""; dismissing = false; });
   }
   phone.querySelector(".close").addEventListener("click", () => dismissPage());
   phone.querySelector(".later").addEventListener("click", () => dismissPage());
   ```
   `presentPage()` cancels all animations on `pageEl` before starting, so the held `fill: "forwards"` exit is removed at the moment the present starts. Its `fill: "backwards"` keyframes then hold the page at `translateY(100%)` (or opacity 0), so nothing flashes.
2. In `setView`, add `dismissing = false; pageEl.style.pointerEvents = "";` at the top, so a view change mid-dismiss can't leave the page stuck. `presentPage()` (called when entering the in-app view) cancels the running exit.
3. Change the replay in `onAction`:
   ```js
   if (path.endsWith("replay")) view === "app" ? dismissPage(300) : openPage();
   ```

## Boundaries

- Do NOT add a click handler to `.cta`.
- Do NOT move the status bar, island or home indicator.
- Do NOT change `presentPage`'s timings (450ms, 250ms open point).
- If `presentPage`/`pageEl` do not exist (plan 012 not applied), STOP and report.

## Verification

- **Feel check** at `?app` (DevTools > Animations at 25% speed for the first pass, then full speed):
  - Tapping «لاحقًا» slides the page straight down, quicker than it came up. The status bar and island stay. After about a second, the page slides back up and plays the full opening (badge spin, copy rise, glow swell).
  - Tapping the close button does the same.
  - Tapping «لاحقًا» 5 times fast dismisses once and re-presents once, with no doubled or stuttering animation.
  - «أعد الحركة» in the in-app view: a quick dismiss and re-present with no visible snap. In the model view it only re-spins the badge.
  - Switching View during the 900ms gap: the in-app view comes back presented, never stuck off-screen.
  - With reduced motion: dismiss is a 150ms fade-out, then a fade-in, with no movement.
- **Done when**: both dismiss controls work, loop back to the opening, can't be double-triggered, and the in-app replay never snaps.
