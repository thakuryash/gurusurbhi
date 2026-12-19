# Guru Surbhi Home Stay & Food Joint

Static site for the home stay and food joint in Madhuban Colony, Nahan Road, Dadahu, Sirmaur. The production domain is https://gurusurbhi.in.

## Build

```bash
npm install
npm run build
npm run preview
```

The build writes the deployable site to `dist/`, including WebP images. Preview serves that folder at http://127.0.0.1:4173 and returns `404.html` for unknown paths.

## Cloudflare Pages

This is a static site. No server is required.

| Setting | Value |
| --- | --- |
| Framework preset | None |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` |
| Node version | 22 |

`.nvmrc` pins Node 22. If the Pages project does not pick that up, set the environment variable `NODE_VERSION` to `22`.

Point `gurusurbhi.in` and `www.gurusurbhi.in` at the Pages project. `_redirects` sends `www` to the apex domain. `_headers` sets caching and basic browser headers. `404.html` is the not-found page. Cloudflare Pages serves that file automatically for unknown paths.

Enquiries open WhatsApp to +91 85809 22251. Room rates, menu prices and opening hours are confirmed on the phone. They are not published on this site.
