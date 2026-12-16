<!--
PR Title Convention (Conventional Commits):
  <type>(<optional-scope>): <short imperative summary>
  Types: feat | fix | docs | refactor | chore | test | ci | perf (append ! for breaking changes)
  Example: feat(toybox): add new game
-->

## What & Why
<!-- 1–3 sentences: what changed and the motivation behind it. Link related issue (`Closes #123` / `Refs #123`), task, or DR-XXXX. -->

## Key Changes & How to Review
<!-- Bullet the meaningful changes and point the reviewer to where to start or what needs closest scrutiny. -->
- `...`

## Verification
<!-- Exact commands, tests, or manual checks run and their results. -->
- [ ] `jq empty manifest.json` and `wrangler.jsonc` parses
- [ ] Served locally (`python3 -m http.server`): launcher + each game load, controls work, win banner shows
- [ ] Service worker registers and offline reload works
- [ ] `CACHE_NAME` bumped in `service-worker.js` if `index.html` changed

## Risk & Rollback
<!-- Keep brief (or "Low / git revert") for simple docs-only changes. -->
- **Risk:** Low / Medium / High — <!-- what could break or be affected -->
- **Rollback:** <!-- e.g., revert commit / feature flag / migration note -->

## Notes / Assumptions
<!-- Optional: trade-offs, follow-up work intentionally deferred, or agent context. -->
