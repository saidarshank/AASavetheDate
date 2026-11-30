# Hold and private-view revision

## Checks

- All 17 existing behavior/persistence tests pass; TypeScript and the production build pass.
- Chrome checks used only the isolated local QA origin on port 5174 for sample data.
- The uppercase curved label, hold control, outlined portrait and guest canvas fit at 280×480, 320×480, 320×568, 360×640, 375×667, 390×844, 412×915, 430×932, 540×720, 768×1024, 667×375, 844×390, 1024×768 and 1440×900. No document overflow was measured.
- A real 750ms pointer hold showed four supplied heartbeat images around the portrait and two beside the AA control. The progress arc's computed line cap is round. Releasing before the threshold returned to the intro. Once a reaction was accepted, all six hold accents had opacity zero and only the two reaction slots remained.
- The separate portrait contour renders with a 6px gap and 1.5px line, using the unchanged original image and an in-memory alpha mask. Its mask is generated on image load, not on animation frames.
- The default private bowl fits the same 14 viewport sizes with no page overflow or clipped measured elements. The visible content matches the reference's element set, with the requested clickable total/arrow. Breakdown, collection, refresh metadata, local-preview information and the guest back link are absent from that default view.
- The private stats dialog fit without scrolling at 280×480, 320×480, 390×844, 667×375 and 844×390. Next/previous collection pages expose every logical reaction; a 31-reaction sample paginated into 12, 12 and 7 items with correct ordinal/type boundaries. Escape restored focus to the total.
- New QA reactions did not mutate the existing visible snapshot (2); a full reload showed all 31 accepted reactions, confirming snapshot behavior was preserved.
- Wishes display in a horizontal snap carousel. Previous/next buttons and ArrowRight changed the active wish. No wish `<time>` elements are rendered. The layout and controls were measured at the same 14 sizes. A 150-heart message initially exposed an issue at 280/320×480; a compact header/card treatment fixed it, and final 280×480, 320×480 and 320×568 checks confirmed that the entire message fits.

## Limits

Native phone swipe, keyboard chrome, screen readers and reduced-motion appearance still need real-device inspection. This remains phase 1 local data; production authentication and cross-device storage are unchanged pending phase 2.
