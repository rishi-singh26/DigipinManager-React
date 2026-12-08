# Digipin Manager

Find, save and share DIGIPIN codes (India Post's 4 m × 4 m grid addresses). A React + TypeScript + Vite rewrite of
[DigipinManager-React](https://github.com/rishi-singh26/DigipinManager-React) with Apple Maps. The map needs a MapKit JS token (see below).

- Map: Apple Maps (MapKit JS 6), loaded with `@apple/mapkit-loader`; needs a network connection
- Addresses and place search: OpenStreetMap Nominatim (debounced and cached to respect its 1 req/s policy)
- Storage: IndexedDB in the browser; JSON import/export for backups
- UI: Tailwind v4 + Radix primitives; light and dark tokens in `src/index.css` and `src/landing/landing.css`

## MapKit token
1. In the Apple Developer portal, create a MapKit JS token and restrict it to your domain.
2. Copy `.env.example` to `.env.local` and set `VITE_MAPKIT_TOKEN`. Restart the dev server.
3. For deployment, add a `VITE_MAPKIT_TOKEN` repository secret (Settings → Secrets and variables → Actions). The deploy fails without it.

The token is part of the built JavaScript, so anyone can read it; the domain restriction is what protects it. A token
restricted to your production domain may be rejected on `localhost`, so use a separate one for development.

## Scripts
`npm run dev` · `npm run build` · `npm run lint` · `npx vitest run`

## Pages
The build has two entry points:

- `/` — landing page (`index.html`, styles and scripts in `src/landing/`; plain TS, no React). Its demo uses the real encoder from `src/lib/digipin.ts`.
- `/app/` — the map app (`app/index.html` → `src/main.tsx`).

Both are plain files in `dist/`, so GitHub Pages serves them with no routing workarounds. Set `BASE_PATH` (see
`.github/workflows/deploy.yml`) when serving from `<user>.github.io/<repo>/`; the landing page links to the app with a relative `app/`.

## PWA
`/app/` is installable and opens offline. Configuration is in `vite.config.ts` (`vite-plugin-pwa`).

- Offline: DIGIPIN encoding, decoding and saved pins work. The map and address search need a network and are never cached.
- Updates: a new version waits until the user taps Reload (or closes every tab of the app). Open apps check hourly and when brought back to the foreground.
- Install: the menu shows "Install app…" where the browser offers a prompt, and Share menu instructions on iOS.
- The landing page is deliberately left out of the precache.

The service worker only runs in a build: `npm run build && npm run preview`, then open `/app/`.

