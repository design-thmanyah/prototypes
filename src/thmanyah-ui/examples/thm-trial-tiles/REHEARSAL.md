# Rehearsal: thm-trial-tiles
Gold: thm-mobile. A prototype, not a film. The bento of thm-trial-bento5 (idea 2) after review: the pictures are gone and each tile carries one icon.

Changed after review:
- Pictures removed. Every tile has one house icon at the top, at the start, then the name, then the number. All icons are fill-drawn glyphs from the Thmanyah set: matches, quality, tv, mic, goal, rewind-15, devices, split, volume-full.
- The two untried benefits are tiles in the same grid, with «لم تجرّبها بعد» where the number would be and a fainter icon. The outlined "not tried" block with buttons is gone.
- The plan tile (days left, rail, price) is removed from this page. The trial countdown and price are now only on the manage page behind the foot button.
- The page opens on the subscriber's name and «مشترك منذ 6 سبتمبر 2026» (NavBar, large title), the user's wording.
- Sheets keep one usage sentence and the plan's description, without a picture.

Open points:
- The set has no HDR glyph; HDR uses `tv` and 4K uses `quality`. A dedicated HDR icon would be clearer.
- Radio Thmanyah uses `volume-full`; the set has no radio glyph.
- With the plan tile gone, nothing on this page says the user is in a trial or when it ends.
- The manage page's end date was moved to 20 September 2026 to agree with the new "subscribed since" date and a 14-day trial; its rail still says 9 days left.

Seen in the browser (localhost:5193/?capture=thm-trial-tiles, 600 wide): the page from the account row, top and scrolled to the end; the status bar stays clear while scrolling.
Not tapped: tile sheets, the foot button, the cancel flow, back, keyboard-only use.
Inferred, not from data: every number.

## Second pass: sheets only where needed, and edge cases as states
- A used benefit is a fact and no longer opens anything. Only a tile with something to do opens a sheet and carries a chevron: an untried benefit with a next step (Radio Thmanyah's app, two matches on one screen) or one the plan does not include (upgrade).
- An untried tile now shows a short promise of what the benefit does («في كل مباريات روشن»), not «لم تجرّبها بعد».
- Six states, picked beside the phone: active, zero usage, one match, long-time subscriber, basic plan, ended subscription. Arabic count forms are handled for 1, 2, 3 to 10 and 11 up, and the hours phrase drops its digit for one and two («في ساعتين»).

Seen in the browser (localhost:5193/?capture=thm-trial-tiles, 1000 wide): zero usage, one match (before the hours-phrase fix), long-time subscriber, ended subscription.
Not verified: the basic-plan state and the radio sheet (the user was clicking in the pane during that check, so it landed on another state); the hours-phrase fix; the chevron tiles at the end of the active state; the foot button and cancel flow.
Known: a tile with the count 2 reads «2 حدثان» (digit plus dual). Correct Arabic would drop the digit; a big-number tile needs a decision on that.

## Third pass: every tile opens a demo sheet
The user's call: all tiles are clickable and open a sheet with the benefit's demo animation; no chevrons (this replaces the "sheets only where needed" rule above).
- The sheet follows the landing page's mobile feature cards (Figma «صفحة هبوط الاشتراك», frames 7540:46964 and 7540:46997): the demo, the benefit's mark, a 24px heading, one paragraph. Headings and copy are the landing page's for 4K, HDR, two devices, المسبار, two matches and commentary; rewind and radio have no card there, so theirs are written to match.
- Demos are the landing page's own clips, streamed from Thmanyah's CDN (r2-bucket.thmanyah.com/assets/app/landing: quality-good, match-events, three-views-grid) and its devices image. Nothing is downloaded into the project. Over the clip: the quality or commentary menu (TDS OptionItem), an HDR sweep with a handle, the player bar behind live. Radio has no clip: the mark on an app tile.
- Clip reuse to flag: 4K, HDR and commentary share one clip; events and rewind share another. Rewind and commentary need their own demos.
- Radio (untried) keeps «حمّل راديو ثمانية»; a benefit outside the plan keeps «ترقية الباقة».
Seen in the browser: the 4K tile's sheet with the clip playing under the quality menu. Not opened: the other seven sheets.

## Fourth pass: demos rebuilt from the live page, sheets made personal
Review: "not all animations work; pull from the live page, generate what is missing, no filler" and "each one should feel made for this user".

What was wrong: the multi-view clip is a 2 by 2 grid of four camera views in one file, which the live page crops into separate frames; the sheets were playing the raw grid. The devices image is served behind bot protection and did not load. Commentary and rewind were borrowing clips with nothing of their own.

Demos now, each built the way app.thmanyah.com/subscribe builds it (read from its DOM):
- 4K: the sharp and pixelated clips stacked; the quality menu picks which shows. It cycles highest and lowest until an option is tapped.
- HDR: one clip under a flat half with the handle; it sweeps until dragged.
- Commentary: one camera view under the commentary menu, the subscriber's most-picked voice checked; options are tappable.
- المسبار: the match-events clip under the events chip, a timeline whose events light in turn, and the live time.
- Two matches: three camera views of the multi-view clip, one behind and two in front.
- Two devices: generated, since the live image is blocked: the same clip playing on a tablet frame and a phone frame.
- Rewind: generated, since the live page has no demo: the real PlayerBar going behind live (thumb back, «للمباشر») and returning.
- Radio Thmanyah: no demo exists and none was invented; its sheet has copy and the download action only.

Personal, per sheet: the benefit's name in the sheet's title, then a sentence in the second person with his name and his number («عبدالرحمن, شاهدت 6 مباريات بدقة 4K»), then one or two facts from his own history as chips (last match, device, commentator split, share that were goals), then the landing page's paragraph. Untried: «عبدالرحمن, لم تجرّبها بعد» over the landing heading. Outside the plan: the gold seal line. Facts show only in states whose history matches them (active, basic, ended).

Opened in the browser (active state): 4K (seen on «منخفضة» with the pixelated clip), commentary, المسبار, rewind (behind live), two devices, two matches, radio. HDR was seen sweeping in the previous pass.
Not tried: dragging the HDR handle, tapping menu options, the facts in other states, the locked sheets.
Inferred, not from data: every number and every personal fact.

## Fifth pass: personal through his history, not his name
Review: repeating the name is not personal; the long commentator name collided with the check; the phone in the devices demo was wrong.

- The name is gone from every sheet. A used benefit's sheet now carries a headline that says something true about how he watches, and under it the evidence in the product's own terms:
  - 4K and HDR: his eight matches as crest pairs; the ones without the benefit step back («6 من مبارياتك الـ8 كانت بدقة 4K»)
  - commentary: «تفضّل تعليق فارس عوض», the three voices with how many matches each, as bars; the unheard one says so
  - المسبار: «أكثر ما تعود إليه: الأهداف», his jumps by kind of event
  - rewind: the three matches whose moments he replayed, with crests and counts
  - devices: his own two devices by name
  The commentary demo lists the voices in his order, his favourite checked. With no matching history (other states) the sheet says the count plainly, without a name.
- Commentary menu: it now grows to the clip's width less its insets, and a name that still doesn't fit is cut with an ellipsis; the check keeps a 16 gap.
- Devices demo: a television and a phone. The phone is upright and shows the app's player page (the match across the top, the page under it) instead of a cropped full-bleed clip.
- Sheet title stays on one line; one and two drop their digit in rows («مباراتان»).

Opened in the browser (active state): 4K, commentary, two devices. Not re-opened after this pass: HDR, المسبار, rewind, the untried and locked sheets, other states.
Inferred, not from data: his match history, voice counts, event kinds, device names.
