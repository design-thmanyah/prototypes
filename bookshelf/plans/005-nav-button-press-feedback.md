# 005 — Press feedback on the shelf arrow buttons

- **Status**: DONE (applied and verified 2026-12-01)
- **Commit**: n/a — not a git repo. Snapshot: `index.html` as of 2026-12-01 (894 lines). Line numbers below refer to that snapshot.
- **Severity**: LOW
- **Category**: Physicality & origin / Accessibility (hover gating)
- **Estimated scope**: 1 file (`index.html`), ~8 lines of CSS

## Problem

The two round arrow buttons next to «المزيد» (`.shelf-nav`) give no physical feedback when pressed. They only change background on hover. That hover is also not gated, so on touch screens a tap leaves the button stuck grey (touch fires a "sticky" hover):

```css
/* index.html:66–73 — current */
.shelf-nav {
  width: 32px; height: 32px; display: grid; place-items: center;
  border: 1px solid var(--border-l1); border-radius: 50%;
  background: transparent; color: var(--fg-primary); cursor: pointer;
  transition: background .16s, opacity .16s;
}
.shelf-nav:hover:not(:disabled) { background: var(--surface-l2); }
.shelf-nav:disabled { opacity: .28; cursor: default; }
```

## Target

- **Press:** `transform: scale(0.97)` on `:active` (not when disabled), with `transition: transform 160ms` using the strong ease-out `cubic-bezier(0.23, 1, 0.32, 1)`. This applies to mouse and touch alike: press feedback is useful on both.
- **Hover background:** only on devices that really hover, `@media (hover: hover) and (pointer: fine)`.
- **Reduced motion:** no scale; the background change stays.

## Repo conventions to follow

- If plan 003 has been applied, `:root` already has `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);`. Use `var(--ease-out)`. If it hasn't, add that exact line to the `:root` block (`index.html:28–41`) as step 0.
- Keep `.16s` for background and opacity, as the existing rule does (matches the reference site).

## Steps

0. (Only if `--ease-out` is missing from `:root`) add `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);   /* strong ease-out for UI entrances */` to `:root`.
1. Replace `index.html:66–72` (the `.shelf-nav` rule and the `.shelf-nav:hover…` rule) with:
   ```css
   .shelf-nav {
     width: 32px; height: 32px; display: grid; place-items: center;
     border: 1px solid var(--border-l1); border-radius: 50%;
     background: transparent; color: var(--fg-primary); cursor: pointer;
     transition: background .16s, opacity .16s, transform 160ms var(--ease-out);
   }
   @media (hover: hover) and (pointer: fine) {
     .shelf-nav:hover:not(:disabled) { background: var(--surface-l2); }
   }
   .shelf-nav:active:not(:disabled) { transform: scale(0.97); }
   ```
2. Before the closing `</style>` add:
   ```css
   @media (prefers-reduced-motion: reduce) {
     .shelf-nav, .shelf-nav:active:not(:disabled) { transform: none; }
   }
   ```

## Boundaries

- Do NOT change the button markup, size, icons or the scroll behaviour (`page()` / `scrollBy`).
- Do NOT add press feedback to other elements in this plan.
- If the CSS doesn't match the excerpt, STOP and report.

## Verification

- **Mechanical**: serve with `python3 -m http.server 4173 --directory thmanyah-bookshelf` and reload. No console errors.
- **Feel check**:
  - Desktop: press and hold an arrow button. It shrinks slightly (barely visible, about 1 px) and springs back on release. The hover background still appears.
  - DevTools device toolbar (touch emulation) or a real phone: tap an arrow. It presses in, and afterwards it is **not** left grey.
  - A disabled arrow (at either end of the shelf) does not press in.
  - Reduced-motion emulation on: no scale on press; the hover background is unchanged.
- **Done when**: both arrows press in at 0.97 for 160 ms, never stay grey after a tap, and don't scale with reduced motion on.
