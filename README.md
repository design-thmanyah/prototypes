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

4. Push to `main`. Vercel deploys it automatically.

## Run locally

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173.

## Prototypes

| Prototype | Folder |
|---|---|
| كتب ثمانية — رف الكتب (3D bookshelf, desktop + mobile) | [`bookshelf/`](bookshelf/) |
