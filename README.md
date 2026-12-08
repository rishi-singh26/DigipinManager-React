# Digipin Manager

Find, save and share DIGIPIN codes (India Post's 4 m × 4 m grid addresses). A React + TypeScript + Vite rewrite of
[DigipinManager-React](https://github.com/rishi-singh26/DigipinManager-React) that needs **no API keys**.

- Map: Leaflet + OpenStreetMap tiles (dark mode filters the same tiles)
- Addresses and place search: OpenStreetMap Nominatim (debounced and cached to respect its 1 req/s policy)
- Storage: IndexedDB in the browser; JSON import/export for backups
- UI: Tailwind v4 + Radix primitives; light and dark tokens in `src/index.css` and `src/landing/landing.css`

## Scripts
`npm run dev` · `npm run build` · `npm run lint` · `npx vitest run`

## Pages
The build has two entry points:

- `/` — landing page (`index.html`, styles and scripts in `src/landing/`; plain TS, no React). Its demo uses the real encoder from `src/lib/digipin.ts`.
- `/app/` — the map app (`app/index.html` → `src/main.tsx`).

Both are plain files in `dist/`, so GitHub Pages serves them with no routing workarounds. Set `BASE_PATH` (see
`.github/workflows/deploy.yml`) when serving from `<user>.github.io/<repo>/`; the landing page links to the app with a relative `app/`.
