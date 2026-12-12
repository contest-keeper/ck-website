import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildSite, headTags, prerenderHtml } from './build-site.mjs';
import * as content from '../src/content.js';

// CI runs "pnpm build" and "pnpm test" at the same time, so this test builds its own copy instead of reading dist.
let out;
let html;
before(async () => {
  out = mkdtempSync(join(tmpdir(), 'ck-site-test-'));
  await buildSite({ outDir: out, logLevel: 'silent' });
  html = readFileSync(join(out, 'index.html'), 'utf8');
});
after(() => rmSync(out, { recursive: true, force: true }));

const SITE = 'https://contestkeeper.com/';
const unescape = (s) => s.replace(/<!--[^>]*-->/g, '').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&');
const meta = (attr, name) => html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`))?.[1];
const jsonLd = () => [...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].map((m) => JSON.parse(m[1]));

test('the built page holds its text, so crawlers that run no JavaScript read it', () => {
  // Without the prerender the body is an empty <div id="app">, and AI crawlers see only the title.
  const app = html.slice(html.indexOf('<div id="app">'));
  for (const heading of ['Contest Keeper', 'What it is', 'Who it is for', 'How it works', 'What it does', 'Questions', 'Free and open source']) {
    assert.match(app, new RegExp(`<h[12][^>]*>${heading}</h[12]>`), heading);
  }
  const text = unescape(app);
  for (const part of [content.INTRO, content.AUDIENCE, ...content.STEPS.map((s) => s.text), ...content.FEATURES]) assert.ok(text.includes(part), part.slice(0, 40));
  assert.ok(text.includes('Download for Windows') && text.includes(`${content.RELEASES}`), 'download links without JavaScript');
});

test('the FAQ in the JSON-LD is the visible FAQ, word for word', () => {
  // Google ignores (or penalises) FAQ markup that is not on the page.
  const section = html.slice(html.indexOf('id="faq"'), html.indexOf('</section>', html.indexOf('id="faq"')));
  const visible = [...section.matchAll(/<h3>([^<]*)<\/h3>(?:<!--[^>]*-->|\s)*<p>([^<]*)<\/p>/g)].map((m) => ({ q: unescape(m[1]), a: unescape(m[2]) }));
  assert.ok(visible.length >= 5, `found ${visible.length} questions`);
  const blocks = jsonLd();
  assert.equal(blocks.length, 1);
  const faq = blocks[0]['@graph'].find((n) => n['@type'] === 'FAQPage');
  assert.deepEqual(faq.mainEntity.map((e) => ({ q: e.name, a: e.acceptedAnswer.text })), visible);
  const app = blocks[0]['@graph'].find((n) => n['@type'] === 'SoftwareApplication');
  assert.equal(app.offers.price, '0');
  assert.equal(app.url, SITE);
});

test('the head names the canonical address and the link preview', () => {
  assert.ok(html.includes(`<link rel="canonical" href="${SITE}" />`));
  const title = unescape(html.match(/<title>([^<]*)<\/title>/)[1]);
  assert.equal(title, content.TITLE);
  assert.equal(unescape(meta('property', 'og:title')), title);
  assert.equal(unescape(meta('name', 'description')), content.DESCRIPTION);
  const image = meta('property', 'og:image');
  assert.equal(image, `${SITE}og-image.png`);
  assert.equal(meta('name', 'twitter:card'), 'summary_large_image');
  // The image the tags promise: a 1200x630 PNG (width and height sit in the IHDR chunk at bytes 16 to 23).
  const png = readFileSync(join(out, 'og-image.png'));
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  assert.ok(existsSync(join(out, 'logo-512.png')));
});

test('the built page has no inline script the CSP would block', () => {
  // JSON-LD is data and is allowed; any other inline script needs unsafe-inline, which the policy forbids.
  for (const [tag] of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>/g)) assert.equal(tag, '<script type="application/ld+json">');
});

test('robots.txt, sitemap.xml and llms.txt point at the real site', () => {
  const robots = readFileSync(join(out, 'robots.txt'), 'utf8');
  assert.match(robots, /^Sitemap: https:\/\/contestkeeper\.com\/sitemap\.xml$/m);
  assert.ok(!/^Disallow:\s*\S/m.test(robots), 'robots.txt blocks a path');
  for (const bot of ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'Bingbot']) {
    assert.match(robots, new RegExp(`^User-agent: ${bot}$`, 'm'), bot);
  }
  // Every address in the sitemap exists in the build, and every legal page is listed.
  const locs = [...readFileSync(join(out, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  for (const loc of locs) {
    assert.ok(loc.startsWith(SITE), loc);
    assert.ok(existsSync(join(out, loc.slice(SITE.length), 'index.html')), `${loc} is not in the build`);
  }
  const legal = readdirSync(join(out, 'legal'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => `${SITE}legal/${d.name}/`);
  for (const page of [SITE, ...legal]) assert.ok(locs.includes(page), `${page} missing from sitemap.xml`);
  // llms.txt (llmstxt.org): an H1, then a one-line summary in a blockquote; its links to this site exist.
  const llms = readFileSync(join(out, 'llms.txt'), 'utf8');
  assert.match(llms, /^# Contest Keeper\n\n> \S.*\n/);
  for (const [, href] of llms.matchAll(/\]\((https:\/\/contestkeeper\.com\/[^)]*)\)/g)) {
    const path = href.slice(SITE.length);
    assert.ok(existsSync(join(out, path.endsWith('/') || !path ? `${path}index.html` : path)), `${href} is not in the build`);
  }
  const full = readFileSync(join(out, 'llms-full.txt'), 'utf8');
  for (const { q, a } of content.FAQ) assert.ok(full.includes(q) && full.includes(a), q);
});

test('page text cannot close the JSON-LD element or break out of an attribute', () => {
  const hostile = { ...content, TITLE: '"><script>x()</script>', FAQ: [{ q: '</script><script>x()</script>', a: '<!--' }] };
  const tags = headTags(hostile);
  assert.equal(tags.match(/<script/g).length, 1);
  assert.equal(tags.match(/<\/script>/g).length, 1);
  assert.ok(!tags.includes('"><script>'));
});

test('the build stops instead of shipping a page without its text', () => {
  // A changed index.html (no empty #app to fill) would otherwise ship the empty page crawlers cannot read.
  const page = { body: '<p>x</p>', content };
  assert.throws(() => prerenderHtml('<html><head><title>a</title></head><body><div id="app">old</div></body></html>', page), /<div id="app"><\/div>/);
});
