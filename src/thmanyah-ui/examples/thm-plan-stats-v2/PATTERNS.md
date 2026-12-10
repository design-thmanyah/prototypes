# PATTERNS: the subscription card on الإعدادات (synthesis, 10 Dec 2026; section 2 revised after review 2)

Synthesis of five research files (Mobbin screens, web evidence, Thmanyah's Amplitude, Figma, repo brief) into ranked patterns and four card directions to build.

- Amplitude numbers: project 100052459, 11 Sep – 10 Dec 2026, unique users. Chart ids in brackets open at `https://app.eu.amplitude.com/analytics/thmanyah/chart/new/<id>`.
- Evidence grades: **A** = controlled experiment, **B** = large observational panel or company-disclosed correlation, **C** = survey, vendor claim or design practice seen on Mobbin (shows that someone ships it, not that it works).
- Figma was **not read** (see section 3). Every `tfg-*` value below comes from the repo code, not from Figma.

## 0. What the evidence says before any design

Five facts shape everything below.

1. **The card sits on the road to cancelling.** 42.7% of subscribers who open settings open manage-subscription within an hour, median 8 seconds (119,584 → 51,010, chart e-pihbct85). 19.3% of those who open manage-subscription click cancel within a day (e-nyfkkje7). Most members who see this card are passing through it with a purpose.
2. **A usage figure shown to a light user can raise churn.** Telecom field experiment: churn went from 6% to 10% after usage-based advice ([Ascarza, Iyengar, Schleicher 2016](https://business.columbia.edu/faculty/research/perils-proactive-churn-prevention-using-plan-recommendations-evidence-field), A). This is the likely reason the rejected tiles, big figure and figure-plus-nudge felt wrong: they audit the member at the moment he is deciding.
3. **Prompting the next use works.** Two reminder emails raised retention 7.4% five months later in a car-wash subscription ([Wang, Lu, Shi 2022](https://pubsonline.informs.org/doi/fpi/10.1287/msom.2022.1122), A); weekly gym reminders raised attendance ([Calzolari & Nardotto 2017](https://pubsonline.informs.org/doi/fpi/10.1287/mnsc.2016.2499), A).
4. **Low use does not mark our churners.** Cancelers watched 10+ videos as often as renewers (70.9% vs 67.6%), watched on TV as often (38.3% vs 37.9%) and changed commentator more (61.6% vs 56.2%) (e-sikzry5m; the window is not anchored before the cancel date). So "use more features" is not a proven retention lever here; it is a hypothesis to test.
5. **Why they leave:** price 42.1%, stream quality 14.3%, technical issues 8.5% of 3,950 survey answers (e-nc36vxgj). The unspent value is on the TV: only 10.0% of المميزة viewers have a playback logged as 4K (a floor, because 79% play on `auto`, e-crje9zga) and about 36% watch on a TV at all (e-pwkq4ujq).

Feature reach among subscribers (e-zj93wg96, premium / basic): commentator change 44.9% / 70.9%; live seek 23.0% / 30.5%; match events tab 12.4% / 16.1%; TV linked 31.2% / 33.5%; stadium sound 1.1% of subscriber viewers (e-tspg7vj3); locked-feature popup 2.9% / 21.4%.

## 1. Ranked patterns

Ranked by strength of evidence times fit with our data and rules.

### 1. Quiet by default: no usage audit for light users
- **What:** the card shows no personal usage number unless the number is clearly good. Light users get a plain card.
- **Who:** [Netflix account](https://mobbin.com/screens/67a7e084-db35-4869-ae5e-cc0ed5aa0440?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp) and [Disney+](https://mobbin.com/screens/6b20a1b8-f726-4fb2-bcdf-b84fe64ae227?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp) are plain by habit, not by design.
- **Evidence: A.** Ascarza 2016 (6% → 10% churn). [Ascarza, Netzer, Hardie 2018](https://ideas.repec.org/a/inm/ormksc/v37y2018i1p54-77.html): overt churners interact more beforehand. [DellaVigna & Malmendier 2006](https://eml.berkeley.edu/~ulrike/Papers/gym.pdf): inattention keeps low users subscribed.
- **Maps to us:** a constraint on all four directions, not a direction itself. `matches === 0` already shows no zero; this extends it: below the floor (60 minutes or 2 uses, `topOf`) show nothing personal. About 15% of renewers watched nothing in 90 days (e-sikzry5m); they must not be handed a number.
- **Risk:** on its own it does nothing for the goal.

### 2. Prompt the next use, outside the cancel path
- **What:** ask once to be reminded; the nudge then arrives before the round, not on the settings screen.
- **Who:** reminder experiments above. No Mobbin screen puts a reminder switch on a plan card (not found, not proven absent).
- **Evidence: A** for reminders (car wash +7.4%, fatigue after the second email; gym attendance). Transfer to a push before a football round is an inference.
- **Maps to us:** `Act 'remind'` and its toast «سنذكّرك قبل الجولة» already exist; `tonight` is in the data. Football has a weekly cadence (matchweek, not day).
- **Risk:** close in theme to the rejected next-round card. It must carry no round facts (no date, no count, no countdown), only the switch.

### 3. One feature, one action (launcher)
- **What:** a single untried feature shown as owned, with one button that opens it. It changes after he tries it.
- **Who:** Spotify "Included in your subscription" hero and action tiles ([hero](https://mobbin.com/screens/cdd1dddd-be34-466d-a099-6e7a19a04938?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp), [tiles with check](https://mobbin.com/screens/853e9f95-b1e1-4ec7-8dec-8724c766fbd0?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp)); LinkedIn Premium one card, one button ([member page](https://mobbin.com/screens/dea810cc-7e0e-4cde-ae5b-cf9b76b0b2a4?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp)); komoot rows that open the feature ([Premium tab](https://mobbin.com/screens/5b681627-7c8b-4658-a9f6-50c9b7f823b3?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp)).
- **Evidence: C** as practice; backed indirectly by the A-grade "prompt, don't audit" finding. No usage number, so it is safe under pattern 1.
- **Maps to us:** `untriedOf(i)`, `Act feature:<id>`, the plan-coloured drawings (`Art`). Order by real adoption so the first try is an easy one: commentator (45–71%), rewind (23–30%), match events (12–16%).
- **Risk:** feature use does not separate cancelers from renewers in our data (fact 4). Near the rejected photo card and tiles if drawn heavily.

### 4. Entitlement slots: what you own, drawn as shapes
- **What:** the plan's capacity drawn as slots; a used slot is filled, an unused one is an empty outline. No sentence is needed.
- **Who:** Duolingo Super seats ([dashboard](https://mobbin.com/screens/4384fbac-4333-49ca-a8b0-f82c5d5c900c?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp)); Revolut used / allowed limits and "how to get it" ([plan page](https://mobbin.com/screens/e12750f4-27ea-4fd5-8547-84c6e3f4aa3a?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp), [steps](https://mobbin.com/screens/898ba136-9e9b-409d-91c6-2c9e554dc505?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp)).
- **Evidence: C** as practice. Endowed progress ([Nunes & Dreze 2006](https://msbfile03.usc.edu/digitalmeasures/jnunes/intellcont/Endowed%20Progress%20Effect-1.pdf), A, but a purchase-card study with a reward; its 34% vs 19% figure is from the researcher's recall, not re-read).
- **Maps to us:** the two things المميزة pays for and few use: the TV in 4K (10.0% floor) and the second device (limit popup reached by 0.8%). Data: `device`, `used['4k']`, `used.devices`. Stream quality is 14.3% of cancel reasons, and the TV is where quality shows.
- **Risk:** TV viewers cancel as often as others (38.3% vs 37.9%). Must not turn into the rejected row of feature marks: it is two devices, never feature glyphs.

### 5. Proof at the moment of payment
- **What:** the value statement appears only when the price does, next to it.
- **Who:** DoorDash "saved with DashPass" at order time ([screen](https://mobbin.com/screens/b280e15b-1f11-4714-b8e3-61d87cefe396?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp)); Grubhub+ in the cart ([screen](https://mobbin.com/screens/81091986-f41c-4702-a9ab-1d93617bd476?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp)); YouTube's ledger in the feature's own unit ([benefits](https://mobbin.com/screens/7fc81ead-e488-43ce-8e6f-4642e7e1c1f1?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp)).
- **Evidence: A/B** for timing: use peaks after payment and decays ([Gourville & Soman 1998](https://ideas.repec.org/a/oup/jconrs/v25y1998i2p160-74.html)); about 30% of annual subscriptions are cancelled in month one ([RevenueCat 2025](https://www.revenuecat.com/state-of-subscription-apps-2025/), B). Ours: price is 42.1% of cancel reasons; the existing cancel-benefits screen kept 749 of 4,423 (16.9%, not a controlled test, e-uoprm6p4); 81.4% of trial starters cancel within 30 days, median 34 minutes after starting (e-suhmdrt3).
- **Maps to us:** `moment === 'charge'` and `footOf(i)` already put the price in PlanFoot. `topOf` has the floor.
- **Risk:** it is figures again. It needs the pattern-1 gate and must stay as text lines, never tiles.

### 6. Usage ledger in each feature's own unit
- **What:** one row per benefit with its amount ("Ad-free videos > 4 hrs").
- **Who:** YouTube Premium ([top](https://mobbin.com/screens/7fc81ead-e488-43ce-8e6f-4642e7e1c1f1?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp), [row expanded](https://mobbin.com/screens/6bca22bb-cf7e-4004-9c4c-896eed228424?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp)).
- **Evidence: C.** No retention result found.
- **Maps to us:** this is the «ما استمتعت به» section of الاشتراك, which is not to be changed. On the card it survives only as pattern 5.
- **Risk:** Ascarza for light users; Spotify-style benefit rows were already rejected.

### 7. A row that speaks your own status
- **What:** the same row is proof when used and an invitation when not; the one odd row is the one to act on.
- **Who:** Plum Premium ([screen](https://mobbin.com/screens/c1b3702f-2abb-47cb-bb6a-40b36c1f8ad6?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp)); Spotify's check on a used tile.
- **Evidence: C.**
- **Maps to us:** matches the house rule "an untried feature shows only its name; the missing number is the cue". A page pattern; on the card it would be a list, and lists were rejected.

### 8. Status word on the feature's own settings row
- **What:** the card stays calm; the settings rows below carry "Set Up" or "New".
- **Who:** Structured ([settings](https://mobbin.com/screens/af05ea9d-4709-4e15-bc5c-e88dc91cdc2c?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp)), Strava ([subscription](https://mobbin.com/screens/336baab4-d7aa-4960-bb06-c43d7827f836?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp)), talabat pro ([benefits](https://mobbin.com/screens/7c91f2fa-a22c-4a44-8e86-8c1d321e45d9?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp)).
- **Evidence: C.**
- **Maps to us:** out of scope. The brief is the card only; no rows may be added or changed.

### 9. Matchweek rhythm
- **What:** one dot per recent round, filled when he watched; the current round open.
- **Who:** Duolingo streaks ([+3.3% day-14 retention, +14% day-7 with wager](https://blog.duolingo.com/improving-the-streak), A, company experiments on daily learning).
- **Evidence: A in another context;** untested for passive viewing.
- **Maps to us:** the card's data has a match count, not per-round history, so it cannot be built honestly today. It also shows a thin record to light users and sits near the rejected progress bar and timeline.

### 10. Members like you
- **What:** a peer line ("subscribers like you usually save $20").
- **Who:** foodpanda pro ([screen](https://mobbin.com/screens/0b315c59-cb9f-44a5-a67c-bb7b7b5ee995?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp)).
- **Evidence: C.** We have true numbers for it (commentator 45–71%).
- **Maps to us:** it is a sentence, and a sentence was rejected. Used here only as the ordering rule in direction 2.

### 11. Gap bridge (podcast on days without a match)
- **What:** the card offers one episode when there is no match.
- **Evidence: B/C.** Sports bring sign-ups, not reliably retention ([Antenna via Marketing Brew](https://www.marketingbrew.com/stories/2025/12/15/sports-programming-streaming-retention-report)); "something to watch next" is what retains ([Gomez-Uribe & Hunt 2015](https://gwern.net/doc/reinforcement-learning/exploration/2015-gomezuribe.pdf)).
- **Maps to us:** not a plan benefit and not in the card's data. A home-screen job.

### 12. Tenure ("member since")
- **Who:** Netflix ribbon ([account](https://mobbin.com/screens/67a7e084-db35-4869-ae5e-cc0ed5aa0440?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp)), Grubhub+ ([screen](https://mobbin.com/screens/ef54d8a3-0bd3-4b92-ace5-1f03c272aed9?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp)).
- **Evidence: weak.** Nothing shows that displaying tenure causes retention. Lowest priority.

**Left out on purpose:** club-coloured card (needs team identity, which is banned); Wrapped-style recap and "you saved" figures (no retention evidence, [Fortune](https://fortune.com/2019/12/11/spotify-wrapped-playlist-app-download/)); loss-framed copy ([FTC dark-patterns report](https://www.ftc.gov/system/files/ftc_gov/pdf/P214800%20Dark%20Patterns%20Report%209.14.2022%20-%20FINAL.pdf)); milestone badges ([YouTube](https://mobbin.com/screens/aeba2c60-7203-43db-8841-3e31b5c73ee1?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp), too near the rejected 3D badges); completion rings ([Uber "3/7"](https://mobbin.com/screens/b5becf3a-7859-4932-a272-b5523dab5ddb?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp), already rejected).

## 2. The four directions (final, after review 2)

| # | Menu name | `CardLook` | Mechanism | The object in the card | Shows a usage number? |
|---|---|---|---|---|---|
| 1 | «1 · شاشاتك» | `screens` | a picture of the screens he owns (pattern 4) | one drawing: a TV with the quality word in it, his phone in front | never |
| 2 | «2 · جرّبها» | `try` | one feature, one action (pattern 3) | one feature drawing and a verb pill | never |
| 3 | «3 · مزاياك» | `shelf` | a shelf he swipes (patterns 7 + 6) | one benefit a page: one page of proof, then invitations | one 13px line, only from 5 hours or 3 uses |
| 4 | «4 · جودتك» | `quality` | a choice made once on the card, delivered in every match | a two-segment choice: «تلقائية» or his plan's best quality | never |

**Review 2 verdicts and what was done:**
- **2 «جرّبها» passed.** Three polish items applied (verb pills, the drawing on the chevron's edge).
- **3 «مزاياك» failed, fixable.** The cut drawing read as a clipping bug, «6 مرات» had no meaning, a one-match member was told «أكثر من ساعتين», and the heavy shelf was a ledger. Fixed: verbs, higher floors, one proof page, a deliberate half-drawing peek, a redrawn «بدون إعلانات».
- **1 «شاشاتك» failed.** Two grey boxes read as the rejected two tiles and as a wireframe; the phone was drawn empty to a member holding it. Redrawn as one flat drawing of a TV and a phone.
- **4 «اسمع الآن» was dropped.** A podcast episode shows nothing the plan gave and leads to no plan feature; under the plan's name it read as an advert; its title was a placeholder and «بدون إعلانات» is unconfirmed for podcasts. Pattern 11 stays a home-screen job. Replaced by «جودتك».

**Dropped in round 1 (still dropped):** «ذكّرني» (a label and a switch is the rejected light settings row; it belongs in «الإشعارات» or a push) and «الإيصال» (the head alone for eleven months, then the «ما استمتعت به» tiles retyped as a table).

**A limit worth knowing.** A member who has watched nothing can honestly be shown only what he owns (1), an invitation (2, and 3's first page), or a choice to make (4). For that member 2 and 3 open on the same page; they part from his first feature above the floor.

None of the four is proven. They are candidates for a test.

### Shared shell (all four)

```
<div class="tfg-plan tp4-entry" data-plan data-look data-alert>
  <div class="tfg-plan__card tp4-entry__card" {...open}>      ← #1a1a1a, radius 16, padding 20px 16px, gap 16
    <span class="tp4-entry__head">  PlanTitle  +  <Icon name="chevron-right" size={20} class="tp4-chev" />  </span>
    {body}                                                     ← the only part that differs
  </div>
  <PlanFoot i={i} onAct={onAct} />                             ← tucks under when footOf(i) is non-null
</div>
```

- Head and PlanFoot are unchanged from round 2 (review 2 found them sound). No kicker, no heading.
- Tap on the card opens الاشتراك (`onOpen`). Inner controls use `inner()` (stop propagation).
- CSS prefix `tp6-`, scoped under `.tp2`.
- `CardLook = 'screens' | 'try' | 'shelf' | 'quality'`. In `index.tsx`: `{ v4: 'screens', v4b: 'try', v4c: 'shelf', v4d: 'quality' }`.
- Menu (`VERSIONS`): «1 · شاشاتك», «2 · جرّبها», «3 · مزاياك», «4 · جودتك».
- Colour: white and white-alpha, plus the plan colour (gold `#E2B719`, green `#00BC6D`) in the seal and in drawings. No red, no gradient, no glow, no shadow. Digits through `n()` or `<bdi>`. No letter-spacing.
- Name line in every body: `.tp6-name` (`700 15px/20px`, white). Pill: `tfg-try` (32px high, frosted) with `::after { inset: -8px -12px }`, so the target is 48px high.
- **Body by status, the same in all four:**
  - active, trial (also at a charge), partner: body shown. **An active member always gets a body.**
  - cancelled, hold, grace, paused: body hidden (`quiet(i)`); head plus PlanFoot, whose button is the only job.
- No team or match name anywhere. No round fact (no date, count or countdown). No zero. No figure below the floor.

---

### Direction 1 · «1 · شاشاتك» (`screens`): redrawn

**Mechanism:** the screens he owns (pattern 4), as **one drawing**: a TV on its stand with his phone standing in front of it. A screen he has watched on is filled with the plan colour; the TV he has not watched on is an outline. Beside the drawing: one name line and at most one pill.

**How it differs from direction 2:** direction 2 picks one untried feature from seven and changes subject as he tries them. This one never changes subject: it is always his TV and his phone, and it only ever leads to two things, the TV (in 4K on المميزة) and the second device. It never shows commentary, rewind, events or multi-view.

**Delete from round 2:** `tp6-screens`, `tp6-dev`, `tp6-screen`, `tp6-cap`, the `+` slot, the badges row, the 12px captions and their CSS.

**Layout, top to bottom:**
1. Head.
2. `tp6-own`: one row, `display: flex; justify-content: space-between; align-items: center; gap: 16px` (same skeleton as `tp6-try`).
   - Start side, `tp6-own__text`: column, `gap: 12px; align-items: flex-start; min-width: 0`. Name line, then the pill (when there is one).
   - End side: the drawing `tp6-own__art`, `flex: none; width: 132px; margin-inline-end: -6px` (its edge sits under the chevron's edge).
3. PlanFoot.

**The drawing (inline SVG in `v4.tsx`, component `ScreensArt({ basic, tvOn })`; not an `<img>`, because its fills change):**

```
<svg class="tp6-own__art" viewBox="-6 -4 148 100" fill="none" aria-hidden="true">
  <g transform="rotate(-6 68 46)" stroke-linejoin="round" stroke-linecap="round">
    <!-- TV: neck, foot, body. All three share one state. -->
    <g class="tp6-own__tv" data-on={tvOn}>
      <rect x="52.5" y="72" width="7" height="7"/>
      <rect x="41"   y="78" width="30" height="6" rx="3"/>
      <rect x="2"    y="10" width="108" height="63" rx="8"/>
    </g>
    <!-- quality word, centred in the TV's screen -->
    <text class="tp6-own__q" x="50" y="42" text-anchor="middle" dominant-baseline="central" direction="ltr">4K | FHD</text>
    <!-- phone, in front of the TV's lower corner; always filled -->
    <rect class="tp6-own__gap"   x="100" y="30" width="30" height="56" rx="6"/>
    <rect class="tp6-own__phone" x="100" y="30" width="30" height="56" rx="6"/>
    <path class="tp6-own__ear" d="M111 36.5 H119"/>
  </g>
</svg>
```

House style, taken from `illos-gold/4k.svg` and `illos-gold/voice.svg`: the −6° tilt, one flat plan-colour face, a black 0.6 hairline, white detail strokes, round joins. No extrusion, no second tone, no plate behind it.

| Part | Filled (watched on it) | Outline (not yet) |
|---|---|---|
| `.tp6-own__tv rect` | `fill: var(--tp6-plan); stroke: #000; stroke-width: 0.6` | `fill: none; stroke: rgba(255,255,255,.24); stroke-width: 1.5` |
| `.tp6-own__q` (`font: 700 15px var(--ss-font)`, no letter-spacing) | `fill: #fff` | `fill: rgba(255,255,255,.5)` |
| `.tp6-own__gap` | `fill: #1a1a1a; stroke: #1a1a1a; stroke-width: 4` (the card colour: it cuts the phone clear of the TV, flat) | same |
| `.tp6-own__phone` | `fill: var(--tp6-plan); stroke: #000; stroke-width: 0.6` | never outlined |
| `.tp6-own__ear` | `stroke: #fff; stroke-width: 2.4` | none |

- `--tp6-plan`: `#E2B719` on `.tp4-entry[data-plan="premium"]`, `#00BC6D` on `[data-plan="basic"]` (use the values `planAttr` produces).
- Quality word: «4K» on المميزة, «FHD» on الأساسية. It is in the TV in both states: bright when he has watched there, 50% white when not, so the empty TV still says what is waiting on it.
- The SVG does not mirror in RTL (it holds Latin text).
- **The phone is always filled.** This card is on the phone app; he is holding it. (Review 2, point 3.)
- If the white «FHD» on green or «4K» on gold is not readable at 1x in the screenshot, switch `.tp6-own__q` on a filled TV to `#000`. Check it; do not guess.

**Copy and states:**

`two = !i.basic && (i.used.devices ?? 0) > 0` · `tvOn = (i.device === 'tv' && i.matches > 0) || two`

| Case | TV in the drawing | Name line | Pill | Tap on pill |
|---|---|---|---|---|
| `!tvOn` (either plan) | outline, word at 50% | «التلفاز» | «شاهد على التلفاز» | `onAct('tv')` |
| `tvOn`, المميزة, `!two` | filled | «جهازان معًا» | «أضف جهازًا» | `onAct('feature:devices')` |
| `tvOn && two`, or `tvOn` on الأساسية | filled | «التلفاز والجوال» + `Icon name="check-circle-fill" size={16}` | none | none |

- `aria-label` on `tp6-own` (`role="group"`): «شاشاتك: الجوال، التلفاز» and, when `!tvOn`, « · لم تشاهد على التلفاز بعد».
- When there is no pill the text column holds the name line alone, centred on the drawing by `align-items: center` on the row.

**Per member state (State dial × Device dial):**

| State | جوال فقط | تلفاز |
|---|---|---|
| none | «التلفاز» + pill (both plans) | «التلفاز» + pill (no match yet, so the TV is not on) |
| watched, some | «التلفاز» + pill | المميزة: «جهازان معًا» + «أضف جهازًا» · الأساسية: «التلفاز والجوال» ✓ |
| all | المميزة (`devices` used): «التلفاز والجوال» ✓ · الأساسية: «التلفاز» + pill | المميزة: «التلفاز والجوال» ✓ · الأساسية: «التلفاز والجوال» ✓ |

**Per plan:** the same drawing; the colour and the word differ (gold «4K», green «FHD»). الأساسية never gets «جهازان معًا» (one stream).
**Per status:** active, trial, partner: shown. Cancelled, grace, hold, paused: hidden.
**Taps:** card → الاشتراك. Pill → as in the table (existing `Act` values; `tv` shows the toast, `feature:devices` opens the feature sheet). The drawing is not a control.
**Motion (real cause):** when `tvOn` turns true (he watched on the TV; in the prototype the Device or State dial), the TV's fill and the word's fill cross-fade over 240ms with `--tfg-ease-out` (`transition: fill, stroke`). Nothing moves on first paint; keep the `key={`${i.basic}`}` so a plan change does not animate. Reduced motion: `transition: none`.
**Evidence:** 4K logged by 10.0% of المميزة viewers, a floor (e-crje9zga); about 36% watch on a TV (e-pwkq4ujq); stream quality is 14.3% of cancel reasons (e-nc36vxgj); Duolingo seats and Revolut limits (pattern 4, C).
**Risks:** TV viewing does not separate renewers from cancelers (38.3% vs 37.9%). The heavy card is a finished picture with no action. «أضف جهازًا» sits four rows above «الأجهزة المرتبطة»; if the team reads it as that row, change the pill to «شاهد على جهازين».

---

### Direction 2 · «2 · جرّبها» (`try`): passed, three polish items

Everything from round 2 stays as built in `v4.tsx` (`Try`, `tryPick`, `orderOf`: one row with the name and pill at the start side and a 100px drawing at the end; untried features in order of real adoption; a used feature leads when nothing is left or the price shows; `tfg-swap` 200ms when he tries the one shown). Only these change:

1. **Pill for 4K or HDR while on a phone:** «على التلفاز» → **«شاهدها على التلفاز»** (`onAct('tv')`).
2. **Drawing on the chevron's edge:** add `margin-inline-end: -6px` to `.tp2 .tp6-try__art`.
3. **A used feature's pill is its own verb**, in place of «افتحها»:

```
const USED_VERB: Record<string, string> = {
  events: 'شاهد الأحداث', rewind: 'ارجع في البث', voice: 'غيّر التعليق', multi: 'افتح مباراتين', devices: 'أضف جهازًا',
}
```
   `pill = f.used ? USED_VERB[f.id] : onTv(i, f.id) ? 'شاهدها على التلفاز' : 'جرّبها'`. The `aria-label` becomes `${pill} · ${V4_TEXT[f.id]}`. Taps are unchanged (`feature:<id>`).

**Per member state** (not at a charge): none, watched, some → «اختيار التعليق» + «جرّبها». all on a TV (both plans) and all on الأساسية → «أحداث المباراة» ✓ + «شاهد الأحداث». all, المميزة, phone → «دقة 4K» + «شاهدها على التلفاز».
**At a charge (active):** a used feature leads with its verb pill, above the price. **Per status:** as the shell.
**Known limits (say them when presenting):** none, watched and some look the same; «اختيار التعليق» sits above «تفضيلات الصوت · المعلّقين»; green drawings on الأساسية await the team's ruling.

---

### Direction 3 · «3 · مزاياك» (`shelf`): fixed

**Mechanism:** a shelf he swipes, one benefit a page (patterns 7 and 6). At most **one** page of proof, in the benefit's own unit and with a verb, then the benefits he has not tried.

**Reviewer's fixes, decided:**

| Fix | Decision |
|---|---|
| Amounts get a verb | Accept, copy below. |
| Floors: 300 minutes, 3 uses | Accept. Below the floor a benefit is an invitation, never a number. |
| One proof page only | Accept: `used.slice(0, 1)`. |
| Deliberate peek: half a drawing at 40% | Accept. |
| First drawing on the title's edge | Accept: `margin-inline-start: -6px`. |
| Used page: chevron, or no action | **No action.** A second chevron under the head's chevron is clutter. A tap on the proof page is a tap on the card and opens الاشتراك, where his figures live. |
| Redraw `ads` | Accept, spec below. |
| (from direction 2) pill on a phone | «شاهدها على التلفاز», the same words as direction 2. |

**Copy, verbatim (proof line, `tfg-body` 13px/18px, white 75%):**

| Page | Name | Proof line |
|---|---|---|
| `ads` | «بدون إعلانات» | «شاهدت أكثر من `<h>` ساعات» |
| `4k` | «دقة 4K» | «شاهدت بها أكثر من `<h>` ساعة» |
| `events` | «أحداث المباراة» | «فتحتها `<k>` مرات» |
| `rewind` | «الرجوع في البث» | «رجعت `<k>` مرات» |
| `voice` | «اختيار التعليق» | «غيّرته `<k>` مرات» |
| `multi` | «مباراتان في شاشة» | «فتحتها `<k>` مرات» |
| `devices` | «جهازان معًا» | «شاهدت على جهازين» (no count) |

- Hours: `Math.floor(min / 60)`, always 5 or more because of the floor, so the forms are «أكثر من 5 ساعات» … «أكثر من 10 ساعات», «أكثر من 11 ساعة» and up (`about()` already does this). Digits in `<bdi>`.
- Counts: always 3 or more, so `n(k)` + `unit(k, 'time')` («3 مرات» … «10 مرات», «11 مرة»). The dual never appears.
- Untried page: pill «جرّبها»; 4K or HDR on a phone: «شاهدها على التلفاز».

**Data (`pagesOf`):**
```
q        = qualityMin(i)
passive  = i.basic || q < 300 ? { id: 'ads', v: i.minutes, k: 'ads' } : { id: '4k', v: q, k: 'quality' }
used     = [ ...(passive.v >= 300 ? [passive] : []),
             ...ACTIVE(i.basic).map(id => ({ id, v: i.used[id] ?? 0, k: id })).filter(c => c.v >= 3) ]
           .sort(by v / TYPICAL[k], highest first).slice(0, 1)
below    = id => (id === '4k' || id === 'hdr') ? figureOf(i, id) < 300 : figureOf(i, id) < 3
untried  = orderOf(i).filter(id => mine.includes(id) && below(id) && id is not the used page)
pages    = [...used, ...untried]
```
A benefit that cleared the floor but is not the one proof page is left off the shelf (it is neither proof nor untried).

**Layout:**
1. Head.
2. `tp6-shelf` as in round 2 (`gap: 12px; margin: -4px -16px; padding: 4px 16px; scroll-snap-type: x mandatory; scroll-padding-inline: 16px`), with:
   - `.tp6-page { width: calc(100% - 44px) }`: with the 12px gap, 40px of the next page shows, which is exactly half of its 80px drawing. `[data-single] .tp6-page { width: 100% }`.
   - `.tp6-page__art { width: 80px; margin-inline-start: -6px }`.
   - A page that is not the snapped one: `.tp6-page:not([data-in]) .tp6-page__art { opacity: .4 }` (plain opacity). `data-in` is set by one `IntersectionObserver` on the shelf (`root: shelf, threshold: 0.9`); the first page has it on first paint.
   - Text column: name (`.tp6-name`; the proof page adds `check-circle-fill` 16 after it), then the proof line or the pill. `gap: 6px`.
3. PlanFoot.

**Taps:**
- Card → الاشتراك. Remove the shelf's `onClick` stop: a tap on the proof page or between pages bubbles to the card.
- Proof page: `role="img"`, `aria-label` «`<name>` · `<proof line>`». No handler.
- Untried page: `inner(() => onAct(featAct(i, id)))`, the whole page is the target (min-height 60px); the pill has `pointer-events: none`.

**Per member state:**

| State | المميزة, تلفاز | المميزة, جوال | الأساسية |
|---|---|---|---|
| none | «اختيار التعليق» + «جرّبها»; then rewind, events, 4K, devices, multi, HDR | the same, 4K and HDR last with «شاهدها على التلفاز» | «اختيار التعليق» + «جرّبها»; then rewind, events, multi |
| watched (130 min, no feature) | the same as none: 130 minutes is under the floor, no number | the same | the same |
| some (events 6, rewind 4) | «أحداث المباراة» ✓ «فتحتها 6 مرات»; then «اختيار التعليق» + «جرّبها», devices, multi, HDR | the same, then 4K and HDR last | «أحداث المباراة» ✓ «فتحتها 6 مرات»; then voice, multi |
| all | one page, full width: «أحداث المباراة» ✓ «فتحتها 14 مرة». No swipe, nothing asked. | the same, then «دقة 4K» and «ألوان HDR» + «شاهدها على التلفاز» | one page: «أحداث المباراة» ✓ «فتحتها 14 مرة» |

**Per status:** as the shell. At a charge the proof page is already first, so it sits above the price.
**Motion:** the shelf moves with his finger and snaps; the peeking drawing goes from 40% to 100% as its page snaps in (`transition: opacity 160ms`). Reduced motion: `scroll-behavior: auto; transition: none`.

**Asset: redraw `ads`** (`illos-gold/ads.svg` and `thm-feature-list/illos/ads.svg`; same viewBox `0 22.5 120 75`, same −6° group):
- Flat, like the round-2 `4k.svg`: delete the six offset copies and the pale under-layer of both shapes. One megaphone face (`#s0` paths as they are) with `fill="#E2B719"` (`#00BC6D` in the green set), `stroke="black" stroke-width="0.6"`.
- Delete the diagonal bar (`#s1`).
- Add a small × where the sound would leave the horn, clear of the megaphone: `<path d="M90 52 L100 62 M100 52 L90 62" stroke="white" stroke-width="3.2" fill="none"/>` (the same white 3.2 stroke as the microphone's waves). Nudge the megaphone 6 units toward the start (`translate(-6 0)`) so the pair stays centred.

**Evidence:** Plum (a row that is proof when used and an invitation when not), Spotify's check, YouTube's own-unit ledger, LinkedIn's one-card carousel (C). Gated by pattern 1 (A): no number under 5 hours or 3 uses.
**Risks:** still the nearest direction to the rejected figures; it now shows one, 13px, with a verb. For members with nothing above the floor it is direction 2 with a swipe. The swipe may not be found.

---

### Direction 4 · «4 · جودتك» (`quality`): new, replaces «اسمع الآن»

**Mechanism:** a choice he makes once, on the card, that the plan then delivers in every match. The card holds the one setting his plan pays for and most members never touch: the quality his matches start in. Two segments: «تلقائية» and his plan's best. The selected segment is his answer; it stays selected on every later visit, so the card shows what his plan gives him and that he chose it.

**Why this one:**
- 79.1% of المميزة playback and 79.7% of الأساسية playback is on `auto` (e-crje9zga). Only 10.0% of المميزة viewers have a playback logged as 4K. The thing المميزة charges for is left to chance.
- Stream quality is the second reason for cancelling, 14.3% (e-nc36vxgj), after price (42.1%).
- It shows no usage figure, so it cannot audit a light member (pattern 1, A). It is a prompt to act, not a record (fact 3, A by inference).
- A choice he made himself is valued more, when the task is completed (Norton, Mochon, Ariely 2012, A in the lab). Here the task is one tap and it is complete at once.
- Practice: "Set Up" beside a plan's features on Structured ([settings](https://mobbin.com/screens/af05ea9d-4709-4e15-bc5c-e88dc91cdc2c?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp), pattern 8, C). No Mobbin screen was found with a setting inside the plan card itself (not found, not proven absent).

**Why it is not a rejected idea, and not 1, 2 or 3:**
- Not the switch row or the light settings row: there is no label-and-switch on one line and nothing to opt into. It is a full-width choice between two named values, and one of them is a benefit of his plan.
- Not direction 1 (a picture of devices; its tap only tells him where to go). Not direction 2 (a launcher that opens a feature's sheet). Not direction 3 (a record). This is the only direction where the tap itself changes what he gets.
- No figure, no sentence about him, no round fact, no photo, no marks, no bar.

**Candidates weighed for this place:**
- «إعدادك» as three editable chips (quality, commentary, devices): commentary repeats «تفضيلات الصوت · المعلّقين» three rows below, devices is not a preference, and three chips in a row is near the rejected row of marks. Cut down to the one choice that is true and unowned by another row.
- «الجولة، مجهّزة لك»: without round facts it is this direction with a longer title; with them it is the rejected next-round card.
- Members like you without numbers: direction 2 with a tag. Weekly rhythm: no per-round data and a row of empty marks for the light member.

**Copy, verbatim:**
- Name line: «جودة مبارياتك».
- Segments: «تلقائية» · «قصوى <bdi>4K</bdi>» (المميزة); «تلقائية» · «<bdi>FHD</bdi>» (الأساسية). «قصوى 4K» is the app's own word for it (feature sheet, `index.tsx`).
- Toasts (after his tap):
  - المميزة → max: «ستبدأ مبارياتك بدقة 4K على التلفاز»
  - الأساسية → max: «ستبدأ مبارياتك بجودة FHD»
  - → auto: «عادت الجودة تلقائية»
- `aria-label` of the control: «جودة مبارياتك».

**Layout, top to bottom:**
1. Head.
2. `tp6-quality`: column, `gap: 12px`.
   - Name line `.tp6-name`.
   - `tp6-seg` (`role="radiogroup"`): `display: grid; grid-template-columns: 1fr 1fr; height: 44px; padding: 4px; border-radius: 12px; background: rgba(255,255,255,.08)`.
     - Segment `tp6-seg__item` (`role="radio"`, `aria-checked`, `tabIndex` 0 on the checked one, arrow keys move the choice): `display: grid; place-items: center; border-radius: 8px; font: 500 13px/18px var(--ss-font); color: rgba(255,255,255,.75); cursor: pointer`. Each segment is the full 44px high for touch (`position: relative; ::after { inset: -4px 0 }`).
     - Checked: `background: rgba(255,255,255,.16); color: #fff; font-weight: 700`.
     - Order: «تلقائية» first (start side), the plan's best second.
     - White only. The plan colour stays in the seal.
   - Use these classes, not the kit's glass `SegmentedControl` (its lens is glass, and its small size is under 44px).
3. PlanFoot.

**Data:**
- New prop on `V4Card`: `quality: 'auto' | 'max'`. Remove `playing` and `onPlay`.
- `index.tsx`: `const [q4, setQ4] = useState<'auto' | 'max' | null>(null)`; the value passed is `q4 ?? (st.id === 'all' ? 'max' : 'auto')`. Reset `q4` to `null` when the State or Plan dial changes. In the product this is the account's default quality.
- The body does not read `matches`, `minutes`, `used` or `tonight`.

**Per member state:** none, watched, some → «تلقائية» selected; the other segment is the offer. all → «قصوى 4K» / «FHD» selected; the card is at rest and shows his choice. After his tap, whichever he chose.
**Per plan:** المميزة «قصوى 4K»; الأساسية «FHD». **Per device:** the same card. On a phone the toast says where 4K plays («على التلفاز»).
**Per status:** active, trial (also at a charge: «قصوى 4K» sits directly above the price), partner: shown. Cancelled, grace, hold, paused: hidden.

**Taps:**
- Card → الاشتراك.
- A segment that is not checked (`inner()`): `onAct('quality:max')` or `onAct('quality:auto')`. The checked segment does nothing.
- `Act` gains `` `quality:${'auto' | 'max'}` ``. In `index.tsx` `act()`, **before** the fall-through that reactivates:
  `if (a === 'quality:max') { setQ4('max'); return say(basic ? 'ستبدأ مبارياتك بجودة FHD' : 'ستبدأ مبارياتك بدقة 4K على التلفاز') }`
  `if (a === 'quality:auto') { setQ4('auto'); return say('عادت الجودة تلقائية') }`

**Motion (real cause):** on his tap the checked background moves to the other segment: `transition: background-color 160ms var(--tfg-ease-out), color 160ms` on both segments (a cross-fade, no sliding thumb). Nothing on first paint. Reduced motion: `transition: none`.

**Delete:** `Listen`, `EPISODE`, `tp6-listen*`, `tp6-play*`, the `playing` state in `index.tsx`.

**Risks:**
- It is a setting. If the lead reads it as the rejected settings row in a taller coat, drop it; there is no lighter form of it.
- Whether the product has an account-level default quality (rather than a choice made in the player each time) is unconfirmed (section 3). Without one the direction cannot ship.
- On الأساسية the gain is small: `auto` may already deliver FHD.
- 4K needs a TV and a good connection; a member who picks it on a weak line may see buffering, and stream quality is already a cancel reason. The product must fall back without an error.
- Forcing quality is untested as a retention lever, like the other three.

## 3. What could not be checked

**Figma**
- The file (4BdW2L0YzLLHmwV01UpGn2, section 15004:12862, nodes 15049:13036 / 13056 / 13076 / 13096 / 14931:9213) could not be opened: the connected Figma account is a personal one with no access to Thmanyah's workspace. No node, token, state, copy or screenshot was read.
- Every `tfg-*` value here comes from `examples/thm-trial-figma/figma.css`, whose comments cite a different node (13745:12786). Whether the settings card in Figma has a description line under the title, a chevron, or tiles is unknown.
- Gold is inconsistent across sources: the brief says #ffba00, `.tfg-seal` uses `var(--thm-gold, #e5c07b)`, and `--c` in `plan-stats-v2.css` is 226,183,25 (#E2B719). Needs the Figma value.
- The feature drawings on الأساسية are green. The brief reserves green and gold for the plan. Direction 2 and 3 treat a drawing inside the plan's card as the plan's colour; this needs a ruling. If refused, draw the الأساسية set in white.
- The price format in the foot («700 ﷼» with a narrow space, or «700 ر.س») was not confirmed against Figma.

**Amplitude (missing or unusable events)**
- Ad-free viewing, HDR playback, two devices in use, multi-view: no event. Casting and quality-switch events have no volume.
- True 4K delivery: 79% of playback is logged as `auto`, so 10.0% is a floor.
- What members tap after settings or manage-subscription: no path analysis. The 42.7% funnel does not say why they went.
- Behaviour before cancelling is not anchored to the cancel date; "cancelers are as engaged as renewers" compares populations.
- Most subscriber-status users have no `subscription_package`, so plan splits cover 98,554 + 67,073 of 430,049.
- The cancel survey covers 3,950 of 48,015 cancelers (in-app flow only); store-side reasons are empty. Free-text answers were not read.
- No manage-subscription events on TV; the card's behaviour on TV is unmeasured.
- User properties `matches_watched_count` and `total_watched_minutes` exist but were not validated; the card's real data source is unconfirmed.

**Web evidence**
- Not verified and not to be quoted: Duolingo "streak freeze cut churn 21%", any Netflix device or TV retention correlation, any Uber One / DashPass / talabat "you saved" retention test, any Strava or Spotify Wrapped retention number.
- From the researcher's recall, not re-read: Nunes & Dreze 34% vs 19%; DellaVigna & Malmendier's 2.3-month gap.
- No experiment was found for a value card on a streaming settings screen. Every mapping from the cited studies (telecom, car wash, gyms, coffee cards) to this card is an inference.

**Mobbin**
- Not found: member pages for Uber One, Shahid, Apple One, Amazon Prime, DAZN (only its upgrade sheet), Peloton, Nike. "No reminder switch on a plan card" means not found in the search, not proven absent.
- No screen was found that puts a swipe shelf of benefits or a quality choice on a settings plan card (directions 3 and 4). Not found, not proven absent.

**Product (direction 4)**
- Whether the app has an account-level default quality, or only the choice in the player, is unconfirmed. Whether «قصوى 4K» can be forced on a TV that supports it, and what الأساسية's top option is called, were not checked. No experiment was found on forcing quality and retention.

**Prototype and product**
- The final four directions in section 2 are specs. Directions 3 and 4 have not been built or seen on screen; every size for them is a proposal.
- The Thmanyah fonts are absent in this checkout, so every preview and every review shot falls back to system fonts. Wrap points and widths (the 40px phone caption, the pill inside the TV slot, the shelf's page width) must be re-checked with the real fonts.
- The card's data has only the current `device`; direction 1 needs watch history per platform.
- Quality on a phone for المميزة is unknown.
- Direction 3: whether the 13px amount line reads as the rejected figure, and whether the swipe is found, can only be answered by showing it. Whether the feature sheet for «بدون إعلانات» has anything to open was not checked.
- Direction 4: `EPISODE` is a mock constant; the card's data has no episode. Whether podcasts are part of the subscription, whether they carry ads for non-subscribers (the «بدون إعلانات» claim), and whether the settings screen may start the app's player are all unconfirmed. The prototype plays no sound.
- Direction 1 on الأساسية needs a second toast text for `act('tv')`; the wording proposed in section 2 was not checked against the TV app's real sign-in flow.
- Whether round dates reach the app is still unconfirmed (REHEARSAL.md). No final direction depends on it.
- The claim in section 2 that a member with no match can be shown only three honest things is reasoning from the rules and the rejected list, not a finding from research.
