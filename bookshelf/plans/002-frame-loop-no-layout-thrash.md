# 002 — Make each animation frame do only the work that changed

- **Status**: DONE (applied and verified 2026-12-01)
- **Commit**: n/a — not a git repo. Snapshot: `index.html` as of 2026-12-01 (894 lines). Line numbers below refer to that snapshot.
- **Severity**: MEDIUM
- **Category**: Performance
- **Estimated scope**: 1 file (`index.html`), ~40 lines in `frame()`, `pick()`, `updateHover()` and `updateNav()`

## Problem

While anything moves (hover tilt, a book opening, follow-scroll), `frame()` (`index.html:800–866`) runs every display frame and does three costly things.

1. **It recomputes every book, every frame.** For all 25 books it rebuilds the pose and calls `bounds()`, which projects every vertex of the book (thousands per book), even when only one book's spring is moving:
   ```js
   /* index.html:818–824 — current */
   const g = a.group;
   g.position.set(0, 0, 0);
   g.scale.setScalar(a.baseScale * (1 + (turn - 1) * t));
   g.rotation.set(tilt + t * OPEN_TILT, -(Math.PI / 2 + (OPEN_TURN - Math.PI / 2) * t), 0);
   g.updateMatrix();
   const lift = t * OPEN_LIFT, z = t * OPEN_DEPTH + BOOK.height * g.scale.y / 2 * Math.sin(tilt);
   const bx = bounds(a.silhouette, g.matrix);
   ```
2. **It writes layout styles for all 25 hit areas plus the row width every frame**, changed or not:
   ```js
   /* index.html:830–835, 841 — current */
   const li = items[j];
   li.style.transform = `translateX(${o}px)`;
   li.style.width = `${bx.width}px`;
   li.style.height = `${bx.height}px`;
   li.style.bottom = `${lift}px`;
   li.dataset.state = selected === j ? (t === 1 ? "opened" : "open") : t > 0 ? "closing" : "rest";
   …
   row.style.width = `${Math.max(W, o + tail)}px`;
   ```
3. **It reads layout right after those writes, forcing a synchronous reflow.** It calls `maxScroll()` (`scrollWidth`), `wrap.scrollLeft`, `updateNav()` (reads both again) and, while the pointer is over the shelf, `pick()` → `viewport.getBoundingClientRect()`:
   ```js
   /* index.html:373 */ const maxScroll = () => wrap.scrollWidth - wrap.clientWidth;
   /* index.html:849 */ target = Math.max(0, Math.min(maxScroll(), target));
   /* index.html:851 */ const d = target - wrap.scrollLeft;
   /* index.html:856 */ const sl = wrap.scrollLeft;
   /* index.html:861 */ updateNav();
   /* index.html:865 */ if (pointer && moving) updateHover();
   /* index.html:780 */ const r = viewport.getBoundingClientRect();   // inside pick()
   ```

It holds 60 fps on a desktop Mac. On a mid-range phone, these forced reflows plus 25× vertex projection are the most likely cause of dropped frames when a book opens. Whether the user can feel it can't be judged from code alone; the verification below measures it.

## Target

- A book's pose and `bounds()` are recomputed **only when its scale, tilt or open value changed** since the last frame. Otherwise the cached bounds are reused.
- DOM style and attribute writes happen **only when the value changed** (compared as strings rounded to 0.01 px).
- **Zero layout reads after the first write in a frame:**
  - `scrollLeft` is read once, at the top of `frame()`;
  - the maximum scroll is computed from the row width JS just set (`rowW - W`), not read from `scrollWidth`;
  - `pick()` uses a viewport rectangle captured when the pointer event arrives, not re-read in the frame.
- `updateNav()` only touches the DOM when one of its four booleans changes.
- No visual change at all: same poses, same positions, same timing.

## Repo conventions to follow

- Per-book state lives on the `entries[i]` objects created in `mount()` (see `open`, `hover`, `left`, `right`, `top`). Add new cache fields there: `poseKey`, `bx`, `css`.
- Module-level state for the shelf is declared at `index.html:369–371` (`let selected = -1, …`). Put the `updateNav` cache next to it.
- Keep comments short and explain *why*, as the existing ones do (e.g. `index.html:803–804`).

