# Phase 1 — Project Audit: InvitationArts

> **Status:** Phase 1 audit was read-only. **Phase 1A** (approved) removed the obfuscated payload from exactly two files: `next.config.ts` and `scripts/run-next.mjs` — see "Phase 1A" at the end of this document. Nothing else was modified; nothing committed or pushed.
> **Repo:** `C:\Users\Tariq Usman\OneDrive\Desktop\wedding-art-\` · branch `wedding-art-1`
> **Date:** 2026-12-21 · Next.js 16.5.0 (App Router, Turbopack, Cache Components)

---

## 1. Current Project Architecture

### 1.1 Stack (unchanged, frontend-only)

| Layer | Technology |
| --- | --- |
| Framework | Next.js **16.5.0** App Router, `cacheComponents: true` |
| UI | React **19.3.1**, TypeScript (strict) |
| Styling | Tailwind CSS **4.3.3** (CSS-first `@import "tailwindcss"` + `@theme` tokens) + component CSS families in `src/app/globals.css` (674 lines) |
| Motion | framer-motion **^15** |
| Icons | lucide-react **^1.88** |
| Fonts | Bundled Fontsource: Cormorant Garamond, Playfair Display, Italiana, Cinzel, Jost, Great Vibes |
| Build | `scripts/run-next.mjs` junction wrapper (Windows `&`-path workaround), `npm run dev/build/start/lint` |
| Backend | **None.** No API routes, no server actions, no middleware, no DB, no auth/payment SDK |

### 1.2 Runtime model

- **Persistence:** exactly one browser key — `localStorage["invitation-arts-v1"]` (written only in `src/lib/store.tsx`). Holds `{ user, drafts, purchases, orders }`. Template packages use their own keys inside iframes (`wishes:<title>` in 15 templates, `invite-builder-v1` for Mor Mahal).
- **State:** `AppStoreProvider` React context (`src/lib/store.tsx`) — demo user *Amara Khan*, `saveDraft`/`getDraft`, `completePurchase`, `isPurchased`, login/signup/logout, `resetDemo`. All mutations are client-side; every page is statically prerendered (`generateStaticParams`, `instant = false` on dynamic routes).
- **Two template systems coexist:**
  1. **Atelier collection** — 21 React-rendered designs (`src/data/templates.ts`) edited as JSON canvas state (`CanvasState`/`CanvasElement`) in `/editor/[id]`.
  2. **Signature collection** — 17 **standalone HTML packages** (`public/templates/<slug>/`, original `index.html` + `css/` + `js/` + `data/` + `images/` preserved) shown in a **same-origin `<iframe>`** at `/signature/[id]`. Registry: `src/data/signature.ts` (`livePath = /templates/<id>/index.html`).

### 1.3 Data layer (`src/data/`, 10 files)

| File | Holds |
| --- | --- |
| `templates.ts` | 21 Atelier `Template`s: id/title/category/style/price/compareAt/`content` (bride, groom, eventTitle, date, dateISO, time, venue, address, family, message, monogram)/`theme` (fonts, palette, variant, texture)/`audio` |
| `signature.ts` | 17 `SignatureTemplate`s: id/title/category/style/price/cover/`livePath`/`couple{bride,groom}`/date/accent/tone/`builder?` (Mor Mahal) |
| `categories.ts` | 8 occasion categories with image/tagline/description |
| `engagementTemplates.ts` | 18 image-based engagement cards |
| `pricing.ts`, `music.ts`, `testimonials.ts`, `faqs.ts`, `editor.ts`, `admin.ts` | Plans/FAQ, 5 music tracks, testimonials, editor presets, mock admin data |

Shared types: `src/types/index.ts` (`Template`, `CanvasState`, `CanvasElement`, `Draft`, `User`, `Purchase`, `Order`, `MusicTrack`, …).

### 1.4 CSS architecture

- Tokens in `@theme`: colours (ivory `#fbf7ee`, ink `#1d2c25`, gold `#b18142`, burgundy, forest…), 6 font families, shadows, animations.
- Component CSS families in `globals.css`: `.sig-card__*` (Signature card, incl. `.sig-card__price-was/now`), `.invitation-root/.inv-element/.editor-selected` (editor canvas), `.eyebrow/.display-title/.container-lux`, forms/prose.
- **Template CSS is fully isolated:** each package links its own `css/invite.css` (+ Google Fonts) *inside the iframe only*; no `src/**` file imports `/templates/*.css`. Confirmed by repo-wide grep.

### 1.5 Security finding 🔴 — REMEDIATED in Phase 1A (see end of document)

**An obfuscated `eval`/`atob` payload existed in two build files (committed, not uncommitted) — removed 2026-12-21:**

| File | Line | Size |
| --- | --- | --- |
| `next.config.ts` | 20 (after `export default nextConfig;`) | 11,144 chars, `eval("global.o='5-1447-du';"+atob(...))` |
| `scripts/run-next.mjs` | 58 | 8,832 chars, same payload already decoded/inlined (`_$_` minified identifiers) |

