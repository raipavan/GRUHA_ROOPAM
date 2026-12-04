# Griha Roopam — Project Context Capsule

> Hand this file to a new session first. It holds everything needed to continue
> without the old conversation. Last updated **2026-12-05**.

---

## 1. What this is

Website + CMS for **Griha Roopam**, a company that does **home construction AND
interiors**, positioned in **Bangalore**. Goal: an ultra-premium, award-grade
site that feels HD, real and expensive.

- Studied as references (and asked to beat): acor-moe.fr, bwconstructioncompany.com, ecolinearstudio.com
  - Takeaways used: full-bleed HD photography, giant editorial wordmark, framed "plate" photos, numbered figures, blueprint hairlines, pinned horizontal galleries, scroll-scrubbed collages.

## 2. The client's rules (must follow)

1. **Real, HD footage/photos only. No cartoon / procedural 3D.** The three.js building sequence was rejected ("not at all good").
2. **No "stock builder" look.** Imagery must be construction + interiors, premium, Bangalore-flavoured.
3. **Continuity:** if a sequence shows progress, it must be ONE subject progressing — never unrelated photos side by side.
4. **Video (if used):** must scrub through every frame with scroll, never stop, never feel like stills. The client's WhatsApp clip was low-res; **they will supply an HD video later.** Video is currently removed from the homepage.
5. **Brand palette only:** `#402220` chocolate · `#CD924A` gold · `#F5EFE6` ivory · `#D8C3A5` sand · `#8B7765` taupe · `#606B50` olive. Fonts **Fraunces** (display) + **Manrope** (body).
6. **"No errors"** — the dev console must be clean (no Next.js Issues badge).

## 3. Repos & branches

| Remote | URL | Notes |
|---|---|---|
| `origin` | https://github.com/raipavan/GRUHA_ROOPAM | Original client repo. Branch `redesign/premium-showcase` (= `294d5b4`) has the redesign; its `main` is still the OLD site (`8ce7be5`). |
| `yantrrk` | https://github.com/Yantrrk/griha-roopam (**private**) | Fresh repo. `main` = redesign (PR #1 merged → `0b08934`, content identical to `294d5b4`). Also has `redesign/luxe`, `redesign/premium-showcase`. |

- Yantrrk org also has an unrelated older private repo `gruharoopa-web` — leave it alone.
- Local checkout: `C:\Users\chinm\gruharupam`, currently on branch `redesign/premium-showcase`.
- Git identity is set **repo-locally** to the GitHub account `CHINMAY-A007` (noreply email). Pushes use the `gh` keyring login — never paste tokens into commands.
- Not committed on purpose: `.claude/` (local preview config), `IMPLEMENTATION_PLAN.md` (stale plan), `web/public/hero/portrait/` and `web/public/hero/seq/` (unused video encodes, git-ignored, regenerable).

## 4. Stack & layout

```
gruharupam/
├── web/   Next.js 16.5 (App Router, Turbopack, output: "export" static site), React 19, Tailwind v4,
│          framer-motion 14, Lenis smooth scroll (desktop only). Node 24.
├── cms/   Strapi 5.65 (SQLite locally at cms/.tmp/data.db; Postgres on Render)
└── render.yaml   Render blueprint: gruha-roopam-db, gruha-roopam-cms (web service, rootDir cms),
                  gruha-roopam-web (static, rootDir web, publish dir build/)
```

- `web/AGENTS.md`: read `node_modules/next/dist/docs` before using unfamiliar Next APIs (Next 16 differs from training data).
- Render sets `STRAPI_REQUIRED=true` for the web build → **deploy the CMS (with the new schema) before the web**, or the web build fails.

## 5. Running locally (Windows, 7.4 GB RAM — memory is tight)

- Web dev server: **port 3100** (3000 is taken). Claude preview config: `.claude/launch.json` → name `web` (`npm --prefix web run dev`).
- CMS: `cd cms; npx strapi develop --no-build-admin --no-watch-admin --no-open` (lighter) → http://localhost:1337
- Don't run web dev + Strapi + tsc together — OOM. Stop one first.
- Typecheck (PowerShell): `$env:NODE_OPTIONS="--max-old-space-size=2048"; npx tsc --noEmit -p C:\Users\chinm\gruharupam\web` (same for `cms`). Bash-run tsc crashes (cygheap).
- Production build: `cd web; npm run build` (next build → copies `out/` to `build/`). Passes with CMS online (with `STRAPI_REQUIRED=true`) and offline.
- No Python on this machine; use node for scripted edits. ffmpeg is installed.
- When the CMS is offline the site serves bundled seed content. `lib/strapi.ts` does a quick TCP probe (`cmsReachable`) so no failing `fetch` is ever logged.

## 6. Homepage (web/app/page.tsx), top to bottom

