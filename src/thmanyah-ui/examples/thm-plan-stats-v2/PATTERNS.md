# PATTERNS: the subscription card on الإعدادات (synthesis, 10 Dec 2026; section 2 revised after review 1)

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

## 2. The four directions (final, after review 1)

| # | Menu name | `CardLook` | Mechanism | The object in the card | Shows a usage number? |
|---|---|---|---|---|---|
| 1 | «1 · شاشاتك» | `screens` | a picture of what he owns (slots, pattern 4) | his two screens | never |
| 2 | «2 · جرّبها» | `try` | one feature, one action (pattern 3) | one feature drawing and a pill | never |
| 3 | «3 · مزاياك» | `shelf` | a shelf he swipes, each page speaking his own status (patterns 7 + 6) | one benefit per page, in its own unit | yes: one 13px line per page, only above the floor |
| 4 | «4 · اسمع الآن» | `listen` | something to play now, played in place (pattern 11) | one episode and a play button | never |

**What changed since round 1.** Review 1 failed all four. Directions 1 and 2 are kept with fixes. Two were dropped:
- **«ذكّرني» (opt-in reminder switch) was dropped.** A label and a switch is the rejected light settings row. It showed nothing the plan gave, was the same for every member, duplicated «الإشعارات» three rows below, and promised a reminder that round dates may not support. The reminder evidence (grade A) stands, but it belongs in «الإشعارات» or in a push.
- **«الإيصال» (figures beside the price at a charge) was dropped.** It was the head alone for about eleven months of a yearly plan, and when it appeared it was the «ما استمتعت به» tiles retyped as a table, with the same hours listed under two names. Its timing idea survives as one rule in direction 2 (a used feature leads when the price shows), with no figure.

**Candidates weighed for the two new places, and why they were not chosen:**
- **Matchweek rhythm (pattern 9).** A member with no match gets a row of empty marks, which is a zero. Hidden for him, the card is the head alone, or one open mark for the coming round, which is the rejected next-round card. It also shows attendance on the road to cancelling, which the grade-A evidence (Ascarza) warns against. No honest state for the light member, so it was not chosen.
- **Members like you (pattern 10).** Every form found is a sentence with a figure, or direction 2 with a tag. It stays as the ordering rule of direction 2.
- **Usage ledger (pattern 6) as a table or tiles.** Rejected twice. It survives only inside direction 3, one benefit at a time.

**A limit worth knowing.** A member who has watched nothing can honestly be shown only three things: what he owns (1), an invitation to a feature (2), or something to play (4). Any record of use has nothing to say to him. So direction 3 opens with the same invitation page as direction 2 for that member, and the two part ways from his first match: 2 never shows a number and holds one item; 3 leads with what he used, in its own unit, and lets him swipe the rest of his plan.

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

- Head unchanged: `PlanTitle` (seal after the name) and `chevron-right` (mirrored). No kicker, no heading.
- Tap on the card opens الاشتراك (`onOpen`). Inner controls use `inner()` (stop propagation).
- CSS prefix `tp6-`, scoped under `.tp2`. Delete `tp6-remind`, `tp6-switch`, `tp6-receipt` and the `Remind` and `Receipt` components.
- `CardLook = 'screens' | 'try' | 'shelf' | 'listen'`. In `index.tsx`: `{ v4: 'screens', v4b: 'try', v4c: 'shelf', v4d: 'listen' }`, menu labels as in the table.
- Colour: white and white-alpha only, plus the plan colour in the seal and in the feature drawings. No red, no gradient, no glow. Digits through `n()`. No letter-spacing (also set `letter-spacing: 0` on any `tfg-badge` used here).
- **Body by status, the same in all four:**
  - active, trial, partner: body shown. **An active member always gets a body**; none of the four can fall to the head alone.
  - hold, grace, paused: body hidden; head plus PlanFoot, whose button is the only job.
  - cancelled: body hidden; head plus PlanFoot («إعادة تفعيل الاشتراك»). Decision: a nudge above the reactivate button competes with it, and a record above it reads as "what you are losing". Review 1 accepted head plus foot here. `quiet(i)` gains `cancelled`.
- **PlanFoot fixes (shared):**
  - `.tp2 .tp4-foot .tfg-body { text-wrap: pretty; }`
  - Wrap the price and its period in one no-wrap bold: `<b style="white-space:nowrap">{n(p.now)}&#8239;﷼ {p.per}</b>` (narrow no-break space before ﷼), in every line of `footOf`. No orphan «سنويًا.».
