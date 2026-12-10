# PATTERNS: the subscription card on الإعدادات (synthesis, 10 Dec 2026)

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

## 2. The four directions

Each uses a different mechanism and aims at a different target:

| # | Menu name | Mechanism | Target | Shows a usage number? |
|---|---|---|---|---|
| 1 | «1 · شاشاتك» | a picture of what he owns (slots) | the TV in 4K, the second device | never |
| 2 | «2 · جرّبها» | one feature, one action | untried features | never |
| 3 | «3 · ذكّرني» | he opts in to a prompt | the next round | never |
| 4 | «4 · الإيصال» | proof beside the price, only when the price shows | renewal and trial end | only above a floor, only at charge |

Honest limits of the set: only 1 and 4 show what the plan gave him; 2 and 3 only lead forward. None of the four is proven; they are the candidates for a test.

### Shared shell (all four)

Keep the current shell from `V4Card` exactly:

```
<div class="tfg-plan tp4-entry" data-plan data-look data-alert>
  <div class="tfg-plan__card tp4-entry__card" {...open}>      ← #1a1a1a, radius 16, padding 20px 16px
    <div class="tp4-entry__head">  PlanTitle  +  <Icon name="chevron-right" size={20} class="tp4-chev" />  </div>
    {body}                                                     ← the only part that differs
  </div>
  <PlanFoot i={i} onAct={onAct} />                             ← unchanged, tucks under when footOf(i) is non-null
</div>
```

- Head: `PlanTitle` («الباقة المميــزة» / «الباقة الأساسيــة», seal after the name) and `chevron-right` (mirrors in RTL). No kicker, no eyebrow, no heading.
- Tap anywhere on the card opens الاشتراك (`onOpen`). Inner controls call `e.stopPropagation()`.
- New CSS under a fresh prefix `tp6-`, scoped under `.tp2`. Replace the `tp5-*` blocks.
- Colour: white and white-alpha only. Plan colour stays in the seal (and in the drawing of direction 2). No red. No gradient, border wash or glow.
- Digits: `n(x)` (`<bdi>`, Western). No letter-spacing.
- **Hold:** body hidden in all four (house rule: nothing that could read as a reproach); the card is head plus foot.
- **Grace:** body hidden in all four; the foot's «تحديث طريقة الدفع» is the only job.
- **Trial** is `trial: true` with status active; it changes PlanFoot's line at `charge`, nothing else, unless noted.
- **Partner:** body as for active; foot line «تدير اشتراكك من stc tv.» with no button.
- When the body is absent the card is the head alone. That is the quiet card of pattern 1, and it is a valid state, not an empty one.

---

### Direction 1 · «1 · شاشاتك»

**Mechanism:** entitlement slots (pattern 4). The plan is drawn as the screens it covers. A screen he has watched on is filled; one he has not is an empty outline. No words.

**Why it is not a rejected idea:** two device shapes, not feature glyphs (not the row of feature marks); no count and no track (not the progress bar); no figure.

**Copy, verbatim:** none visible, except the quality marks inside the TV: `4K` and `HDR` (المميزة) or `FHD` (الأساسية).
Accessibility labels only (not drawn): «الجوال», «التلفاز · 4K HDR», «التلفاز · FHD», with «لم تشاهد عليه بعد» added for an empty slot.

**Layout, top to bottom:**
1. Head (shared).
2. `tp6-screens`: one row, `gap: 12px`, items aligned to the bottom edge, at the start side.
   - Phone slot `tp6-screen[data-kind="phone"]`: 40 × 72, radius 10. المميزة only.
   - TV slot `tp6-screen[data-kind="tv"]`: 128 × 72, radius 8. The quality marks sit centred inside it as `tfg-badge` (two badges with a 4px gap on المميزة: `4K` `HDR`; one on الأساسية: `FHD`).
   - Empty: no fill, `box-shadow: inset 0 0 0 1px rgba(255,255,255,.24)`, badges at 50% opacity.
   - Filled: `background: rgba(255,255,255,.12)` (`--thm-m-bg-secondary`), no outline, badges at 100%.
   - No device icons, no captions, no stand or notch details beyond the two rectangles.
3. PlanFoot (shared).

