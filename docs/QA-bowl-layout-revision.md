# Bowl sampling and layout revision

## Logic

- `MAX_BOWL_EMOJIS = 120` is the single visual limit for all devices. Totals at 0, 119 and 120 are represented exactly. Larger totals use proportional quotas and largest-remainder rounding so the displayed count is exactly 120, with each type within one emoji of its ideal quota.
- Six new sampling tests cover exact/boundary counts, a known mixed allocation, deterministic/non-mutating behavior and 200 varied distributions. All 23 tests pass; the production build includes TypeScript validation.
- In Chrome, the QA total of 153 (144 love, 3 cheers, 3 adoration, 3 celebration) rendered the same 120-item sample on all checked devices: 113 love, 3 cheers, 2 adoration and 2 celebration. Exact totals and the full collection are not replaced by sampled counts.

## Guest

- A 2.4-second pointer hold cancelled without revealing. A 3.2-second hold completed the configured 3-second threshold.
- Four static heart assets appear only beside the portrait at rest. During holding, exactly four animated heartbeat assets mount; they are removed after cancellation/reveal. The four static hearts remain in the date state. No AA-control/page-wide heart accents remain.
- The below-circle curved uppercase instruction and date controls fit the 14 guest viewport sizes used in prior checks. An initial 1024px-wide heart clipping case was corrected. A small-phone collision test exposed a heart/reaction overlap at 280×480; moving side hearts lower corrected it. Retesting confirmed no clipped hearts and no heart/reaction intersections there.
- The date surface wraps its content. At 390×844 it measured about 305px high, with approximately 17px padding above the opening copy and below the reaction tray.

## Private

- At 1440×900 the left/right panels measured the same width (about 670px). Branding is on the left and tabs/content on the right. The private web monogram measured about 123.98px, matching the guest pre-reveal mark (123.98px).
- Six cards were fully visible in a 3×2 desktop grid. All ten loaded QA cards had identical dimensions of about 215×250px at that viewport, despite varied message lengths.
- At 280×480, 320×480, 320×568, 360×640, 390×844, 430×932, 768×1024, 667×375, 844×390, 1024×768 and 1440×900, the bowl sample was identical, all cards had the same size within each layout, controls stayed visible, document dimensions matched the viewport, and the tab bar did not shift between tabs. Desktop layouts showed six cards; mobile kept one swipeable card.

All interaction data was confined to the isolated QA origin at port 5174. Native phone keyboard/touch and full assistive-technology inspection remain pending. This remains a local phase-1 implementation.
