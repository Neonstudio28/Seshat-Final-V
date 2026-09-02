# Design QA — classroom engraving dashboard background

## Comparison target

- Source visual truth: `/var/folders/6w/jqvbxr956z1_q0bsc87ptnjm0000gn/T/codex-clipboard-f51bacd4-a363-4a8f-9f47-f23b9b14c113.png`
- Implementation: `http://localhost:5173/home`
- Implementation screenshot: `design-qa-dashboard.jpg`
- Side-by-side comparison: `design-qa-comparison.jpg`
- State: populated dashboard with one saved worksheet card

## Capture normalization

- Source pixels: 1254 × 1254 PNG.
- Browser CSS viewport: 1280 × 900 at device pixel ratio 1.
- Implementation comparison pixels: 1280 × 900 JPEG.
- The in-app screenshot backend placed the 1280 × 900 CSS view in the top-left 640 × 450 pixels of a 1280 × 900 image. The capture was normalized by cropping that rendered quadrant and scaling it back to 1280 × 900. The DOM independently reported a 1280 × 900 page, a 1280px fixed background layer, and a 1248px header.

## Full-view comparison evidence

`design-qa-comparison.jpg` places the supplied classroom engraving and the normalized dashboard capture in one image. The implementation uses the exact supplied asset, centered and cover-cropped. The teacher, whiteboard, clock, and students remain legible as background context while the header, worksheet heading, primary button, and saved worksheet card retain foreground priority.

## Focused-region comparison

A separate focused crop was not required: this change affects one full-page background asset only, and the complete crop, line quality, foreground contrast, and card separation are readable in the full-view comparison. The source asset was also inspected at its original 1254 × 1254 resolution.

## Required fidelity surfaces

- Fonts and typography: unchanged; the existing Sheshat hierarchy remains readable over the background.
- Spacing and layout rhythm: unchanged; the background does not alter header, grid, card, or button geometry.
- Colors and visual tokens: the supplied blue, graphite, and parchment engraving palette is preserved at 18% layer opacity; existing semantic UI colors remain unchanged.
- Image quality and asset fidelity: exact supplied PNG, no recreation or placeholder. `cover` preserves aspect ratio without tiling or stretching.
- Copy and content: unchanged.

## Findings

- No actionable P0, P1, or P2 differences remain for the requested replacement.
- The floral SVG is removed from the rendered implementation and the supplied classroom image is the only decorative image layer above the base guilloché texture.
- The image layer moves through a subtle 24-second background-position drift. `prefers-reduced-motion` disables the animation.
- The worksheet card has no background image applied internally.

## Comparison history

1. Initial implementation retained transform-based motion from the floral layer. The browser capture showed compositor splitting around the fixed layer, which was treated as a P2 visual risk.
2. Fixed by removing transform/scale motion, setting the image layer to `inset: 0`, and animating background position only.
3. Post-fix evidence confirms the fixed layer is 1280 × 900, uses the supplied image once with `no-repeat` and `cover`, keeps the card background image at `none`, and produces no console warnings or errors.

## Interaction and runtime checks

- New worksheet button: visible and enabled.
- Existing worksheet card: visible.
- Background drift: computed background position changed during a 1.2-second observation.
- Console warnings/errors: none.

## Follow-up polish

- None required for this scoped replacement.

final result: passed
