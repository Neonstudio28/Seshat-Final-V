# Sheshat

Sheshat is a live worksheet constraint-checker for the OpenAI WebMCP Challenge. A teacher chooses a grade, subject, topic, standards, time window, reading target, and question mix; the teacher and an agent then co-build one source-grounded worksheet while four live checks keep the result honest.

The worksheet is not “done” when text exists. It is done when all four checks pass.

## Runtime status

The complete frontend, local API, and SQLite database run with `npm run dev:full`. The former temporary Cloudflare preview is not a durable deployment and should not be submitted as the final URL.

## Demo

The repository includes a concise browser-recorded demo at [`demo/classwork-demo.mp4`](./demo/classwork-demo.mp4), its final ready-state frame at [`demo/final-ready-state.png`](./demo/final-ready-state.png), and a short presenter script at [`demo/DEMO_SCRIPT.md`](./demo/DEMO_SCRIPT.md).

1. Choose any grade from 1–12, enter a subject and topic, and add curriculum or district standard IDs.
2. Paste classroom notes or upload an image. Gemini vision reads uploaded image bytes directly; the extracted evidence remains available for optional teacher review.
3. Generate a six-question draft grounded in that source. When the server is configured, Gemini creates the structured draft; otherwise Sheshat clearly labels its deterministic local fallback.
4. Drag the final extended-response question to the removal tray, or change its type with the keyboard-accessible controls. The instrument panel recalculates immediately.
5. Tell the revision agent what concept to swap or ask it to shorten the worksheet. The same board updates through the registered WebMCP handler.
6. End on **4/4 — Ready for class**.

Closing line for the demo video:

> This isn't AI writing your worksheet — it's making sure the one you build together actually fits your class.

## Routes and worksheet persistence

In production, the surfaces live on separate hosts that share one Vercel deployment:

- `https://sheshat.tech` (and `https://www.sheshat.tech`) serves only the marketing site, with `/workflow`, `/checks`, `/webmcp`, `/demo`, and `/privacy` carrying the deeper landing-site content.
- `https://app.sheshat.tech/` is the teacher dashboard with the empty state, new-worksheet action, and saved worksheet cards. `/workspace/:id` opens one addressable worksheet in the existing editor, and `https://app.sheshat.tech/?recording=1` remains a backwards-compatible recording shortcut for the active worksheet. Legacy `/home` URLs on the app host redirect to `/`.
- `https://creative.sheshat.tech/` serves the Creative studio directly. `middleware.ts` rewrites the Creative host root to `/creative/app/index.html` before Vercel's filesystem check (which otherwise serves `dist/index.html` for `/`), and `vercel.json` rewrites the studio's root-relative asset paths to `/creative/app/...`.

Legacy single-origin routing remains on localhost: `/` is the marketing overview, `/home` is the dashboard, `/workspace/:id` is the editor, and `/creative/app/` is the studio. Every `*.vercel.app` host routed to this repository (including `seshatwebmcp.vercel.app`, `classwork-webmcp.vercel.app`, `seshat-final-v.vercel.app`, and preview/deployment URLs) 307-redirects to `https://sheshat.tech` with the path and query preserved; the redirect chain then sends product paths to their canonical subdomain. On the split production hosts, `vercel.json` temporarily redirects cross-host paths (for example marketing `/home` to the app root, `/workspace/...` to `app.sheshat.tech`, legacy `/creative/app/...` links to `creative.sheshat.tech`, and marketing pages on the app host back to the landing host).

Open workspace requires Auth0 Universal Login. The dashboard and editor read only Supabase worksheets owned by the signed-in account. Older browser and SQLite files are neither displayed nor imported. The public demo runs in memory and never saves its sample worksheet to the account.

## Why WebMCP specifically

A normal chat window can suggest worksheet text, but it cannot reliably maintain a structured, page-scoped model of question IDs, response types, ordering, standards tags, and teacher edits. Sheshat’s four `check_*` tools need live structured access to the worksheet that is actually visible—not a stale copy pasted into chat.

WebMCP gives the agent imperative tools bound to the current document. A teacher can rewrite, reorder, or remove a question directly while an agent can edit or swap a question through a registered tool; both paths mutate the same persisted workspace and rerun the same constraint functions. The read-only `read_workspace_state` tool exposes the live grade, subject, topic, source, stable question IDs, constraints, and results, so the agent reasons about the teacher’s current worksheet instead of guessing from the DOM.

### Browser support for the agent path

