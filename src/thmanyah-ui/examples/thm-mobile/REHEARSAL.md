# Rehearsal: thm-mobile
Gold: thm-paywall-proto (a phone prototype in the house look); parts from kit/tds/mobile (TDS Mobile/Tablet, Figma 5vngUY5fk3Vppg8vlkDLQy). A prototype, not a film (references/prototype.md).
Paths tapped in the browser (localhost:5193/?capture=thm-mobile, 1000 wide and 430 compact):
- Home hero: «ذكّرني» → «سيصلك تذكير» with the solid bell and a toast; mute → sound on; the carousel dot → second match; «برامج» → the show hero (poster cropped to the face, wordmark, red «مباشر», white «شاهد الآن», chevron)
- Scrolling home → the tab bar folds to the 40 home circle + 48 glass search; the circle unfolds it
- Art match cards: the bell pill toggles a reminder without opening the card; the live card opens the Sport tab
- A clip's more glyph → glass action sheet; closes by its grabber, by the scrim, and by picking a row (toast)
- Sport: the live clock runs at 4x from 83:30, the 85' goal lands on the timeline, the scorers and both scores; stoppage shows «90 / +6»; full time turns the hero to «منتهية» with «الملخص»/«الإعادة», then the match replays after 15 s
- Season pill «26/27» → picker sheet; pick 2025/26, «اعرض الموسم» → pill reads 25/26
- Nav more → glass menu; «فعّل التنبيهات» toggles and closes it; tapping outside closes it
- Poll: vote → leader cell wipes in, shares roll up, count +1; close hides it
- Standings row → toast; «الركلة التالية» fills the shootout dots and the score; a timeline glyph → its event
- Search circle → close circle + focused glass field; typing filters clubs and shows; follow toggles; no match → empty state, «امسح البحث» clears; close leaves search
- Account: «التنبيهات» → floating message sheet (close, primary, secondary); «سجّل الخروج» → glass alert, both buttons dismiss it
- Side (wide only): iPad tab bar switches; the widget toggles default ↔ opta, its countdown runs
Found and fixed: the sticky nav and the status-bar edge painted over the phone's status bar (the app now has its own stacking context); the home hero ended in a seam against the black page (its overlay now reaches black); a long title in the title-left sheet top wrapped (now one line, ellipsised); scroll edges too faint over cards.
Inferred: match art is the home club's colour (no match photos in assets); filter tab selection is a brighter glass (the file draws both alike); picker marks sit at the start as picker.png shows; «لقطات» replaces the iPad file's «للقطات» typo; the tab set uses الرياضة (goal glyph) in place of لقطات so the Sport page has a tab.
Checks: typecheck (my files) and check:css pass. Not tested: keyboard-only use, the stacked full-screen sheet and inspector variant (built, not used in the app).
