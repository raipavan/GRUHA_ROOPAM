#!/usr/bin/env node
/**
 * build-hero-master.mjs — assemble the 10 s hero master from construction stills.
 *
 * Inputs  : hero-source/construction/*.png   (11 stills, 2752x1536)
 * Outputs : hero-source/master.mp4            (10.000 s, 1920x1080, 30 fps, 300 frames)
 *           hero-source/.build/prepared/*.jpg (sharp 3840x2160 crops)
 *           hero-source/.build/clips/*.mp4    (per-shot motion clips)
 *
 * Each still gets a slow, deterministic camera move (push-in, pull-out or
 * drift) and the clips are hard-cut together. Cuts land exactly on the six
 * scroll-stage boundaries so the hero captions change on the cut:
 *
 *   0.0 s  00 Site
 *   1.6 s  01 Foundation
 *   3.3 s  02 Structure
 *   5.0 s  03 Shell
 *   6.7 s  04 Finishing
 *   8.4 s  05 Home
 *  10.0 s  end
 *
 * Usage (from the `web` directory):
 *   node scripts/build-hero-master.mjs            # prepare + clips + master
 *   node scripts/build-hero-master.mjs --prep-only
 *
 * Requires Node 18+ and ffmpeg/ffprobe on PATH. No npm dependencies.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const FPS = 30;
const TOTAL_FRAMES = 300; // 10.000 s
const OUT_WIDTH = 1920;
const OUT_HEIGHT = 1080;

// Stills are 2752x1536. Trimming 6% off the right and bottom removes the small
// four-point watermark that sits in the bottom-right corner of several shots.
const SOURCE_CROP_W = 2586;
const SOURCE_CROP_H = 1444;

// Zoompan works on an oversized canvas so sub-pixel rounding does not show up
// as judder at 30 fps. 3840x2160 is exactly 2x the output.
const PREPARED_WIDTH = 3840;
const PREPARED_HEIGHT = 2160;

const MASTER_CRF = 12;

/**
 * Shot list. `frames` must sum to TOTAL_FRAMES.
 *
 * Motion is expressed as a start/end zoom plus an optional drift in prepared
 * pixels (3840x2160 space). Keep every end zoom at or above 1.02 so the frame
 * never exposes an edge, and keep drift inside the crop margin.
 */
const SHOTS = [
  {
    // 00 Site + 01 Foundation — one uninterrupted push-in across both stages.
    file: "first_image.png",
    frames: 99, // 3.300 s, boundary at 1.6 s falls inside the move
    label: "Site → foundation",
    motion: { z0: 1.02, z1: 1.13, dx: 0, dy: -12 },
  },
  {
    file: "second_image.png",
    frames: 51, // 1.700 s — 02 Structure
    label: "Structure",
    motion: { z0: 1.04, z1: 1.09, dx: 45, dy: 0 },
  },
  {
    file: "third_image.png",
    frames: 17, // 0.567 s — 03 Shell, timber trusses
    label: "Shell — trusses",
    motion: { z0: 1.06, z1: 1.13, dx: 0, dy: -6 },
  },
  {
    file: "four_image.png",
    frames: 17, // 0.567 s — 03 Shell, terracotta tiles
    label: "Shell — tiles",
    motion: { z0: 1.10, z1: 1.04, dx: -20, dy: 0 },
  },
  {
    file: "five_image.png",
    frames: 17, // 0.567 s — 03 Shell, plastered exterior + gate
    label: "Shell — exterior",
    motion: { z0: 1.13, z1: 1.02, dx: 0, dy: 12 },
  },
  {
    file: "six_image.png",
    frames: 17, // 0.567 s — 04 Finishing, granite steps
    label: "Finishing — steps",
    motion: { z0: 1.02, z1: 1.09, dx: 0, dy: 14 },
  },
  {
    file: "seven_image.png",
    frames: 17, // 0.567 s — 04 Finishing, paint + teak ceiling
    label: "Finishing — paint",
    motion: { z0: 1.10, z1: 1.02, dx: 0, dy: 0 },
  },
  {
    file: "eight_iamge.png",
    frames: 17, // 0.567 s — 04 Finishing, finished courtyard
    label: "Finishing — courtyard",
    motion: { z0: 1.02, z1: 1.08, dx: 0, dy: 0 },
  },
  {
    file: "nine_image.png",
    frames: 16, // 0.533 s — 05 Home, verandah
    label: "Home — verandah",
    motion: { z0: 1.02, z1: 1.07, dx: -22, dy: 0 },
  },
  {
    file: "ten_image.png",
    frames: 16, // 0.533 s — 05 Home, living room
    label: "Home — living room",
    motion: { z0: 1.02, z1: 1.08, dx: 0, dy: 0 },
  },
  {
    file: "final_image.png",
    frames: 16, // 0.533 s — 05 Home, final exterior reveal
    label: "Home — exterior reveal",
    motion: { z0: 1.12, z1: 1.02, dx: 0, dy: 0 },
  },
];