Using Sheshat's agent-editing and `check_*` tool-calling path currently requires a WebMCP-enabled browser: ChatGPT's in-app browser, or Chrome with the experimental WebMCP flag enabled. Regular Chrome without that flag, Safari, and Firefox do not currently expose the imperative `document.modelContext` API, so they can use the complete teacher-facing editor but cannot invoke the WebMCP agent tools.

## Registered WebMCP tools

Sheshat registers the eight challenge-required tools plus one read-only state tool client-side with `document.modelContext.registerTool()` and cleans them up with an `AbortSignal`.

| Tool | Mode | Visible effect |
| --- | --- | --- |
| `add_source_material(image_or_text, grade, subject, topic)` | Stage | Adds source material to the configurable workspace |
| `generate_draft(constraints)` | Complete | Generates the six-question first draft |
| `edit_question(id, changes)` | Mutate | Rewrites or retags one visible question |
| `swap_question(id, reason)` | Mutate | Generates and replaces one question in place through the same authorized server path |
| `read_workspace_state()` | Read | Returns source metadata, constraints, stable question IDs/content, and all four live checks |
| `check_time_estimate(worksheet)` | Read | Returns heuristic completion minutes |
| `check_reading_level(worksheet)` | Read | Returns a sentence/vocabulary grade estimate |
| `check_question_mix(worksheet)` | Read | Tallies response types against the live teacher-defined ratio |
| `check_standard_coverage(worksheet, standards)` | Read | Returns hit and missing standard IDs |

The four `check_*` tools accept either the literal string `"current"` or a structured worksheet object. Mutating tools return only after the shared store and visible UI have updated. `add_source_material` accepts pasted text or inline PNG/JPEG/WebP data (remote image URLs are rejected), plus optional `extracted_text`. For uploaded images, `generate_draft` sends the actual bytes to Gemini vision and stores its extracted evidence for teacher review. Clearly labelled local fallbacks are used only when Gemini is unavailable, times out, or reaches its configured quota; malformed model output still fails closed and is never committed.

## Configurable scope

- Grades 1–12
- Teacher-entered subject and topic
- Teacher-entered curriculum, state, district, or standards identifiers
- Editable completion time, reading target, and question-type ratio
- Source-grounded general drafting, with additional Grade 4 fractions/decimals handling when that material is actually supplied

## Constraint heuristics

- **Time:** response-mode base time plus a reading-word allowance; a worksheet passes when it uses 70–100% of the available class window.
- **Reading:** a transparent estimate based on average sentence length and the share of words with eight or more letters; the selected reading target passes within ±0.7 grade.
- **Question mix:** live type counts compared with the teacher-defined target, with a 10-point tolerance.
- **Standards:** requested identifiers compared with the `standardIds` attached to each question.

These checks are deterministic and inspectable. They are demo heuristics, not psychometric or curriculum-certification claims.

## Design system

The application interface uses one cool-neutral surface, one muted sage accent, an 8px spacing rhythm, two radii, and three documented acrylic elevations:

| Tier | Opacity | Blur | Saturation | Use |
| --- | ---: | ---: | ---: | --- |
| Base | 46% white | 10px | 108% | Top bar and worksheet workspace |
| Raised | 72% white | 22px | 112% | Source, settings, constraints, activity |
| Floating | 88% white | 34px | 116% | Revision command console |

