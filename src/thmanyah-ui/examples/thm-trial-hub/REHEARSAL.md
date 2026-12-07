# Rehearsal: thm-trial-hub
Gold: thm-mobile. A prototype, not a film. Built on thm-trial-directions, direction 1 (benefits page with «إدارة الاشتراك» nested inside).

Four layouts of «اشتراك ثمانية», picked beside the phone; each restarts on «حسابي»:
1. tiles: hero number tinted in the most-watched club's colour, 2×2 benefit tiles that open sheets; manage as a card row at the foot.
2. list: one list that expands in place, one row open at a time; manage as a text link at the foot.
3. days: the 14 trial days as a strip, pick a day for its matches (watched, or coming with a reminder); manage as a settings button in the nav.
4. compare: a switch between «مع المميزة» and «بدون اشتراك» over the same rows (free-plan values from PLANS); manage as a card row.
All share the nested manage page and the cancel sheet.

Tapped in the browser (localhost:5193/?capture=thm-trial-hub, 1000 wide):
- 1: account row → page renders with tint, grid, next match, manage row
- 2: page renders with the first row open; tapping the 4K row opens it and closes the first
- 3: page renders on today; picking 19 May swaps the list; the nav settings button opens manage
- 4: page renders; «بدون اشتراك» swaps the row values
Not tapped: benefit sheets in layout 1 (same code as the earlier prototype), reminders, days without matches and coming days, the manage rows in 1, 2 and 4, the cancel sheet, back buttons, keyboard-only use, the compact layout.
Inferred, not from data: every number, the per-day watch history, the fixtures, the tint colour (Al-Hilal blue as "most watched").
