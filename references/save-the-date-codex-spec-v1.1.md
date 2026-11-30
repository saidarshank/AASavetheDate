# Save the Date — Product, UX & Technical Implementation Specification

**Version:** 1.1 · **Status:** Ready for implementation planning · **Date:** 1 December 2026  
**Audience:** Codex / implementation engineer  
**Target:** A mobile-first wedding microsite and a private couple-facing companion experience.

> Build the experience described here, not a generic wedding invitation template. The five supplied mockups are the source of truth for the receiver-facing visual composition. Explicit requirements in this document override details in those mockups where noted. Timing values, technical choices, and the private-page layout marked as proposed are implementation defaults, not additional approved visual designs.

## 1. Product idea and scope

A small, personal and interactive Save the Date experience for Anjana & Aravindh, featuring their childhood imagery. The recipient holds a circular monogram control to reveal the wedding date, celebrates by tapping reaction emojis, and optionally sends a short handwritten-style sentiment (plain text input, not a handwriting animation). The couple can privately revisit the accumulated love as a visual **Bowl of Emotions** and read the messages.

The visual experience should feel like a single illustrated stationery card that transforms in place, rather than a sequence of separate web pages. Keep the childhood portrait as the emotional anchor. No unnecessary navigation, marketing UI, or complex registration flow for invitees.

### Confirmed requirements

- Couple names as shown: **Anjana & Aravindh**; wedding date: **19 May 2027** (`2027-05-19`, display `19 . 05 . 2027`). Keep these as configurable event content, not hardcoded in multiple components.
- Five receiver-facing visual states: hold-to-reveal, revealed date, reaction feedback, wish composer, thank-you screen.
- First screen includes the AA monogram inside two circular layers; the circle outline must not intersect the curved labels.
- Keep the upper portrait layer stable while the lower composition transforms from circular control to announcement card. Reaction animations live on a separate overlay.
- At most two visible reaction emojis at any instant; provide ongoing feedback while the guest is tapping. Do not replay a hundred visual particles when a guest taps a hundred times.
- Every accepted tap counts independently; repeated taps of the same emoji are intentional. No single-reaction-per-user rule.
- Wish message limit: **150 characters**, with a name field and submit checkmark.
- Wish composer animates in as a pop-up; use the native mobile keyboard.
- Final thank-you state uses the supplied parrot/lotus animated SVG, not a newly drawn replacement.
- Public receiver experience and authenticated private couple experience; the latter includes the Bowl of Emotions and written wishes. The Bowl of Emotions is intentionally not live: load a snapshot on entry and refresh in delayed batches, with a configurable 5-minute default interval.
- Future Settings feature allows the bride to select a color palette and fonts without modifying components or redeploying for each choice. Implement the design-system foundation now; settings UI and persistent editing are later-phase work.
- Favor a Cloudflare free-tier deployment, with persistent cross-device data.

### Out of scope (do not implement)

- Envelope-opening animation or envelope assets.
- Marvel/comic intro, unrelated silhouettes, cricket batsman, lungi/oar illustrations, and their associated styles.
- Handwritten lettering/path reveal, sequential alphabet or ampersand drawing animation.
- Guest accounts, RSVP, venue/map, countdown, calendar integrations, gift registry, music, email notifications, or photo galleries unless separately requested.
- Theme editor UI, theme publishing API, and database-backed theme configuration in the initial release.

## 2. Reference assets and visual authority

Attach the original files to the Codex task or place them under `references/receiver/`. They are 1152 × 2048 (9:16) mockups, not production screenshots to be rendered as full-page images.

| Reference | Purpose | Production interpretation |
| --- | --- | --- |
| `1.png` | Initial hold-to-reveal state | Stable portrait, script title, subtitle, concentric circles with curved instructions and the actual AA asset |
| `2.png` | Revealed date | Same portrait; peach rounded rectangular announcement panel with event copy and action tray |
| `3.png` | Celebration feedback | Same as screen 2, with two reaction particles above/beside portrait; not a separate page |
| `4.png` | Write a wish | Animated peach overlay card, large message area, name field, circular checkmark; native keyboard |
| `5.png` | Thank-you | Paper texture, centered green parrot/pink lotus artwork with surrounding thank-you copy |

Use original isolated artwork, not cutouts extracted from these flattened mockups if production assets are available. The first mockup has an empty peach disc; the requested AA monogram must be placed in it using the supplied asset. The actual monogram file, isolated childhood portrait, paper texture, fonts and parrot SVG are not included with this specification; request or locate them in the repository before final visual sign-off. Do not redraw the couple, invent a monogram, or permanently use a screenshot as the UI. Temporary placeholders must be clearly named and replaceable.

Suggested asset manifest:

```text
public/assets/
  images/childhood-couple.webp       # transparent cutout, supplied
  images/paper-texture.webp          # repeatable/subtle texture, supplied
  marks/aa-monogram.svg              # supplied, theme-compatible if possible
  marks/parrot-lotus.svg             # supplied animated SVG
  marks/heartbeat.svg                # optional existing asset, if supplied
  fonts/display.woff2
  fonts/body.woff2
  fonts/date.woff2
  reactions/                         # optional licensed consistent emoji artwork
references/receiver/1.png ... 5.png
```

Use a consistent emoji rendering approach (native emoji is acceptable initially; approved local artwork if exact cross-device appearance is needed). Retain the green parrot and pink lotus in the default theme. Do not alter the childhood portrait's composition or coloring to accommodate future themes.

## 3. Experience map and state machine

```mermaid
stateDiagram-v2
    [*] --> Loading
    Loading --> Intro
    Intro --> Holding: pointer down / accessible hold start
    Holding --> Intro: release early / cancel
    Holding --> Revealing: threshold reached
    Revealing --> Revealed: morph finished
    Revealed --> Revealed: reaction tapped / feedback active
    Revealed --> Composing: note icon tapped
    Composing --> Revealed: dismiss / cancel
    Composing --> Submitting: valid name and message
    Submitting --> Composing: failed / offline, retain draft
    Submitting --> ThankYou: server acknowledgement
    ThankYou --> Revealed: optional back action
```

Implement as a single public route `/`, with internal UI states. No navigation or page reload between reference screens. Keep a persistent React tree for the paper background, portrait stage, and lower morph surface. `reactionActive` is an independent substate/overlay; screen 3 is not a route. The initial loader (if used while assets actually load) and final thank-you reuse the same parrot artwork but have different copy and purpose. The final screen is a success state, not a perpetual loading state.

**Important distinction:** the fixed upper layer applies to the invitation states (1–3) and remains mounted behind the composer (4). The final reference (5) deliberately replaces the portrait with the centered parrot thank-you composition. This is the explicit exception to upper-layer persistence; don't show the portrait on the final screen unless requested later.

Recommended refresh behavior (not yet approved): store `revealed=true` in sessionStorage once the reveal completes; refreshing in the same tab restores the revealed date, while a fresh visit starts from the intro. Persist unsent tap batches independently from reveal state. Do not make the date inaccessible without JavaScript interaction: offer an accessible reveal alternative.