// ---------------------------------------------------------------------------
// Paths
// ---------------------------------------------------------------------------

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(SCRIPT_DIR, "..");
const SOURCE_DIR = path.join(ROOT_DIR, "hero-source");
const STILLS_DIR = path.join(SOURCE_DIR, "construction");
const BUILD_DIR = path.join(SOURCE_DIR, ".build");
const PREPARED_DIR = path.join(BUILD_DIR, "prepared");
const CLIPS_DIR = path.join(BUILD_DIR, "clips");
const MASTER_PATH = path.join(SOURCE_DIR, "master.mp4");

const PREP_ONLY = process.argv.includes("--prep-only");

// ---------------------------------------------------------------------------
// Helpers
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

function commandVersion(command) {
  const result = spawnSync(command, ["-version"], {
    encoding: "utf8",
    windowsHide: true,
  });
  if (result.error || result.status !== 0) return null;
  const firstLine = (result.stdout || "").split(/\r?\n/)[0].trim();
  return firstLine || `${command} (version unknown)`;
}

function runFfmpeg(args, label) {
  console.log(`\n▶ ${label}`);
  console.log(`  ${describeCommand("ffmpeg", args)}`);

  const result = spawnSync("ffmpeg", args, {
    encoding: "utf8",
    windowsHide: true,
    maxBuffer: 64 * 1024 * 1024,
  });

  if (result.status !== 0) {
    console.error("");
    console.error(`✖ ffmpeg failed while building: ${label}`);
    if (result.stderr) console.error(result.stderr.trim());
    process.exit(1);
  }
}

function probeMaster(file) {
  const result = spawnSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-select_streams",
      "v:0",
      "-show_entries",
      "stream=width,height,r_frame_rate,nb_frames",
      "-show_entries",
      "format=duration,size",
      "-of",
      "default=noprint_wrappers=1",
      file,
    ],
    { encoding: "utf8", windowsHide: true },
  );
  if (result.status !== 0) return null;

  const get = (key) => {
    const match = (result.stdout || "").match(new RegExp(`^${key}=(.*)$`, "m"));
    return match ? match[1].trim() : null;
  };

  return {
    width: Number(get("width")),
    height: Number(get("height")),
    fps: (() => {
      const rate = get("r_frame_rate");
      if (!rate) return NaN;
      const [num, den] = rate.split("/").map(Number);
      return den ? num / den : num;
    })(),
    frames: Number(get("nb_frames")),
    duration: Number(get("duration")),
    size: Number(get("size")),
  };
}

const indent = (text, prefix = "    ") =>
  text
    .split(/\r?\n/)
    .map((line) => prefix + line)
    .join("\n");

// ---------------------------------------------------------------------------
// Environment checks
// ---------------------------------------------------------------------------

const ffmpegVersion = commandVersion("ffmpeg");
const ffprobeVersion = commandVersion("ffprobe");

if (!ffmpegVersion || !ffprobeVersion) {
  console.error("");
  console.error("✖ Cannot build the hero master: ffmpeg/ffprobe not found on PATH.");
  console.error("");
  console.error("  Install FFmpeg on Windows, then reopen your terminal:");
  console.error("    winget install Gyan.FFmpeg");
  console.error("");
  process.exit(1);
}

