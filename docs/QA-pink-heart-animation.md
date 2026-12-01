# Pink-heart and celebration animation revision

Local review only; not pushed or deployed.

- Copied both supplied PNG assets unchanged into public/assets/images. The entry loader preloads them.
- While holding, a bounded layer emits alternating images from the actual monogram center. A circular mask occludes particles behind the circle; curved paths end within the portrait, with a scale-up/fade pop. At most ten concurrent particles. Release stops emission and fades existing particles over 140 ms. Resize and backgrounding clear particles. Reduced-motion preference disables travel and keeps the tray border static.
- Added the maroon travelling pill-border light and staggered tray emoji lifts/tilts. Tap animations grow/tilt only the glyph, preserving button positions and tap areas. Floating celebration sprites also get randomized tilts and scale pops.
- Removed the wish footer from the production composer. Development preview continues to identify browser-local storage.

## Verification

32 regression tests passed, TypeScript passed, and production build passed. Browser console warnings/errors were empty in both QA and production-mode local previews.

Real pointer tests: 2.5/2.7-second holds cancelled without revealing; a 3.2-second hold completed the existing three-second threshold. Captured five active alternating PNG particles with the source mask matching the live circle. No travelling hearts remained after release/reveal. Captured the heart journey at desktop and 390×844 mobile.

Revealed layout checks at 280×480, 320×568, 390×844, 430×932, 844×390, and 1440×900: no page overflow; all five button rectangles inside the viewport. The border's computed angle changed across observations, confirming its animation was running. Randomized per-button tilt variables were present. Reduced-motion behavior reviewed in the CSS/JS guards; OS preference was not changed during browser QA.

Opened the built production app through local Wrangler, revealed the date, and opened the wish composer: neither the production privacy sentence nor a development footer was present. Production assets also do not contain the removed sentence.

## Monogram interaction cues

Added a 3.6-second breathing cycle to the outer ring, reaching scale 1.035 while the inner disc remains still. The inner disc has a soft raised shadow and presses to scale .96 with a smaller shadow during a hold. The ring stops breathing while held. Curved copy is HOLD FOR 3 SECONDS at rest and A LITTLE MORE LOVE while holding; accessible description follows the state. Reduced-motion disables the ring's breathing.

Changed the travelling tray border's padding and outset from 2px to 2.8px (40% thicker), preserving button dimensions.

Production build and TypeScript passed. Browser checks verified the exact held text, paused ring, .96 pressed scale, and shadow reduction during a real 2.5-second pointer hold. Release restored the resting text. A 3.2-second hold still revealed the date and reset the disc transform. Computed tray stroke/outset were 2.8px/-2.8px. Labels and pages fit at 280×480, 320×568, 390×844, and 1440×900. Changes remain local for review.

## Faster concentric rings

Shortened the breathing cycle from 3.6s to 2.4s. Added two concentric rings at 5px and 10px outside the monogram with staggered -.4s/-.8s phases and seamless ease-in-out scale/opacity cycles. The monogram remains steady. Extra rings fade away and pause while held; early release restores them. Reduced motion keeps static rings.

TypeScript and production build passed. Browser inspection verified all rings use 2.4s, the phase offsets differ, and a real hold preserves A LITTLE MORE LOVE while hiding/pausing extra rings. At 280×480 the rings and page fit the viewport. Screenshot captured at 390×844. Changes remain local.
