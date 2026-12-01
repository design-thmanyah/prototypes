# 006 — Keyboard focus tilts the book, like mouse hover

- **Status**: DONE (applied and verified 2026-12-01)
- **Commit**: n/a — not a git repo. Snapshot: `index.html` as of 2026-12-01 (894 lines). Line numbers below refer to that snapshot.
- **Severity**: LOW
- **Category**: Missed opportunities / Accessibility
- **Depends on**: none. If plan 002 is applied first, the line numbers in `frame()` shift but the edited line is the same.
- **Estimated scope**: 1 file (`index.html`), ~4 lines in `frame()`

## Problem

With the mouse, the book under the pointer tips its top toward the reader (the hover tilt). With the keyboard (Tab into the shelf, then ← / →), the focused book gets a focus outline on its invisible hit area, but the 3D book itself doesn't react. Keyboard users get a weaker, flatter version of the same browsing.

```js
/* index.html:814 — current: only the pointer drives the tilt */
moving = spring(a.hover, hovered === j && selected !== j ? 1 : 0, dt, reduce.matches) || moving;
```

Focus already updates the label and requests a frame (`index.html:409–410`):

```js
a.addEventListener("focus", () => { focused = i; syncLabel(); requestFrame(); });
a.addEventListener("blur", () => { if (focused === i) focused = -1; syncLabel(); requestFrame(); });
```

## Target

- The tilt target for book `j` is 1 when `j` is hovered **or** `j` has **keyboard** focus (`:focus-visible`), and `j` is not the selected book.
- Mouse clicks and taps (which also focus the link but aren't `:focus-visible`) must not leave a book tilted.
- Same spring, same `HOVER_TILT` (0.21 rad), same reduced-motion behaviour: under reduced motion `hv` is forced to 0 at `index.html:815`, so focus also won't tilt.

## Repo conventions to follow

- Per-frame decisions are computed at the top of `frame()` (see `dt`, `moving`). Compute the keyboard-focus index once per frame there; don't call `matches()` 25 times inside the loop.

## Steps

1. In `frame()`, after `let o = 0, prev = null;` (`index.html:809`), add:
   ```js
   // keyboard focus tilts its book like hover does (mouse/tap focus doesn't count)
   const kbFocus = focused >= 0 && links[focused].matches(":focus-visible") ? focused : -1;
   ```
2. Change `index.html:814` to:
   ```js
   moving = spring(a.hover, (hovered === j || kbFocus === j) && selected !== j ? 1 : 0, dt, reduce.matches) || moving;
   ```

## Boundaries

- Do NOT change `HOVER_TILT`, the spring or the focus/blur listeners.
- Do NOT change the focus outline CSS.
- Do NOT make focus open the book (Space/Enter/click still do that).
- If the line doesn't match the excerpt, STOP and report.

## Verification

- **Mechanical**: serve with `python3 -m http.server 4173 --directory thmanyah-bookshelf` and check the console shows no errors.
- **Feel check**:
  - Click the page background, press Tab until a book is focused, then press ← and → a few times. The focused book tips its top toward you exactly like mouse hover, and the previous one settles back.
  - Click a book with the mouse, then click «أعده إلى الرف» with the mouse. The book returns and does **not** stay tilted, even though focus moves back to it. Pressing Escape instead is a keyboard action, so the book *should* tilt afterwards; that's expected.
  - On a touch device or emulator, tap a book and tap outside to close it. No leftover tilt.
  - Reduced-motion emulation on: keyboard focus doesn't tilt anything; the outline and label still update.
- **Done when**: keyboard focus tilts the book and pointer focus doesn't.