- `index.tsx`, `act('tv')`: the toast must be true on الأساسية. المميزة keeps «افتح ثمانية على التلفاز واختر «قصوى 4K»»; الأساسية says «افتح ثمانية على التلفاز وسجّل الدخول بحسابك».

---

### Direction 1 · «1 · شاشاتك»

**Mechanism:** entitlement slots (pattern 4). His two screens, each named. A screen he has watched on is filled; one he has not is an outline that carries an offer.

**Reviewer's fixes, decided:**

| Fix | Decision |
|---|---|
| 1. Caption under every slot | Accept. |
| 2. House icon inside the slot; quality badges move to the caption line | Accept. |
| 3. Empty slot = outline + `tfg-try` pill in place of the caption | **Modify.** The pill goes *inside* the empty TV slot (it fits; the caption stays, so the slot is always named). The 40px phone slot cannot hold a pill: its offer is a `plus` icon inside it. |
| 4. الأساسية draws both slots | Accept. |
| 5. Full width: phone 40, TV `flex: 1` | Accept. |
| 6. Heavy state: both filled, no pill | Accept. |

**Copy, verbatim:**
- Captions: «الجوال», «التلفاز».
- Badges on the TV caption line: `4K` `HDR` (المميزة), `FHD` (الأساسية).
- Pill inside an empty TV slot: «شاهد على التلفاز».
- `aria-label`: «الجوال», «التلفاز»; an empty slot adds « · لم تشاهد عليه بعد».

**Layout, top to bottom:**
1. Head.
2. `tp6-screens`: `display: flex; gap: 12px; align-items: flex-start`. Two columns `tp6-dev` (`display: flex; flex-direction: column; gap: 6px`):
   - Phone column: `flex: none`. Slot `tp6-screen[data-kind="phone"]` 40 × 72, radius 10. Caption under it.
   - TV column: `flex: 1; min-width: 0`. Slot `tp6-screen[data-kind="tv"]` full column width × 72, radius 10. Caption line under it: «التلفاز» then the badges, `display: flex; align-items: center; gap: 6px`.
   - Caption: `font: 500 12px/16px var(--ss-font); color: rgba(255,255,255,.75); white-space: nowrap`.
   - Badges: `tfg-badge`, full opacity in every state (they name what he owns).
   - **Filled slot:** `background: rgba(255,255,255,.12)`, no outline, icon centred in white: `Icon name="mobile" size={20}` / `Icon name="tv" size={24}`.
   - **Empty TV slot:** `box-shadow: inset 0 0 0 1px rgba(255,255,255,.24)`, the pill `tfg-try` (32px) centred, no icon. The whole slot is the tap target (72px high); the pill has `pointer-events: none`.
   - **Empty phone slot, offer** (المميزة, TV filled): same outline, `Icon name="plus" size={20}` in white. Target extended with `::after { inset: -8px }`.
   - **Empty phone slot, no offer** (nothing watched yet, or الأساسية): same outline, `Icon name="mobile" size={20}` at 50% opacity. Not interactive.
   - Body height: 72 + 6 + 16 = 94px in every state.
3. PlanFoot.

**Data:**
- `two = !i.basic && (i.used.devices ?? 0) > 0`
- `tvOn = (i.device === 'tv' && i.matches > 0) || two`
- `phoneOn = (i.device === 'phone' && i.matches > 0) || two`
- The prototype knows one device. The product should read watch history per platform.

**Per plan:** both plans draw both slots. Only the badges differ (`4K` `HDR` / `FHD`), and الأساسية has no second-device offer (one stream).

**Per member state:**

| State | Device dial | Phone slot | TV slot |
|---|---|---|---|
| none | any | outline, dim icon | outline + «شاهد على التلفاز» |
| watched / some | جوال فقط | filled | outline + «شاهد على التلفاز» |
| watched / some | تلفاز | outline + `plus` (المميزة) / dim icon (الأساسية) | filled |
| all (المميزة, `devices` used) | any | filled | filled |
| all (الأساسية) | any | as in watched / some: one stream, so the second screen is never an offer | |

Never a zero, never a figure. The heavy المميزة card is complete and at rest.

**Per status:** active, trial (also at charge), partner: shown, taps live. Cancelled, grace, hold, paused: hidden.

**Taps:**
- Card → الاشتراك.
- Empty TV slot → `onAct('tv')`.
- Empty phone slot with `plus` → `onAct('feature:devices')`.
- Filled slots and the dim phone slot: no inner action.

