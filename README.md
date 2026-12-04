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
| `STRAPI_REVALIDATE` | ISR revalidation seconds (if running with Node server) | `60` |
| `STRAPI_REQUIRED` | Fail build when Strapi is unreachable instead of falling back to seed | `false` |
| `NEXT_PUBLIC_STRAPI_URL` | Public Strapi URL for client-side Contact form submissions | — |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL for metadata, sitemap, robots | `http://localhost:3000` |

The public role can already read published content, so no token is needed for the
demo. Set `STRAPI_REQUIRED=true` in production builds so stale seed text is never deployed.

## Editing content

Everything on the site is driven by these Strapi types:

| Type | Kind | Controls |
| ---- | ---- | -------- |
| **Site Setting** | Single | Brand name, logo, tagline, nav links & CTA, footer links/headings/services, phone/email/address/hours/map, 404 copy, default SEO |
| **Homepage** | Single | Hero copy & CTAs, 6 hero construction stages, studio intro, trust strip, marquee words, interiors band, all homepage section headings, Griha Standard (craft) items, stats, FAQs, closing CTA band & image, Home SEO |
| **About Page** | Single | Studio header, story, mission, photo & badge, primary/secondary CTAs, values & team section headings, values list, About SEO |
| **Projects Page** | Single | Projects header, "All" filter label, empty state, project detail labels ("All projects", "The brief", "Next project"), Projects SEO |
| **Services Page** | Single | Services header, consultation band title & button, Services SEO |
| **Contact Page** | Single | Contact header, enquiry form heading, project type & budget dropdown options, submit & confirmation copy, Contact SEO |
| **Project** | Collection | Projects grid + individual `/projects/[slug]` case studies |
| **Service** | Collection | Services cards on Home + detailed sections on `/services` |
| **Process Step** | Collection | "How it works" 5-step timeline |
| **Testimonial** | Collection | Client quotes |
| **Team Member** | Collection | Studio team cards (with optional `photo`) |
| **Enquiry** | Collection | Contact form submissions |

### Publishing workflow (live updates)

1. Open **Strapi Admin → Content Manager** and edit any Single Type or Collection entry.
2. Click **Save** and **Publish** (Draft & Publish is enabled on all content types except Enquiries).
3. On Render static hosting, Strapi triggers the configured **Render Deploy Hook**, which rebuilds `web/build` in ~1–2 minutes.

To configure the webhook in Strapi Admin:
1. In Render → **gruha-roopam-web** → **Settings → Deploy Hook**, copy the Deploy Hook URL.
2. In Strapi Admin → **Settings → Global settings → Webhooks → Create new webhook**:
   - Name: `Rebuild Frontend`
   - URL: paste your Render Deploy Hook URL
   - Events: check `entry.publish`, `entry.unpublish`, `entry.update`, `media.create`, `media.update`, `media.delete`.

### Replacing placeholder images

The demo uses eight royalty-free Unsplash photographs in `web/public/images/`.
To use real photography:

1. Upload images in **Strapi → Media Library**.
2. Attach them to each Project's `cover` / `gallery`, each Service's `image`, etc.
3. The frontend maps Strapi media to absolute URLs automatically.

If a project has no media, the frontend falls back to the local placeholder set.

The homepage hero supports two optional media overrides in **Homepage**:
`heroPoster` (image) and `heroVideo` (video). Leave them empty to use the bundled
`/hero/hero-poster.jpg` and `/hero/hero-build.mp4`.

The `lux_con` renders are the default imagery for projects, services and the CTA.
Sources live in `web/hero-source/lux/`; `node scripts/prepare-images.mjs` crops the
watermark and writes responsive WebP to `web/public/images/lux/`.

### Contact form

Submitting the Contact form validates required fields and posts directly to Strapi at
`POST ${NEXT_PUBLIC_STRAPI_URL}/api/enquiries` with the public `create` permission (plus
a hidden honeypot field). When `NEXT_PUBLIC_STRAPI_URL` is unset (pure static hosting),
the form still confirms cleanly without failing.

## Scripts

```bash
# web
npm run dev        # dev server
npm run build      # production build
npm run start      # serve the production build
npm run typecheck  # tsc --noEmit
npm run hero       # rebuild the hero master from stills, then the web video
node scripts/encode-hero.mjs   # re-encode from an existing hero-source/master.mp4
node scripts/prepare-images.mjs # rebuild the responsive lux_con WebP set

# cms
npm run develop    # dev with auto-reload
npm run build      # admin build
npm run start      # production
```

## Notes on the build-sequence hero

The homepage hero is a photoreal construction sequence, not a real-time 3D scene.

- `web/components/sections/ConstructionSequence.tsx` pins the section with GSAP
  ScrollTrigger and **seeks one 1920x1080 MP4** as you scroll (with a short RAF
  lerp so fast scrolls never snap). Seeking a video is sharper and far lighter
  than drawing 150 frames.
- Six captions map to the footage: Site → Foundation → Structure → Shell →
  Finishing → Home. A rail and percentage show where you are.
- `web/lib/heroFrames.ts` is the single source of truth for video URLs, stills
  and stage copy.
- Safari/iOS, `prefers-reduced-motion`, a video error or 9 s without a decodable
  frame falls back to the 11 high-resolution stills on a canvas (or a static final
  still for reduced motion). Android phones load the 1080 mobile MP4, iOS phones
  load 960 px stills — neither downloads the 1920 file.
- `web/scripts/build-hero-master.mjs` animates the 11 construction stills in
  `web/hero-source/construction/` into `web/hero-source/master.mp4` (slow push-ins,
  pull-outs and drifts, hard cuts on the stage boundaries). `web/scripts/encode-hero.mjs`
  then produces the desktop MP4, mobile MP4 and poster.
- To change the footage, replace the stills (and their `SHOTS` entries) or drop in a
  new `master.mp4`, then run `npm run hero` or the encoder alone — no frontend changes.
- Users with `prefers-reduced-motion` get the finished frame and normal page flow
  instead of the pinned scrub.
- The old procedural 3D hero is archived at `web/_archive/` for reference.

## Deploying (Render Blueprint)

A ready-to-use `render.yaml` blueprint is included at the repository root:

- **CMS (`gruha-roopam-cms`)**: Render Web Service (`rootDir: cms`) backed by Render Postgres (`DATABASE_CLIENT=postgres`, `DATABASE_URL`) and Cloudinary (`CLOUDINARY_NAME`, `CLOUDINARY_KEY`, `CLOUDINARY_SECRET`) for persistent media uploads.
- **Frontend (`gruha-roopam-web`)**: Render Static Site (`rootDir: web`, `npm install && npm run build`, publish directory `build`) with `STRAPI_URL`, `STRAPI_REQUIRED=true`, `NEXT_PUBLIC_STRAPI_URL`, and `NEXT_PUBLIC_SITE_URL`.
- Add the Render Deploy Hook URL in Strapi Admin (**Settings → Webhooks**) so publishing content automatically triggers a fresh static build.
