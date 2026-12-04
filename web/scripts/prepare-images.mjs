#!/usr/bin/env node
/**
 * prepare-images.mjs — turn the lux_con source renders into responsive WebP.
 *
 * Inputs  : hero-source/lux/*.webp   (1376x768, the original renders)
 * Outputs : public/images/lux/{name}-{width}.webp  (1280 / 960 / 640)
 *
 * The source renders carry a faint four-point watermark in the bottom-right
 * corner. We crop 6% off the right and bottom to remove it, then export three
 * widths for responsive `srcset`. Sources live under hero-source so they are
 * never served by the site.
 *
 * Usage (from the `web` directory):
 *   node scripts/prepare-images.mjs
 *
 * Requires Node 18+ and ffmpeg on PATH. No npm dependencies.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, statSync, unlinkSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SOURCE_DIR_NAME = "lux";
const OUTPUT_DIR_NAME = "lux";
const CROP_FRACTION = 0.06; // right + bottom watermark margin
const WIDTHS = [1920, 1280, 960, 640];
const QUALITY = 82;

// Raw render filenames (as delivered) → clean public slugs. Anything not listed
// keeps its own name with "_" → "-". Keys are matched case-insensitively.
const RENAME = {
  int: "grand-living",
  interior: "courtyard",
  pool: "pool-spa",
  bedroom: "master-suite",
  book: "library",
  bar: "private-bar",
  bar2: "pavilion-bar",
  car: "car-gallery",
  "image_99]": "home-gym",
  image_90: "game-room",
  image_1: "home-theatre",
  image_55: "study",
  dining: "living-salon",
  hall: "fireplace-lounge",
  hall4: "evening-lounge",
  hall8: "formal-salon",
};

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(SCRIPT_DIR, "..");
const SOURCE_DIR = path.join(ROOT_DIR, "hero-source", SOURCE_DIR_NAME);
const OUTPUT_DIR = path.join(ROOT_DIR, "public", "images", OUTPUT_DIR_NAME);

const toDisplayPath = (absolutePath) =>
  path.relative(ROOT_DIR, absolutePath).split(path.sep).join("/");

const formatBytes = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

const ffmpegVersion = spawnSync("ffmpeg", ["-version"], {
  encoding: "utf8",
  windowsHide: true,
});
if (ffmpegVersion.status !== 0) {
  console.error("✖ ffmpeg not found on PATH. Install it with: winget install Gyan.FFmpeg");
  process.exit(1);
}

if (!existsSync(SOURCE_DIR)) {
  console.error(`✖ Source folder not found: ${toDisplayPath(SOURCE_DIR)}`);
  process.exit(1);
}

function probe(file) {
  const result = spawnSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-select_streams",
      "v:0",
      "-show_entries",
      "stream=width,height",
      "-of",
      "csv=p=0",
      file,
    ],
    { encoding: "utf8", windowsHide: true },
  );
  if (result.status !== 0) {
    throw new Error(`ffprobe could not read ${file}`);
  }
  const [width, height] = result.stdout.trim().split(",").map(Number);
  return { width, height };
}

function run(args, label) {
  const result = spawnSync("ffmpeg", args, {
    encoding: "utf8",
    windowsHide: true,
    maxBuffer: 16 * 1024 * 1024,
  });
  if (result.status !== 0) {
    console.error(`\n✖ Failed: ${label}`);
    console.error((result.stderr || "").trim());
    process.exit(1);
  }
}

mkdirSync(OUTPUT_DIR, { recursive: true });

// Remove previously generated files so renamed sources never leave orphans.
for (const entry of readdirSync(OUTPUT_DIR)) {
  if (entry.endsWith(".webp")) unlinkSync(path.join(OUTPUT_DIR, entry));
}

const sources = readdirSync(SOURCE_DIR)
  .filter((file) => /\.(webp|png|jpe?g)$/i.test(file))
  .sort();

if (sources.length === 0) {
  console.error(`✖ No images found in ${toDisplayPath(SOURCE_DIR)}`);
  process.exit(1);
}

console.log("");
console.log("Lux image prep");
console.log(`  source : ${toDisplayPath(SOURCE_DIR)} (${sources.length} images)`);
console.log(`  output : ${toDisplayPath(OUTPUT_DIR)}`);
console.log("");

let total = 0;

for (const file of sources) {
  const input = path.join(SOURCE_DIR, file);
  const { width, height } = probe(input);
  const cropWidth = Math.round(width * (1 - CROP_FRACTION));
  const cropHeight = Math.round(height * (1 - CROP_FRACTION));
  const rawName = path.parse(file).name;
  const baseName = (RENAME[rawName.toLowerCase()] ?? rawName)
    .replace(/[^a-z0-9_-]+/gi, "")
    .replace(/_/g, "-")
    .toLowerCase();

  for (const targetWidth of WIDTHS) {
    const output = path.join(OUTPUT_DIR, `${baseName}-${targetWidth}.webp`);
    run(
      [
        "-y",
        "-loglevel",
        "error",
        "-i",
        input,
        "-vf",
        [
          `crop=${cropWidth}:${cropHeight}:0:0`,
          `scale=${targetWidth}:-2:flags=lanczos`,
          ...(targetWidth > cropWidth ? ["unsharp=5:5:0.55:5:5:0"] : []),
        ].join(","),
        "-c:v",
        "libwebp",
        "-quality",
        String(QUALITY),
        "-compression_level",
        "6",
        "-frames:v",
        "1",
        output,
      ],
      `${baseName} @ ${targetWidth}px`,
    );
    const { width: outWidth, height: outHeight } = probe(output);
    const bytes = statSync(output).size;
    total += bytes;
    console.log(
      `  ✓ ${baseName}-${targetWidth}.webp  ${outWidth}x${outHeight}  ${formatBytes(bytes)}`,
    );
  }
}

console.log("");
console.log(`  total  : ${(total / 1024 / 1024).toFixed(2)} MB across ${sources.length * WIDTHS.length} files`);
console.log("");
