# InteractiveDemo integration

Standalone drop-in component for the marketing `/demo` page.

## Files

- `InteractiveDemo.tsx` — React component and preloaded worksheet state machine.
- `InteractiveDemo.css` — scoped styles, responsive layout, focus-visible, reduced-motion, and print rules.
- `README.md` — this integration note.

The component has no network dependency. It uses existing local public assets:

- `/marketing/worksheet-workspace-real.webp` for the real workspace reference capture.
- `/sheshat-logo-transparent.webp` for the workspace brand.
- `/icons/reicon/*.svg` as CSS masks for the local Reicon SVG exports. If the parent branch uses the npm `reicon-react` package instead, either keep these files as static assets or replace the `.id-icon--*` mask URLs with the parent branch's final public asset paths.

## Usage

In the parent branch's demo-page branch of `Marketing.tsx` (do not edit it in this lane):

```tsx
import InteractiveDemo from './interactive-demo/InteractiveDemo'
```

Then render it where the passive video currently appears:

```tsx
<InteractiveDemo />
```

No props are required. The component is self-contained and manages its own preloaded state.

## Expected behavior

1. Six stage buttons: source, class fit, draft, WebMCP agent, ready, print.
2. “Generate source-grounded draft” moves into the draft board.
3. “Run WebMCP agent” or “Apply agent revision” shortens question 1, swaps the extended response to short answer, updates activity, and moves the fit check to 4/4.
4. The time-limit stepper recalculates the completion-time check.
5. “Prepare print” switches the paper into printable-output styling; “Open print dialog” invokes `window.print()`. Print CSS hides editing chrome and leaves the worksheet paper.
6. Buttons are keyboard-operable, focus is visible, and motion is reduced under `prefers-reduced-motion`.

## Integration caveats

- The component intentionally uses CSS variables with fallbacks (`--mk-font`, `--mk-serif`, `--mk-mono`) so the parent font integration can control typography without editing this component.
- The check rows are explanatory demo controls, not copies of the production constraint algorithms. The sample values mirror the real Grade 4 decimal worksheet shown in the product capture.
- `window.print()` prints the host page using the component print rules. If the marketing page needs additional print rules, keep them in the parent integration layer.
