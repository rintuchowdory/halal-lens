# Halal Lens

A halal ingredient scanner for the browser. Photograph a product's ingredient list, and every ingredient
is matched against a local knowledge base and shown as **halal**, **mushbooh** (doubtful) or **haram**,
with the reason and the E-number.

Built as a mobile-first PWA, so it installs on a phone home screen and works like an app.

## What it does

- **Live camera console** — rear camera preview with a scan frame, sweeping laser and a digital status
  readout (standby / live / reading / matching). Tap the shutter to capture the frame you want.
- **Photo scan** — label text is read in the browser with tesseract.js (no image ever leaves the device).
- **Barcode scan** — live detection on the video stream (BarcodeDetector), with a still capture and a manual
  digits fallback; Open Food Facts supplies the ingredient list.
- **Text mode** — type or paste an ingredient list, with a live character and ingredient counter.
- **Deep links** — `/?view=scan`, `/?view=ingredients`, `/?view=history`, `/?demo=gummies` for shortcuts
  and screenshots.
- **Camera fallback** — if the camera is blocked, slow or missing, the gallery picker takes over.
- **Verdict engine** — worst ingredient decides: one haram makes the product haram, one doubtful makes it
  mushbooh. Strict mode treats every doubtful item as haram.
- **Ingredient index** — 117 entries, 550+ aliases, searchable and filterable, each with a reason.
- **Multilingual labels** — German, French, Spanish, Turkish and Arabic label vocabulary maps onto the index.
- **History** — scans are stored in localStorage only.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static output in dist/
npm run preview  # serve the build
```

## Deploy

```bash
vercel deploy --prod   # static site, no server needed
```

## Structure

```
src/
  data/ingredients.js   knowledge base (status, category, reason, aliases)
  data/languages.js     non-English label vocabulary
  data/guides.js        in-app explainers
  lib/analyze.js        label splitting, E-number + alias matching, verdict
  lib/ocr.js            tesseract.js wrapper + ingredient-block extraction
  lib/barcode.js        BarcodeDetector + Open Food Facts lookup
  lib/store.js          localStorage history and settings
  main.js               screens, routing, rendering
  styles.css            design system
```

## Notes and limits

- The verdict is guidance, not a fatwa. Meat, medicine and certification questions need a scholar or a
  recognised halal certificate.
- The index is deliberately conservative: unknown sources are marked doubtful rather than assumed clean.
- Barcode lookup depends on Open Food Facts coverage, which is patchy outside Europe.
- Brand name and colours are placeholders; rename in `index.html`, `public/manifest.webmanifest`,
  `public/icon.svg`.