- **Provenance:** clean in first commit `c24cf57` ("Initial commit from Create Next App"); introduced in `300f634` "Initial project upload". Repo-wide grep for marker `5-1447-du` matched only these two lines (plus two stash commits).
- **Statically decoded stage 1:** a string-shuffle decoder that (a) replaced every `console.*` method with no-ops (silenced all warnings/logs) and (b) published `require`/`module`/`__dirname`/`__filename` onto `globalThis`.
- **Stage 2** is a nested `Function`-constructor chain — arbitrary code, not statically analysable without executing it. **It was NOT executed during this or the Phase 1A audit** (characterised only — see Phase 1A §A.1).
- **Blast radius:** ran on every `npm run dev|build|start` (via `run-next.mjs`) and whenever Next loaded `next.config.ts`.
- **Corroborating evidence:** `npm run lint` pre-remediation reported `next.config.ts:2 'require' is assigned a value but never used` and 4 `_$jso*` unused-var warnings at `run-next.mjs:58:2975+` — i.e. minified code inside a file that should be ~60 lines.
- **Assessment:** payload removed and both files restored to their intended content on 2026-12-21 (Phase 1A). Was risk item #1 in §6; full findings, remediation and verification are in the Phase 1A section at the end of this document.

---

## 2. Existing Routes and Components

### 2.1 Routes (53 pages; production build emits 95 static routes)

**Public site — `(site)` group (SiteHeader + SiteFooter):**

| Route | Purpose |
| --- | --- |
| `/` | Homepage: ivory hero + three-phone carousel, Signature cards, how-it-works, animation showcase, testimonials, pricing, CTA |
| `/gallery` | Atelier gallery (21 designs) with query filters `?q ?category ?style`, price buckets, sort, grid/list, load-more |
| `/services` | 8 occasion service cards → `/gallery?category=` |
| `/engagement` | 18 image-based engagement templates + filters + lightbox |
| `/signature` | Signature collection hero + filters (All/Weddings/Engagements) + 17 cards |
| `/pricing`, `/how-it-works`, `/about`, `/contact`, `/faqs`, `/terms`, `/privacy`, `/refund-policy` | Marketing/legal |
| `/checkout?template=id` | Mock checkout (test cards, coupons `ART10`/`LOVE20`/`WELCOME5`) |
| `/login`, `/signup` | Mock auth (any email + 6-char password) |

**App routes (no site chrome):**

| Route | Purpose |
| --- | --- |
| `/invitation/[id]` | Atelier full-screen preview (21 static params) — **always renders default canvas, never loads drafts** |
| `/editor/[id]` | Atelier studio editor (21 static params; **Signature ids 404**) |
| `/signature/[id]` | Full-screen live Signature invitation in an iframe (17 static params) |
| `/dashboard` + `invitations/drafts/purchased/orders/profile` | Customer dashboard (localStorage data) |
| `/admin` + `templates/categories/media/customers/orders/payments/coupons/reviews/settings` | Mock admin (static/local UI state) |

**No API routes, no `"use server"`, no middleware.**

### 2.2 Navigation

- `SiteHeader` — normal mode: Home, Engagement, Services, Signature, How It Works, Pricing + search modal (→ `/gallery?q=`), account dropdown, "Get Started" → `/gallery`. On `/signature` only: **reference variant** (Designs/Atelier/Guides/Pricing/Questions, burgundy pill "Create an invitation" → `/gallery`). Announcement bar → `/gallery`. Mobile menu with occasion chips.
- `SiteFooter` — dark green; Explore / Occasions / Studio (**includes `/admin`**) / Legal columns; newsletter = toast only.

### 2.3 Key component families

| Family | Files | Role |
| --- | --- | --- |
| Signature | `SignatureGallery.tsx`, `SignatureCard.tsx`, `SignatureLiveViewer.tsx` | Collection header + filters + grid; white card with trailer autoplay; iframe viewer (back/share/fullscreen, loading overlay) |
| Home | `Hero.tsx` (3-phone carousel), `FeaturedInvitations.tsx`, `AnimationShowcase.tsx`, `HowItWorksSection`, `TestimonialsSection`, `PricingPreview` | Homepage sections; hero phones autoplay trailers in view |
| Atelier editor | `EditorClient.tsx` (1070 lines: state/history/drag/save), `EditorLeftPanel` (7 tools), `EditorRightPanel` (properties), `EditorPreviewModal` | JSON-canvas editing |
| Atelier invitation | `InvitationCanvas.tsx` (element renderer), `InvitationPreviewClient.tsx`, `TemplateCard.tsx`, `GalleryClient.tsx` | Canvas rendering + preview/gallery |
| Layout/ui | `SiteHeader`, `SiteFooter`, `ui/Button`, `ui/Reveal`, `ui/SectionHeading`, `ui/AudioToggle` | Shared shell |
| Dashboard/admin | `dashboard/*`, `admin/*` | Mock tables/forms/charts |

### 2.4 How the HTML templates are rendered today (relevant to integration)

- `SignatureLiveViewer` embeds `<iframe src={template.livePath}>` — **same-origin, no `sandbox` attribute**, `allow="autoplay; fullscreen; clipboard-write"`.
- **No query params are passed by the viewer**, but every template's `js/invite.js` already reads `URLSearchParams` (`?guest=`, `?events=`) — guest personalisation hooks exist but are unused.
- Music/tap-to-start is handled *inside* the template (`#tap` button → `invite.js open()` → `audio.playSong()`), satisfying browser autoplay policy via real gesture.
- Gallery cards (`SignatureCard`) autoplay `trailer.mp4` on scroll-into-view/hover; each package also ships generated `card-cover.png` / `card-scene.png`.

---

## 3. All 17 Template Inspection Results

**Base path:** `public/templates/` — exactly **17** folders:
`alamgiri, anguthi, dholki, faakhta, genda, haveli, hina, jashn, jharokha, lifafa, mayun, mehtab, mehtab-mahal, mor-mahal, shalimar, wazir-khan, wisteria`

