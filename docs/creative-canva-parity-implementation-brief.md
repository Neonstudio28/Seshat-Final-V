# Sheshat Creative — Canva functionality parity implementation prompt

## Task for the implementation AI

Improve the existing Sheshat Creative application so its editor workflows, control placement, options and results closely match the Canva reference experience. Preserve Sheshat's existing brand identity, visual language, assets and product names. The user wants a highly detailed, working design suite across presentations, video, social, print, documents, sheets, whiteboards, websites and email.

Inspect the actual target repository and running application before changing anything. The likely checkout is /Users/harshit/Projects/seshat-final-v-latest and the Creative editor is under public/creative/app. Confirm the active checkout and read applicable AGENTS.md instructions. The deployed reference is https://creative.sheshat.tech and the Canva reference is https://www.canva.com. Use authorized browser sessions. Ask the user to complete login if needed. Keep work local unless deployment is explicitly authorized.

This prompt includes the detailed Canva reference brief below. Its instructions to reproduce Canva's brand, logos, exact typography or colors are superseded by the Sheshat identity requirement above. Use the reference for structure, interaction, geometry and behavior. Preserve Sheshat's own Ma'at terminology and visual system. Treat estimated measurements and unobserved behavior as hypotheses to verify. Use original or appropriately licensed content.

## Deliverable and constraints

Implement actual working features in the existing application. Do not merely add decorative buttons, toast messages, static screenshots or empty panels. Maintain existing projects and backward-compatible serialization. Inspect the current code and live UI to determine which capabilities already exist. Do not assume any changes described in earlier comparison documents have been applied.

Work in coherent stages. First establish a feature inventory, then implement the shared editor, then presentation and video timing, then specialized editors and exports. Keep changes reviewable. Avoid overwriting unrelated work. Verify the result in the browser and with the project's available checks. Do not deploy without explicit permission.

## Comparison method

For each screen, capture the reference and Sheshat at the same viewport, zoom, design dimensions and selection state. Record the click path, control location, label, default, range, disabled conditions, hover and focus states, result, undo behavior and persistence. Check blank, selected, editing, multi-selected, locked and grouped objects. Repeat with text, shapes, photos, video, audio and multiple pages. Record unknowns explicitly.

Use screen-relative geometry from the reference appendix as guidance. Inspect the current reference when a control is uncertain. Account plans, locale, device and product experiments may change available features. Do not assert complete parity based on a single screenshot.

## Baseline gap priorities

### P0 — Shared editing controls

- Transparency should open a nearby popover with a live 0–100 slider and numeric field. Synchronize both inputs, clamp values, update all selected objects, persist and create an appropriate undo step. Escape and outside click should dismiss without swallowing the next click.
- Animate should open separate Page and Element controls. Store the chosen preset, duration, direction and applicable click timing. Preview the actual effect, remove it cleanly and replay it in presentation and video output. Different presets need distinct behavior, including character reveal, wipe, fade, translation, scaling and rotation. Support custom motion paths where appropriate.
- Selected photos should expose Edit image, Crop, Replace, Flip, Transparency, Animate and Position. Include grouped adjustment sliders with reset, numeric values and live preview. Implement crop handles, image pan, zoom, aspect ratios, rotation, Apply and Cancel. Preserve the original source.
- Text should support font search and previews, direct size entry, color, bold, italic, underline, strikethrough, case, alignment, lists, spacing and effects. Preserve text editing and selection-range formatting. Ensure toolbar states reflect mixed selections.
- Position should expose Arrange and Layers, front/back and one-step ordering, page alignment, width/height, ratio lock, X/Y, rotation and flip. Layer selection and reordering must synchronize with the canvas.
- Make focus, keyboard navigation, tooltips, undo/redo, autosave, multi-selection, snapping, grouping and locking consistent across controls.

### P1 — Video and audio

- Provide a video design type with landscape, portrait and square presets. Show a timeline with ruler, playhead, transport, zoom, scene boundaries, element tracks, video thumbnails and audio waveforms.
- Selecting a clip synchronizes the inspector and canvas. Offer trim handles and numeric source start/end, split at playhead, duplicate, delete, reorder, speed, volume, mute, loop and fades. Distinguish source offsets from timeline position and playable duration.
- Scrubbing seeks video and audio together. Pause, resume, playback end and looping must be predictable. Multiple overlapping audio clips need independent placement, level and mute controls.
- Captions require editable timed segments, style, alignment and visibility. Transcript controls should support selection, seeking and edits when transcription is available. Show clear loading and failure states.
- Export video with supported codecs, resolution, frame rate, page or scene selection, duration and audio mix. Render the same timing and effects as preview. Show progress, cancellation and honest format availability. Test real clips with audio and multiple scenes.

### P1 — Presentations and PowerPoint

- Include slide thumbnails, add, duplicate, delete, reorder, grid view, notes, page titles, timer and presenter view. Presentation mode needs keyboard navigation, full screen, page transitions and click-triggered elements.
- Export actual PPTX files. Map supported text, images, shapes, transforms and styles to native PowerPoint objects, using explicit raster fallback for unsupported effects. Validate in PowerPoint and compare slides at matching dimensions. Clearly label flattened output when native objects are unavailable.
- Keep slide notes and ordering intact across save and export. Presenting must not change the editing document.

### P2 — Specialized formats

- Documents need flowing text, headings, lists, links, tables, pagination and rich editing.
- Sheets need real cells, ranges, formulas, references, fill handles, sorting, filters, chart data and keyboard navigation.
- Whiteboards need an expandable workspace, connectors, sticky notes, grouping and independent zoom.
- Websites need responsive sections, navigation, links, preview breakpoints and publishing or export workflows.
- Email needs responsive blocks, links, preview and compatible HTML output.
- Print needs physical units, bleed, safe areas, crop marks and appropriate PDF settings.
- Code designs need an actual code editing and preview model when offered.
- A canvas with the correct dimensions is an initial format entry. Implement the specialized model before claiming the corresponding editor is complete.

## Home, creation and templates

Provide a searchable Create a design dialog with category navigation, format names, dimensions, custom size and upload. Search across synonyms and show useful empty states. Keep recent designs, templates, projects, brand assets and the account menu accessible. Use the reference format catalog below as the starting inventory.

Templates must apply real editable objects and pages. Preserve undo when replacing a design. Include varied layouts, genuine thumbnail previews, categories, filters, favorites and search. Expand beyond a small sample library using appropriately licensed assets. Each format should open with the appropriate editor model.

## Download and sharing

Offer PNG, JPG, SVG, PDF, PPTX, video and a portable project format where supported. Show conditional options for quality, transparency, page selection, scale, naming and timing. Ensure each choice produces the stated file type. Distinguish local links from cloud sharing. Preserve local work and make unsupported operations clear.

## Acceptance criteria

1. Compare equivalent tasks in both apps, using identical dimensions and source media.
2. Verify every visible control changes the document or performs its described action. Check defaults, bounds, reset, disabled states, keyboard use and error handling.
3. Save, reload, undo, redo, duplicate and reopen each supported object and project type.
4. Verify animation and media timing in preview, presentation and exported files.
5. Check exported PPTX in a presentation application and video in a media player. Test audio, long clips and multiple pages.
6. Review at common desktop sizes and the large reference viewport. Check panel overflow, selection bounds, focus, scroll and reduced motion.
7. Report verified behavior, incomplete features and remaining differences. Do not claim one-to-one parity without evidence.

## Detailed reference appendix

The following reference brief supplies the screen inventory, control descriptions, geometry, format catalog and interaction requirements. Apply all sections to Sheshat's existing product identity and architecture. Reference labels describe the Canva surface and may be translated into Sheshat's existing labels. Proposed behaviors need validation against the live reference.

# Canva desktop replica build brief

## Instructions for the implementation AI

Build a working desktop web design application that reproduces the Canva desktop experience as closely as the supplied references permit. The goal is a blind visual and interaction comparison across the home dashboard, creation dialog, editors, menus, previews and export flows. Implement real editing behavior behind visible controls. A screenshot with clickable regions alone will fail the comparison.

Use the screen and control descriptions below as the initial reference. Match actual screenshots when supplied. Record the target viewport, browser zoom, operating system, account plan, design type, theme and rollout before adjusting layout. Canva changes over time and varies by account. Do not invent exact pixel measurements or menu labels for unobserved screens. Use the proposed behavior in this brief as a starting point, then refine it against the reference session.