## Steps

1. **`updateNav` cache** (`index.html:374–381`). Replace the function with:
   ```js
   let navKey = "";
   function updateNav(pos = wrap.scrollLeft, max = maxScroll()) {
     // RTL shelf inside an LTR scroller: the start (first book) is at the right edge.
     const atStart = pos >= max - 2, atEnd = pos < 2, l = pos > 2, r = pos < max - 2;
     const key = `${+atStart}${+atEnd}${+l}${+r}`;
     if (key === navKey) return;          // nothing changed: don't touch the DOM
     navKey = key;
     prevBtn.disabled = atStart;
     nextBtn.disabled = atEnd;
     viewport.dataset.left = l ? "1" : "0";
     viewport.dataset.right = r ? "1" : "0";
   }
   ```
2. **Pointer rectangle captured at event time.** In `mount()`, replace `let pointer = null;` and `pick()` (`index.html:777–786`) with:
   ```js
   let pointer = null;   // { x, y } in viewport-local px, y measured up from the viewport bottom
   const pick = () => {
     if (!pointer) return -1;
     const x = pointer.x + wrap.scrollLeft, y = pointer.y;
     for (const a of entries) {
       if (x >= a.left - gapNow / 2 && x < a.right + gapNow / 2 && y >= FLOOR - 8 && y <= a.top + 8) return a.i;
     }
     return -1;
   };
   ```
   Then replace the `pointermove` listener (`index.html:794`) with:
   ```js
   wrap.addEventListener("pointermove", e => {
     if (e.pointerType === "touch") return;
     const r = viewport.getBoundingClientRect();          // read at event time, not in the frame
     pointer = { x: e.clientX - r.left, y: r.bottom - e.clientY };
     updateHover();
   }, { passive: true });
   ```
   `pick()` still reads `wrap.scrollLeft`. That's fine because it only runs from events and from the end of `frame()` (step 6), where `sl` is passed in. Change its signature to `const pick = (sl = wrap.scrollLeft) => { … const x = pointer.x + sl, …`, and `updateHover` to `const updateHover = sl => { const i = pick(sl); … }`.
3. **Read scroll once, at the top of `frame()`.** Right after `let moving = false;` (`index.html:807`) add:
   ```js
   const sl0 = wrap.scrollLeft;   // the only layout read in this frame — before any writes
   ```
4. **Per-book cache** (`index.html:818–837`). Replace the pose + bounds + DOM block inside the `for` loop with:
   ```js
   const g = a.group;
   const scale = a.baseScale * (1 + (turn - 1) * t);
   const poseKey = `${scale}|${tilt}|${t}`;
   if (poseKey !== a.poseKey) {                 // only re-project books whose pose changed
     g.position.set(0, 0, 0);
     g.scale.setScalar(scale);
     g.rotation.set(tilt + t * OPEN_TILT, -(Math.PI / 2 + (OPEN_TURN - Math.PI / 2) * t), 0);
     g.updateMatrix();
     a.bx = bounds(a.silhouette, g.matrix);
     a.poseKey = poseKey;
   }
   const bx = a.bx;
   const lift = t * OPEN_LIFT, z = t * OPEN_DEPTH + BOOK.height * scale / 2 * Math.sin(tilt);
   if (prev) o += gapNow + GAP_OPEN * Math.max(t, prev.open.value);
   const bottom = FLOOR + lift;
   a.left = o; a.right = o + bx.width; a.top = bottom + bx.height;
   g.position.set(o - bx.left, bottom - bx.bottom, z);
   g.updateMatrix();
   const li = items[j], css = a.css ??= {};
   const put = (k, v) => { if (css[k] !== v) { li.style[k] = v; css[k] = v; } };
   put("transform", `translateX(${o.toFixed(2)}px)`);
   put("width", `${bx.width.toFixed(2)}px`);
   put("height", `${bx.height.toFixed(2)}px`);
   put("bottom", `${lift.toFixed(2)}px`);
   const state = selected === j ? (t === 1 ? "opened" : "open") : t > 0 ? "closing" : "rest";
   if (li.dataset.state !== state) li.dataset.state = state;
   a.shadow.position.set(o + bx.width / 2, FLOOR - 1, -400);
   a.shadow.scale.set(bx.width + 18 + t * 12, 10 + t * 8, 1);
   o = a.right; prev = a;
   ```
   In `resize()` (`index.html:737–745`), after the `entries.forEach(a => { a.baseScale = …` line, add `entries.forEach(a => { a.poseKey = ""; });` so a size change re-projects every book.