**Motion (real cause):** when a slot turns on (he watched there for the first time; in the prototype the Device or State dial), the fill fades in over 240ms with `--tfg-ease-out` and the icon replaces the pill. Nothing moves on first paint. Reduced motion: no transition.

**Evidence:** 4K logged by 10.0% of المميزة viewers; TV viewers about 36%; TV linked 31.2% / 33.5%; stream quality is 14.3% of cancel reasons; Duolingo seats and Revolut limits (C).
**Risks:** TV viewing does not separate renewers from cancelers. With nothing watched, the phone slot is a named outline with no offer; if it reads as a skeleton, fill it whenever the app is open on a phone. The wide TV slot is a tile, not a drawing of a TV; the icon and caption carry the meaning.

---

### Direction 2 · «2 · جرّبها»

**Mechanism:** one feature, one action (pattern 3). One feature of his plan, its drawing, and one pill. Untried features lead; a feature he already uses takes the place when nothing is left, or when the price is on screen. No number, ever.

**Reviewer's fixes, decided:**

| Fix | Decision |
|---|---|
| 1. Heavy member: used feature + check + «افتحها» | Accept, **modified:** chosen from the features he can go and do (`events, rewind, voice, multi, devices`), not from `topOf`, because «بدون إعلانات» + «افتحها» has no meaning. |
| 2. 4K / HDR on a phone: «على التلفاز» → `onAct('tv')` | Accept. Also move `4k` and `hdr` to the end of the order on a phone, or a phone-only member would never be shown «جهازان معًا». |
| 3. Redraw the 4K drawing flat | Accept (`illos-gold/4k.svg` only). |
| 4. Pill hit area | Accept. |
| 5. Drawing 100px wide | Accept. |
| 6. Charge-moment proof (from the old direction 4) | **Fold in, without figures.** When the price shows, the used feature leads. No amount line: this direction stays number-free. |
| Green drawings on الأساسية | Keep. The drawing is in the plan's own colour inside the plan's card. Needs the team's ruling (section 3). |

**Copy, verbatim:**
- Feature names from `V4_FEATURES`: «اختيار التعليق», «الرجوع في البث», «أحداث المباراة», «دقة 4K», «جهازان معًا», «مباراتان في شاشة», «ألوان HDR».
- Pills: «جرّبها» (untried), «على التلفاز» (4K or HDR while on a phone), «افتحها» (a feature he uses).
- A used feature carries `Icon name="check-circle-fill" size={16}` in white after its name. `aria-label` of the name: «<name> · جرّبتها».

**Layout, top to bottom:**
1. Head.
2. `tp6-try`: one row, `justify-content: space-between; align-items: center; gap: 16px`.
   - Start side, column `gap: 12px`, `align-items: flex-start`: name (`font: 700 15px/20px var(--ss-font)`, `display: inline-flex; align-items: center; gap: 6px` for the check), then the pill `tfg-try`.
   - End side: `<Art id basic className="tp2-art tp6-try__art" />`, `width: 100px` (62px high). No plate.
   - Pill target: `.tp6-try .tfg-try { position: relative } .tp6-try .tfg-try::after { content: ""; position: absolute; inset: -8px -12px }`.
3. PlanFoot.

**Data:**
```
order  = i.device === 'phone' ? [voice, rewind, events, devices, multi, 4k, hdr]
                              : [voice, rewind, events, 4k, devices, multi, hdr]
next   = first id in order that is in untriedOf(i)
ACTIVE = [events, rewind, voice, multi, ...(basic ? [] : [devices])]
used   = ACTIVE with i.used[id] >= 2, highest i.used[id] / TYPICAL[id];
         if none reach 2, the one with the highest i.used[id] > 0
priceShows = rules(i).moment === 'charge' && i.status === 'active'
shown  = priceShows && used ? used : next ?? used
```
- `ads` and `fhd` are never shown (nothing to go and do; `fhd` has no drawing).
- The order follows real adoption, easiest first (commentator 45–71%, live seek 23–30%, events 12–16%).

**Per plan:** المميزة: gold drawings, seven candidates. الأساسية: green drawings, `voice, rewind, events, multi`.

**Per member state** (not at charge):
- none, watched: «اختيار التعليق» + «جرّبها».
- some (events and rewind used): «اختيار التعليق» + «جرّبها».
- all, المميزة on a TV, and all on الأساسية: «أحداث المباراة» + check + «افتحها».
- all, المميزة on a phone: «دقة 4K» + «على التلفاز».

**At charge (active or trial, price in the foot):** if he has a used feature it leads («أحداث المباراة» + check + «افتحها»), directly above the price line. Otherwise the invitation stays. A trial member rarely has one, so he keeps the invitation.

