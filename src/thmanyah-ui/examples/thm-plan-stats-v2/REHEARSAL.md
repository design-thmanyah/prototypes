# Rehearsal: plan-stats-v2 feature shots (`shot.tsx`)

## What it is

There are eight looping product shots of the Thmanyah player, one per subscription feature, used on the feature cards and in the feature sheet. Every part comes from tds-proto: `MobilePlayer`, `Sheet` + `SheetToolbar` + `GlassMenuItem`, `PlayerPortrait`, `DeviceItem`, `PlaybackTag` and `GlassPill`. The device is the kit's `Phone` (iphone-393, landscape, pro frame) and the finger is the kit's touch cursor. The footage is Thmanyah's own landing clips.

## The container

- The aspect is **3:2**: cards are 300×200 and the sheet is 361×240, both rounded. A landscape iPhone (about 2.1:1) at 86% of the width leaves an even band of ground above and below, so the device reads as an object in a container.
- **Ground:** plain gray, the TDS secondary surface (`--thm-m-bg-secondary`, white at 12%), on the card and in the sheet. No gradient, no glow behind the device; only the phone's own shadow.
- **Settings banner:** the app's «Small banner» from the ads file (إعلانات تطبيق ثمانية, node 636:34257), replacing the completion ring. 361×162, the file's picture and crop for each feature, its two-line headline, the eyebrow as the line under it, and «جرّبها الآن» opening that feature's sheet (or «شوف أرقامك» once everything is tried). Gold for premium features, green for the rest, as in the file. The file has no banner for «بدون إعلانات» and «أحداث المباراة», so those two use the app's own frames with the «live» crop, and their headlines are mine. The faint vertical edge where the picture ends is in the Figma render too.
- **Device:** the whole iPhone at rest, lifted with a long soft shadow.

## The camera: rest, zoom in to the touch, back out for the result

`Landscape focus` scales and moves the true-size phone (852×393 screen points, Phone scale 1). `REST` is the whole device. The other focus values zoom in on where the finger works, and the camera eases between them (900 ms, iOS curve).

| Feature | Beats |
|---|---|
| 4K | whole phone, soft picture → in on the bar → finger on «عالية» → «الجودة» sheet → finger on «قصوى 4K» → back out, the whole screen sharp, bar «قصوى» |
| HDR | whole phone, flat → leans in as the white edge carries HDR across → HDR tag → back out |
| No ads | whole phone, paused → in on play → finger presses it → plays straight away with «بدون إعلانات» → back out |
| Commentary | whole phone → in on the bar → finger on «فارس عوض» → sheet → finger on «صوت الملعب فقط» → settles on the bar reading «صوت الملعب» |
| Events | whole phone → in on the timeline, finger on a marker, its preview → out as the panel opens → in on the 38' goal, pressed → out as the picture jumps to 38:02 |
| Rewind | whole phone → in on the bar, finger drags the knob to 58:12 → out → pans in on «عودة للمباشر», pressed → knob runs back to live, out |
| Two devices | the landscape phone is the hero at the end side; a second iPhone rises in at the start edge, straddling it |
| Two matches | whole phone → one match shrinks to a half, the second slides in, camera leans in for the labels |

## Not checked

- Not filmed with `film.mjs`, because Chrome isn't installed. Frames were checked in the browser pane at 2.4× and at real size, on the cards and in the sheet.
- Reduced motion: the stage goes still and CSS animations stop, but the beat timers keep running. No dedicated poster frame is chosen.
- At rest, the player's own labels are about 4px and can't be read. They become readable only when the camera zooms in; the rest frame reads through the device and the picture.

## Round: TV, multi view, no ads, sheets

