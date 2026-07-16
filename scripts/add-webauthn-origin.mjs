#!/usr/bin/env node
/**
 * Add a Related Origin Requests entry to `.well-known/webauthn`.
 *
 * Usage:
 *   node scripts/add-webauthn-origin.mjs chrome-extension://your-extension-id
 *   node scripts/add-webauthn-origin.mjs https://another.example.com
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const [, , originArg] = process.argv;

if (!originArg) {
  console.error(
    'Usage: node scripts/add-webauthn-origin.mjs <origin>\n' +
      'Example: node scripts/add-webauthn-origin.mjs chrome-extension://kjdilmpdmndjoaooipodmbiphjopmija',
  );
  process.exit(1);
}

let parsedOrigin;
try {
  parsedOrigin = new URL(originArg).origin;
} catch {
  console.error(`Invalid origin: ${originArg}`);
  process.exit(1);
}

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const webauthnPath = join(repoRoot, '.well-known', 'webauthn');
const payload = JSON.parse(readFileSync(webauthnPath, 'utf8'));

if (!Array.isArray(payload.origins)) {
  console.error('`.well-known/webauthn` must contain an `origins` array.');
  process.exit(1);
}

if (payload.origins.includes(parsedOrigin)) {
  console.log(`Origin already listed: ${parsedOrigin}`);
  process.exit(0);
}

payload.origins.push(parsedOrigin);
writeFileSync(webauthnPath, `${JSON.stringify(payload, null, 2)}\n`);
console.log(`Added origin: ${parsedOrigin}`);
