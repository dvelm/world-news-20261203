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

// The limits the sealed gate applies; a local run shows them before the entry is submitted.
if (bytes > 1_048_576) console.error(`entry.png is ${bytes} bytes (max 1,048,576)`);
if (!isPng && !isJpeg) console.error('entry.png is neither a PNG nor a JPEG');
if (isPng && (width > 1024 || height > 1024)) console.error(`entry.png is ${width}x${height} (max 1024x1024)`);

console.log(`wrote entry.png: ${bytes} bytes, ${width}x${height} pixels`);