- **جهازان معًا:** a phone and a TV, no portrait player. The camera starts on the iPhone (one match), then pulls back to the TV behind it coming on with another match in the TV player's chrome (Figma «TV - Sport», player file vaBP5GB8p2aGNkxd1nw8EL), which then clears. The TV frame is drawn here: the kit has no TV device.
- **مباراتان في شاشة:** the multi view's real layout (Figma «TV - Sport - Multi view», 3304:65169): a large main view with the white focus ring and the sound pill, the second view smaller beside it, feet aligned, on black. The finger moves the ring and the sound to the second view.
- **بدون إعلانات:** a whole match in a few seconds on the rail; the free plan's six ad breaks sit over it as «إعلان» and each clears as the knob reaches it; «المباراة كاملة بلا فواصل» at the end.
- **Sheets:** no personal numbers any more. Every feature, «بدون إعلانات» included, opens the same sheet: the shot, the headline, the line, and two or three points on how it works.
- Not checked: the multi view's layout on the phone is the TV layout scaled onto 852 × 393; the phone's own multi-view screen wasn't found in Figma.

## Round: versions (محمد / كريم, 7 Dec 2026)

A picker above the states switches versions; `?v=1` opens version 1, and version 2 is the default.

- **Version 1 · the banner:** unchanged from the deployed round. It has the ads «Small banner», the «إدارة الاشتراك» row, the seal on the avatar, and the moving shots.
- **Version 2 · the subscription card (`subcard.tsx`):**
  - The banner and the «إدارة الاشتراك» row are replaced by one compact card under the name. Both led to the same page.
  - The card is the TDS plan card (`.thm-plan`): an 8% white layer on #151515, with the plan colour only as a wash from the top corner and a hairline, gold for المميزة and green for الأساسية. The avatar loses its seal, and everything inside the card is white-alpha with no dividers.
  - The card shows the plan and its date, up to three usage figures (ad-free time first, then features he used), then the untried features as a scrolling row of still illustrations. Once nothing is left untried, a line says «جرّبت كل مزايا باقتك».
  - The card header opens الاشتراك; a figure or a feature opens its sheet.
  - The sheets and the untried cards on الاشتراك use the still illustrations (`thm-feature-list/illo`) in place of the moving shots, which were agreed to be the safer choice for now. There is no fake touch cursor anymore.
- **Not checked:** the card against a real Figma design (none yet: Karim is drafting versions), and the light theme.

## Round: three directions of the card

The picker now offers version 2 in three directions (`?v=2b`, `?v=2c`; أ is the default):

- **أ · figures and features:** the card as before. Three usage tiles, then the untried features as illustrated chips.
- **ب · one feature at a time** (replaced the progress bar, which read as analytics): one untried feature per slide, with its illustration in a 6% tile, its name, one line of what it does, and a tertiary «جرّبها»; he swipes for the next, with paging dots. Once he has tried everything, the slides say what he got, one sentence each.
- **ج · one number:** like talabat pro's lifetime savings. One big figure (ad-free hours, or «8 مزايا» before he watches), then one rail of every feature: untried ones first with their illustration and «جرّبها», then used ones with his figure.
- All three share the head: seal, plan name with the chevron beside it (no longer in the corner), date; it opens الاشتراك, the TDS plan-card ground and the same sheets.

## Round: the three directions, rethought

The earlier أ/ب/ج were dashboards: gray tiles, figures and bars. These lean on the real artwork, where the colour lives on a Thmanyah screen: the ads file's photos, the app's own frames, the club crests, the wordmark and the serif.

