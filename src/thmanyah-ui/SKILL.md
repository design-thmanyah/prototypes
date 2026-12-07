---
name: thmanyah-ui
description: Build faux Thmanyah (ثمانية) product UI in the house design language — Arabic, right-to-left, dark — as a still illustration, an animated demo with a cursor, or a clickable prototype. App windows, phones, TV, players, show and episode lists, match pages, paywalls, settings, notifications, bento grids and cursor walkthroughs, framed and cropped the way a Thmanyah landing page, feature card, launch post or docs hero needs them. Use whenever someone at Thmanyah wants a fake or mocked screen of the app, a product demo or walkthrough animation, a hero or feature-card illustration, or an animated cursor doing things in the interface, even if they never say "faux UI". For critiquing an existing screen, use thmanyah-critique instead. React and plain CSS.
---

# Thmanyah UI

Miniature product UI: a believable Thmanyah interface, framed in its space, as one still or a short animation in which one thing happens. The viewer recognizes the screen and sees the thing happen.

## Pick the job first

| The ask | Build | Read first |
|---|---|---|
| A picture or a looping demo for a page, post or hero | A **film**: a scripted, looping illustration (`Act`) | This file, then `references/thmanyah.md` |
| Something people click or tap: testing a flow, a review, a handoff | A **prototype**: `<Stage interactive>`, real React state, `tap()`, `useSteps()` | `references/prototype.md`; start from `thm-paywall-proto` |
| "What's wrong with this screen?", a screenshot or Figma frame to judge | Nothing. Use the **thmanyah-critique** skill | That skill |
| A grid of tiles | A **bento** set, planned as one | `references/bento.md` |

Never mix the first two: a film's cursor is scripted and a prototype's state is real, so a film with handlers or a prototype with an `Act` script does neither job well.

## The house rules

Read `references/thmanyah.md` in full before the first line of code: it holds the tokens, type, shapes, Arabic and right-to-left rules. These are the rules broken most often, with the reason each one exists. When a case isn't covered, extend the reason, not the letter.

- **Arabic, right to left, dark, house look.** `Stage` defaults to `dir="rtl"`, `lang="ar"`, `theme="dark"`, `look="thmanyah"`. Never restate them; a restated default is noise a reviewer has to check.
- **Product UI is always dark.** TDS is dark-first and its light mode is a mechanical inversion with no app screens behind it, so a light app screen shows a product that doesn't exist. `theme="light"` only when the subject *is* a landing page. A dark demo on a light landing page stays dark, with the white page as its ground.
- **One white pill with black text is the primary action** (`.thm-btn`), one per screen. It is where the eye lands, so two of them leave the eye nowhere to go.
- **Green and gold mean "pay".** Green `#00bc6d` only on the subscribe CTA, gold `#ffba00` only on premium. Green on play, follow or save makes two buttons read as buying and the real subscribe button loses its signal.
- **Red `#ef4632` means LIVE and nothing else.** It is the one color a fan scans for; spent on anything else, live stops standing out.
- **Depth is white-alpha layers on pure black,** never a gray ramp, never drop shadows on cards. A shadow on black reads as haze, and a gray ramp is what a generic dark app looks like.
- **Everything interactive is a full pill.** Exceptions only: inputs 12px, media cards 16px, video thumbnails 24px, list covers 8px. A square-cornered button is the fastest tell that it wasn't built in TDS.
- **TDS components before anything hand-drawn.** A section title, list row, match card, timeline, player bar, badge, filter bar, settings row, form step or empty state is a part in `kit/tds/`. A hand-drawn one drifts a few pixels from the real one, and that drift is the first thing a Thmanyah designer screenshots.
- **Thmanyah's own icons** (`kit/icons/thmanyah/`, via `Icon`). Lucide only where Thmanyah has no glyph, noted in REHEARSAL.md, because a stock glyph beside house glyphs reads as two icon families.
- **Real artwork, never placeholder tiles,** when a crest, poster, wordmark or league mark exists (`assets/thmanyah/`: `club()`, `show()`, `showLogo()`, `league()`). Covers and crests carry the only color on a Thmanyah screen, so a gray tile there removes the one place the eye lands.
- **Real strings are Arabic,** written with the `faiz` skill (UI copy) or `thmanyah-arabic` (editorial), or taken from `assets/thmanyah/content.ts`. Machine-translated English reads as translated to every Arabic reader.
- **No letter-spacing on Arabic.** Arabic is a joined script; tracking pulls the letters of a word apart.
- **Western digits (0–9) in isolated LTR runs** (`<bdi>` or `dir="ltr"`). The app uses Western digits, and without isolation the bidi algorithm reorders a score like `2 - 1` or a time like `12:45`.
- **Media timelines never mirror.** A seek bar, the player row and a volume slider run left to right in Arabic too: time is LTR on every player the viewer has used.
- **The other references are written left to right.** Read left as start (the right side) and right as end (the left side) for reading order and a product's anatomy. The pointer, `rect()` coordinates and shadows stay physical (`references/thmanyah.md`, Right to left).

