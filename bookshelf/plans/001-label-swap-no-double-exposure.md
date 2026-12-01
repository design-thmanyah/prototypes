# 001 — Stop the label double-exposing on hover

- **Status**: DONE (applied and verified 2026-12-01)
- **Commit**: n/a — not a git repo. Snapshot: `index.html` as of 2026-12-01 (894 lines). Line numbers below refer to that snapshot.
- **Severity**: HIGH
- **Category**: Interruptibility / Purpose & frequency
- **Estimated scope**: 1 file (`index.html`), ~15 lines inside one function

## Problem

The label under the shelf (book title + author) crossfades every time its text changes. Hover changes it tens of times per visit: sliding the mouse along the shelf passes through a new book every ~50–200 ms. Two things go wrong:

1. Every change clones the old text into a new "outgoing" ghost that fades out over 150 ms. The ghosts are never cancelled, so they pile up. In a measured 600 ms mouse sweep there were **4 ghosts on screen at once**, overlapping the new title.
2. The incoming title animates with WAAPI keyframes from `opacity: 0`. Keyframes restart from zero on every change, so during a sweep the title keeps blinking back to fully transparent (measured minimum opacity: 0.00).

Result: during a normal hover pass the title flickers and shows several titles on top of each other.

```js
/* index.html:337 — current */
const IN = { duration: 210, easing: "cubic-bezier(.2,.65,.3,1)" };

/* index.html:348–363 — current */
const animate = !reduce.matches && typeof copy.animate === "function";
if (changed && animate && current >= 0 && el.dataset.on === "1") {
  const ghost = copy.cloneNode(true);
  ghost.classList.add("shelf-label-outgoing");
  ghost.setAttribute("aria-hidden", "true");
  stage.append(ghost);
  ghost.animate([{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-3px)" }], { duration: 150, easing: "ease-out" }).onfinish = () => ghost.remove();
}
current = i; selected = isSelected;
el.dataset.on = b ? "1" : "0";
el.dataset.selected = b && isSelected ? "1" : "0";
if (b) {
  title.textContent = b.title;
  meta.textContent = b.author || b.sub || "";
  if (changed && animate) copy.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "translateY(0)" }], IN);
}
```

## Target

- **Hover and keyboard focus swap the text instantly.** No ghost, no fade. These happen tens of times per visit, so the label should just follow the pointer.
- **Only a selection change animates**, i.e. a click/tap or Space that opens a different book while the label is in its selected state. It keeps the existing values exactly: outgoing 150 ms `ease-out` up 3px, incoming 210 ms `cubic-bezier(.2,.65,.3,1)` from 4px below. These are copied from the reference implementation on purpose; do not change them.
- **At most one ghost exists at any time.** Starting a new swap removes the previous ghost and cancels the previous incoming animation, so nothing stacks or restarts mid-fade.

## Repo conventions to follow

- Plain ES module in one file. No framework, no dependencies.
- The label module is the IIFE at `index.html:328–366` (`const label = (() => { … })();`). Keep all label state (`current`, `selected`, and the new `ghost` / `incoming` variables) inside it.
- Reduced motion is read from the module-level `reduce` MediaQueryList (`index.html:311`). Plan 004 changes the reduced-motion branch of this same function, so do this plan first.

## Steps

1. Inside the label IIFE, below `let current = -1, selected = false;` (`index.html:338`), add:
   ```js
   let ghost = null, incoming = null;   // at most one of each in flight
   ```
2. Replace the block from `const animate = …` (`index.html:348`) to the end of the `if (b) { … }` block (`index.html:363`) with:
   ```js
   // Only a change of the *selected* book animates. Hover/focus swaps are instant: they
   // happen tens of times a visit and a fade on each one double-exposes the title.
   const animate = changed && isSelected && current >= 0 && el.dataset.on === "1"
     && !reduce.matches && typeof copy.animate === "function";
   if (ghost) { ghost.remove(); ghost = null; }
   if (incoming) { incoming.cancel(); incoming = null; }
   if (animate) {
     const g = copy.cloneNode(true);
     g.classList.add("shelf-label-outgoing");
     g.setAttribute("aria-hidden", "true");
     stage.append(g);
     ghost = g;
     g.animate([{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-3px)" }],
               { duration: 150, easing: "ease-out" })
      .onfinish = () => { g.remove(); if (ghost === g) ghost = null; };
   }
   current = i; selected = isSelected;
   el.dataset.on = b ? "1" : "0";
   el.dataset.selected = b && isSelected ? "1" : "0";
   if (b) {
     title.textContent = b.title;
     meta.textContent = b.author || b.sub || "";
     if (animate) {
       incoming = copy.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "translateY(0)" }], IN);
       incoming.onfinish = () => { incoming = null; };
     }
   }
   ```
3. Leave everything above `const animate` (`cta`/`actions`/`tabIndex` handling) unchanged.

## Boundaries

- Do NOT touch the CSS for `.shelf-label*`. The fixed two-row layout (no layout shift) is deliberate.
- Do NOT change the 150 ms / 210 ms durations or either easing.
- Do NOT touch `syncLabel()` or the hover hit-testing in `mount()`.
- If the code at the cited lines doesn't match the excerpt (drift), STOP and report instead of improvising.

## Verification

- **Mechanical**: open `index.html` via `python3 -m http.server` and check the console shows no errors. Then paste in the console:
  ```js
  const wrap=document.querySelector('.shelf-wrap'), vr=wrap.getBoundingClientRect(), y=vr.bottom-150, stage=document.querySelector('.shelf-label-stage'), copy=stage.querySelector('.shelf-label-copy');
  document.querySelector('[data-shelf-return]').click(); await new Promise(r=>setTimeout(r,900));
  let maxG=0,minO=1; const t0=performance.now();
  await new Promise(r=>{(function f(n){const k=(n-t0)/600; wrap.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',clientX:vr.right-20-Math.min(1,k)*(vr.width-40),clientY:y,bubbles:true})); maxG=Math.max(maxG,stage.querySelectorAll('.shelf-label-outgoing').length); minO=Math.min(minO,+getComputedStyle(copy).opacity); k<1?requestAnimationFrame(f):r();})(t0);});
  ({maxG,minO})
  ```
  Expected: `maxG` is 0 and `minO` is 1 (before the fix: 4 and 0).
- **Feel check**:
  - Sweep the mouse fast across the shelf. The title changes cleanly with each book, never showing two titles and never blinking.
  - With book A open, click book B. The old title lifts and fades while the new one rises in (150/210 ms), as before.
  - Click A, then quickly B, then C (under 200 ms apart). Only one outgoing title is ever visible.
  - In DevTools → Animations, set speed to 10% and repeat the click sequence. Each swap cancels the previous animation instead of restarting the title from transparent.
- **Done when**: the console check prints `{maxG: 0, minO: 1}` and selection swaps still animate.