Deliver a runnable application with persistent local projects, editable objects, a template library, functioning controls, media playback and export. Use original or appropriately licensed sample content. Keep external service integrations configurable and identify unavailable services in the interface. An independent implementation can reproduce workflows while using its own identity and assets.

## Reference evidence and confidence

The reference session used Microsoft Edge on macOS with a dark Canva interface. A new 16:9 presentation, a landscape video, a selected text box, a rectangle and a stock photo were inspected. The creation categories, text effects, animation panel, position panel, photo adjustments, crop panel, video toolbar, volume, speed, captions, transcript, timeline and presenter window were visible. Menus can change with selection and account.

The reference window was very large. The screenshots in the conversation were rendered at roughly 3420 by 1920 image pixels. Browser chrome occupied the top part of those screenshots. Treat these as screenshot coordinates only. CSS pixel sizes depend on the capture scale. The values below describe approximate proportions and are initial tuning targets. Capture at normal desktop widths as well.

| Evidence | Use |
| --- | --- |
| Observed | Labels and states explicitly identified in the Canva reference session |
| Documented | Behavior described in the linked Canva Help pages |
| Proposed | Implementation detail or behavior that needs comparison with a live reference |
| Variable | Depends on design type, plan, locale or rollout |

## Visual foundations

### Color and surfaces

The observed editor used a dark theme. Use a near black workspace, a slightly lighter sidebar and panel, light text, muted gray secondary text and thin gray borders. The top bar runs from cyan through blue to purple. Purple marks selected controls and active tabs. The canvas itself starts white. The sample colors below are proposed starting values. Sample the target screenshot to obtain final values.

| Token | Initial value | Usage |
| --- | --- | --- |
| workspace | #141619 | Area behind the canvas |
| rail | #202226 | Left icon rail |
| panel | #22252a | Expanded sidebar |
| surface | #2c2f34 | Buttons, cards and menus |
| border | #42454c | Outlines and dividers |
| text | #f4f4f5 | Main labels |
| secondary | #b9bac0 | Supporting labels |
| active | #8b3dea | Selected buttons and accents |
| selection | #a374ff | Object bounds and focus accents |
| top start | #00b9c2 | Header gradient left |
| top end | #7425df | Header gradient right |
| canvas | #ffffff | New page background |

Use a clean sans serif face with consistent metrics. The inspected text default was Canva Sans at size 34. Supply a licensed font with comparable metrics if the exact font is unavailable. Keep type rendering stable across controls and canvas. Buttons use rounded corners and generous horizontal padding. Menus have a small shadow and a clear boundary. Avoid putting shadows on every surface.

### Layout regions

| Region | Anchor | Behavior |
| --- | --- | --- |
| Home navigation | Left edge | Vertical rail with create action and navigation |
| Home main | Remaining width | Greeting, search and scrollable content |
| Creation dialog | Center | Dim background, category list and results |
| Editor header | Top of app viewport | Fixed document and sharing controls |
| Editor rail | Below header, far left | Icon above label, vertical scroll when needed |
| Content panel | Right of rail | Scrollable content for the active tab |
| Panel divider | Right edge of panel | Resize handle and collapse action |
| Workspace | Remaining area | Dark surface with centered page |
| Context toolbar | Above selected page | Changes with selected object |
| Object actions | Near selection | Compact floating controls |
| Navigator | Below page | Slides or timeline according to design |
| Status bar | Bottom of workspace | Zoom, page navigation and help |

The reference creation dialog occupied most of the window, with a close button just outside the upper right corner. The left category list was narrower than the result area. The editor rail remained visible while a wide panel opened beside it. In the expanded Cora view, the panel took roughly two fifths of the screenshot width including the rail. In the selected text view, the panel was narrower. Panel size can be adjusted using the divider.

At smaller widths, preserve access to the canvas and header actions. Collapse panels when needed. Let long toolbars scroll or move secondary actions into More. Keep dialogs within the viewport and scroll their content. Do not shrink text until it becomes illegible.

### Interaction styling

Every actionable control needs default, hover, keyboard focus, pressed, selected, disabled and loading states where relevant. Hover should reveal tooltips for icon only controls. Selected tabs need a visible indicator and an accessible selected state. Disabled controls should explain the prerequisite when useful. Keep the pointer and focus behavior consistent.

Use immediate visual feedback for selection. Use short transitions for opening panels and menus. Respect reduced motion preferences. Avoid layout shifts when loading thumbnails. Use skeletons with the same aspect ratio as the final cards. Escape dismisses the topmost overlay and restores focus to its trigger. Outside click dismisses transient menus when doing so will not discard unsaved input.

## Home dashboard

### Navigation

Place Create a design near the top of the left rail. Below it show Cora AI, Home, Projects, Templates, Brand, Print Shop, Dream Lab and More where available. The active destination uses an accent. Notifications and account or team options belong near the lower rail or account area. The navigation toggle expands or collapses labels.

Home should preserve the scroll position when returning from a project. Projects opens a library with search, filters, folders and recent designs. Templates opens searchable template browsing. Brand opens brand assets. Print Shop opens product browsing. More exposes additional destinations appropriate to the account. Account menus should show current team and account state.

### Main content

The reference heading read What will you Canva today? Place it above a prominent Search anything field. Home and Templates toggles sit near the search area. Search should accept plain text and show matching formats or templates. A query should survive opening and closing the result view. Clear restores the original content.

Below search, show horizontal cards for common design types. Include a colored format illustration, label and dimensions where applicable. The reference included Business Card, Education, Landscape Video, Presentation, Twitter / X Post, Flyer, Document, Instagram Post, Poster, Doc, Photo editor, Magic Layers, Custom size, Upload, Social media, Video, Print, Whiteboard, Sheet, Code, Website and Email. Each card opens the corresponding creation flow. Horizontal arrows advance the list without changing the page scroll.

Continue designing shows project thumbnails with title, type, last edited time and page count. Each card has an overflow menu and may offer copy, rename or share actions. Opening a project loads its saved design. Rename edits the title in place. Copy creates a separate design. See all recent designs opens the project library. Use a placeholder while a preview is being generated.

Further down, include Templates for you, Browse template categories, Quick actions and print products. Template cards show artwork, a title or accessible name, favorite and more actions, and a slide count or play control when relevant. Quick actions include Generate image, Remove background, Generate quiz, Generate word search, Generate flash cards, Avatar Me, Invent a species, Remove video BG, Generate dynamic QR code and Generate image edits. Print product cards show product type and current price where available. Prices must come from a configurable catalog.

## Create a design dialog

### Structure

Open a centered modal over a dimmed Home screen. Place Create a design at the top left and a close X at the upper right. The left column contains For you, Education, Presentations, Social media, Photo editor, Videos, Printables, Docs, Whiteboards, Sheets, Websites, Custom size, Upload and More. Highlight the selected row in purple. The right region holds the search field and category content.

The search field reads What would you like to create? Search by format name and synonyms. Matching results should show their name, icon and size. Selecting a result opens the editor for that format. A blank query returns to the category. Category selection changes the right region without creating a project.

### Format catalog

| Category | Reference entries |
| --- | --- |
| Education | Worksheet A4 portrait, Education Presentation 16:9, Educational Video, Education Infographic, Classroom Poster A2 portrait, Google Classroom Header, Class Schedule A4 landscape, Group Work, Classroom Announcement, Classroom Newsletter A4 portrait, Virtual Background, Brainstorm, Mind Map, Flashcard |
| Presentations | Presentation 16:9, Presentation Mobile, Presentation 4:3, Brainstorm Presentation, Game Presentation |
| Social media | Instagram Post 4:5, Facebook Post, Instagram Story, WhatsApp Status, Link in Bio, Facebook Cover Landscape, Instagram Reel, TikTok Video, YouTube Thumbnail, YouTube Intro, Animated Social Media, Social Media, YouTube Banner, Twitter / X Post, Pinterest Pin 2:3, LinkedIn Background Photo |
| Videos | Landscape Video, Mobile Video, Facebook Video, Instagram Reel, TikTok Video, YouTube Video, YouTube Video Ad, Video Collage Square, LinkedIn Video Ad, Pinterest Video Pin 2:3, Video Message, Slideshow Video |
| Printables | Business Card, Poster A2 portrait, Invitation, Flyer US, Postcard A6 landscape, Tag Landscape, Gift Certificate Landscape |
| Docs | Doc Digital and Browse templates |
| Photo editor | Upload, example images, Background Remover, Magic Eraser, Magic Grab, Grab Text and Background Generator |