## The one idea

**It reads as a real product, simplified to what the viewer needs, framed with intent, and every motion has a cause.**

Five ways it fails:

- **Too much.** Real text in every row, numbers everywhere, everything packed. The more detail, the more it looks generated.
- **Wireframe.** Two gray blobs and a button. Built too small, or stripped of what made it recognizable.
- **Boxed.** A whole window shrunk into a card with even margins: a screenshot pasted in, not a product shot.
- **Flat.** Every object the same weight in the same bordered card. The eye has nowhere to land.
- **Bland.** A gray window with a cursor, whatever the brief said. The brief's look and energy are the point; build what it asks for to these rules, as `examples/hero-demo` does with its typed popup and terminal satellite (a satellite is a smaller second object straddling the hero's edge).

The fix: a full, structured screen in quiet alphas, real words only on what the story is about, placeholder bars for the rest, a crop that puts the eye where the story is. Simplify the words, not the context. An empty corner, a void under a list, rows spread to fill a pane, a window floating on a plate: unfinished, not calm.

These are authored illustrations, not browser automation: `a.click()` draws the cursor pressing, `a.set()` changes the scene.

## The bar

The gold examples are the bar, not a reference. If yours is the emptier, flatter or smaller one beside the closest gold, that is the first fix. Then look at the frame as the most exacting designer you know would, the one who screenshots the one wrong thing and sends it back with "what is this?": a dot off its avatar, a unit on its own line, a grabber under the island, copy touching a card. If you can picture that screenshot, it is the next fix.

## Workflow

Most of the quality is decided before any code. Write the plan first: where it sits, the focal object, the action, the payoff, what is left out.

1. **Medium and place.** Still or animation (loop, once in view, or hover); the page, its ground, its width. Design at the size it will be seen, shown at 1:1, because a scaled-down stage shrinks its type below what the TDS scale allows:

   | Place | Design size |
   |---|---|
   | Hero beside copy | 720 × 340 (`hero-demo`) |
   | Full-width hero | 900 to 1100 wide (`linear`) |
   | Card | 400 × 300 |
   | Demo, minimum | 320 wide (a bento tile or satellite may be smaller) |
   | Phone column | a `compact` design at 358: a redesign, never a squeeze (`references/framing.md`, Small formats and the page) |

2. **Fidelity.** The look is already Thmanyah's. Pick a fidelity: `minimal` is all bars; `standard` is words where they carry meaning and bars elsewhere; `realistic` is real content everywhere. Default `standard`. Go `realistic` at hero scale or for a still whose subject is a list or a page, because bars at that size read as unfinished. Write filler once with `Text filler` and let the fidelity decide. If the developer asks for the team's own components (`@workspace/ui`), use them inside the stage instead of the kit's small parts (`references/looks.md`, From a codebase).

3. **The story.** Pick its shape (`references/motion.md`, Story): how it feels to use, a flow, or what the system does. Three to five beats and a payoff, 10 to 16 seconds. Every cursor move has a reason the viewer can name. Data never rewinds in view without a cause. Between a richer story and a calmer frame, choose the frame: a viewer forgives a simple story, never a cluttered frame.

