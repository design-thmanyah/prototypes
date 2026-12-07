# Content

Real Arabic content for scenes, in `assets/thmanyah/content.ts`. Use it before writing any copy: a real episode title or headline reads as Thmanyah, an invented one reads as generated.

```tsx
import { EPISODES, episodes, ARTICLES, PLANS, UI, MATCH_EVENTS } from '../../assets/thmanyah/content'
import { show, club } from '../../assets/thmanyah'

const latest = episodes('fanjan')[0] // { title, blurb, date }
```

## What's in it

| Export | What | Source |
|---|---|---|
| `EPISODES`, `episodes(id)` | Published episodes (title, the line under it, date), keyed by the show's id in `SHOWS`: fanjan, arbah, soqrat, mansheet, siyaq, tha-qal, jadi, murtadda, wish-kunna-nqoul | each show's page on thmanyah.com (`/@fnjan`, `/@arbah`, `/@socrates`, `/@mansheet`, `/@siyaq`, `/@thaqal`, `/@jadi`) and `/podcasts` |
| `ARTICLES` | Published articles and newsletter issues: headline, standfirst where there is one, author, outlet, date | thmanyah.com/articles |
| `PLANS` | The three subscription plans with their monthly prices and feature lines, verbatim | app.thmanyah.com/subscribe |
| `UI` | Navigation, rail titles, actions, match states, relative times, settings labels | thmanyah.com and the TDS files (as the kit's TDS parts use them) |
| `MATCHES` | Real fixtures, highlights and full matches (title, clubs, score, duration, date) | app.thmanyah.com league page |
| `RAILS`, `duration()` | The home page's rail titles; durations formatted as the app writes them (`1س 10د`, `20د 5ث`) | app.thmanyah.com |
| `MATCH_EVENTS` | Goal, card, substitution, VAR, penalty and added-time lines for a club | illustrative: written for demos |

Read on 5 November 2026. Episodes and articles go stale; refresh them from the same pages when a scene needs this month's content.

## Rules

- **Pair content with its artwork.** An episode from `episodes('fanjan')` goes with `show('fanjan')`'s poster; a match event names the clubs whose crests are on screen.
- **Durations** follow the app's format through `duration()`; `MATCHES` has real ones. Counts and views aren't published: when a scene needs one (followers, a podcast episode's length), pick a plausible number, keep it Western digits in an isolated LTR run, and note it in REHEARSAL.md.
- **Never credit a real person with an invented act.** `MATCH_EVENTS` names clubs, not players; an article's author stays on the article they wrote.
- **Shorten, don't rewrite.** A title too long for a row is truncated with an ellipsis, as the app does; a blurb can stop at a sentence boundary. Don't paraphrase published text.
- **New copy** (a button, an empty state, an error) is written with the `faiz` skill; editorial copy (a standfirst, a caption) with `thmanyah-arabic`. Add it to `UI` when it's a label the app would reuse.
- **Yearly prices** aren't in the subscribe page's HTML; a yearly toggle shows «وفّر شهرين» without inventing a figure, or derives it as ten months of the monthly price and says so.