The reference Home cards displayed Presentation and Landscape Video at 1920 by 1080 px, Instagram Post at 1080 by 1350 px, Twitter / X Post at 1600 by 900 px, Business Card at 3.5 by 2 inches, Flyer at 8.5 by 11 inches, Document at 21 by 29.7 cm, Poster at 42 by 59.4 cm and Website at 1366 by 768 px. Use catalog data for other dimensions and labels. Whiteboard and Sheet can use an expanding working area. Doc and Email may use automatic sizing.

### Custom size

Display Width, Height and Units in a horizontal row followed by an aspect ratio lock and Create new design. The reference empty form showed px and disabled lock and create actions. Accept positive values within configured format limits. Show an inline error for invalid values. Changing units should preserve physical size when supported. Locking the ratio links width and height. Unlocking permits independent values. Create only after validation and open a blank canvas with the resulting dimensions.

### Upload and photo entry

Upload opens the system file picker. Handle cancellation without creating a project. Show upload progress, supported file errors and a preview after import. Photo editor opens the selected photo for editing. Quick actions that require a paid plan should display the appropriate availability state. Do not automatically run a destructive transformation when merely browsing a card.

## Template browsing

### Panel and results

Select Templates in the editor rail. The search field should reflect the current format, such as Search Presentation templates. Put Show filters at the right edge of the field. Below it, display horizontal topic chips. The observed presentation topics included Christmas, Portfolio, Business, Pitch deck, Marketing, Nature, Group project, Brainstorm, Project proposal and Brand guidelines.

Render a scrolling grid with preview artwork in its original aspect ratio. The reference used two columns at its wide panel size. Cards can show slide counts, a play preview and a details action. Clicking a card opens its template details or the supported apply flow. Keep the search and scroll position when returning from details.

### Filters

The observed filter panel contained Color, Language and Styles. Color offered gray, Royal blue, Light blue, Turquoise blue, Grass green, Lime, Yellow, Orange, Coral red, Pink, Purple, White and Black plus Add a new color. Styles included Minimalist, Playful, Organic, Geometric, Elegant and Digital. Language was a selector. Clear all displayed the selected filter count. Apply filters committed the choices.

Keep draft filter values until Apply filters is pressed. Clear all resets the draft values. Show the applied filter count on the trigger when supported. Combine filter conditions consistently and provide an empty state with a clear action. Preserve the search query when changing filters.

### Template data and application

A template record needs an identifier, title, format, dimensions, page count, preview images, topic tags, style tags, language, color tags, plan availability and editable page content. Page content contains object geometry, text runs, media references, styles, timing and links. Use licensed examples with varied composition and density.

A preview should allow moving through pages and show animation when available. Applying one page inserts or replaces that page according to the chosen action. Applying all pages should explain the scope before replacing existing work. Keep the existing design undoable. Resolve asset references before committing and show a useful error if an asset is missing. Never flatten an entire template into one image when editable objects are expected.

## Editor shell

### Header

Keep the header fixed across the top of the application viewport. The reference showed a cyan to blue to purple gradient. At the left place Home, File, Resize, Editing and the history and save controls when available. Editing opens a menu with Editing, Commenting and Viewing. The observed descriptions were Make changes, Add feedback and Read-only.

Place the editable design title toward the right. Follow it with available upgrade, collaborator, analytics and comment controls. Present appears for presentations. Video showed Preview and Post to WhatsApp. Share is the primary light button at the far right. Use the selected format to determine which actions appear. Keep a clear saved or saving indicator beside the document controls.

Clicking the title should focus a text field. Enter commits and Escape exits editing. Trim whitespace and handle an empty title with a default name. Undo and redo should be disabled when their histories are empty. Saving should show pending, saved and failed states. The document should remain usable while saving.

### File menu

Use a vertical menu anchored under File. Separate related actions with spacing or dividers where the reference uses them. The inspected menu contained the design title and edit action, Create new design, Upload files, Make a copy, Page view, Rulers and guides, Save, Make available offline, Star, Download, Print, Version history, Move to trash, Settings, Accessibility, Find and replace text, Open in desktop app and Help.

Each item needs a distinct result. Create new design opens the creation dialog. Upload files opens the file picker. Make a copy creates a separate design. Page view exposes the supported navigator views. Rulers and guides toggles measurement overlays. Save reflects persistence state. Offline availability should report whether the design is available locally. Star toggles the favorite state when available. Download opens the export panel. Print opens the supported print workflow. Version history lists saved versions when available. Move to trash uses the product's recovery flow. Find and replace opens a search panel with match navigation and replacement actions. Show disabled items with muted text and prevent activation.

Settings opened Video playback quality, Locale settings, Use English formulas and Show comment badges. Locale settings opened a view with Back, an English (US) selector and Select locale. The view explained its effect on dates, numbers and screen readers. Keep Select locale disabled until a change is valid. Quality choices should affect playback preview. Formula language should affect supported formula entry. Comment badges should show or hide comment markers.

### Resize menu

The observed menu contained Resize, Translate and Transform into Doc. Each row had a short description. An upgrade action appeared beneath the menu. Resize should open a format and dimension selector. Provide a copy and resize action where supported. Translate should allow choosing target languages and previewing the translated result. Transform into Doc should create a document from compatible content. Availability and plan gating are configurable.

### Share panel

Open a panel headed Share design. The observed panel showed visitor count, Share settings, People with access, Add people, the owner, an Access level selector, Copy link and Personalize your link. The initial access level was Only you can access. The lower section listed Download, Present, Public view link, Website, Microsoft PowerPoint, Google Drive, Embed and See all.

Show selected recipients as chips with supported roles. Validate entries and display access scope before changes. Copy link should show a success message and preserve the selected access scope. Personalize your link should validate the custom value and display availability. Public link actions should show their audience. Use a local simulation of sharing for a self contained build and make its limits visible.

### Comments

Clicking the comment icon opens the comments panel. Show threads in chronological order with author, time, body and resolved state. A selected object can have an anchored comment. Clicking an anchor should select or reveal the relevant object. Provide reply, resolve and reopen actions where supported. Show empty and loading states. Commenting mode should permit feedback without allowing direct object edits. Avoid sending notifications unless an actual configured service supports them.

## Sidebar and content libraries

### Rail behavior

The reference rail showed Cora, Templates, Elements, Text, Brand, Uploads, Tools, Projects, Apps, Audio and Captions. Additional installed tools appeared below. Each icon has a text label. The selected tab uses purple emphasis. Selecting a tab opens its panel next to the rail. Selecting the active tab or collapse control can close the panel. The divider has a drag handle and a collapse arrow. Keep the canvas centered within the remaining area.

### Elements

Place Search elements at the top. Show Recently used with See all, a horizontal list and a next arrow. Recommended for you may appear after insertion. Below, Browse categories contains Shapes, Graphics, Photos, Videos, 3D, Forms, Animations, Audio, Sheets, Tables, Charts, Frames, Grids and Mockups.

An asset card should support insertion and a details popup. The popup can show a larger preview, title, creator, availability and related results where supported. Hover can reveal play or more actions for moving media. Search results should have type filters. Scroll should load more results without resetting the query. Inserting an asset should select it on the active page and add one history entry.

Shapes should include common geometric forms and lines. Graphics can have editable colors. Photos open image editing controls after selection. Videos expose duration and playback. Frames accept media and retain their shape when replacing media. Grids contain multiple media slots. Tables and charts should have editable data. Provide empty and unavailable states for every category.

### Text

Place Search fonts and combinations above Add a text box and Magic Write. The reference showed Brand Kit with an expand control and Edit, Add your brand fonts, Default text styles and Dynamic text. The style rows were Add a heading, Add a subheading and Add a little bit of body text. Dynamic text included Page numbers. App cards and font combinations appeared farther down.

Add a text box inserts a centered editable paragraph. Heading and subheading insert different default typography. Dynamic page numbers should update when pages are reordered. Search should filter fonts and combinations. A combination can contain coordinated styles. Preview the style before insertion. Magic Write should open a writing workflow when a service is available.

### Brand

Show brand kits and available logos, colors and fonts. Allow selecting a kit when multiple kits exist. Clicking a logo inserts it. Clicking a color applies it to the current compatible selection. Clicking a font applies it to selected text. Show plan indicators for unavailable features. Use seeded brand data in the demonstration.

### Uploads