4. **Start from a gold.** Pick the closest example: the Thmanyah gold below first, then `references/examples.md`. Film it (`node scripts/film.mjs "<preview>/?capture=<gold>" --select '#example' --still --out gold.png`; `npm run dev` serves the preview). Copy its folder to `examples/<yours>/`, where the preview picks it up and `?capture=<yours>` films it; move it into the host when it passes and fix its kit import path. Never rewrite a gold from a glance: its sizes, crop and beats are the part that took the work.
   - **Keep** its stage size, crop and bleed, row and type sizes, spacing, the script's beats and the kit parts.
   - **Replace** its content with the brief's product: Thmanyah's icons, chrome, artwork and words. A copy that only changes the name is not done.
   - **No gold tells your story?** Choose the layout from the table in `references/framing.md` and copy that layout's example even though its story differs. Borrow the motion from the example whose story is closest. Build what neither has in the same style.
   - **Read `references/craft.md` in full** now. It holds the still-frame rules your gold happens not to show.
   - **Frame it** (`references/framing.md`). One gutter, a full one or well past; only filler bleeds; what opens stays in; windows keep their shape; the page is the ground, so no plate under a hero and no window whole with air on four sides; `unframed` only when the developer asks; no dead corners.
   - Film one still at both widths beside the gold's. If yours is emptier, flatter or more boxed, fix the frame before any motion: motion on a bad frame is wasted work.

5. **The screen.** Count the real strings: 3 to 7. Fewer than 3 reads as a wireframe; more than 7 and the eye has no subject (`references/craft.md`, Restraint). It is a budget for words, not elements. Build with the kit's tokens, `Bar`, `Text` and `Row`. Fit every control's text before it moves. Mark what the cursor touches with `data-target` and `data-cursor`; measure with `rect()`, never hard-code, because hard-coded coordinates break at the compact width.

6. **Choreograph** with the `Act` API. Keep what appears mounted and toggle it, so exits animate (`Bubble` and `Fly` hand off explicitly). Animate the relationship, not just the object: a new row carries the rows below it; a surface that resizes never stretches its text. Beats overlap, groups stagger, the payoff holds, and the loop ends where it began or resets with a visible cause.

7. **Rehearse** (`references/rehearse.md`).
   1. Set `poster` first. Most people see only that frame (a thumbnail, reduced motion, a screenshot), so it is the beat that tells the story alone: never mid-change, with the result left on screen.
   2. Film the loop, not a still: the contact sheet at the shown width and at 390, then step through every press, menu, morph and the loop seam. A still can't show a pop.
   3. Fix the largest visible fault first (framing, then hierarchy, then motion, then polish) and re-film.
   4. Hold it beside the closest gold and answer the whole-composition and style pairs in `references/teaching.md` as questions about your still. Any "no" is the largest fault.
   5. Run the thmanyah-critique skill on the poster frame.
   6. `film.mjs --gate` must end `rehearsal passed`. That is necessary, not sufficient.
   7. Fresh-eye review (`references/review.md`), then `REHEARSAL.md` beside the component (template in `references/verify.md`, Hand over): the gold you copied, what you changed, what you did not check.

   A still skips only step 2. Steps 4, 5 and 7 are never skipped to save time, because they catch what a builder can't see in their own frame: they take minutes, and a fault they would have caught costs a full round with the designer. Run out of time before them and the work is not done; say so instead of handing over.

Faults that come back every round. Check each before handing over:

- **Content that swaps** instead of moving (`references/motion.md`, Changing text and values).
- **Gray bars where the eye lands;** filler belongs at the edges (`references/craft.md`, Restraint).
- **A plate behind the window, or a window floating** with air on four sides. The window or phone fills at least two thirds of the stage and runs off an edge (`references/framing.md`, rule 5 and Small formats and the page).
- **Empty bands, cut controls and cut shadows** (`references/craft.md`, Restraint; `references/framing.md`, rule 4).
- **Stock AI and made-up logos:** sparkles, purple, a letter in a colored square (`references/craft.md`, Icons and logos).
- **Busy rows and uneven insets** (`references/craft.md`, Restraint and Spacing and alignment).
- **Long holds and a reset with no cause** (`references/motion.md`, Loops).
- **A selection that isn't under the I-beam** (`references/motion.md`, Drags and selection).
- **Back pointing the wrong way.** In Arabic, back points right: use `chevron-left` or `arrow-left`, which `Icon` mirrors to point right. `chevron-right` mirrors to point left, which is forward.
- **A status bar or home indicator drawn by hand;** the Phone draws both (`references/craft.md`, Chrome and devices).
- **A centered amount centered with its sign** (`references/craft.md`, Spacing and alignment).

## Thmanyah gold

