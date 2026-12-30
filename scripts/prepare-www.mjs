import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const wwwDir = path.join(rootDir, 'www');

const FILES = [
  'index.html',
  'download.html',
  'styles.css',
  'app.js',
  'cat-canvas.js',
  'room-engine.js',
  'cat-data.js',
  'vessel-icons.js',
  'gamification.js',
  'features-v4.js',
  'features-v5.js',
  'features-v6.js',
  'features-v7.js',
  'features-v8.js',
  'confetti.js',
  'runner.js',
  'flappy.js',
  'piano.js',
  'photobooth.js',
  'cat-id-card.js',
  'minigame.js',
  'share-card.js',
  'native-bridge.js',
  'sound.js',
  'sw.js',
  'manifest.webmanifest',
  'privacy.html',
];

async function copyDir(src, dest) {
  await fs.mkdir(dest, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyDir(s, d);
    } else {
      await fs.copyFile(s, d);
    }
  }
}

async function main() {
  await fs.rm(wwwDir, { recursive: true, force: true });
  await fs.mkdir(path.join(wwwDir, 'icons'), { recursive: true });

  for (const f of FILES) {
    await fs.copyFile(path.join(rootDir, f), path.join(wwwDir, f));
  }
  for (const icon of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png']) {
    await fs.copyFile(path.join(rootDir, 'icons', icon), path.join(wwwDir, 'icons', icon));
  }
  await copyDir(path.join(rootDir, 'assets'), path.join(wwwDir, 'assets'));
  console.log('Prepared www/ with all MeowMinum v6.0.0 web, HD art & studio audio assets.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