The observed panel had Search keywords, tags, color, Upload files, Upload options and Record yourself. Show uploaded images, videos and audio with thumbnails and duration where relevant. Use progress indicators and clear failure messages. Support drag and drop from the library onto the canvas. File cancellation leaves the current design intact. Offer media management actions from the card menu where supported.

### Tools

The observed tools included Select, Draw, Shapes, Lines, Sticky notes, Text, Signature and Tables. Select is active initially. Draw should expose supported brush types, colors and weight. Shapes and Lines should insert or draw the chosen geometry. Sticky notes should have editable text and color. Text inserts a box. Tables should allow choosing dimensions. Signature should open a signature creation flow with a preview. Keep the active tool visible and allow Escape to return to Select.

### Projects and Apps

Projects includes Search your content and an ownership selector initially showing Your projects. Show matching designs and folders. Selecting a compatible asset should insert it. Opening a design should preserve the current document state.

Apps includes Search Canva apps, Discover, Your apps and Collections. The observed examples included Figma to Canva, Simplebooklet, GIPHY and YouTube Embed. Each card needs a title, short description and more menu. Opening an app should show its supported interface. Use configured integrations or an explicit unavailable state. A mock app should perform a real local action where possible.

### Audio and Captions

Audio includes Search audio, Show filters, suggested searches, Voiceovers, Record voiceover and Generate AI voice. Track cards should allow preview and insertion. The timeline should display the inserted track. Captions includes a style selection and Apply captions to. The observed empty state disabled the media selector and Generate captions. With one suitable clip, the selector showed All selected (1 of 1 suitable).

Caption styles included Classic, Pixel Pop, Momentum, Click Bait, Highlighter, Studio Style, Evergreen, Peach Pop, Bold Pop, Cherry Glow, Pen Pal, Big Ideas, Blockout, Editorial, Bold Lime, Newsroom, Solar Sign, Refined and Popcorn. Style choices should preview typography and color. Generated captions should be timed, editable and synchronized with the source. Transcript is a separate panel with search, editable text and pause duration adjustment where available.

## Canvas interaction

### Geometry and coordinates

Store each object in document coordinates. A page has width, height, background and an ordered collection of objects. Each object has a stable identifier, type, transform, style and content. Transform includes x, y, width, height and rotation. Store opacity and lock state separately. Render the page at a viewport scale calculated from zoom and available workspace. The page should remain centered when the sidebar changes width.

Use an inverse transform to map pointer coordinates into document coordinates. Account for page origin, zoom and rotation. Hit testing should select the topmost visible object under the pointer. A locked object should respect its lock state. Clicking blank canvas clears selection. Clicking a selected text object again or double clicking enters text editing.

### Selection

Draw a purple outline around the selected object. Shape and photo selections showed handles at edges and corners, with a rotate handle. Text selection showed side and corner handles plus move and rotate controls. Place compact actions near the selection without covering important content. The observed actions varied among Link, Comment, Lock, Duplicate, Delete and More.

Shift click adds or removes an object from the selection. A drag selection rectangle should select intersecting objects where supported. Multi-selection displays a shared bounding box. Grouping preserves relative geometry. Ungroup restores individual objects. Escape exits text editing, then clears selection. Keep selection stable while a toolbar field has focus.

### Moving and resizing

During drag, show immediate visual movement and alignment guides. Snap near page edges, page center and other object edges where supported. Commit the final transform on release. A drag should create one undo entry. Holding a supported modifier can temporarily change snapping or constrain movement.

Corner handles resize both dimensions. Edge handles resize the corresponding axis. Ratio lock should preserve proportions when enabled. Text boxes should reflow according to their width. Image crop should preserve the source image and change the visible region. Rotate around the object's center and show an angle readout where supported.

### Position

Position opens a panel with Arrange and Layers. Arrange showed Forward, Backward, To front and To back. Disable unavailable directions. Align to page showed Top, Left, Middle, Center, Bottom and Right. The inspected text box disabled Middle and Center in its current position. For multiple selected objects, align against selection bounds and expose supported distribution controls.

Advanced fields showed Width, Height, Ratio, X, Y and Rotate. Text height was disabled because content determined it. Values should use document units. X starts at the left edge and Y at the top. Committing a field should update the canvas. Ratio lock links width and height when supported. Layers should show stacking order and allow selecting hidden objects. Reordering a layer should change overlap immediately.

### Rulers and guides

Rulers should appear along the top and left of the workspace when enabled. Their ticks must track zoom and page origin. Drag from a ruler to create a guide. Move a guide by dragging it. Remove it through the supported action. Guides should assist alignment and remain absent from exports. Store guide positions in document units.

## Text formatting

### Toolbar order

The selected text toolbar showed font family, font size with minus and plus, current text color, Bold, Italics, Underline, Strikethrough, Uppercase, alignment, List, List settings, Advanced settings, Transparency, Effects, Animate and Position. Keep these controls in a floating horizontal bar above the page. Allow overflow when the viewport is narrow.

The reference inserted a paragraph in Canva Sans at size 34. Show the current family and size in their controls. Font search filters the available family list. Selecting a font should preserve content. Size inputs should accept valid positive values and reject invalid entries. Formatting a text range affects the range. Formatting an object affects its text as supported.

### Spacing and typography

Advanced settings showed Letter spacing, Line spacing and Anchor text box. The first two have sliders and numeric steppers. The anchor options were start, middle and end. More settings opened a larger panel with Spacing, Formatting and Typography. Text position offered None, Superscript and Subscript. Kerning and Ligatures were visible.

Changing spacing should update layout without losing text. The anchor determines the point held fixed as the box grows. Superscript and subscript should adjust baseline and relative size. Apply kerning and ligatures only when the font supports them. Preserve per range formatting when editing other text.

### Color

Clicking the current color opens a panel with Search text colors, Show list view, current text colors, Pick a color and Add a new color. Brand Kit colors can appear. Default solid colors and Default gradient colors have See all actions. The inspected solid swatches included black, white, gray, red, pink, purple, blue, teal, green, yellow and orange.

A custom picker should support a hex value and a visual color area. Invalid hex input should not change the current color. Apply the selected color immediately when valid. Gradient swatches carry direction and stops. The observed examples included 90 and 180 degree linear gradients. A multicolor graphic may expose multiple color buttons. Change only the selected color slot.

### Effects

The observed panel listed Drop, Glow, Echo, Outline, Background, Splice, Hollow, Neon and Glitch. Shape contained Curve. Advanced effects included Neon Lights, TV Static, 70s, Sci-fi, Screenprint, Western, Graffiti, Bubble, Aerobics, Arcade, Cosmic and Pixel.

Show a preview tile for each effect. Selecting a tile marks it active and reveals supported controls. Drop and shadow effects can use offset, direction, blur, transparency and color where supported. Outline can use thickness and color. Curve should expose a curve amount. Use the actual available parameters for each preset. Allow removing the effect. Update the selected text live and preserve its underlying content.

### Animation

The reference Animate panel contained Page and Text tabs for selected text. Text showed Appear on click, Create an Animation, Suggested, General and Add-on effects. Suggested examples included Typewriter, Ascend, Shift, Merge, Block, Burst, Bounce, Roll, Skate, Spread and Clarify. General included Rise, Pan, Fade, Pop, Wipe, Blur, Succession, Breathe, Baseline, Drift, Tectonic, Tumble, Neon, Scrapbook and Stomp. Rotate appeared in Add-on effects.

Use selected state for the active preset. Preview the effect when selected. For supported presets, show speed, direction and intro or outro duration. Create an Animation should capture a path from a drag. Allow cancel and replay. Appear on click should defer the element during presentation. Page animations and element animations must have separate state.

## Shape and image controls

### Shapes

The selected rectangle showed Edit, Current color, Stroke style, Corners, text formatting, Transparency, Effects, Animate, Position and Copy style. Stroke style opened No border, Solid, Long dashes, Short dashes and Dots. Stroke weight used a slider and numeric field. Corners opened Corner rounding and Sides.

A border style with positive weight should render around the shape. No border should suppress the stroke. Corner rounding should respect the shape bounds. Sides should change a supported polygon. Editing text inside a shape should retain shape geometry. Copy style should transfer compatible visual settings.

### Photo toolbar

The inspected photo exposed Edit, Replace, BG Remover, Eraser, color controls for the selected asset, Stroke style, Corner rounding, Crop, Flip, Transparency, Animate, Position and Copy style. The exact toolbar depends on the asset. Replace should preserve placement where possible. Flip should support horizontal and vertical reflection.