- **أ · بطاقة العضوية:** the plan as a pass he owns, at a credit-card ratio. It has the plan word large in Thmanyah Serif Display in the plan colour, the wordmark, his name and the trial date, with a corner glow and hairline in the plan colour. Under it is a rail of photo cards: what he hasn't tried, or, once he has tried everything, what he got, with his figure under each.
- **ب · قصص:** one untried feature per story, full bleed. The photo has a slow push-in, the ads file's two-line headline is in the serif, and there's one white pill «جرّبها الآن». Segments at the top advance every 4.5s (paused under reduced motion). The plan row sits under the picture inside the same card. Once he has tried everything, each story is his figure over the match.
- **ج · مبارياتك:** his last matches as TDS match cards (web size) with crests and scores, each tagged with the features he had on. Before his first match, it shows the next two matches and what he'll have in them. One line with stacked photo dots lists what's left.
- The sheets and the cards on الاشتراك now show the feature's still photo (no illustrations), so all three directions share one visual language.
- **Photo crops:** the ads photos have a white rounded rim, so they are cropped in by 12%. The voice and 4K photos carry menus in their lower half, so stories zoom in from the top on those two.
- **Not checked:** a pass against a real Figma card design (none exists), or the light theme.

## Round: back to talabat pro

The photo round was rejected ("way worse, it was better before"). All three directions are now rebuilt on talabat pro's account card, on the TDS plan-card ground of the round before. Mobbin references: Uber One «Money saved», Thrive Market savings, Gopuff FAM benefit tiles, Coinbase One «Maximize your savings», Deliveroo Plus.

- **Shared:**
  - The plan row: seal, plan name, an inline chevron and the date. It opens الاشتراك.
  - One figure for what the plan got him: «شاهدت مع باقتك · 6 ساعات · بدون إعلان واحد». Before his first match it reads «باقتك جاهزة · 8 مزايا».
  - A strip at the foot in the plan colour at 14%: «باقي 3 مزايا ما جرّبتها · اكتشفها», or «جرّبت كل مزايا باقتك · شوف أرقامك».
  - Icon chips in plan colour at 16%. Untried features get a white chip at 8% and «لم تجرّبها» (or «جاهزة لك» before he watches) in the plan colour.
- **أ · بطاقة برو:** the card as talabat draws it: plan row, the figure, three tiles (used features with his number first, then untried), and the foot strip.
- **ب · ترويسة برو:** talabat pro's page header folded into the card: a band in the plan colour at 12% with the figure and the next untried feature's illustration, then every feature in a rail (untried first), then the strip.
- **ج · مختصرة:** talabat's small card: the plan and date on one line, «6 ساعات بدون إعلانات», «باقي 3 مزايا ما جرّبتها», an outlined pill «اكتشفها», and the illustration at the side. The whole card opens الاشتراك.
- **Sheets:** the sheets and الاشتراك keep the still photos.
- **Class rename:** `.tp2-chip` was taken by the v1 shot, so the icon chip is `.tp2-ic`.
- **Checked:** all three at desktop and 375 wide, the four states, both plans, and that a tile opens the sheet.
- **Not checked:** the light theme, and a Figma design (none yet).

## Round: gold drawings, fewer words

Feedback: "cool but not visually appealing; illustrations gold when needed, not always green; match our aesthetic; don't add text, text should have a meaning."

- **Drawings follow the plan:**
  - Gold on المميزة: copies in `illos-gold/`, with the face #E2B719 (the seal's gold) and the side #F3E09A.
  - Green on الأساسية: the original `thm-feature-list/illos`.
- **Drawings replace the icon chips:** every feature tile now shows its drawing. A feature he used shows his number and its name; one he hasn't used shows only its name. The lack of a number is the only cue.
- **Text cut:**
  - The eyebrows «شاهدت مع باقتك» and «باقتك جاهزة».
  - «لم تجرّبها» and «جاهزة لك» on every tile.
  - The date inside ج.
  - The figure now reads as one phrase: «6 ساعات بدون إعلانات», or «8 مزايا في باقتك» before the first match.
- **House look:**
  - Colour stays in the seal, the hairline, the drawings and the strip's link; the figure's line is white 64%.
  - The strip's tint dropped to 10%.
  - ب's band lost its fill, so the drawing beside the figure carries the colour.
  - ب's rail leaves out the feature already drawn in the band.
- **Checked:** at 375 wide in all three directions, the four states, both plans, and three tiles in the «شاهد ولم يجرّب» state.
- **Not checked:** the light theme.