5. **Row width and max scroll without reading layout** (`index.html:840–854`). Replace from `const tail = …` to the end of the follow `if` block with:
   ```js
   const tail = Math.max(...entries.map(a => FLOOR + a.open.value * 12));
   const rowW = Math.max(W, o + tail);
   if (rowW !== lastRowW) { row.style.width = `${rowW}px`; lastRowW = rowW; }
   const maxSL = Math.max(0, rowW - W);        // = scrollWidth - clientWidth, without reading it
   let sl = Math.min(sl0, maxSL);

   // keep the selected book in view, easing the native scroll
   if (followIndex >= 0) {
     const a = entries[followIndex], pad = Math.max(0, Math.min(36, (W - (a.right - a.left)) / 2));
     let target = followTarget;
     if (a.right > target + W - pad) target = a.right - W + pad;
     if (a.left < target + pad) target = a.left - pad;
     target = Math.max(0, Math.min(maxSL, target));
     followTarget = target;
     const d = target - sl;
     sl += reduce.matches || Math.abs(d) < 2 ? d : d * (1 - Math.exp(-14 * dt));
     if (Math.abs(d) > 1) moving = true; else if (!moving) followIndex = -1;
   }
   if (sl !== sl0) wrap.scrollLeft = sl;
   ```
   Declare `let lastRowW = -1;` next to `let W = 0, H = 0, …` (`index.html:736`), and reset `lastRowW = -1;` inside `resize()`.
6. **Use the computed scroll for the rest of the frame** (`index.html:856–865`). Delete `const sl = wrap.scrollLeft;` (`sl` now comes from step 5), and change:
   - `updateNav();` → `updateNav(sl, maxSL);`
   - `if (pointer && moving) updateHover();` → `if (pointer && moving) updateHover(sl);`

## Boundaries

- Do NOT change any motion constant (`HOVER_TILT`, `OPEN_*`, spring stiffness, `GAP*`, `FLOOR`), the `spring()` function or `bounds()`.
- Do NOT change geometry, materials, lighting or textures.
- Do NOT change CSS.
- The scroll listener at `index.html:401` (`updateNav(); requestFrame();`) stays as it is. It runs outside the frame, so its reads are fine.
- If any excerpt doesn't match the code (drift), STOP and report instead of improvising.

## Verification

- **Mechanical**: serve with `python3 -m http.server 4173 --directory thmanyah-bookshelf`, open `http://localhost:4173` and check the console shows no errors.
- **Before/after measurement** (Chrome): DevTools → Performance → CPU **6× slowdown**. Record: open a book, close it, then sweep the mouse across the shelf. Expected after the fix:
  - no purple "Forced reflow" warnings attributed to `frame`;
  - `bounds` appears only for the books that move;
  - most frames under 16.7 ms of scripting.

  Note the numbers before and after in the plan's PR or commit message.
- **Feel check**:
  - Open and close several books, and hover along the shelf. It must look identical to before: same tilt, same positions, same timing, and hit areas still exactly under the books (hover the very top edge of a tilted book).
  - Resize the window across 640 px (phone ↔ desktop sizes). Books re-scale correctly and nothing sticks at the old size; this tests the `poseKey` reset.
  - Click the arrow buttons: they still disable at the ends, and the right-edge fade still appears once scrolled.
  - On a real mid-range Android phone (or iPhone SE), open a book and watch the turn. It should be smooth with no stutter at the start.
- **Done when**: the Performance trace shows no forced reflow inside `frame` and the feel check finds no visual difference.
