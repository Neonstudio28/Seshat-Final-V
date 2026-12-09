# Sheshat.

Sheshat. is a local-first visual design studio modeled closely on Canva's product surface. It runs entirely in the browser with no account, server database, cloud sync, or external network dependency after installation.

## Run locally

```bash
cd sheshat
python3 -m http.server 4173
```

Open `http://localhost:4173`.

You can also run `./start.sh`, which starts the same local server.

## Included

- Canva-suite home with a 72px icon rail, rounded inset dashboard, aurora hero, universal search, quick-create formats, template rows, categories, and recent designs
- Full editor chrome modeled on the logged-in Canva editor: cyan-to-purple topbar, File/Resize/Editing menus, autosave state, title editing, Present, right-side Share panel, 72px tool rail, 360px contextual panels, gray workspace, zoom controls, and multi-page strip
- Editable multi-page canvas powered by Fabric.js
- 18 original templates across presentations, social media, print, business, events, education, branding, photo, documents, and whiteboards
- Bundled free Unsplash stock photography and original hand-authored SVG illustrations; no procedural placeholder artwork in the main product surface
- Template search plus searchable panel content
- Text editing with font, size, weight, italic, underline, fill, stroke, alignment, line spacing, opacity, effects, and local copy generation
- Shapes, lines, stickers, charts, tables, stock photos, illustrations, backgrounds, brand colors, palettes, and font presets
- Uploads through file picker or drag-and-drop
- Freehand drawing tools
- Smart center/object snapping guides, optional canvas grid, and snapping toggle
- Copy/paste, duplicate, delete, group/ungroup, lock, reorder, align-to-page, flip, numeric transform, rotation, and layer list controls
- Canva-style Effects panel with Drop, Glow, Echo, Outline, Background, Splice, Hollow, Neon, Glitch, Curve, and advanced text treatments
- Canva-style Animate panel with suggested and general motion presets, presentation settings, and live object previews
- Multi-page projects with add, duplicate, delete, reorder, page thumbnails, and presentation navigation
- PNG, JPG, SVG, print-friendly PDF, and portable `.sheshat` project export/import
- Local autosave in browser storage with persistent `#/project/<id>` URLs

## Shortcuts

- `Ctrl/⌘+Z` undo, `Ctrl/⌘+Shift+Z` or `Ctrl/⌘+Y` redo
- `Ctrl/⌘+C/V` copy and paste selection
- `Ctrl/⌘+A` select all editable objects
- `Ctrl/⌘+G` group, `Ctrl/⌘+Shift+G` ungroup
- `Ctrl/⌘+Plus/Minus` zoom, `Ctrl/⌘+0` fit to screen
- `Ctrl/⌘+S` save locally
- `Delete` or `Backspace` removes the selection
- `T`, `R`, `C`, or `L` inserts text, rectangle, circle, or line
- Arrow keys nudge selection; `Shift+Arrow` nudges farther

## Notes

Sheshat is local-first. Projects are stored in the browser's `localStorage`; clearing browser storage removes them. Export portable `.sheshat` files for backup or transfer.

It is not Canva's hosted service: realtime collaboration, accounts, cloud asset libraries, and server-side AI/media generation are outside the local-first scope.

