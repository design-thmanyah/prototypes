# 007 — Keep the in-app page's text and buttons hidden until their entrance starts

- **Status**: DONE
- **Commit**: ae07c28 (plus the uncommitted in-app view in `frosted-glass/index.html`; line numbers below are from that working tree)
- **Severity**: HIGH
- **Category**: Purpose & frequency (a flash on first paint)
- **Estimated scope**: 1 file, ~6 lines

## Problem

In the in-app view (`frosted-glass/index.html?app`), the title, description, buttons and close button are fully visible while the 3D badge warms up (~1 s: shader compile plus GPU warm-up). When the warm-up ends, `openPage()` calls `riseUI()`, whose WAAPI animations use `fill: "backwards"`. That snaps every element to `opacity: 0` and then rises them in. So the viewer sees the page, sees it vanish, and then sees it arrive. Measured: 1.1 s after navigation, `#app-title` had computed opacity `1` and no running animations.

```css
/* frosted-glass/index.html:29 — current: nothing hides the UI before the entrance */
.ui { position: absolute; inset: 0; pointer-events: none; color: #fff; font-family: "Thmanyah Sans", system-ui, sans-serif; letter-spacing: 0; }
```

```js
// frosted-glass/index.html:574 — current
function riseUI() {
  ui.rise.forEach((el, i) => {
    el.getAnimations().forEach((a) => a.cancel());
    el.animate(reduce
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }],
      { duration: 300, delay: reduce ? 0 : 180 + i * 50, easing: EASE_OUT, fill: "backwards" });
  });
}
```

```js
// frosted-glass/index.html:866-869 — warm-up end, current
clock.start();
started = true;
if (!still) openPage();
frame();
```

## Target

- Until the first entrance starts, everything inside `.ui` that `riseUI()` animates is invisible. The status bar, island and home indicator stay visible: they are the phone, not the page.
- Mark this with a `data-entered` attribute on `#phone`. While it is absent, the entrance targets are `opacity: 0`.
- `riseUI()` sets `phone.dataset.entered = ""` in the same task in which it creates the animations. The `fill: "backwards"` animations hold each element at opacity 0 during its delay, so there is no gap.
- In the `?still` mode (`still === true`, which never calls `openPage()`), the page must show immediately. Set `data-entered` right after the warm-up when `still` is true.

```css
/* target, added after the .ui rules */
#phone:not([data-entered]) :is(.close, .copy, .actions) { opacity: 0; }
```

## Repo conventions to follow

- All in-app view CSS lives in the `<style>` block under the comment `/* ── In-app view … */`. Add the rule there, after `.ui > * { pointer-events: auto; }` (line 30).
- `phone` is already a module-level const: `const phone = document.getElementById("phone")` (line ~426).

## Steps

1. In the `<style>` block, after line 30 (`.ui > * { pointer-events: auto; }`), add:
   ```css
   #phone:not([data-entered]) :is(.close, .copy, .actions) { opacity: 0; }   /* hidden until riseUI() runs, so nothing flashes during the warm-up */
   ```
2. In `riseUI()`, add `phone.dataset.entered = "";` as the first line of the function body, before `ui.rise.forEach(...)`.
3. At the warm-up end (lines 866–869), change `if (!still) openPage();` to:
   ```js
   if (!still) openPage(); else phone.dataset.entered = "";
   ```

## Boundaries

- Do NOT change `riseUI()`'s keyframes, delays, durations or easing. Plan 008 does that.
- Do NOT hide `.status`, `.island` or `.home`.
- Do NOT touch the WebGL code.
- If the code above does not match what you find, STOP and report.

## Verification

- **Mechanical**: open `http://localhost:4191/frosted-glass/index.html?app`. In the console, immediately after load (before ~1 s), run `getComputedStyle(document.getElementById('app-title')).opacity`: it returns `"0"`. After 2 s it returns `"1"`.
- **Feel check**:
  - Reload `?app` several times: the screen shows only the phone chrome and the background, then the copy and buttons rise in once. No flash of the finished page.
  - In DevTools > Animations at 10% speed, confirm that the first frame of each rise starts at opacity 0 with nothing visible before it.
  - Load `?app&still`: the page is fully visible at once and stays visible.
  - Switch the DialKit «View» to المجسم and back to داخل التطبيق: the page rises in, with no flash.
  - With reduced motion turned on (Rendering panel): the copy fades in and never flashes first.
- **Done when**: no frame shows the copy or buttons before their entrance animation starts.
