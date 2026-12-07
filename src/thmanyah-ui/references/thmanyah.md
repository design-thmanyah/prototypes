# Thmanyah

The house design language. Every stage in this skill wears it unless the developer asks otherwise. It lives in `kit/thmanyah.css` and follows the Thmanyah Design System (TDS) in Figma:

- **TDS Master File** (`qj5eLt7wU85MKjS3cmfur5`): foundations (🎨 Color, Typography, Spacing/radius) and the core and Thmanyah components. The source of every value here.
- **Web, Mobile/Tablet and TV libraries** (`IraePwVbluqWMNphMZOEdK`, `5vngUY5fk3Vppg8vlkDLQy`, `dVoSqxzm8zafhDYZja5kas`): the same tokens, platform-sized components (a web match card is 16px with no fill; mobile is 12px with a subtle fill; TV components have a focus state for the remote).
- **Thmanyah_icons** (`f8WMCkLG2FfBTIyMfWyl4i`): the icon set (Icons below).
- The team's shadcn kit (`pnpm dlx shadcn@latest init --preset b1VlJS2S --template next --monorepo --rtl`) is the code structure the values land in.

When TDS changes, change `kit/thmanyah.css`, not the demos. To check a component, open it in the master file (Figma MCP: `get_screenshot` or `get_design_context` on its page) before drawing it.

## The defaults

| | Default | When it changes |
|---|---|---|
| `dir` | `rtl` | `ltr` only for an English surface |
| `lang` | `ar` (from `dir`) | Set it when the content is another language |
| `theme` | `dark` | `light` only when the subject **is** a landing page (see Landing pages) |
| `look` | `thmanyah` | `none` is the plain kit, kept for the original reference examples |
| `palette` | `accent` | The accent is white (black in light) |

So a plain `<Stage width={720} height={340} ...>` is already Arabic, right-to-left, dark and in Thmanyah's type and shapes. Don't restate the defaults on every stage.

**Product UI is dark. Always.** TDS is dark-first; its light mode is a mechanical inversion with no app screens behind it. A settings screen, a player, a list, a phone app: dark.

## What makes it read as Thmanyah

In the order the eye catches it. If a still is missing one of these, it reads as a generic app:

1. **A pure black page, glass on black.** The page is `#000`. The only solid gray is `#1a1a1a` (cards, sidebars, sheets). Every other layer is white at 6, 12, 20, 40 or 50%: there is no gray ramp. Depth comes from translucency, blur and hairlines, never drop shadows on cards.
2. **The primary action is a white pill with black text** (`.thm-btn`; black with white text in light). Tertiary is frosted 12% white; ghost is bare. One primary per screen: it is where the eye lands.
3. **Green and gold mean "pay".** Green `#00bc6d` is only the subscribe CTA, the basic plan's; gold `#ffba00` is only the premium plan's. Never green for play, follow, save or any action that isn't buying a plan.
4. **Everything interactive is a full pill:** buttons, badges, toasts, segmented controls, chips, the live badge. The rounded-rect exceptions: inputs 12px, media cards 16px, video thumbnails 24px, list-item covers 8px.
5. **Cards are `#1a1a1a` with a 1px 12%-white hairline.** List rows have no dividers and no fill: they sit straight on black.
6. **Red `#ef4632` means LIVE** (the live pill, the live dot, the 12% wash on a live match card) and nothing else. Errors are a darker red, `#d93620`. Gold `#ffba00` marks premium.
7. **Thmanyah Sans for every word of UI**, letter spacing 0, medium (500) on controls, bold (700) for titles.

## Tokens

The TDS token each kit token comes from (🌙 Dark). Use the kit token in demo CSS; never hard-code a hex.

| Kit token | TDS token | Value |
|---|---|---|
| `--ss-canvas`, `--ss-well`, `--ss-surface` | `background/bg-primary` | `#000000` |
| `--ss-chrome`, `--ss-raised` | `background/bg-surface-raised` | `#1a1a1a` |
| `--ss-ink-1` | `bg-secondary_subtle` | white 6% |
| `--ss-ink-2`, `--ss-ink-3` | `bg-secondary` (control fill) | white 12% |
| `--ss-ink-4` | `bg-tertiary` | white 20% |
| `--ss-ink-5` | `bg-quaternary` | white 40% |
| `--ss-line` | `border/border-tertiary` (cards) | white 12% |
| `--ss-line-faint` | `border-quaternary` | white 6% |
| `--thm-border-input` | `border-secondary` (inputs) | white 20% |
| `--thm-border-strong` | `border-emphasis` | white 50% |
| `--ss-text-strong` | `text/text-primary` | `#ffffff` |
| `--thm-text-secondary` | `text-secondary` | 85% (`#d9d9d9` on black) |
| `--ss-text`, `--ss-icon` | `text-tertiary` | 75% (`#bfbfbf`) |
| `--ss-text-faint` | `text-placeholder` | 50% (`#808080`) |
| `--ss-icon-faint` | `text-disabled` | 40% (`#666666`) |
| `--ss-accent` | primary CTA (white button) | `#ffffff` (light: `#000000`) |
| `--ss-on-accent` | its label | `#000000` (light: `#ffffff`) |
| `--thm-brand` | `btn-primary-bg`, `color/brand/200-base`: subscribe only | `#00bc6d` (hover `#00a35f`, pressed `#008a50`) |
| `--ss-accent-2` | brand mint | `#afe4b6` |
| `--thm-live` | `background/accent/bg-red` | `#ef4632` |
| `--ss-danger` | `text-error`, `bg-error` | `#d93620` |
| `--ss-warning` | | `#ffdd4a` |
| `--thm-gold` | premium | `#ffba00` |
| `--thm-ring-brand`, `--thm-ring-secondary` | `Focus rings/ring-brand`, `ring-secondary` | 4px spread at brand 20% / white 10% |
| `--ss-radius-sm` / `-md` / `-lg` / `-card` / `-thumb` | `radius-sm` / `md` / `lg` / `lg` / `3xl` | 8 / 12 / 16 / 16 / 24px |
| `--ss-radius-pill` | `radius-full` | pill |
| `--ss-control` | Button md | 36px |
| `--ss-font` | | Thmanyah Sans |
| `--ss-font-display`, `--ss-font-text` | | Thmanyah Serif Display, Serif Text |

