# Phased implementation plan

The user's request is to implement the supplied brief in phases, present a plan first, and deliver a locally testable version first. The attached specification is an implementation reference, not an instruction to publish now or complete every production phase in this pass.

## Phase 1 — local experience

- React + TypeScript + Vite, semantic theme tokens and a curated font catalog.
- Preserve/copy supplied production assets and keep event content in one configuration.
- Stable portrait with a separated silhouette outline; concentric AA control with curved uppercase instructions and a rounded gap-width progress ring.
- Pointer hold cancellation, keyboard access and measured circle-to-card morph. The visible no-hold shortcut was removed at the user's request.
- At most two reaction sprites, with counting independent of decorative feedback.
- Native wish dialog with Unicode limits, focus handling, retained in-visit draft and actual local commit acknowledgement.
- Mandatory supplied parrot intro loader and animated parrot for successful wishes, reduced-motion support and a back action.
- One-viewport guest/private canvases, keyboard-aware compact composer with paper-plane send icon, and side-by-side desktop compositions.
- Explicitly development-only IndexedDB repository and local couple preview.
- Snapshot bowl with a five-minute successful-read cadence, exact local counts, paged logical collection and paged plain-text wishes.
- Unit/integration checks, browser inspection, setup instructions and known gaps.

## Phase 2 — durable backend and private access

- Cloudflare Worker APIs and D1 migrations; server-derived event ID.
- Immutable, idempotent reaction batches and atomic aggregate trigger.
- Transactional IndexedDB outbox, sealed batches, tab ownership/recovery, retries/backoff and honest unsynced status.
- Shared request schemas, same-origin checks, request limits and abuse controls.
- Retry-safe durable wishes and stable server-side cursor pagination.
- Cloudflare Access allowlist, verified signed assertions and fail-closed private routing on every hostname.
- Real cross-device bowl snapshots; preserve five-minute cadence and no live updates.

## Phase 3 — refinement and release

- Compare all five original mockups and approve font/texture choices.
- Replace white-background PNGs with transparent originals if available.
- Real iOS Safari/Android Chrome keyboard, touch, zoom, safe-area and reduced-motion checks.
- Performance measurements and stress tests at 0/100/1,000+ reactions.
- Staging database and authentication verification, current free-tier budget checks, production setup and deployment when requested.
- Document backup/retention decisions.

## Proposed defaults used in phase 1

3-second hold; 600ms morph; fresh intro on every visit; latest-wins two-slot feedback; required name, 60-character name/150-character wish; optional back-from-thanks action; five-minute bowl snapshots; a 120-emoji proportional bowl cap with every exact ordinal accessible in the vertical collection. Private layout follows the supplied bowl reference and later user requests.

## User-requested responsive revision

The latest request overrides the original brief's scrolling fallback, curved hold labels and visible no-hold alternative. The guest experience now fits a fixed viewport. The existing 3-second parrot animation is a mandatory entry loader. The compact composer tracks the visual viewport above the keyboard; desktop and wide landscape layouts use two columns. Celebration copy changes from “Tap to Celebrate” to “Keep Tapping” after the first accepted reaction.

The subsequent hold/private revision replaces the straight hold label with an uppercase curved instruction, rounds progress ends, adds the supplied heartbeat accents during holding, and outlines the portrait with a gap. The private default view now matches the supplied screenshot; its total opens secondary details, and wishes are a date-free horizontal carousel. Both private tabs remain within a single viewport, with heading/navigation on the left on desktop. These user requests supersede the older straight-label and vertical-wishes defaults above.

The latest browsing revision removes reveal persistence entirely, keeps header/navigation geometry identical between tabs, uses natural-height wish cards, adds a multi-row horizontal desktop wish board, and replaces emotion collection pages with a native vertical scroller. Mobile wishes retain swipe and arrow navigation. Desktop aims for six or nine visible cards when enough wishes and viewport space are available.

The subsequent bowl/layout revision supersedes those natural-height/variable-row choices: wish cards now share one responsive size and desktop shows exactly six in a 3×2 grid. The private desktop view uses equal halves, with branding only on the left and tabs/content on the right. The date card wraps its content, the hold instruction is below the circle, and the pointer hold lasts 3 seconds. Four portrait-only hearts are static except during holding and remain on the revealed date. Bowl visuals cap at 120 on every device, showing exact counts below that threshold and a largest-remainder proportional sample above it.
