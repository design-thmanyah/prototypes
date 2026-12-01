# 004 — Reduced motion: keep the label's fade, drop only the movement

- **Status**: DONE (applied 2026-12-01; reduced-motion feel check still to run in DevTools)
- **Commit**: n/a — not a git repo. Snapshot: `index.html` as of 2026-12-01 (894 lines), **after plan 001 is applied**.
- **Severity**: LOW
- **Category**: Accessibility
- **Depends on**: 001 (edits the same function; apply 001 first)
- **Estimated scope**: 1 file (`index.html`), ~8 lines of JS and 4 lines of CSS

## Problem

When the system setting "Reduce motion" is on, the label loses **all** feedback. Changing the selected book swaps the title in a single frame, and the actions row («اقرأ المقال» / «أعده إلى الرف») still slides 3px. Reduced motion should mean fewer and gentler animations, not none: opacity changes help people see what changed and involve no movement.

After plan 001 the gate looks like this (`index.html`, label IIFE):

```js
/* current, after plan 001 */
const animate = changed && isSelected && current >= 0 && el.dataset.on === "1"
  && !reduce.matches && typeof copy.animate === "function";
```

and the actions row's CSS (`index.html:150–155`) always includes a 3px `translateY`:

```css
/* index.html:150–155 — current */
.shelf-label-actions {
  display: flex; flex: 0 0 auto; align-items: baseline; gap: 12px;
  opacity: 0; transform: translateY(-3px); visibility: hidden; pointer-events: none;
  transition: opacity .15s ease-out, transform .18s ease-out, visibility linear .18s;
}
.shelf-label[data-selected="1"] .shelf-label-actions { opacity: 1; transform: translateY(0); visibility: visible; pointer-events: auto; transition-delay: 0s; }
```

## Target

With `prefers-reduced-motion: reduce`:

- **Selection swap:** outgoing title fades `opacity 1 → 0` over **150 ms `ease-out`**; incoming title fades `opacity 0 → 1` over **150 ms `ease-out`**. No `transform` in either keyframe set.
- **Actions row:** fades only (`opacity 150 ms ease-out`), with no `translateY`.
- **Hover/focus swaps stay instant**, as plan 001 made them for everyone.
- **Without reduced motion nothing changes:** still 150 ms up 3px out, and 210 ms `cubic-bezier(.2,.65,.3,1)` in from 4px below.
- The 3D book's open/close stays as it is under reduced motion (it already snaps, `spring(…, reduce.matches)`). Turning a book is movement, so snapping is the correct reduced-motion behaviour there.

## Repo conventions to follow

- The reduced-motion flag is the module-level `const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")` (`index.html:311`). Read `reduce.matches` at call time; don't cache it, because the user can toggle it live.
- Keyframes for the label are written inline as arrays of `{ opacity, transform }` objects. Keep that style.

## Steps

1. In the label IIFE, change the gate from plan 001 so reduced motion no longer disables the swap:
   ```js
   const animate = changed && isSelected && current >= 0 && el.dataset.on === "1"
     && typeof copy.animate === "function";
   const still = reduce.matches;   // reduced motion: fade only, no movement
   ```
2. Change the outgoing ghost's `animate` call to:
   ```js
   g.animate(still
       ? [{ opacity: 1 }, { opacity: 0 }]
       : [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-3px)" }],
     { duration: 150, easing: "ease-out" })
    .onfinish = () => { g.remove(); if (ghost === g) ghost = null; };
   ```
3. Change the incoming `animate` call to:
   ```js
   incoming = copy.animate(still
       ? [{ opacity: 0 }, { opacity: 1 }]
       : [{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "translateY(0)" }],
     still ? { duration: 150, easing: "ease-out" } : IN);
   incoming.onfinish = () => { incoming = null; };
   ```
4. In the CSS, after the `.shelf-label[data-selected="1"] .shelf-label-actions { … }` rule (`index.html:155`), add:
   ```css
   @media (prefers-reduced-motion: reduce) {
     .shelf-label-actions,
     .shelf-label[data-selected="1"] .shelf-label-actions { transform: none; transition: opacity .15s ease-out, visibility linear .15s; }
   }
   ```

## Boundaries

- Do NOT touch the non-reduced values (150 ms / 210 ms, `cubic-bezier(.2,.65,.3,1)`, 3px / 4px).
- Do NOT re-enable animation for hover/focus swaps (plan 001's rule stands).
- Do NOT touch the WebGL frame loop or the springs.
- If plan 001 hasn't been applied, or the code doesn't match the excerpts, STOP and report.

## Verification

- **Mechanical**: serve with `python3 -m http.server 4173 --directory thmanyah-bookshelf` and check the console shows no errors.
- **Feel check**:
  - DevTools → Rendering → "Emulate CSS media feature prefers-reduced-motion: reduce". Open book A, then click book B. The title fades from A to B in place, with no upward or downward drift. The actions row fades in without sliding.
  - In DevTools → Animations at 10% speed, confirm the label keyframes contain only `opacity`.
  - Turn the emulation off without reloading, then click another book. The 4px rise and 3px lift come back, which shows `reduce.matches` is read live.
  - Hover across the shelf in both modes. The title swaps instantly, with no fade.
- **Done when**: under reduced motion every label change is opacity-only, and with reduced motion off the behaviour is identical to after plan 001.
