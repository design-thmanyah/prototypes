# Screens

What each Thmanyah screen is made of, so a scene rebuilds the real thing instead of a guess. Web sizes were measured on app.thmanyah.com at 1440 and 375 wide (5 November 2026); the mobile app and TV come from the TDS libraries, built already in `kit/tds/mobile` and `kit/tds/tv` and composed in `thm-mobile` and `thm-tv`. Copy for every screen is in `assets/thmanyah/content.ts` (`references/content.md`).

Read a screen's entry, then simplify it: keep the regions in their order and size, put real words only on what the story is about, and let the rest become filler (`references/craft.md`, Restraint).

## The pattern every screen shares

- **A full-bleed hero, then rails.** The hero is artwork edge to edge, tinted to the show, league or club colour, fading to black at its foot. Title and actions sit at the start (right), bottom third. Everything after is horizontal rails under 24px section titles.
- **One white pill per hero** (`تابع الآن`, `أحدث حلقة`) with a round glass next/previous beside it, and carousel dots under it. Green appears only on «اشترك», gold only on premium.
- **The header** is 68px, transparent over the hero, black once scrolled. At the start: the text logo, then «الرئيسيــة», «برامج», «رياضــة». At the end: search, the green «اشتراك ثمانية» pill (it carries the mark inside it), a tertiary «الدخول». At 375 the text logo becomes the mark, the links go into a menu, and the green pill shortens to «اشترك».
- **Durations and dates** read `1س 10د • قبل 11 ساعة`, `20د 5ث • قبل 4 أيام`, `12د 47ث • 25 أكتوبر`: Western digits, س/د/ث units, a middle dot, a relative or short date.

## Web (app.thmanyah.com)

Kit: `kit/tds/web` (`SiteHeader`, `WebHero`, `HeroShow`, `HeroMatch`, `HeroClub`, `WebRail`, `WebVideoCard`, `WebClubCard`, `SiteFooter`), shown together in `thm-web`.

### Home `/`
- **Header** 68.
- **Hero** about 700 tall (first rail starts at ~708). Show wordmark large above the title, `رياضي · برنامج` kicker, H1 title two lines, a three-line blurb, `تابع الآن` white pill + round next, five dots.
- **Rails**, 24px/700 titles, 48px apart:
  - «جديد البرامج الرياضية»
  - «البطولات»
  - «جديد ثمانية»
  - «القنوات الفضائية»
  - «الأندية»
  - «ملخصات دوري روشن»
- **Video card** 295 wide: thumbnail 295×166 at 20px radius, gap 20; title 16px under it, then `duration • date` faint.
- **Tournament card** 202×302 poster at 32px radius, name and season under it.
- **Club tile** 160 wide, the crest 84 on a circle of the club's colour.
- **Channel card** 295, the channel's logo 147×59 centred on a dark tile.
- Eye lands on: the hero title and its white pill.

### Show `/show/:id`
- Hero in the show's own colour (an orange wash for «وش كنّا نقول؟»), hosts' photo centred.
- Start column: `كوميدي · بودكاست` kicker, the blurb, `أحدث حلقة` white pill.
- Then «الحلقات»: episode cards (as the video card), newest first.
- Eye lands on: the show's artwork and its one pill.

### Sport `/sport`
Home's layout filtered to sport: a hero for the latest sports show, then sports rails.

### League `/league/:id`
- Hero: the trophy on a green geometric field, the league's mark above a 48px H1 «دوري روشن السعودي», `موسم 2026 - 2027` under it.
- Tabs: «نظرة عامة» (a selected glass pill) and «إحصائيات».
- Then the rails:
  - **«مباريات الجولة»:** match cards 295 wide, `أبها ضد الخلود · مباراة قادمة · 7 ديسمبر | 3:40 م`.
  - **«الأنديـة»:** club tiles.
  - **«ملخصات الجولة الثانية عشر»:** highlight cards; the thumbnail is the «ملخص المباراة» graphic with both crests and the score.
  - **«مباريات الجولة الثانية عشر»:** full-match cards; a small chip at the thumbnail's bottom-start holds the crests and `2 - 0`, titled `مباراة الهلال ضد الفتح | الجولة 12`.
