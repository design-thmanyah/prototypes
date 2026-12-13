# Thmanyah prototypes

Interactive prototypes from the Thmanyah design team. The home page (`index.html`) lists every prototype in `prototypes.json`.

## Structure

```
index.html          home page: reads prototypes.json and lists the prototypes
prototypes.json     one entry per prototype
assets/fonts/       shared Thmanyah fonts
assets/thumbs/      card thumbnails (16:10, e.g. 1280×800 PNG)
<slug>/index.html   each prototype lives in its own folder
```

## Add a prototype

1. Create a folder named for the prototype, e.g. `player-controls/`, with an `index.html`. Keep all paths inside it relative.
2. Add a thumbnail to `assets/thumbs/<slug>.png`.
3. Add an entry to `prototypes.json`:

   ```json
   {
     "slug": "player-controls",
     "title": "عنوان النموذج",
     "description": "سطر يشرح النموذج.",
     "date": "2026-12-01",
     "tags": ["ويب"],
     "thumb": "assets/thumbs/player-controls.png",
     "figma": "https://www.figma.com/…"
   }
   ```

   A prototype that lives on its own site gets a `"url"` instead of a folder; its card opens that site in a new tab.

4. Push to `main`. Vercel deploys it automatically.

## Run locally

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173.

## Built prototypes

`paywall/`, `match-reminder/`, `trial-nudges/`, `plan-stats/`, `plan-stats-v2/` and `account-revamp/` are Vite builds of examples from the thmanyah-ui skill (`examples/thm-paywall-proto`, `thm-reminder`, `thm-trial-nudges`, `thm-plan-stats`). To change one, edit the example there, rebuild, and copy the `dist/` folder over the prototype's folder. The plan-stats source lives in this repo under `src/thmanyah-ui/` (examples `thm-plan-stats` and `thm-plan-stats-v2`, entries `export-plan-stats*`; its `kit/` is tds-proto's `src/`, and v2's feature shots in `thm-plan-stats-v2/shot.tsx` are built from its `MobilePlayer`, `Sheet`, `GlassMenuItem`, `PlayerPortrait` and `DeviceItem`; `npm ci && npm run fonts` there first) and `src/plan-stats-entry/` for `plan-stats/entry.html`. `src/` is kept out of the deploy by `.vercelignore`.

```bash
cd src/thmanyah-ui && npx vite build export-plan-stats-v2 --config export-plan-stats-v2/vite.config.ts --outDir ../../../plan-stats-v2 --emptyOutDir
``` `rounded-font/` is the static part of the font studio: the Export button uses the ready-made fonts in `exports/`, since the custom font builder (`serve.py`) only runs locally.

## Prototypes

| Prototype | Folder |
|---|---|
| حسابي · ثلاثة اتجاهات (account page revamp: subscription card first, tabs, or two doors; every subscription state) | [`account-revamp/`](account-revamp/) |
| زجاج ثمانية المصنفر (3D frosted-glass ٨ icon, drag to turn) | [`frosted-glass/`](frosted-glass/) |
| كتب ثمانية — رف الكتب (3D bookshelf, desktop + mobile) | [`bookshelf/`](bookshelf/) |
| أرقامك في الاشتراك · النسخة المعتمدة (CompletionCard settings entry, feature cards animated on the TDS player, manage page) | [`plan-stats-v2/`](plan-stats-v2/) |
| أرقامك في الاشتراك (subscription page stats, plus the entry point at `entry.html`) | [`plan-stats/`](plan-stats/) |
| ثمانية المدوّر — استوديو الخط (Thmanyah Rounded font studio) | [`rounded-font/`](rounded-font/) |
| تحفيز استخدام المزايا أثناء التجربة (free-trial nudges) | [`trial-nudges/`](trial-nudges/) |
| شاشة الاشتراك في المباراة (clickable paywall) | [`paywall/`](paywall/) |
| تذكير المباراة (match reminder demo) | [`match-reminder/`](match-reminder/) |
| تراخيص العرض التجاري (lives in its own repo, linked by `url`) | [commercial-license.vercel.app](https://commercial-license.vercel.app/) |
