# Rehearsal: thm-trial-directions
Gold: thm-mobile (a working iPhone app from kit/tds/mobile, with side content beside the phone). A prototype, not a film (references/prototype.md).
References studied: Talabat pro (the user's recording: a savings card on the account tab, then one page with savings hero, benefit tiles that open sheets, plan details, manage rows and cancel) and YouTube Premium on Mobbin («Your Premium benefits» with "benefits enjoyed so far", manage as a link at the foot).

Three directions, picked beside the phone; each restarts on «حسابي»:
1. hub: «اشتراك ثمانية» is a benefits page; «إدارة الاشتراك» is nested inside it.
2. one: usage, benefits, plan details and cancel on one scrolling page.
3. card: a usage card on «حسابي» opening a recap sheet; «إدارة الاشتراك» stays administrative.
All three share the cancel sheet, which repeats the usage and the first match after the trial.

Paths tapped in the browser (localhost:5193/?capture=thm-trial-directions, 1000 wide):
- 1: account row → hub; 4K tile → sheet → «تمام»; «ذكّرني» → toast and «سنذكّرك»; «إدارة الاشتراك» → manage; «إلغاء الاشتراك» → sheet; confirm → badge «ملغي», button «فعّل الاشتراك», toast
- 2: picker → account resets; row → one page; scrolled to the foot and the inline cancel button
- 3: picker → account with the card; card → recap sheet
Found and fixed: page content scrolled under the status bar (the nav is now sticky on black).
Not tapped: the other three benefit tiles, sheet close by grabber and scrim, back from each page, «فعّل الاشتراك», the recap sheet's «إدارة الاشتراك», the cancel sheet in directions 2 and 3, keyboard-only use, the compact layout.
Inferred, not from data: every number, the trial length, the fixtures, which usage metrics exist. Other account rows are inert on purpose.