### Edit image

The panel showed Select with All, Element, Area, Foreground, Background and Text. Tools included Adjust, Magic Layers, Magic Edit, Upscale, BG Remover, Magic Eraser, Image to Video and BG Generator. Some actions carried Pro labels. Style Match included None, Scrapbook, Etching, Doodle and Gold glitter. Filters included Soft, Vintage, Mono, Color Pop and Duotone. Shadows included None, Glow, Drop, Outline and Curved. Apps included Vectorify, Texture, Screen, Shape Cropper and Frame Maker.

Use the selection mode to determine the region affected by supported tools. A processing action should show progress and allow cancellation where practical. Preview results before committing. Provide reset for reversible adjustments. A local implementation should expose which transformations it actually supports.

### Adjust

Show Auto-adjust and grouped sliders. Each slider has a numeric input. The reference started at zero for the inspected adjustments.

| Group | Controls | Rendering intent |
| --- | --- | --- |
| White balance | Temperature, Tint | Change warm and cool balance and green and magenta balance |
| Light | Brightness, Contrast, Highlights, Shadows, Whites, Blacks | Adjust overall and selected tonal ranges |
| Color | Invert, Vibrance, Saturation, Color edit | Invert channels, change intensity and target sampled colors |
| Texture | Sharpness, Clarity, Vignette | Adjust edges, local contrast and the image perimeter |

Color edit showed sampled swatches for the image. Store values per supported color range. Reset adjustments should be disabled at defaults and enabled after changes. Keep slider and numeric values synchronized. Apply changes non destructively in the document model.

### Crop

Crop opened a dedicated panel with Crop and Expand modes, Smart Crop, Aspect ratio and Rotate. Visible presets included Freeform, Original, 1:1 and 16:9, with a next arrow for more. Rotate had a slider, Auto and numeric field. Cancel and Done appeared at the bottom. The canvas displayed crop handles.

Freeform allows independent edges. Original locks the source ratio. A fixed ratio constrains the crop rectangle. Dragging the image inside the frame changes the source region. Rotate updates the preview. Done commits the crop. Cancel restores the prior geometry. Expand should present its available workflow. Preserve the original asset and crop parameters so later edits remain possible.

## Presentation and PowerPoint

### Editor layout

The reference 16:9 presentation used a 1920 by 1080 pixel slide. The page navigator appeared below the canvas. It showed a selected thumbnail, page number, editable page title and Page options. Add page and a separate page type dropdown sat beside it. Notes and Show timer appeared at the bottom left of the workspace. Zoom, Pages, slide count, Grid view, full screen and Help appeared at the bottom right.

Clicking a thumbnail should switch the active slide. Add page inserts a blank slide after the current one. The page type menu should show supported alternatives. Page options should offer available actions such as duplicate, delete and move. Dragging thumbnails changes the slide order and preserves their contents. Use undo for each committed operation.

### Notes

The Notes panel showed Page 1 and an editable page title. It contained Font size, Download notes, Close, a text area with the placeholder Start writing, or generate presenter notes quickly, a speaking-rate control, a character counter, Generate notes and More generation options. The inspected counter showed 0 out of 5,000 characters used. The speaking rate displayed 140 words per minute. Font size options were Small 14px, Medium 20px, Large 32px and Extra-Large 40px.

Store notes per slide. Update the character count while typing. Estimate speaking time from the current word count and selected speaking rate. Keep font size a display preference. Download notes should become available when notes exist. Generate notes should open a generation flow using the active slide content and configured generation service. Show progress and allow reviewing generated text before replacing existing notes.

### Present

The inspected menu offered Full screen and Presenter view. Full screen shows the active slide to the audience. Presenter view opens a separate presenter window. The initial presenter notice offered Got it and Don’t show this message again. The audience window showed a notice explaining that it displays what the audience sees, with Enter full screen mode and a close control.

The presenter window showed a large slide preview, thumbnail strip and a right panel with Notes and Canva Live. The top toolbar showed current time, elapsed time, reset and pause, drawing and visual controls, timing, remote control, more options and close. The preview overlay showed previous and next, slide count, zoom and full screen. The notes panel had text size controls and an edit action.

Keep presenter and audience state synchronized. Keyboard navigation advances the audience slide when focus is outside text input. Show disabled previous or next controls at the ends. Pause and reset the elapsed timer independently of slide navigation. Temporary drawing and visual effects should not modify saved slide content. Closing should restore the editor and its active slide. The audience window should omit presenter notes and private controls.

### PowerPoint output

The Share panel listed Microsoft PowerPoint. Implement a real PPTX export for supported objects. Preserve slide dimensions, order, text, colors, images, shapes, links and notes where supported. Map supported animations and transitions to the target format. For unsupported effects, use a documented fallback and show an export summary. Keep text editable when possible. Validate the generated file with a compatible presentation reader. A PDF preview should preserve page order while omitting unsupported motion.

## Video editor

### Workspace

The reference landscape video opened with a white canvas and a timeline below. The initial scene duration was five seconds. The play button appeared between 0:00 and 0:05 beneath the canvas. The timeline ruler showed 0s, 10s, 20s, 30s and 40s. The left edge held a vertical playhead. Add elements, Add media/blank with or drag and drop media, and Add audio were separate rows. The timeline extended beyond the current scene duration.

The top bar showed Preview, Post to WhatsApp and Share. The lower bar contained Zoom page, zoom slider and percentage field, Pages, current and total time, Grid view, Preview and Help. The expanded sidebar reduced available workspace width. Keep the canvas centered and the timeline aligned with the workspace.

### Timeline model

A video has ordered scenes, each with a duration and an ordered visual object list. Timed objects have a start and end within a scene. Media clips also have source start, source end and playback rate. Audio tracks can span scenes where supported. The timeline ruler maps seconds to horizontal pixels. Maintain a separate playhead time and a scale for timeline zoom.

Compute playable duration from source interval divided by playback rate. Bound source start and end to the original media duration. Recalculate scene and project duration after changes. For transitions that overlap scenes, account for the overlap in the total duration. Keep all times in a consistent high precision unit internally. Format displayed time as minutes and seconds.

### Insert media

Add media/blank opened Uploads, Stock videos, Stock photos and Blank. Stock videos opened Search videos and Show filters. Selecting a stock clip inserted it and changed the scene duration to the clip duration in the inspected example. The selected clip was twelve seconds long. The timeline displayed its thumbnail, Page options, 12.0s and start and end trim handles.

Drop media onto the timeline to insert at an indicated position. Drop onto an existing frame to replace its contents where supported. Drop onto the canvas to add a visual layer. Show the intended drop location. Keep the media aspect ratio and provide crop controls for filling a frame. Canceling a file picker leaves the scene unchanged.

Add elements should open the compatible element library. Adding a text or shape layer should show it on the canvas and its timing in the timeline where supported. Add audio opens the audio browser. Selecting a track inserts it into the audio row.

### Video selection

The selected stock video exposed Edit, Replace, Trim a 12 seconds video, BG Remover, Volume, Captions, Transcript, Speed, current color, Crop, Flip, Transparency, Animate, Position, Comment and Delete. BG Remover was disabled for the selected clip. Show controls according to the media type and availability.

Edit opens the supported video editing panel. Replace opens media selection and retains supported placement. Trim focuses the source range. Volume opens Mute, slider, numeric input and Balance all. The inspected volume field showed 100. Speed opened a slider and numeric field showing 1. Crop opens the crop panel. Flip reflects the clip visually. Transparency affects the visual layer. Animate controls supported visual animation. Position opens geometry and layers. Comment anchors feedback. Delete removes the selected clip and supports undo.

### Trim and split

A selected clip shows start and end handles on its timeline segment. The inspected clip showed 0 and 12 seconds. Dragging the left handle changes source start. Dragging the right handle changes source end. Show a time tooltip and the boundary frame while dragging. Clamp to the available source range and keep a positive duration.

The clip menu should expose Split clip when the playhead lies inside the clip. Split creates adjacent segments with matching source offsets. Preserve the original asset and non destructive trim values. Moving a segment changes its position on the timeline. Reordering scenes recalculates all later start times. Undo restores the preceding ranges and order.

### Speed

Use a slider and numeric input for playback rate. The default is 1. A rate of 2 plays the same source interval in half the time. Update the displayed duration and timeline width after a change. Keep the source range stable unless the user edits it. Validate the supported rate range. If audio rate handling differs, expose the supported behavior clearly.

