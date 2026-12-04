#!/usr/bin/env node
/**
 * encode-hero.mjs — build the scroll-scrubbed hero video from a single master.
 *
 * Inputs  : hero-source/master.mp4
 *           hero-source/poster-source.jpg (optional)
 * Outputs : public/hero/hero-build.mp4        (scroll-seek optimised, dense keyframes)
 *           public/hero/hero-build-mobile.mp4 (1080 px, for phones that scrub video)
 *           public/hero/hero-poster.jpg       (first-frame poster)
 *           public/hero/hero-poster-mobile.jpg
 *           public/hero/stills-mobile/*.webp  (960 px fallback stills)
 *
 * The hero scrubs this video directly instead of drawing a 150-frame WebP
 * sequence. Dense keyframes (one every half second) make scroll seeking fast
 * and accurate; the frame sequence was ~128 MB and has been retired. Safari/iOS
 * use the 11 stills in public/hero/stills (960 px variants on phones).
 *
 * Usage (from the `web` directory):
 *   node scripts/encode-hero.mjs
 *
 * Requires Node 18+ and ffmpeg/ffprobe on PATH. No npm dependencies.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const TARGET_WIDTH = 1920;
const TARGET_HEIGHT = 1080;
const POSTER_AT = 0.0; // poster matches the opening frame shown before scrolling

// Scrub settings: 15-frame GOP ≈ a keyframe every 0.5 s. Seeking to a scroll
// position lands within half a second of the requested frame and decodes at
// most a handful of frames. CRF 28 keeps the detailed photography sharp while
// staying inside the hero's weight budget.
const MP4_CRF = 28;
const MOBILE_WIDTH = 1080;
const MOBILE_CRF = 27;
const GOP = 15;

const MP4_BUDGET_BYTES = 14 * 1024 * 1024;
const MOBILE_BUDGET_BYTES = 6 * 1024 * 1024;

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(SCRIPT_DIR, "..");
const HERO_DIR = path.join(ROOT_DIR, "public", "hero");
const SOURCE_DIR = path.join(ROOT_DIR, "hero-source");
const MASTER_PATH = path.join(SOURCE_DIR, "master.mp4");
const POSTER_SOURCE_PATH = path.join(SOURCE_DIR, "poster-source.jpg");

const MP4_OUT = path.join(HERO_DIR, "hero-build.mp4");
const MOBILE_MP4_OUT = path.join(HERO_DIR, "hero-build-mobile.mp4");
const POSTER_OUT = path.join(HERO_DIR, "hero-poster.jpg");
const POSTER_MOBILE_OUT = path.join(HERO_DIR, "hero-poster-mobile.jpg");
const STILLS_DIR = path.join(HERO_DIR, "stills");
const STILLS_MOBILE_DIR = path.join(HERO_DIR, "stills-mobile");
const MOBILE_STILL_WIDTH = 960;
const LEGACY_WEBM = path.join(HERO_DIR, "hero-build.webm");
const LEGACY_FRAMES_DIR = path.join(HERO_DIR, "frames");

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

const toDisplayPath = (absolutePath) =>
  path.relative(ROOT_DIR, absolutePath).split(path.sep).join("/");

const formatBytes = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const quoteArg = (arg) => (/[\s"]/.test(arg) ? `"${arg.replace(/"/g, '\\"')}"` : arg);

const describeCommand = (command, args) =>
  [command, ...args].map(quoteArg).join(" ");

const indent = (text, prefix = "    ") =>
  text
    .split(/\r?\n/)
    .map((line) => prefix + line)
    .join("\n");

// ---------------------------------------------------------------------------
// Environment checks
// ---------------------------------------------------------------------------

function commandVersion(command) {
  const result = spawnSync(command, ["-version"], {
    encoding: "utf8",
    windowsHide: true,
  });
  if (result.error || result.status !== 0) return null;
  const firstLine = (result.stdout || "").split(/\r?\n/)[0].trim();
  return firstLine || `${command} (version unknown)`;
}

function failMissingTools(missing) {
  console.error("");
  console.error("✖ Cannot encode the hero: required tool(s) not found on PATH.");
  console.error(`  Missing: ${missing.join(", ")}`);
  console.error("");
  console.error("  This script needs both ffmpeg and ffprobe (they ship together).");
  console.error("  Install FFmpeg on Windows, then reopen your terminal:");
  console.error("");
  console.error("    winget install Gyan.FFmpeg");
  console.error("");
  process.exit(1);
}

const ffmpegVersion = commandVersion("ffmpeg");
const ffprobeVersion = commandVersion("ffprobe");

const missingTools = [];
if (!ffmpegVersion) missingTools.push("ffmpeg");
if (!ffprobeVersion) missingTools.push("ffprobe");
if (missingTools.length > 0) failMissingTools(missingTools);

if (!existsSync(MASTER_PATH)) {
  console.error("");
  console.error("✖ Master video not found.");
  console.error(`  Expected: ${MASTER_PATH}`);
  console.error("");
  console.error("  Run the master builder first:");
  console.error("    node scripts/build-hero-master.mjs");
  console.error("");
  process.exit(1);
}

// ---------------------------------------------------------------------------
// ffmpeg invocation
// ---------------------------------------------------------------------------

function runFfmpeg(args, label) {
  const command = describeCommand("ffmpeg", args);
  console.log(`\n▶ ${label}`);
  console.log(`  ${command}`);

  const result = spawnSync("ffmpeg", args, {
    encoding: "utf8",
    windowsHide: true,
    maxBuffer: 64 * 1024 * 1024,
  });

  if (result.error) {
    const error = new Error(
      `Could not start ffmpeg for "${label}": ${result.error.message}`,
    );
    error.command = command;
    throw error;
  }

  if (result.status !== 0) {
    const error = new Error(
      `ffmpeg failed while building "${label}" (exit code ${result.status}).`,
    );
    error.command = command;
    error.detail = (result.stderr || result.stdout || "").trim();
    throw error;
  }
}

function probeMaster(filePath) {
  const args = [
    "-v",
    "error",
    "-select_streams",
    "v:0",
    "-show_entries",
    "stream=width,height,avg_frame_rate,r_frame_rate,nb_frames,duration",
    "-show_entries",
    "format=duration,size",
    "-of",
    "json",
    filePath,
  ];

  const result = spawnSync("ffprobe", args, {
    encoding: "utf8",
    windowsHide: true,
  });

  if (result.error || result.status !== 0) {
    const detail = (result.stderr || result.error?.message || "").trim();
    throw new Error(`ffprobe could not read the master video.\n${detail}`);
  }

  let data;
  try {
    data = JSON.parse(result.stdout);
  } catch {
    throw new Error("ffprobe returned output that could not be parsed as JSON.");
  }

  const stream = data.streams?.[0];
  if (!stream) {
    throw new Error("No video stream found in the master video.");
  }

  const parseRate = (value) => {
    if (!value || typeof value !== "string") return NaN;
    const [num, den] = value.split("/").map(Number);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return NaN;
    return num / den;
  };

  const fps = parseRate(stream.avg_frame_rate) || parseRate(stream.r_frame_rate);
  const duration = Number(data.format?.duration ?? stream.duration ?? NaN);

  return {
    width: Number(stream.width) || 0,
    height: Number(stream.height) || 0,
    fps,
    duration,
    frames: Number(stream.nb_frames) || 0,
    size: Number(data.format?.size) || 0,
  };
}

function countKeyframes(filePath) {
  const result = spawnSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-select_streams",
      "v:0",
      "-show_entries",
      "packet=flags",
      "-of",
      "csv=p=0",
      filePath,
    ],
    { encoding: "utf8", windowsHide: true, maxBuffer: 8 * 1024 * 1024 },
  );
  if (result.status !== 0) return null;
  return (result.stdout || "")
    .split(/\r?\n/)
    .filter((line) => line.includes("K")).length;
}

// ---------------------------------------------------------------------------
// Encode
// ---------------------------------------------------------------------------

mkdirSync(HERO_DIR, { recursive: true });

const master = probeMaster(MASTER_PATH);

console.log("");
console.log("Hero encoder");
console.log(`  ffmpeg : ${ffmpegVersion}`);
console.log(`  ffprobe: ${ffprobeVersion}`);
console.log(`  master : ${toDisplayPath(MASTER_PATH)}`);
console.log(
  `  source : ${master.width}x${master.height}` +
    (Number.isFinite(master.fps) ? `, ${master.fps.toFixed(2)} fps` : "") +
    (Number.isFinite(master.duration)
      ? `, ${master.duration.toFixed(3)} s`
      : ""),
);

try {
  // 1. H.264 MP4 — the scroll-scrub source.
  runFfmpeg(
    [
      "-y",
      "-i",
      MASTER_PATH,
      "-vf",
      `scale=${TARGET_WIDTH}:${TARGET_HEIGHT}:flags=lanczos`,
      "-c:v",
      "libx264",
      "-preset",
      "slow",
      "-crf",
      String(MP4_CRF),
      "-profile:v",
      "high",
      "-g",
      String(GOP),
      "-keyint_min",
      String(GOP),
      "-sc_threshold",
      "0",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      "-an",
      MP4_OUT,
    ],
    `H.264 MP4 (${TARGET_WIDTH}x${TARGET_HEIGHT}, CRF ${MP4_CRF}, keyframe every ${GOP} frames)`,
  );

  // 2. Mobile MP4 — narrower, cheaper to decode while scrubbing on a phone.
  runFfmpeg(
    [
      "-y",
      "-i",
      MASTER_PATH,
      "-vf",
      `scale=${MOBILE_WIDTH}:-2:flags=lanczos`,
      "-c:v",
      "libx264",
      "-preset",
      "slow",
      "-crf",
      String(MOBILE_CRF),
      "-profile:v",
      "high",
      "-g",
      String(GOP),
      "-keyint_min",
      String(GOP),
      "-sc_threshold",
      "0",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      "-an",
      MOBILE_MP4_OUT,
    ],
    `Mobile H.264 MP4 (${MOBILE_WIDTH}px, CRF ${MOBILE_CRF})`,
  );

  // 3. Poster — use poster-source.jpg when provided, otherwise grab the opener.
  if (existsSync(POSTER_SOURCE_PATH)) {
    runFfmpeg(
      [
        "-y",
        "-i",
        POSTER_SOURCE_PATH,
        "-vf",
        `scale=${TARGET_WIDTH}:${TARGET_HEIGHT}:flags=lanczos`,
        "-frames:v",
        "1",
        "-q:v",
        "4",
        POSTER_OUT,
      ],
      "Poster JPEG (from poster-source.jpg)",
    );
  } else {
    const posterTime =
      Number.isFinite(master.duration) && master.duration > 0
        ? master.duration * POSTER_AT
        : 0;
    runFfmpeg(
      [
        "-y",
        "-ss",
        posterTime.toFixed(3),
        "-i",
        MASTER_PATH,
        "-frames:v",
        "1",
        "-vf",
        `scale=${TARGET_WIDTH}:${TARGET_HEIGHT}:flags=lanczos`,
        "-q:v",
        "4",
        POSTER_OUT,
      ],
      `Poster JPEG (frame at ${posterTime.toFixed(2)} s)`,
    );
  }

  // 4. Mobile poster — halve the bytes phones download before the first frame.
  runFfmpeg(
    [
      "-y",
      "-i",
      POSTER_OUT,
      "-vf",
      `scale=${MOBILE_WIDTH}:-2:flags=lanczos`,
      "-frames:v",
      "1",
      "-q:v",
      "4",
      POSTER_MOBILE_OUT,
    ],
    `Mobile poster JPEG (${MOBILE_WIDTH}px)`,
  );

  // 5. 960 px stills for the Safari/iOS canvas fallback.
  if (existsSync(STILLS_DIR)) {
    mkdirSync(STILLS_MOBILE_DIR, { recursive: true });
    const stills = readdirSync(STILLS_DIR)
      .filter((file) => file.endsWith(".webp"))
      .sort();
    for (const file of stills) {
      runFfmpeg(
        [
          "-y",
          "-i",
          path.join(STILLS_DIR, file),
          "-vf",
          `scale=${MOBILE_STILL_WIDTH}:-2:flags=lanczos`,
          "-c:v",
          "libwebp",
          "-quality",
          "76",
          "-compression_level",
          "6",
          path.join(STILLS_MOBILE_DIR, file),
        ],
        `Mobile still ${file}`,
      );
    }
  } else {
    console.warn(
      `  ! ${toDisplayPath(STILLS_DIR)} not found — skipped the mobile still set.`,
    );
  }
} catch (error) {
  console.error("");
  console.error("✖ Hero encoding failed.");
  if (error.command) console.error(`  command: ${error.command}`);
  if (error.detail) {
    console.error("  ffmpeg output:");
    console.error(indent(error.detail));
  } else {
    console.error(`  ${error.message}`);
  }
  console.error("");
  process.exit(1);
}

// Retire the old 150-frame sequences and WebM source: the component no longer
// loads them and they added ~150 MB to the static export.
if (existsSync(LEGACY_FRAMES_DIR)) {
  rmSync(LEGACY_FRAMES_DIR, { recursive: true, force: true });
}
if (existsSync(LEGACY_WEBM)) {
  rmSync(LEGACY_WEBM, { force: true });
}

// ---------------------------------------------------------------------------
// Verify + summarize
// ---------------------------------------------------------------------------

const mp4 = probeMaster(MP4_OUT);
const mp4Bytes = statSync(MP4_OUT).size;
const mobileBytes = statSync(MOBILE_MP4_OUT).size;
const posterBytes = statSync(POSTER_OUT).size;
const posterMobileBytes = statSync(POSTER_MOBILE_OUT).size;
const mobileStillBytes = existsSync(STILLS_MOBILE_DIR)
  ? readdirSync(STILLS_MOBILE_DIR).reduce(
      (sum, file) => sum + statSync(path.join(STILLS_MOBILE_DIR, file)).size,
      0,
    )
  : 0;
const keyframes = countKeyframes(MP4_OUT);

console.log("");
console.log("──────────────────────────────────────────────");
console.log("Hero build complete");
console.log("──────────────────────────────────────────────");
console.log(
  `  Duration       : ${
    Number.isFinite(mp4.duration) ? `${mp4.duration.toFixed(3)} s` : "unknown"
  }`,
);
console.log(`  Resolution     : ${mp4.width}x${mp4.height}`);
console.log(
  `  Frame rate     : ${Number.isFinite(mp4.fps) ? mp4.fps.toFixed(2) : "?"} fps`,
);
console.log(`  MP4 keyframes  : ${keyframes ?? "unknown"}`);
console.log("");

const outputs = [
  ["MP4    ", MP4_OUT, mp4Bytes],
  ["Mobile ", MOBILE_MP4_OUT, mobileBytes],
  ["Poster ", POSTER_OUT, posterBytes],
  ["PosterM", POSTER_MOBILE_OUT, posterMobileBytes],
  ["Stills ", STILLS_MOBILE_DIR, mobileStillBytes],
];

console.log("Outputs:");
for (const [label, target, size] of outputs) {
  console.log(`  ✓ ${label}  ${toDisplayPath(target)}  (${formatBytes(size)})`);
}

if (mp4Bytes > MP4_BUDGET_BYTES) {
  console.warn(
    `\n! MP4 is ${formatBytes(mp4Bytes)}, over the ${formatBytes(MP4_BUDGET_BYTES)} budget. ` +
      "Raise MP4_CRF by 1–2 before reducing the keyframe density.",
  );
}
if (mobileBytes > MOBILE_BUDGET_BYTES) {
  console.warn(
    `\n! Mobile MP4 is ${formatBytes(mobileBytes)}, over the ${formatBytes(MOBILE_BUDGET_BYTES)} budget. ` +
      "Raise MOBILE_CRF.",
  );
}
console.log("");
