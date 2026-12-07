# thm-feature-list: lighter ways to show «ما تشمله باقتك»

A side study for the «الاشتراك» page. The carousel in `thm-trial-figma` gives every
feature a full slide with a live demo, which can feel like too much. These six
layouts keep the same data, order and status labels, and show the demo only when
someone asks for it. Open: `?capture=thm-feature-list`. The plan switch under the
picker swaps between تجربة المميزة and الأساسية, so all four labels appear:
«لم تجرّبها بعد», «جرّبتها», «على الشاشات المتوافقة» and «في الباقة المميزة».

## Mobbin references

| App | What it shows | Link |
| --- | --- | --- |
| Spotify | «Why join Premium?»: one card, icon and one line per benefit | [screen](https://mobbin.com/screens/0df807fd-4b48-46c5-8d6d-d0c840fcc040) |
| Hinge | HingeX benefits: name, a grey subline, a check at the end | [screen](https://mobbin.com/screens/b9d3f2ce-d4ec-43c8-a88c-aa9cdd9d659d) |
| Plum | Premium: per-row state ("You're investing!") with a check or an icon, and a chevron | [screen](https://mobbin.com/screens/c1b3702f-2abb-47cb-bb6a-40b36c1f8ad6) |
| X | Premium: benefits grouped under headings ("Quick access", "More benefits") | [screen](https://mobbin.com/screens/0724ccd4-2e6d-4d02-a4ad-8bfb30161d31) |
| Formula 1 | F1 TV Premium: a dark checklist in sections | [screen](https://mobbin.com/screens/9568ec81-5993-4680-9491-cda159eea123) |
| Duolingo | Subscription: icon list, with an inline action on the ones still to try | [screen](https://mobbin.com/screens/2e2f5144-d03d-46b2-9b8d-cf9a22456852) |
| DAZN | Free vs Premium table, dark, the premium column gold and lit | [screen](https://mobbin.com/screens/1247e260-2399-46df-80e9-a9aa263403fa) |
| Matter | Free vs Pro table in a dark card | [screen](https://mobbin.com/screens/2133c08c-0529-46a0-a735-ad7ab815beaf) |
| YouTube | «Explore your benefits»: small picture cards for each benefit | [screen](https://mobbin.com/screens/af3e64eb-1f2a-40d7-9b7a-a7430fa6d37c) |
| Grab | VIP privileges: a picture at the start, name and one line | [screen](https://mobbin.com/screens/d46d1381-780a-40c5-94d2-8af5fbda7501) |
| Spotify | «Your benefits»: one bold mark per tile, drawn in the brand's own geometry (the model for the illustrations) | [screen](https://mobbin.com/screens/853e9f95-b1e1-4ec7-8dec-8724c766fbd0) |
| FotMob | Subscription features: dark sports app, one glyph-like illustration per row | [screen](https://mobbin.com/screens/c4342d14-9aae-4a9b-b1e9-b0fc312cdf88) |
| Public | Premium: an accordion row opens in place to a small chart and a paragraph | [screen](https://mobbin.com/screens/0dfd30ac-54db-4f32-9ad6-dc01203cead6) |
| Twitch | Turbo: accordion cards, an illustration and copy | [screen](https://mobbin.com/screens/992c724b-8475-4ae4-94ca-69073c36bd3c) |

## The six layouts, lightest to richest

1. **قائمة** (Spotify, Hinge). One row each: mark, name, status pill at the end.
   All seven fit in about one screen. The lightest option, and the closest to a
   settings page. Tapping a row opens the demo sheet.
2. **مجموعات بالحالة** (X, F1 TV). The status becomes the heading, so the rows
   carry no pills. Untried features come first with their one-line promise;
   tried ones collapse to a single line. «في الباقة المميزة» is the only gold heading.
3. **شبكة** (Duolingo, the older bento). Two columns of small tiles. Untried
   tiles are filled and the rest are outlined, so the eye goes to what is left
   to try.
4. **جدول الباقتين** (DAZN, Matter). الأساسية beside المميزة with his plan's
   column lit, so the locks explain themselves. His status sits under each
   name. The strongest choice for the basic plan; for premium users it says
   less.
5. **قائمة بمقاطع صغيرة** (YouTube, Grab; the art after Spotify's «Your benefits»
   and FotMob). Each row starts with a small scene (`art.tsx`, `art.css`)
   instead of a clip: a match as the broadcast shows it, drawn rather than
   filmed (the main camera's receding mowing stripes, the stand and its boards,
   floodlit air, players sized by depth), with one real part of the Thmanyah
   player over it in the house glass:
   - 4K: the frame soft and blocky past a seam, sharp before it, the outlined 4K badge
   - HDR: a night match whose floodlights come up from flat to full range, the white HDR tag
   - commentary: the «صوت المعلق» menu close up, the tick moving between the voices
   - events: the player rail with goals, a chance and a yellow card, each popping as it is passed
   - rewind: the glass 15-second button and the rail behind live with the white «للمباشر» pill
   - two devices: a television and a phone in a dark room, the same match on both
   - two matches: a phone on its side, split, a different match and camera in each half
   Drawn on a 224 × 140 canvas at half size so the edges stay crisp. Each has one
   slow motion, held still under reduced motion and on features he can't use,
   which turn grey.
   **Update:** the rows now use the web library's illustration style instead
   (`illo.tsx`, `illos/*.svg`): a flat green face on a pale extruded side, a black
   hairline, white glyphs and a pale badge, lettering in Thmanyah Sans Black.
   Each feature has its own shape (cut 4K letters, an HDR sunburst, a microphone,
   a ball and card, a rewind ring, a television and phone, a split scoreboard)
   and sits straight on the page with no tile behind it (`illo.css`).
   They are still images; the drawn scenes above remain in `art.tsx`, and
   swapping `<Illo>` back to `<Art>` in `Thumbs` restores them.
6. **أكورديون** (Public, Twitch). Rows open in place to the full demo and the
   landing copy, one at a time, with the first untried feature open. This is
   the carousel's richness, but only one feature at a time and on request.

Every layout sorts untried features first (the table keeps landing order,
because a table compares and doesn't rank). Every one except the accordion
opens the same sheet: the demo, the status label, the headline and the line.
On a locked feature the sheet's button becomes «ترقية الباقة».