if (!existsSync(STILLS_DIR)) {
  console.error("");
  console.error("✖ Construction stills not found.");
  console.error(`  Expected: ${toDisplayPath(STILLS_DIR)}`);
  console.error("");
  process.exit(1);
}

const missingStills = SHOTS.filter(
  (shot) => !existsSync(path.join(STILLS_DIR, shot.file)),
).map((shot) => shot.file);

if (missingStills.length > 0) {
  console.error("");
  console.error("✖ Missing still(s) in hero-source/construction:");
  console.error(indent(missingStills.join("\n")));
  console.error("");
  process.exit(1);
}

// Verify the shot list before spending any encoding time.
const totalFrames = SHOTS.reduce((sum, shot) => sum + shot.frames, 0);
if (totalFrames !== TOTAL_FRAMES) {
  console.error("");
  console.error(
    `✖ Shot list is ${totalFrames} frames, expected ${TOTAL_FRAMES}.`,
  );
  console.error("  Adjust the `frames` values in SHOTS so they sum to 300.");
  console.error("");
  process.exit(1);
}

const boundaries = [];
let cursor = 0;
for (const shot of SHOTS) {
  cursor += shot.frames;
  boundaries.push({ label: shot.label, frame: cursor, seconds: cursor / FPS });
}

// ---------------------------------------------------------------------------
// 1. Prepare stills
// ---------------------------------------------------------------------------

function prepareStills() {
  for (const shot of SHOTS) {
    const input = path.join(STILLS_DIR, shot.file);
    const output = path.join(PREPARED_DIR, `${path.parse(shot.file).name}.png`);

    runFfmpeg(
      [
        "-y",
        "-loglevel",
        "error",
        "-i",
        input,
        "-vf",
        [
          `crop=${SOURCE_CROP_W}:${SOURCE_CROP_H}:0:0`,
          `scale=${PREPARED_WIDTH}:${PREPARED_HEIGHT}:force_original_aspect_ratio=increase:flags=lanczos`,
          `crop=${PREPARED_WIDTH}:${PREPARED_HEIGHT}`,
        ].join(","),
        "-frames:v",
        "1",
        output,
      ],
      `Prepare ${shot.file}`,
    );
  }
}

// ---------------------------------------------------------------------------
// 2. Animate each still
// ---------------------------------------------------------------------------

function clipFilter(shot) {
  const { z0, z1, dx, dy } = shot.motion;
  const span = Math.max(1, shot.frames - 1);
  const z = `${z0}+(${z1}-${z0})*on/${span}`;
  const x = `iw/2-(iw/zoom/2)+${dx}*on/${span}`;
  const y = `ih/2-(ih/zoom/2)+${dy}*on/${span}`;

  return [
    `zoompan=z='${z}':x='${x}':y='${y}':d=${shot.frames}:s=${OUT_WIDTH}x${OUT_HEIGHT}:fps=${FPS}`,
    // A slightly stronger contrast curve and a fine unsharp pass keep the
    // photography crisp through the 30 fps master and the video re-encode.
    "eq=contrast=1.06:saturation=1.04:brightness=0.012",
    "unsharp=7:7:0.55:5:5:0.0",
    "format=yuv420p",
  ].join(",");
}

function buildClips() {
  for (const [index, shot] of SHOTS.entries()) {
    const prepared = path.join(
      PREPARED_DIR,
      `${path.parse(shot.file).name}.png`,
    );
    const output = path.join(CLIPS_DIR, `clip${String(index).padStart(2, "0")}.mp4`);

    runFfmpeg(
      [
        "-y",
        "-loglevel",
        "error",
        "-i",
        prepared,
        "-vf",
        clipFilter(shot),
        "-frames:v",
        String(shot.frames),
        "-r",
        String(FPS),
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "12",
        "-pix_fmt",
        "yuv420p",
        "-an",
        output,
      ],
      `Animate ${shot.label} (${shot.frames} frames)`,
    );
  }
}

