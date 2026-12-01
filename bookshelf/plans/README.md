# Bookshelf animation plans

Written from an animation audit of `index.html` (snapshot 2026-12-01, 894 lines; not a git repo, so there is no commit hash). Each plan is self-contained: hand it to any engineer or coding agent as is.

**Deliberately not changed:** these values are copied from the reference implementation (grokipedia.com "Most read" shelf) and stay as they are:
- the open/close spring (critically damped, ω = 10);
- the hover tilt (0.21 rad), lift 12 px and depth 72 px;
- the open book's ×1.2 scale and 0.27 rad turn;
- the label timings: 150 ms out, 210 ms in with `cubic-bezier(.2,.65,.3,1)`;
- the follow-scroll easing `1 − e^(−14·dt)`.

| # | Plan | Severity | Status |
|---|---|---|---|
| 001 | [Stop the label double-exposing on hover](001-label-swap-no-double-exposure.md) | HIGH | DONE |
| 002 | [Make each animation frame do only the work that changed](002-frame-loop-no-layout-thrash.md) | MEDIUM | DONE |
| 003 | [Smooth page load: crossfade to 3D, open the featured book without scrolling](003-boot-crossfade-and-featured-book.md) | MEDIUM | DONE |
| 004 | [Reduced motion: keep the label's fade, drop only the movement](004-reduced-motion-keep-label-fade.md) | LOW | DONE (reduced-motion feel check pending) |
| 005 | [Press feedback on the shelf arrow buttons](005-nav-button-press-feedback.md) | LOW | DONE |
| 006 | [Keyboard focus tilts the book, like mouse hover](006-keyboard-focus-tilts-book.md) | LOW | DONE |

## Recommended order

1. **001**: the most visible problem, a small edit.
2. **004**: edits the same function as 001. Apply it straight after 001 (it requires 001).
3. **003**: adds the `--ease-out` token that 005 reuses.
4. **005**: depends on the token from 003, or adds it itself if 003 hasn't been applied.
5. **002**: the largest edit (the `frame()` loop). Do it once the smaller plans are in, then re-run their feel checks, since 002 must not change any visual.
6. **006**: a two-line change in `frame()`. Apply it after 002 to avoid line-number drift; it works either way.

## Dependencies

- 004 → requires 001.
- 005 → uses `--ease-out` from 003 (falls back to adding it).
- 002 and 006 both touch `frame()`: apply them one at a time, never in parallel.
- All plans edit only `index.html`. Run them one after another, not in parallel.

## How to verify all of them together

Serve the folder with `python3 -m http.server 4173 --directory thmanyah-bookshelf`, open `http://localhost:4173`, and run each plan's **Feel check** at:
- desktop width;
- 375 px phone width (DevTools device toolbar);
- with reduced motion emulated (DevTools → Rendering).