## 4. Receiver visual design system

### 4.1 Composition and hierarchy

- Warm ivory paper with visible, restrained watercolor/parchment texture across all states. Keep the same background asset and coordinate system; avoid changing the texture when the card morphs.
- Terracotta text, pale warm peach surfaces, fine muted peach borders. No unrelated gradients, glassmorphism, floating navigation or extra ornamental UI.
- Elegant high-contrast calligraphic display face for `Save the Date` and the names; high-contrast serif for the date; simple readable sans serif for the subtitles, controls, and form.
- Center-aligned composition. Use the top approximately 44% of a 9:16 reference viewport for breathing room and portrait; the remaining area is for the changing lower content. At 390 CSS px wide the 1152 px reference scales to roughly 0.339; treat this as a layout guide, not a fixed screenshot scaling strategy.
- Use a single portrait stage with a consistent image width, aspect ratio, position and bottom edge across screens 1–3. The actual visible portrait spans roughly 19–81% of reference width and 12–44% of reference height. Reserve intrinsic aspect ratio before load. Do not re-center the portrait after revealing the date or reacting.
- Screen 2 announcement container spans about 86% of reference width, with large soft corners and generous internal breathing room. Preserve its relation to the portrait. Use responsive size constraints rather than hard-coded 1152-pixel measurements.
- Desktop/tablet: centered portrait-oriented composition, suggested maximum content width 480–520px, full-viewport matching paper background. No desktop-specific dashboard around the guest invitation.
- Use `min-height: 100svh`, with `dvh`/VisualViewport awareness for the composer. Respect iOS safe areas. On short screens and zoomed text allow vertical scroll rather than clip controls or date. Do not force `overflow:hidden` on the whole document.
- Buttons need at least 44×44 CSS px practical touch targets. Do not use fixed image text for interactive labels; render selectable/accessibility-friendly text, except the provided monogram artwork.

### 4.2 Persistent layers

```text
ReceiverShell
  PaperBackground                       # persistent
  InvitationStage                       # persistent until success
    PortraitStage                       # mounted once, stable geometry
      ChildhoodPortrait
      ReactionOverlay                   # absolute, pointer-events:none
    LowerStage
      MorphSurface                      # same logical shared element
      IntroContent | AnnouncementContent
  WishDialog                            # fixed overlay, independent of stage
  ThankYouStage                         # appears after wish success
```

Do not conditionally mount/unmount the portrait when the bottom state changes. Overlay reactions may overlap the free area above/between the children, but never hide faces or change the portrait's layout. The composer may blur the stage behind it; this is not a repositioning of the portrait. The final thank-you state fades out the invitation stage intentionally.

## 5. Screen-by-screen behavior

### Screen 1 — Hold to reveal (`1.png`)

- Above the interaction: the fixed childhood portrait.
- Lower stack: `Save the Date`, `For the Wedding of`, circular AA monogram control.
- Outer circle: fine terracotta/peach border with translucent pale peach fill; inner disc: stronger peach. Both become part of the shared morph.
- Curved instruction labels: `TAP AND HOLD` on top and `TO REVEAL` on bottom. **Never allow the outer border to cut through the letters.** Use separate SVG text paths or position curved text in a ring beyond the border. Reserve a dedicated 8–12px visual gap from stroke to glyph edges at mobile scale. Account for baseline, font ascenders/descenders, stroke thickness and the bottom arc direction; text must read upright. Keep paths and circle independent so font changes can be accommodated. If a long label or larger font would collide, widen the ring/offset the path or use accessible straight text, not clipping or paper-colored patches over letters.
- AA monogram centered in the inner circle. Use the existing heartbeat SVG only if it is the appropriate supplied asset; no new lettering animation.
- Proposed interaction: hold for 900ms (configurable). Show visible progress immediately (e.g., a separate progress arc or inner disc expansion). The outer decorative stroke need not double as the progress arc. Use elapsed time via `performance.now()` and `requestAnimationFrame`, not a frame-count-based timer.
- On early release, pointer cancellation, lost capture, window blur, or gesture interruption: stop progress and return smoothly to idle. On threshold, fire exactly once, release capture safely and suppress the subsequent click from causing another action. Use Pointer Events for touch/mouse/pen; apply `touch-action: none` only to the hold control, not the entire site. Disable selection/context menu only within that control where needed.
- Provide an accessible alternative: a keyboard-operable reveal action (Enter/Space) and a visible or discoverable no-hold action for users who cannot sustain a press. Respect reduced motion. Do not rely on haptic feedback; optional short vibration only where supported.

### Transition 1 → 2 — the key shared-element morph

The circle background and inner peach disc are the starting geometry of the announcement container, not merely adjacent decorations to fade out. Preserve visual continuity:

1. At successful hold, fade out the curved instruction text, intro title/subtitle and monogram (100–180ms proposed). Disable duplicate activation.
2. Measure the actual start and target bounding rectangles relative to the same lower stage. Use a layout animation (FLIP or Motion layout/shared layout) with one persistent surface, transitioning width, height, position and corner radius from circular to soft rounded rectangle.
3. Expand the inner disc and outer circle into the announcement surface: the outer layer becomes the border/translucent panel; inner peach fill broadens and softens into the panel background. Animate opacity as necessary but avoid leaving an orphan circle. The emoji tray is new content that fades/slides in after expansion, not a second full-screen transition.
4. Fade in the panel contents as it approaches its target size. Keep text unscaled (no stretched/distorted glyphs); animate inner content separately from the morph geometry.
5. Final result matches screen 2 with the exact same portrait geometry as screen 1. No scroll jump. Suggested duration 500–650ms total, ease-out or a well-damped spring without excessive overshoot.

Implementation note: Motion shared layout can use transform-based projection; if scaling border radii or nested content causes distortion, animate the surface via measured CSS geometry/FLIP and render text in a non-scaled sibling. Recompute target when viewport/font metrics change; do not measure a hidden zero-size element. Under reduced motion, replace the shape animation with a short crossfade/instant state change.

### Screen 2 — Wedding date revealed (`2.png`)

Display, in this order:

```text
The Beginning of
Anjana & Aravindh
From
19 . 05 . 2027

CELEBRATE WITH US
❤️   🥂   😍   🥳   📝
```

- Peach tinted rounded panel with fine border, same warm paper visible through/around it as in the reference. Date is the strongest type hierarchy (large serif, soft warm glow/shadow in reference; keep it restrained for readability).
- Bottom action tray is one rounded solid peach pill with five equally spaced touch targets. First four are reactions; fifth (note) opens the composer and is **not** an emoji reaction. Do not increment a reaction counter when the note icon is tapped.
- No guest-visible totals required. No name prompt for reactions. Buttons should feel immediate and remain tappable during animations and background network requests.
- Prefer `CELEBRATE WITH US` at rest and `TAP TO CELEBRATE` during active reaction feedback to reflect screens 2/3. This label behavior is a proposed interpretation; use one configurable string if product owner prefers consistency.

### Screen 3 — Reaction feedback (`3.png`)

