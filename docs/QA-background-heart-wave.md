# Polka-dot background and diagonal heart wave

Local review only; no push or deployment.

Added one fixed, aria-hidden, pointer-transparent background canvas below the public flow, login, and private screens. Two-pixel dots use the theme ink at 6.5% opacity. An eight-second, softly curved top-left-to-bottom-right band morphs dots into seven-pixel hearts (up to 21% opacity), then back to dots; each ten-second cycle ends with a quiet interval.

Rendering uses a pre-rendered dot layer and a cached 25-step vector morph atlas, with a 30fps paint cap, bounded dot density, and roughly four million pixels per bitmap on large displays. The animation pauses in hidden documents and renders static dots for reduced motion. A CSS dot background is available when canvas is unavailable. Theme ink changes rebuild the cached art. RAF, media, resize, visibility, and theme observers are cleaned up on unmount.

Removed opaque stage/header background fills so the pattern is continuous. Reused the existing portrait silhouette as its CSS display mask and added an alpha filter for the private monogram so their white image rectangles do not cover the new background. Original artwork files remain unchanged. Dialogs retain their own readable surfaces.

Verification: TypeScript and production build passed; all 32 regression tests passed. Browser inspected desktop/public intro, mobile, login, private bowl, revealed date, and wish composer. Confirmed a single ready canvas, pointer-events none, no app console warnings/errors, and no page overflow. A real 3.2-second hold revealed the date with the wave running, and the wish composer opened normally. Smallest layout checked at 280×480; captured mobile at 390×844 and native desktop at 1470×656. Reduced-motion/visibility cleanup was reviewed in code; the OS motion preference was not changed during QA.

## Layering, wider wave, restart and loader revision

Removed multiply blending from the portrait, monograms, and intro group so background marks cannot show through opaque artwork. Shared the existing white-paper removal filter across monograms, retaining their transparent surrounds. Converted the revealed date and private wish card fills to opaque paper/panel mixes, preserving their intended colors while occluding the animated pattern.

Increased the diagonal band width from .085 to .14 (about 65%). Removed offscreen head travel; it now crosses normalized corners 0–1 during the eight-second sweep, with 200ms soft entry/exit and a two-second idle state. RAF time uses elapsed timestamps rather than capping frame deltas, avoiding slow-device timing drift. Added a timing regression covering repeated sweeps and exact pause boundaries.

ParrotLoader flags loading before paint; the shared background is hidden and its animation stopped for both public and private loaders. After loading, it restarts from the corner. Verified both loader states have pattern visibility hidden, and normal content restores it. Confirmed the portrait/intro/monogram blend modes are normal, revealed card opacity is 1, and private wish card colors have no transparency. Public/private interactions remain available. 33 tests passed, TypeScript passed, production build passed. Changes remain local.
