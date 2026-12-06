import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../src/App.svelte', import.meta.url), 'utf8');

test('the release download links to SHA256SUMS.txt, which lists every file, and hard-codes no hash', () => {
  // SHA256SUMS (no .txt) lists only the Windows files; the macOS image is in SHA256SUMS.txt.
  assert.match(app, /releases\/latest\/download\/SHA256SUMS\.txt|RELEASES\}\/latest\/download\/SHA256SUMS\.txt/);
  assert.ok(!/download\/SHA256SUMS[^.\w-]/.test(app));
  assert.ok(!/\b[0-9a-f]{64}\b/i.test(app));
});

test('the page names the attestation check', () => {
  assert.ok(app.includes('gh attestation verify'));
});
