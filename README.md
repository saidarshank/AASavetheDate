# Anjana & Aravindh — Save the Date

React + Vite invitation with a Cloudflare Worker API and D1 storage. Public guests can reveal the date, celebrate, and send wishes; `/private` requires the couple's server-verified login. The parrot loader plays on each visit. The bowl displays at most 120 proportional emojis, with disjoint bounded glyph areas at every viewport size.

## Cloudflare deployment

Use **Workers & Pages → Create application → GitHub**, select `saidarshank/AASavetheDate` and branch `main`. This project targets **Workers**, not a static-only Pages deployment.

1. Create a D1 database (suggested name `aa-save-the-date`). Copy its Database ID.
2. In the Git build configuration set:

| Setting | Value |
| --- | --- |
| Root directory | Repository root |
| Build command | `pnpm build` |
| Deploy command | `pnpm cf:deploy` |
| Production branch | `main` |
| Worker name | `aasavethedate` (or set `CF_WORKER_NAME` below to match yours) |

3. Your database `aa-save-the-date` (ID `0fdd4ed8-b39e-4c44-b643-2064744ec7cf`) is already configured in the repository. To use another database, set `CF_D1_DATABASE_ID` under **Settings → Build → Build variables and secrets**. Set `CF_D1_DATABASE_NAME` if its name differs from `aa-save-the-date`, and `CF_WORKER_NAME` if the Worker has a different name. These are non-secret resource identifiers. The configuration script inserts them into the deployment configuration; they are never bundled into client JavaScript.
4. Deploy. `pnpm cf:deploy` configures the binding, applies non-destructive D1 migrations remotely, then deploys the Worker and `dist` assets. The build's Cloudflare token needs permission to deploy this Worker and edit this D1 database. Do not place that token in this repository.
5. In the **Worker runtime Settings → Variables and Secrets**, add `PRIVATE_USER_ID` and `PRIVATE_PASSWORD` as **Secret** values using the couple's chosen credentials. These are runtime secrets, not `VITE_*` or build variables. Deploy/save the runtime changes. Before these secrets exist, private login returns a configuration message; public submissions can still work.
6. Visit the `workers.dev` URL. Send a wish from one browser, then sign in at `/private` in another browser. Confirm both the wish and the reactions appear. The bowl refreshes every five minutes, so reload the private page for an immediate new snapshot.

The committed Wrangler configuration binds `DB` to D1 and routes `/api/*` to the Worker before SPA asset fallback. **Do not use `pnpm start` or the previous Node server as the Cloudflare deploy command.** A custom domain is optional and can be added after the `workers.dev` flow works.

If neither a committed Database ID nor `CF_D1_DATABASE_ID` is present, deployment stops with an actionable error rather than provisioning another database. Repeated deploys preserve wishes and reactions. No sample wishes are seeded into production. Old IndexedDB preview data is intentionally not migrated to D1.

## Local use

Use Node 24 LTS and the package-manager version in `package.json`.

```sh
pnpm install
pnpm test
pnpm build
```

For the production runtime with an isolated local D1 database:

1. Copy `.dev.vars.example` to `.dev.vars` and fill in the credentials. This machine already has them configured. Never commit this file.
2. Run `pnpm cf:migrate:local`.
3. Run `pnpm cf:dev` and open the printed address. `pnpm preview` serves the existing build through the same Worker on port 4173.

`pnpm dev` retains the browser-local Vite/IndexedDB preview for design work; credentials for that mode come from ignored `.env`. It does not use or modify production D1. `pnpm dev:qa` uses a separate IndexedDB namespace. Browser storage in these modes is specific to browser and origin.

## Data and access

- The public API accepts only validated wishes (150 grapheme characters, name up to 60) and reaction batches with bounded integer counts.
- Writes require same-origin JSON requests, have bounded request bodies, and use persistent per-address rate limits. Addresses are hashed before storage. HTML in wishes is rendered as text by React.
- Wish and batch UUIDs make retries idempotent; conflicting reuse is rejected. A SQL trigger updates totals exactly once in the same insert transaction.
- Both private read endpoints require an unexpired eight-hour session. Session tokens are random, stored hashed in D1, and sent only in an HttpOnly, SameSite cookie (Secure on HTTPS). Changing credentials invalidates previous sessions. No credentials are included in client assets.
- Wishes use stable cursor pagination. Reactions and wishes are shared across devices. A daily scheduled job removes expired sessions and rate-limit records; it does not delete wishes or celebrations.
- No third-party analytics or external image/font requests are required. Artwork and licensed fonts are bundled.

## Verification

`pnpm test` covers validation, idempotence, persistence, SQL/API authorization, cursor pagination, proportional samples, and every non-overlap layout from 0–120 emojis. `pnpm cf:check` packages the production Worker without publishing. Live Cloudflare account permissions, secrets, and database selection still need verification in the target account.

The workspace explicitly allows the official `workerd` and `esbuild` package installation scripts. This fixes `ERR_PNPM_IGNORED_BUILDS` during Cloudflare installation.

## Gravity bowl

The private bowl now uses Matter.js to settle the sampled emojis against the curved base. Move a cursor through the pile or press and slide a finger inside the bowl to stir it gently. Releasing lets the pile settle. Counts and sampling remain authoritative and unaffected by interaction. Buffered sprite bounds, boundary projection, contact separation, and final frame validation retain the non-overlap rule. Reduced motion shows the settled pile without interactive animation. See `docs/QA-gravity-bowl.md` for local verification.

## Background music

The supplied instrumental is bundled as a streaming-optimized AAC asset at `public/assets/audio/munbe-vaa-instrumental.m4a`. Its source gain is baked in at 70% (measured decoded RMS ratio 0.699), so the requested attenuation also applies on devices that ignore an audio element's volume setting. The element itself stays at unity gain.

Music attempts to start immediately on both `/` and `/private`, including their mandatory loaders. Audible autoplay remains subject to browser policy; a blocked attempt retries on the first pointer, touch, or keyboard interaction. There are no on-page playback controls. The shared player stays mounted throughout each page's reveal/login/dialog/tab flow and waits one second after the track ends before replaying. Browser or operating-system media controls and interruptions still apply.

Local verification: 50 tests and the production build passed. Music tests cover autoplay recovery, the one-second repeat gap, and cleanup. Chrome confirmed playback on the public page after an initial gesture and during the private loader, with controls absent. Visual QA screenshots are kept locally and excluded from Git; application images and audio remain bundled under `public/assets`.
