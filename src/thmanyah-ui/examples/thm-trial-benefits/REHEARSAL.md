# Rehearsal: thm-trial-benefits
Gold: thm-mobile. A prototype, not a film. Built on thm-trial-hub layout 1 (hero number over benefits), with no favourite team: no club tint, no crests in the hero.
Benefits: the premium plan's nine, read from app.thmanyah.com/subscribe on 10 November 2026 (4K, HDR, no ads, two devices, commentator or stadium sound, match events, rewind live, two matches on one screen, Radio Thmanyah). `about` lines are the page's own copy, lightly trimmed; the «بدون إعلانات» and «الرجوع في البث» lines are mine, since the page has only their plan bullets.

Four iterations, picked beside the phone; each restarts on «حسابي»:
1. grid: hero in the premium card's gold wash; used benefits in a 2-column grid, untried ones grouped below with their next step.
2. bento: three equal numbers; tiles sized by importance, the three wide ones drawing their usage (4K ratio bar, commentator chips, events on a match line).
3. cards: number beside a ring of days left; one large card per benefit in a rail that snaps.
4. check: «جرّبت 7 من 9» with a ring; one row per benefit, «جرّبها» on the untried.
All share the benefit sheet (its picture, usage line, plan copy; untried ones get a try action), the nested manage page and the cancel sheet.

Tapped in the browser (localhost:5193/?capture=thm-trial-benefits, 1000 wide): each iteration's page from the account row; the 4K tile's sheet in iteration 2.
Found and fixed: commentator chips overflowing their card in iteration 3 (re-checked, and the rail swiped). An orphan seventh tile in iteration 1's grid now spans the row (not re-checked).
Not tapped: the other eight sheets, the untried sheets' actions, the reminder, the manage row, the cancel flow, back buttons, keyboard-only use, the compact layout.
Inferred, not from data: every number, the commentator split, which metrics the player can report. Commentator names are the ones the subscribe page shows.
Lucide or stroked glyphs: none added; `block` and `split` are house glyphs.
