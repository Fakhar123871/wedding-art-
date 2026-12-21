# InvitationArts — Premium Digital Invitation Platform

A complete, responsive **frontend-only** digital invitation experience inspired by a luxury stationery atelier. Customers can explore the customisable Atelier collection, open the hand-crafted Signature Collection, customise designs in a studio editor, preview animation and music, simulate checkout, and unlock downloads in their dashboard. A separate studio admin interface is included.

> **Frontend only.** No backend, database, real authentication API, payment gateway or server-side download service is connected. All state, accounts, orders, drafts and uploads live in the browser via `localStorage` / component state.

## For AI coding agents

Read **[`AGENTS.md`](./AGENTS.md)** before making changes. It contains the current project state, route map, design rules, Windows `&` workaround, constraints, known limitations, verification checklist and change log.

This README is the human-facing project guide; `AGENTS.md` is the working memory/context file.

---

## Run the project

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

```bash
npm run build   # production build
npm start       # production server
npm run lint    # ESLint
```

### Note about the project folder

The workspace folder contains an ampersand (`wedding & Event Invitation`). Next.js 16 spawns an internal type-generation step through the shell, which breaks on an unquoted Windows path containing `&`. `scripts/run-next.mjs` transparently runs the Next CLI through a temporary junction with a clean path. **Use the npm scripts above** rather than calling `next dev` directly.

---

## Demo access

- The demo starts signed in as **Amara Khan**.
- Login accepts any valid email and a password of 6+ characters.
- “Use the demo studio account” signs you in instantly.
- Logout from the account menu or dashboard to test the signed-out header/login gate.
- Checkout test card: **4242 4242 4242 4242**, any future expiry, any CVC.
- Decline card: **4000 0000 0000 0002**.
- Discount codes: `ART10` (10%), `LOVE20` (20%), `WELCOME5` ($5).
- Reset all demo data from **My Invitations → Profile → Demo controls**.

---

## Pages & routes

| Route | Experience |
| --- | --- |
| `/` | Homepage: warm ivory hero with a live-design three-phone carousel, Signature cards, how it works, motion showcase, testimonials, pricing, closing CTA |
| `/gallery` | 21-design gallery with search, category/style/price filters, sorting, grid/list view and load-more |
| `/services` | Compact occasion-services page: 8 categories with image, count, description and gallery links |
| `/engagement` | 18 image-based invitation templates with category filters, lightbox and personalisation CTA |
| `/signature` | The Signature Collection — 17 live card-art invitations with real covers, filters and search |
| `/signature/[id]` | Full-screen live invitation experience; tap to open and start the motion and music |
| `/invitation/[id]` | Full-screen animated Atelier invitation preview with play/pause, sound, fullscreen, share and locked download |
| `/editor/[id]` | Three-column studio editor with text, images, elements, backgrounds, music, style presets, layers, drag, undo/redo and zoom |
| `/login`, `/signup` | Elegant auth screens with validation, Google demo and mock session |
| `/pricing` | Free, Premium and Custom plans, comparison table and FAQ |
| `/checkout?template=id` | Billing, payment methods, coupons, mock success/decline and redirect to My Invitations |
| `/dashboard` | Overview with metrics, latest draft, activity and purchases |
| `/dashboard/invitations` | All invitations with draft/purchased tabs, preview, edit, locked download, purchase, share |
| `/dashboard/drafts` | Unpaid drafts with visible lock states |
| `/dashboard/purchased` | Unlocked invitations with download and share |
| `/dashboard/orders` | Order history, invoice download and order detail modal |
| `/dashboard/profile` | Avatar upload, profile, password, preferences, plan and demo reset |
| `/admin` | Studio overview, revenue chart, popular templates, recent orders and alerts |
| `/admin/templates` | Add, edit, delete, feature, publish/unpublish, thumbnail/video upload UI |
| `/admin/categories` | Add, edit, delete, activate/hide categories |
| `/admin/media` | Media library with type filters, upload/drop zone, previews and delete |
| `/admin/customers` | Customer table, search, status filters, CSV export and detail modal |
| `/admin/orders` | Order management, status filters, details, mark paid, refund and CSV export |
| `/admin/payments` | Revenue, refunds, payout simulation, method breakdown and transactions |
| `/admin/coupons` | Create, edit, pause, delete and copy coupon codes |
| `/admin/reviews` | Approve, hide, reply to and delete reviews |
| `/admin/settings` | General, branding, storefront, notifications and social settings |
| `/how-it-works`, `/about`, `/contact`, `/faqs` | Studio content and contact form |
| `/terms`, `/privacy`, `/refund-policy` | Legal pages with table of contents |

---

## Key interactions

