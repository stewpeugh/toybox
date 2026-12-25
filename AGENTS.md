# AGENTS.md — toybox

Toy Chest Arcade: an offline PWA arcade. Plain static HTML/CSS/JS (`index.html` launcher + 5 standalone games in `games/*.html`, illustrated WebP assets & MP3 audio), hosted on Cloudflare Workers Static Assets at `https://toybox.stewpeugh.com/`. No build system, deps, or test suite.

Shared rules (privacy, git/PR, merge policy, task tracking): [secondbrain `templates/agents-common.md`](https://github.com/stewpeugh/secondbrain/blob/main/templates/agents-common.md). This file only adds repo-specific rules.

## Boot

- Architecture, file inventory, and testing notes: [`README.md`](README.md). Open only the game file you are editing (`games/<key>.html`), not all 5.
- Specs/TODOs live in `stewpeugh/secondbrain` (`python3 scripts/sb.py tasks -p toybox`), not here.

## Verify

```bash
jq empty manifest.json && node -e 'JSON.parse(require("fs").readFileSync("wrangler.jsonc","utf8").replace(/^\s*\/\/.*$/gm,""))' && python3 -m http.server 8000  # then check launcher, each game, offline reload
```

## Repo Rules

- **Bump `CACHE_NAME` in `service-worker.js` whenever `index.html`, `games/`, `manifest.json`, `assets/`, `audio/`, or `icons/` change**, or installed tablets serve the stale version forever (CI enforces this on PRs).
- Games must stay self-contained: no network assets, and `goHome()` must stop the game loop and audio.
- Pushes to `main` deploy automatically (Workers Builds), so never push directly; PRs only.
- `.assetsignore` keeps repo docs (`README.md`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `wrangler.jsonc`, `.github`) out of the public site; keep `.well-known/assetlinks.json` public.