**Per status:** active, trial, partner: shown (partner has no price, so the invitation rule applies). Cancelled, grace, hold, paused: hidden.

**Taps:**
- Card → الاشتراك.
- «جرّبها» and «افتحها» → `onAct('feature:<id>')`.
- «على التلفاز» → `onAct('tv')`.

**Motion (real cause):** when the shown feature changes because he tried it, the row swaps with `tfg-swap`, 200ms. Never on first paint. Reduced motion: no keyframe.

**Assets:** redraw `illos-gold/4k.svg` in the flat outlined style of the microphone: a TV outline with `4K` inside, one gold fill (#E2B719), white stroke, no extrusion and no shaded side. Same viewBox.

**Evidence:** "prompt, do not audit" (A, by inference); Spotify hero and check on a used tile, LinkedIn one card one button (C); payment timing for the charge rule (A/B).
**Risks:** feature use is not lower among our cancelers. It repeats one item of the untried carousel on الاشتراك.

---

### Direction 3 · «3 · مزاياك»

**Mechanism:** a shelf he swipes; each page is one benefit of his plan and speaks his own status (pattern 7, with pattern 6's "own unit"). A benefit he has used says how much, in its unit. One he has not says «جرّبها». What he used comes first. This is the only direction that gives the passive benefits (quality, no ads) their due.

**Why it is not a rejected idea, and not direction 2:**
- One page in view. No tiles (no plate, no display numeral), no table, no bar, no dots, no "x of y", no row of marks.
- A page never holds a figure and a nudge together: a used page has the amount and no pill; an untried page has the pill and no amount.
- Direction 2 holds one item chosen for him and never shows a number. This one is his whole plan in his hand, proof first.

**Copy, verbatim:**
- Names: «دقة 4K», «بدون إعلانات», «اختيار التعليق», «أحداث المباراة», «الرجوع في البث», «جهازان معًا», «مباراتان في شاشة», «ألوان HDR».
- Used page, second line: timed through `about()`: «أكثر من ساعة», «أكثر من ساعتين», «أكثر من 5 ساعات», «أكثر من 12 ساعة». Counts through `times()`: «مرتان», «6 مرات», «14 مرة».
- Untried page, pill: «جرّبها»; for 4K or HDR while on a phone: «على التلفاز».
- No heading, no total, no «منذ اشتراكك».

**Layout, top to bottom:**
1. Head.
2. `tp6-shelf`: `display: flex; gap: 12px; margin-inline: -16px; padding-inline: 16px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline: 16px; scrollbar-width: none; overscroll-behavior-x: contain`.
   - Page `tp6-page`: `flex: none; width: calc(100% - 56px); min-height: 60px; display: flex; align-items: center; gap: 12px; scroll-snap-align: start`. A single page takes `width: 100%`.
   - **The drawing is at the start side** of the page: `<Art className="tp2-art tp6-page__art" />`, `width: 80px` (50px high). So the next page shows as a cut drawing at the card's edge (about 60px of it). That is the only swipe cue.
   - Text column, `gap: 6px`, `align-items: flex-start`:
     - name, `font: 700 15px/20px var(--ss-font)`; a used page adds `check-circle-fill` 16px after it (`gap: 6px`);
     - used: one line in `tfg-body` (13px/18px, white 75%);
     - untried: `tfg-try` pill, `pointer-events: none` (the page is the target).
3. PlanFoot.

**Data:**
```
passive = i.basic ? { id: 'ads', v: i.minutes }
                  : qualityMin(i) >= 60 ? { id: '4k', v: qualityMin(i) } : { id: 'ads', v: i.minutes }
          (never quality and ads together: they are the same hours)
usedPages    = [passive if v >= 60, ...ACTIVE with i.used[id] >= 2]
               sorted by v / TYPICAL (TYPICAL key 'quality' for 4k), first three only
untriedPages = direction 2's order (phone: 4k and hdr last), ids in untriedOf(i);
               an id used below the floor (one use) counts as untried
pages = [...usedPages, ...untriedPages]
```
- Floor: 60 minutes, or 2 uses. Below it nothing personal is shown (pattern 1).
- Hours are rounded down by `about()`; under an hour never appears.
- `Art` for `ads` exists in both sets; `fhd` has none, which is why الأساسية uses «بدون إعلانات» as its passive page.

**Per plan:** المميزة can lead with «دقة 4K» (TV only); الأساسية never shows 4K, HDR or «جهازان معًا».

**Per member state** (المميزة on a TV; first page, then what follows):
- none: «اختيار التعليق» + «جرّبها»; then the other untried pages. No zero.
- watched (130 minutes, 4K under an hour): «بدون إعلانات» ✓ «أكثر من ساعتين»; then untried.
- some: «أحداث المباراة» ✓ «6 مرات»; «الرجوع في البث» ✓ «4 مرات»; «دقة 4K» ✓ «أكثر من 5 ساعات»; then «اختيار التعليق» + «جرّبها» and the rest.
- all: «أحداث المباراة» ✓ «14 مرة», then two more used pages. Nothing untried, nothing asked.

**Per status:** active, trial (also at charge: the order is already proof first, so the used page sits above the price), partner: shown. Cancelled, grace, hold, paused: hidden.

**Taps:**
- Card (head, or outside the shelf) → الاشتراك.
- A page → `onAct('feature:<id>')`; an untried 4K or HDR page while on a phone → `onAct('tv')`.
- Pages are `role="button"`, reachable by keyboard.

**Motion:** the shelf moves with his finger and snaps; nothing else moves. The order changes between visits, not on screen. Reduced motion: `scroll-behavior: auto`.

**Evidence:** Plum (the same row is proof when used and an invitation when not), Spotify's check on a used tile, YouTube's ledger in each benefit's own unit, LinkedIn's carousel of one card (all C). Gated by pattern 1 (A).
**Risks:** this is the direction nearest to the rejected figures. If the 13px amount reads as the rejected figure, drop the direction (without the amount it is direction 2 with a swipe). The swipe may not be found: the cut drawing must be visible in the first screenshot.

---

### Direction 4 · «4 · اسمع الآن»

**Mechanism:** something to play now, played in place (pattern 11, the gap bridge). The card holds one episode and a play button. It is the only direction that is used on the card itself, and the only one that needs no match.

**Why it is not a rejected idea:** no photo (no cover at all, so it cannot become the picture card); no round, no date, no reminder; no figure about him; the title is a name, not a sentence about him.

**Mock data (does not exist in `V4In`; add this constant to `v4.tsx`):**
```
// Mock: the app's newest episode. Not real data.
const EPISODE = { title: 'حلقة فنجان الجديدة', minutes: 48 }
```

**Copy, verbatim:**
- Title: «حلقة فنجان الجديدة».
- Line under it: «<bdi>48</bdi> دقيقة · بدون إعلانات».
- Play button `aria-label`: «تشغيل» / «إيقاف مؤقت».

**Layout, top to bottom:**
1. Head.
2. `tp6-listen`: one row, `justify-content: space-between; align-items: center; gap: 16px`.
   - Start side, column `gap: 4px`: title (`font: 700 15px/20px var(--ss-font)`, one line, ellipsis), then the line in `tfg-body`.
   - End side: `tp6-play`, a 44 × 44 circle, `background: #fff; color: #000`, `Icon name="play-fill" size={20}`; while playing `Icon name="pause-fill" size={20}`. The play icon does not mirror in RTL.
3. PlanFoot.

**Data:** `EPISODE` only. `playing` is local state (`useState(false)`). The body does not read `matches`, `used`, `device` or `tonight`.

**Per plan:** identical. **Per member state:** identical by design. It shows nothing about his use, so it cannot audit a light member and cannot show a zero. For the member who has watched nothing it is something to do today.

**Per status:** active, trial (also at charge), partner: shown. Cancelled, grace, hold, paused: hidden.

**Taps:**
- Card → الاشتراك.
- Play button (`inner()`): toggles `playing`. No `Act` is called; the prototype plays no sound. In the product it starts the app's player.

**Motion (real cause):** on his tap the icon cross-fades between play and pause, 160ms, and the button takes the house press (`scale(0.97)`). Nothing loops while playing. Reduced motion: the icon changes with no fade.

**Evidence:** sports bring sign-ups, not reliably retention (Antenna, B); "something to watch next" is what retains (Gomez-Uribe & Hunt, B); multi-content services keep members through gaps (Parks, C). About 15% of our renewers watched nothing in 90 days.
**Risks:** PATTERNS ranked this pattern low because an episode is not a plan benefit and is a home-screen job; the only tie to the plan is «بدون إعلانات», which is unconfirmed for podcasts (section 3). It is the same for every member. If it reads as an advert on a settings screen, drop it.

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
- No screen was found that puts a playable episode or a swipe shelf of benefits on a settings plan card (directions 3 and 4). Not found, not proven absent.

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