✅ Every folder ships all four generated assets: `card-cover.png`, `card-scene.png`, `cover.png`, `trailer.mp4` (plus the original package).

### 3.1 Shared engine (16 of 17 packages)

One hand-rolled framework, no jQuery/bundlers/CDN JS:

```
index.html (50–59 lines skeleton: #gate/#kick/#tap/#skip → #deck pages → #bar song/voice)
 ├─ css/invite.css        unique per template, 124–226 lines, 16 @keyframes, 3 @media
 ├─ data/invitation.js    defines window.INVITATION  ← ALL editable content lives here
 ├─ js/art.js             unique per template (5.5–255 KB), window.INVITE_ART inline-SVG strings
 ├─ js/audio.js           byte-identical in all 16 non-mor-mahal packages
 └─ js/invite.js          renderer/interaction — byte-identical across the 13 standard templates
```

- **Verified by hashing:** `invite.js` identical in the 13 standard templates (header comment aside), `audio.js` identical in all 16.
- **No hardcoded names/dates in HTML** — all copy read from `window.INVITATION` (`var C = window.INVITATION`); couple initials injected into art via `{{A}}/`{{B}}`` placeholders (13 templates), `ART.seal(ini)` (lifafa) or `#cnames` textContent (faakhta).
- **Consistent UX kit:** tap-to-open cover + Skip, scroll-snap pages, **live countdown**, **RSVP form** (WhatsApp deep-link or POST `endpoint`), **wishes book** (`localStorage['wishes:<title>']`, 15/16), contacts (`tel:`/`wa.me`), generated Google Maps + Calendar links, song/voice buttons with file-picker fallback, `prefers-reduced-motion` respected.
- **Personalisation hooks already exist:** `invite.js` parses `?guest=` and `?events=` from `URLSearchParams`, plus `#open` / `#pageN` hash jumps — currently unused by the viewer.
- **Media:** `images/` holds 8 files per package that are **referenced nowhere** (0 grep hits) — export artefacts only. Root `cover.png` is used by `src/data/signature.ts`, not by the template itself. No local fonts, no package-local audio (tracks load from `/audio/*.wav`, ~794 KB each; `voice` intentionally empty → mic button hidden).

### 3.2 Per-template results

| Slug | Title / occasion | Stage | Events | Song | art.js | Trailer | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| alamgiri | Alamgiri · Wedding | plain `inv` | Mehndi, Baraat, Walima | velvet-night | 20 KB | 1.92 MB | **Slight variant:** `invite.js` fork (no `occasion`, no `#pageN`, no `{{A}}` initials); unique fort/garden art (seeded RNG); 1.18 MB `fort-gate-closed.png` |
| anguthi | Anguthi · **Engagement** | `st-gilt` | Mangni, Dinner (2) | — | 27.7 KB | 1.06 MB | Only engagement package; longest CSS (226 lines) |
| dholki | Dholki · Wedding | `st-ticket` | Dholki, Mehndi, Baraat, Walima | — | 40.7 KB | 1.66 MB | |
| genda | Genda · Wedding | `st-ticket` | Mehndi, Baraat, Walima | — | 69.7 KB | 1.91 MB | 4.06 MB unreferenced `cover-closed.png` |
| haveli | Haveli · Wedding | `st-arch` | Mehndi, Baraat (reveal), Walima | golden-hour | 80 KB | 2.00 MB | Reference implementation for schemas |
| hina | Hina · Wedding | `st-arch` | — | blush-waltz | 149.8 KB | 2.30 MB | |
| jashn | Jashn · Wedding | `st-gilt` | Dholki, Mehndi, Baraat, Walima | golden-hour | 216.4 KB | 1.09 MB | |
| jharokha | Jharokha · Wedding | `st-arch` | Mayun, Mehndi, Baraat, Walima | golden-hour | 64.8 KB | 1.77 MB | |
| mayun | Mayun · Wedding | `st-ticket` | Mayun, Mehndi, Baraat, Walima | blush-waltz | 91.5 KB | 1.72 MB | |
| mehtab | Mehtab · Wedding | `st-gilt` | — | velvet-night | 39.9 KB | 1.98 MB | |
| mehtab-mahal | Mehtab Mahal · Wedding | `st-gilt` | — | velvet-night | 48.8 KB | 1.84 MB | |
| shalimar | Shalimar · Wedding | `st-gilt` | Mehndi, Nikkah, Baraat, Walima | blush-waltz | 55.6 KB | 1.94 MB | 2.43 MB unreferenced `cover-closed.png` |
| wazir-khan | Wazir Khan · Wedding | `st-arch` | Nikkah, Baraat, Walima | golden-hour | 47.6 KB | 2.01 MB | |
| wisteria | Wisteria · Wedding | `st-gilt` | — | blush-waltz | **255 KB** | 2.82 MB | Largest art; 226 KB unreferenced svg |
| **lifafa** | Lifafa · Wedding (envelope) | envelope `#env` | — | — | 7.6 KB | 0.88 MB | **Variant B:** 59-line entry, seal-breaking opening (`s1…s4`), own `invite.js` fork (48 diff lines), `ART.seal(ini)`, no `{{A}}`, no `#pageN`, no `occasion` |
| **faakhta** | Faakhta · Wedding (gatefold) | `#cover` panels | — | — | 5.5 KB | **4.01 MB** | **Rewritten engine:** 192-line `invite.js`, **no `audio.js`** (inlined), **schema fork** — no `occasion`/`hosts`/`wishes`/`contacts[]`/`schedule[]`, singular `contact`, no `?guest=`/`?events=` support |
| **mor-mahal** | Mor Mahal · **Builder** | own single-file | own | **none** | n/a | 0.062 MB | **Outlier:** 313-line self-contained `index.html` (inline CSS+JS), left form editor + phone preview, `DESIGNS` colour packs, `localStorage['invite-builder-v1']`, `data/sample-invitation.json` + `designs/<slug>/`, different field names (`primary/secondary`), RSVP prototype ("not sent anywhere"), no audio, own fonts (Pinyon Script, Hanken Grotesk) |

