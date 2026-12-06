# Digipin Manager

Find, save and share DIGIPIN codes (India Post's 4 m × 4 m grid addresses). A React + TypeScript + Vite rewrite of
[DigipinManager-React](https://github.com/rishi-singh26/DigipinManager-React) that needs **no API keys**.

- Map: Leaflet + OpenStreetMap tiles (dark mode filters the same tiles)
- Addresses and place search: OpenStreetMap Nominatim (debounced and cached to respect its 1 req/s policy)
- Storage: IndexedDB in the browser; JSON import/export for backups
- UI: Tailwind v4 + Radix primitives, tokens from the design guide

## Scripts
`npm run dev` · `npm run build` · `npm run lint` · `npx vitest run`
