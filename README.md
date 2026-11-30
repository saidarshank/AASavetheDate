# Anjana & Aravindh — Save the Date

Phase 1: a locally testable React + TypeScript invitation. No deployment has been performed.

## Run locally

Dependencies are already installed in this workspace. On this Mac, double-click **`start-local.command`** in Finder, or run `./start-local.command` from the project folder. It uses an installed Node runtime or the Codex app's bundled runtime and leaves the server running until Ctrl+C. Open the printed invitation URL in your browser.

For a fresh checkout:

Use Node.js 22.12+ and pnpm 11.25+ (or enable pnpm through Corepack).

```sh
cd "/Users/darshan/Documents/AA SavetheDate"
pnpm install
pnpm dev
```

Open **http://127.0.0.1:5173/** for the invitation. Open **http://127.0.0.1:5173/private** in the **same browser and origin** for the local couple preview. `localhost` and `127.0.0.1` have separate browser storage. Stop the server with Ctrl+C.

The local adapter is explicitly development-only. Wishes and reactions are acknowledged after an IndexedDB transaction commits, and remain in this browser across reloads. They are **not sent to the couple**, shared across devices, or backed by shared production storage. The private route is not linked from the invitation and now requires server-verified sign-in. Use made-up names/messages for testing.

## What to try

1. The supplied parrot loader plays on every entry for one 3-second authored cycle while artwork/fonts prepare. Hold the AA circle for **3 seconds**; its rounded progress fills the entire gap between the circles. Releasing early resets progress. Enter/Space still provides the accessible reveal alternative.
2. The circle expands into the date card in 600ms; the portrait stays in place. Every new visit, reload and return to the invitation starts at hold-to-reveal again after the parrot loader. Reveal state is never restored from browser storage; saved wishes and reactions remain intact.
3. **TAP AND HOLD TO REVEAL** follows a curved path below the AA circle. Four supplied hearts stay beside the portrait in both invitation states: static on entry, animated only while holding, and static after reveal. There are no heart accents elsewhere. The retained hearts occupy separate positions from the two celebration sprites. On the date card, **Tap to Celebrate** becomes **Keep Tapping** after the first reaction and stays that way for the visit. Every activation is recorded independently; the note button does not count as a reaction.
4. Enter a wish (up to 150 user-perceived characters, including emoji) and a name (up to 60). Close and reopen to check that the draft remains. Use the paper-plane send button to save it and see the supplied animated parrot thank-you state.
5. Visit `/private`. The default bowl view follows the supplied screenshot: monogram, heading, names, tabs, bowl and a clickable total with an arrow. The bowl has a device-independent cap of **120 emojis** (`src/private/bowlSample.ts`). At or below 120, it draws the actual counts. Above 120, it uses proportional integer quotas with largest-remainder rounding, while the total and full scrollable collection remain exact. Click the total for statistics and the full native vertical collection, without pagination buttons. The bowl refresh interval remains five minutes after a successful read. Wish cards are equal-sized regardless of message length; desktop uses exactly three columns × two rows (six cards when enough data exists), with horizontal scrolling to the rest. Mobile retains swipe/controls. No wish dates are displayed.

To test the intro again, simply reload the invitation. To clear **only this project's local preview data**, delete the IndexedDB database named `aa-save-the-date-local-preview-v1` in DevTools → Application/Storage. This clears local test reactions and wishes.

Both experiences use one fixed viewport with no page scrolling. The desktop private view has equal left/right halves: the left contains only the enlarged AA monogram, “All the love” and the couple names; tabs and all remaining content are on the right. Its monogram matches the guest pre-reveal monogram's displayed size on web. On phones, the private layout remains vertical with fixed tab geometry. The native wish dialog follows `VisualViewport.height` and `offsetTop`. Long unusual text can scroll inside its fixed card instead of changing the card size. The date announcement surface is separate: it wraps its contents with padding, without the previous excess top/bottom space.

## Validation

```sh
pnpm typecheck
pnpm test
pnpm build
pnpm preview
```

`pnpm preview` serves a production **visual** build at http://127.0.0.1:4173. It disables the local data adapter; private sign-in is available when server credentials are configured. Use `pnpm dev` to test saving wishes and reactions. No production/mock delivery is silently enabled.