- Eye lands on: the league name; then the next fixture.

### Club `/club/:id`
`HeroClub`: the crest large on the club's colour, then the club's matches and highlights as above.

### Live channel `/live-channel/:id`
The player full width with the red LIVE pill; channel name and programme under it.

### Subscribe `/subscribe`
- Opens on an inset video panel (24px radius, a margin of black around it).
- Over it, a white headline and two pills: green «اشترك الآن» and tertiary «قارن الباقات».
- Below: the شهري / سنوي switch (with «وفّر شهرين»), then the three plan cards («المجانية», «الأساسية» green, «المميزة» gold). Plans and features are in `PLANS`; the card rules are in `thmanyah.md`, Subscription.
- Eye lands on: the green pill; then the basic plan.

### Sign in `/login`
- Black page with the text logo centred at the top.
- A serif headline «هنا يُصنع التاريخ مع البطولات» and one line under it.
- «سجل دخولك» with «أيش رقم جوالك؟», a phone field with `+966`, a disabled «متابعة» pill.
- «أو», then three tertiary pills: «سجل عبر Google», «سجل عبر Apple», «سجل عبر البريد الإلكتروني».
- «نساعدك؟» at the foot.
- Eye lands on: the headline; then the phone field.

### At 375
- The same order.
- Rails show one card and a sliver of the next (224 wide, thumbnail 224×126 at ~19px radius, gap 24, start inset 26).
- Tournament posters 152×227.
- Club tiles 90 with a 52 crest.
- Section titles 20px.
- The hero stacks wordmark, title, blurb, pill and dots in one column over the artwork.

## Mobile app (iOS, TDS Mobile)

Kit: `kit/tds/mobile`. `thm-mobile` composes these as a working app; copy its structure.

- **Home:** `NavBar` (large title), `HeroSection` with `HeroContent`/`HeroActions`, then `Rail`s of `VideoCard` and `ArtMatchCard`, with `TabBar` at the foot (Liquid Glass).
- **Match:** `MatchHero` (crests, score, minute, LIVE) or `LiveMatchHeader` once scrolled, `FilterTabs`, `MatchTimeline` events, `MiniStandings`, `VoteCard` for «من سيفوز؟».
- **Sheets and alerts:** `Sheet`/`SheetTop`/`SheetActions`, `GlassAlert`, `GlassMenu` for share and settings.
- **Show / episode:** `HeroShow`-style artwork top, `ListItem` rows of episodes with `LeadingVisual` covers, `FollowButton`.
- Eye lands on: the hero artwork or the live score.

## TV (TDS TV)

Kit: `kit/tds/tv`. `thm-tv` composes these and takes the keyboard as a remote; copy its structure.

- **Home:** the 80px `TvSidebar` at the start (icons; it opens with labels on focus), `TvHero` filling the screen, `TvRail`s of `TvCard` below. Focus is a white ring and a scale; one thing has focus at a time.
- **Search:** `TvKeyboard` (Arabic) beside results.
- **Player:** `TvInfoBar` over the video, the timeline left to right.
- **Sign in on TV:** `TvQr` with a code.
- Eye lands on: whatever has focus.

## Choosing a screen for a story

| Story | Screen | Closest Thmanyah gold |
|---|---|---|
| Play an episode | Show, or the mobile episode list | `thm-player` |
| A goal, a live score | League match card, mobile Match | `thm-reminder` |
| Subscribe | Subscribe | `thm-paywall`, `thm-paywall-proto` |
| Landing or marketing | Home hero, Subscribe | `thm-landing` |
| Browse on TV | TV home | `thm-tv` |
| Any web flow | Home, Show, League | `thm-web` |
