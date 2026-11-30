# Responsive revision verification

This revision follows the user's request for a single mobile viewport, a smaller keyboard-aware form, revised instructions, mandatory parrot loading and a two-column desktop layout. The original artwork files remain unchanged.

## Automated checks

`pnpm test`: all 17 existing behavior/persistence tests passed. `pnpm build` runs TypeScript checks and produces the visual production build successfully.

## Chrome viewport checks

The guest grid, intro text/circle/instruction, portrait, announcement/date and tray were measured in Chrome at:

280×480, 320×480, 320×568, 360×640, 375×667, 390×844, 412×915, 430×932, 540×720, 768×1024, 667×375, 844×390, 1024×768 and 1440×900.

All measured controls fit within the viewport. Document width/height equal the viewport, with no guest page overflow. The instruction is one unwrapped line below the circle. All reaction buttons remain at least 44×44 CSS pixels. The photo uses contain sizing within a constrained grid row; wide screens use left/right columns.

The hold progress SVG has radius 91 and stroke width 18 on a 200-unit viewBox, spanning radii 82–100. The inner-disc inset is 9% of the outer diameter, matching that annulus as the responsive circle changes size. Ordinary resizing does not animate the surfaces; the circle-to-card transition retains its animation.

## Composer checks

The native dialog was measured with keyboard-like visible viewports at 280×240; 320×200/240/280/320; 360×280; 375×300; 390×330/420; 412×450; 430×500; 667×240 and 844×240.

Header, message area, name and send controls remain inside the viewport at every checked size. Neither the page nor the dialog scrolls. At 320×200, validation text and the 44px send control also remain visible. Text was entered in both fields in that compact state. Valid submission saved through the local QA repository and reached the parrot thank-you state.

The dialog uses native inputs and a paper-plane SVG send icon. The previous eyebrow line is removed. The textarea itself can scroll long text, as expected for a bounded native input. VisualViewport resizing/offset handling is implemented; Chrome desktop viewport simulation does not verify actual iOS/Android keyboard chrome, predictive bars or screen-reader interaction. Real-device inspection remains pending.

## Copy and loading

Chrome confirmed “Tap to Celebrate” before a reaction and “Keep Tapping” after a reaction. The mandatory loading status appeared after reload with `/assets/marks/parrot-lotus.svg`, then dismissed after the configured authored cycle and asset preparation. A date revealed earlier in the same tab remains revealed after the loader.

Sample wishes and reactions were saved only on the QA origin/adapter at port 5174, leaving the normal preview data untouched.