### Audio

The Audio panel showed Search audio, Show filters, suggested searches and Voiceovers. Voiceovers contained Record voiceover and Generate AI voice. Tracks appeared in browsing sections with See all. Search and filter results should preserve the query. Preview should play a sample without inserting it. Selecting a track inserts it into the audio row.

A track should show its title, waveform where available, start and end. Drag its body to move it. Drag trim handles to change the audible interval. Adjust or Slip changes the source portion inside that interval. Split at the playhead creates two source ranges. Provide supported fade in and fade out controls with numeric values and sliders. Volume and mute should be independent of visual opacity. Balance all should apply supported balancing across audio and video sources.

Record voiceover should offer start, stop and preview. Request microphone permission only when recording is initiated. Generate AI voice should accept text and available voice settings when a service is connected. Show duration before or after insertion. Keep audio synchronized when clips move or change speed. Prevent overlapping audio from clipping in the final mix.

### Captions

The Captions panel showed Select a style, Apply captions to and Generate captions. With one suitable clip the selector showed All selected (1 of 1 suitable). Without suitable media the selector and generation button were disabled. Styles included Classic, Pixel Pop, Momentum, Click Bait, Highlighter, Studio Style, Evergreen, Peach Pop, Bold Pop, Cherry Glow, Pen Pal, Big Ideas, Blockout, Editorial, Bold Lime, Newsroom, Solar Sign, Refined and Popcorn.

Selecting a style should preview text appearance. Selecting media should determine the source for transcription. Generate captions should show progress and create timed editable text. If no speech is detected, show a clear result. Caption segments need start, end, content and style. Editing the text should preserve timing. Moving or trimming source media should update captions according to supported synchronization rules.

### Transcript

The Transcript action opened a separate panel. It showed generation progress, Search Transcript, a text area and a toggle labeled Adjust the duration of every pause in the transcript. A pause slider displayed milliseconds. Search should highlight matching text. Selecting a transcript segment should seek to the corresponding time. Pause adjustment should preview the timing change. Text based cuts should retain source offsets and update the timeline. Keep transcript editing and caption styling separate.

### Preview

The inspected Preview opened a viewer with Pause, a seek bar and elapsed and total time. The selected clip showed 0:12 total. Play and pause control playback. Seeking changes the frame and current time. Close returns to the editor. Preview should composite visible layers, animation and audio at the playhead. At the end, provide a replay action. Playback should stop or pause when editing requires a stable frame.

### Video export

Offer supported video formats, quality and page selection. Show output dimensions, total duration and the selected scenes. Render source ranges, speed, crop, layer order, text, captions, audio fades and transitions. Display progress and errors. Export should produce a playable file. Verify timing and audio against preview. Exact export choices depend on the selected design and plan.

## Documents

This section specifies a proposed implementation using Canva's documented document capabilities. Inspect the target Docs editor before matching its exact labels and spacing.

Use a flowing document with a title and editable blocks. Support Digital, Pageless, A4 and Letter page types where available. Add paragraphs, headings, lists, links, dividers, dates, banners, tables and embedded media. The insertion menu should support search and keyboard selection. Show a contextual toolbar for selected text or media. An outline should navigate headings in long documents.

Enter creates a paragraph. Enter in a list continues the list, and an empty list item exits it. Shift Enter inserts a line break where supported. Preserve selection through formatting actions. Support text alignment, indentation, font, size and color. Links should have an editable destination and remove action. Tables should support cell editing and row and column operations.

Page type changes should recalculate the view without losing content. Manual page breaks should remain at the intended position. Print preview should show page boundaries and margins. Columns should support the available layout choices, including up to four elements as described in Canva's Docs guide. Export should preserve text and supported formatting.

## Sheets

This section specifies a proposed implementation using Canva's documented Sheets capabilities. The reference session did not open the full Sheets editor.

### Grid

Display column letters, row numbers, cells and a selected range. Clicking selects a cell. Shift click extends the range. Double click or typing enters edit mode. Enter commits and moves to the next cell. Escape cancels the current edit. Keep the formula bar synchronized with the active cell. Support rectangular paste from a spreadsheet and fill handles where available.

### Data and formulas

Store raw values, formulas, displayed values and formatting separately. Support text, numbers, dates, currency, booleans and errors. A formula beginning with equals should parse references and functions. Recalculate dependent cells after a change. Display an error in the affected cell for invalid references or circular dependencies. Include common functions such as SUM, AVERAGE, COUNT, IF, ROUND, SUMIF and lookup functions. Support absolute and relative references.

### Controls

Provide number formatting, font size, emphasis, text and fill colors, borders, alignment, wrapping and cell dimensions. Row and column menus should expose supported insert, delete, resize and freeze actions. Sort must preserve row relationships. Filters should visibly indicate the active condition. Selecting a data range and choosing Actions then Magic Charts should create a chart from the selection where available. Support importing CSV or XLSX and exporting supported data formats. Keep sheet tabs and selection state persistent.

## Whiteboards

Use an expansive canvas with pan and zoom. Place tools for Select, Draw, Shapes, Lines, Sticky notes, Text, Signature and Tables in the tool panel. Drawing should support available stroke colors and weights. A connector attached to a shape should follow it when moved. Sticky notes should support text and color. A named section can contain a selected group of objects. Show section labels and preserve relative positions.

Provide multi-selection, grouping, alignment, layer order and undo. Panning changes viewport coordinates only. Zoom should preserve the focal point where practical. Keep rulers and guides optional. Support expanding a compatible page to a whiteboard with the existing objects retained. Show a navigation aid when the board grows beyond the viewport.

## Websites

Use page and section editing with responsive preview. Support text, images, video, charts, links and embeds. Pages should have a title, URL path and description where supported. Section navigation should link to the correct target. Preview desktop and mobile layouts. Resize on mobile should apply the selected responsive behavior.

Publish should open a workflow for the available domain options. Show the site address and supported settings, including social link preview. Preserve the draft when closing the publishing panel. A local build can publish to a local preview route. A real deployment requires a configured service and should report the resulting address and status.

## Print and social designs

Print presets use physical units and orientation. Display supported bleed and margin guides. Provide front and back pages for products that support them. PDF Print should expose supported crop marks, bleed and color profile options. Print ordering should show product, quantity, material, preview and price before any purchase.

Social presets use platform specific dimensions. Image posts use pages and the standard canvas. Reels and stories use the video timeline when appropriate. Keep preview overlays separate from exported content. Resize should preserve aspect ratio or offer a supported crop and reposition workflow. Export should retain the chosen dimensions.

## Charts and tables

A table is an editable grid inside the canvas. Double click a cell to edit text. Selecting a row, column or cell should show the matching controls. Add or delete rows and columns through contextual actions. Support border color and weight, fill, text formatting and alignment. Resizing should update geometry without losing content. Paste tabular data into cells.

A chart should keep its data source separate from its visual style. Offer supported chart types and an editable data panel. Changes to labels and values should update the preview. Provide color, legend, labels and axis settings where applicable. Handle empty data and invalid values. For linked data, preserve the link and indicate the source.

## Export and download

The inspected Download panel contained File type, Digital and Print presets for PDF, Compress PDF with a Pro marker, Advanced Settings and Download. The default was PDF Suggested. The final action was temporarily disabled while loading.

Show controls based on the selected format. PNG can expose size, quality and transparent background where supported. JPG uses a solid background and can expose quality. WebP and SVG can expose transparency where supported. PDF Print can expose bleed, crop marks and color profile. MP4 renders timed media and audio. GIF renders motion without audio. PowerPoint exports supported slide objects. CSV and XLSX export sheet data.

Select pages should offer applicable current, all and custom choices. Validate page ranges. A file size limit may apply to a single image page in supported formats. Show the unit and explain if the requested size cannot be achieved. Transparent background affects the page background. Opaque objects remain visible.

Before rendering, resolve all required assets and check supported settings. Show progress. Produce a real file with a meaningful name. Handle errors and retry. Keep the document editable after export. Do not include editor handles, guides or selection outlines in the output.

## Implementation contract

### Application state

Separate the saved document from transient editor state. A document contains its title, format, dimensions, pages, assets, notes, settings and revision. A page contains a stable identifier, background, ordered objects and optional timing. An object contains a stable identifier, type, transform, style, content, visibility, lock state and optional timing. Media objects refer to source assets and retain their crop and source ranges.

