# Toy Chest Arcade

A toddler-friendly browser arcade — self-contained, works offline, installable as an app.

## Structure
```
index.html              the whole arcade (all 5 games are inline, no external deps)
manifest.json           PWA metadata (name, icons, standalone display)
service-worker.js       cache-first offline caching of "./", manifest, icons, and audio for offline play (precaches "./")
wrangler.jsonc          Cloudflare Workers Static Assets config
.assetsignore           excludes repo docs/config from public static assets
_headers                security and cache headers for Cloudflare Workers
assets/pip/             illustrated WebP sprites, sky background, and launcher cover for Pip and the Stars
assets/kpop/            illustrated WebP launcher cover and twilight Seoul rooftop background for Rooftop Hunters (reuses assets/kpop2/ sprites)
assets/kpop2/           illustrated WebP sprites, backgrounds, and launcher cover for Rooftop Hunters Dash
assets/totoro/          illustrated WebP sprites, rainy forest background, and launcher cover for Totoro's Rainy Climb
assets/mermaid/         illustrated WebP sprites, backgrounds, and launcher cover for Mermaid Lagoon Leap
audio/
  kpop-bgm.mp3          background music for Rooftop Hunters Dash
  mermaid-bgm.mp3       background music for Mermaid Lagoon Leap
icons/
  icon-192.png
  icon-512.png
  icon-maskable-512.png
.well-known/
  assetlinks.json       placeholder — fill in real values after packaging with PWABuilder
```

## Architecture
`index.html` has two layers:
1. **Launcher shell** (top-level `<style>`/`<script>`): `#launcher` with game cards (`#cardPip`, `#cardKpop`, `#cardKpop2`, `#cardTotoro`, `#cardMermaid`) and `#gameView` containing one `<iframe id="gameFrame">`.
2. **Games** as raw HTML strings in the `GAME_SRC` object (`pip`, `kpop`, `kpop2`, `totoro`, `mermaid`, near the bottom of the file). Each is a complete standalone HTML document:
   - `pip` — "Pip and the Stars" (platformer, collect stars, switchable character)
   - `kpop` — "Rooftop Hunters" (platformer, collect notes, switchable character)
   - `kpop2` — "Rooftop Hunters Dash" (auto-run side-scroller with illustrated Seoul rooftops, double-jump, and Sparkle Blast)
   - `totoro` — "Totoro's Rainy Climb" (climbing game with music)
   - `mermaid` — "Mermaid Lagoon Leap" (one-tap ocean runner with dolphin/narwhal/turtle friends and MP3 music)

`playGame(key)` sets `frame.srcdoc = GAME_SRC[key]` (injecting `window.__TOYBOX_CLASSIC__ = true` when the launcher's top **Illustrated / Classic (v1)** pill — persisted in `localStorage` as `toybox_art_mode` — is set to Classic for `pip`, `kpop`, or `totoro` so they render their original procedural canvas graphics with zero duplicated game code); `goHome()` clears `srcdoc` and sets `frame.src = 'about:blank'` so the game's `requestAnimationFrame` loop and Web Audio context actually stop (hiding the iframe is not enough).

Each game follows one pattern: `<canvas>` loop (`update()` + `draw()` via `requestAnimationFrame`), touch buttons (`#bLeft`/`#bRight`/`#bJump`) plus keyboard via a `bind(el, key)` helper, a character picker (`#pick`/`#cards`), a win `#banner`, and Web Audio beeps (`blip()`/`tone()`). No external assets are loaded. To edit a game, find its block in `GAME_SRC` (search e.g. `kpop:`).

## Testing changes
No build, lint, or test suite. Serve the directory (`python3 -m http.server`; service workers need `http(s)://`, not `file://`), exercise the launcher and each game, and check DevTools → Application for service worker registration and offline reload.

## Agents
See [`AGENTS.md`](AGENTS.md).

## Hosting
Hosted on **Cloudflare Workers with Static Assets** via **Workers Builds** (GitHub-connected, free tier).
- `wrangler.jsonc` serves the repository root (`"directory": "."`).
- `.assetsignore` excludes repo docs and config while keeping `.well-known/assetlinks.json` public.
- `_headers` sets security headers and `Cache-Control: no-cache` for `/service-worker.js` and `/.well-known/assetlinks.json`.
- Pushes to `main` deploy automatically to `https://toybox.stewpeugh.com/` (or a configured custom domain).
- **Visibility:** `toybox.stewpeugh.com` is intentionally kept separate and unlisted from `stewpeugh.com` (no cross-links from the pro site; add `<meta name="robots" content="noindex, nofollow">` if stricter de-indexing is ever needed). Keep it publicly reachable (no login gate) so PWABuilder and `/.well-known/assetlinks.json` continue to work.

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