- Same layout as screen 2; only a decorative layer changes. Reference shows two heart emojis near the upper portrait area (one larger than the other).
- Animate emojis in a playful but restrained manner: small scale-in, soft pulse/float, fade-out. Keep no more than two visible reaction sprites at any moment, including exiting sprites.
- Use the tapped emoji type, not hearts for every reaction. Rapid mixed taps should show recent reaction types. During sustained tapping, keep the two slots pulsing so guests see continuous feedback without waiting for the entire animation queue.
- Provide a small press-scale on the tapped tray button every time. Animation throttling must never throttle capture of valid taps. Do not also add extra floating particles or confetti (would undermine the two-sprite rule).
- See section 6 for the bounded visual scheduler and independent data pipeline.

### Screen 4 — Wish composer pop-up (`4.png`)

- Open on note-icon tap with an animated overlay. Keep the invitation mounted behind it and blur/dim the backdrop subtly, as in the reference.
- Suggested enter: 220–300ms opacity + slight upward translation/scale from ~0.95; exit: 150–200ms. Use a real modal dialog semantics and focus management. The portrait may be seen softly behind the overlay as shown; never put a sharp duplicate portrait over typed text.
- Peach translucent panel, rounded border, large textarea with fine rounded border. Placeholder/prompt from mockup: `We would like all your love` (copy can be adjusted in config, not in code). Name field below, circular peach submit button with white checkmark. Add an unobtrusive 0/150 character counter and a discreet close/back affordance (proposed for usability; not in mockup).
- Native textarea and native keyboard, **not the drawn keyboard shown in the mockup**. Focus the textarea when dialog opens when supported; on iOS ensure focus is initiated within the actual user gesture or allow a second explicit focus tap. Keep the input, name and submit control above the keyboard using safe-area padding and VisualViewport/dvh where necessary. Scroll inside the dialog on smaller screens.
- 150-character maximum, counted as user-perceived grapheme clusters (`Intl.Segmenter` with a tested fallback). Use the same count semantics client/server; don't set HTML `maxlength=150` if it would enforce UTF-16 units instead of graphemes. Handle paste and IME composition safely; do not cut surrogate pairs/ZWJ sequences or reject intermediate IME input. Also impose a reasonable byte/code-unit safety bound on the API (e.g. 4 KiB UTF-8 for the message).
- Require a non-empty trimmed message and name (proposed name rule: max 60 graphemes, international characters accepted). Name is not collected for reactions. No guest email/phone required.
- Preserve draft on dismissal within the visit and on network error. Disable submit while in flight. Keep the same request ID if retrying unchanged content; edits after a definitive rejection can create a new ID. On ambiguous timeout, resolve the prior request before allowing a conflicting edited submission. Avoid duplicate wishes.
- Only show thank-you after the API confirms that the wish was durably accepted. Offline: show a brief retry message, retain draft, allow retry; do not fake success.
- Escape, back affordance and backdrop dismissal should work when not submitting. Restore focus to note button on dismiss. Support reduced motion and a polite accessible status announcement. Do not allow background reaction taps while the modal is open.

### Screen 5 — Thank-you / parrot (`5.png`)

- On accepted wish, fade out the composer and invitation stage; show centered supplied SVG parrot resting on lotus, green parrot and pink lotus by default.
- Curved text above: `THANK YOU FOR YOUR WISHES`. Curved text below: `WE’LL TAKE THIS TO THEM`. Use the approved supplied SVG if the lettering is included, otherwise independent text paths with semantic text alternatives and appropriate spacing.
- This is a final success state, not an indefinite server-loading indication. Play the existing SVG animation according to its authored timing; do not invent a new path or redraw the bird. If animated continuously, provide reduced-motion static rendering. Decorative assets should not be announced repeatedly by assistive technology.
- Proposed optional subtle `Back to the date` action, separate from the artwork, to let guests revisit the announcement or keep celebrating. If the owner wants an exact terminal screen, omit the visible action and ensure browser/revisit behavior remains sensible.
- Reaction-only guests need not be forced through the wish or thank-you screens; they can simply leave after celebrating.

## 6. Reaction architecture — bounded visuals, exact data

### 6.1 Reaction taxonomy

| Stable ID | Display | Meaning |
| --- | --- | --- |
| `heart` | ❤️ | Love |
| `cheers` | 🥂 | Cheers |
| `heart_eyes` | 😍 | Adoration |
| `party` | 🥳 | Celebration |

`note` (📝) is a UI action only. Use stable IDs in API/storage regardless of emoji artwork, font or theme.

### 6.2 Visual scheduler (no unbounded animation queue)

Separate three concerns: **input capture**, **visual feedback**, **delivery to backend**. Never await the server or visual animation before registering another tap.

Maintain exactly two visual slots A/B. Use a small latest-wins buffer (max two pending visual events, dropping the oldest visual event when full). A slot is occupied until its exiting animation completes, or is explicitly replaced without a crossfade that would create a third visible sprite. Suggested scheduler:

- Every tap increments the relevant data counter synchronously and triggers the tray press feedback.
- If a slot is free, animate that emoji into it immediately. If both occupied, coalesce recent visual events into the bounded pending buffer. Duplicate recent types need not occupy a new buffer entry; refresh the ongoing pulse instead.
- At a cadence of ~250–350ms while taps continue, update one slot in round-robin order to the newest unrepresented tap type, using a short fade-out followed by replacement/fade-in in the same slot. If the same type repeats, pulse the existing sprites instead of restarting an entrance animation on every tap.
- While `now - lastTapAt < 450ms`, maintain a gentle pulsing animation on the visible pair. Alternate phase and scale (e.g., 0.9–1.1) to resemble the two-heart reference. Use the actual recent types; hearts are not a forced default.
- After the quiet threshold, discard stale visual buffer entries and fade the occupied slots away within ~600–900ms. A new tap during fade can reactivate the same slots. No delayed replay of older taps.
- Do not maintain 100 DOM nodes/timers for 100 taps. Prefer a single rAF/CSS animation scheduler and two stable sprite elements. Refs/controller store avoids React re-rendering the entire page for every animation frame.
- On visibility change, pause decoration or clear slots; on resume start from idle. Data outbox is unaffected. Reduced motion: short opacity changes/static pair instead of bouncing.

```ts
function onReactionTap(type: ReactionId) {
  reactionOutbox.record(type); // count every accepted intentional tap
  visualController.offer(type, performance.now()); // bounded latest-wins
  pressFeedback(type); // local, immediate
}
```

Use a single activation event (e.g., button `onClick` for pointer and keyboard). Do not count both `pointerdown` and synthetic click for one gesture. Holding an emoji does not auto-repeat unless separately requested.

### 6.3 Data delivery / outbox

