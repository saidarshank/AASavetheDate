# Interactive gravity bowl

Local review only; not pushed or deployed.

Replaced the static emoji grid with a private-page-only Matter.js simulation. Segmented collision walls follow the existing bowl curves and close the rim. Emoji bodies have gravity, friction, limited bounce/velocity, and damped rotation. A short offscreen warm-up presents a settled pile on entry.

The visible cap and proportional quotas remain unchanged at 120. Body positions survive count-preserving refreshes; additions/removals reconcile in the existing world. All simulation coordinates remain 400×270, independent of viewport size. Pointer mapping includes object-fit letterboxing. Pointer movement creates a local, capped stirring force. Touch uses Pointer Events and capture, with touch-action disabled only on the bowl canvas; the overlaid SVG does not intercept events.

Every emoji sprite is contained in a circular glyph envelope smaller than its physics body. After each small physics step, boundary projection and dense-contact relaxation enforce separation. A validator checks containment and all glyph pairs before publishing a frame; an invalid step retains the previous valid frame. Simulation sleeps after settling, is suspended for dialogs/hidden documents, and is destroyed on tab unmount. Reduced motion shows a settled static pile and ignores stirring.

## Checks

TypeScript and production build passed. Full regression suite passed 41 tests; an additional full-capacity interaction case then passed in the focused nine-test physics suite (42 passing cases across these checks).

Physics tests cover 0, 1, 20, 60, and 120 bodies, hundreds of repeated stirring steps, separation/containment on every rendered frame, and fewer than 5% fallback frames in stress sequences. They also cover increasing/shrinking/relabelled snapshots, exact reaction quotas, actual displacement during stirring at 60 and 120 bodies, sleeping, and letterboxed coordinate mapping.

Browser verified a 120-emoji proportional sample of 140 local QA reactions, natural curved-base settling, a drag changing motion state to moving without changing count, remount after switching wishes/bowl tabs, and empty warning/error logs. Layout remained within 390×844 and 280×480 viewports. Screenshots use local test data. The touch path shares Pointer Events with mouse handling; a physical mobile device was not tested. Reduced-motion guards were reviewed without changing OS preferences.

Matter.js is included in the lazy private chunk (about 34 KB gzip for the complete private-page chunk); public invitation code does not import the physics engine. No production data, credentials, schema, or deployment settings were changed.

## More evident stirring

Expanded the brush radius from 45 to 75 logical pixels and changed from a small per-event force to an immediate bounded velocity impulse, with a light upward component and wobble. Sampled long pointer segments so fast sweeps also reach the emojis between event positions. Tiny stationary-pointer noise is ignored. Bodies remain speed-limited; containment and non-overlap validation are unchanged.

Added slow-sweep tests at 60 and 120 emojis requiring peak displacement over eight logical pixels and at least eight emojis moving more than three pixels. Both passed alongside the stress constraints. All 44 tests, TypeScript, and build passed. Browser drag woke the pile with count 120 unchanged and no console warnings/errors. The local preview is open for review; nothing pushed.

## Complete emoji outlines

Removed the circular clipping mask from emoji sprite creation: its fixed font/baseline was cutting the heart lobes. Each emoji is now first painted with generous padding using its actual font metrics. Alpha bounds determine the glyph's center and enclosing radius, then the complete painted shape is uniformly scaled into the safe circular envelope. No emoji pixels are deliberately cropped; collision margins stay unchanged.

Three new raster-envelope cases verify all painted pixel corners fit inside the safe output circle for square, tall, and wide glyphs. All 47 tests, TypeScript, and production build passed. Browser screenshot verified complete heart lobes and other emoji shapes in the 120-body local bowl. No push or deployment.