// ---------------------------------------------------------------------------
// 3. Concatenate (hard cuts) and write the master
// ---------------------------------------------------------------------------

function concatMaster() {
  const args = ["-y", "-loglevel", "error"];

  for (const [index] of SHOTS.entries()) {
    const clip = path.join(CLIPS_DIR, `clip${String(index).padStart(2, "0")}.mp4`);
    args.push("-i", clip);
  }

  const filter = `${SHOTS.map((_, index) => `[${index}:v]`).join("")}concat=n=${SHOTS.length}:v=1:a=0[v]`;
  args.push(
    "-filter_complex",
    filter,
    "-map",
    "[v]",
    "-c:v",
    "libx264",
    "-preset",
    "medium",
    "-crf",
    String(MASTER_CRF),
    "-pix_fmt",
    "yuv420p",
    "-r",
    String(FPS),
    "-movflags",
    "+faststart",
    "-an",
    MASTER_PATH,
  );

  runFfmpeg(args, "Concatenate shots into master");
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

console.log("");
console.log("Hero master builder");
console.log(`  ffmpeg   : ${ffmpegVersion}`);
console.log(`  ffprobe  : ${ffprobeVersion}`);
console.log(`  stills   : ${toDisplayPath(STILLS_DIR)}`);
console.log(`  shots    : ${SHOTS.length}`);
console.log(`  frames   : ${totalFrames} @ ${FPS} fps (${(totalFrames / FPS).toFixed(3)} s)`);
console.log(`  canvas   : ${OUT_WIDTH}x${OUT_HEIGHT} out, ${PREPARED_WIDTH}x${PREPARED_HEIGHT} prepared`);

if (existsSync(BUILD_DIR)) rmSync(BUILD_DIR, { recursive: true, force: true });
mkdirSync(PREPARED_DIR, { recursive: true });
mkdirSync(CLIPS_DIR, { recursive: true });

prepareStills();

if (PREP_ONLY) {
  console.log("");
  console.log("── Prepared stills only ──");
  console.log(`  output : ${toDisplayPath(PREPARED_DIR)}`);
  console.log("");
  process.exit(0);
}

buildClips();
concatMaster();

const master = probeMaster(MASTER_PATH);

console.log("");
console.log("──────────────────────────────────────────────");
console.log("Hero master complete");
console.log("──────────────────────────────────────────────");

if (!master) {
  console.error("  ✖ ffprobe could not read the master.");
  process.exit(1);
}

const problems = [];
if (Math.abs(master.duration - 10) > 0.01) {
  problems.push(`duration is ${master.duration} s, expected 10.000 s`);
}
if (master.frames !== TOTAL_FRAMES) {
  problems.push(`${master.frames} frames, expected ${TOTAL_FRAMES}`);
}
if (master.width !== OUT_WIDTH || master.height !== OUT_HEIGHT) {
  problems.push(`${master.width}x${master.height}, expected ${OUT_WIDTH}x${OUT_HEIGHT}`);
}

console.log(`  Master      : ${toDisplayPath(MASTER_PATH)}`);
console.log(`  Resolution  : ${master.width}x${master.height}`);
console.log(`  Frame rate  : ${master.fps.toFixed(2)} fps`);
console.log(`  Frames      : ${master.frames}`);
console.log(`  Duration    : ${master.duration.toFixed(3)} s`);
console.log(`  Size        : ${formatBytes(statSync(MASTER_PATH).size)}`);
console.log("");
console.log("  Cut map:");
for (const boundary of boundaries) {
  console.log(
    `    ${boundary.seconds.toFixed(3)} s  frame ${String(boundary.frame).padStart(3, "0")}  ${boundary.label}`,
  );
}

if (problems.length > 0) {
  console.error("");
  console.error("  ✖ Master does not match the contract:");
  console.error(indent(problems.join("\n")));
  console.error("");
  process.exit(1);
}

console.log("");
console.log("  Next:");
console.log("    node scripts/encode-hero.mjs");
console.log("");