TDS spacing is `spacing-N` = N px: 2, 4, 6, 8, 12, 16, 20, 24, 28, 32, 36, 40, 48, 56, 64, 80, 96. Space a demo on that scale.

TDS type scale (one scale for web, mobile and TV, letter spacing 0): Display 57/64, 48/54, 40/46, 32/38; Headline 32/40, 28/36, 24/28, 20/24, 18/22; Title 18/22, 16/20, 14/18; Label and Body 16/24, 14/20, 13/18, 12/16; Caption 12/14, 10/12. A demo is a miniature, but its type keeps these pairs.

Light (☀️, landing pages only): `#fff` page and cards, black text, black alphas for layers and lines; the primary CTA inverts to black with white text. Subscribe stays green, premium gold.

### House parts

`kit/thmanyah.css` restyles the kit's parts to TDS:

| Part | TDS spec |
|---|---|
| `Field` | 12px, transparent, 1px white-20% border; focus fills 5% with a solid white border and ring-secondary |
| `Segmented` | a 12% pill track with 2px padding; the active item a second 12% layer, its label text-primary, the rest text-tertiary |
| `Toggle` | 35 × 20: a 15px track the 20px thumb overhangs. Off: track 20%, thumb white. On: track 50% (bg-quinary), thumb green. Settings and option sheets use the 64 × 28 `OptionSwitch` instead |
| `Badge` | a 12% pill with blur, text-tertiary |
| `Toast` | a white pill with black text, 34 tall; `data-tone="black"` and `data-size="lg"` (TDS components below) |

And adds classes for what the kit doesn't draw:

- `.thm-btn`, TDS Button. `data-variant`: (primary, the default) white, `tertiary` frosted, `ghost`, `outline`, `danger`, `subscribe` green, `premium` gold. `data-size`: `xs` 26, `sm` 32, (md) 36, `lg` 44, `icon`. Mark it `data-target` like any control; `data-pressed` is the press.
- `.thm-plan` with `data-plan="basic" | "premium"`: a plan card (Subscription below).
- `.thm-card`: a media card, `#1a1a1a`, 16px, the hairline.
- `.thm-live`: the LIVE pill (25px, red, white text). `.thm-live-wash` adds the 12% red wash a live match card gets.
- `.thm-logo`, `.thm-text`, `.thm-display`: see Arabic type.

## TDS components

`kit/tds/` rebuilds Thmanyah's own components from the TDS Master File: the sizes, type, colors and states as the file draws them, Arabic first. **Use them instead of drawing a header, a row, a match card, a player bar or a form by hand**: a hand-drawn one is the first thing a Thmanyah designer screenshots. All import from `kit` like any part; `examples/thm-components` is the specimen sheet (film it to see every one).

