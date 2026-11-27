# BIOBUZZ Scout — FTC 37973 GIS Design Bureau

Offline-first scouting PWA for the 2026–27 FTC game BIOBUZZ, built for KZALQ2
(Almaty Palantyr FIRST Regional, Nov 28–29 2026).

Live: https://parzivalchik.github.io/biobuzz-scout/ · Scout instructions: [SCOUT_GUIDE.md](SCOUT_GUIDE.md)

## Where things are

| What | File |
| --- | --- |
| **All scoring fields** (labels EN/RU, help text, points, note tags) | `src/game.ts` |
| Built-in KZALQ2 team list | `src/data/teams.ts` |
| UI text EN/RU | `src/i18n.ts` |
| IndexedDB storage | `src/lib/db.ts` |
| Merge / dedupe of imported records | `src/lib/merge.ts` |
| Averages, max, consistency | `src/lib/stats.ts` |
| CSV + Google-Sheets CSV | `src/lib/csv.ts` |
| Offline service worker | `src/sw-template.js` (+ plugin in `vite.config.ts`) |

To change the game: edit `src/game.ts`, then push. Never rename a field `id`
after scouts have saved data with it — add a new field instead.

## Develop

```bash
npm install
npm run dev      # http://localhost:5173/biobuzz-scout/
npm test         # unit tests (stats, merge, CSV)
npm run build    # type-check + production build into dist/
npm run preview  # serve dist/ (service worker active) at :4173/biobuzz-scout/
```

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml`: tests → build → GitHub Pages.
`BASE` is set from the repo name, so a renamed repo still works.

Scouts get the new version the next time they open the app online (open it,
close it, open again). Their saved data is in IndexedDB and is never touched by updates.
