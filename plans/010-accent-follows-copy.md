# 010 — Change the button colour together with the new copy when the version switches

- **Status**: DONE
- **Commit**: ae07c28 (plus the uncommitted in-app view in `frosted-glass/index.html`)
- **Severity**: LOW
- **Category**: Cohesion
- **Estimated scope**: 1 file, ~4 lines
- **Depends on**: 009 (it edits the same `.cta, .later` transition line; run 009 first)

## Problem

When the DialKit «Version» switches between green (basic, 35) and gold (premium, 70) in the in-app view, `setAppCopy()` changes the button colour immediately. The copy instead fades out (120ms), swaps, and fades back in (220ms, with a 2px blur). So the button announces the new plan before its words exist: for ~120ms a gold button sits under the green plan's headline.

```js
// frosted-glass/index.html:585-597 — current
function setAppCopy(k, animate) {
  const P = VERSIONS[k];
  const apply = () => { ui.title.innerHTML = P.title; ui.sub.innerHTML = P.sub; setAccent(P); };
  if (!animate || view !== "app") return apply();
  // the copy fades out, swaps, fades back in; the button colour eases across (CSS, 300 ms)
  setAccent(P);
  ui.copy.getAnimations().forEach((a) => a.cancel());
  const out = ui.copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: EASE_OUT, fill: "forwards" });
  out.finished.then(() => {
    ui.title.innerHTML = P.title; ui.sub.innerHTML = P.sub;
    ui.copy.animate([{ opacity: 0, filter: "blur(2px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 220, easing: EASE_OUT, fill: "backwards" });
    out.cancel();   // drop the held fade-out, or it keeps the copy hidden after the fade-in ends
  }).catch(() => {});
}
```

The comment also says "300 ms", but the CSS transition is 200ms.

## Target

- The colour change starts at the swap moment, when the new words begin fading in.
- It runs 220ms with `cubic-bezier(0.23, 1, 0.32, 1)`, the same duration and curve as the copy's fade-in, so colour and words arrive together.
- If the version is switched again mid-swap, the earlier swap's callback must not run. The existing `.catch` already covers that: cancelling `out` rejects `finished`. Keep it.

## Steps

1. In `setAppCopy`, delete the line `setAccent(P);` that sits directly under the comment.
2. In the `out.finished.then(() => { … })` callback, change its first line to:
   ```js
   ui.title.innerHTML = P.title; ui.sub.innerHTML = P.sub; setAccent(P);   // the button turns with the new words
   ```
3. Replace the comment with:
   ```js
   // the copy fades out, swaps, fades back in; the button colour turns at the swap, over the same 220 ms
   ```
4. In the CSS, add a rule after `.cta { background: var(--accent); color: #000; }` (line 57):
   ```css
   .cta { transition-duration: 220ms; }   /* matches the copy's fade-in when the plan switches */
   ```
   The `.cta:active, .later:active { transition-duration: 0ms; }` rule from plan 009 is more specific, so the press stays instant.

## Boundaries

- Do NOT change the fade durations (120ms out, 220ms in) or the blur.
- Do NOT change `apply()` (the non-animated path), which must still set everything at once.
- Do NOT change the 3D badge swap logic.

## Verification

- **Feel check** at `?app` (DevTools > Animations at 25% speed):
  - Switch Version to «المميزة (ذهبي)»: the button stays green while the old words fade out, then turns gold as the new words fade in, finishing together.
  - Switch back and forth quickly 3–4 times: it always ends on the last chosen version's colour and words, never mismatched.
  - Press-and-hold the button afterwards: the press is still instant (plan 009).
- **Done when**: the button colour and the copy never show different plans at the same time.