- Sticky responsive header, announcement bar, account dropdown, search overlay, full-screen mobile navigation.
- Homepage hero with text on the left and three clickable phone mockups on the right; arrows cycle through all 17 live designs.
- “Designs our couples return to” uses the same dual-phone Signature cards, hover lift and clickable live previews.
- Live gallery search, filters, sort, view toggle and load more.
- Services page with eight compact image + detail cards; each opens the matching gallery category.
- Homepage hero: ivory canvas, three-phone carousel cycling every 7s; the centre phone auto-plays its trailer and side phones play theirs on hover.
- Signature cards play their real opening as a hover/focus trailer; the whole card opens the live invitation.
- Editor: field editing, free text presets, uploads, ornaments/frames/icons/shapes, palette/texture controls, music preview/upload, layer reordering, duplicate/hide/delete, drag positioning, keyboard nudging, undo/redo, zoom/fit, save draft, live preview.
- Locked-state purchase prompts on unpaid drafts and previews — downloads are visibly unavailable until a mock purchase succeeds.
- Coupon application, payment method UI, successful and declined mock payments, success modal, unlock and redirect.
- Purchased state unlocks download/share; download is generated client-side as a personalised HTML invitation.
- Dashboard and admin state updates immediately after actions, with toast notifications and empty/error/loading states.
- All routes are statically prerendered; dynamic invitation/editor routes use `generateStaticParams`.

---

## The Signature Collection

The 17 supplied invitation packages from **`ZIP FILE Card Art`** are integrated as the live Signature Collection. Each package's HTML, CSS, JavaScript, data and artwork were copied into `public/templates/<design>/`. Clean phone-cover and opened-scene images were generated from the supplied designs.

- `/signature` lists every live invitation with occasion filters, a pill search bar and reference-style dual-phone cards.
- `/signature/[id]` embeds the original standalone invitation full-screen with a slim studio header.
- Every card is a single link. Hovering or focusing it plays a short muted, looped portrait `trailer.mp4` inside the phone screen and shows a small “Live” badge; leaving pauses and resets it. Clicking opens the live invitation.
- Cards show a from-price, a Bestseller/Premium tag, and Enquire/Details actions.
- Each card uses a clean phone cover and opened-scene capture, with a lift-and-parallax hover: the cover phone rises and the opened card drifts forward.
- The templates keep their original opening animations, doors, envelopes, rings and card decks.
- Each copied `data/invitation.js` now points to the bundled studio track in `public/audio/` so tapping to open starts music. Missing parent-voice files are hidden rather than left broken.
- The **Mor Mahal** builder is included as a live three-design builder entry.
- These designs are shown as commission-style live invitations. Personalisation and purchasing for this collection can be connected next if required.

The 21 Atelier designs remain available in `/gallery` with the full editor, drafts, checkout and download flow.

## Tech stack

- Next.js 16 (App Router, Cache Components)
- React 19 + TypeScript
- Tailwind CSS 4
- Framer Motion
- Lucide React
- Bundled Fontsource typefaces (Cormorant Garamond, Playfair Display, Italiana, Cinzel, Jost, Great Vibes)
- Custom DOM/canvas editor (no backend image processing)
- Locally generated ambient audio (`public/audio/*.wav`)
- Local SVG decorative assets in `public/art/`

## Project structure

```
src/
  app/
    (site)/            marketing, gallery, signature collection, checkout, pricing, legal
    invitation/[id]/    full-screen Atelier customer preview
    signature/[id]/     full-screen live Signature invitation
    editor/[id]/        Atelier studio editor
    dashboard/          customer dashboard
    admin/              studio admin
    login/ signup/      auth
  components/
    home/ gallery/ services/ invitation/ signature/ editor/ dashboard/ admin/ ui/ layout/ ...
  data/                 templates, signature collection, categories, pricing, music, admin data, FAQs
  lib/                  store (localStorage), utils, collections
  types/                shared TypeScript types
  app/globals.css       design system, invitation artwork styles, animations
scripts/
  run-next.mjs          Windows-safe Next CLI wrapper
  generate-audio.mjs    regenerates the three ambient tracks
public/
  art/                  decorative SVG assets
  audio/                ambient preview music
  templates/            17 standalone live invitation packages + covers + hover trailers
```

---

## Design notes

- Warm ivory, cream, champagne, antique gold and deep forest tones across the Atelier, gallery, dashboard and admin.
- The homepage uses warm ivory and gold with soft gold/cream glows, dark ink type and the three-phone carousel. The rest of the site keeps the same luxury editorial palette.
- Reference-inspired deep pine (`#123a35`) and burgundy (`#7a1c2a`) for the Signature gallery.
- Serif editorial headings with clean sans-serif supporting text.
- Atelier invitations are rendered as live, scaled CSS artboards with per-template palettes, ornament and typography.
- Signature cards use the supplied template artwork inside CSS phone mockups, with a reference-style dual-device composition.
- Subtle motion and hover transitions respect `prefers-reduced-motion`.
- No external image URLs are used, so there are no broken images.

## Current limitations

- Signature templates are live previews and commission-style entries; they are not yet editable in the Atelier editor or purchasable through checkout.
- Music is generated/ambient; no parent voice recordings are included.
- Admin data and all transactions are local mock data.
- On mobile the homepage hero stacks and the phone carousel appears below the text.
