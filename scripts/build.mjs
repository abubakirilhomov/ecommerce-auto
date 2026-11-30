import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(rootDir, 'dist');

const jsFiles = [
  'main.js',
  'src/data/cars.js',
  'src/utils/sanitize.js',
  'src/utils/formatters.js',
  'src/components/cars/CarCard.js'
];

for (const relPath of jsFiles) {
  const fullPath = path.join(rootDir, relPath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing required file: ${relPath}`);
  }
  execFileSync(process.execPath, ['--check', fullPath], { stdio: 'inherit' });
}

const staticEntries = ['index.html', 'style.css', 'main.js', 'src'];
fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

for (const entry of staticEntries) {
  const srcPath = path.join(rootDir, entry);
  const destPath = path.join(distDir, entry);
  fs.cpSync(srcPath, destPath, { recursive: true });
}

console.log(`Build succeeded: verified ${jsFiles.length} JS modules and packaged dist/`);