- Maintain per-type integer counts in an active batch; one batch may contain many repeated and mixed taps. Each batch has a unique random UUID created before its first tap.
- Persist locally (recommended IndexedDB, with an in-memory mirror; record increments transactionally as they occur, not only at network flush). Keep storage transactions serialized; if persistence is unavailable, use in-memory fallback and disclose inability to guarantee retention. Avoid writing sensitive message drafts to reaction storage.
- Active batches are mutable only before sealing. On 600ms inactivity, every 4–5s during continuous taps, or at 250 taps (proposed parameters), seal the current batch and open a new UUID for subsequent taps. Persist the sealed status before sending. Never mutate a sealed payload or reuse its UUID with different counts.
- Store a browser installation/session random ID only as needed for outbox bookkeeping/rate limits; it is not a guest identity. Each tab creates its own batch IDs; recover stale active batches only after a lease or tab-ownership check (e.g., Web Locks plus heartbeat/expiry). Multiple tabs may safely retry the same immutable sealed record because the server is idempotent. Do not merge or delete other tabs' active records.
- Send only sealed batches using same-origin `fetch`. One in-flight sender per tab; cap concurrency. On acknowledgement remove the exact persisted record. A timeout may mean the server committed, so retry the same ID unchanged. Backoff with jitter (1s, 2s, 4s, up to 60s); respect `Retry-After`. Do not retry permanently invalid payloads forever; retain and flag them for recovery/diagnostics.
- On `visibilitychange` to hidden or `pagehide`, seal/persist and attempt small `fetch(..., { keepalive: true })` delivery; if using `sendBeacon`, it is best effort and does not confirm receipt, so retain until a later acknowledged retry. Test body limits and mobile browser behavior. Do not rely on unload events or service workers for guaranteed delivery.
- Recover pending work on next visit, network reconnect and foreground. Keep the outbox independent of current UI state; opening the composer or thank-you must not reset it. Bounded local queue policy must not silently discard taps. If storage is full or a safety threshold is reached, report unsynced state rather than claiming counts are saved.
- Optional discreet status only on prolonged failure (`Reactions will sync when you're back online`); don't display an intrusive toast per tap.

**Guarantee boundary:** animation can intentionally skip visual events; persisted data must not. Server-acknowledged batches are exact and retries count once. No browser can guarantee delivery of a tap if the page is immediately killed, local storage is unavailable/cleared, or a guest never reconnects. Document this limitation instead of promising impossible exactly-once end-to-end delivery.

### Example

A guest taps heart 100 times in ten seconds. The screen displays at most two hearts pulsing, and settles shortly after the last tap. The outbox might send three batches of 35, 40 and 25 hearts. The private bowl shows 100 logical hearts, not 2 or 3, once the next successful snapshot includes all three batches. If batch 2 is retried after a timeout, it still contributes exactly 40, not 80.

## 7. Private couple-facing experience

This is a separate authenticated view, not exposed to guests. No detailed private-screen mockup has been supplied; the following is a proposed minimal implementation that satisfies the prior product concept. Do not spend time inventing elaborate dashboards before the receiver experience is complete.

### Routes and authentication

- `/` — public invitation.
- `/private` — private landing with Bowl of Emotions and Wishes sections/tabs.
- `/private/settings` — reserved for future theme editor; not linked/implemented in MVP.
- `/api/private/*` — authenticated endpoints. Never expose guest names/messages or aggregate counts in a public asset, bootstrap or API response.
- Preferred: Cloudflare Access email allowlist (the bride and authorized partner/owner only), using OTP or configured identity provider. Configure protection for both exact and nested private page/API paths and verify Access identity/token in the Worker on protected requests. An alternative is a separate private hostname protected end-to-end by Access. Disable unintended production/preview hostnames or protect them equivalently; fail closed if auth config is missing. Do not ship a client-side shared password or rely on an unlisted URL.
- Use a single public invitation link, no invitee login. Private URLs should have noindex and `Cache-Control: private, no-store` for HTML and API responses. Avoid persisting private payloads in client storage.

### Bowl of Emotions

- A visual bowl containing the accumulated reaction collection; every tap is one logical emoji. For example, 100 hearts = 100 hearts, 200 cheers = 200 cheers. Reconstruct from server counts rather than storing images or one database row per tap.
- Proposed MVP: a bowl silhouette with clipped canvas-rendered emoji sprites, naturally arranged in layers. Use deterministic seeded placement based on event ID, type and logical ordinal so refreshes do not produce a chaotic entirely different arrangement. Show exact total and optional breakdown by type; textual summary accessible to screen readers.
- For moderate volumes render one instance per tap; do not represent all hearts as a single heart icon without the agreed visual metaphor. For large volumes, all logical items must remain represented in the data and accessible by a paged/scrollable collection view that renders each ordinal when visited. The bowl viewport may use a capped visible population (e.g., 400–800 sprites, benchmark first), stable sampling/stacking, and an honest total/overflow label, because unlimited simultaneously visible DOM or canvas bodies will degrade mobile performance. This large-volume fallback is a proposed design decision; get owner approval if they require every emoji simultaneously visible in the bowl.
- Canvas 2D with device-pixel-ratio cap and pre-rendered emoji atlas is sufficient for MVP. CSS/SVG bowl mask or canvas clipping; no per-emoji React DOM nodes at large scale. Optional simple falling animation for newly received counts, capped at a small number, not a replay of all previous taps. Physics engine is not needed unless a later design calls for true collisions.
- **Delayed snapshot loading (confirmed non-real-time behavior).** Fetch the current authoritative reaction totals once when the private bowl is first opened. Hold that snapshot unchanged and refresh it in batches at a configurable interval (`BOWL_REFRESH_INTERVAL_MS = 300_000`, proposed default: 5 minutes). Do not fetch on individual guest taps, use WebSockets/SSE, or poll every few seconds. Guest reaction ingestion and durable counting continue independently; do not delay or buffer database writes solely for the bowl.
- Start the next refresh interval from the last successful snapshot fetch. While the bowl is visible, fetch only when the interval has elapsed; skip overlapping requests. Pause automatic requests when hidden or unmounted. On returning to the bowl or foregrounding the tab, refresh only if the snapshot is due; otherwise retain the existing snapshot. A full page reload or a new private session can fetch a fresh initial snapshot. No dedicated manual refresh button is required for MVP.
- Apply the new snapshot atomically: counts, total, canvas population and overflow label must all reflect the same response. Reconcile from authoritative cumulative counts, never from visual animation events. If animating the increment, use a small capped batch animation; all logical additions still count. Show a discreet `Last updated` time based on the response `asOf`. On failure, retain the last successful snapshot and retry with bounded backoff while visible; do not reset counts or create a tight polling loop.
- This is a delayed **refresh cadence**, not a guaranteed minimum age for every reaction: opening/reloading the private page can show recently accepted taps. The proposed 5-minute interval may be tuned in configuration. No scheduled Worker, extra snapshot table, or artificial loading spinner is required. Written wishes and public reaction animations are unaffected.
- Empty state: an empty bowl with a simple message that reactions will appear here. Handle loading/error independently from wishes; preserve last known numbers with a stale indicator if refresh fails.

### Written wishes

- List received messages with guest-provided name, plain text message, and received date/time (Asia/Kolkata display; timestamps stored UTC). Latest first. Paginate (e.g., 30 per page) via stable timestamp + ID cursor.
- Show loading, empty and failure states. No public wish wall or automatic sharing. Render as text, not HTML. Optional export/download later, not required for MVP.
- Private view may share theme tokens with guest experience, but private administrative controls must remain legible even under decorative guest palettes.