Transient state includes active page, selected objects, text range, hovered control, open panel, open menu, search query, draft filter values, viewport zoom, pan position, playhead and playback state. Changing a transient value should not create a document history entry. Preserve the active selection while a toolbar popover is open.

Implement document operations as reversible commands. A command records enough prior state to undo it. A drag creates one command on release. A slider can preview continuously and commit one change at the end. Text editing should coalesce nearby typing into sensible undo steps. Redo is cleared after a new edit following undo.

### Rendering

Use a consistent coordinate system for all pages. Transform document coordinates to the viewport using page origin and zoom. Use the inverse transformation for pointer input. Render visual objects in stacking order. Render selection handles, guides and tooltips in a separate overlay. Exclude overlays from exports.

Text layout needs actual measured font metrics. Preserve line breaks, alignment, line height, letter spacing and rich text ranges. Recalculate wrapping when width changes. Keep selection and caret positions stable when formatting changes. Use the same font assets in the editor and export where possible.

Image rendering needs source dimensions, crop rectangle, rotation, flip, opacity and adjustments. Fit and fill should preserve source proportions. Frame clipping should apply before compositing. Cache decoded assets and thumbnails. Avoid reloading media on every pointer move.

Video rendering needs a source time mapped from timeline time, active interval, rate and trim offsets. Seek accurately enough to show the expected frame. Composite active visual objects in order. Mix active audio tracks at their configured volumes and fades. Stop playback on project changes that require a stable frame.

### Persistence

Store projects and assets locally for the demonstration. Reopening a project must restore its content, geometry, styles, ordering and media references. Use durable storage for uploaded media. Show save progress and failure. Preserve unsaved changes when a save fails. Copy creates an independent document identifier while sharing immutable asset data where appropriate.

### Navigation

Home opens the dashboard. Projects opens the library. A format selection opens a new editor. Browser Back should return to the preceding route without discarding saved work. Opening a new project should not overwrite the current project. If a pending edit cannot be saved, show a clear choice before leaving.

### Search and catalog

Index format names, synonyms, template titles and tags. Search should tolerate case and common punctuation differences. Rank exact names ahead of partial matches. Search filters should combine deterministically. Use pagination or incremental loading for large catalogs. Preserve the result position after opening a preview.

Seed a varied catalog for the comparison. Include minimal, photographic, editorial, business, education and playful designs. Include single page and multi page designs. Provide editable source objects for each template. Include different aspect ratios and at least one animated example. Do not reuse the same composition with a color swap for every card.

### Accessibility

Expose names for icon buttons, selected state for tabs, checked state for toggles and expanded state for menus. Associate labels with numeric inputs. Keep keyboard focus visible. Trap focus in modal dialogs and restore it on close. Support keyboard navigation through menus and lists. Announce save failures, completed exports and meaningful selection changes. Respect reduced motion preferences.

### Keyboard behavior

Use platform appropriate shortcuts and display the matching modifier labels. Support undo, redo, copy, paste, duplicate, delete, arrow movement, select all and escape in the relevant editing context. Text fields must receive their normal typing shortcuts. Arrow keys move a selected object when the canvas has focus. A modifier can increase movement distance where supported. Escape should dismiss the topmost overlay first.

## Component specifications

### Button and toggle

A button has a label or accessible name, optional icon, disabled state and optional loading state. The active toggle remains visibly selected after activation. A disabled button should not execute. A loading button should prevent duplicate submissions. Preserve the position and width of a control while its label changes to a progress state.

### Popover and menu

Anchor the popover to its trigger. Prefer opening below or beside the trigger according to available space. Flip or shift it when it would overflow the viewport. A long menu scrolls internally. Clicking outside closes a transient popover. Escape closes it and returns focus to the trigger. Nested menus should close in reverse order.

Menu rows can have an icon, label, description, shortcut, checkmark or submenu indicator. Match the reference row spacing. Hover highlights one row. Keyboard navigation moves the highlight. A disabled row remains readable and cannot execute.

### Numeric input and slider

Pair sliders with editable numeric fields where the reference uses both. Display the unit beside the value. While dragging, update the preview. When typing, allow temporary incomplete input. Commit on Enter or blur after validation. Escape restores the last committed value. Clamp values to supported bounds or show a useful error. Do not let a zero width or negative duration corrupt the document.

### Color picker

Show current colors, document colors, brand colors and default swatches. The picker can display a custom color field and supported gradient controls. Swatch hover reveals the value. Clicking a swatch updates the current compatible target. Preserve alpha separately when supported. Search by common color name or hex. Show an empty state when there is no match.

### Card

A template or asset card reserves space for its preview. Show a title, format or duration metadata where relevant. Hover reveals supported actions such as favorite, play or more. Clicking the action must not accidentally trigger the card's main action. Show loading placeholders at the final aspect ratio. Keep image cropping consistent across cards.

### Tabs

Tabs change a panel's contents. Preserve each tab's query and scroll position where useful. The selected tab has a clear accent. Arrow keys move between tabs when the tab list has focus. Closing the panel should not remove a selected canvas object.

### Dialog

A dialog dims the underlying view and focuses its first meaningful control. Keep the heading, content and primary action visible. Long content scrolls within the dialog. The close action dismisses without committing draft values. A confirmation action commits the current valid draft. Show errors near the relevant field.

### Timeline ruler

The ruler displays time labels at intervals appropriate to the current scale. The playhead is visually distinct from the selection. Clicking the ruler seeks. Dragging the playhead updates the preview. Scrolling horizontally moves the visible time range. Maintain a minimum useful scale and keep the playhead within project duration.

### Page navigator

Display thumbnails in document order. A selected page has a visible border and number. Add page sits at the end of the navigator or at the insertion position. Page options open a contextual menu. Dragging a thumbnail reorders pages. Use a compact grid view for large decks. Keep the active page visible after navigation.

## Visual comparison protocol

### Reference capture

Use the actual Canva page in Edge for reference capture. Record the browser viewport in CSS pixels, device scale, browser zoom, operating system, theme, plan, design type and selected object. Capture the entire application viewport and focused crops of menus. Keep browser chrome separate from the application region. Use the same data and viewport in the replica.

Capture Home, Create a design, Custom size, a blank presentation, a selected text box, a selected shape, a selected photo, a template filter panel, Position, Effects, Animate, Share, Download, Notes, Presenter view, a blank video, a selected video clip, Crop, Adjust, Volume, Speed, Captions and Transcript. Capture each relevant menu open and closed.

Capture a sequence for interactive controls. For example, capture a text box before selection, after selection, with the font menu open and after changing the font. Capture a video before trim, while dragging a trim handle and after committing. Use reference data without private project content.

### Visual tuning

Compare at common desktop viewport sizes such as 1280 by 800, 1440 by 900 and 1920 by 1080 CSS pixels. These are proposed comparison sizes. Add the user's actual Edge viewport when known. Align major region boundaries first. Then compare typography, icon size, padding, radii, color, border and shadow. Finally compare individual menu positions and canvas geometry.

For each screenshot pair, inspect the header height, rail width, panel width, canvas origin, canvas scale, toolbar placement, bottom bar position and popup anchor. Compare text baselines and wrapping. A small font metric difference can change the entire layout. Use a consistent rendering environment for both captures.

Use image difference tools as an aid. Exclude dynamic clocks, user avatars, network thumbnails and browser chrome from strict pixel comparison. Review meaningful differences manually. A low pixel difference alone does not establish functional parity. Treat dimensions and tolerance thresholds as project acceptance targets that can be tightened after reference capture.

### Interaction comparison

Use the same starting project and the same action sequence in both applications. Record the visible result after each action. Check enabled states, selected states, focus, keyboard behavior, popup placement and persistence. Record any missing service dependent behavior explicitly.

Run the following scenarios during implementation acceptance.

1. Open Create a design, select Presentations, search for a format, clear search and open 16:9.
2. Insert text, replace its contents, change font and size, select a range, apply bold, change color and adjust spacing.
3. Insert a shape, change fill, stroke and corners, resize it, position it numerically and send it behind text.
4. Insert a photo, crop to 1:1, rotate the crop, cancel once, then commit. Open Adjust and change brightness and saturation.
5. Add two slides, reorder them, enter notes, change notes font size, open Presenter view, navigate and close.
6. Create a landscape video, insert a clip, trim both ends, change speed, adjust volume, add music and preview.
7. Generate captions for a clip with speech, edit a caption and seek across the caption boundary.
8. Open Share and Download. Change the file type, inspect conditional options, choose pages and export.
9. Reopen the saved project and verify every committed change.
10. Undo and redo a drag, a text edit, a style change and a page reorder.

