#!/usr/bin/env node
/**
 * encode-hero.mjs — build the scroll-scrubbed hero assets from a single master video.
 *
 * Inputs  : hero-source/master.mp4
 *           hero-source/poster-source.jpg (optional)
 * Outputs : public/hero/hero-build.mp4
 *           public/hero/hero-build.webm
 *           public/hero/hero-poster.jpg
 *           public/hero/frames/desktop/f0001.webp …
 *           public/hero/frames/mobile/f0001.webp …
 *
 * Usage (from the `web` directory):
 *   node scripts/encode-hero.mjs
 *
 * Requires Node 18+ and ffmpeg/ffprobe on PATH. No npm dependencies.
 */

import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  statSync,
  unlinkSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const TARGET_FPS = 15; // frames exported per second of master video
const EXPECTED_FRAMES = 150; // 10 s at 15 fps — what the frontend assumes
const DESKTOP_WIDTH = 1920;
const DESKTOP_QUALITY = 84;
const MOBILE_WIDTH = 1080;
const MOBILE_QUALITY = 78;
const POSTER_AT = 0.0; // poster matches the opening frame shown before scrolling
const DESKTOP_BUDGET_BYTES = 45 * 1024 * 1024; // ~45 MB
const MOBILE_BUDGET_BYTES = 20 * 1024 * 1024; // ~20 MB

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(SCRIPT_DIR, "..");
const HERO_DIR = path.join(ROOT_DIR, "public", "hero");
const SOURCE_DIR = path.join(ROOT_DIR, "hero-source");
const MASTER_PATH = path.join(SOURCE_DIR, "master.mp4");
const POSTER_SOURCE_PATH = path.join(SOURCE_DIR, "poster-source.jpg");

const MP4_OUT = path.join(HERO_DIR, "hero-build.mp4");
const WEBM_OUT = path.join(HERO_DIR, "hero-build.webm");
const POSTER_OUT = path.join(HERO_DIR, "hero-poster.jpg");
const FRAMES_DIR = path.join(HERO_DIR, "frames");
const DESKTOP_FRAMES_DIR = path.join(FRAMES_DIR, "desktop");
const MOBILE_FRAMES_DIR = path.join(FRAMES_DIR, "mobile");

const FRAME_FILE_RE = /^f\d{4}\.webp$/;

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

const sumFileSizes = (dir, files) =>
  files.reduce((total, file) => total + statSync(path.join(dir, file)).size, 0);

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
  console.error("    # or, with Chocolatey:");
  console.error("    choco install ffmpeg");
  console.error("");
  console.error("  Verify the install with:");
  console.error("    ffmpeg -version");
  console.error("    ffprobe -version");
  console.error("");
  console.error("  The script cannot run until ffmpeg and ffprobe are available.");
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
  console.error("  Put the assembled 10 s, 1920x1080 master at:");
  console.error("    hero-source/master.mp4  (relative to the web directory)");
  console.error("");
  console.error("  Optionally add a poster still at:");
  console.error("    hero-source/poster-source.jpg");
  console.error("");
  console.error("  Then re-run from the `web` directory:");
  console.error("    node scripts/encode-hero.mjs");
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
    "format=duration",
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
  const duration = Number(
    data.format?.duration ?? stream.duration ?? NaN,
  );

  return {
    width: Number(stream.width) || 0,
    height: Number(stream.height) || 0,
    fps,
    duration,
  };
}

// ---------------------------------------------------------------------------
// Output preparation
// ---------------------------------------------------------------------------

for (const dir of [HERO_DIR, FRAMES_DIR, DESKTOP_FRAMES_DIR, MOBILE_FRAMES_DIR]) {
  mkdirSync(dir, { recursive: true });
}

// Remove previously generated frames so reruns never leave stale frames behind.
function clearGeneratedFrames(dir) {
  for (const entry of readdirSync(dir)) {
    if (FRAME_FILE_RE.test(entry)) {
      unlinkSync(path.join(dir, entry));
    }
  }
}

clearGeneratedFrames(DESKTOP_FRAMES_DIR);
clearGeneratedFrames(MOBILE_FRAMES_DIR);

