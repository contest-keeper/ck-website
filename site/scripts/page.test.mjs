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

test('the licence text claims only what the build can show', () => {
  // Nothing in CI compares a licence with an allow list, and the font is under the SIL Open Font Licence.
  assert.ok(!/checked on every change/.test(app));
  assert.ok(app.includes('Open Font Licence'));
  // Two packages have no licence file, so the generated file holds their licence names only.
  assert.ok(!/the texts are in the\s+file linked below/.test(app));
  assert.match(app, /the licence information is in the\s+file linked below/);
});

test('the page warns that a build may be unsigned', () => {
  // ck-forge signs and notarises only when the pipeline has the credentials (its README, "Known limits").
  assert.ok(app.includes('SmartScreen') && app.includes('Gatekeeper'));
});