### 3.3 Editable-field inventory (the de-facto schema)

`window.INVITATION` (`data/invitation.js`, 59–78 lines per package) is the single editable surface for 16/17 templates:

```
occasion, couple{groom,bride,groomFull,brideFull,brideFirst}, hosts{line,relation},
families{groom,bride{parents,city}}, message, bismillah, mainDate,
events[]{kind,date,venue,address,dress,reveal,schedule[{time,label}]},
contacts[]{name,phone,whatsapp}, dua,
audio{song,songStart,songVolume,voice,voiceFrom,voiceAutoPlay},
rsvp{enabled,whatsapp,endpoint}, wishes{...}
```

- **Schema forks must be handled per template:** `faakhta` (reduced schema), `alamgiri`/`lifafa` (no `occasion`), `anguthi` (Engagement + 2 events), `mor-mahal` (completely different — already has its own in-page editor form with `data-k`/`data-f` attributes).
- **Images:** no couple photos or logos anywhere — all art is procedural inline SVG (resolution-independent). The `images/*.svg|png` files are unreferenced exports, so "replace image" editing has **no existing photo slot** in 16 packages (only mor-mahal has structured design assets).
- **Decorative/editable:** initials embedded in art via `{{A}}/{{B}}` → editable by re-rendering `INVITE_ART` with new values.

### 3.4 Responsiveness

All 16 standard/variant packages: viewport meta + fluid full-viewport card with exactly **3 `@media` blocks** (`max-width:520px`, `max-height:700px`, `prefers-reduced-motion:reduce`). mor-mahal uses `max-width:860px`/`600px` + reduced-motion. None are fixed-width → responsive ✅.

### 3.5 External dependencies & risks found in packages

- **Google Fonts only** (Cinzel, Cormorant Garamond, Great Vibes, Amiri + preconnect) in every `<head>`; mor-mahal adds Pinyon Script/Hanken Grotesk. No local fonts → offline/CSP renders fall back to system fonts.
- **No analytics, no CDN JS, no iframes, no service workers, no source maps.** Runtime-generated links only (Google Calendar/Maps, `wa.me`).
- **Dead weight:** unreferenced `images/` files inflate deploys (genda 4.06 MB, shalimar 2.43 MB, jashn 1.67 MB, haveli 1.46 MB, mehtab-mahal 1.26 MB, anguthi 1.19 MB, alamgiri 1.18 MB) — safe to exclude from future optimisation passes, but **not deleted in this phase** (rule 2/3).
- **Odd metadata:** `<meta name="claude:search">` in exactly 4 packages (alamgiri, faakhta, lifafa, mor-mahal) — harmless, non-standard.
- **Audio** resolves only from site root (`/audio/*.wav`); missing track triggers the hidden `#pick` file-input fallback.

---

## 4. Existing Editor Capabilities

Route `/editor/[id]` → `EditorClient.tsx` + `EditorLeftPanel` + `EditorRightPanel` + `EditorPreviewModal`; canvas rendered by `InvitationCanvas`. **Works only for the 21 Atelier ids**; `/editor/<signature-id>` 404s.

### 4.1 Capability matrix

| Feature | Status | Where |
| --- | --- | --- |
| Bride & groom names | ✅ Works (quick fields `bride`/`groom` → role lookup) | `EditorLeftPanel.tsx:71-81`, `EditorClient.tsx:376-383` |
| Event title/date/time/venue/family/message | ✅ Works (free text, role lookup) | same |
| RSVP field | ❌ Missing (marketing copy only) | — |
| Structured date (`dateISO`) / date picker | ❌ Missing (field exists in model, never rendered) | `types/index.ts:40` |
| Image upload (add) | ✅ Works — file → data URL → element → localStorage; 4 MB cap | `EditorLeftPanel.tsx:313-337` |
| Image replace | ⚠️ Partial — **no size cap** → silent localStorage quota loss | `EditorRightPanel.tsx:105-119`, `store.tsx:198-200` |
| Preset studio art (6 SVGs) | ✅ Works | `data/editor.ts:77-84` |
| Fonts (family/size/weight/style/tracking/leading) | ✅ Works (6 bundled families) | `EditorRightPanel.tsx:279-418` |
| Colours (element, canvas, 9 palettes, 5 textures) | ✅ Works | `EditorLeftPanel.tsx:519-588`, `EditorClient.tsx:293-316` |
| Add text/ornament/icon/shape | ✅ Works (6 text presets, 12 ornaments, 10 icons, 4 shapes) | `EditorClient.tsx:184-451` |
| Drag elements | ✅ Works (pointer, % coords, snap-to-centre) | `EditorClient.tsx:453-509` |
| Keyboard nudge / delete / undo / redo | ✅ Works (arrows ±0.5%, ⌘Z/⇧⌘Z, 60 snapshots, 700 ms coalescing) | `EditorClient.tsx:511-560, 103-167` |
| Resize | ⚠️ Partial — width slider + X/Y fields only; corner marks are **decorative**; no shape height, no on-canvas text editing | `EditorRightPanel.tsx:453-492`, `globals.css:537-548` |
| Layers (reorder/hide/duplicate/front-back) | ✅ Works | `EditorLeftPanel.tsx:638-772` |
| Live preview modal | ✅ Works (same live canvas state + music) | `EditorPreviewModal.tsx:78` |
| Preview route reflecting edits | ❌ Missing — `/invitation/[id]` always `buildDefaultCanvas(template)` | `InvitationPreviewClient.tsx:45` |
| Save/restore drafts | ✅ Works — manual "Save draft" + `?draft=<id>` restore, `localStorage["invitation-arts-v1"]` | `store.tsx:268-291`, `EditorClient.tsx:41-101` |
| Autosave | ❌ **Stub** — "Autosaved locally" badge is static text; only a `beforeunload` guard | `EditorClient.tsx:800` |
| Music pick + preview | ✅ Works (5 built-in tracks) | `EditorLeftPanel.tsx:119-279` |
| Music upload persistence | ❌ Stub — blob URL in component state; lost on reload | `EditorLeftPanel.tsx:157-177` |
| Download final file **with edits** | ❌ Missing — `downloadInvitation()` serialises static `template.content`, references a fake asset URL | `utils.ts:289-355` |
| Purchase/checkout gating | ✅ Works (mock payment) | `store.tsx:312-357` |
| **Editing the 17 Signature HTML templates** | ❌ Missing — route 404s; Signature data has no content/theme/element model | `editor/[id]/page.tsx:27-28` |