## 8. Theme architecture — implement now, editing UI later

The bride should eventually be able to change the palette and fonts from the private website. The key architectural decision is that the guest UI consumes semantic design tokens, not individual hex values or component-specific font settings. Do not build the settings editor now; make it a configuration-only change later.

### 8.1 Token layers

1. **Primitive values**: palette colors, font asset catalog, spacing scale, easing and duration values.
2. **Semantic tokens**: paper, text, accent, surfaces, outline, input, focus and typography roles. Components consume these.
3. **Component rules**: sizing, layout, borders, motion and composition. These reference semantic tokens, never literal theme colors or arbitrary font family declarations.

Suggested default tokens (approximate reference-derived choices, not exact approved color sampling):

```css
:root {
  --color-paper: #F5EDE4;
  --color-ink: #A3442D;
  --color-accent: #B34F34;
  --color-panel: #F9D8CA;
  --color-panel-alpha: 0.55;
  --color-outline: #D7A997;
  --color-disc: #FFC5B0;
  --color-tray: #FFC5B0;
  --color-submit: #A34A34;
  --color-on-submit: #FFFFFF;
  --color-input: #934029;
  --color-muted: #85584B;
  --color-focus: #75301F;
  --color-error: #A12C25;
  --color-parrot: #54834B;
  --color-lotus: #D65B91;
  --font-display: 'Wedding Display', Georgia, serif;
  --font-date: 'Wedding Date', Georgia, serif;
  --font-body: 'Wedding Body', system-ui, sans-serif;
  --radius-card: clamp(24px, 7vw, 36px);
  --radius-pill: 999px;
  --motion-morph-ms: 600ms;
  --motion-dialog-ms: 250ms;
  --motion-feedback-ms: 300ms;
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
}
```

The displayed palette values should be adjusted against the original assets and validated for contrast. Use transparent fills or `color-mix()` with an explicit fallback where needed, not opacity on an entire container (would fade text too). Keep font size/line height rules separate from family selection. Avoid making decorative parrot/lotus colors follow unrelated text colors; these are dedicated artwork tokens only if the existing SVG supports them, otherwise keep supplied artwork unchanged. Native emoji colors and the original portrait are not theme-controlled.

### 8.2 Typed theme contract

```ts
type FontId = string; // validated against a curated local catalog

type ThemeConfig = {
  schemaVersion: 1;
  palette: {
    paper: string; ink: string; accent: string;
    panel: string; panelAlpha: number; outline: string;
    disc: string; tray: string;
    submit: string; onSubmit: string; input: string;
    muted: string; focus: string; error: string;
  };
  typography: {
    displayFontId: FontId;
    dateFontId: FontId;
    bodyFontId: FontId;
  };
};
```

- `defaultTheme.ts` is the initial source of truth. Generate/apply its semantic CSS variables centrally; avoid maintaining conflicting hardcoded CSS and JS defaults. Build-time initial token CSS is allowed to prevent first-paint flashing.
- `fontCatalog.ts` maps approved font IDs to locally hosted licensed WOFF2 files, CSS families, fallbacks, weights, metrics and supported scripts. No user-supplied remote URL or raw CSS. Allow three roles, not one family forced across every text element.
- `validateTheme(config)` performs schema/version checks, full color validation (e.g., six-digit hex only), alpha range checks, font allowlist checks and contrast tests. Reject unknown fields and untrusted CSS strings. Escape or avoid embedding untrusted values into HTML; use a fixed map of validated property values.
- `applyTheme(config, rootElement)` sets only known CSS properties. Support a scoped root for future live preview without changing the published page. Components use the same token names in both public and private UI.
- `ThemeProvider` / `ThemeRepository` abstraction: `getPublishedTheme()` initially returns the bundled default. It can later read a cached public API response or server bootstrap. If fetch/validation fails, use the last known valid theme or default, never a partially applied palette.
- Font changes must trigger remeasurement of curved text, hold control, announcement content and the morph target. Ensure names/date do not clip or stretch across supported phone sizes; long text wraps predictably. Use `document.fonts.ready` and ResizeObserver selectively; do not indefinitely block the experience for fonts.
- Use WCAG AA contrast for body/UI text, focus indication, and readable controls (4.5:1 ordinary text; 3:1 large text and relevant non-text UI). Check against the composited surface including texture/translucency, not just raw color tokens. Decorative illustration borders may be subtle; actionable boundaries must remain perceptible.
- Respect `prefers-reduced-motion` independently of theme. Do not allow theme editing to affect data, reaction IDs, hold behavior, layout structure or security settings.

### 8.3 Future private Settings implementation (do not build in MVP)

- Private route `/private/settings`: preset palette cards, curated font choices with live samples (`Save the Date`, couple names, date, body text); optionally custom colors in a later iteration.
- Offer guest-screen preview using the same production components with isolated test data and scoped theme variables. Switching preview themes must not record real reactions or wishes.
- Use Draft → Preview → Publish, with reset to defaults and cancel unsaved edits. No changes go live before explicit publish. Store versioned validated settings in D1, e.g. singleton theme document with published version, updated UTC time and authenticated editor. Consider version history/rollback after MVP.
- Future endpoints: public read-only `GET /api/theme` (only validated published appearance, no private data); protected `GET /api/private/theme`, `PUT /api/private/theme` with optimistic revision checks. Invalidate or revalidate cached published theme on change. Public clients can apply on next load; no need for real-time theme changes mid-reveal.
- Use allowlisted authenticated editor permissions for bride/authorized owner; never trust client role claims. Consider preview mobile sizes and contrast checks before publish.
- Acceptance criterion now: changing the bundled theme config to an alternate palette and swapping the font IDs changes every intended receiver screen without component edits; no broken circle labels, layout, portrait position or animation.

## 9. Recommended technical stack

| Layer | Proposed stack | Rationale |
| --- | --- | --- |
| Frontend | React + TypeScript + Vite | Small stateful UI, shared mounted layers, typed theme and API contracts |
| Styling | CSS Modules or organized plain CSS + CSS custom properties | Precise reference matching and runtime theme support without utility overrides everywhere |
| Motion | CSS transitions/keyframes + Web Animations API or Motion (formerly Framer Motion) for shared layout/dialog | Small predictable animation layer; no GSAP requirement unless existing repo already uses it |
| Backend | Cloudflare Worker written in TypeScript | Same-origin API; serverless deployment |
| Hosting | Cloudflare Workers Static Assets | One deploy for Vite output and APIs; alternative Cloudflare Pages + Functions if existing project uses Pages |
| Database | Cloudflare D1 (SQLite) | Durable counters, idempotent batches, messages and eventual theme configuration |
| Authentication | Cloudflare Access for private pages and API | No public guest login or homegrown password storage |
| Local persistence | IndexedDB + sessionStorage for non-sensitive UI state | Retry unsent reactions; keep UI state separate |
| Bowl rendering | Canvas 2D + CSS/SVG bowl mask | Efficient rendering of many emoji instances |
| Validation | Shared TypeScript schemas (Zod or equivalent) + grapheme utility | Same request/response constraints client/server |
| Testing | Vitest + Playwright; real iOS Safari/Android Chrome smoke tests | Verify animations, reliability, keyboard and accessibility |
| Deployment | Wrangler + Cloudflare dashboard/CI | Local D1, migrations, staging, production |

