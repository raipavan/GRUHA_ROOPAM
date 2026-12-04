# Hero & image pipeline

The site's hero is a **scroll-scrubbed 10 s film**. Scroll position seeks a
single H.264 MP4 instead of swapping 150 images, which is sharper and far
lighter than the old frame sequence.

Two scripts build it:

1. **`build-hero-master.mjs`** — animates the construction stills into one
   10 s master (camera moves, grade, hard cuts on the stage boundaries).
2. **`encode-hero.mjs`** — turns the master into a desktop MP4, a mobile MP4
   and a poster.

A third script normalises the `lux_con` renders used across the rest of the
page:

3. **`prepare-images.mjs`** — crops the watermark and exports responsive WebP.

Browser-facing outputs land under `public/`. Source material stays in
`hero-source/`, outside `public/`, so it is never served.

## Prerequisites

- **Node.js 18 or newer** — verify with `node --version`.
- **FFmpeg**, including `ffprobe`, on your `PATH`.

```powershell
winget install Gyan.FFmpeg
# or
choco install ffmpeg
```

No script has npm dependencies.

## 1. Build the master

Source stills live in `web/hero-source/construction/` — 11 stills (2752x1536)
of the same Kerala house in build order: excavation, walls + RCC frame, timber
trusses, terracotta tiles, plastered exterior, granite work, paint, courtyard,
verandah, living room, finished exterior.

```powershell
node scripts/build-hero-master.mjs
```

The script:

- trims **6% off the right and bottom** of each still (removes the corner
  watermark) and prepares a 3840x2160 canvas for smooth zooms;
- applies one slow camera move per shot — push-in, pull-out or drift;
- hard-cuts between shots, timed so the scroll-stage boundaries fall on a shot
  change (the 1.6 s Foundation cue deliberately falls inside the opening 3.3 s
  push-in, so it reads as one continuous move);
- applies the grade (contrast 1.06, saturation 1.04, a fine unsharp pass) so
  stills shot at different times feel like one film;
- writes `hero-source/master.mp4` — 10.000 s, 1920x1080, 30 fps, 300 frames,
  CRF 12, no audio.

Shot timings live in the `SHOTS` list at the top of the script. `frames` values
must sum to `300`; the script refuses to run otherwise.

Preview the prepared stills without rendering the video:

```powershell
node scripts/build-hero-master.mjs --prep-only
```

## 2. Encode the web assets

```powershell
node scripts/encode-hero.mjs
```

| Path | Format | Settings |
| --- | --- | --- |
| `public/hero/hero-build.mp4` | H.264 MP4 | 1920x1080, CRF 28, keyframe every 15 frames, `+faststart`, no audio |
| `public/hero/hero-build-mobile.mp4` | H.264 MP4 | 1080px wide, CRF 27, same GOP |
| `public/hero/hero-poster.jpg` | JPEG | 1920x1080, `-q:v 4` |
| `public/hero/hero-poster-mobile.jpg` | JPEG | 1080px wide, `-q:v 4` |
| `public/hero/stills-mobile/*.webp` | WebP | 960px wide, quality 76 — phone canvas fallback |

Dense keyframes are what make scrubbing feel instant: a seek only has to decode
up to half a second of video. The encoder prints the MP4 size, the keyframe
count and a budget warning. If the MP4 grows past its budget, raise `MP4_CRF`
before loosening the keyframe interval.

Both steps in one command:

```powershell
npm run hero
```

Use `encode-hero.mjs` alone when you have dropped in an external master video.

### How the hero renders

- **Desktop / Chromium / Firefox:** the video is seeked from a ScrollTrigger
  progress value with a short RAF lerp. One 1920 file, no image sequence.
- **Safari / iOS / reduced motion:** the component falls back to the 11
  high-resolution stills drawn on a canvas (or a static final still when
  reduced motion is on) so the build story still plays smoothly. Phones load
  960 px stills; tablets and desktops load the full 1920 px set.
- **Video error / 9 s without a decodable frame:** automatic switch to the
  stills canvas.
- A phone never downloads the 1920 video. Android/Chromium phones use the
  1080 mobile MP4; iOS uses the stills canvas instead.

## 3. Prepare the section imagery

Source renders live in `web/hero-source/lux/` (9 files, 1376x768). The script
crops **6% off the right and bottom** to remove the four-point watermark and
writes three widths into `public/images/lux/`:

```powershell
node scripts/prepare-images.mjs
```

| Width | Used for |
| --- | --- |
| 1280 px | full-width bands and the CTA |
| 960 px | two- and three-column cards |
| 640 px | mobile cards |

The source is only 1376 px wide, so the 1280 export is the practical ceiling —
do not stretch these to a full-bleed 4K hero.

## Replacing assets

**Hero stills:** drop new stills into `hero-source/construction/`, update the
`SHOTS` list if filenames or order changed, then run `npm run hero`.

**Hero from a video:** replace `hero-source/master.mp4` (and optionally
`hero-source/poster-source.jpg`) and run `node scripts/encode-hero.mjs`.

**Section imagery:** replace files in `hero-source/lux/` and run
`node scripts/prepare-images.mjs`. Keep the `home_*` / `interior_*` names so
the mappings in `lib/luxImages.ts` stay valid.

Hard-refresh the browser after regenerating; `public/hero/*` keeps the same
URLs, so a cached MP4 can outlive a rebuild.

## Troubleshooting

- **"required tool(s) not found on PATH"** — install FFmpeg and reopen the
  terminal so `PATH` refreshes.
- **"Master video not found"** — confirm the file is exactly at
  `web/hero-source/master.mp4`.
- **"Shot list is N frames, expected 300"** — the `SHOTS` `frames` values no
  longer add up to 10 s at 30 fps.
- **A watermark appears in a frame** — raise `SOURCE_CROP_W` /
  `SOURCE_CROP_H` in `build-hero-master.mjs` (or `CROP_FRACTION` in
  `prepare-images.mjs` for the lux renders).
- **The hero stutters while scrubbing** — check the encoder's keyframe count;
  a low count means the GOP setting did not apply.
