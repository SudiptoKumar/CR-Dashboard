import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import sharp from 'sharp';

// Source artwork supplied by Karn:
// - assets/cr-desk-logo.png    app logo (mark only, pink background)
// - assets/cr-desk-loading.png loading/splash logo (mark + CR Desk wordmark, cream background)
const LOGO = 'assets/cr-desk-logo.png';
const LOADING = 'assets/cr-desk-loading.png';
const CREAM = { r: 252, g: 248, b: 239, alpha: 1 };

async function writePng(path: string, input: ReturnType<typeof sharp>): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, await input.png().toBuffer());
  console.log('wrote', path);
}

async function roundMask(size: number): Promise<Buffer> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#fff"/></svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

const densities: ReadonlyArray<readonly [string, number, number]> = [
  ['mdpi', 48, 108],
  ['hdpi', 72, 162],
  ['xhdpi', 96, 216],
  ['xxhdpi', 144, 324],
  ['xxxhdpi', 192, 432],
];

const PINK = { r: 254, g: 214, b: 223, alpha: 1 };

/** Logo zoomed out 30% (mark at 70% size) on its pink background, so circle icons show it fully. */
async function paddedLogo(size: number): Promise<Buffer> {
  const inner = Math.round(size * 0.7);
  const art = await sharp(LOGO).resize(inner, inner).png().toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: PINK } })
    .composite([{ input: art, left: Math.round((size - inner) / 2), top: Math.round((size - inner) / 2) }])
    .png()
    .toBuffer();
}

for (const [density, icon, foreground] of densities) {
  const dir = join('android/app/src/main/res', `mipmap-${density}`);
  await writePng(join(dir, 'ic_launcher.png'), sharp(await paddedLogo(icon)));
  await writePng(
    join(dir, 'ic_launcher_round.png'),
    sharp(await paddedLogo(icon)).composite([{ input: await roundMask(icon), blend: 'dest-in' }]),
  );
  await writePng(join(dir, 'ic_launcher_foreground.png'), sharp(await paddedLogo(foreground)));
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
  const size = Math.round(Math.min(w, h) * 0.92);
  const art = await sharp(LOADING).resize(size, size).png().toBuffer();
  await writePng(
    join('android/app/src/main/res', rel),
    sharp({ create: { width: w, height: h, channels: 4, background: CREAM } })
      .composite([{ input: art, left: Math.round((w - size) / 2), top: Math.round((h - size) / 2) }]),
  );
}

await writePng('docs/logo.png', sharp(LOGO).resize(512, 512));
// Android 12+ splash icon: the loading logo artwork itself.
await writePng('android/app/src/main/res/drawable-nodpi/splash_logo.png', sharp(LOADING).resize(768, 768));
await writePng('public/favicon.png', sharp(LOGO).resize(192, 192));
await writePng('public/icon-512.png', sharp(LOGO).resize(512, 512));
await writePng('public/apple-touch-icon.png', sharp(LOGO).resize(180, 180));
await writePng('public/loading-logo.png', sharp(LOADING).resize(768, 768));