Use current stable compatible dependencies and lockfile; respect an existing working repository before replacing its stack. React is a proposed implementation choice, not a product dependency. A Node runtime is only for development/build tooling; no separately hosted Node server. Avoid WebSockets, Redis, separate VPS, Durable Objects, queues service, R2 for tiny bundled assets, or external database unless real requirements warrant them.

**Why D1 over KV:** counters require concurrency-safe writes and retries that do not inflate totals. A naive KV read-modify-write can lose concurrent increments; D1 provides relational constraints and atomic database operations. Use one row per batched set of counts rather than one row per individual tap.

### 9.1 Architecture

```mermaid
flowchart LR
    G[Guest browser] -->|Static assets| W[Cloudflare Worker + static assets]
    G -->|Batched reactions / wish POST| W
    G --> O[IndexedDB reaction outbox]
    W --> D[(Cloudflare D1)]
    C[Couple browser] --> A[Cloudflare Access]
    A -->|Verified private requests| W
    W -->|Aggregate counts / paged wishes| C
    T[Bundled theme defaults] --> G
    T --> C
```

API endpoints must be routed to the Worker before static SPA fallback. Protect `/private`, `/private/*`, `/api/private` and `/api/private/*` at the edge and enforce authorization in code. Private assets should contain only generic UI, never real data or secrets. Return JSON 404 for unknown API paths instead of SPA HTML.

### 9.2 Free-tier budget and constraints

Target zero ongoing infrastructure cost for ordinary wedding traffic, excluding an optional domain purchase and any separately paid product. Verified against Cloudflare docs on 1 December 2026: Workers Free allows 100,000 dynamic requests/day with 10ms CPU per invocation; D1 Free includes 5 million rows read/day, 100,000 rows written/day and 5GB total account storage. Static asset delivery normally does not invoke the Worker. D1 index/trigger writes also count, so actual metered writes exceed raw inserted rows. Quotas are account-wide; daily limits reset at 00:00 UTC. Exceeding free limits can cause requests to fail, not magically scale for free. Verify actual dashboard quotas and current Access plan before deployment.

Illustrative workload, not a measured forecast: 1,000 recipients averaging 30 taps each = 30,000 logical reactions. If taps average 15 per sealed batch, about 2,000 accepted reaction batches (actual count depends on timing). With one insert, unique-index maintenance, and one aggregate update per accepted batch, write consumption remains substantially lower than writing one record per tap. Add wishes, initial reads, delayed bowl snapshot refreshes, retries and unrelated projects on the account; monitor D1 query `meta` and dashboard usage. Do not assume every wedding will fit the free tier without reviewing traffic and CPU metrics. Return recoverable errors to the outbox if limits are hit.

## 10. Data model and API contract

Use one event initially, with an event ID included in storage so the implementation does not depend on global singleton reaction data. The server derives event ID from trusted deployment configuration, not an arbitrary guest payload. No private guest names tied to anonymous emoji counts.

### 10.1 D1 migration example

```sql
CREATE TABLE reaction_batches (
  batch_id TEXT PRIMARY KEY NOT NULL,
  event_id TEXT NOT NULL,
  heart INTEGER NOT NULL CHECK(heart >= 0),
  cheers INTEGER NOT NULL CHECK(cheers >= 0),
  heart_eyes INTEGER NOT NULL CHECK(heart_eyes >= 0),
  party INTEGER NOT NULL CHECK(party >= 0),
  received_at_ms INTEGER NOT NULL,
  CHECK(heart + cheers + heart_eyes + party BETWEEN 1 AND 250)
);

CREATE TABLE reaction_totals (
  event_id TEXT PRIMARY KEY NOT NULL,
  heart INTEGER NOT NULL DEFAULT 0,
  cheers INTEGER NOT NULL DEFAULT 0,
  heart_eyes INTEGER NOT NULL DEFAULT 0,
  party INTEGER NOT NULL DEFAULT 0
);

CREATE TRIGGER reaction_batch_inserted
AFTER INSERT ON reaction_batches
BEGIN
  INSERT INTO reaction_totals (event_id, heart, cheers, heart_eyes, party)
  VALUES (NEW.event_id, NEW.heart, NEW.cheers, NEW.heart_eyes, NEW.party)
  ON CONFLICT(event_id) DO UPDATE SET
    heart = reaction_totals.heart + excluded.heart,
    cheers = reaction_totals.cheers + excluded.cheers,
    heart_eyes = reaction_totals.heart_eyes + excluded.heart_eyes,
    party = reaction_totals.party + excluded.party;
END;

CREATE TABLE wishes (
  wish_id TEXT PRIMARY KEY NOT NULL,
  event_id TEXT NOT NULL,
  guest_name TEXT NOT NULL,
  message TEXT NOT NULL,
  received_at_ms INTEGER NOT NULL
);
CREATE INDEX wishes_event_time_id
  ON wishes(event_id, received_at_ms DESC, wish_id DESC);
```

- Validate types as integers, bounds, exact keys and total before SQL. Use prepared/bound statements. SQLite checks are a second line of defense, not a substitute for grapheme validation or integer-type validation in the API.
- Insert immutable batches with `ON CONFLICT(batch_id) DO NOTHING`. The trigger runs only on the first successful insert and updates totals in the same atomic statement/transaction. Do not update aggregate totals separately on every request; that would double count retries or partially apply failures.
- In a D1 `batch()` transaction, insert then select the persisted batch by ID. If existing content/event matches exactly, acknowledge as duplicate-success; otherwise return 409 (ID reused with different payload), never update the original. Use the same pattern for wishes. Don't expose previously stored content in a conflict response. Verify trigger behavior and transaction support in local and remote D1.
- Never delete reaction batch IDs independently of the supported retry horizon; old IDs would become replayable. Keep batches for this small wedding deployment unless a deliberate retention/reset operation coordinates totals and deduplication. Add a reconciliation test/query that compares totals to `SUM()` over batches for the event.
- Store time server-side in UTC epoch milliseconds. Event date is a date-only ISO string; do not parse it as UTC midnight and accidentally shift it across timezones. Format from date parts.

### 10.2 API endpoints

**Public**

`POST /api/reactions`

```json
{
  "batchId": "f5fd8863-1299-4769-9ef1-c2b8e40376b1",
  "counts": { "heart": 100, "cheers": 0, "heart_eyes": 0, "party": 0 }
}
```

Success: `200 {"ok":true,"batchId":"..."}` for first accepted submission and exact retry. Return no global counts to public clients. Require canonical UUID, four known IDs, nonnegative integer counts and batch total 1–250. Reject unknown fields (including `note`). The batch cap is not a lifetime/user cap; legitimate repeated taps continue in new batches.

`POST /api/wishes`

