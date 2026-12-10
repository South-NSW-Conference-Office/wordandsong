// Every file in public/ fits a byte budget for its kind, and every video is
// encoded and named for the web. Visitors download these files as they are:
// next/image recompresses images, nothing recompresses a video or a PDF.
import { createHash } from "node:crypto";
import { openSync, readSync, closeSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { ROOT, repoFiles } from "../lib/repo.mjs";

const KB = 1024;
const MB = 1024 * KB;

const BUDGETS = [
  { kind: "video", pattern: /\.(mp4|webm|mov)$/i, bytes: 12 * MB },
  { kind: "image", pattern: /\.(png|jpe?g|gif|webp|avif|svg|ico)$/i, bytes: 500 * KB },
  { kind: "PDF", pattern: /\.pdf$/i, bytes: 5 * MB },
];
const DEFAULT_BYTES = 1 * MB;

// The hero loop is 960x540. 1.2 Mbps of H.264 plus 128 kbps of audio holds up
// on its hardest foliage; 4.7 Mbps was the regression this guards against.
const MAX_VIDEO_BITS_PER_SECOND = 1.6e6;

// next.config.mjs serves /videos/* as immutable for a year, which is only safe
// when a new encode gets a new URL. The name carries the first 8 hex digits of
// the file's SHA-256.
const VIDEO_NAME = /^public\/videos\/[a-z0-9-]+-([0-9a-f]{8})\.mp4$/;

/** Top-level MP4 boxes in file order, with the movie duration from mvhd. */
function mp4Layout(file) {
  const fd = openSync(file, "r");
  const size = statSync(file).size;
  const boxes = [];
  let seconds = null;
  try {
    const header = Buffer.alloc(16);
    for (let at = 0; at + 8 <= size; ) {
      readSync(fd, header, 0, 16, at);
      let length = header.readUInt32BE(0);
      const type = header.toString("latin1", 4, 8);
      if (length === 1) length = Number(header.readBigUInt64BE(8));
      if (length === 0) length = size - at;
      if (length < 8) break;
      boxes.push(type);
      if (type === "moov") seconds = mvhdSeconds(fd, at, length);
      at += length;
    }
  } finally {
    closeSync(fd);
  }
  return { boxes, seconds };
}

function mvhdSeconds(fd, moovAt, moovLength) {
  const moov = Buffer.alloc(Math.min(moovLength, 4 * MB));
  readSync(fd, moov, 0, moov.length, moovAt);
  const mvhd = moov.indexOf("mvhd", 8, "latin1");
  if (mvhd < 0) return null;
  const version = moov[mvhd + 4];
  const body = mvhd + 8;
  return version === 1
    ? Number(moov.readBigUInt64BE(body + 20)) / moov.readUInt32BE(body + 16)
    : moov.readUInt32BE(body + 12) / moov.readUInt32BE(body + 8);
}

function checkVideo(file, bytes) {
  const failures = [];
  const path = join(ROOT, file);
  const name = file.match(VIDEO_NAME);
  if (!name) {
    failures.push(`${file}: videos live at public/videos/<name>-<sha256 prefix>.mp4, so the year-long cache is safe`);
  } else {
    const hash = createHash("sha256").update(readFileSync(path)).digest("hex").slice(0, 8);
    if (hash !== name[1]) failures.push(`${file}: content hash is ${hash}; rename the file so a new encode gets a new URL`);
  }
  if (!file.endsWith(".mp4")) return failures;

  const { boxes, seconds } = mp4Layout(path);
  if (boxes.indexOf("moov") < 0 || boxes.indexOf("moov") > boxes.indexOf("mdat")) {
    failures.push(`${file}: moov atom is not before mdat; re-encode with -movflags +faststart so it starts before it has fully arrived`);
  }
  if (seconds) {
    const rate = (bytes * 8) / seconds;
    if (rate > MAX_VIDEO_BITS_PER_SECOND) {
      failures.push(
        `${file}: ${(rate / 1e6).toFixed(2)} Mbps over ${seconds.toFixed(0)}s; the budget is ${MAX_VIDEO_BITS_PER_SECOND / 1e6} Mbps`
      );
    }
  }
  return failures;
}

export default {
  name: "asset-budget",
  audit: ["P1"],
  async run() {
    const failures = [];
    for (const file of repoFiles().filter((f) => f.startsWith("public/"))) {
      const bytes = statSync(join(ROOT, file)).size;
      const budget = BUDGETS.find(({ pattern }) => pattern.test(file));
      const limit = budget?.bytes ?? DEFAULT_BYTES;
      if (bytes > limit) {
        failures.push(`${file}: ${(bytes / MB).toFixed(1)} MB, over the ${(limit / MB).toFixed(1)} MB ${budget?.kind ?? "file"} budget`);
      }
      if (budget?.kind === "video") failures.push(...checkVideo(file, bytes));
    }
    return failures;
  },
};
