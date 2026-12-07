# Rehearsal: thm-trial-final
Gold: thm-mobile. A prototype, not a film. Take 1 of thm-trial-cards (the snapping rail with its marker), refined after review; it imports the benefits and shell from thm-trial-benefits.

Changed after review:
- Hero: the ring and the sentence both said "9 days". Now the number of matches at the start, the ring with «أيام باقية من تجربتك» at the end, nothing else. The price moved to the plan block.
- Benefit pictures: the abstract shapes are gone. Each picture is a match frame under the player's own UI, built from TDS parts (OptionItem and PlaybackTag for the quality and commentary menus, PlayerBar live and behind-live, MatchTimeline with events, HeroBadge), the way app.thmanyah.com/subscribe illustrates the same features (quality menu, HDR split with a handle, a TV and a phone, two stacked matches). Radio Thmanyah is the mark on an app tile.
- Foot: the match reminder and the settings card are gone. The page ends on «باقتك»: plan name, one line (trial until 31 May, then 70 a month), one tertiary «إدارة» pill. Pattern from Talabat pro's "Plan overview" and Spotify's plan card.
- Untried benefits carry their try button on the card.

Stand-in: the match frame is a pitch-toned gradient, because no match stills ship with the kit. In production it is the footage the subscribe page uses.

Tapped in the browser (localhost:5193/?capture=thm-trial-final, 600 wide): the account row into the page; swiped the whole rail (the marker and counter follow); looked at the 4K, commentary, HDR, rewind, two-matches and radio pictures.
Not tapped: the benefit sheets with the wide picture, the try buttons, «إدارة» into the manage page, the cancel flow, back, keyboard-only use. The events, no-ads and two-devices pictures were only seen partly, at the rail's edge.
Inferred, not from data: every number. Commentator names are the ones the subscribe page shows.

## Second pass
- Manage moved from a small «إدارة» pill to a full-width «إدارة الاشتراك» button pinned to the foot (the user's call). Clicked by coordinate: it opens the manage page. Known hazard: it sits exactly where the manage page pins «إلغاء الاشتراك», so a double tap can land on cancel; the cancel sheet catches it, but the two buttons should not share a position in the final design.
- Numbers lead. Under the section title: a tally of the seven used benefits as number chips («6 بدقة 4K», «5 بمعلّقك», «14 حدثًا»…), and the title's link reads «استخدمت 7 من 9». A chip scrolls the rail to its card and lights while that card is in view. Cards now show the benefit's name small, then its number at 40 with its unit; the description moved to the sheet only. Untried cards say «لم تجرّبها بعد» over their try button.
- Tapped: the page fits one screen; the «9 مرات رجوع» chip scrolls to the rewind card and lights.
- Still not tapped: the sheets, try buttons, the cancel flow in this build.