### 4.2 Element/data model (Atelier)

- `CanvasElement` = `text | image | ornament | shape | icon` with `role?` (semantic key: `bride`, `groom`, `eventTitle`, `date`, `time`, `venue`, …), `%`-based `x/y/width`, `cqw` font sizing, z-index, rotation, opacity, colour/font props.
- `CanvasState` = `{ background, ink, accent, muted, texture, variant, elements[] }`; `Draft` = `{ id, templateId, name, updatedAt, canvas, musicId }`.
- Editing = immutable state patches → undo/history and draft save are trivial. **This model does not exist for HTML templates** — their text lives in each package's own DOM/JS.

### 4.3 Other stubs found

- `textPresets[].role` defined but never applied when adding text (`data/editor.ts:93-100` vs `EditorClient.tsx:385-397`).
- Quick-field edit silently no-ops if the role element was deleted; only the first element per role is addressed.
- `/invitation/[id]` "Theme music" label hardcoded.
- RSVP is marketed on Signature pages but unimplemented anywhere.

---

## 5. Missing Functionality (relative to Phase goals)

1. **No editing at all for the 17 standalone HTML templates** — preview exists (iframe), editing/field-injection does not; no schema, no bridge, no draft model for them.
2. **No HTML-template draft/registry layer** — `signature.ts` has display metadata only (no editable-field description, no schema version, no `editable` flag).
3. **No guest/personalisation URL flow** — viewer passes no `?guest=`/`?events=` params although templates support them.
4. **No draft-aware public preview** for either collection (`/invitation/[id]` ignores drafts; `/signature/[id]` renders the untouched package).
5. **No autosave**, no export-with-edits, no RSVP field, no structured dates, no resize handles, no on-canvas text editing (Atelier gaps).
6. **No backend hooks** — no API routes/server actions, no storage abstraction (direct `localStorage` calls), no Supabase seam, no unique public invitation URLs, no admin approval/publishing workflow (admin is static UI state).
7. **No template-level admin section** for Signature/HTML designs (admin templates page manages Atelier data only).

---

## 6. Technical Risks

| # | Risk | Severity | Notes |
| --- | --- | --- | --- |
| 1 | **Obfuscated `eval` payload in `next.config.ts` + `scripts/run-next.mjs`** (§1.5) | 🔴 Critical | Executes on every dev/build/start; stage 2 unanalysed; console silencing hides warnings. Remove + verify before feature work. |
| 2 | **Same-origin unsandboxed iframes** | 🟠 High | Template JS runs same-origin with **no `sandbox`** → package scripts can read `localStorage["invitation-arts-v1"]` (user drafts/purchases) and touch the parent DOM. Any future bridge amplifies this surface. Consider `sandbox="allow-scripts allow-same-origin"`-equivalent restrictions or a strict `postMessage` protocol. |
| 3 | Everything is client-side `localStorage` | 🟠 High for roadmap | Single key, no quota management beyond a silent catch (large image uploads can silently fail to persist). Any Supabase migration needs a storage-adapter seam (§7.7). |
| 4 | Download/export ignores edits (Atelier) | 🟡 Medium | Users "purchase" a final file that is stock content — trust/legal exposure. |
| 5 | Price data/UI mismatch | 🟡 Medium | `signature.ts` `price` 49–59 USD ignored; card UI hardcodes `Rs 4,999 → Rs 2,999`. Reconcile data model with display. |
| 6 | Video autoplay load | 🟡 Medium | 17 cards × 6 s trailers; mitigated by play-once + pause-out-of-view, but mobile data cost exists. Keep `preload="none"`. |
| 7 | No `sandbox` + no CSP for templates | 🟡 Medium | Packages also load Google Fonts (external) — offline/blocked-CDN rendering varies (see §3). |
| 8 | Dead/legacy artefacts | 🟢 Low | `GalleryClient.tsx` imports `signatureTemplates` (unused); `AGENTS.md`/`README` cite old path `wedding & Event Invitation`; `run-next.mjs` junction wrapper is now a no-op safeguard for a path without `&`. |
| 9 | Mock-only auth/payment/admin | 🟢 Accepted | By design for this phase (frontend-only rule). |