| Need | Part | What it carries |
|---|---|---|
| A heading over a rail | `SectionTitle` | xs 14 / sm 16 / md 18 / lg 24 bold, ss01; a «عرض الكل» link at 50% or a frosted pill at the end; `low` for a quiet group label |
| A club, league or player row | `ListItem` + `LeadingVisual` | 56 tall (46 md); crests in circles, league marks in rounded squares, players round with a `PlayerRating` hanging under; trailing `FollowButton` («تابع» white / «تتابعه» frosted), `EventTally`, a number |
| A match | `MatchCard` | mobile 113 tall on 6% with a 6% hairline, 52 crests, 32/38 scores; `web` (no fill, 32 crests, 18 scores) and `tablet`; live is the red wash and a red clock pill (`MatchPill`); the home team at the start |
| Match events | `TimelineEvent`, `PeriodMarker`, `EventIcon`, `RefCard` | the minute over the icon on the centre line, names to one side; substitutions green in, red out; cards in their colors |
| The video player | `PlayerBar`, `PlayerRail`, `PlaybackControls`, `PlayerHeader`, `Caption` | the 2px rail (40% track, 50% buffer, white fill, 12 thumb) running left to right; live is a red dot + «مباشر» + the time (no red pill); behind live, a white «للمباشر» pill; settings 14/20 with 20px icons; transport 32/48/32, gap 64 |
| Video artwork | `Thumbnail`, `VideoBadge`, `CardContent` | 16:9 at 24 (or 20, 16); badges: play disc, red live pill with the signal glyph, continue («34د» + a 30px rail), upcoming countdown; the 16/20 title with the more glyph, description at 50%, meta at 75% |
| Posters and tiles | `ShowCard`, `MomentCard`, `LeagueCard`, `ClubCard`, `TopTenRank` | show 4:5 at 18 (24 web), no words; moment 9:16 at 16 with words over the art; league 2:3 with the caption under; clubs in #1a1a1a circles (or the 173 grid tile); the outlined top-10 numeral |
| Filters | `FilterBar`, `FilterChip` | bare 50% text chips with the selected one a 12% (or white) pill, an optional red live dot; the 40px removable chip |
| A playback or settings sheet | `OptionItem`, `OptionSwitch`, `PlaybackTag` | 24px rows: a check, the 64×28 green switch, or an icon; the عربي/EN/HDR tag; the green seal for a paid option |
| Settings | `UserInfo`, `ThmAvatar`, `NavItem`, `CompletionCard`, `DeviceItem` | the 80px green-tinted avatar with its completion ring and % badge; rows with a 24 icon, value at 50% and a chevron, or the switch, or a bell count; the mint ring card; devices with «إزالة» |
| A meta line | `MetaLine`, `SubscriptionTag` | «برنامج • فئة • 2025» at 13/18 and 75% with 3px dots; «للمشتركين فقط» in Serif Display beside the green seal |
| A form step | `ActionForm`, `ThmInput`, `OtpField` | title, description at 50%, one field (text, phone kept LTR with 🇸🇦 +966, or six OTP cells), a 44px action disabled until there is a value; label, hint, error and disabled states |
| Search | `SearchField` | a 44px 12% pill, radius 32, no border; «تراجع» outside it when focused |
| Choices | `Checkbox`, `Radio`, `RadioCard` | an 18px 12% box with the green tick (never a filled green box); a 1.5px ring with a white dot; the payment card with logos at the end |
| Labels | `ThmBadge`, `StatusBadge` | the badge in glass, black, red (LIVE only), green (paid only), yellow, white, round or square; the status tints (neutral, danger, success, warning) |
| Empty | `EmptyState` | a 52 icon at 75%, a bold 18 title, a light body, a frosted pill |
| Paging | `CarouselDots` | dot, 20px track with the 12px white fill, dot, all at 40% |
| Resume | `WatchButton` | the white lg pill with play, «أكمل الحلقة 2» and a 42px black rail |

**Every part works for real.** Give a part its handler and it becomes a control: click, Enter and Space run it, it takes focus with the TDS ring, and an interactive stage (`<Stage interactive>`) gives it hover and press feedback. Without a handler it stays a picture, for films. The handlers: `onSelect` (FilterBar, Radio, RadioCard), `onToggle` (FilterChip), `onChange` (OptionItem, Checkbox, ThmInput, OtpField, SearchField), `onOpen` (MatchCard, ListItem, Thumbnail, ShowCard, MomentCard, LeagueCard, ClubCard, UserInfo, CompletionCard), `onPress` (NavItem), `onSeek` (PlayerRail and PlayerBar: press or drag, arrow keys step 5%), `onPlayPause`, `onRewind`, `onForward`, `onBackToLive`, `onSetting`, `onMore`, `onBack`, `onAction`, `onLink`, `onButton`, `onRemove`, `onMore` (CardContent), `onPrev`/`onNext` (CarouselDots), `onClick` (FollowButton, WatchButton). `ThmInput`, `OtpField` and `SearchField` render real `<input>`s once they have `onChange`: their look then follows real focus and typing (focused, typing with the clear mark, filled, error), the phone and email fields stay left to right, the OTP takes typing and paste and calls `onComplete`. State stays yours (`useState` in the demo), as `references/prototype.md` describes; `thm-components` wires every one.

### Web

`kit/tds/web/` is the TDS Web library: the site itself, at 1280 to 1440 wide. Use it for anything on thmanyah.com; `examples/thm-web` is the working prototype (sign in with the test code 123456).