Tests cover exact concurrent local counts, identical retry deduplication, payload conflicts, wish pagination, offline wish rejection, Unicode limits, two-slot reaction scheduling, snapshot timing, and theme validation/contrast. Desktop browser QA does not replace testing the native keyboard and hold gesture on real iOS/Android devices.

`pnpm dev:qa` starts an isolated browser-testing preview on port 5174 with a separate `-qa` IndexedDB database. Automated/browser verification data does not populate the normal preview on port 5173.

## Configuration and assets

- `src/shared/eventConfig.ts`: names, date, copy, asset paths, hold/morph/loading timing and bowl interval.
- `src/theme/defaultTheme.ts`: semantic palette and font IDs. `roseTheme` demonstrates an alternate palette. Pass it to `applyTheme` in `src/main.tsx` to try it; no component changes or editor UI are needed.
- `src/theme/fontCatalog.ts`: allowlisted, locally hosted font families.
- `src/data/contracts.ts`: repository boundary for phase 2's API adapter.
- `public/assets/`: all supplied images/SVGs, plus self-hosted fonts and their OFL licenses.
- `references/save-the-date-codex-spec-v1.1.md`: unchanged supplied implementation brief; see `docs/IMPLEMENTATION_PLAN.md` for this pass's scope.

The original portrait, monogram, heartbeat and parrot files are copied **unchanged** under stable descriptive names. The two PNGs have white backgrounds; CSS multiply blends them into the paper and slightly warms their rendered colors. The portrait outline uses a separate in-memory alpha mask, with a 6px gap and 1.5px line. `heartbeat-static.svg` is a derived copy of the supplied heartbeat SVG with its animation disabled; the original is mounted only during holding. The portrait and original supplied files are not redrawn or rewritten.

Five screen mockups, a paper texture and approved font files were not supplied. This build uses the brief's written composition, a lightweight procedural SVG grain, and **Great Vibes / Cormorant Garamond / Jost** as replaceable visual defaults. Font files are served locally with no external requests at runtime. Final visual matching remains pending the mockups and approved typography/texture.

## Phase 1 boundaries

The local adapter commits each tap independently using IndexedDB transactions. Failed local writes are retained in memory and can be retried while the page remains open; failed writes are **not guaranteed to survive closing the page**. This is not phase 2's durable, sealed-batch outbox, network backoff or server persistence. Browsers can clear local data and cannot guarantee survival of an immediately killed process.

No Cloudflare resources, D1 migrations, Access configuration, production backend, cross-device data, deployment, theme editor, RSVP, countdown or guest accounts are included in this phase. A production build refuses to save through the development adapter. The private build is not ready to collect real guest data.

Rollup uses its official WebAssembly distribution through the pnpm workspace override. This avoids native-addon signing problems with the Codex desktop app's bundled Node runtime. `pnpm-workspace.yaml` permits only the required esbuild install script.

For mobile testing on the same Wi-Fi, `pnpm dev:lan` exposes Vite on your LAN; open the printed Network URL on your phone. UUIDs use a cryptographic `getRandomValues` fallback when `randomUUID` is unavailable over local HTTP. Data on the phone remains separate from data in your desktop browser. Do not expose this unauthenticated local preview to the internet.

### Private access

`/private` now plays the mandatory parrot loader on every visit, then asks for a user ID and password. A successful server-verified login lasts eight hours in an HttpOnly, same-site cookie. Credentials live in ignored `.env` values `PRIVATE_USER_ID` and `PRIVATE_PASSWORD`; copy `.env.example` and fill these on a new machine. These values must never use the `VITE_` prefix. The supplied local credentials are already configured on this machine and are intentionally excluded from Git.

For deployment, run `pnpm build` followed by `pnpm start` behind an HTTPS reverse proxy, with the same server environment values. Set `NODE_ENV=production` for Secure cookies and `PORT` if required. `pnpm preview` also supports the authentication endpoints. A static-only host cannot perform this server-side login. Sessions reset when the server restarts. Reactions and wishes still use the existing browser-local preview repository; this change does not introduce shared production storage.
