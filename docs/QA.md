# Phase 1 verification

This file records the initial version. The current viewport, loading, instruction and composer behavior is covered in `QA-responsive-revision.md`, which supersedes the original layout checks below.

## Automated checks

- `pnpm typecheck`: passed.
- `pnpm test`: 17 tests passed across 2 files.
- `pnpm build`: passed.
- Built assets exclude the development IndexedDB adapter/database name.
- Built HTML includes the configured date without JavaScript, with names/date injected from the event config.
- SHA-256 comparisons confirmed all four supplied production artwork files are copied unchanged.

## Browser checks

Performed with the in-app browser; interaction data used the isolated QA origin on port 5174.

- 180ms hold cancelled back to idle with zero progress; 1,100ms hold completed the reveal.
- Visible no-hold alternative and Enter keyboard reveal worked.
- Portrait bounds before/after the mobile reveal were identical: x 62.398, y 70.047, width 265.195, height 248.375 at a 390 × 844 viewport.
- 100 heart clicks, 2 cheers, 3 adoration and 4 celebration clicks produced an exact local snapshot of 109 reactions. The overlay contained two sprite elements. Opening/submitting the note did not increment totals.
- A further reaction did not change the already-open bowl's 109-reaction snapshot immediately. Refresh cadence/hidden states/backoff are additionally covered with a mocked clock.
- Empty wish submission showed an error. A closed/reopened dialog retained its draft and restored focus correctly.
- A 151-heart wish showed 151/150 and disabled submission. A valid wish saved, appeared as plain text with its name in the local private preview, and showed the supplied parrot success state.
- Escape closed the modal and returned focus to the note button.
- 320 × 568, 390 × 844, 844 × 390 and 1280 × 720 layouts inspected. No horizontal overflow in the measured 320, 390 and landscape layouts. At 320px, every tray button measured 52 × 46px.
- At 844 × 390 the dialog stayed within the visual viewport and scrolled internally (about 362px outer height, 523px content height).
- Browser console check returned no warnings/errors after the development server restart and reload.
- The built `/private` page displayed the local-development-only unavailable state.

## Remaining verification

Real iOS/Android touch interruption and native keyboard behavior, 200% browser text zoom, full screen-reader review, reduced-motion visual emulation, low-end device performance/LCP/CLS/INP measurements, large-volume canvas benchmarks, and exact mockup comparison remain for subsequent refinement. Production API/security/outbox tests belong to phase 2 and are not claimed by these local checks.

## Saved preview captures

- `preview-intro.jpg`: 390px intro.
- `preview-revealed.jpg`: 390px revealed card.
- `preview-composer.jpg`: retained sample draft in the mobile modal.
- `preview-bowl.jpg`: local QA bowl with 109 sample reactions.

The artwork and fonts are local. The paper grain and font selections are provisional; the five referenced screen mockups were not supplied.
