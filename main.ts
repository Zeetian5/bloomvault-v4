// BLOOMVAULT v4 hand-in: validate the screenshot gate, then copy game/ and
// screenshots/ to the output directory and write dossier.json beside them.
// Gate for this bounty: 3-4 PNG/JPEG shots, each at most 256 KiB, long side
// at most 1280 px, short side at least 480 px. A shot outside the gate fails
// here, loudly, instead of failing silently at the scorer.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const SHOT_MIN = 3;
const SHOT_MAX = 4;
const SHOT_MAX_BYTES = 256 * 1024;
const SHOT_LONG_MAX = 1280;
const SHOT_SHORT_MIN = 480;

// Pixel size of a PNG (IHDR) or JPEG (first SOF segment), header only.
function imageSize(bytes: Uint8Array): { width: number; height: number } | null {
  const u32be = (at: number) => ((bytes[at] << 24) | (bytes[at + 1] << 16) | (bytes[at + 2] << 8) | bytes[at + 3]) >>> 0;
  const u16be = (at: number) => (bytes[at] << 8) | bytes[at + 1];
  const isPng = bytes.length >= 24 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  if (isPng) return { width: u32be(16), height: u32be(20) };
  const isJpeg = bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8;
  if (!isJpeg) return null;
  let at = 2;
  while (at + 9 < bytes.length) {
    if (bytes[at] !== 0xff) return null;
    const marker = bytes[at + 1];
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { width: u16be(at + 7), height: u16be(at + 5) };
    }
    at += 2 + u16be(at + 2);
  }
  return null;
}

function checkScreenshots(dir: string): string[] {
  const names = readdirSync(dir).filter((name) => !name.startsWith('.')).sort();
  if (names.length < SHOT_MIN || names.length > SHOT_MAX) {
    throw new Error(`screenshots/: ${names.length} files, the gate wants ${SHOT_MIN}-${SHOT_MAX}`);
  }
  for (const name of names) {
    const ext = extname(name).toLowerCase();
    if (ext !== '.png' && ext !== '.jpg' && ext !== '.jpeg') {
      throw new Error(`screenshots/${name}: only PNG or JPEG shots pass the gate`);
    }
    const path = join(dir, name);
    const size = statSync(path).size;
    if (size > SHOT_MAX_BYTES) throw new Error(`screenshots/${name}: ${size} bytes, over the ${SHOT_MAX_BYTES}-byte cap`);
    const dims = imageSize(readFileSync(path));
    if (!dims) throw new Error(`screenshots/${name}: not a readable PNG or JPEG header`);
    const longSide = Math.max(dims.width, dims.height);
    const shortSide = Math.min(dims.width, dims.height);
    if (longSide > SHOT_LONG_MAX || shortSide < SHOT_SHORT_MIN) {
      throw new Error(`screenshots/${name}: ${dims.width}x${dims.height}, gate wants long side <=${SHOT_LONG_MAX} and short side >=${SHOT_SHORT_MIN}`);
    }
    console.log(`shot ok: ${name} ${dims.width}x${dims.height} ${size} bytes`);
  }
  return names;
}

const shots = checkScreenshots(join(root, 'screenshots'));
if (!existsSync(join(root, 'game', 'index.html'))) throw new Error('game/index.html is missing');

mkdirSync(outDir, { recursive: true });
for (const part of ['game', 'screenshots']) {
  rmSync(join(outDir, part), { recursive: true, force: true });
  cpSync(join(root, part), join(outDir, part), { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: SHOT_MAX, max_bytes: SHOT_MAX_BYTES },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`bloomvault v4 hand-in: ${shots.length} shots, dossier ${dossier.length} bytes -> ${outDir}`);
