#!/usr/bin/env node
/**
 * build-hero-sequence.mjs — turn ONE video into the scroll-scrubbed hero.
 *
 *   node scripts/build-hero-sequence.mjs "C:\path\to\video.mp4"
 *   (no argument → hero-source/master.mp4)
 *
 * Every frame of the video is exported as an HD WebP. The hero draws them on a
 * canvas in exact step with the scroll position and blends between neighbouring
 * frames, so the whole film plays continuously with no seeking lag and no
 * "slideshow" feel, on every browser including Safari / iOS.
 *
 * Outputs
 *   public/hero/seq/d/0001.webp …  desktop frames, 1920×1080
 *   public/hero/seq/m/0001.webp …  phone frames,   1080×1920
 *   public/hero/seq/poster-d.jpg, poster-m.jpg
 *   public/hero/seq/audio.m4a      (if the video has sound)
 *   lib/heroSequence.ts            frame counts (generated — do not edit)
 *
 * Landscape sources fill the desktop frame directly; portrait sources are shown
 * full-height and sharp, over a soft mirrored fill of themselves.
 * Requires ffmpeg + ffprobe on PATH.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const input = path.resolve(process.argv[2] ?? path.join(ROOT, "hero-source", "master.mp4"));
const OUT = path.join(ROOT, "public", "hero", "seq");
const MAX_FPS = 30; // more frames than this adds weight, not smoothness (we blend between frames)
const MAX_FRAMES = 600;

// Light denoise for compressed sources, Lanczos resize, then edge sharpening.
const CLEAN = "hqdn3d=1.5:1.5:6:6";
const SHARPEN = "unsharp=5:5:0.7:5:5:0.0";

function run(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 26 });
  if (r.error) throw new Error(`Could not start ${cmd}: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`${cmd} failed:\n${r.stderr}`);
  return r.stdout;
}

if (!existsSync(input)) {
  console.error(`Input not found: ${input}`);
  process.exit(1);
}

const probe = JSON.parse(
  run("ffprobe", ["-v", "error", "-print_format", "json", "-show_streams", "-show_format", input]),
);
const v = probe.streams.find((s) => s.codec_type === "video");
const hasAudio = probe.streams.some((s) => s.codec_type === "audio");
const rotation = Math.abs(Number(v.tags?.rotate ?? v.side_data_list?.find((d) => d.rotation)?.rotation ?? 0));
let [w, h] = [v.width, v.height];
if (rotation === 90 || rotation === 270) [w, h] = [h, w];
const [num, den] = String(v.avg_frame_rate || v.r_frame_rate).split("/").map(Number);
const srcFps = den ? num / den : num;
const duration = Number(probe.format.duration);
let fps = Math.min(srcFps, MAX_FPS);
if (duration * fps > MAX_FRAMES) fps = MAX_FRAMES / duration;
fps = Math.round(fps * 1000) / 1000;
const portrait = h > w;

console.log(`Input   : ${input}`);
console.log(`Source  : ${w}×${h} @ ${srcFps.toFixed(2)} fps, ${duration.toFixed(2)} s, ${portrait ? "portrait" : "landscape"}`);
console.log(`Frames  : ${fps} fps → ~${Math.round(duration * fps)} per device`);

for (const dir of ["d", "m"]) {
  rmSync(path.join(OUT, dir), { recursive: true, force: true });
  mkdirSync(path.join(OUT, dir), { recursive: true });
}

// Desktop 1920×1080
let desktopGraph;
if (!portrait) {
  desktopGraph = `[0:v]fps=${fps},${CLEAN},scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,${SHARPEN}[out]`;
} else {
  // Sharp full-height column at 62 % across, over a blurred mirror of itself.
  const fw = Math.round((1080 * w) / h / 2) * 2;
  const x = Math.round(1920 * 0.62 - fw / 2);
  const stripCenter = fw * 2;
  desktopGraph =
    `[0:v]fps=${fps},${CLEAN},scale=${fw}:1080:flags=lanczos,${SHARPEN},split=4[c][a][b][d];` +
    `[a]hflip,split=3[f1][f2][f3];` +
    `[f1][b][f2][d][f3]hstack=inputs=5,scale=-2:1080,crop=1920:1080:${stripCenter - x}:0,gblur=sigma=26,eq=brightness=-0.18:saturation=0.75[bg];` +
    `[c]format=yuva420p,geq=lum='p(X,Y)':cb='cb(X,Y)':cr='cr(X,Y)':a='255*min(1,min(X,W-1-X)/90)'[fg];` +
    `[bg][fg]overlay=x=${x}:y=0,format=yuv420p[out]`;
}
console.log("Exporting desktop frames…");
run("ffmpeg", ["-v", "error", "-y", "-i", input, "-filter_complex", desktopGraph, "-map", "[out]",
  "-c:v", "libwebp", "-quality", "82", "-compression_level", "5", path.join(OUT, "d", "%04d.webp")]);

// Phone 1080×1920 (portrait crop of landscape sources)
const mobileVf = `fps=${fps},${CLEAN},scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,${SHARPEN}`;
console.log("Exporting phone frames…");
run("ffmpeg", ["-v", "error", "-y", "-i", input, "-vf", mobileVf,
  "-c:v", "libwebp", "-quality", "74", "-compression_level", "5", path.join(OUT, "m", "%04d.webp")]);

const countD = readdirSync(path.join(OUT, "d")).filter((f) => f.endsWith(".webp")).length;
const countM = readdirSync(path.join(OUT, "m")).filter((f) => f.endsWith(".webp")).length;
const count = Math.min(countD, countM);

run("ffmpeg", ["-v", "error", "-y", "-i", path.join(OUT, "d", "0001.webp"), "-q:v", "3", path.join(OUT, "poster-d.jpg")]);
run("ffmpeg", ["-v", "error", "-y", "-i", path.join(OUT, "m", "0001.webp"), "-q:v", "4", path.join(OUT, "poster-m.jpg")]);
if (hasAudio) {
  run("ffmpeg", ["-v", "error", "-y", "-i", input, "-vn", "-c:a", "aac", "-b:a", "128k", path.join(OUT, "audio.m4a")]);
}

writeFileSync(
  path.join(ROOT, "lib", "heroSequence.ts"),
  `// Generated by scripts/build-hero-sequence.mjs — do not edit by hand.\n` +
    `export const HERO_SEQ = {\n` +
    `  count: ${count},\n` +
    `  fps: ${fps},\n` +
    `  duration: ${duration.toFixed(3)},\n` +
    `  desktopDir: "/hero/seq/d",\n` +
    `  mobileDir: "/hero/seq/m",\n` +
    `  posterDesktop: "/hero/seq/poster-d.jpg",\n` +
    `  posterMobile: "/hero/seq/poster-m.jpg",\n` +
    `  audio: ${hasAudio ? '"/hero/seq/audio.m4a"' : "null"},\n` +
    `} as const;\n\n` +
    `export const heroFrameSrc = (index: number, mobile: boolean) =>\n` +
    `  \`\${mobile ? HERO_SEQ.mobileDir : HERO_SEQ.desktopDir}/\${String(index + 1).padStart(4, "0")}.webp\`;\n`,
);

console.log(`Done: ${count} frames per device → public/hero/seq, lib/heroSequence.ts updated.`);
