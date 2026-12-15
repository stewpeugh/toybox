# Toy Chest Arcade

A toddler-friendly browser arcade — self-contained, works offline, installable as an app.

## Structure
```
index.html              the whole arcade (all 3 games are inline, no external deps)
manifest.json           PWA metadata (name, icons, standalone display)
service-worker.js       caches everything for offline play (precaches "./")
wrangler.jsonc          Cloudflare Workers Static Assets config
.assetsignore           excludes repo docs/config from public static assets
_headers                security and cache headers for Cloudflare Workers
icons/
  icon-192.png
  icon-512.png
  icon-maskable-512.png
.well-known/
  assetlinks.json       placeholder — fill in real values after packaging with PWABuilder
```

## Hosting
Hosted on **Cloudflare Workers with Static Assets** via **Workers Builds** (GitHub-connected, free tier).
- `wrangler.jsonc` serves the repository root (`"directory": "."`).
- `.assetsignore` excludes repo docs and config while keeping `.well-known/assetlinks.json` public.
- `_headers` sets security headers and `Cache-Control: no-cache` for `/service-worker.js` and `/.well-known/assetlinks.json`.
- Pushes to `main` deploy automatically to `https://toybox.<your-subdomain>.workers.dev` (or a configured custom domain).

## Turning it into an installed Fire tablet app
1. Confirm the deployed Workers URL loads and the service worker registers (DevTools → Application tab).
2. Run the URL through pwabuilder.com → Package for Stores → Android → **signed** package.
3. Copy the SHA-256 fingerprint PWABuilder gives you, and your chosen package name
   (e.g. `com.yourname.toychestarcade`). Replace the placeholders in
   `.well-known/assetlinks.json` with those two values and push to `main` so Workers Builds redeploys.
4. Sideload the `.apk` PWABuilder generated onto the tablet (enable "Apps from Unknown
   Sources" first).

## Updating the game later
Edit `index.html`, bump `CACHE_NAME` in `service-worker.js` (e.g. `v4`), and push to `main`
so Workers Builds redeploys and the tablet fetches the new version instead of serving the
old cached one forever.
