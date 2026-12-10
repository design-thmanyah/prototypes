# PATTERNS: the subscription card on الإعدادات (synthesis, 10 Dec 2026; section 2 revised after review 3)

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

## 2. The four directions (final, after review 3)

Build detail for this round is in `spec-4.md` (scratchpad); the text below is the same.

| # | Menu name | `CardLook` | Mechanism | The object in the card | Shows a usage number? |
|---|---|---|---|---|---|
| 1 | «1 · على التلفاز» | `tv` | a task finished on the card: he types his TV's sign-in code | a code field, beside the TV drawing | never |
| 2 | «2 · جرّبها» | `try` | one feature, one action (pattern 3) | one feature drawing and a verb pill | never |
| 3 | «3 · مزاياك» | `shelf` | a shelf he swipes (patterns 7 + 6) | one benefit a page: one page of proof, then invitations | one 13px line, only from 5 hours or 3 uses |
| 4 | «4 · شاركها» | `share` | an invitation: he sends his plan's second screen to someone at home | a verb pill that opens the phone's share sheet | never |

**Review 3 verdicts and what was done:**
- **2 «جرّبها» passed again.** Two polish items: each drawing trimmed to its ink so it shares the chevron's edge, and the microphone and events drawings flattened like `4k.svg`.
- **3 «مزاياك» failed narrowly.** The half-drawing peek still read as a clipping bug (a cut «5», «K», «DR») and 40% opacity turned gold to olive. Fixed: the next drawing shows whole, dimmer, trimmed to the title's edge; a single page puts its drawing on the end side. The proof page stays: it is the only place a card shows what the plan gave him.
- **1 «شاشاتك» was dropped.** For the 64% who do not watch on a TV it was an outline TV that read as a disabled object; the filled state had no job; «جهازان معًا» beside «أضف جهازًا» contradicted its own picture; and its pill only raised a toast. The reviewer called it direction 2 with a fixed subject. Its insight (the TV is where the plan's quality shows) moves to the new direction 1, which gives the TV journey a real ending.
- **4 «جودتك» was dropped, cannot be saved.** A two-segment switch at the top of a settings list is a settings control; it showed nothing the plan gave him; the brightest thing on the screen was the non-plan answer; an account-level default quality is unconfirmed; forcing 4K on a weak line produces the buffering that is already 14.3% of cancel reasons.

**Dropped in earlier rounds (still dropped):** «ذكّرني» and «الإيصال» (round 1), «اسمع الآن» (round 2).

**What the lead proposed for the two empty places, and what was decided:**

- **(a) «على التلفاز» as a code shown on the card. Kept, turned around.** The proposal showed a device code on the phone («4K7-2QX») with copy and refresh. Three problems: (1) it reverses the real flow. In this repo the TV shows the code (`references/screens.md`: "Sign in on TV: `TvQr` with a code"), as Netflix and YouTube do; the phone is where the code is typed. (2) A sign-in code that is always visible on the settings screen must expire, which brings a refresh control and a countdown (a countdown is not allowed, and the motion would have no cause of his). (3) A large Latin code under the plan's name has the silhouette of the rejected big figure. **Decision:** the card holds the other half of the TV's sign-in screen, a field where he types the TV's code. The object is new (a field, not a drawing with a pill), nothing is displayed that could leak, and nothing moves until he types.
- **(b) «شاركها». Specified, with low confidence.** Honest reading of the evidence:
  - The 0.8% device-limit popup does not show an unused benefit. It counts attempts beyond the limit, and it is 0.8% on both plans (781 of 98,554 on المميزة, 525 of 67,073 on الأساسية). There is **no event** for two devices in use (amplitude.md), so how many members use the second screen is unknown.
  - web.md has **nothing** on household or shared accounts and retention. It lists the Netflix device-count correlation as not verified and calls the multi-device link vendor-level (C). The one practice found is Duolingo's seats (Mobbin, C). The evidence is weak to absent.
  - The app signs in by phone number and a one-time code. A second person cannot join without his code, so an invitation needs a new capability (a one-time sign-in link he approves). That is unconfirmed, and it failed «جودتك» on the same ground.
  - الأساسية has one screen, and it is the larger share of new paid starts (57,646 of 77,646). On الأساسية this direction has nothing true to offer and falls back to direction 2.
  - Its face is a name, a verb pill and the `devices` drawing: direction 2 with a fixed subject, which the reviewer has failed twice. The two drawings that would make it distinct (two seats, two screens) are the rejected season ticket and device slots.
  - Nothing better was found for this place. Every other candidate either collapses into direction 2 (a tour, "new in your plan", most-used first, 4K first) or is on the rejected list (reminder, round card, quality, figures). **Build it last, and only after the product question in section 3 is answered yes. If the answer is no, show three directions.**

**A limit worth knowing.** A member who has watched nothing can honestly be shown only what he owns, an invitation (2, and 3's first page), or a task he can do now (1). For that member 2 and 3 open on the same page; they part from his first feature above the floor.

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

- Head and PlanFoot are unchanged (reviews 2 and 3 found them sound). No kicker, no heading.
- Tap on the card opens الاشتراك (`onOpen`). Inner controls stop propagation (`inner()`).
- CSS prefix `tp6-`, scoped under `.tp2`.
- `CardLook = 'tv' | 'try' | 'shelf' | 'share'`. In `index.tsx`: `{ v4: 'tv', v4b: 'try', v4c: 'shelf', v4d: 'share' }`, default `'tv'`.
- Colour: white and white-alpha, plus the plan colour (gold `#E2B719`, green `#00BC6D`) in the seal and in drawings. No red, no gradient, no glow, no shadow. Digits through `n()` or `<bdi>`. No letter-spacing.
- **One visual language, direction 2's:** name line `.tp6-name` (`700 15px/20px`, white) at the start side, one control under it (12px below), one flat plan-coloured drawing 100px wide at the end side, trimmed so its ink sits on the chevron's edge. Pill: `tfg-try` (32px high, frosted white 12%) with `::after { inset: -8px -12px }`, target 48px.
- **Body by status, the same in all four:**
  - active, trial (also at a charge), partner: body shown. **An active member always gets a body**, in every state, plan and device.
  - cancelled, hold, grace, paused: body hidden (`quiet(i)`); head plus PlanFoot, whose button is the only job.
- No team or match name anywhere. No round fact. No zero. No figure below the floor.

**Drawing edges (used by all four).** Each drawing sits in a 120-unit-wide viewBox with empty margin on both sides. Do not change the viewBoxes (the same files are drawn on الاشتراك and in `thm-feature-list`, and would grow there). Trim in CSS from the measured ink box. Add to `v4.tsx`:

```
/** Empty margin of each drawing inside its 120-wide viewBox, [left, right] in viewBox units, measured from the ink (stroke included), after the round-4 flattening */
const ART_GAP: Record<string, [number, number]> = {
  voice: [20.3, 22.4], '4k': [21.3, 22.3], fhd: [21.3, 22.3], events: [23.6, 23.9], rewind: [29.4, 29.4],
  multi: [10.6, 12.2], devices: [12.5, 12.5], hdr: [19.4, 25.9], ads: [26.1, 16.0],
}
const gapVars = (id: string) => ({ '--gl': ART_GAP[id][0], '--gr': ART_GAP[id][1] }) as CSSProperties
```

The gold and green files share these numbers (measured in both sets). The screen is right to left and the drawings do not mirror, so "left" is the end side.

---

### Direction 1 · «1 · على التلفاز» (`tv`): new, replaces «شاشاتك»

**Mechanism:** a task he finishes on the card. The card names what his plan does on a TV and holds the phone's half of the TV's sign-in screen: a field for the code the TV shows. Six digits and his TV is signed in; no toast telling him where to go.

**Why this one:**
- The unspent value is on the TV: about 36% of subscriber viewers watch on a TV app (e-pwkq4ujq), 31.2% / 33.5% have linked a TV (e-zj93wg96), and only 10.0% of المميزة viewers have a playback logged as 4K (a floor, e-crje9zga). Stream quality is 14.3% of cancel reasons (e-nc36vxgj), and the TV is where quality shows.
- It prompts the next use and shows no figure (facts 2 and 3; pattern 1, A).
- Directions 2 and 3 already send the phone-only المميزة member to the TV («شاهدها على التلفاز»), and the tap ends in a toast. Here the same journey ends in his TV being signed in.
- Practice: Netflix and YouTube pair a TV by a short code typed on the phone (general knowledge of those products; **not** in mobbin.md, not verified in this pass). In this repo the TV sign-in screen is `TvQr` with a code (`references/screens.md`).

**Why it is not a rejected idea, and not 2 or 3:**
- Not direction 2 or 3: they launch a sheet about a feature. Here the tap is not needed at all; he types, and the job is done on the card. The subject never changes.
- Not «شاشاتك»: no outline state, no second TV drawing, no «جهازان معًا» beside «أضف جهازًا», no toast as an ending. The TV is `4k.svg`, always in the plan colour.
- Not «جودتك» or the settings row: there is no setting and nothing to switch. It is an action with an end.
- No figure, no sentence about him, no slots, no marks, no bar, no photo, no ticket.

**Copy, verbatim:**

| Text | المميزة | الأساسية |
|---|---|---|
| Name line | «دقة <bdi>4K</bdi> على تلفازك» | «جودة <bdi>FHD</bdi> على تلفازك» |
| Field placeholder, first TV | «اكتب رمز التلفاز» | the same |
| Field placeholder, once a TV is in use | «اربط تلفازًا آخر» | the same |
| Pill (المميزة on a TV, under 5 hours of 4K) | «شاهد بدقة <bdi>4K</bdi>» | none |
| Field `aria-label` | «رمز الدخول الظاهر على تلفازك» | the same |
| Toast, first focus of an empty field | «افتح ثمانية على تلفازك، يظهر الرمز في شاشة الدخول» | the same |
| Toast, sixth digit | «ارتبط تلفازك، افتح أي مباراة عليه» | the same |

The name line takes `Icon name="check-circle-fill" size={16}` after it when he has watched in that quality there (rule below). The check means "you use it", as in direction 2.

**Data:**
```
tvOn  = i.device === 'tv' && i.matches > 0
seen  = tvOn && (i.basic || (i.used['4k'] ?? 0) >= 300)      // the check on the name
ask4k = tvOn && !seen                                         // المميزة, on a TV, under 5 hours of 4K
other = seen || linked                                        // the field offers another TV
```
`linked` is a new boolean prop on `V4Card` (he typed a code in this session).

| Case | Name line | Control | Tap / entry |
|---|---|---|---|
| `!tvOn` (either plan, phone only, or a TV with no match yet) | name, no check | field «اكتب رمز التلفاز» (after `linked`: «اربط تلفازًا آخر») | six digits → `onAct('tv:link')` |
| `ask4k` | name, no check | pill «شاهد بدقة 4K» | `onAct('feature:4k')` (the 4K sheet: «من شريط المشغّل اختر الجودة قصوى 4K») |
| `seen` | name + check | field «اربط تلفازًا آخر» | six digits → `onAct('tv:link')` |

**Layout, top to bottom:**
1. Head.
2. `tp6-tv`: the skeleton of `tp6-try` (`display: flex; align-items: center; justify-content: space-between; gap: 16px`), with `style={gapVars(artId)}`, `artId = i.basic ? 'fhd' : '4k'`.
   - Start side, `tp6-tv__text`: `display: flex; flex-direction: column; align-items: flex-start; gap: 12px; min-width: 0; flex: 1`. Name line, then the control.
   - End side: `<Art id={artId} basic={i.basic} className="tp2-art tp6-try__art" />` (100px, trimmed as in direction 2).
3. PlanFoot.

**The field (`CodeField` in `v4.tsx`):**
```
<label class="tp6-code" data-swap={…} onClick={stop}>
  <input class="tp6-code__input" dir="ltr" inputMode="numeric" autoComplete="off" maxLength={6}
         value={digits} placeholder={placeholder} aria-label="رمز الدخول الظاهر على تلفازك"
         onKeyDown={stop} onFocus={hintOnce} onChange={…} />
</label>
```
- `.tp6-code`: `position: relative; display: flex; align-items: center; width: 100%; max-width: 200px; height: 40px; padding: 0 14px; box-sizing: border-box; border-radius: 999px; background: rgba(255,255,255,.12); cursor: text`. `::after { content: ""; position: absolute; inset: -4px 0 }` (target 48px). `:focus-within { outline: 2px solid #fff; outline-offset: 2px }`.
- `.tp6-code__input`: `width: 100%; min-width: 0; border: 0; outline: 0; background: none; padding: 0; text-align: right; color: #fff; caret-color: #fff; font: 700 15px/20px var(--ss-font); font-variant-numeric: tabular-nums`. `::placeholder { font: 500 13px/18px var(--ss-font); color: rgba(255,255,255,.75); opacity: 1 }`. No letter-spacing.
- A full pill in the pill's own frost, so it sits with `tfg-try`. It is 40px high (the pill is 32px) because digits are typed in it.
- `onChange`: keep digits only, at most six (`replace(/\D/g, '').slice(0, 6)`). On the sixth: `onAct('tv:link')`, clear the field, blur it. The prototype accepts any six digits; there is no error state to draw.
- `hintOnce`: on the first focus of an empty field in this mount, `onAct('tv:hint')`. Not again.
- `stop`: `e.stopPropagation()` on click and on every key, so typing, Enter and Space never open الاشتراك.
- Western digits only; the typed code is left to right inside the right-aligned field.

**New asset: `thm-feature-list/illos/fhd.svg`** (the TV of `4k.svg`, green, the word drawn in the same white strokes; a ready copy is at `/tmp/claude-0/s/036247478314/scratchpad/s4/fhd.svg`):
```
<svg viewBox="0 22.5 120 75" fill="none" xmlns="http://www.w3.org/2000/svg">
<g transform="translate(60 60) rotate(-6) translate(-60 -60)" stroke-linejoin="round" stroke-linecap="round">
  <rect x="56.5" y="77" width="7" height="7" fill="#00BC6D" stroke="black" stroke-width="0.6"/>
  <rect x="45" y="83" width="30" height="6" rx="3" fill="#00BC6D" stroke="black" stroke-width="0.6"/>
  <rect x="24" y="32" width="72" height="46" rx="8" fill="#00BC6D" stroke="black" stroke-width="0.6"/>
  <path d="M34 67 V43 H44 M34 54.5 H42" stroke="white" stroke-width="4"/>
  <path d="M51 43 V67 M63 43 V67 M51 55 H63" stroke="white" stroke-width="4"/>
  <path d="M70 43 V67 H76 Q86 67 86 55 Q86 43 76 43 H70" stroke="white" stroke-width="4"/>
</g>
</svg>
```
`illos-gold/4k.svg` is used unchanged. No typeset text in any SVG. Check «FHD» at 1x beside «4K»; if the three letters clot, drop the stroke to 3.6.

**Per member state (State dial × Device dial), active, not at a charge:**

| State | جوال فقط (both plans) | تلفاز, المميزة | تلفاز, الأساسية |
|---|---|---|---|
| none | name + field «اكتب رمز التلفاز» | the same (no match on it yet) | the same |
| watched (45 minutes of 4K) | name + field | name + pill «شاهد بدقة 4K» | name ✓ + field «اربط تلفازًا آخر» |
| some (300 minutes of 4K) | name + field | name ✓ + field «اربط تلفازًا آخر» | name ✓ + field «اربط تلفازًا آخر» |
| all | name + field | name ✓ + field «اربط تلفازًا آخر» | name ✓ + field «اربط تلفازًا آخر» |

After he types a code (`linked`), in any row: the field empties and its placeholder becomes «اربط تلفازًا آخر». The name gets no check until he has watched there.

**Per plan:** the same card; gold TV with «4K», green TV with «FHD». الأساسية never gets the 4K pill.
**Per device:** as the table. On a phone it is always the field.
**Per status:** active, trial (also at a charge), partner: shown, the same body. Cancelled, grace, hold, paused: hidden.

**Taps and `index.tsx`:**
- Card → الاشتراك.
- `Act` gains `'tv:hint' | 'tv:link'`; remove `` `quality:${…}` ``.
- `const [linkedPick, setLinkedPick] = useState<string | null>(null)`, `const linkKey = `${s.id}/${plan}/${x4.device}``, `const linked = linkedPick === linkKey`. Pass `linked` to `V4Card`. A change of the State, Plan or Device dial therefore clears it.
- In `act()`, before the fall-through that reactivates:
  - `if (a === 'tv:hint') return say('افتح ثمانية على تلفازك، يظهر الرمز في شاشة الدخول')`
  - `if (a === 'tv:link') { setLinkedPick(linkKey); return say('ارتبط تلفازك، افتح أي مباراة عليه') }`
- The existing `'tv'` act and its toast stay as they are for directions 2 and 3.

**Motion (real cause):** on his sixth digit the control is re-keyed (`key={other ? 'other' : 'first'}`) and comes in with `tfg-swap` 200ms `--tfg-ease-out`, only when `linked` turned true in this mount (the same ref guard as `Try`'s swap). Nothing on first paint, nothing on a dial change. Reduced motion: `animation: none`.

**Delete:** `Screens`, `ScreensArt`, `QualityPick`, the `Quality` type and `quality` prop, the `SegmentedControl` import if nothing else uses it, `.tp6-own*`, `.tp6-quality`, `.tp6-seg*` and their reduced-motion lines; in `index.tsx` `q4Key`, `q4Pick`, `q4`, `setQ4` and the two `quality:` branches.

**Known limits (say them when presenting):**
- **Moment.** He must be in front of a TV that is showing the code. Most members who see this card are on their way to manage-subscription (42.7%, median 8 seconds). For them the field is an offer, not a job for now.
- **It sits four rows above «الأجهزة المرتبطة»**, where linking presumably lives today. The reviewer raised the same about «أضف جهازًا».
- **Product.** Whether the phone app accepts a typed TV code today, or only scans the TV's QR, is unconfirmed (section 3). If it only scans, the field becomes a pill «امسح رمز التلفاز», the card becomes direction 2 with a fixed subject, and this direction should be dropped.
- **TV use does not separate cancelers from renewers** (watched on TV 38.3% vs 37.9%; linked a TV 47.8% vs 43.8%, e-sikzry5m). The lever is a hypothesis.
- At a charge a phone-only member sees a field above the price, not something he used. Directions 2 and 3 do better there.
- The 4K pill appears for a narrow group (المميزة, on a TV, under 5 hours of 4K). It is the reviewer's "4K first" variant, placed where it is true.

---

### Direction 2 · «2 · جرّبها» (`try`): passed twice, two polish items

Everything stays as built (`Try`, `tryPick`, `orderOf`, `USED_VERB`, `tfg-swap`). Only these change:

**1. Each drawing trimmed to its ink, on the chevron's edge.** Measured on the built card (370 wide): the chevron's glyph starts 21.6px from the card's edge (16px padding + 5.6px inside the 20px icon). The drawings' ink starts at 26.9px (microphone), 27.8px (4K) and 28.3px (events), because one `-6px` cannot fit eight different margins.
- `Try`: put `style={gapVars(f.id)}` on the `.tp6-try` row.
- CSS, replacing the `-6px`: `.tp2 .tp6-try__art { flex: none; width: 100px; margin-inline-end: calc(5.6px - var(--gl) * 100px / 120); }`
- Accept when the ink's end-side edge is within 1px of the chevron glyph's edge for the microphone, the 4K TV and the events card, at 1x.

**2. Flatten the microphone and the events card, gold and green,** to the style of `4k.svg` and `ads.svg`: one plan-colour face, black 0.6 hairline, white detail, no pale under-layer, no offset copies. Four files; ready copies are in `/tmp/claude-0/s/036247478314/scratchpad/s4/` (`voice-gold.svg`, `voice-green.svg`, `events-gold.svg`, `events-green.svg`), to be saved as `illos-gold/voice.svg`, `thm-feature-list/illos/voice.svg`, `illos-gold/events.svg`, `thm-feature-list/illos/events.svg`. The edits, exactly (pale = `#F3E09A` in gold, `#AFE4B6` in green; plan = `#E2B719` / `#00BC6D`):
- **Both drawings:** delete the group of six offset copies (`<g fill="pale" stroke="pale" …>` holding six `<use href="#s0" transform="translate(…)"/>`) and the under-layer `<use href="#s0" transform="translate(-2 3.6)" fill="pale" stroke="black" …/>`. Keep `<use href="#s0" fill="plan" stroke="black" stroke-width="0.6"/>`.
- **Microphone:** nothing else. The three white lines on the head and the four white waves stay.
- **Events card,** inside the face:
  - delete the two plan-colour row plates (`<rect x="33" y="35" …/>` and `<rect x="33" y="69" …/>`, `fill="plan" stroke="none"`); they are invisible on the face;
  - the two pale thumbnails (`<rect x="70" y="37" …/>` and `<rect x="70" y="71" …/>`): `fill="white"`, no stroke;
  - the two pale short lines (`M37 44.8 L52 44.8` and `M37 78.8 L52 78.8`): `stroke="white"`;
  - the middle row stays as it is (white plate, black lines, plan-colour thumbnail with the white play mark).
- No pale colour may remain in the four files (`grep -c "F3E09A\|AFE4B6"` gives 0).
- Not in this round: `rewind`, `multi`, `devices` and `hdr` still carry the pale side layer. They show in direction 3's later pages and in direction 4. Say so when presenting; flatten them next if the set is approved.

**Per member state** (unchanged): none, watched, some → «اختيار التعليق» + «جرّبها». all on a TV and all on الأساسية → «أحداث المباراة» ✓ + «شاهد الأحداث». all, المميزة, phone → «دقة 4K» + «شاهدها على التلفاز». **At a charge (active):** a used feature leads with its verb pill, above the price. **Per status:** as the shell.
**Known limits (unchanged):** none, watched and some look the same; «اختيار التعليق» sits above «تفضيلات الصوت · المعلّقين»; green drawings on الأساسية await the team's ruling.

---

### Direction 3 · «3 · مزاياك» (`shelf`): the reviewer's five fixes

Data, copy, floors, taps and the one proof page stay as built (`pagesOf`, `proofOf`, `Shelf`). Only these change:

**1. The next drawing shows whole, never cut.**
- `.tp2 .tp6-page { width: calc(100% - 76px); }` (was `- 30px`).
- `.tp2 .tp6-page__art { flex: none; width: 64px; }` (was 80px).
- With the 12px gap the next page begins 64px before the card's content edge, so its 64px drawing fits whole. On the 370 card the page is 262px and the text column keeps 198px or more; on a 343 card, 171px or more («شاهدها على التلفاز» is about 115px).

**2. Trim, so the first drawing sits on the title's edge.** The reviewer's `margin-inline-start: 0` left the ink about 12px inside the title's edge; the trim replaces it.
- `Shelf`: put `style={gapVars(pg.id)}` on each `.tp6-page`.
- `.tp2 .tp6-page__art { margin-inline-start: calc(var(--gr) * -64px / 120); margin-inline-end: calc(var(--gl) * -64px / 120); }`
- The ink now starts on the title's edge and the text starts 12px after the ink. The peeking drawing ends 12px or more inside the content edge, under the chevron (widest ink: «مباراتان في شاشة», 51.8px).
- Accept when the first drawing's start-side ink edge is within 1px of the plan title's edge, and no screenshot shows a cut glyph.

**3. Dim it without mud.** `.tp2 .tp6-page:not([data-in]) .tp6-page__art { opacity: .24; }` (was `.4`). Shoot it at 1x on both plans. Gold at 24% on `#1a1a1a` is `#4A401A`, green is `#14412E`. If either still reads as a second, olive or forest object rather than a ghost of the same drawing, use `filter: grayscale(1); opacity: .32` in its place (a white-alpha ghost that takes its colour as it snaps in) and add `filter` to the transition. Decide from the screenshot; do not ship both.

**4. A single page puts its drawing on the end side, as direction 2 does.**
- `.tp2 .tp6-shelf[data-single] .tp6-page { width: 100%; flex-direction: row-reverse; justify-content: space-between; }`
- `.tp2 .tp6-shelf[data-single] .tp6-page__art { width: 100px; margin-inline-start: 0; margin-inline-end: calc(5.6px - var(--gl) * 100px / 120); }`
- So `premium-tv-all-active` and `basic-*-all-active` have direction 2's geometry: text at the start, drawing under the chevron, no empty half.

**5. Shoot the `ads` page and judge the megaphone at real size.** State «2 · شاهد ولم يجرّب ميزة», then the `adFree` slider (member group) at 420, on both plans. First page: «بدون إعلانات» ✓ «شاهدت أكثر من <bdi>7</bdi> ساعات». Save as `v4c-shelf/<plan>-tv-ads-active.png`.

**Copy (unchanged):** proof lines «شاهدت أكثر من `<h>` ساعات» (ads), «شاهدت بها أكثر من `<h>` ساعة» (4K), «فتحتها `<k>` مرات» (events, multi), «رجعت `<k>` مرات», «غيّرته `<k>` مرات», «شاهدت على جهازين». Hours rounded down, never under 5; counts never under 3. Untried page: «جرّبها»; 4K or HDR on a phone: «شاهدها على التلفاز».
**Per member state (unchanged):** none and watched → «اختيار التعليق» + «جرّبها», then the rest. some → «أحداث المباراة» ✓ «فتحتها 6 مرات», then the untried. all → one page «أحداث المباراة» ✓ «فتحتها 14 مرة» (المميزة on a phone: then «دقة 4K» and «ألوان HDR» with «شاهدها على التلفاز»). **Per status:** as the shell.
**Motion (unchanged cause):** the shelf follows his finger and snaps; the peeking drawing goes from dim to full as its page snaps in (`transition: opacity 160ms var(--tfg-ease-out)`). Reduced motion: `scroll-behavior: auto; transition: none`.
**Risks (unchanged):** the nearest direction to the rejected figures; for a member with nothing above the floor it is direction 2 with a swipe; the swipe may not be found.

---

### Direction 4 · «4 · شاركها» (`share`): new, replaces «جودتك». Low confidence; build last

**Mechanism:** an invitation. المميزة plays on two screens at once; the card lets him send the second one to someone at home. One pill opens the phone's share sheet with a one-time link; the other person opens it and watches on his plan, and he sees their device in «الأجهزة المرتبطة».

**Evidence (weak, stated plainly):** see the decision note above. No event measures the second screen in use; the 0.8% popup measures the limit being hit; research holds no study of shared accounts and retention; Duolingo's seats are the only practice found (C). This direction is a guess that a plan someone else also uses is harder to cancel.

**How it differs:** 2 and 3 open a feature's sheet; 1 is typed into. Here the tap leaves the app (the share sheet) and the result is another person watching. **On screen it does not differ from direction 2's «جهازان معًا» state except for its pill.** That is its main risk.

**Copy, verbatim (المميزة only):**

| Case | Name line | Pill |
|---|---|---|
| second screen not used (`(i.used.devices ?? 0) === 0`) | «شاشة ثانية في باقتك» | «ادعُ من يشاهد معك» |
| second screen used | «جهازان معًا» + `check-circle-fill` 16 | «ادعُ من يشاهد معك» |

- Pill `aria-label`: «ادعُ من يشاهد معك · شاشة ثانية في باقتك».
- Toast after the tap (the prototype has no share sheet): «نسخنا رابط الدعوة، أرسله لمن يشاهد معك».

**Layout:** exactly `tp6-try`: row with `style={gapVars('devices')}`; start side name line and `tfg-try` pill (12px apart); end side `<Art id="devices" basic={false} className="tp2-art tp6-try__art" />`. Use the existing `devices` drawing. **Do not draw seats, slots, outlines or a plus:** those are the rejected season ticket and device slots.

**Per plan:**
- المميزة: as the table.
- **الأساسية: the body is direction 2's `Try`, unchanged** (`look === 'share' && i.basic ? <Try …/>`). One screen cannot be shared, and an offer of المميزة under his plan's name would read as an advert. The menu line says so.

**Per member state (المميزة):** none, watched, some → «شاشة ثانية في باقتك» + pill. all (`devices: 5`) → «جهازان معًا» ✓ + pill. **Per device:** the same on both. **At a charge:** the same body above the price.
**Per status:** active, trial, partner: shown. Cancelled, grace, hold, paused: hidden.

**Taps and `index.tsx`:**
- Card → الاشتراك. Pill → `inner(() => onAct('invite'))`.
- `Act` gains `'invite'`. In `act()`, before the fall-through: `if (a === 'invite') return say('نسخنا رابط الدعوة، أرسله لمن يشاهد معك')`.

**Motion:** none. Nothing on the card changes after the tap; the toast is the answer. (No reduced-motion rule is needed.)

**Why it will probably fail review, in order:**
1. It is direction 2 with a fixed subject and a different verb.
2. It needs a sign-in link that does not exist. Without it the pill can only say "give them your code".
3. It serves المميزة only.
4. Inviting people into an account is a business decision (it can replace a second subscription), not a design one.
5. It sits four rows above «الأجهزة المرتبطة».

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
- No screen was found that puts a swipe shelf of benefits, a TV code field or an invitation on a settings plan card (directions 3, 1 and 4). Not found, not proven absent.

**Product (directions 1 and 4)**
- Direction 1: the repo's own reference says the TV signs in with `TvQr` and a code (`references/screens.md`). Whether the phone app has a place to type that code today, or only scans the QR, was not checked; nor the code's length and alphabet (the spec assumes six digits). `tv_link_completed` exists (31.2% / 33.5% of subscribers) but its flow was not read.
- Direction 1: that Netflix and YouTube pair a TV by a code typed on the phone is general product knowledge; no screen of it is in mobbin.md.
- Direction 4: no sign-in link or guest screen exists as far as the research shows; sign-in is a phone number and a one-time code. Whether the company wants members to invite others into an account was not asked.
- Direction 4: no event measures two devices in use; `concurrent_sessions_limit_popup_shown` (0.8% on both plans) measures the limit being hit. No study of shared or household accounts and retention is in web.md. A recollection that Spotify reports lower churn on family plans was not verified and must not be quoted.
- The dropped «جودتك»: an account-level default quality is still unconfirmed.

**Prototype and product**
- Directions 2 and 3 are built and were seen in review 3. Directions 1 and 4 are specs: not built, not seen on screen; every size for them is a proposal (a rough static mock of both was rendered once with system fonts, `scratchpad/s4/mock.png`).
- The Thmanyah fonts are absent in this checkout, so every preview and every review shot falls back to system fonts. Wrap points and widths (the 40px phone caption, the pill inside the TV slot, the shelf's page width) must be re-checked with the real fonts.
- The card's data has only the current `device`; direction 1 needs watch history per platform and the 4K minutes watched on a TV.
- Quality on a phone for المميزة is unknown.
- Direction 3: whether the 13px amount line reads as the rejected figure, and whether the swipe is found, can only be answered by showing it. Whether the feature sheet for «بدون إعلانات» has anything to open was not checked.
- Direction 1's two toasts and its placeholders were not checked against the TV app's real sign-in screen. The new `fhd.svg` and the flattened microphone and events drawings were rendered once outside the app (`scratchpad/s4/flat.png`), not judged in the card.
- Drawing trims (`ART_GAP`) were measured from the SVG files with a headless browser, and the chevron's edge (21.6px) from the built card at 370 wide; neither was re-measured after a build.
- `rewind`, `multi`, `devices` and `hdr` still carry the pale side layer of the older drawing style.
- Whether round dates reach the app is still unconfirmed (REHEARSAL.md). No final direction depends on it.
- The claim in section 2 that a member with no match can be shown only three honest things is reasoning from the rules and the rejected list, not a finding from research.
