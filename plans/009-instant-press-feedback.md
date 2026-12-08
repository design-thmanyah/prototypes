# 009 — Make the button press land instantly, and ease only the release

- **Status**: DONE
- **Commit**: ae07c28 (plus the uncommitted in-app view in `frosted-glass/index.html`)
- **Severity**: MEDIUM
- **Category**: Interruptibility & timing (symmetric press timing)
- **Estimated scope**: 1 file, ~3 CSS lines

## Problem

The in-app buttons follow TDS: a press is a colour change, not a moving pill. The CSS comment above the rules records that as a deliberate decision; keep it. But the colour change runs through the same 200ms built-in `ease` in both directions, so on a quick tap the pressed colour has barely appeared by the time the finger lifts. The press feels late, and a tap shows almost nothing.

```css
/* frosted-glass/index.html:55-60 — current */
.cta, .later { height: 44px; min-width: 160px; padding: 0 36px; border: 0; border-radius: 999px; cursor: pointer;
  font: 500 16px/24px "Thmanyah Sans", system-ui, sans-serif; transition: background-color 200ms ease; }
.cta { background: var(--accent); color: #000; }
.cta:active { background: var(--accent-pressed); }
.later { background: transparent; color: #fff; }
.later:active { background: rgba(255, 255, 255, 0.12); }
```

## Target

- Press in: the pressed colour applies on the first frame (`0ms`).
- Release: it eases back over 200ms with the strong ease-out `cubic-bezier(0.23, 1, 0.32, 1)`, not the built-in `ease`.
- No transform on either button. TDS presses are colour only.

```css
/* target */
.cta, .later { …unchanged… transition: background-color 200ms cubic-bezier(0.23, 1, 0.32, 1); }
.cta:active, .later:active { transition-duration: 0ms; }   /* the press lands at once; only the release eases */
```

The close button (`.close`, line ~44) already uses `transition: transform 150ms cubic-bezier(0.23, 1, 0.32, 1)` with `:active { transform: scale(0.94) }`. That is the TDS mobile glass button's own press. Leave it.

## Repo conventions to follow

- The strong ease-out used everywhere in this file is `cubic-bezier(0.23, 1, 0.32, 1)` (for example line 11 and the `.close` rule).

## Steps

1. On line 56, change `transition: background-color 200ms ease;` to `transition: background-color 200ms cubic-bezier(0.23, 1, 0.32, 1);`.
2. After line 60 (`.later:active { … }`), add:
   ```css
   .cta:active, .later:active { transition-duration: 0ms; }   /* the press lands at once; only the release eases */
   ```

## Boundaries

- Do NOT add `transform`/`scale` to `.cta` or `.later`.
- Do NOT change the `.close` rules.
- Do NOT change `--accent` or `--accent-pressed` values.

## Verification

- **Mechanical**: in DevTools, force the `:active` state on `.cta` (Styles > :hov): the computed `transition-duration` is `0s`. Unforced, it is `0.2s`.
- **Feel check** at `?app`:
  - A quick click on «استعرض الباقات» visibly darkens the button for the whole time the mouse is down, then fades back.
  - Holding the button shows the pressed colour at once, with no fade-in.
  - The same is true for «لاحقًا» (its 12% white fill appears instantly).
  - In both versions (green, then gold via the DialKit «Version» control), the pressed colour is the darker shade of that version's colour.
- **Done when**: the press is instant and the release is a 200ms ease-out, for both buttons.
