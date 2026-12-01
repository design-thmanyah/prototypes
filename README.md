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

`paywall/`, `match-reminder/`, `trial-nudges/` and `plan-stats/` are Vite builds of examples from the thmanyah-ui skill (`examples/thm-paywall-proto`, `thm-reminder`, `thm-trial-nudges`, `thm-plan-stats`). To change one, edit the example there, rebuild, and copy the `dist/` folder over the prototype's folder. `rounded-font/` is the static part of the font studio: the Export button uses the ready-made fonts in `exports/`, since the custom font builder (`serve.py`) only runs locally.

## Prototypes

| Prototype | Folder |
|---|---|
| كتب ثمانية — رف الكتب (3D bookshelf, desktop + mobile) | [`bookshelf/`](bookshelf/) |
| أرقامك في الاشتراك (subscription page stats, plus the entry point at `entry.html`) | [`plan-stats/`](plan-stats/) |
| ثمانية المدوّر — استوديو الخط (Thmanyah Rounded font studio) | [`rounded-font/`](rounded-font/) |
| تحفيز استخدام المزايا أثناء التجربة (free-trial nudges) | [`trial-nudges/`](trial-nudges/) |
| شاشة الاشتراك في المباراة (clickable paywall) | [`paywall/`](paywall/) |
| تذكير المباراة (match reminder demo) | [`match-reminder/`](match-reminder/) |
| تراخيص العرض التجاري (lives in its own repo, linked by `url`) | [commercial-license.vercel.app](https://commercial-license.vercel.app/) |
