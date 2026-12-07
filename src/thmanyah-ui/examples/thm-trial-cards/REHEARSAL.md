# Rehearsal: thm-trial-cards
Gold: thm-mobile. A prototype, not a film. Built on thm-trial-benefits iteration 3 (number beside a ring of days left, one large card per benefit); it imports that example's benefits, pictures and stylesheet and adds only what each take needs.

Four takes on browsing the cards, picked beside the phone; each restarts on «حسابي»:
1. rail: the snapping rail with dots that follow it and a «3 من 9» counter in the section title.
2. story: one full-width card under ten segments (a summary, then the nine benefits); tap the left half for next, the right half for back; untried cards carry their try button.
3. filter: tabs for all / used / not tried, with a try button inside untried cards.
4. picker: one featured card chosen from a strip of nine icons.
All share the benefit sheet, the nested manage page and the cancel sheet.

Tapped in the browser (localhost:5193/?capture=thm-trial-cards, 1000 wide):
- 1: swiped the rail; the dots and the counter follow
- 2: the summary page, then next to the 4K page
- 3: the «لم تجرّبها» tab shows the two untried cards with their buttons
- 4: choosing the third icon swaps the featured card
Found and fixed, not re-checked: rail cards stretched to the tallest card in take 3 (they now keep their own height).
Known weak spot: in take 4, 4K and HDR share one glyph in the icon strip; they need distinct icons or text chips.
Not tapped: story back and wrap-around, try buttons, sheets, manage and cancel, keyboard-only use, the compact layout.
Inferred, not from data: every number.
