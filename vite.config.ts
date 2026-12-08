import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'
import { VitePWA } from 'vite-plugin-pwa'

// Override with BASE_PATH when serving from a subpath (e.g. /<repo-name>/ on github.io).
const base = process.env.BASE_PATH ?? '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // A new version waits until the user accepts it, so the app never reloads in the middle of a task.
      registerType: 'prompt',
      // The service worker is registered from the app (src/components/pwa-update.tsx), not injected into the landing page.
      injectRegister: false,
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Digipin Manager',
        short_name: 'Digipin',
        description: 'Find, save and share DIGIPIN codes for any location in India.',
        id: `${base}app/`,
        lang: 'en',
        dir: 'ltr',
        start_url: `${base}app/`,
        scope: `${base}app/`,
        display: 'standalone',
        orientation: 'any',
        background_color: '#ffffff',
        theme_color: '#ffffff',
        categories: ['navigation', 'utilities'],
        shortcuts: [
          {
            name: 'Convert coordinates',
            short_name: 'Convert',
            url: `${base}app/?action=convert`,
            icons: [{ src: 'pwa-192.png', sizes: '192x192', type: 'image/png' }],
          },
        ],
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // The landing page (the "main" entry) is not part of the app: precaching it would serve a stale copy.
        globIgnores: ['index.html', 'assets/main-*'],
        // Offline navigations inside the app fall back to the app shell; other pages are served as-is.
        navigateFallback: `${base}app/index.html`,
        navigateFallbackAllowlist: [new RegExp(`^${base}app/`)],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    // Two pages: the landing page at / and the map app at /app/.
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        app: fileURLToPath(new URL('./app/index.html', import.meta.url)),
      },
    },
  },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
})
