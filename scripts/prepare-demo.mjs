#!/usr/bin/env node
// Copies the fetched face photo into demo-sites/assets/people.jpg (gitignored: third-party photo).
import { copyFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'extension', 'public', 'models', 'test-assets', 'largest_selfie.jpg');
await copyFile(src, join(root, 'demo-sites', 'assets', 'people.jpg')).catch(() => {
  console.error(`missing ${src}: run node scripts/fetch-models.mjs first`);
  process.exit(1);
});
console.log('demo-sites/assets/people.jpg ready');
