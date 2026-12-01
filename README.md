# Western Cars Oxted — Taxi & Private Hire

Marketing site for Western Cars Oxted. Based in Lingfield (Surrey), covering Oxted and all of East Sussex. Next.js 16 (App Router) + Tailwind v4.

## Commands

```bash
npm run dev     # dev server on http://localhost:3000
npm run build   # production build
npm run lint
```

## Where things live

| Path | What it is |
|------|------------|
| `src/lib/business.ts` | **Single source of truth.** Phone, email, WhatsApp, booking URL, towns, airports, and all 11 service definitions. |
| `src/lib/photos.ts` | **Photo registry.** Every image with its licence and attribution. |
| `src/lib/schema.ts` | JSON-LD builders: LocalBusiness/TaxiService, Service, BreadcrumbList, FAQPage, ItemList. |
| `src/app/globals.css` | Design tokens as Tailwind v4 `@theme` variables. |
| `src/components/ui.tsx` | Button, ButtonLink, Section, SectionHead, PageHero, Card, CardLink, CheckList, icons. |
| `src/components/site-header.tsx` | Sticky header with the mobile menu. |
| `src/components/site-footer.tsx` | Footer and the fixed mobile call/WhatsApp bar. |
| `src/components/hero-carousel.tsx` | Full-viewport home hero. 3 vehicle slides, auto-advancing. |
| `src/components/quote-form.tsx` | Quote request form. |
| `.claude/skills/design-system-western-cars/` | The design system skill. Read it before changing any UI. |

## Contact details

Never hardcode these — import from `src/lib/business.ts`. Phone `01883 913555` · WhatsApp `+44 7722 489859` · Booking `https://westerncars.webbooker.icabbi.com/` · App `https://icab.bi/Western` · Payment: cash, card and business accounts.

There is no office in Oxted; the base is Lingfield. Street address, postcode and Google review/profile links are TODO in `business.ts`.

## Contact form

`/api/quote` sends mail through Microsoft Graph. Copy `.env.example` to `.env.local` and fill in `MS_TENANT_ID`, `MS_CLIENT_ID`, `MS_CLIENT_SECRET`, `MS_SENDER_EMAIL`.

## Logo

`public/logo.png` is the badge, used in the header, the footer and the OG card.
`src/app/icon.png` and `src/app/apple-icon.png` are the favicon and iOS icon —
Next picks those up by filename, so no `<link>` tags are needed.

**The original is kept at `public/logo-original.png`.** Nothing references it;
it is there so the recolour can be redone or reverted.

The original badge was a teal disc (hue ~195) with a silver ring and a two-tone
W. Teal is the one colour the palette does not contain, so it was recoloured:

| Part | Before | After |
|------|--------|-------|
| Disc | teal `#326C8B` | deep brand navy, radial `#2E4C86` → `#101F3F` |
| W, left wing | violet `#5761AA` | `#1864DC` (`--color-accent-bright`) |
| W, right wing | dark grey `#5A5859` | silver `#EDEFF2` → `#AFB5BF` |
| Ring | silver | silver, redrawn clean |

Note the W's left wing was already at hue ~225 — nearly identical to
`--color-accent` `#3D58A4`. Recolouring the disc to brand blue *alone* would
have collapsed the contrast between the mark and its background, which is why
the disc went darker rather than bluer.

The disc and ring are **redrawn as SVG**; only the W is lifted from the source.
Pixel-level recolouring left speckle on the rim, because the source is small
and compressed and its anti-aliased edge pixels straddle any saturation
threshold. The rebuild script masks the two wings by hue and saturation inside
0.90× the radius, drops connected components under 2000px to kill stray specks,
then composites them onto a fresh disc.

To restore the original look, copy `logo-original.png` over `logo.png` and
regenerate the two icons from it.

## Photography

All images live in `public/images/` and are declared in `src/lib/photos.ts`
with author, licence and source URL. Two groups:

- **Vehicles** (`car-*.jpg`) — representative photos of the *types* of vehicle
  the firm runs (saloon, estate, MPV, 8-seater, executive, wheelchair ramp).
  Used on the home hero, the fleet cards and the service pages.
- **Places** — real West Sussex locations. Used on the town pages under
  `/areas`, where the place genuinely is the subject.