The workspace CSS deliberately contains no page gradients, neon/glow effects, gradient text, icon drop-shadows, oversized hover scaling, or mixed icon sets. The separate marketing site uses the client green/gold brand system, Host Grotesk, and a lightly adapted Aurora background component from [React Bits](https://reactbits.dev/backgrounds/aurora) (MIT + Commons Clause) as its single shader effect.

## Accessibility

- Every question can be reordered with visible up/down buttons or `Alt + ArrowUp` / `Alt + ArrowDown` from its drag handle.
- Native drag-and-drop includes a dedicated removal tray.
- Constraint changes are announced through an atomic `aria-live="polite"` region.
- Focus indicators remain visible on glass surfaces.
- Text colors were selected for AA contrast against the most transparent local material; opacity is increased on denser panels rather than removing blur.
- Number motion respects `prefers-reduced-motion`.
- Print styles output the worksheet without editing chrome.

## Local development

Sheshat sends the pasted source text—or, for an uploaded image, the resized image bytes—plus the visible generation constraints to Gemini only when the server operator explicitly enables it. Gemini is instructed to extract exact visible evidence before generating questions. The API key remains server-side and is never written to localStorage or SQLite. Gemini is requested with structured JSON output.

Copy `.env.example` to `.env.local`, add a project API key, and leave the explicit enable flag set:

```bash
CLASSWORK_AI_ENABLED=true
GEMINI_API_KEY=your_gemini_key
GEMINI_MODEL=gemini-3.6-flash
```

Do not commit `.env.local`; `*.local` is ignored. If the key or enable flag is absent, worksheet generation still works through the source-grounded local fallback and the UI names that mode rather than claiming a Gemini call succeeded.

```bash
npm install
npm run dev:full
```

This starts the SQLite and generation API on `127.0.0.1:8787` and Vite on `127.0.0.1:5173`. The Classroom UI requires Supabase for worksheet storage; when Gemini is enabled, only a generation request containing the reviewed source text and constraints leaves the machine. `npm start` builds and serves the production app and API together on port 8787.

Production verification:

```bash
npm test
npm run lint
npm run build
npm start
```

The local API accepts only loopback hosts and local browser origins, requires JSON for mutation bodies, limits request size and duration, and returns typed JSON errors for malformed or unknown API requests. Classroom images are limited to supported formats under 10 MB before browser decoding.

Open the page in a browser that implements the imperative WebMCP API. Unsupported browsers still get the complete teacher-facing editor; the header explains that browser tools require WebMCP support.

## Architecture

```text
src/
├── App.tsx             UI, keyboard/drag editing, upload handling, live region
├── App.css             tokens and three-tier glass material system
├── worksheet.ts        domain types, draft content, four pure checks
├── workspaceStore.ts   shared state + database/local persistence + activity log
├── workspaceApi.ts     same-origin workspace API client
└── webmcp.ts           schemas, handlers, eight required tools + workspace read
server/
└── index.mjs           local HTTP API, server-only Gemini generation, static frontend, and SQLite storage
```

`workspaceStore.ts` is the single state transition layer for direct edits and WebMCP actions. Classroom saves changes to Supabase. The local SQLite API is independent of this workflow.

## Unified Sheshat cloud backend

Classroom and the embedded Creative suite at `/creative/app/` share one cloud account session on the same origin. Auth0 Universal Login handles email and Google sign-in. Both products use the Auth0 ID token for authenticated Supabase requests. Classroom worksheet metadata, document JSON, source images, deletion, and dashboard discovery synchronize through Supabase Postgres and private Storage. Classroom media data URLs are externalized into user-scoped paths in the private `sheshat-assets` bucket and hydrated back only for the owner.

Creative cloud sync is local-first: designs remain available from IndexedDB/local storage, then project metadata, document JSON, uploads, generated media, previews, deletion, and realtime refresh synchronize through Supabase Postgres, Storage, and Realtime. Creative accepts image, video, and audio uploads; uploaded media bytes are stored privately in `sheshat-assets` and hydrated back only for the owner. Creative public share links publish rendered PNG snapshots in `sheshat-public-shares` instead of exposing editable project JSON or private source assets.

The schema, row-level-security policies, storage policies, and RPC functions live in [`supabase/migrations`](./supabase/migrations). Verify the migrations and Auth0 integration on the target project before relying on cloud persistence. The browser uses only the project URL and publishable key in `src/sheshatCloud.ts` and `public/creative/app/cloud.js`; never add a service-role or secret key to frontend code.

### Auth0 third-party authentication

Auth0 users receive a deterministic UUID owner claim through the post-login Action template in [`auth0/actions/sheshat-post-login.cjs`](./auth0/actions/sheshat-post-login.cjs). The shared browser integration lives in `public/creative/app/sheshat-auth0.js`; `src/sheshatCloud.ts` dynamically loads the same session helper for Classroom so both products share the Auth0 session on one origin. Sheshat uses the official lower-level Auth0 SPA SDK rather than the React-only provider because Creative is a static non-React application and both products must share one browser session.

Setup requirements for an Auth0 single-page application:

1. Use RS256 JWT signing. Supabase does not support Auth0 tenants using HS256 or PS256 tenant signing keys.
2. Allow each environment's fixed callback URLs and corresponding product logout return URLs. On split production hosts, add `https://app.sheshat.tech/auth0/callback` as a callback, `https://app.sheshat.tech/` as a logout URL, and `https://app.sheshat.tech` as a web origin; for Creative, add `https://creative.sheshat.tech/` as both the callback URL and logout URL and `https://creative.sheshat.tech` as a web origin (Creative's root serves the studio so relative assets resolve on the callback). Keep the single-origin legacy values (`https://seshatwebmcp.vercel.app/auth0/callback`, `/home`, `/creative/app/`, and origin) and the equivalent local-origin values for the exact local port used in development. Do not use wildcard callback URLs in production.
3. Deploy the post-login Action and add it to the Login flow. In Auth0, use **Actions → Library → Create Action → Create Custom Action**, trigger **Login / Post Login**, runtime Node 22, paste [`auth0/actions/sheshat-post-login.cjs`](./auth0/actions/sheshat-post-login.cjs), deploy it, then attach it in **Actions → Triggers → post-login** between Start and Complete. It injects the literal `role: authenticated` claim and a stable UUID owner claim into the ID token.
4. Add Auth0 as a Supabase Third-Party Auth integration (`Authentication` → `Sign In / Providers` → `Third-Party Auth`). For the tenant itself use `sheshat` and region `eu`. Because Sheshat signs in through the Auth0 custom domain `auth.sheshat.tech`, tokens carry `iss: https://auth.sheshat.tech/`; add a **Custom OIDC** provider there with issuer `https://auth.sheshat.tech/` (its discovery document must expose the tenant JWKS) and keep the existing Auth0 tenant integration for the legacy `sheshat.eu.auth0.com` issuer. Supabase verifies the issuer/JWKS; the application sends the Auth0 ID token, not the access token, because Auth0 strips non-namespaced custom claims from access tokens.
5. Copy the Auth0 custom domain and SPA client ID into `AUTH0_DOMAIN` and `AUTH0_CLIENT_ID` in `public/creative/app/sheshat-auth0.js`. These are public client identifiers, not secrets. Switching the Auth0 tenant's default domain to the custom domain is a separate step that changes password-reset and invitation links; only do it after every allowlisted origin uses the custom issuer.

