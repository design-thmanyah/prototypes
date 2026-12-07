# Rehearsal: thm-paywall-proto
Gold: thm-paywall (same screen and stylesheet); a prototype, not a film (references/prototype.md)
Paths clicked in the browser (127.0.0.1:5199/?capture=thm-paywall-proto, 440 wide):
- شاهد المباراة → the sheet rises with the monthly plan selected
- the yearly plan → radio and border move, the pill's price rolls 35 → 350
- the green subscribe pill → spinner, then تم الاشتراك, then the sheet drops and the match unlocks
- the player's pause → the icon turns to play and the pitch dims
- back (the chevron) → everything resets to the locked start
- the dimmed page while the sheet is open → the sheet closes
- a plan tapped while the pill is pending → ignored (choices lock)
- a fast double tap on the pill → first try re-ran the sequence (both taps read phase as idle in one frame); fixed with a ref guard, re-tested: one sequence
- the compact width (390 viewport, 358 design) → renders, and the full tap path works
Not clicked: the grabber (same handler as the dimmed page), keyboard-only use.
Checks: typecheck and check:css pass. film.mjs doesn't apply (no script).