1. **HeroCinema** — full-screen HD auto slideshow (6 slides, Ken Burns, preloads next); on scroll the photo clips into a framed plate, giant "Griha *Roopam*" wordmark parts around it, gold blueprint hairlines.
2. **StudioVision** — vision copy + stats (archedLounge photo).
3. **Disciplines** — two full-height panels, Construction | Interiors, hovered one widens, services list, stat, inset photo.
4. **ProjectsRail** — pinned horizontal gallery (13 projects, Bangalore localities), filters Residences / Interiors / On site, counter + gold progress bar; mobile = swipe row. Progress computed from `getBoundingClientRect` (framer `useScroll` cached stale offsets). Images `loading="eager"` on desktop (lazy loading fails inside transformed tracks).
5. **SiteToSanctuary** — sand collage of 8 site→finished tiles drifting at different depths; centre statement fills word by word. Tiles not lazy-loaded (same transform reason).
6. **SpatialCarousel3D** — lifestyle spaces (existing).
7. **InteractiveFloorPlan** — blueprint with pins (existing).
8. **ProcessStack** — 6 sticky stacking cards "Seventy-two weeks, six promises".
9. **Testimonials** — dark quote reader, homeowners as tabs, auto-advance.
10. **FaqSection** — sticky heading + HD photo plate, accordion.
11. **CTASection** — framed photo opens to full-bleed on scroll; contact details.
12. StickyCTA.

Removed from homepage (files still exist): `ConstructionSequence` (video scrub), `BuildSequence3D` + `components/three/*` (rejected 3D).

## 7. Inner pages

All start with **PageHeader** (full-screen HD photo, parallax, big title, optional meta stats). Photo comes from CMS `heroImage`, else HD fallback: about→grandHall, projects→villaDusk, services→foundation, contact→masterGold.

- **/about** — story + stats, values (dark), ProcessStack, people, Testimonials, CTA.
- **/services** — Disciplines, each service as a numbered photo chapter (HD photo per slug unless CMS image), ProcessStack, band, CTA.
- **/projects** — dark editorial grid (every 3rd card wide), filters; `/projects/[slug]` full-screen hero with meta, brief, gallery, "next project".
- **/contact** — chocolate studio panel (details, WhatsApp/Instagram, map) + ivory form.

## 8. Images

- `web/lib/hdImages.ts` — registry `HD` of 15 Pexels photos (royalty-free, commercial use, no attribution), widths 2560/1920/1280/768 in `web/public/images/hd/` (WebP). Masters in `web/hero-source/hd/px_{id}.jpg`.
  - Keys: villaDusk, facadeDusk, villaFront, loungeNoir, mediaWall, suiteTeak, livingStair, doubleHeight, archedLounge, grandHall, masterGold (finished) · foundation, slabRebar, excavation, rebarCage (construction).
- `web/lib/luxImages.ts` — older "lux" renders (`/images/lux/*`), still used by seed projects/spaces.
- Avoid YouTube/unknown-licence media (copyright).

## 9. CMS content model (what editors control)

Code: `web/lib/showcase.ts` (types + `seedShowcase` fallback + `hdPicture`, `accentParts/accentWords`), `web/lib/strapi.ts` (`getShowcase`, `getPageHero`, `mapPicture` builds srcset from Strapi formats).
Wrap words in `*asterisks*` in any title → gold italic (`components/ui/AccentText.tsx`).

Homepage single type, new fields: `cinemaEyebrow, cinemaTitle, cinemaPrimaryLabel, cinemaPrimaryHref, cinemaSecondaryLabel, cinemaPlateCaption, heroSlides[], disciplinesHeading, disciplines[], workHeading, workCategories (json), workItems[], sanctuaryEyebrow, sanctuaryStatement, sanctuaryTiles[], buildHeading, buildSteps[]`.

New components (`cms/src/components/shared/`):
- `showcase-item` — title, place, category, year, area, href, alt, image
- `discipline` — number, title, body, statValue, statLabel, services (json), linkLabel, linkHref, image, insetImage
- `build-step` — title, body, weeks, specs (shared.spec[]), image

`heroImage` media added to about-page, projects-page, services-page, contact-page.

Seeding: `cms/src/seed/showcase.ts` + `backfillSingle` in `cms/src/index.ts` fills only empty fields on boot (never overwrites editor edits). Verified: boot backfilled 17 fields, API returns them. Images in the CMS are empty until uploaded → site uses HD fallbacks.

## 10. Open items / next steps

- **City mismatch:** homepage says Bangalore, but address, About story, map embed, project locations and SEO keywords (seed.ts, cms/src/index.ts, app/layout.tsx) still say **Hyderabad**. Need the client's real Bangalore address before changing — don't invent one.
- **Placeholder content:** project names/localities/areas/years, stats (4.2M sq ft, 380+ interiors, 120+ homes), testimonials are illustrative — replace with real data (via CMS).
- **HD video:** when supplied, `node web/scripts/build-hero-sequence.mjs "<video>"` (every-frame canvas scrub, 1920×1080 desktop / 1080×1920 mobile) and/or `web/scripts/encode-hero-portrait.mjs`; re-add a video section only if the client wants it.
- **Deploy:** push CMS schema to Render first, then web. raipavan `main` still has the old site (redesign is on branch `redesign/premium-showcase` there).
- Optional: upload real project photos in Strapi Media Library; clean up unused components (ConstructionSequence, BuildSequence3D, three/) if the video/3D won't return.

## 11. Security notes

- A GitHub token was pasted in chat on 2026-12-05 and was **not used**; it should be revoked at github.com/settings/tokens.
- `.env`, `.env.local`, `cms/.tmp/` are git-ignored; keep it that way.
