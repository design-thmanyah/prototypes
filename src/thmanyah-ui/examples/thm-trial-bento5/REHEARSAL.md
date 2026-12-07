# Rehearsal: thm-trial-bento5
Gold: thm-mobile. A prototype, not a film. thm-trial-bento after review ("not consistent: reading positions, some illustrated and some not, icons messed up"), given one tile system and five ideas on it.

The system, the same in every idea:
- a tile reads top to bottom: name (13, at 75%), then number (32 bold) and unit on one baseline
- no icons; the name identifies the tile
- a picture is all or nothing: in idea 2 every benefit tile has one, in the same 56px slot under the number; in the others none has
- the page reads in four steps: what you watched, what the plan gave you, what is left to try, the plan; «إدارة الاشتراك» is the pinned foot button
- devices is counted in matches (3) so every number takes a plural unit

Five ideas, picked beside the phone; each restarts on «حسابي»:
1. type: numbers only, under two group titles (جودة الصورة, أثناء المباراة); tiles open sheets
2. drawn: every tile draws its benefit with a piece of the player (menu rows, an HDR split, events on a line, the rail behind live, two frames); tiles open sheets
3. open: a tile opens in place across the grid with its picture and copy; one open at a time; no sheets
4. of8: every benefit as «N من 8» matches, with eight pips that fill on entry
5. switch: «مع المميزة / بالباقة المجانية» flips every tile to the free plan's value and outlines it

Tapped in the browser (localhost:5193/?capture=thm-trial-bento5, 1000 wide): each idea's page from the account row; the 4K tile opening in place in idea 3; the switch to the free plan in idea 5.
Seen, not fixed: in idea 3 an open tile pushes its row partner down, so pairs re-form (HDR lands beside commentary).
Not tapped: sheets, the untried buttons, closing an open tile, the foot button and cancel flow in this build, keyboard-only use, the compact layout. The plan tile sits below the first screen in every idea.
Inferred, not from data: every number, the per-match counts in idea 4. Free-plan values are the subscribe page's where it has them («جودة منخفضة», «مع إعلانات رقمية», «جهاز واحد فقط», «خيار وحيد»); «غير متاحة» is my wording for benefits the free plan does not list.

## Idea 2, second pass
Review: the pictures under the numbers (real menu rows with words) read as live UI and competed with the tile's own text.
Fix: a picture is now a thumbnail at the top of the tile, a match frame inset 4 from the tile's edge, the same size in every tile, carrying one wordless mark: an outlined 4K tag, the HDR split with its handle, a sound-level meter for commentary, events on a rail, the thumb pulled back from the red live point, a second smaller screen. The only letters in a picture are the format tags. The words start under the thumbnail, so the tile reads picture, name, number.
Idea 2 also has its own page: thm-trial-drawn (a single phone; the code lives here).
Seen in the browser (localhost:5193/?capture=thm-trial-drawn, 600 wide): the page with the first two rows whole and the third under the foot button; scrolling was not re-checked, nor the sheets.
The frame is still a pitch-toned stand-in for match footage.