**Data:**
- `tvOn = i.device === 'tv' && i.matches > 0`
- `phoneOn = (i.device === 'phone' && i.matches > 0) || (i.used.devices ?? 0) > 0`; when `used.devices > 0` both slots are on.
- The prototype knows only the current device. The real card should read watch history per platform (`video_played` by `platform` exists in Amplitude).

**Per plan:**
- المميزة: phone slot + TV slot (the plan's «جهازان معًا» and 4K HDR in one picture).
- الأساسية: the TV slot alone with `FHD`. One stream, so one slot. No 4K shown, no upsell.

**Per member state** (المميزة, DialKit device in brackets):
- 0 matches: both outlines empty. No zero, no text.
- 1 match (`watched`): the slot of the device he watched on is filled; the other is empty.
- A few (`some`): same as above, since `devices` is still untried.
- Heavy (`all`): both filled. The card is complete and at rest; nothing more is asked.
- الأساسية: TV empty until he watches on a TV (`device: 'tv'`), then filled.

**Per status:** active, trial, cancelled (access continues, so the picture stays, inner taps off), partner: slots shown. Paused, grace, hold: hidden. PlanFoot sits under the card unchanged; the slots row is the last thing in the card, so the foot tucks directly below it.

**Tap:**
- Card → الاشتراك.
- المميزة, empty TV slot → `onAct('tv')` (existing toast «افتح ثمانية على التلفاز واختر «قصوى 4K»»).
- المميزة, empty second slot while the other is filled → `onAct('feature:devices')` (existing sheet).
- الأساسية and filled slots: no inner action; the tap passes to the card.

**Motion (real cause):** when `tvOn` or `phoneOn` turns true (he watched there for the first time; in the prototype, the Device or State dial changes), the slot's fill fades in over 240ms with `--tfg-ease-out` and the badges go to full opacity. Nothing moves on first paint. Reduced motion: the fill appears with no transition.

**Evidence behind it:** 4K logged by 10.0% of المميزة viewers; TV viewers 35.6%; TV linked 31.2% / 33.5%; stream quality is 14.3% of cancel reasons; device-limit popup 0.8%.
**Risks:** TV viewing does not separate renewers from cancelers. A wordless card may be unclear at first sight; test comprehension. Quality on the phone for المميزة is unknown, which is why the phone slot carries no badge.

---

### Direction 2 · «2 · جرّبها»

**Mechanism:** one feature, one action (pattern 3). The card holds exactly one untried feature of his plan, with its drawing and a button that opens it. After he tries it, the next one takes its place. When nothing is left, the body is gone.

**Why it is not a rejected idea:** no figure (not figure-plus-nudge); a plan-coloured drawing, not a photo; one item with an action, not a stat tile, a list or a bar. Nothing counts what is left.

**Copy, verbatim:**
- The feature's name from `V4_FEATURES`: «اختيار التعليق», «الرجوع في البث», «أحداث المباراة», «دقة 4K», «جهازان معًا», «مباراتان في شاشة», «ألوان HDR».
- Button: «جرّبها».
- Nothing else. No «ضمن باقتك» tag: the plan card around it already says so.

**Layout, top to bottom:**
1. Head (shared).
2. `tp6-try`: one row, `justify-content: space-between`, `align-items: center`, `gap: 16px`.
   - Start side, a column with `gap: 12px`: name (`font: 700 15px/20px var(--ss-font)`, the size of `tps-card__name`), then the Figma pill `tfg-try` (height 32, white 12%) with «جرّبها».
   - End side: `<Art id basic className="tp2-art tp6-try__art" />`, width 112px (16:10 → 70px high), no background plate.
3. PlanFoot (shared).

**Data:** the first id, in this order, that is in `V4_FEATURES(i.basic)` and in `untriedOf(i)`:
`voice → rewind → events → 4k → devices → multi → hdr`.
The order follows real adoption, easiest first (commentator 45–71%, live seek 23–30%, events 12–16%), then the TV features. `ads` and `fhd` are never featured: they are passive (nothing to go and do), and `fhd` has no drawing.

**Per plan:** المميزة uses the gold drawings (`illos-gold/`), all seven candidates. الأساسية uses the green drawings and only `voice, rewind, events, multi`.

**Per member state:**
- 0 matches: «اختيار التعليق» + «جرّبها». No zero, no "not yet".
- 1 match (`watched`, only quality minutes): «اختيار التعليق».
- A few (`some`, events and rewind used): «اختيار التعليق»; on المميزة from the phone, 4K follows once the three player features are tried.
- Heavy (`all`): no body. The card is the head (and foot when present).

**Per status:** active, trial, partner: shown. Cancelled, paused, grace, hold: hidden, because the state's own action replaces any nudge (house rule). PlanFoot unchanged.

**Tap:**
- Card → الاشتراك.
- «جرّبها» → `onAct('feature:<id>')` (the existing sheet). For `4k` on `device: 'phone'` → `onAct('tv')`.

**Motion (real cause):** when the featured id changes because he tried it (`used[id]` goes above 0), the row swaps with the existing `tfg-swap` keyframe, 200ms. When the last one is tried the row is removed. Reduced motion: instant swap, no keyframe.

**Evidence behind it:** A-grade "prompt the next use"; Spotify and LinkedIn practice (C). It shows no usage, so it is safe for the light user.
**Risks:** feature use is not lower among our cancelers. It repeats one item of the untried carousel on الاشتراك. If the drawing grows, it becomes the rejected picture card; keep it at 112px.

---

### Direction 3 · «3 · ذكّرني»

**Mechanism:** opt-in prompt (pattern 2). The card asks one thing and then leaves him alone: a switch to be reminded before the round. The nudge itself happens later, away from the screen where people cancel.

**Why it is not a rejected idea:** the rejected next-round card displayed the round (day, count). This shows no round facts at all; it is a control he sets, and it is the same for every member.

**Copy, verbatim:**
- Label: «ذكّرني قبل الجولة».
- When `tonight` is true: «ذكّرني قبل مباراة الليلة».
- Toast on switching on (existing): «سنذكّرك قبل الجولة».

**Layout, top to bottom:**
1. Head (shared).
2. `tp6-remind`: one row, `justify-content: space-between`, `align-items: center`. Start: the label in `tfg-body` with the text inside `<b>` (500, #fff). End: the TDS mobile `Toggle` from `kit/tds/mobile/Controls` (64 × 28).
3. PlanFoot (shared).

**Data:** `tonight` picks the label. The on/off state is local (`useState(false)`); the real product would store the preference.

**Per plan:** identical. **Per member state (0 / 1 / a few / heavy):** identical by design; it shows nothing about use, so it cannot embarrass a light user, and never shows a zero.

**Per status:** active, trial, partner: shown. Cancelled: hidden (access ends 11 Dec, before the round). Paused, grace, hold: hidden. PlanFoot unchanged.

**Tap:**
- Card → الاشتراك.
- Toggle (stops propagation): on → `onAct('remind')`; off → no toast.

**Motion (real cause):** the Toggle's own knob spring on his tap. Nothing else. Reduced motion: the knob changes side without the spring (check that the TDS Toggle already does this; if not, add the rule).

**Evidence behind it:** the only A-grade positive result in the research (reminders: +7.4% retention; fatigue after the second, so one reminder per round at most).
**Risks:** it covers "the next round" only and shows nothing the plan gave. Whether a reminder can be scheduled against real round dates is unconfirmed. The TDS Toggle's on colour is the brand green, which conflicts with "green means pay or premium only"; needs a ruling (see section 3). Closest of the four to a rejected idea.

---

### Direction 4 · «4 · الإيصال»

**Mechanism:** proof beside the price (pattern 5). All cycle long the card is the quiet plan card. Only when PlanFoot states a charge (renewal, offer end, trial end) do two or three plain lines appear right above that price line, each a benefit in its own unit. Like a receipt: the items, then the amount.

**Why it is not a rejected idea:** not always on (the tiles and figures were permanent); text lines in body size, no tiles and no display numerals; nothing is asked of him. The difference is timing: it answers "is it worth it" only at the moment the question is real, and only if the answer is good.

**Copy, verbatim (each line = name at the start, amount at the end):**
- Names: «بدون إعلانات», «دقة 4K» / «جودة FHD», «أحداث المباراة», «الرجوع في البث», «اختيار التعليق», «مباراتان في شاشة», «جهازان معًا».
- Amounts: timed features through `about()`: «أكثر من ساعتين», «أكثر من 6 ساعات», «أكثر من 17 ساعة» (hours rounded down). Counts through `times()`: «مرتان», «6 مرات», «14 مرة».
- No heading, no total, no «منذ اشتراكك».

**Layout, top to bottom:**
1. Head (shared).
2. `tp6-receipt` (only when the rule below passes): a column, `gap: 8px`. Each line is a row with `justify-content: space-between`: the name in `tfg-body` (white 75%), the amount in `tfg-body` inside `<b>` (500, #fff). No rules, no dots, no icons.
3. PlanFoot (shared), whose line carries the price, for example «يتجدد في 17 ديسمبر بـ700 ﷼».

**Data and rule:**
- Shown only when `footOf(i)` is non-null **and** the status is active (so `moment === 'charge'`: renewal, offer end or trial end) or cancelled.
- Lines: candidates `quality` (`qualityMin`), `ads` (`i.minutes`), `events`, `rewind`, `voice`, `multi`, plus `devices` on المميزة. Keep those at or above the floor (timed ≥ 60 minutes, counts ≥ 2), sort by `value / TYPICAL[id]` (the `topOf` ordering, as a list), take the first three.
- **Fewer than two qualifying lines → show nothing.** One thin line before a charge is the audit that pattern 1 forbids.
- 4K counts only on a TV (`qualityMin`).

**Per plan:** quality line reads «دقة 4K» on المميزة (TV only) and «جودة FHD» on الأساسية; «جهازان معًا» only on المميزة.

**Per member state (at charge):**
- 0 matches: no lines. Head and foot only. Never a zero.
- 1 match (`watched`: 130 ad-free minutes, quality under an hour): one qualifying line, so nothing is shown.
- A few (`some`, المميزة on TV): «أحداث المباراة — 6 مرات», «بدون إعلانات — أكثر من 6 ساعات», «الرجوع في البث — 4 مرات».
- Heavy (`all`): the top three by the same rule.
- At `start` and `middle`, every member state: head only.

**Per status:**
- Active at charge, and trial at charge: lines + the price line in the foot.
- Cancelled: lines + «أُلغي اشتراكك. وصولك مستمر حتى 11 ديسمبر.» + «إعادة تفعيل الاشتراك». The lines are stated plainly; no "you will lose" wording.
- Paused, grace, hold, partner: no lines (no price or decision in front of him, or a payment problem).

**Tap:** card → الاشتراك. No inner actions.

**Motion:** none. The lines appear because the billing moment changed between visits, not while he is watching the screen, so there is no on-screen cause to animate. Reduced motion: nothing to change.

**Evidence behind it:** payment depreciation (A/B); month-one cancellations (B); price is 42.1% of our cancel reasons; the cancel-benefits screen kept 16.9%; trials cancel at a median of 34 minutes, so on a trial the lines will usually have nothing to show, which is the correct behaviour.
**Risks:** it is the direction nearest to the rejected figures; if it reads as tiles again, drop it. It also strengthens the path to renewal settings at the very moment 42.7% go on to manage-subscription; it must be A/B tested against the head-only card before any claim.

## 3. What could not be checked

**Figma**
- The file (4BdW2L0YzLLHmwV01UpGn2, section 15004:12862, nodes 15049:13036 / 13056 / 13076 / 13096 / 14931:9213) could not be opened: the connected Figma account is a personal one with no access to Thmanyah's workspace. No node, token, state, copy or screenshot was read.
- Every `tfg-*` value here comes from `examples/thm-trial-figma/figma.css`, whose comments cite a different node (13745:12786). Whether the settings card in Figma has a description line under the title, a chevron, or tiles is unknown.
- Gold is inconsistent across sources: the brief says #ffba00, `.tfg-seal` uses `var(--thm-gold, #e5c07b)`, and `--c` in `plan-stats-v2.css` is 226,183,25 (#E2B719). Needs the Figma value.
- The TDS mobile Toggle is green when on. The brief reserves green for pay and premium. Direction 3 needs a ruling.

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

**Prototype and product**
- Nothing in this document was built or seen on screen. Sizes for the new `tp6-*` parts (slot sizes, 112px drawing) are proposals, not measured values.
- The card's data has only the current `device`; direction 1 needs watch history per platform.
- Quality on a phone for المميزة is unknown.
- Whether round dates reach the app (direction 3's reminder) is unconfirmed, as REHEARSAL.md already notes.
- The Thmanyah fonts are absent in this checkout, so any preview here falls back to system fonts.
- Whether the user will read direction 3 as the rejected next-round card, or direction 4 as the rejected figures, can only be answered by showing them.