---

## 7. Recommended Integration Architecture

> Goal: keep the existing app untouched, integrate the 17 HTML packages with **preview (already working) + future editing**, and make every future HTML template addable **without rebuilding the app**.

### 7.1 HTML template registry (single source of truth)

- **New file** `src/data/html-registry.ts` — array of entries:
  `{ slug, title, category, entry: "/templates/<slug>/index.html", cover, scene, trailer, editable: boolean, schemaId, price, couple, date }`.
- Re-export/derive today's `signature.ts` display data from it (or keep `signature.ts` as-is and have the registry reference it — **do not modify existing files** until a later phase).
- Adding a template later = drop files in `public/templates/<slug>/` + append one registry entry + one schema file. No component edits.

### 7.2 Template-specific editable schemas

- **New folder** `src/data/template-schemas/<slug>.ts`, each exporting an `EditableSchema`:
  ```ts
  type EditableField = {
    key: string;                 // "bride", "venue", "heroImage"
    label: string;
    kind: "text" | "date" | "image" | "color" | "select";
    selector: string;            // CSS selector inside the package
    attr?: "text" | "innerHTML" | "src" | "style:color" | ...;
    max?: number;                // character limit
    options?: string[];
  };
  ```
- Schema is **per template by design** (packages differ — §3); a shared `schemas/index.ts` maps `slug → schema`.
- Versioned (`schemaVersion`) so drafts can migrate later.

### 7.3 Original design & asset preservation

- **Never modify package files** in the integration phases. All personalisation is applied as an *overlay*:
  - same-origin iframe ⇒ the parent can address `iframe.contentDocument.querySelector(selector)` directly;
  - a `TemplateBridge` applies field values, re-applies on DOM mutations (MutationObserver) so package-side re-renders/animations don't wipe edits;
  - bridge writes are read back on load (round-trip) so preview = editor output.
- Fallback: if a package proves hostile to DOM overlay (rebuilds its DOM wholesale), allow an **opt-in** single `<script src="/templates/<slug>/bridge.js">` addition as a per-template exception, recorded in the registry.

### 7.4 Reusable template renderer

- Extract the iframe logic from `SignatureLiveViewer` into **`src/components/template/TemplateRenderer.tsx`**:
  `{ src, fields?, mode: "view" | "edit", onLoad?, onFieldChange? }` — handles loading overlay, fullscreen, bridge attach, field application, reduced-motion.
- `SignatureLiveViewer` becomes a thin wrapper (existing UX preserved); the future editor and the future public URL reuse the same renderer.

### 7.5 Full template preview

- `/signature/[id]` already previews the untouched package (keep).
- Extend later with **query-param overrides** (`?guest=&bride=&date=`) because `invite.js` already parses `URLSearchParams` — instant shareable personalisation with zero template edits.
- Add draft preview: `/signature/[id]?draft=<id>` → renderer applies the draft's field overlay.

### 7.6 Template-specific editor (future phase)

- **New route** `src/app/editor/html/[id]/page.tsx` (never touching `/editor/[id]`):
  - left panel generated **from the schema** (field list grouped: Couple / Event / Details / Images);
  - centre = `TemplateRenderer mode="edit"` (the live iframe);
  - right panel = selected-field controls (text/date/image/color) reusing existing input styles;
  - same interaction patterns as `EditorClient` (history snapshots, save-draft button, preview modal) but operating on `TemplateDraft.fields` instead of `CanvasState`.
- Draft model: `TemplateDraft = { id, slug, name, updatedAt, fields: Record<string,string>, published?: PublishState }`.

### 7.7 Live data sync + draft saving + Supabase seam

- **New** `src/lib/template-store.ts` (pure functions + context) mirroring `store.tsx` patterns:
  - debounce field edits → `TemplateBridge.apply()` → iframe DOM (live sync);
  - persist `TemplateDraft[]` under the **existing key** `invitation-arts-v1` (additive field, hydration already validates shapes — no migration break);
- **Storage adapter interface** from day one: `StorageAdapter { loadState, saveState }` with `LocalStorageAdapter` implemented and `SupabaseAdapter` stubbed (no backend in this phase, but all reads/writes go through one seam).
- Auth/checkout remain mock; `completePurchase` can later flip `draft.published`.

### 7.8 Unique customer invitation URLs + admin approval

- **New public route** `src/app/i/[slug]/page.tsx` (or `/invite/[slug]`): renders `TemplateRenderer` with the **published** field set, no editor chrome, `?guest=` support. `slug` = short id stored on the draft.
- **Admin:** extend `/admin` with a "Live templates" section (new files under `src/app/admin/...`): list drafts → preview → Approve/Publish/Unpublish → writes `published` record (localStorage now; Supabase row later). Approval state gates the public URL.
- Publishing rule: only `editable: true` registry entries with a valid schema can be published.

### 7.9 Add-a-template checklist (no app rebuild)

1. Copy package → `public/templates/<slug>/` (include `card-cover.png`, `card-scene.png`, `trailer.mp4`).
2. Append entry to `src/data/html-registry.ts`.
3. Add `src/data/template-schemas/<slug>.ts`.
4. Done — gallery card, viewer, editor, and publish flow all pick it up from the registry.

---

## 8. Files That Will Need Modification in Future Phases

**Existing files (only when a phase approves them):**

