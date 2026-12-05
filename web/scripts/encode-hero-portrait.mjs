#!/usr/bin/env node
/**
 * encode-hero-portrait.mjs — build the scroll-scrubbed construction hero from a
 * portrait (9:16) master, e.g. a phone-exported VFX reveal.
 *
 * Input   : hero-source/master.mp4   (any portrait clip, ~10 s)
 * Outputs : public/hero/portrait/hero-1080.mp4   1080x1920, dense keyframes (desktop + tablets)
 *           public/hero/portrait/hero-720.mp4    720x1280, dense keyframes (phones)
 *           public/hero/portrait/hero-blur.mp4   360x640 heavily blurred plate (desktop backdrop)
 *           public/hero/portrait/hero-audio.m4a  loudness-normalised soundtrack (audio toggle)
 *           public/hero/portrait/poster.jpg      first frame, 1080 w
 *           public/hero/portrait/poster-720.jpg  first frame, 720 w
 *           public/hero/portrait/final.jpg       last frame (reduced-motion hero)
 *           public/hero/portrait/stills/sNN.webp       12 frames for the iOS canvas fallback (1080 w)
 *           public/hero/portrait/stills-720/sNN.webp   same, 720 w
 *
 * Usage (from `web`):  node scripts/encode-hero-portrait.mjs
 * Requires ffmpeg + ffprobe on PATH.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MASTER = path.join(ROOT, "hero-source", "master.mp4");
const OUT = path.join(ROOT, "public", "hero", "portrait");
const STILLS = path.join(OUT, "stills");
const STILLS_720 = path.join(OUT, "stills-720");
const STILL_COUNT = 12;
const GOP = 8; // keyframe every 1/3 s at 24 fps → snappy scroll seeks

function run(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: "utf8", windowsHide: true, maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) {
    console.error(`✖ ${cmd} ${args.join(" ")}\n${(r.stderr || "").trim()}`);
    process.exit(1);
  }
  return r.stdout;
}

if (!existsSync(MASTER)) {
  console.error(`✖ Missing ${path.relative(ROOT, MASTER)}`);
  process.exit(1);
}

const probe = JSON.parse(
  run("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,width,height:format=duration", "-of", "json", MASTER]),
);
const vstream = probe.streams.find((s) => s.codec_type === "video");
const hasAudio = probe.streams.some((s) => s.codec_type === "audio");
const duration = Number(probe.format.duration);
console.log(`master: ${vstream.width}x${vstream.height}, ${duration.toFixed(2)} s, audio: ${hasAudio}`);

for (const dir of [OUT, STILLS, STILLS_720]) mkdirSync(dir, { recursive: true });

const x264 = (crf) => [
  "-c:v", "libx264", "-preset", "slow", "-crf", String(crf), "-pix_fmt", "yuv420p",
  "-g", String(GOP), "-keyint_min", String(GOP), "-sc_threshold", "0",
  "-movflags", "+faststart", "-an",
];

const report = (file) => console.log(`  ✓ ${path.relative(ROOT, file)}  ${(statSync(file).size / 1024).toFixed(0)} KB`);

const v1080 = path.join(OUT, "hero-1080.mp4");
run("ffmpeg", ["-y", "-v", "error", "-i", MASTER, "-vf",
  "scale=1080:1920:flags=lanczos,unsharp=5:5:0.6:5:5:0.0,eq=contrast=1.04:saturation=1.04", ...x264(22), v1080]);
report(v1080);

const v720 = path.join(OUT, "hero-720.mp4");
run("ffmpeg", ["-y", "-v", "error", "-i", MASTER, "-vf", "scale=720:1280:flags=lanczos,eq=contrast=1.04:saturation=1.04", ...x264(24), v720]);
report(v720);

const blur = path.join(OUT, "hero-blur.mp4");
run("ffmpeg", ["-y", "-v", "error", "-i", MASTER, "-vf", "scale=360:640,gblur=sigma=18,eq=brightness=-0.06:saturation=0.8", ...x264(32), blur]);
report(blur);

if (hasAudio) {
  const audio = path.join(OUT, "hero-audio.m4a");
  run("ffmpeg", ["-y", "-v", "error", "-i", MASTER, "-vn", "-af", "loudnorm=I=-20:TP=-2:LRA=11", "-c:a", "aac", "-b:a", "96k", audio]);
  report(audio);
}

const frame = (t, width, file, extra = []) =>
  run("ffmpeg", ["-y", "-v", "error", "-ss", t.toFixed(3), "-i", MASTER, "-frames:v", "1", "-update", "1",
    "-vf", `scale=${width}:-2:flags=lanczos`, ...extra, file]);

frame(0, 1080, path.join(OUT, "poster.jpg"), ["-q:v", "3"]);
frame(0, 720, path.join(OUT, "poster-720.jpg"), ["-q:v", "4"]);
frame(Math.max(0, duration - 0.08), 1080, path.join(OUT, "final.jpg"), ["-q:v", "3"]);
report(path.join(OUT, "poster.jpg"));

for (let i = 0; i < STILL_COUNT; i += 1) {
  const t = ((i + 0.5) / STILL_COUNT) * duration;
  const name = `s${String(i + 1).padStart(2, "0")}.webp`;
  frame(t, 1080, path.join(STILLS, name), ["-c:v", "libwebp", "-quality", "80"]);
  frame(t, 720, path.join(STILLS_720, name), ["-c:v", "libwebp", "-quality", "78"]);
}
console.log(`  ✓ ${STILL_COUNT} fallback stills × 2 sizes`);
