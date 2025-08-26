# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

## Production deployment and environment variables

This project uses Vite. Environment variables are injected at build time, not at runtime. Any variables you want to be available in the client bundle must:

- Be defined at build time (when running `vite build` or your host’s build step).
- Be prefixed with `VITE_`. We use `VITE_GOOGLE_MAPS_API_KEY`.

Do not commit real secrets into the repo. `.env`, `.env.*` are gitignored, and only `.env.example`/`.env.production.example` are tracked to document required variables.

### Local development
- Copy `.env.example` to `.env.local` and set your key:
  - `VITE_GOOGLE_MAPS_API_KEY=your_key_here`
- Run `npm run dev`.

### Local production build (simulate production)
- Create a local production file (gitignored) and build:
  - `echo "VITE_GOOGLE_MAPS_API_KEY=your_key_here" > .env.production.local`
  - `npm run build`
  - Serve `dist/` with any static server (e.g., `npm run preview`).

### Vercel
- In Project Settings → Environment Variables, add:
  - Name: `VITE_GOOGLE_MAPS_API_KEY`
  - Value: your key
  - Target: Production (and Preview if desired)
- Vercel will inject it during the build.

### Netlify
- In Site settings → Build & deploy → Environment, add `VITE_GOOGLE_MAPS_API_KEY`.
- Redeploy the site.

### Cloudflare Pages
- In Project → Settings → Environment Variables, add `VITE_GOOGLE_MAPS_API_KEY`.
- Trigger a new build.

### GitHub Pages via GitHub Actions (example)
If you build in CI, pass the variable from repository secrets at build time:

```yaml
# .github/workflows/deploy.yml (excerpt)
- name: Build
  run: npm run build
  env:
    VITE_GOOGLE_MAPS_API_KEY: ${{ secrets.VITE_GOOGLE_MAPS_API_KEY }}
```

### Docker (example)
Because Vite inlines variables at build time, pass the key at build time (not runtime). Example multi-stage Dockerfile excerpt:

```dockerfile
# syntax=docker/dockerfile:1
FROM node:20 AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_GOOGLE_MAPS_API_KEY
ENV VITE_GOOGLE_MAPS_API_KEY=$VITE_GOOGLE_MAPS_API_KEY
RUN npm run build

FROM nginx:alpine AS prod
COPY --from=build /app/dist /usr/share/nginx/html
```

Build with:

```sh
docker build --build-arg VITE_GOOGLE_MAPS_API_KEY=your_key_here -t your-app .
```

### Important security note
For client-side apps the API key is publicly visible in the built JavaScript. Always restrict your Google Maps API key in Google Cloud Console using HTTP referrer restrictions to your domain(s), and enable only the required APIs. Do not rely on secrecy of the key in the frontend.

### Troubleshooting
- If the map does not load in production, verify that `VITE_GOOGLE_MAPS_API_KEY` is set in the build environment (not only runtime) and that referrer restrictions include your production domain.
- The app logs a console warning if the key is missing. If you see Google Maps errors in the browser console (e.g., missing or invalid key), re-check the key value and domain restrictions.