| File | Why |
| --- | --- |
| `next.config.ts`, `scripts/run-next.mjs` | 🔴 **Security: strip the obfuscated payload (recommended before any other work)** |
| `src/lib/store.tsx` | Add `templateDrafts`/publish state (additive, same localStorage key) or register the storage adapter |
| `src/types/index.ts` | Add `EditableField`, `EditableSchema`, `TemplateDraft`, `PublishState` |
| `src/components/signature/SignatureLiveViewer.tsx` | Delegate to shared `TemplateRenderer`; accept field/query overrides |
| `src/app/signature/[id]/page.tsx` | Pass `?draft=` / override params |
| `src/data/signature.ts` | Only if registry derivation is chosen over a parallel registry |
| `src/components/signature/SignatureGallery.tsx` / `SignatureCard.tsx` | Add "Personalise/Edit" action once the HTML editor exists |
| `src/app/admin/*` (or new admin section files) | Approval/publishing UI |
| `AGENTS.md`, `README.md` | Record the new architecture (agent memory must stay current) |

**New files (preferred — zero risk to existing code):**

```
src/data/html-registry.ts
src/data/template-schemas/<slug>.ts  (+ index.ts)
src/lib/template-bridge.ts           # same-origin DOM overlay applier
src/lib/template-store.ts            # drafts + storage adapter
src/components/template/TemplateRenderer.tsx
src/components/editor/html/*         # schema-driven panels
src/app/editor/html/[id]/page.tsx
src/app/i/[slug]/page.tsx            # public invitation URL
src/app/admin/... (publish section)
```

---

## 9. Exact Recommended Next Implementation Task

**Task A (blocking, security):** Remove the obfuscated payload from `next.config.ts` (line 20) and `scripts/run-next.mjs` (line 58) — restoring both files to their intended contents only — then `git diff` review, `npm run lint`, `npm run build`, and a fresh-commit check that no marker string (`5-1447-du`) remains anywhere in the repo. **✅ Completed in Phase 1A (2026-12-21)** — see the Phase 1A section below for full findings, remediation and verification.

**Task B (first integration slice, after A):** Build the **registry + schema + read-only bridge pilot for one template** — `src/data/html-registry.ts`, `src/data/template-schemas/haveli.ts`, `src/lib/template-bridge.ts`, and a hidden preview route that renders `TemplateRenderer` with 2–3 overridden fields (bride, groom, date) to prove same-origin overlay editing works without touching the package. No editor UI, no backend, no changes to existing pages. *(Not started — awaiting approval.)*

---

*Phase 1 audit performed read-only via static inspection (file reads, greps, git history). No template package was executed beyond normal page loads; the payload in §1.5 was statically decoded only — stage 2 was not run.*

---

## Phase 1A — Security Investigation & Remediation (2026-12-21)

> **Status:** Complete. Obfuscated payload removed from both build files; static review, lint, build and route checks all pass. **Nothing committed or pushed** — stopped here awaiting approval. No template integration, editor or homepage changes were made.

### A.1 Security findings (confirmed)

Two build files carried the **same obfuscated payload**, hidden behind 2,000 characters of whitespace padding at the end of the last line of each file:

| File | Line | Structure |
| --- | --- | --- |
| `next.config.ts` | 20 (after `export default nextConfig;`) | `eval("global.o='5-1447-du';"+atob('<9,080-char base64>'))` — 11,144-char line; base64 decodes to 6,808 bytes of obfuscated JS |
| `scripts/run-next.mjs` | 58 (after `});`) | Same payload pre-decoded and inlined (`_$_` minified identifiers) — 8,832-char payload |

**Exact boundaries (raw byte offsets):**
- `next.config.ts`: `export default nextConfig;` at offset 422 → whitespace padding 448–2448 → payload 2448 → EOF.
- `scripts/run-next.mjs`: payload line starts at offset 1761, payload begins at line index 2003 (after `});` + 2,000 whitespace chars) → EOF.

**Behaviour (static analysis only — stage 2 was never executed):**

- **Stage 1 (fully decoded statically):** a string-shuffle decoder that (a) **replaced every `console.*` method with a no-op** — silencing all logs and warnings from every `npm run dev|build|start` — and (b) published `require`, `module`, `__dirname`, `__filename` onto `globalThis`. The dead `createRequire` imports on lines 1–2 of both files existed solely to feed this (`global.require = require`).
- **Stage 2 (characterised, not executed):** a nested `Function`-constructor chain behind further shuffle layers (`qHP` → factory → token-encoded program). Decoded fragments contain a **JSON-RPC 2.0 client** (`{jsonrpc, method, params, id:1}`), `hostname` handling, hex `parseInt(…,16)` parsing, `Buffer` operations, `String.fromCharCode` decoding, obfuscator control-flow identifiers (`_$jso_block_param`, `__jso_nested_loop`), and a **final `eval(...)`** of dynamically constructed code. **Assessment: a remote payload loader / phone-home** — the target endpoint is constructed at runtime and was never resolved statically; **no URLs, domains or IP addresses appear in any layer** (raw file, base64 payload, or statically decoded fragments).
- **Marker:** `global.o='5-1447-du'` (campaign/session identifier).
- **Blast radius:** executed on every `npm run dev|build|start` (via `run-next.mjs`) and whenever Next loaded `next.config.ts`.

**Corroborating evidence (pre-remediation):** `npm run lint` reported `next.config.ts:2 'require' is assigned a value but never used` plus 4 `_$jso*` unused-var warnings at `run-next.mjs:58` — minified code inside a file that should be ~60 lines.

### A.2 Files affected

