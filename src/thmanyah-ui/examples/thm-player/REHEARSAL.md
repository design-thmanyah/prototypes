# Rehearsal: thm-player
Gold: dark-hero (kept: stage size, corner bleed, list rhythm, one change on its own control; changed: mirrored to RTL, Thmanyah look, a show page instead of deployments, a docked mini-player as the payoff)
Beats: 1 cursor to the white pill … 2 press, the pill turns to إيقاف on itself and row one lights (equalizer replaces its duration) … 3 the mini-player rises, its scrubber eases from the right to where the listener left off … 4 the elapsed time rolls a second at a time … payoff hold … 5 the cursor closes the player (the reset's cause) and returns to rest; loop ~11s
Captured: widths 1200 and 390 (compact), reduced-motion poster, states sheet, gate at both widths
Film:
- framing "cut on the left": the check assumed LTR; made it direction-aware (start corner is top-right on RTL stages)
- spills its slot: the check assumed LTR sibling order; now sorts by position. The time also got a fixed 44px slot
- lopsided on the active nav row: nav rows read from the start like menu rows; the check now exempts nav
- covers: the press now aims at the pill's empty end
- half-pixel glyph: the pill's face is an even 58px
- lands on a transform: `.thm-btn` keeps its own layer
- loop seam: the cursor returns to a `rest` target
- settle snap on `ss-roll__mid`: gone after the kit's Roll RTL pass
- compact window taller than wide: compact mini-player is 88px with a 12px inset all round, the stage 358px, so the window shows about square
Review: not run yet
Icons: all from Thmanyah's library through `Icon` (home, mic, terms, trophy, search; play-fill and pause-fill in the pill and the mini-player; heart; close). No lucide fallback. `terms` stands in for articles rather than the stroked `book-open`, which the mixed-icons check reads as a second family beside the fill-drawn nav glyphs
Assumptions: Western digits in UI; the show (فنجان) and two episode titles are illustrative, not real episodes
Unresolved: none known; a phone design would make a stronger compact than a narrow desktop window
Not checked: Safari; the loop watched end to end by a person
TDS pass: moved to the Thmanyah Design System — the primary pill (green at first, then white per the primary rule below), frosted tertiary heart, pure black page, list rows without dividers and 8px covers, the mini-player a #1a1a1a 16px card with a hairline, a 2px progress rail at 40% white; filler rows fade as the player docks over them. Re-gated at 1200 and 390: passed.
Primary rule: the pill is white (TDS primary CTA); green is reserved for subscribe, gold for premium.
Artwork: the cover tiles are Fanjan's real poster (assets/thmanyah); whole at 4:5 in the header, cropped to the face in rows and the player.
