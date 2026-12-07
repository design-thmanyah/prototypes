# Prototypes

The skill makes two things from the same kit, look, icons and artwork:

| | Film | Prototype |
|---|---|---|
| What it is | An authored illustration: a script plays one story on a loop | A real, usable screen: the viewer clicks and taps, and it responds |
| For | Landing pages, feature cards, launch posts, docs heroes | Testing a flow, a stakeholder review, user testing, a handoff to engineering |
| `Stage` | `script`, `initial`, `poster`, `cursor` | `interactive`; no script, no cursor |
| State | The scene state the script sets with `a.set()` | The demo's own `useState` |
| A press | `a.click()` draws a cursor pressing | A real click or tap, or Enter/Space |
| Verify | `film.mjs --gate` | Click through every path in the browser (Verify below) |

Ask which one is wanted when the brief doesn't say. "Demo" on a marketing page means a film; "prototype", "clickable", "something we can test" or "try it" means a prototype. A screen can have both: build the film, then the prototype from the same markup and stylesheet (`examples/thm-paywall` and `examples/thm-paywall-proto`).

## Build one

```tsx
import { useState } from 'react'
import { Stage, tap, useSteps } from '../../kit'

export default function Prototype() {
  const [sheet, setSheet] = useState(false)
  const [phase, setPhase] = useState<'idle' | 'busy' | 'done'>('idle')
  const steps = useSteps()
  return (
    <Stage width={440} height={660} interactive>
      {() => (
        <>
          <span className="thm-btn" {...tap(() => setSheet(true))}>شاهد المباراة</span>
          <span className="thm-btn" data-variant="subscribe" {...tap(() => steps([[0, () => setPhase('busy')], [1000, () => setPhase('done')]]))}>اشترك الآن</span>
        </>
      )}
    </Stage>
  )
}
```

- **`<Stage interactive>`** keeps motion on (transitions, `Collapse`, `Roll`, `States` all animate on real changes), drops the scripted cursor, and gives every `data-tap` control the hand. Under reduced motion it still works, just without the motion.
- **State is yours.** Keep it in the component with `useState`; the Stage's render function reads it. Ignore the render's `s` argument.
- **`tap(onTap, label?)`** spreads onto any element: click, Enter and Space run it, it takes focus with a visible ring, and gets `role="button"`. Pass a label when the control is an icon. A radio-like card can override `role` after the spread.
- **`useSteps()`** runs timed steps from a handler (a spinner, then a check, then the sheet closes). A new call cancels the steps still pending, and unmounting cancels them all, so backing out mid-way never lands a stale step. `steps([])` cancels.
- **Every control on the path is real.** If it looks pressable on the path the brief describes, it responds: buttons, plan cards, toggles, tabs, the player's play/pause, close and back. Filler (`Bar`s, feed rows) stays inert, `aria-hidden`.
- **Always a way back.** A back control, a close on every sheet (its grabber and the dimmed page behind it), so the viewer can explore and start over without reloading.
- **Guard double taps with a ref.** A handler that starts a sequence ignores taps until it finishes. Check a `useRef` flag, not state: two taps in one frame both read the old state (`examples/thm-paywall-proto`). Choices lock while it runs.
- **Real data, still.** Real prices, real plan features, real crests and posters (`references/thmanyah.md`, Subscription and Artwork). A prototype is believed more than a film; a made-up number misleads more.

## The house rules still hold

Everything in `references/thmanyah.md` applies unchanged: the look, white primary and green/gold only for paying, RTL, Arabic copy, the font, the logos (never mark and label together), real artwork. Framing applies to the frame (a phone pinned in the stage, a window bleeding off an edge); restraint applies less, because a prototype can show more real words where the viewer will read them. Keep filler where the viewer won't go.

## Verify

`film.mjs` judges scripted motion; it can't press anything. Verify a prototype by using it:

1. Open it in the browser (`?capture=<id>` on the playground) and click through every path: the happy path, each choice, every back and close, a double tap on each sequence, backing out mid-sequence.
2. Look at each state after its transition settles: nothing cut, nothing overlapping, the press reading on the control that was pressed.
3. Tab through it with the keyboard: every control on the path takes focus in a sensible order and runs on Enter.
4. Check it at the phone width (`compact`) too.
5. `npm run typecheck` and `npm run check:css`.

Write what you clicked, and what you didn't, in `REHEARSAL.md` beside it.
