# 012 — Present the in-app page by sliding it up from the bottom, as iOS does

- **Status**: DONE
- **Commit**: ae07c28 (plus the uncommitted in-app view in `frosted-glass/index.html`)
- **Severity**: LOW (missed opportunity)
- **Category**: Missed opportunities (spatial origin)
- **Estimated scope**: 1 file, ~35 lines; small markup move
- **Depends on**: 007 (`data-entered`), 008 (`riseUI` shape) and 011 (`openPage(fresh)`). Run those first.

## Problem

The upsell is a full-screen page the app presents when it opens. On iOS, a full-screen cover slides up from the bottom edge. Here the page simply exists: the badge spins and the copy rises in place, so nothing tells the viewer that a page was put in front of the app. That spatial story is the point of the in-app view.

The page content (WebGL canvas, close button, copy, buttons) and the phone's own chrome (status bar, island, home indicator) are currently siblings inside `.ui`, so they can't move separately:

```html
<!-- frosted-glass/index.html:68-84 — current (long attributes trimmed) -->
<div class="glass"><div class="screen">
  <div class="ui">
    <div class="status" aria-hidden="true"> … </div>
    <span class="island" aria-hidden="true"></span>
    <button class="close" …> … </button>
    <div class="copy"><h1 id="app-title"></h1><p id="app-sub"></p></div>
    <div class="actions"> … </div>
    <span class="home" aria-hidden="true"></span>
  </div>
</div></div>
```

```js
// frosted-glass/index.html:598-604 — current: the canvas is moved into the screen in the in-app view
function setView(v) {
  view = v;
  document.body.classList.toggle("app", v === "app");
  (v === "app" ? screenEl : document.body).prepend(canvas);
  [BASE.x, BASE.y] = POSES[v];
  resize();
  if (started) openPage(true);
}
```

## Target

- A new `.page` wrapper holds the canvas and `.ui` (close, copy, actions). The status bar, island and home indicator move out of `.ui` to sit after `.page` inside `.screen`, so they stay put and draw above the moving page.
- **Present**: `.page` animates `transform: translateY(100%)` → `none` over **450ms** with `cubic-bezier(0.32, 0.72, 0, 1)` (the iOS drawer curve). This is GPU-only: a transform on a composited layer, so the WebGL canvas is not re-rendered for it.
- **250ms** into the slide, call `openPage(true)`. The spin (with its 120ms `SPIN.delay`) and the copy rise (180ms base delay) then start as the page settles, not while it is still travelling fast.
- Before the first present (during the warm-up), `.page` sits off-screen at `translateY(100%)`, so only the phone chrome over black is visible.
- Behind the page, the screen is plain black (`.screen` already has `background: #000`).
- **Reduced motion**: no slide. `.page` fades opacity 0 → 1 over 200ms `cubic-bezier(0.23, 1, 0.32, 1)`, and `openPage(true)` runs at once.
- `?still`: the page is shown in place, with no animation.
- Model view: unchanged; `openPage(true)` runs as today.
- Re-presenting cancels any running page animation first, so it is never stacked. It also clears plan 007's `data-entered`, so on a re-present (plan 013) the copy is hidden during the slide and rises in once, instead of showing and then blinking out at the 250ms point.

## Repo conventions to follow

- In-app CSS lives under `/* ── In-app view … */` in `<style>`. WAAPI is used for one-off entrances (see `riseUI`), with `getAnimations().forEach((a) => a.cancel())` before restarting.
- `EASE_OUT` (`"cubic-bezier(0.23, 1, 0.32, 1)"`) is defined at line ~561.

## Steps

1. **Markup.** Restructure lines 68–84 to the following. Keep every child element exactly as it is; only move them:
   ```html
   <div class="glass"><div class="screen">
     <div class="page">
       <div class="ui">
         <button class="close" …unchanged…>…</button>
         <div class="copy"><h1 id="app-title"></h1><p id="app-sub"></p></div>
         <div class="actions">…unchanged…</div>
       </div>
     </div>
     <div class="status" aria-hidden="true">…unchanged…</div>
     <span class="island" aria-hidden="true"></span>
     <span class="home" aria-hidden="true"></span>
   </div></div>
   ```
2. **CSS.** Add after the `.screen` rule (line 27):
   ```css
   .page { position: absolute; inset: 0; }
   #phone:not([data-presented]) .page { transform: translateY(100%); }   /* off-screen until presented */
   ```
   `.status`, `.island` and `.home` are already `position: absolute` with offsets from the screen, so they need no change.
3. **JS: grab the page.** Next to `const phone = …, screenEl = …` (line ~426), add `pageEl = phone.querySelector(".page")` to the same declaration.
4. **JS: the canvas goes into the page.** In `setView`, change `(v === "app" ? screenEl : document.body).prepend(canvas);` to `(v === "app" ? pageEl : document.body).prepend(canvas);`.
5. **JS: add `presentPage`** after `openPage`:
   ```js
   const PRESENT = { duration: 450, easing: "cubic-bezier(0.32, 0.72, 0, 1)", openAt: 250 };   // iOS full-screen cover
   let presentTimer = 0;
   function presentPage() {
     clearTimeout(presentTimer);
     pageEl.getAnimations().forEach((a) => a.cancel());
     phone.dataset.presented = "";
     if (still) return;
     delete phone.dataset.entered;   // plan 007: keep the copy hidden until riseUI() runs, or a re-present would show it, then blink it out at openAt
     if (reduce) {
       pageEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: EASE_OUT, fill: "backwards" });
       openPage(true);
       return;
     }
     pageEl.animate([{ transform: "translateY(100%)" }, { transform: "none" }], { duration: PRESENT.duration, easing: PRESENT.easing, fill: "backwards" });
     presentTimer = setTimeout(() => openPage(true), PRESENT.openAt);   // the badge and copy start as the page settles
   }
   ```
6. **JS: route fresh opens in the in-app view through it.**
   - In `setView`, change `if (started) openPage(true);` to `if (started) (v === "app" ? presentPage() : openPage(true));`.
   - At the warm-up end, change the `openPage(true)` call to `if (!still) (view === "app" ? presentPage() : openPage(true)); else { phone.dataset.entered = ""; phone.dataset.presented = ""; }`.
7. Leave the «أعد الحركة» replay calling `openPage()`. Plan 013 changes it.

## Boundaries

- Do NOT animate `top`, `bottom` or `margin`. Use `transform` only.
- Do NOT move the status bar, island or home indicator with the page.
- Do NOT change `riseUI`, the spin, or the resize maths. The canvas keeps the same size: `.page` fills `.screen` exactly.
- If the canvas renders blank or mis-sized after the move into `.page`, STOP and report. Don't patch the resize code.

## Verification

- **Mechanical**: at `?app`, the console shows no errors, and `document.querySelector('.page canvas')` is not null. In the model view, the canvas is a child of `body` again.
- **Feel check** (DevTools > Animations at 10–25% speed, reload `?app`):
  - During the warm-up you see only the black screen, status bar, island and home indicator.
  - The page slides up from below the screen's bottom edge, fast at first then settling, with the badge already in it. The status bar and island never move.
  - The badge starts its spin and the headline starts rising just as the page lands, not while it is still flying.
  - Switching View to المجسم and back replays the slide.
  - With reduced motion: the page fades in, with no movement.
  - Frame rate during the slide stays smooth (Performance panel: no long frames beyond the usual render).
- **Done when**: every fresh open in the in-app view is a slide-up from the bottom (a fade under reduced motion), with the chrome fixed on top.