Auth0 and Supabase accounts are separate identities by default. An administrator can deliberately link one Auth0 user to an existing Supabase-owned dataset by setting that user's server-side `app_metadata.sheshat_user_id` to the existing UUID owner; never use editable `user_metadata` for this authorization mapping.

## Netlify deployment

The included `netlify.toml` can still publish the standalone frontend, which needs Supabase for Classroom files. A production database deployment requires an explicitly selected and authorized server/database destination; classroom source material is not silently uploaded to a third party.

## Vercel deployment

### Checking a blocked deployment

Check the pull request head and the merged commit separately. A squash merge creates a new commit on `main`, so preview and production can have different authors and deployment results.

- If Vercel cannot identify the author, compare `git var GIT_AUTHOR_IDENT` with the verified email or GitHub-provided no-reply address in your GitHub email settings. Use `git config --local user.email` with that address before your next commit.
- If production reports a deployment rate limit, wait for the indicated reset and redeploy the latest `main` revision once for each affected project. Earlier merged changes are included.

### Project configuration

`vercel.json` deploys the Vite frontend and the shared Node API handler. Vercel Functions do not provide durable SQLite storage, so hosted worksheet persistence uses Supabase, while `/api/generate` and `/api/swap` use the server-only Gemini configuration. Local Classroom development uses the same sign-in flow. Configure `CLASSWORK_AI_ENABLED`, `GEMINI_API_KEY`, and `GEMINI_MODEL` as encrypted Vercel environment variables before the production deployment.

## License

[MIT](./LICENSE)

## Ma'at in Creative

Add `NVIDIA_API_KEY` to the Vercel project serving Creative under Settings → Environment Variables. Select Production and redeploy. For local testing use the ignored `.env.local` file and `npm run dev:full`. Never use a VITE-prefixed key. No Gemini setting is needed for Ma'at.

Sign in through Auth0 and open Ma'at. Generate editable text, select a text box to rewrite it, or choose Vector illustration to create grouped rectangles, ellipses and triangles for SVG export. The prompt and any selected text for a rewrite go to NVIDIA. The canvas, uploads and Auth0 token are excluded from the inference request.

`POST /api/maat` validates the Sheshat Auth0 ID token using the tenant's JWKS and calls NVIDIA NIM's hosted `qwen/qwen4-35b-a3b` endpoint. There is no sample response fallback. Requests time out after 48 seconds upstream. The per-user guard allows ten requests per minute per running instance. Configure provider spending limits or a shared rate limiter for a deployment-wide cap.