```json
{
  "wishId": "08cc8ded-4d1c-4e89-b287-626b1e51e420",
  "name": "Guest name",
  "message": "Wishing you both a lifetime of happiness!"
}
```

Success: `200 {"ok":true,"wishId":"..."}` for accepted wish or identical retry. Trim, normalize Unicode consistently (e.g., NFC), validate 1–150 message graphemes and 1–60 name graphemes, preserve intentional internal whitespace/newlines. Store plain text, no HTML. Server validation is authoritative; client counter and server must use the same segmentation implementation/behavior. If a retry body is semantically normalized to the same stored values, it may be acknowledged.

**Private (authorization required)**

`GET /api/private/reactions`

```json
{
  "counts": { "heart": 100, "cheers": 200, "heart_eyes": 25, "party": 15 },
  "total": 340,
  "asOf": "2026-12-01T00:00:00Z"
}
```

The reaction endpoint returns current committed aggregate counts with a server-generated `asOf` timestamp for the read; it is called by the private bowl only according to the delayed snapshot policy in Section 7. Do not stream changes or apply a server-side artificial delay.

`GET /api/private/wishes?limit=30&cursor=...` → `{items:[{id,name,message,receivedAt}], nextCursor: string|null}`. Cursor encodes timestamp + ID; validate length and types. Use keyset pagination and bind parameters.

Standard errors: 400 invalid request/JSON, 401/403 authentication/authorization failure, 409 idempotency collision, 413 oversized body, 429 rate limited (with Retry-After where appropriate), 503 temporary storage/service failure. Use small structured error payloads and no stack traces or SQL details. Error logs should not contain wish text, name, credentials or raw request bodies. Do not report success unless database acknowledgement has been obtained.

### 10.3 Abuse controls and privacy

- Guest reactions are intentionally anonymous and repeatable. Public endpoint abuse is possible; rate limiting reduces automated abuse but does not prove that every tap came from a unique human. Do not advertise verified invitee counts or infer distinct people from total taps.
- Same-origin JSON requests, origin/Fetch Metadata checks for browser writes, strict content type and request-size cap (e.g., 8 KiB), server-side validation, edge rate limiting when available. Avoid relying on CORS or client-side throttling as security boundaries. Allow no broad CORS.
- Generous burst limits tuned to batches, not single taps, so 100 legitimate taps are supported. Use stricter limits for wish submissions. Avoid a hard per-IP lifetime cap (many guests may share Wi-Fi); if abused, consider challenge/Turnstile after suspicious activity rather than on every visit. Confirm free-tier availability of chosen Cloudflare rate-limit mechanism; don't implement a high-write D1 rate counter for each tap.
- Authorized private endpoints enforce Access identity checks, including token audience, issuer, expiration and allowlist when using signed assertion validation. Verify actual Cloudflare config; do not trust arbitrary client-sent identity headers. No sensitive data in static JSON or source maps. Use HTTPS, sensible CSP, and safe text rendering.
- Public site is unlisted-style, but a shareable URL is not confidential. `noindex`/robots meta is recommended if owner does not want search indexing, not a security boundary. Consider a minimal note beside wish composer indicating that the message/name is shared privately with the couple. No unnecessary tracking, email, phone or fingerprinting. Establish a data export and deletion/retention plan with the owner after the event; back up data before teardown.

## 11. Suggested repository organization

```text
src/
  app/
    App.tsx
    routes.tsx
  guest/
    ReceiverShell.tsx
    PortraitStage.tsx
    HoldToReveal.tsx
    MorphSurface.tsx
    AnnouncementCard.tsx
    ReactionTray.tsx
    ReactionOverlay.tsx
    WishDialog.tsx
    ThankYouStage.tsx
    useReceiverMachine.ts
  private/
    PrivatePage.tsx
    BowlOfEmotions.tsx
    WishesList.tsx
  reactions/
    types.ts
    visualController.ts
    outbox.ts
    indexedDb.ts
    delivery.ts
  theme/
    defaultTheme.ts
    fontCatalog.ts
    themeSchema.ts
    ThemeProvider.tsx
    applyTheme.ts
  shared/
    eventConfig.ts
    api.ts
    validation.ts
    graphemes.ts
  styles/
    tokens.css
    base.css
    motion.css
worker/
  index.ts
  auth.ts
  routes/
    reactions.ts
    wishes.ts
    private.ts
  db.ts
migrations/
  0001_initial.sql
public/assets/
references/receiver/
tests/
wrangler.jsonc
vite.config.ts
package.json
README.md
```

