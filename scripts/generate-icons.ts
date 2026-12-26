import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import sharp from 'sharp';

const GREEN = '#2F6B45';
const BG = '#F3F8F4';
const CAP_PATH = 'M12 3L1 9l11 6 9-4.91V17h2V9M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z';

function capSvg(size: number, capFraction: number, fill: string, background: string | null, round = false): string {
  const cap = size * capFraction;
  const offset = (size - cap) / 2;
  const scale = cap / 24;
  const bg = background
    ? round
      ? `<circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="${background}"/>`
      : `<rect width="${size}" height="${size}" fill="${background}"/>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${bg}<g transform="translate(${offset} ${offset}) scale(${scale})" fill="${fill}"><path d="${CAP_PATH}"/></g></svg>`;
}

function splashSvg(width: number, height: number): string {
  const cap = Math.min(width, height) * 0.34;
  const x = (width - cap) / 2;
  const y = (height - cap) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="${BG}"/><g transform="translate(${x} ${y}) scale(${cap / 24})" fill="${GREEN}"><path d="${CAP_PATH}"/></g></svg>`;
}

async function writePng(path: string, svg: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, await sharp(Buffer.from(svg)).png().toBuffer());
  console.log('wrote', path);
}

const densities: ReadonlyArray<readonly [string, number, number]> = [
  ['mdpi', 48, 108],
  ['hdpi', 72, 162],
  ['xhdpi', 96, 216],
  ['xxhdpi', 144, 324],
  ['xxxhdpi', 192, 432],
];

for (const [density, icon, foreground] of densities) {
  const dir = join('android/app/src/main/res', `mipmap-${density}`);
  await writePng(join(dir, 'ic_launcher.png'), capSvg(icon, 0.62, '#FFFFFF', GREEN));
  await writePng(join(dir, 'ic_launcher_round.png'), capSvg(icon, 0.58, '#FFFFFF', GREEN, true));
  // Adaptive foreground: transparent, cap inside the safe zone.
  await writePng(join(dir, 'ic_launcher_foreground.png'), capSvg(foreground, 0.52, '#FFFFFF', null));
}

const splashes: ReadonlyArray<readonly [string, number, number]> = [
  ['drawable/splash.png', 480, 320],
  ['drawable-port-mdpi/splash.png', 320, 480],
  ['drawable-port-hdpi/splash.png', 480, 800],
  ['drawable-port-xhdpi/splash.png', 720, 1280],
  ['drawable-port-xxhdpi/splash.png', 960, 1600],
  ['drawable-port-xxxhdpi/splash.png', 1280, 1920],
  ['drawable-land-mdpi/splash.png', 480, 320],
  ['drawable-land-hdpi/splash.png', 800, 480],
  ['drawable-land-xhdpi/splash.png', 1280, 720],
  ['drawable-land-xxhdpi/splash.png', 1600, 960],
  ['drawable-land-xxxhdpi/splash.png', 1920, 1280],
];
for (const [rel, w, h] of splashes) {
  await writePng(join('android/app/src/main/res', rel), splashSvg(w, h));
}

// README logo: rounded green tile, white cap.
const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="${GREEN}"/><g transform="translate(96 96) scale(13.3333)" fill="#FFFFFF"><path d="${CAP_PATH}"/></g></svg>`;
await writePng('docs/logo.png', logoSvg);
