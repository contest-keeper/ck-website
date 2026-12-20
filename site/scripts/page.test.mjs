import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../src/App.svelte', import.meta.url), 'utf8');
// The page's English texts: App.svelte asks for them by key.
const en = JSON.parse(readFileSync(new URL('../src/i18n/en.json', import.meta.url), 'utf8'));
const english = Object.values(en).join('\n');

test('the page shows no download-verification instructions (owner, 2026-12-13)', () => {
  assert.ok(!app.includes('gh attestation verify'));
  assert.ok(!app.includes('Get-FileHash'));
  assert.ok(!/\b[0-9a-f]{64}\b/i.test(app));
});

test('the licence text claims only what the build can show', () => {
  // Nothing in CI compares a licence with an allow list, and the font is under the SIL Open Font Licence.
  assert.ok(!/checked on every change/.test(english));
  assert.ok(english.includes('Open Font Licence'));
  // Two packages have no licence file, so the generated file holds their licence names only.
  assert.ok(!/the texts are in the\s+file linked below/.test(english));
  assert.match(english, /the licence information is in the\s+file linked below/);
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

test('the homepage names Keeper Forge, links brand, Hub, and releases, and avoids stale extension copy', () => {
  assert.match(app, /<a class="brand" href="\/">Contest Keeper<\/a>/);
  assert.ok(app.includes("{t('hero.download_before')}<strong>Keeper Forge</strong>") && en['hero.download_before'] === 'Download ');
  assert.ok(app.includes("const DEFAULT_HUB = 'https://hub.contestkeeper.com'"));
  assert.ok(app.includes(`<a class="inline-link" href={HUB}>{t('hero.your_hub')}</a>`) && en['hero.your_hub'] === 'your Hub');
  assert.ok(app.includes('<a class="inline-link" href={RELEASES}>{release}</a>'));
  assert.ok(!english.includes('Matches the browser extension'));
});

test('initial paint does not blur or hide the hero', () => {
  const css = readFileSync(new URL('../src/app.css', import.meta.url), 'utf8');
  assert.ok(!/@keyframes\s+(rv|swapa|swapb)\b/.test(css));
});

test('unknown routes render a 404 view and static 404.html carries strict CSP', () => {
  assert.ok(en['not_found.title'] === 'Page not found' && en['not_found.home'] === 'Go home');
  const notFound = readFileSync(new URL('../public/404.html', import.meta.url), 'utf8');
  assert.match(notFound, /Content-Security-Policy" content="default-src 'none';/);
  assert.ok(!/unsafe-inline|unsafe-eval|<script|\sstyle=|\son\w+=/.test(notFound));
  assert.ok(notFound.includes('Page not found') && notFound.includes('href="/">Go home</a>'));
});
