# Cloudflare production revision

- Fetched origin/main before edits; it matched the existing checkout.
- Removed both portrait companion image elements; retained the flipped left hearts.
- Replaced random overlapping placement with disjoint clipped glyph squares. Tests cover every count 0–120, all glyph corners inside the bowl, and at least four logical pixels between neighboring glyph boxes. All viewports uniformly scale the same logical canvas.
- Added same-origin validated public write APIs and session-protected private reads on a Cloudflare Worker. Added D1 migrations, transactional reaction aggregation, idempotent UUID writes, stable wish pagination, hashed session tokens, login throttling, and expired-session cleanup.
- Recorded the supplied D1 resource ID in Wrangler. No account credentials or runtime secrets are committed.
- Allowed workerd's official install script, resolving the supplied ERR_PNPM_IGNORED_BUILDS log. Verified successful installation.

## Checks

32 tests passed, TypeScript passed, Vite production build passed, and Wrangler deployment dry-run passed. The actual migration also applied successfully to the isolated local D1 runtime.

In the local Cloudflare Worker runtime, a public wish submitted through Chrome appeared on the authenticated private wishes tab. A separate API caller submitted 130 reactions; the private canvas exposed a proportional sample of 120 with exact total 130. The sample screenshot uses only local QA data, not the live database.

No live deployment or remote migration was performed. The Cloudflare project must use build command `pnpm build`, deploy command `pnpm cf:deploy`, and runtime secrets PRIVATE_USER_ID and PRIVATE_PASSWORD. If its Worker name differs from aa-save-the-date, set CF_WORKER_NAME as a build variable. The build token needs D1 edit permission for the remote migration.