## Round: two directions

- **Arrow removed:** the plan row lost its arrow, and the plan name is 13px.
- **ترويسة برو removed:** the picker no longer offers it, and its component and CSS are gone.
- **ج renamed:** the small card is now «ب · مختصرة», still at `?v=2c`.
- **Sheets (version 2):** only the title and its text. The photo, the divider and the checklist are gone; version 1 keeps them. The figure is now 28px, with «بدون إعلانات» at 14px.
- **Sheet drawing (version 2):** the sheet now shows the feature drawing in the plan colour (gold or green) above the title and text.
- **Sheet mockup (version 2):** the drawing is replaced by the moving phone mockup (`Shot`), without the finger, then the title and the text.

## Round: three looks without the plan colour

Feedback: "not a fan of this coloured border and bg". A new «الشكل» switch (version 2 only) gives three ways the card can sit, none with the gold or green hairline or wash. The colour stays in the seal, the drawings and the link. It applies to both cards.

- **مسطّحة:** one surface, the app's 8% white layer on black, with the foot a step lighter.
- **بلا إطار:** no surface. The content sits on the black page at the rows' inset; only the tiles and the foot have layers.
- **مقسّمة:** grouped like settings. The plan with its figure, each feature, and the foot are each their own 8% surface, 8px apart. On card ب, the text and the drawing are two tiles side by side.
- **Picked: مسطّحة.** The switch, بلا إطار and مقسّمة are removed; the cards stay on the flat 8% surface.

## Round: the reference directions (talabat pro, Careem Plus, Amazon Prime, YouTube Premium, Uber)

Each reference read for one idea, added as its own version, all on the flat surface. أ and ب are unchanged.

- **ج · سطر القيمة** (`?v=2d`, talabat pro + Uber):
  - أ with Uber's value row: «بدون إعلانات» on the start side, «6 ساعات» large on the end side.
  - The time it counts over sits under the label («منذ بدأت تجربتك», or «منذ اشتراكك» for subscribers).
  - «جرّبها» in the plan colour replaces the number on an untried tile, as talabat's «Try Now».
- **د · بطاقة عرض** (`?v=2e`, Uber's promo tile): the figure as a headline with its time, what's left as the line under it. The drawing of the next feature to try runs off the bottom corner, tilted. There's no button; the whole tile opens الاشتراك.
- **هـ · قائمة** (`?v=2f`, YouTube Premium): the plan and date, then up to four rows. Each row has the player glyph, the feature and his figure on the end side, or «جرّبها». The strip opens «كل المزايا» when there are more.
- **و · رقم واحد** (`?v=2g`, Careem Plus): the plan, «بدون إعلانات منذ بدأت تجربتك», the figure large and the date. Nothing else; the tile opens الاشتراك. A seal watermark was tried and dropped because it read as a stain.
- **ز · مربعات** (`?v=2h`, Uber's account screen): one fact per tile. A value tile (plan, label, time, figure on the end side), then a promo tile for what's left («باقي 3 مزايا ما جرّبتها», with the first two names under it) and the drawing off the corner.
- **Checked:** all five at 375 wide, the «جرّب بعض المزايا» state, and the list in «لم يشاهد بعد».
- **Not checked:** every state and plan in every direction.
- **Not done:** the الاشتراك page as a YouTube list (from the notes); it still has its own layout.
- **ح · أوبر ون** (`?v=2i`, Uber One's page):
  - The figure is one sentence on an inner 6% tile, the number in the plan colour: «6 ساعات بدون إعلانات منذ بدأت تجربتك».
  - Under it, «في باقتك ولم تجرّبها» with up to three rows, the glyphs in the plan colour. Once he has tried everything, it shows «ما استمتعت به» with his figures; ad-free time isn't repeated as a row.
  - Uber's gold glow on the page ground is left out, following the no-coloured-background note.
