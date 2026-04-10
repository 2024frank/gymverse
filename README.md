# Gymverse

Gymverse is a retro arcade inspired workout app built on top of the free Yuhonas exercise library.

## What is included

- A local normalized exercise dataset generated from the Yuhonas Free Exercise DB
- Internal API routes:
  - `GET /api/exercises`
  - `GET /api/exercises/[id]`
  - `GET /api/exercises?muscle=chest`
- A pixel-HUD exercise browser with search and filtering
- Exercise detail pages with visuals, instructions, muscles, equipment, and category data
- A local workout loadout flow powered by browser storage

## Commands

```bash
npm install
npm run sync:exercises
npm run dev
```

## Refreshing the exercise library

Run:

```bash
npm run sync:exercises
```

This pulls the latest free source JSON from Yuhonas, stores the raw source in `data/source/yuhonas-exercises.json`, and writes the normalized app dataset to `data/exercises.json`.

## Notes

- The app uses the Yuhonas dataset as the source of truth for exercise names, muscles, instructions, visuals, equipment, and category data.
- Form guidance currently means written instructions plus visuals from the dataset.
- The normalized schema already includes `formTips` so manual coaching cues can be added later without changing the rest of the app.