// ---------------------------------------------------------------------------
// Probe + encode
// ---------------------------------------------------------------------------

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
  // 1. H.264 MP4 (no audio)
  runFfmpeg(
    [
      "-y",
      "-i",
      MASTER_PATH,
      "-vf",
      "scale=1920:1080:flags=lanczos",
      "-c:v",
      "libx264",
      "-preset",
      "slow",
      "-crf",
      "20",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      "-an",
      MP4_OUT,
    ],
    "H.264 MP4 (1920x1080, CRF 20)",
  );

  // 2. VP9 WebM (no audio)
  runFfmpeg(
    [
      "-y",
      "-i",
      MASTER_PATH,
      "-vf",
      "scale=1920:1080:flags=lanczos",
      "-c:v",
      "libvpx-vp9",
      "-crf",
      "28",
      "-b:v",
      "0",
      "-row-mt",
      "1",
      "-an",
      WEBM_OUT,
    ],
    "VP9 WebM (1920x1080, CRF 28)",
  );

  // 3. Poster — use poster-source.jpg when provided, otherwise grab opening frame.
  if (existsSync(POSTER_SOURCE_PATH)) {
    runFfmpeg(
      [
        "-y",
        "-i",
        POSTER_SOURCE_PATH,
        "-vf",
        "scale=1920:1080:flags=lanczos",
        "-frames:v",
        "1",
        "-q:v",
        "1",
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
        "scale=1920:1080:flags=lanczos",
        "-q:v",
        "1",
        POSTER_OUT,
      ],
      `Poster JPEG (frame at ${posterTime.toFixed(2)} s)`,
    );
  }

  // 4. Desktop frame sequence
  runFfmpeg(
    [
      "-y",
      "-i",
      MASTER_PATH,
      "-vf",
      `fps=${TARGET_FPS},scale=${DESKTOP_WIDTH}:-2:flags=lanczos`,
      "-c:v",
      "libwebp",
      "-quality",
      String(DESKTOP_QUALITY),
      "-compression_level",
      "6",
      "-start_number",
      "1",
      path.join(DESKTOP_FRAMES_DIR, "f%04d.webp"),
    ],
    `Desktop WebP frames (${DESKTOP_WIDTH}px, ${DESKTOP_QUALITY} quality)`,
  );

  // 5. Mobile frame sequence
  runFfmpeg(
    [
      "-y",
      "-i",
      MASTER_PATH,
      "-vf",
      `fps=${TARGET_FPS},scale=${MOBILE_WIDTH}:-2:flags=lanczos`,
      "-c:v",
      "libwebp",
      "-quality",
      String(MOBILE_QUALITY),
      "-compression_level",
      "6",
      "-start_number",
      "1",
      path.join(MOBILE_FRAMES_DIR, "f%04d.webp"),
    ],
    `Mobile WebP frames (${MOBILE_WIDTH}px, ${MOBILE_QUALITY} quality)`,
  );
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

// ---------------------------------------------------------------------------
// Verify + summarize
// ---------------------------------------------------------------------------

const desktopFiles = readdirSync(DESKTOP_FRAMES_DIR)
  .filter((file) => FRAME_FILE_RE.test(file))
  .sort();
const mobileFiles = readdirSync(MOBILE_FRAMES_DIR)
  .filter((file) => FRAME_FILE_RE.test(file))
  .sort();

if (desktopFiles.length !== mobileFiles.length) {
  console.error("");
  console.error("✖ Frame count mismatch between desktop and mobile sequences.");
  console.error(`  desktop: ${desktopFiles.length} frames`);
  console.error(`  mobile : ${mobileFiles.length} frames`);
  console.error("  Delete public/hero/frames and re-run the script.");
  console.error("");
  process.exit(1);
}

const frameCount = desktopFiles.length;
const desktopBytes = sumFileSizes(DESKTOP_FRAMES_DIR, desktopFiles);
const mobileBytes = sumFileSizes(MOBILE_FRAMES_DIR, mobileFiles);

if (frameCount !== EXPECTED_FRAMES) {
  console.warn("");
  console.warn(
    `! Warning: exported ${frameCount} frames at ${TARGET_FPS} fps, but the ` +
      `frontend expects ${EXPECTED_FRAMES} (10 s at ${TARGET_FPS} fps).`,
  );
  console.warn(
    "  The master duration is not exactly 10 s. The sequence is still valid " +
      "and both sets match; adjust the frontend frame count if needed.",
  );
}

console.log("");
console.log("──────────────────────────────────────────────");
console.log("Hero build complete");
console.log("──────────────────────────────────────────────");
console.log(
  `  Duration       : ${
    Number.isFinite(master.duration) ? `${master.duration.toFixed(3)} s` : "unknown"
  }`,
);
console.log(
  `  Source         : ${master.width}x${master.height}` +
    (Number.isFinite(master.fps) ? ` @ ${master.fps.toFixed(2)} fps` : ""),
);
console.log(`  Frames         : ${frameCount} per breakpoint @ ${TARGET_FPS} fps`);
console.log(`  Desktop frames : ${desktopFiles.length} (${formatBytes(desktopBytes)})`);
console.log(`  Mobile frames  : ${mobileFiles.length} (${formatBytes(mobileBytes)})`);

if (desktopBytes > DESKTOP_BUDGET_BYTES) {
  console.warn(
    `! Desktop frames exceed the ~${formatBytes(DESKTOP_BUDGET_BYTES)} budget (${formatBytes(desktopBytes)}). ` +
      "Lower -quality or reduce DESKTOP_WIDTH.",
  );
}
if (mobileBytes > MOBILE_BUDGET_BYTES) {
  console.warn(
    `! Mobile frames exceed the ~${formatBytes(MOBILE_BUDGET_BYTES)} budget (${formatBytes(mobileBytes)}). ` +
      "Lower -quality or reduce MOBILE_WIDTH.",
  );
}

const outputs = [
  ["MP4           ", MP4_OUT],
  ["WebM          ", WEBM_OUT],
  ["Poster        ", POSTER_OUT],
  ["Desktop frames", DESKTOP_FRAMES_DIR],
  ["Mobile frames ", MOBILE_FRAMES_DIR],
];

console.log("");
console.log("Outputs:");
for (const [label, target] of outputs) {
  const size = statSync(target).isDirectory()
    ? `${formatBytes(sumFileSizes(target, readdirSync(target).filter((f) => FRAME_FILE_RE.test(f))))}`
    : formatBytes(statSync(target).size);
  console.log(`  ✓ ${label}  ${toDisplayPath(target)}  (${size})`);
}
console.log("");
