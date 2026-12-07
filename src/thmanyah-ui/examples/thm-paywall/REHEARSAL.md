# Rehearsal: thm-paywall
Gold: phone-touch for the frame (a phone pinned a gutter from the top, off the bottom, touch cursor) and thm-player for the house look (green pill confirming on itself, list rhythm, LTR times). Changed: mirrored to RTL, Thmanyah look, a locked live match and a subscription sheet instead of a workout card.
Beats: 1 tap شاهد المباراة on the locked player … 2 the sheet rises, page dims under it, monthly selected … 3 tap the yearly plan: radio and border move, the pill's price rolls 35 → 350 … 4 press the pill: spinner, then a check and تم الاشتراك on the same pill … 5 the sheet drops, the lock lifts off the pitch, the live bar arrives; hold 2.6s … reset: the screen sleeps and wakes on the opening frame; loop ~13s
Poster: the sheet open with the yearly plan picked and the pill reading 350
Captured: widths 440 (wide) and 390 (compact, 358 stage), reduced-motion poster, states sheet, close-up of plans and pill, gate at both widths: rehearsal passed
Film:
- onion skin (scrim over the match card): replaced the see-through scrim with the page dimming itself (brightness 0.4), filler under the sheet fades out
- near-tangent sheet/match card: sheet top moved to 330pt, 8pt under the player
- lands on a transform: the sheet keeps its own layer
- touching (price beside label, saving badge): split into flex items with gaps
- small text at 390: LIVE pill, minute and saving badge raised to 14pt
- half-pixel glyph: the white pill is an even 140px
- score order: the home side's 2 sits on the right beside its crest
- ر.س drew as letters in the plan rows: set the font shorthand there (as .thm-btn does) so the ligature draws the riyal symbol
- loop seam: the finger returns to its rest point while the screen is dark
Review: not run (no fresh-eye pass yet)
Icons: all Thmanyah (chevron-left for back, mirrored to point right, share, lock, play, pause, full-screen, check). No lucide fallback.
Assumptions: prices are the basic plan's real ones from app.thmanyah.com/subscribe (35 ر.س a month; yearly saves two months, 350). The score and minute are illustrative. Crests are the clubs' real logos from assets/thmanyah.
Unresolved: copy not passed through the faiz skill by a person; the CTA's spinner is black on green and small.
Not checked: Safari; real touch on a device; the loop watched end to end by a person.
