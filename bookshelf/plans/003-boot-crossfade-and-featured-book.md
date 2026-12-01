# 003 — Smooth page load: crossfade to 3D, open the featured book without scrolling

- **Status**: DONE (applied and verified 2026-12-01)
- **Commit**: n/a — not a git repo. Snapshot: `index.html` as of 2026-12-01 (894 lines). Line numbers below refer to that snapshot.
- **Severity**: MEDIUM
- **Category**: Missed opportunities (state change that teleports) / Purpose
- **Estimated scope**: 1 file (`index.html`), ~6 lines of CSS and ~20 lines of JS at the end of `mount()`

## Problem

Page load shows two jumps one after the other (confirmed in screenshots taken 0 ms and 1 s after load):

1. **Flat-to-3D swap in a single frame.** The flat backup spines render first. `mount()` waits for fonts (up to 1.5 s, `index.html:693`), then sets `data-gl="1"`, which hides every spine at once while the WebGL canvas appears with different lighting and colour:
   ```css
   /* index.html:140–141 — current */
   .shelf-gl { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
   .books[data-gl="1"] .shelf-spine { visibility: hidden; }
   ```
   ```js
   /* index.html:875–883 — current */
   viewport.append(cv);
   root.dataset.gl = "1";
   glReady = true;
   links.forEach(a => a.setAttribute("aria-expanded", "false"));
   resize();
   cancelAnimationFrame(raf); raf = 0; frame(performance.now());
   // start at the beginning of the RTL shelf (right edge)
   wrap.scrollLeft = maxScroll(); followTarget = wrap.scrollLeft;
   frame(performance.now() + 16);
   ```
2. **The shelf scrolls by itself.** 350 ms later the featured book (كيف نقرأ «باتمان حلوان», index 8) opens. Because the shelf starts at book 1, the follow-scroll then slides it about 8 books to the left. It also fires even if the shelf is below the fold:
   ```js
   /* index.html:885–887 — current */
   // present the featured book
   const featured = BOOKS.findIndex(b => b.featured);
   if (featured >= 0) setTimeout(() => selectBook(featured), 350);
   ```

## Target

- **Crossfade from flat to 3D.** When the first WebGL frame is ready, fade the canvas in and the flat spines out together: **200 ms, `cubic-bezier(0.23, 1, 0.32, 1)`** (strong ease-out), opacity only. The hit areas already sit at the 3D books' positions before the fade starts (`data-gl="1"` positions them), so the flat spines fade out in the same place the 3D books fade in.
- **Start with the featured book already in view.** Before the first paint, set the scroll so the featured book is centred: `scrollLeft = clamp((left + right) / 2 − W / 2, 0, maxScroll)`. There is no animated scroll at load.
- **Open the featured book only once the shelf is at least 50% visible**, then 350 ms later, and only if the user hasn't already opened or is opening a book. Only the book itself moves; the shelf doesn't slide.
- Add the curve as a token: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);` in `:root`.

## Repo conventions to follow

- CSS custom properties live in the single `:root` block at `index.html:28–41` (e.g. `--k`, `--row-h`, `--bleed`). Add `--ease-out` there with a short trailing comment like the others.
- WebGL-dependent CSS is keyed off `.books[data-gl="1"]` (`index.html:141–142`). Use a second attribute, `data-gl-ready`, for "the first 3D frame has been shown".
- `mount()` already uses an `IntersectionObserver` with `{ rootMargin: "100px" }` (`index.html:870`); follow that style.

## Steps

1. In `:root` (`index.html:28`), add after the `--k` line:
   ```css
   --ease-out: cubic-bezier(0.23, 1, 0.32, 1);   /* strong ease-out for UI entrances */
   ```
2. Replace `index.html:140–141` with:
   ```css
   .shelf-gl { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; opacity: 0; transition: opacity 200ms var(--ease-out); }
   .shelf-spine { transition: opacity 200ms var(--ease-out), visibility 0s linear 200ms; }
   /* flat spines and the 3D canvas crossfade once the first WebGL frame is ready */
   .books[data-gl-ready="1"] .shelf-gl { opacity: 1; }
   .books[data-gl-ready="1"] .shelf-spine { opacity: 0; visibility: hidden; }
   ```
   (Leave line 142, `.books[data-gl="1"] .shelf-item { … }`, unchanged.)
3. Replace `index.html:881–887` (from `// start at the beginning…` through the `setTimeout(() => selectBook(featured), 350);` line) with:
   ```js
   // Start where the featured book is already in view, so opening it never slides the shelf.
   const featured = BOOKS.findIndex(b => b.featured);
   if (featured >= 0) {
     const a = entries[featured];
     wrap.scrollLeft = Math.max(0, Math.min(maxScroll(), (a.left + a.right) / 2 - W / 2));
   } else {
     wrap.scrollLeft = maxScroll();             // beginning of the RTL shelf (right edge)
   }
   followTarget = wrap.scrollLeft;
   frame(performance.now() + 16);

   // Crossfade flat spines → 3D after the hidden-canvas state has been painted once.
   requestAnimationFrame(() => requestAnimationFrame(() => { root.dataset.glReady = "1"; }));

   // Present the featured book once the shelf is actually on screen.
   if (featured >= 0) {
     const io = new IntersectionObserver(es => {
       if (!es.some(e => e.intersectionRatio >= .5)) return;
       io.disconnect();
       setTimeout(() => { if (selected < 0 && pending < 0) selectBook(featured); }, 350);
     }, { threshold: .5 });
     io.observe(viewport);
   }
   ```
4. In the `webglcontextlost` handler (`index.html:873`), also clear the new attribute so the flat spines come back:
   ```js
   cv.addEventListener("webglcontextlost", e => { e.preventDefault(); root.removeAttribute("data-gl"); delete root.dataset.glReady; cv.remove(); });
   ```
5. In the `mount().catch(…)` line (`index.html:892`), also clear it: `root.removeAttribute("data-gl"); delete root.dataset.glReady;`.

## Boundaries

- Do NOT change the font wait (`fontsReady`) or its 1.5 s cap.
- Do NOT change the open/close spring, the follow-scroll easing or any motion constant.
- Do NOT change `selectBook()`.
- The initial `requestAnimationFrame(() => { wrap.scrollLeft = maxScroll(); … })` at `index.html:891` (before WebGL) stays: it positions the flat fallback at the start of the shelf.
- If any excerpt doesn't match the code (drift), STOP and report instead of improvising.

## Verification

- **Mechanical**: serve with `python3 -m http.server 4173 --directory thmanyah-bookshelf`. The console shows no errors on load. With "Disable cache" on, reload and run `document.querySelector('.books').dataset.glReady` after 3 s; expected `"1"`.
- **Feel check**:
  - Reload with DevTools → Network → "Slow 4G" so the fonts take a moment. The flat spines appear, then soften into the 3D books in place, with no single-frame pop and nothing jumping sideways.
  - In DevTools → Animations at 10% speed, the canvas fade and the spine fade run together, and the spines fade out where the 3D books fade in.
  - On load, the shelf does **not** scroll by itself. The featured book is roughly centred and swings open about 350 ms after the shelf is on screen.
  - Make the window short so the shelf starts below the fold, then reload. The featured book is still closed; scroll down and it opens once the shelf is half visible.
  - Click any book within the first 300 ms of load. The featured book must not then open over the user's choice.
  - Phone width (375 px): the featured book is centred and fits fully when open.
- **Done when**: no visible pop or sideways slide happens on load at any width, and the featured book opens only once the shelf is on screen.
