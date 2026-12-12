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

test('the browser bar colour is the page background of every look and theme', () => {
  // theme-init.js and App.svelte each keep a copy of the --bg values; a changed background would leave the bar behind.
  const css = readFileSync(new URL('../src/app.css', import.meta.url), 'utf8');
  const init = readFileSync(new URL('../public/theme-init.js', import.meta.url), 'utf8');
  const bg = (selector) => css.match(new RegExp(`^${selector.replace(/[[\]().*]/g, '\\$&')}\\{[^}]*?--bg:(#[0-9a-f]+)`, 'im'))[1].toLowerCase().replace(/^#fff$/, '#ffffff');
  const expected = `{ modern: { light: '${bg('.ck')}', dark: '${bg(':root[data-mode=dark] .ck')}' }, classic: { light: '${bg(':root[data-look=classic] .ck')}', dark: '${bg(':root[data-look=classic][data-mode=dark] .ck')}' } }`;
  assert.ok(init.includes(expected), `theme-init.js: ${expected}`);
  assert.ok(app.includes(`const BAR = ${expected};`), `App.svelte: ${expected}`);
});
