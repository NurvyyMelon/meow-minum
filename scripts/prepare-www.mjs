import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const wwwDir = path.join(rootDir, 'www');

const FILES = [
  'index.html',
  'styles.css',
  'app.js',
  'cat-canvas.js',
  'cat-data.js',
  'vessel-icons.js',
  'gamification.js',
  'features-v4.js',
  'features-v5.js',
  'minigame.js',
  'share-card.js',
  'native-bridge.js',
  'sound.js',
  'sw.js',
  'manifest.webmanifest',
  'privacy.html',
];

async function main() {
  await fs.rm(wwwDir, { recursive: true, force: true });
  await fs.mkdir(path.join(wwwDir, 'icons'), { recursive: true });

  for (const f of FILES) {
    await fs.copyFile(path.join(rootDir, f), path.join(wwwDir, f));
  }
  for (const icon of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png']) {
    await fs.copyFile(path.join(rootDir, 'icons', icon), path.join(wwwDir, 'icons', icon));
  }
  console.log('Prepared www/ with all MeowMinum web assets.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
