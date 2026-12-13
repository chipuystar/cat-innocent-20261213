// One Image: The Cat Is Innocent
// The artwork ships beside this file as entry.png; the program's job is to
// place it where the grader looks: /output/entry.png. For a local run,
// point MAKEFUN_OUTPUT_DIR at a scratch folder instead.
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const artwork = join(here, 'entry.png');

if (!existsSync(artwork)) {
  console.error(`missing artwork: ${artwork}`);
  process.exit(1);
}

const bytes = statSync(artwork).size;

// Gate checks from the kit: a whole PNG, at most 1 MiB and 1024x1024.
// Fail loudly here rather than handing the grader an invalid image.
const MAX_BYTES = 1_048_576;
const MAX_EDGE = 1024;
const head = readFileSync(artwork).subarray(0, 24);
const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng = pngSignature.every((byte, i) => head[i] === byte);
if (!isPng) {
  console.error('entry.png is not a PNG file');
  process.exit(1);
}
const width = head.readUInt32BE(16);
const height = head.readUInt32BE(20);
if (bytes > MAX_BYTES || width > MAX_EDGE || height > MAX_EDGE) {
  console.error(
    `entry.png breaks the gate: ${width}x${height}, ${bytes} bytes ` +
      `(limits ${MAX_EDGE}x${MAX_EDGE}, ${MAX_BYTES} bytes)`,
  );
  process.exit(1);
}
console.log(`gate ok: ${width}x${height} PNG, ${bytes} bytes`);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const destination = join(outDir, 'entry.png');
copyFileSync(artwork, destination);
console.log(`entry.png (${bytes} bytes) -> ${destination}`);