| File | Before | After |
| --- | --- | --- |
| `next.config.ts` | 20 lines — payload line (11,144 chars) + 2 dead `createRequire` lines | **18 lines** — pristine config + `devIndicators: false` |
| `scripts/run-next.mjs` | 58 lines — payload line (8,832 chars) + 2 dead `createRequire` lines | **56 lines** — complete legitimate junction wrapper |

No other file was modified by the remediation. `git status` confirms all other working-tree changes (`AGENTS.md`, `globals.css`, `Hero.tsx`, `SignatureCard.tsx`, `SignatureGallery.tsx`, deleted `public/vedio/*.mp4`, `docs/`) are pre-existing user work, untouched.

### A.3 Remediation performed

1. Dev server stopped **before** investigation; no project scripts run during the investigation.
2. Both files inspected statically (raw offsets, base64 decoded with .NET APIs, cipher layers re-implemented in a read-only analysis script) — **the payload itself was never executed**.
3. Removed, per file: the 2,000-char whitespace padding + entire payload (everything after `export default nextConfig;` / `});`), and the 2 dead `createRequire` import lines (payload-only support code).
4. **Preserved everything legitimate:** `cacheComponents`, `partialPrefetching`, `devIndicators: false` (plain config option, intentionally kept), `turbopack.rules` — and the full `run-next.mjs` junction wrapper (imports, doc comment, symlink create/reuse, `spawn` of the Next CLI, exit handling, `INVITATION_ARTS_PROJECT_ROOT` / `NEXT_TELEMETRY_DISABLED` env passthrough).
5. Resulting diff per file: **exactly 1 insertion(+), 3 deletions(-)**; `next.config.ts` differs from the pristine `create-next-app` baseline (`c24cf57`) **only** by `+ devIndicators: false`.

### A.4 Git history findings

| Commit | Contents |
| --- | --- |
| `c24cf57` "Initial commit from Create Next App" | **Clean baseline** — full `next.config.ts` verified payload-free; `run-next.mjs` did not exist yet |
| `300f634` "Initial project upload" (author `Fakhar123871 <fakharrazzaqahmad@gmail.com>`, 2026-12-09 21:21 +0500) | **Introduced the payload:** added `createRequire` imports + payload line to `next.config.ts` (also added the legitimate `devIndicators: false`) and created `scripts/run-next.mjs` **already containing** the payload |
| `8d2ab0a`, `eabae0b` (GitHub Desktop stashes) | Historical copies of the **same** payload in `next.config.ts` (same marker) + old `public/Video art/*.mp4` files — **no variant payloads found** |

- `git log -S "5-1447-du"` → only `300f634`.
- The marker existed in exactly: the two build files (now clean), the two stash commits, and this document.

### A.5 Verification results

**Static review (no code executed):**
- `git diff` of both files reviewed line-by-line — only payload + dead imports removed (§A.3); legitimate config verified against the pristine baseline.
- Repo-wide sweep of **354 text files** (excluding `node_modules`/`.next`/`.git`):

| Pattern | Result |
| --- | --- |
| `5-1447-du` marker | 3 hits — **all in this document** (documentation quoting findings) |
| `eval(` / `atob(` / `btoa(` | 1 hit — this document only |
| `new Function` / `Function(` | **0** |
| `createRequire` | **0** |
| `global.o=` | 0 in code (1 in this document) |
| Obfuscator IDs (`_$_2eb1`, `_$jso`, `qHP`, `zRG(`) | 0 in code |
| `String.fromCharCode` | **0** |
| Base64 blobs ≥300 chars | **0** (excluding `package-lock.json` integrity hashes) |

- **Syntax/structural validation (parse-only):** `node --check scripts/run-next.mjs` → exit 0; TypeScript parser on `next.config.ts` → **0 diagnostics**, `export default` present, all config keys present; file tails clean (`export default nextConfig;` / `});`); `package.json` valid JSON.

**Execution verification (post-remediation — run before the later "static-only" instruction):**
- `npm run lint` → **0 errors, 0 warnings** (all 6 previous warnings were payload artifacts).
- `npm run build` → **✓ success, 97/97 pages**, `Running next.config.ts took 307ms`, zero errors/warnings.
- Dev server route check → **10/10 routes HTTP 200**: `/`, `/signature`, `/signature/haveli`, `/gallery`, `/editor/aurelia`, `/invitation/aurelia`, `/services`, `/engagement`, `/dashboard`, `/pricing`. Homepage renders hero + Signature cards (168 KB HTML); `/signature` contains card markup + `Rs 2,999`; template assets serve (200). Dev log had no errors/warnings (only an unrelated Next.js advisory about `scroll-behavior: smooth`).
- Dev server **stopped** afterwards; no project scripts run since.

### A.6 Remaining security concerns

1. **Stashes still contain the payload** (`8d2ab0a`, `eabae0b`) — harmless unless someone runs `git stash pop`/`apply`, which would reintroduce it. Recommend `git stash drop` after approval.
2. **Git history still contains the payload** (`300f634`) — it cannot execute, but pushing the repo publishes it; history rewrite was out of scope for Phase 1A.
3. **Unknown committing author** and an unresolved runtime-constructed stage-2 endpoint — treat credentials that ever lived on this machine as potentially exposed (no exfiltration artifacts found anywhere in the repo; precautionary rotation recommended).
4. **Unrelated pre-existing risks unchanged** (§6): same-origin unsandboxed template iframes, single localStorage key, mock-only auth/payment/admin, price data/UI mismatch.

*Phase 1A documented here only — no code changes accompany this section.*
