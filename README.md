# Griha Roopam — Website & CMS

A cinematic design-and-build studio website: a photoreal construction sequence that
scrubs as you scroll, a pinned interiors gallery, project case studies, and a Strapi
CMS so every piece of content is editable without touching code.

```
gruha_roops/
├─ web/    Next.js 16 frontend (App Router, Tailwind v4, canvas image sequence)
├─ cms/    Strapi 5 content API (SQLite by default)
└─ flow-mcp-main/   unrelated project — not part of this site
```

## Stack

| Layer       | Technology |
| ----------- | ---------- |
| Frontend    | Next.js 16.5, React 19, TypeScript, Tailwind CSS v4 |
| Motion      | GSAP + Lenis (pinned scroll scrub), Framer Motion, canvas 2D |
| CMS         | Strapi 5.65 (SQLite via better-sqlite3) |
| Fonts       | Fraunces (display), Manrope (sans) via `next/font` |

## Run it locally

Requires **Node 22.19+** (Strapi warns below this on Node 22.14) and npm.

### 1. CMS (port 1337)

```bash
cd cms
npm install
cp .env.example .env      # first time only
npm run develop
```

First launch opens http://localhost:1337/admin and asks you to create an admin user.
On boot the app seeds demo projects, services, process steps, testimonials, team
members and site settings **only if those collections are empty**, and grants the
public role read access to the content types.

### 2. Frontend (port 3000)

In a second terminal:

```bash
cd web
npm install
cp .env.local.example .env.local   # first time only
npm run dev
```

Open http://localhost:3000.

The frontend works even if Strapi is down: every fetcher in `web/lib/strapi.ts`
falls back to the seed content in `web/lib/seed.ts`, so design work is never blocked
by CMS availability.

## Environment variables

`web/.env.local`

| Variable | Purpose | Default |
| -------- | ------- | ------- |
| `STRAPI_URL` | Base URL of the Strapi API | `http://localhost:1337` |
| `STRAPI_TOKEN` | API token for authenticated reads/writes (optional locally) | — |
| `STRAPI_REVALIDATE` | ISR revalidation seconds | `60` |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL for metadata, sitemap, robots | `http://localhost:3000` |

The public role can already read published content, so no token is needed for the
demo. Add a token before deploying with drafts or restricted permissions.

## Editing content

Everything on the site is driven by these Strapi types:

| Type | Kind | Used on |
| ---- | ---- | ------- |
| Site Setting | Single | Nav, footer, contact details, map |
| Homepage | Single | Hero copy, hero media, stats, intro, interiors intro |
| About Page | Single | Studio story, mission, values |
| Project | Collection | Projects grid + case-study pages |
| Service | Collection | Services page |
| Process Step | Collection | "How it works" timeline |
| Testimonial | Collection | Client quotes |
| Team Member | Collection | Studio page |
| Enquiry | Collection | Contact form submissions |

Publish an entry for it to appear (draft & publish is on by default, except
Enquiries). Collection ordering is controlled by the `order` integer.

### Replacing placeholder images

The demo uses eight royalty-free Unsplash photographs in `web/public/images/`.
To use real photography:

1. Upload images in **Strapi → Media Library**.
2. Attach them to each Project's `cover` / `gallery`, each Service's `image`, etc.
3. The frontend maps Strapi media to absolute URLs automatically.

If a project has no media, the frontend falls back to the local placeholder set.

The homepage hero supports two optional media overrides in **Homepage**:
`heroPoster` (image) and `heroVideo` (video). Leave them empty to use the bundled
`/hero/hero-poster.jpg` and `/hero/hero-build.mp4`. The 150-frame desktop/mobile
sequence stays in `web/public/hero/frames/` and is rebuilt with the encoder script
below.

### Contact form

`POST /api/contact` validates name/email/message, then forwards the enquiry to
Strapi at `POST /api/enquiries` with the public `create` permission. Failures are
logged server-side and the visitor still receives a success response, so an
unreachable CMS never shows an error to a prospective client.

## Scripts

```bash
# web
npm run dev        # dev server
npm run build      # production build
npm run start      # serve the production build
npm run typecheck  # tsc --noEmit
npm run hero       # rebuild the hero master from stills, then all web assets
node scripts/encode-hero.mjs   # re-encode from an existing hero-source/master.mp4

# cms
npm run develop    # dev with auto-reload
npm run build      # admin build
npm run start      # production
```

## Notes on the build-sequence hero

The homepage hero is a photoreal construction sequence, not a real-time 3D scene.

- `web/components/sections/ConstructionSequence.tsx` pins the section with GSAP
  ScrollTrigger and draws one of **150 WebP frames** to a `<canvas>` as you scroll.
  Progress is eased with a short RAF lerp so fast scrolls never snap.
- Six captions map to the footage: Site → Foundation → Structure → Shell →
  Finishing → Home. A rail and percentage show where you are.
- `web/lib/heroFrames.ts` is the single source of truth for frame count, URLs and
  stage copy. Desktop frames are 1000px wide, mobile frames 640px, both 15 fps.
- `web/public/hero/hero-build.mp4` / `.webm` and `hero-poster.jpg` are generated
  fallbacks. If the frame set fails to load, the hero falls back to the video, then
  the poster.
- `web/scripts/build-hero-master.mjs` animates the 11 construction stills in
  `web/hero-source/construction/` into `web/hero-source/master.mp4` (slow push-ins,
  pull-outs and drifts, hard cuts on the stage boundaries). `web/scripts/encode-hero.mjs`
  then produces the video, poster and both frame sets.
- To change the footage, replace the stills (and their `SHOTS` entries) or drop in a
  new `master.mp4`, then run `npm run hero` or the encoder alone — no frontend changes.
- Users with `prefers-reduced-motion` get the finished frame and normal page flow
  instead of the pinned scrub.
- The old procedural 3D hero is archived at `web/_archive/` for reference.

## Deploying

- **Frontend:** Vercel or any Node host. Set the four env vars above with your
  production Strapi URL and site URL.
- **CMS:** Deploy Strapi (Railway, Render, Fly, a VPS) with a persistent volume for
  `cms/.tmp/data.db` or switch `cms/config/database.ts` to Postgres/MySQL.
  Set `APP_KEYS`, `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `TRANSFER_TOKEN_SALT` and
  `JWT_SECRET` in the CMS environment.
- Add the production frontend origin to Strapi's CORS/origin settings and create an
  API token if reads need to be authenticated.