- **Chrome:** `SiteHeader` (68 tall, transparent over the hero, black with a 12% hairline once scrolled; «الدخول» for a guest, `SiteAvatar` signed in; an open search; the 80-tall centred variant for flows), `SiteFooter`.
- **Pages:** `WebHero` with `HeroShow`, `HeroMatch`, `HeroClub`, `HeroLeague` (the cover bleeds under the header, two layers of dark gradient); `WebRail` with `CarouselArrow` (invisible until hovered, then a black gradient and a 36 chevron; hides at either end); `WebVideoCard` (vertical, and the 538 horizontal card with its hover panel) and `WebClubCard` (a 142 circle in the club's color).
- **Overlays:** `ModalLayer`, `MessageDialog` (448, 32 corners), `WebModal` (616 with header and footer), `ActionFormModal`, `CloseButton`, `AlertBanner` (error, warning, success, info), `DropdownMenu` and `DropdownItem` (238, 20 corners, 42 rows), `LanguageSwitch`.
- **Account:** `SettingsSidebar`, `SettingsNavItem`, `SubscriptionCard` (subscribed, free, canceled, STC), `PaymentCardRow`, `TransactionsTable` with `TransactionBadge` (paid, failed, refunded, pending).
- **Player:** `WebPlayerBar`, `WebPlayerHeader`, `WebTimeline` (a 4px rail that grows to 8 on hover, the thumb 16 to 22), `WebIconButton` (40, a 45% black hover), `WebLiveButton`, `WebVolume` (expands on hover). It runs left to right in Arabic, like every player.

### Mobile and tablet

`kit/tds/mobile/` is the TDS Mobile/Tablet library: the iOS app, in Liquid Glass. Use it inside the kit's `Phone` (which draws the status bar and home indicator); `examples/thm-mobile` is the working prototype.

- **Navigation:** `TabBar` (the iPhone glass capsule with a separate search circle, a sliding selection, minimized and search states), `TabletTabBar` (the iPad's single pill), `NavBar` (eight toolbar styles: large title, subscribe, season pill and more; back on the right in Arabic), `FilterTabs`, `GlassSearch` (a 48 glass field with a real input).
- **Glass parts:** `GlassButton`, `GlassPill`, `HeroBadge`, `AgeRating`, `AgeWarning`, `ScrollEdge`.
- **Sheets and overlays:** `Sheet` (bottom, full, floating, inspector), `Scrim`, `Grabber`, `SheetTop`, `MessageSheet`, `SheetActions`, `GlassAlert` (342, 32 corners), `GlassMenu`, `GlassPicker` (238, 28 corners, 44 rows).
- **Heroes:** `HeroSection` (home, show, match, league, club) with `HeroContent`, `HeroMatchContent`, `HeroDetails`, `HeroEntity`, `HeroActions`, `MuteButton`.
- **Match:** `MatchHero` (finished, live, coming; scorers; 48/54 scores), `MatchTimeline` (event ticks on the played bar, red stoppage «+N»), `ShootoutHeader`, `LiveMatchHeader`.
- **Sections and cards:** `HighlightedSection` with `MiniStandings`, `Rail`, `VideoCard` (16 corners with the hairline, 14/18 titles), `ArtMatchCard` (230 by 160), `LiveEventCard`, `VoteCard` (vote, then the shares roll up), `MatchWidget` (the home-screen widget).
- Mobile differs from the master file in a few places: video thumbnails are 16 (not 24) with the 12% hairline, card titles 14/18, rail titles bold 16/20, the search field 48 tall glass. The match timeline's played bar is green because the file draws it so: one more of the few non-paying greens.

### TV

`kit/tds/tv/` is the TDS TV library: a 960 by 540 canvas (1080p at half size), driven by a remote. Use it for anything on a television; `examples/thm-tv` is the working prototype.

- **Focus is the only state, drawn two ways, never by scaling and never with a glow.** Controls (buttons, sidebar rows, settings rows, options, keys) invert to a white fill with black words; artwork (every card) keeps its look and gets a 2px white ring 4px outside it (radius + 4). The current page or an applied option is a 12% white pill.
- **Focus dims its surroundings.** In a rail, the hero, the sidebar and the rail's own title drop to 20%. Focusing the sidebar opens it from 80 to a 240 floating panel over the dimmed page.
- **The remote.** Spread `tvKeys({ onBack })` on the screen's root (`tabIndex={-1}`): the arrows move focus by geometry between `data-tv` parts (physical arrows; Left is left in Arabic too), entering the sidebar lands on the current page, Escape or Backspace is Back. Every part runs its handler on Enter or a click.
- **Parts:** `TvSidebar`, `TvHero` (home row of actions with the paging chevron; `show` stacks three full-width buttons), `TvRail`, `TvCard` (video 238 by 134 with title and meta, show 156 by 195, moment, league, movie, club circle in the club's color; `progress`, `rank`), `TvButton`, `TvRow` (settings), `TvOption` (sheet rows), `TvKeyboard` (the Arabic letters in Serif Text), `TvToast` (a #1a1a1a card, not a pill), `TvQr`, `TvInfoBar` (the player: title, rail, live or time, setting pills), `TvSheet`.

House classes the parts use, for a demo's own markup:

- `.thm-btn` sizes are TDS's: `lg` 44 (12/36, min 160), md 36 (8/24, min 120), `sm` 32, `xs` 26; icon buttons `icon` 36, `icon-sm` 32, `icon-lg` 44, `icon-xl` 52; icons 20 at lg and md, 16 at sm, 14 at xs. Variants add `tertiary-outline` and `disabled`. Hover, pressed and focus are color changes and rings (`data-hover`, `data-pressed`, `data-focus`), as TDS draws them; the press no longer moves the pill.
- TDS calls the green pill "Primary" and the white one "Secondary". Here the white pill stays the default, because a product screen's main action is white and green means paying: `subscribe` is TDS's Primary.
- `Toast` takes `data-tone="black"` (40% black, blurred, white words) and `data-size="lg"` (44, with a bold «تراجع» action).
- Rings: `--thm-ring-secondary` (20%, a focused white button), `--thm-ring-secondary-sm` (10%, inputs), `--thm-ring-tertiary`, `--thm-ring-error`, `--thm-ring-brand`.

Corrections the file made to what this page said before: the match card's hairline is 6%, not 12%; the player has no red Live pill (a red dot and «مباشر»); posters are not all 2:3 with the title over the art (shows are 4:5 with no words, leagues 2:3 with the caption under, moments 9:16 with words over); the toggle's on track is 50% white; the segmented thumb has no shadow; danger text is `#d93620`. The radius scale also has xs 4, xl 18, 4xl 28 and 5xl 32, and the type scale a Label xxs 10/12.

If the demo should use the team's real components instead (from `@workspace/ui`), import them inside the stage; `references/looks.md`, From a codebase, still applies.

## Icons

Icons come from Thmanyah's icon library: `kit/icons/thmanyah/`, exported from the Figma file Thmanyah_icons. Draw them with `Icon` and a Thmanyah name: `<Icon name="trophy" size={16} />`. `filled` picks the solid twin (`heart`, `heart-fill`) where the library has one. `ThmIcon` is the same component, typed to Thmanyah names only.

- **The set.** 256 glyphs. 192 from the file's "Icons" page, the house set. 64 from "RI Icons — Styled" (Remix Icons redrawn to the house grid), only where the house set has no glyph: edit, trash, eye, eye-off, filter, refresh, fire, tag, more-v, link, chat, camera, expand, collapse, users, key, lock, id-card, document, folder, image, clipboard, chart, location, building, clock, globe, money, gift, shop, cash, playstation, gamepad, each with a `-fill` twin except money, and `pause-fill`. Every name is in `kit/icons/thmanyah/index.ts` (`ThmanyahIconName`).
- **Construction.** A 24px grid, ink 1.5 on 24, round caps and joins, one color (`currentColor`). Most outlines are drawn as filled shapes, so `stroke` does nothing to them. Use them at 16 or 14: even sizes only.
- **Families.** Navigation: home, search, library, bookmark, settings, menu, more. Media: play, pause, fast-forward, forward-15, rewind-15, volume-*, series, movies, cast, airplay, pip, quality, mic, transcript. Social: bell, comments, poll, share. Account: user, subscription, jersey. Sport: goal, attack, substitution, penalty-scored, penalty-missed, referee-card, var, whistle, stadium, matches, trophy.
- **The kit's old names still work.** `gear` draws `settings`, `mail` draws `email`, `arrow` draws `arrow-right`, `external` draws `arrow-up-right`, `file` draws `document`, `card` draws `credit-card`, `check` filled draws `check-circle-fill`. The rest match by name.
- **Lucide is a fallback only,** for a glyph Thmanyah lacks: `archive`, `bolt`, `wifi`, `faceid`, `grip` (and the hand-drawn `chip` and `contactless`). A demo that uses one says so in its REHEARSAL.md.
- **Right to left.** Chevrons and arrows that mean direction mirror in an RTL stage: `chevron-left`, `chevron-right`, `arrow-left`, `arrow-right` and their circles, `arrow-up-left`, `arrow-up-right`, `back`, `input`, `log-out`, `power-logout`. Media glyphs (play, fast-forward, forward-15, rewind-15) follow the timeline and never mirror.
- **One construction per row.** The film reads a stroked glyph beside fill-drawn ones as two families. In a nav or a row, keep to fill-drawn glyphs; `book-open`, `grid`, `credit-card`, `voucher`, `help` and the RI glyphs are stroked.
- **The logo is not an icon.** The file's logo glyph is left out; the mark comes from the typeface (Arabic type, The mark).
- To add or replace a glyph, put its SVG (viewBox `0 0 24 24`, ink in `currentColor`) in the folder and run `node scripts/thm-icons.mjs`.

## Artwork

Thmanyah's real artwork lives in `assets/thmanyah/`, exported from the TDS Master File in Figma. Crests come from the page "Clubs". Show posters, show wordmarks and the competition marks come from "Assets" and "Clubs".

- **Use it.** `import { CLUBS, SHOWS, club, show, showLogo, league } from '../../assets/thmanyah'`, then `<img src={club('al-hilal').src} alt="" />`. Every entry has `id`, `nameAr`, `nameEn` and `src`. Ids are typed: a wrong id fails the typecheck.
- **Real art replaces the placeholder tiles.** When a demo shows a crest or a cover, use the real one. Abstract tiles are only for a show or club that is not here.
- **Crests** (`clubs/`, SVG, transparent): 30. `league` is `saudi`, `serie-a` or `national`. Draw them at the Match card sizes (52, 32, 24).
- **Posters** (`shows/`, WebP): `src` is 4:5 for shows (410×512) and 2:3 for films (346×512). Murtadda and RioJAY also have a `square`. The poster already carries the show's title and the house mark; don't set the title over it again. Whole, it is 4:5. Cropped square for a list item or the player, view the face only, so the mark and the drawn title never show as slivers: `object-fit: cover; object-view-box: inset(12% 10% 28% 10%)` (see `examples/thm-player`).
- **Wordmarks** (`show-logos/`, WebP, white on transparent): `showLogo(id)`, or `show(id).logo` where the show has a poster. They go on dark heroes and the player, never on light ground.
- **Competition marks** (`leagues/`, white on transparent): `league(id)`.
- **Internal only.** The crests and competition marks belong to the clubs and leagues; the posters show real people. The repo is private. Never publish a demo that uses them outside Thmanyah without checking the rights first.
- **Not here:** the Thmanyah logo (the mark comes from the font, see The mark), and the UI placeholders from the Figma pages.

Available ids:

- **Clubs:** الهلال `al-hilal`, النصر `al-nassr`, الاتحاد `al-ittihad`, الأهلي `al-ahli`, الشباب `al-shabab`, الاتفاق `al-ettifaq`, التعاون `al-taawoun`, الفتح `al-fateh`, الخليج `al-khaleej`, الفيحاء `al-fayha`, الرياض `al-riyadh`, الرائد `al-raed`, الوحدة `al-wehda`, الأخدود `al-okhdood`, ضمك `damac`, الخلود `al-kholood`, القادسية `al-qadsiah`, العروبة `al-orobah`, الحزم `al-hazm`, النجمة `al-najma`, نيوم `neom`, الطائي `al-tai`, أبها `abha`, العلا `alula`, الدرعية `diriyah`, المنتخب السعودي `saudi-arabia`, ميلان `ac-milan`, إنتر `inter`, نابولي `napoli`, بولونيا `bologna`.
- **Shows (posters):** فنجان `fanjan`, أرباح `arbah`, جادي `jadi`, ذا قال `tha-qal`, سوالف بزنس `sawalif-business`, سقراط `soqrat`, آدم `adam`, وين نكشت `wain-nakashat`, مرتدة `murtadda`, مانشيت `mansheet`, ريوجاي `riojay`, خارج التغطية `kharij-al-taghtiya`, ثمانية أسئلة `thmanyah-asila`, سياق `siyaq`, طبخ استراحات `tabkh-esterahat`. Films: كتاب الشمس `book-of-sun`, مركب فرسان `markab-farasan`.
- **Wordmarks only:** أصوات `aswat`, احتيال `ehtiyal`, النشرة السينمائية `al-nashra-al-cinemaiya`, الشركة `al-sharika`, السوق `al-souq`, التجار `al-tujjar`, وش كنا نقول؟ `wish-kunna-nqoul`, امشِ معي `emshi-maai`, رابط تشعبي `rabit-tashaabi`, فلان `fulan`, أسمار `asmar`, رحلة مع أنس إسكندر `rehla-maa-anas-iskandar`, جواب `jawab`, جينوم `genome`, الدوري الموازي `al-dawri-al-muwazi`, تقاطع ثقافي `taqatu-thaqafi`, قابل للنشر `qabil-lil-nashr`. Most posters above have a wordmark too.
- **Competitions:** دوري روشن السعودي `roshn-saudi-league` (badge) and `roshn-saudi-league-wordmark`, دوري يلو `first-division`, كأس خادم الحرمين الشريفين `kings-cup`, كأس السوبر السعودي `saudi-super-cup`, كأس السوبر الإيطالي `italian-super-cup`.

## Arabic type

From the typeface's two guides (دليل جماليات خط ثمانية, دليل استخدام خط ثمانية) and TDS. Thmanyah's type has three families with five weights each, and each has a role:

| Family | Role | Token / class |
|---|---|---|
| Thmanyah Sans (خط ثمانية الرقمي) | The digital face: every word of UI, captions, an article's body on the web | `--ss-font` (the default) |
| Thmanyah Serif Display (للعناوين) | TDS's editorial and subscription headings (Display/Headline Black-serif) | `--ss-font-display`, `.thm-display` |
| Thmanyah Serif Text (للنصوص) | Social and campaign headlines (Bold), subtitles (Light), big numbers and quotes (Bold), an article's running text | `--ss-font-text`, `.thm-text` |

In app UI, use Sans; reach for a serif only for an editorial or subscription heading (Display), or for a post, article or campaign surface shown in the demo (Text Bold headline, Text Light subtitle). A name or tag on such a surface is Sans Medium in a solid label box.

- **No letter-spacing on Arabic.** Tracking breaks the joins between letters. The look zeroes it inside `lang="ar"`; don't add any in demo CSS. Tighten Latin only inside an element with `lang="en"`.
- **Arabic needs more line height** than Latin: 1.5 to 1.6 for UI rows, 1.8 for Serif Text paragraphs, 1.25 to 1.3 for headlines. A row height that fits English clips Arabic's descenders and dots; fit it to the Arabic.
- **Arabic reads smaller** than Latin at the same size. A row title is 14 to 15px, not 13. Never under 12px for real words.
- **Two weights per screen** in UI: 500 for controls and rows, 700 for titles.
- **The slanted kashida (الكشيدة المائلة)** is for headlines only, never UI and never body text. Only between a word's last letter and the one before it (موريتانيـا, not مـوريتانيا); at most once in a word; in at most two words of a headline; never at its full length. Type it as a tatweel (ـ) in the string; the font draws it slanted through standard ligatures (`liga`).
- **Never justify Arabic body text:** justification stretches words with kashidas, which the guide forbids in long text. Body is set right-aligned and ragged (`text-align: start`, as `.thm-text` does).
- **Swash endings and the extended fatha** are headline-only flourishes: `font-feature-settings: "salt"` for the swash endings (النهايات المفتوحة / الأحرف المرسلة); `"ss03"` to `"ss07"` for fatha-ar 01 to 05, picked by how many slanted kashidas the word holds. Never on two adjacent words, never often in one sentence. Apply them per word with a `<span>`.
- **Punctuation:** quotes in «», the Arabic comma «،» and question mark «؟». Diacritics only on a letter that needs disambiguating (سرُّ، تُعدّ، فِلم); tanween on the letter before the alef (نادرًا).
- **Numerals are Western (0 to 9)** in UI, like the app. Numbers, times (`12:45`), scores (`2 - 1`), durations and amounts are isolated LTR runs: the kit's `Roll`, `Count`, `Code` and chart labels already do it. A number typed into a demo's own markup gets `<bdi>` or `dir="ltr"` on its span.
- **Prices use the Saudi Riyal symbol.** Write `ر.س` and the font's own ligature draws the new symbol (`700 ر.س` reads as the symbol beside 700). Never draw the symbol, never write "SAR" in Arabic UI.
- **Latin inside Arabic** (a brand, a handle, a URL) sits in its own `<bdi>` so punctuation lands on the right side. The family has its own Latin; a Latin gloss in Arabic copy sits in parentheses at the same size.

### The mark

Thmanyah has two logos, and they never appear side by side:

- **The mark** (the symbol) is in the typeface: write `ش.ث` in Thmanyah Sans (class `.thm-logo`) and the font's ligature draws it. It goes where there is room for a symbol only: an app icon tile, a notification's icon, a favicon, an avatar-sized spot.
- **The label** (the text-only logo) is the official file `kit/logo/thmanyah-wordmark.svg`, drawn by `<span className="thm-wordmark" role="img" aria-label="ثمانية" />`. It takes the text color and is sized by height (`font-size` or `height`; about 22px in a nav or sidebar head, never under 20px on screen). It goes where the product names itself: a sidebar's head, a site nav, a footer.

Never type `ثمانية` as a logo in any font, never set the label beside the mark, and never draw, trace or approximate either. Typing ثمانية inside a sentence is fine.

### The font files

The typeface's license forbids redistributing, uploading or hosting the files, and allows web embedding only inside a compiled, packaged product. So the skill never ships them: `kit/fonts/` is gitignored and `npm run fonts` copies them from your own licensed copy (it looks in `~/Downloads/Thmanyah-Font-Family*`, or pass the folder). An installed copy is used first. A demo built into a Thmanyah site bundles them with that site's build; never publish a demo that serves the font files on their own (a standalone page, a shared artifact, a public repo).

## Arabic copy

Start from real content: `assets/thmanyah/content.ts` has published episodes, articles, the subscription plans and the app's labels (`references/content.md`). Write new copy only for what it doesn't have.

Every real string is Arabic unless the brief says English. Count them the same way (`references/craft.md`, Restraint: 3 to 7).

- Write UI copy with the `faiz` skill: Saudi-conversational, semiformal, verb-first on every button ("ابدأ الاستماع", not "الاستماع"). Errors neutral, onboarding warm.
- Editorial content (an episode title, an article's standfirst) follows `thmanyah-arabic`: clear فصيحة between formal and colloquial.
- Use the company's own content: its shows, articles, matches and people's roles. Never another company's product.
- Never Lorem ipsum, never machine-translated English. Filler stays `Bar`s; a placeholder bar's ragged edge is the line's end, so bars align to the start (the right).

## Right to left

The kit flips its own layout with `dir` (`references/kit.md`, Direction). What that means for a composition:

**Mirrors:**
- The window's lights and the sidebar sit on the right; the content column reads from the right.
- A row's lead (avatar, cover) is on the right, its meta (time, count) on the left.
- Back points right, forward and "more" point left. The kit's `Icon` mirrors Thmanyah's directional glyphs on its own (Icons above); a lucide fallback that means direction gets the class `ss-flip-rtl`.
- Progress that is not time (a stepper, onboarding steps, an upload, a settings slider) fills from the right.
- The user's own message bubbles sit on the left.
- A text selection drags from right to left.

**Never mirrors:**
- The mouse pointer (the OS doesn't mirror it).
- Play, pause, a clock, a checkmark, logos and artwork.
- **Media timelines.** An audio or video seek bar, the player's control row and a volume slider run left to right, as on every player: elapsed time on the left, the fill and thumb moving rightward, the length on the right, play on the left. Time is LTR, so its bar is too. Put `dir="ltr"` (or `direction: ltr`) on the bar's container; never mirror it.
- Numbers, times, scores, code.
- A chart's time axis: it keeps running left to right, as the app's charts do.

### Reading the other references in RTL

The framing, craft and motion references are written in left-to-right terms. In this skill, read **left as start (the right side)** and **right as end (the left side)** wherever the rule is about reading order or a product's anatomy:

- "Is the hero's top-left visible?" becomes the **top-right**: the corner the eye enters from.
- A corner bleed is inset top and **right**, off the **left** and bottom.
- A satellite straddles the hero's **left** edge (the end), over margin.
- Opposite corners: copy bottom-**right**, the product hung off the top-**left** corner.
- A right-pinned value (`Roll align="end"`) is pinned to the **left**: `end` already resolves against `dir`.
- A cursor's story moves from the start side: the first target is usually right of the last.
- Copy beside a hero sits on its **right** on a right-to-left page.

Physical rules stay physical: the cursor's arrow, `rect()` coordinates (always from the stage's top-left), keycaps placement, shadows (light still comes from above).

## Landing pages

Light is for landing pages, and only sometimes. Two cases:

1. **The subject is the landing page itself** (a browser window showing a light marketing page, a section of it): `theme="light"`, TDS's light mode. A serif headline, Thmanyah Sans for the rest, the black pill as its one primary (green only if the page is selling a plan).
2. **A product demo on a light landing page:** the product is still the dark app, `theme="dark"`. Only the page around it is white, and the page is the ground: no plate, no tinted field behind the window, the dark window running off an edge of the white page.

Never a light app screen to "match" a light page.

## Content of the app

Recognizable Thmanyah surfaces, for picking what the demo shows; `references/screens.md` has each screen's regions, sizes and kit parts. A demo is one of these, simplified:

- **Listening:** a show's page with its episodes, the player (a cover, the title, the scrubber running left to right, play), a mini-player docked at the bottom.
- **Reading:** an article page, a newsletter.
- **Watching:** a match card or page (crests, the score, the red LIVE pill and wash), a schedule, the video player.
- **Account:** settings with switches, a subscription.

The cover art and crests carry the only color on the screen, so they are where the eye lands; use the real crests and posters from `assets/thmanyah/` (see Artwork), and an abstract tile in the show's tone (a soft gradient or flat color) only for one that isn't there. Never invent a logo or a symbol: the company's mark comes from the font (`ش.ث`, see The mark).

## Subscription

Green and gold exist to sell plans. As app.thmanyah.com/subscribe draws them:

| Plan | Price (monthly) | Card | Button |
|---|---|---|---|
| المجانية (free) | `0 ر.س` | `.thm-plan` | tertiary «سجّل الآن» |
| الأساسية (basic) | `35 ر.س` `/شهر` | `.thm-plan[data-plan="basic"]`: a green wash from its top corner and a green hairline, a green mark by the name | `subscribe` «اشترك الآن» |
| المميزة (premium) | `70 ر.س` `/شهر` | `.thm-plan[data-plan="premium"]`: the same in gold | `premium` «اشترك الآن» |

- Plan cards are 24px with 24px padding; the price is large and bold, the riyal symbol (`ر.س`) beside it, `/شهر` small and faint; features are rows of a small outline icon (or a quality chip: SD, FHD, 4K, HDR) and a line of text.
- A شهري / سنوي segmented control sits above the plans, with a small «وفّر شهرين» tag on yearly.
- The page header carries a green sm «اشترك الآن» beside a tertiary «تسجيل الدخول».
- What the plans list (use these, not invented features): basic is 1080p, no ads, one device, choice of commentator or stadium sound, match events while watching, rewind live, two matches on one screen; premium adds 4K and HDR on all Roshn League matches, two devices at once and Radio Thmanyah.

## Brand color

Green `#00bc6d` is the brand and the subscribe CTA. In the product it also marks a few TDS details: the toggle's thumb when on, a checkbox's check, a player rating of 8 and up. Never a play, follow or save button, never chrome, text or icons. Red is LIVE, gold is premium. Campaign colors (a pink, a yellow, a coral) and the mint highlight band behind a headline word belong to marketing art and posts, not app UI. Small names and tags on marketing surfaces sit in solid black or white label boxes.

## Check it

Put a still beside the matching component in the TDS master file (or a screenshot of the real app) at the same scale. The pure black, the white primary pill, the white-alpha layers, the pills and the type should match at a glance. Then flip the question: would anyone at Thmanyah screenshot one thing and ask "what is this?" A green button that isn't selling a plan, a gray ramp where an alpha belongs, a drop shadow on a card, red used for anything but LIVE, a divider between list rows, a square corner on a button, an English word in an Arabic row, a chevron pointing the wrong way, a joined Arabic word broken by tracking, a lucide icon where a Thmanyah icon exists.