They are freely licensed photos from Wikimedia Commons and Unsplash. They are
**not** photographs of the company's own vehicles, drivers or customers, and no
page implies otherwise.

Each vehicle photo was **cropped to remove a non-UK registration plate**, which
would read wrong on a West Sussex firm's site. The crop regions are in
`scratchpad/crop_cars.js` and are expressed as fractions of the source, so they
survive a re-download at any width. CC BY-SA requires derivatives to be flagged,
which is what the `modified` field on each credit is for.

Most carry CC BY or CC BY-SA licences, which **require visible attribution**.
That is rendered by the credits block at the bottom of `/about`. Do not delete
it while any CC-licensed photo is still in use.

**Replacing them with the company's own photography** — strongly recommended,
especially for the fleet:

1. Drop the file into `public/images/`.
2. Point the entry's `src` in `src/lib/photos.ts` at it and rewrite the `alt`.
3. Set `credit: null`. The credits block hides null-credit entries and
   disappears entirely once every photo is owned.

## Services

Eleven service pages at `/services/[slug]`, generated from the `services` array.
Between them they cover all 24 of the business's listed categories; the extra
category names are carried on each service as `alsoKnownAs`, rendered on the page
and fed into the `knowsAbout` field of the LocalBusiness schema.

To add a service, append one entry to `services` in `src/lib/business.ts`. The
page, the nav, the footer, the services index, the sitemap and the schema all
pick it up with no other change.

## Local SEO / GEO / AEO

- **Town pages** at `/areas/[slug]` — eight of them (Pulborough, Horsham,
  Chichester, Worthing, Arundel, Petworth, Storrington, Billingshurst), each
  with its own copy, journey times, nearby villages, photo and FAQ set. Add a
  town by appending to `towns` in `business.ts`; everything else follows.
- **GEO signals**: `areaServed` is the West Sussex administrative area *plus*
  every named town; `serviceArea` is a `GeoCircle` with a 40km radius around
  the office; each town page emits its own `Service` + `City` pairing.
- **AEO**: every town page opens with a direct "Do you cover X?" answer block,
  and each FAQ answer is written to stand alone — an assistant quoting one
  still conveys the town, the company, the hours and the phone number. `FAQPage`
  schema is emitted on the home page and every town page.
- **ReserveAction** in the organisation schema points at the iCabbi booker, so
  "book a taxi" intents can resolve to the booking system directly.
- `/areas-we-cover` 301-redirects to `/areas` (configured in `next.config.ts`).

## Before going live

1. **Replace the vehicle photos with the company's own cars** — see
   "Photography" above. The current ones are representative stock of the right
   vehicle *types*, not the actual fleet. This is the single highest-value
   change you can make to the site.
2. **Wire the quote form to a real backend.** It currently opens WhatsApp with
   the enquiry prefilled (see the comment in `quote-form.tsx`). Replace that with
   a POST to an API route, Formspree, or a mail service.
3. **Confirm `business.url`** in `src/lib/business.ts` — canonicals, OG tags, the
   sitemap and the schema all derive from it.
4. **Bump `copyrightYear`** in the same file each January. It is static because
   Next's Cache Components rejects `new Date()` during prerender.
5. **Add the licensing authority name** on `/about`. The page says "licensed
   private hire operator" but does not name the council — add it once confirmed.
6. **Add an OG image** at `src/app/opengraph-image.png` (1200×630).
7. **Verify the facts in the copy.** Journey times, inclusions and the
   "free waiting time" claim were written as plausible defaults — check each
   against what the business actually offers before publishing. The town pages
   carry journey-time estimates for every town; these were reasoned from the
   road network, not measured.

## Design system notes

Colors, type scale, spacing and the single 4px radius come from the extracted
token set and are defined only in `globals.css`. One deliberate exception: the
palette contains no error color, so form validation uses `#b3261e`
(7.0:1 on white). If an official error color is chosen, replace it there and in
`quote-form.tsx`.

Contrast: `--color-accent` (`#3D58A4`, 6.1:1 on white) is used for text and
links. `--color-accent-bright` (`#1864DC`, 4.6:1 with white text) is used for
button fills and large text only, where AA applies at the lower threshold.
#   W e s t e r n C a r s P o r t s m o u t h 
 
 