Start here. Arabic, right to left, dark, in the house look. When none of these is close, use the structural gold in `references/examples.md`.

| Need | Example | What to learn |
|---|---|---|
| App screen with a cursor | `thm-player` | The white pill as the action, a row that lights, a mini-player rising with its scrubber running left to right, times as LTR runs, the text logo from `kit/logo` |
| A pay prompt in the app | `thm-paywall` | The locked player, the plan sheet rising, the green pill rolling to the picked price and confirming on itself, a reset by the screen sleeping |
| A notification story | `thm-reminder` | A tap that turns «ذكّرني» to «سنذكّرك», a countdown rolling to kickoff, the card going live, the banner dropping in and opening the match |
| Landing page (light) | `thm-landing` | The one light case: the page as itself, a serif headline, the black primary pill, covers carrying the color |
| Website | `thm-web` | thmanyah.com from `kit/tds/web`: the header that turns black on scroll, hero, rails with hover arrows, sign in, dialogs, alerts, menus, account settings, the web player. The test code is 123456 |
| iPhone app | `thm-mobile` | The app from `kit/tds/mobile` in Liquid Glass: tab bar, nav bars, heroes, match hero and live timeline, poll, sheets, alert, menu and picker, the iPad tab bar, the widget |
| TV | `thm-tv` | `kit/tds/tv`: remote focus (inversion and the outset ring, never scale), the sidebar that opens on focus, rails that dim the hero, the Arabic keyboard, the player's info bar. Drive it with the arrows, Enter and Escape |
| Every TDS part | `thm-components` | Each component wired to real state, to look a part up and see its handlers before composing |
| Clickable prototype | `thm-paywall-proto` | The paywall as a real flow: open, pick a plan, subscribe with timed steps, pause the match, back to start over |

## The kit

Copy `kit/` into the project and import from `kit/index.ts`. Needs React, react-dom and lucide-react; each part brings its own CSS. `references/kit.md` has every part's props and rules: read the entries for the parts you use, not the whole file.

- **Stage.** `Stage`: design size, scale-to-fit, `compact`, scene state, playback, look, cursor. The script gets an `Act` (`set`, `wait`, `move`, `click`, `type`…: `references/kit.md`, Act).
- **Frames.** `Window`, `Phone` with `LockScreen` and `Notification`, `Keyboard`, `Thread` with `Bubble`, `Stamp`, `Receipt`. Never draw a window, device or bubble by hand: their geometry is measured from the real thing.
- **Motion.** `Collapse`, `Roll`, `Swap`, `Count`, `Connector`, `Fly`, `Follow`, `States`, `Stream`, `Popover`, `Scroll`, `Camera`, `Expand`. Use them instead of hand-written transitions; they handle the frames a cold hand gets wrong.
- **TDS components** (`kit/tds/`, plus `web/`, `mobile/`, `tv/` and `tvKeys()`): listed in `references/thmanyah.md`, TDS components; `thm-components` is their specimen sheet.
- **Small parts.** `Bar`, `Text`, `Row` (every list is made of it), `Avatar`, `Pin`, `Icon`, `Menu`, `Field`, `Segmented`, `Toggle`, `Tabs`, `Badge`, `Chip`, `BrandMark`, `Code`, `Chart`. Restyle them; never reshape a kit part's geometry from outside.
- **`stageshow.css`**: tokens, looks, edge fades, chrome, phones, keycaps.

## Which reference, when

| When you are… | Read |
|---|---|
| Starting any Thmanyah stage | `references/thmanyah.md` (house look, Arabic type and copy, right to left, landing pages) |
| Filling a scene with episodes, articles, plans or labels | `references/content.md` |
| Building a specific web, mobile or TV screen | `references/screens.md` (regions, real sizes, kit parts) |
| Picking a crop or layout | `references/framing.md` |
| Building the still frame | `references/craft.md` |
| Writing the script | `references/motion.md`, `references/choreography.md` |
| Building something clickable | `references/prototype.md` |
| Planning a grid of tiles | `references/bento.md` |
| Adding leaders, dimensions or callouts | `references/annotations.md` |
| Filming and checking | `references/rehearse.md`, `references/verify.md`, `references/review.md` |
| Diagnosing a fault you can see but not name | `references/teaching.md` |
| Looking for a structural gold, product study or specimen | `references/examples.md` |