### Functional acceptance

Every visible action should have a meaningful outcome. Controls that depend on a service must show their actual availability. A local generation substitute can be used for a demonstration when clearly identified. Do not display a successful export, share or generation state without a corresponding result.

Verify the output file opens in its target application. Check slide dimensions, page ordering, image crop, line wrapping, audio timing and motion where supported. Save a comparison record with the action sequence, observed difference and resolution. Keep a list of remaining differences by screen and control.

### Deliverable acceptance

Provide the runnable application, setup instructions, sample projects, template data, asset attribution, persistence details and export instructions. Include a screen inventory identifying implemented, partial and unavailable functions. Include screenshots of the major states and a comparison report. State the viewport and reference date used. Describe known differences that could affect a blind comparison.

## Reference sources

The following official pages describe relevant capabilities. Their current contents and product availability can change. Use the desktop reference session to verify exact labels and placement.

- [Canva video editing](https://www.canva.com/help/creating-and-editing-videos/)
- [Canva audio editing](https://www.canva.com/en_gb/help/trim-audio-and-adjust-volume/)
- [Canva element timing](https://www.canva.com/en_in/help/element-timing-video/)
- [Canva page transitions](https://www.canva.com/help/page-transitions/)
- [Canva text effects](https://www.canva.com/help/text-effects/)
- [Canva layers and alignment](https://www.canva.com/help/layer-group-align/)
- [Canva download file types](https://www.canva.com/help/download-file-types/)
- [Canva transparent backgrounds](https://www.canva.com/help/transparent-background/)
- [Canva Docs](https://www.canva.com/en_gb/help/about-canva-docs/)
- [Canva Sheets](https://www.canva.com/sheets/)
- [Canva Whiteboards](https://www.canva.com/help/expand-to-whiteboard/)
- [Canva website editing](https://www.canva.com/help/designing-websites/)
- [Canva website publishing](https://www.canva.com/en_au/help/publishing-canva-websites/)
- [Canva tables](https://www.canva.com/help/adding-and-deleting-tables/)
- [Canva upload management](https://www.canva.com/help/manage-uploads/)
- [Canva animated presentations](https://www.canva.com/create/animated-presentations/)

## Final instruction to the implementation AI

Build and refine the application screen by screen. Start with the home dashboard, creation dialog and shared editor. Implement selection, text, shapes, images, history and persistence before adding format specific controls. Add presentation playback and video timing next. Then implement the remaining editors and export formats.

Use actual reference captures to resolve uncertain spacing and menu details. Where a feature has only a proposed behavior in this brief, inspect its reference before claiming exact parity. The goal is a coherent, responsive editor that remains convincing through a sequence of actions. Report remaining differences honestly.

## Reference geometry and state map

The following coordinates describe the large Edge screenshots observed during the session. They are approximate image coordinates. Do not hard code them as CSS pixels. The browser image was about 3420 by 1920 pixels. The application begins below the browser toolbar at about y 160. Compare ratios and use the actual viewport scale to derive CSS values.

| Screen region | Approximate reference bounds | Visual characteristics |
| --- | --- | --- |
| Editor header | x 0 to 3420, y 160 to 274 | Full width gradient, white icons and labels |
| Editor rail | x 0 to 160, y 274 to bottom | Dark surface, icon over label |
| Expanded Cora panel | x 160 to 1395 | Wide panel, central greeting, prompt composer at bottom |
| Text panel | x 160 to 875 in the selected text screenshot | Search at top, purple Add a text box button, style rows |
| Text toolbar | Above canvas, around y 290 to 370 | Rounded dark bar with font and formatting controls |
| Selected text canvas | x 1045 to 3240, y 385 to 1620 | White page with 16:9 ratio and dark surrounding margin |
| Video canvas | x 1565 to 3240, y 385 to 1325 | White page with play control below |
| Video timeline | x 1425 to right edge, y 1460 to 1810 | Ruler, element row, media row, audio row |
| Creation modal | x 238 to 3180, y 248 to 1820 | Rounded dark panel with category list and card grid |
| Creation close | Near x 3240, y 290 | Circular close button outside the modal |
| Creation search | x 895 to 3120, y 295 to 375 | Wide field at top of the result region |
| Creation category list | x 300 to 830 | Icon and text rows, purple active background |
| Creation cards | Right of x 895, four columns at this width | Dark tiles with centered colorful format icons and labels below |

The actual editor pane width changed between Cora and Text. The canvas size changed with available space and zoom. Match relative placement and responsive behavior. At a smaller viewport the sidebar can collapse and the card grid can use fewer columns.

### Screen state inventory

| Screen | Trigger | Visible change | Exit |
| --- | --- | --- | --- |
| Home | Open app or Home | Search, suggested formats, recent designs | Open a project or create |
| Create dialog | Create a design | Dimmed Home, category column, search, cards | Close, Escape or choose a format |
| Custom size | Custom size category | Width, Height, Units, lock, create button | Change category or create |
| Blank slide | Presentation format | White page, sidebar, page navigator | Select object or page |
| Text selected | Add a text box | Text handles, font toolbar, floating actions | Click blank page or select another object |
| Shape selected | Insert rectangle | Fill, stroke, corners and text controls | Deselect or select another object |
| Photo selected | Insert photo | Edit, Replace, Crop, Flip and visual controls | Deselect or select another object |
| Crop | Crop action | Crop panel, handles, ratio and rotation | Cancel or Done |
| Adjust | Edit image then Adjust | Grouped sliders and numeric fields | Close or choose another tool |
| Position | Position action | Arrange, Layers, alignment and geometry | Close |
| Effects | Effects action | Preset grid and supported settings | Select a preset or close |
| Animate | Animate action | Page and object tabs, preset list | Select a preset or close |
| Share | Share button | Access, people, copy link and output actions | Close or open a workflow |
| Download | Download action | File type and conditional settings | Back or download |
| Notes | Notes button | Slide title, notes text, font size and timing | Close |
| Presenter | Present then Presenter view | Presenter and audience windows | Close presenter view |
| Video selected | Insert a clip | Trim, volume, captions, transcript, speed | Deselect or choose another object |
| Preview | Preview button | Playback, seek and elapsed time | Close |

### Notes control states

The notes text area accepts up to the displayed limit. Keep the character counter current. Page title editing changes the active slide title. Font size changes only the notes display. The observed options were 14, 20, 32 and 40 pixels. The speaking rate control displayed 140 words per minute. Compute a reading estimate from the rate and word count. Download notes is disabled when there is nothing to download. Generate notes should use the current slide and expose generation options where available. The speaking rate menu contents were not captured because the UI connection timed out.

### State transitions to implement

- Opening a popover preserves the canvas selection. Selecting a value updates the selection and closes the popover when appropriate.
- Canceling a crop restores the prior crop. Committing a crop creates an undoable edit. Opening crop again should show the committed crop.
- Changing the selected object updates the toolbar immediately. A photo selection must not leave text-only controls visible unless the asset supports them.
- Switching the active page clears incompatible selections. The page title, notes and thumbnail highlight must agree.
- Changing a template filter should leave the current document untouched until an apply action is chosen.
- Changing zoom should preserve document geometry. Changing the width field should change document geometry.
- An input with unfinished text should retain focus and display its draft. Escape restores the committed value. Enter validates and commits.
- Replacing media should preserve supported crop, position and timing settings. If the new source is shorter, constrain the timing and explain any adjustment.
- In a timeline, changing the source trim should update duration. Changing speed should preserve source offsets. Moving a clip should preserve its playable duration.
- When preview is paused, seeking should render the selected frame. When playback ends, the play control should be ready to replay.
- Page and object animations should have separate settings. Switching the panel tab should not overwrite the other target's animation.

## Comparison record template

Use one record per screen state. Record the reference date, target viewport, design format, selected object, open panel, exact action sequence and expected result. Attach the reference screenshot and the matching replica screenshot when available. Record the differences in position, size, color, text wrapping and behavior. Identify whether the difference comes from a missing feature, different asset or rendering.

The reference session established the layouts and named controls described here. It did not produce a complete screenshot archive or inspect every Canva template and every specialized editor. Capture those missing states before declaring blind visual equivalence.
