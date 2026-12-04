// The World, 3 December 2026 — a one-page newspaper front page in a single 1024x1024 PNG.
// The program ships the picture beside it and copies it to the grader's output folder.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The gate takes a whole PNG or JPEG of at most 1 MiB and 1024 by 1024 pixels, and the judge
// sees exactly the bytes copied.

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const picture = new URL('./entry.png', import.meta.url);

mkdirSync(outputDir, { recursive: true });
copyFileSync(picture, join(outputDir, 'entry.png'));

const bytes = statSync(picture).size;
const head = readFileSync(picture).subarray(0, 24);
const isPng = head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
const width = isPng ? head.readUInt32BE(16) : 0;
const height = isPng ? head.readUInt32BE(20) : 0;

// The limits the sealed gate applies, checked here as the gate checks them: the page is drawn at
// exactly 1024 by 1024, so anything else means the picture was re-rendered by mistake.
const problems: string[] = [];
if (bytes > 1_048_576) problems.push(`entry.png is ${bytes} bytes (max 1,048,576)`);
if (!isPng && !isJpeg) problems.push('entry.png is neither a PNG nor a JPEG');
if (isPng && (width !== 1024 || height !== 1024)) problems.push(`entry.png is ${width}x${height} (drawn at 1024x1024)`);

// The judge sees the copy, not the source: a short or stale copy would be graded in its place.
const shipped = join(outputDir, 'entry.png');
if (statSync(shipped).size !== bytes) problems.push(`${shipped} does not match entry.png (${statSync(shipped).size} of ${bytes} bytes)`);

for (const problem of problems) console.error(problem);
process.exitCode = problems.length === 0 ? 0 : 1;

console.log(`wrote ${shipped}: ${bytes} bytes, ${width}x${height} pixels`);