Suggested scripts: `npm run dev`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:e2e`, `npm run build`, `npm run deploy`. Use one compatible dev setup for Worker + Vite (Cloudflare Vite plugin or Wrangler-backed proxy). Keep client and server environment boundaries explicit. Configure D1 binding `DB`, event ID, Access settings, asset binding and `not_found_handling` SPA fallback as appropriate. Secrets via Wrangler/dashboard, not repo. Never connect development/preview to the production D1 database by default.

## 12. Performance and accessibility targets

- Primary experience should work on mobile Chrome, iOS Safari, desktop browsers and typical in-app browser links. Test real mobile keyboard and long-press behavior rather than relying exclusively on desktop simulation.
- Use optimized WebP/AVIF as supported for paper/portrait, SVG for vector marks and WOFF2 for fonts. Load portrait and initial text quickly; lazy-load private bundle and bowl-specific rendering. Reserve image/font layout to avoid jumps. Avoid bundling the reference PNGs in production.
- Suggested performance budgets on representative mobile network/device: LCP under 2.5s, CLS under 0.1, INP under 200ms; measure rather than claim success in advance. Target smooth 60fps where feasible; avoid expensive full-screen blur per frame. No network request in the visual tap handler. Keep application usable before optional decorative assets complete.
- Show a real initial loader only when necessary; do not artificially force a long loading delay. If SVG fails to load, fallback to readable text, not a blank screen. Preserve parrot animation for successful wish confirmation.
- Semantic buttons, descriptive emoji labels, accessible modal, keyboard flow, visible focus, screen-reader announcements for date reveal and submission result, reduced motion, scalable fonts and contrast. Do not announce every emoji tap to assistive tech; use a restrained status if needed. Provide text alternatives to canvas collection and curved SVG text.
- Handle font load failures, safe-area insets, landscape orientation, 200% text zoom, mobile keyboard resizing, and network failure. Prevent inadvertent page scroll only during the active hold gesture/control, not globally.

## 13. Implementation sequence for Codex

1. **Inspect existing repo and assets.** Identify framework, scripts, Cloudflare config, monogram/portrait/background/parrot SVG/fonts. Preserve working setup; record missing assets and conflicts. Do not invent replacement artwork.
2. **Build tokens and static receiver composition.** Implement persistent portrait stage and lower state components using references 1/2. Compare at multiple mobile sizes. Verify curved label clearance.
3. **Build interaction and animation.** Implement hold progress, measured circle-to-card morph, two-slot reaction scheduler, composer pop-up and final parrot state. Test with mock API behind an explicit development-only adapter.
4. **Build durable backend.** Create local/staging D1 migrations, APIs, idempotent counts and wishes, outbox/retry logic, validation and error states. Remove production reliance on mock API.
5. **Build private experience.** Implement Access gating, aggregate snapshot read, configurable 5-minute bowl refresh policy, canvas bowl and paged wishes. Do not build theme settings UI yet; test alternate default theme through configuration.
6. **Test, optimize and document deployment.** Verify security, mobile interaction, data reconciliation, limits, staging/production bindings, missing assets and owner sign-off items. Deploy only with authorized Cloudflare credentials/configuration; otherwise provide commands and blockers. Do not claim deployment if not performed.

## 14. Acceptance criteria / test checklist

### Guest UI and transitions

- [ ] At common mobile sizes (320×568, 360×800, 390×844, 430×932 CSS px), intro and reveal remain legible; date, name and tray do not clip.
- [ ] Initial screen has correct portrait, AA monogram, curved texts and no border crossing glyphs.
- [ ] Portrait bounding rectangle is unchanged before/after reveal and during reactions (within rounding tolerance at same viewport; responsive changes exempt).
- [ ] Long press canceled early leaves intro visible; successful hold reveals once; touch, mouse and accessible keyboard alternative work.
- [ ] Morph originates from existing two-circle surface and becomes announcement panel; no jump, duplicate surface or scaled/distorted text.
- [ ] Screen 3 is an overlay on screen 2, not navigation; at no frame are more than two reaction sprites visible.
- [ ] 100 rapid heart taps and rapid mixed taps yield ongoing feedback with no long visual tail. Note icon triggers dialog and never increments reactions.
- [ ] Wish pop-up animates in; native keyboard never makes submit inaccessible; dismissal restores focus and draft.
- [ ] Name and nonblank wish required; 150 graphemes accepted, 151 blocked, emoji/combined scripts/IME/paste handled consistently.
- [ ] Failed wish retains draft, no fake thank-you; success appears only after acknowledgement and uses supplied parrot SVG.
- [ ] Reduced motion, text zoom, keyboard operation and browser back/refresh behave predictably.

### Persistence and concurrency

- [ ] Exactly 100 accepted heart taps become 100 in database totals after synchronization, regardless of visual sampling.
- [ ] Mixed batches produce exact per-type totals; parallel guests do not overwrite each other's counts.
- [ ] Retrying identical batch 3+ times (including timeout after commit) does not inflate totals; altered payload with same ID is rejected.
- [ ] Reload/reconnect resends sealed pending batches; concurrent tabs cannot modify the same active payload or double count retries.
- [ ] Opening composer and success screen does not stop pending reaction delivery. Offline/error states communicate unsynced work without fake success.
- [ ] Repeated submit after a timeout creates one wish; 150-character constraint is enforced by backend as well as UI.
- [ ] Aggregate totals match a reconciliation query over accepted batches. Private totals survive refresh, redeploy and device changes.
- [ ] Malformed JSON, negative/fractional/oversized counts, note reaction, invalid IDs and oversized requests rejected safely.

### Private / theme / operations

- [ ] Private page and both private APIs reject anonymous access, including alternate hostnames/preview URLs; no sensitive caching or static leaks.
- [ ] Bowl represents exact logical count as of its last successful snapshot; all individual items accessible at large volumes and overflow treatment labeled honestly. Zero, 100, 1,000 and stress-volume tests.
- [ ] With a mocked clock, initial bowl load fetches once; newly accepted guest taps do not update the visible bowl before the configured 5-minute interval. At the next successful refresh, all accepted counts are reconciled together exactly once.
- [ ] No live subscription, rapid polling or overlapping snapshot requests. Hidden tabs pause refreshes; foregrounding before the interval does not fetch. Failed refresh retains the previous snapshot and timestamp; reload/new session can load current totals.
- [ ] Wishes display as escaped plain text with correct name/time; cursor pagination has no duplicates or gaps in a stable dataset.
- [ ] Alternate palette and font catalog IDs can be applied via config only; all themed screens update consistently, layouts and curved labels remain intact.
- [ ] Invalid theme falls back safely. No theme settings UI or publishing API is exposed in MVP.
- [ ] Local/staging data isolated from production. CPU/D1 read/write metrics and realistic peak traffic tested against available limits.
- [ ] Original files are preserved; codebase includes setup, migrations, deployment steps, assets checklist and manual test instructions.

## 15. Decisions pending owner confirmation

The following are proposed defaults and can be tuned without changing the product concept. Codex may proceed with them when assets are available; surface them in the implementation summary rather than silently treating them as approved.

| Topic | Proposed default / missing detail |
| --- | --- |
| Actual assets | Original portrait, AA monogram, paper texture, font files/names and supplied animated parrot SVG need to be provided or located in repo. The five mockups themselves are not production assets. |
| Hold and morph | 900ms hold; ~600ms morph; accessibility alternative |
| Intro/reveal persistence | Session-only revealed flag, fresh visit starts intro |
| Reaction label | `CELEBRATE WITH US` rest; `TAP TO CELEBRATE` active |
| Reaction visual queue | Two slots, latest-wins, pulse while tapping, no backlog replay |
| Wishes | Required name (max 60 graphemes), 150-grapheme message, character counter, dismiss action |
| Thank-you | Explicit successful wish only; optional back-to-date affordance |
| Private layout | Bowl + wishes on authenticated private route; exact design still open |
| Bowl refresh | Non-real-time snapshots; proposed configurable 5-minute interval while visible, immediate initial load, no dedicated manual refresh in MVP. No guaranteed minimum reaction age. |
| Large bowl | Visible sprite budget with exact logical collection accessible in paged view; approve if every item must be simultaneously visible |
| Authentication | Access email allowlist; actual authorized emails/domain to be configured |
| Theme | Approximate initial colors, actual font choices/assets pending; future Settings UI deferred |
| Deployment | Workers Static Assets + D1 recommended; retain existing Pages setup if already built; actual traffic and free-tier headroom to verify |
| Data retention | Owner to decide archive/export/retention period after wedding |

## 16. Implementation references

Official Cloudflare docs checked for architectural guidance and free-tier limits on 1 December 2026. Reconfirm before deployment because plans and APIs can change.

- Workers pricing and limits: <https://developers.cloudflare.com/workers/platform/pricing/>
- Workers static asset routing/binding: <https://developers.cloudflare.com/workers/static-assets/binding/>
- D1 pricing: <https://developers.cloudflare.com/d1/platform/pricing/>
- D1 limits: <https://developers.cloudflare.com/d1/platform/limits/>
- D1 prepared statements: <https://developers.cloudflare.com/d1/worker-api/prepared-statements/>
- D1 transactions/batch usage: <https://developers.cloudflare.com/d1/observability/find-expensive-queries/>
- Cloudflare Access for Workers: <https://developers.cloudflare.com/workers/configuration/cloudflare-access/>
- Access self-hosted app protection: <https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/>

**Deliverable from Codex:** working code, documented configuration and migrations, tests and a concise summary of decisions, blockers, missing assets and visual deviations. This document is the implementation brief, not evidence that the website has already been built or deployed.
