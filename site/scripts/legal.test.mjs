import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

// The Hub, the e-mails and the contest sticks' texts point at these addresses: renaming one breaks them.
const SLUGS = ['privacy', 'terms', 'cookies', 'dpa', 'contestants', 'guardians', 'subprocessors', 'imprint'];
const root = new URL('../public/legal/', import.meta.url);
const app = readFileSync(new URL('../src/App.svelte', import.meta.url), 'utf8');

for (const slug of SLUGS) {
  test(`legal page ${slug} keeps its address, its strict CSP and working local links`, () => {
    const page = new URL(`${slug}/index.html`, root);
    const html = readFileSync(page, 'utf8');
    assert.match(html, /Content-Security-Policy" content="default-src 'none';/);
    assert.ok(!/unsafe-inline|unsafe-eval|<script|\sstyle=|\son\w+=/.test(html));
    // One article per language, id equal to lang, and one header link per article (the CSS shows one at a time).
    const ids = [...html.matchAll(/<article id="([^"]+)" lang="([^"]+)">/g)];
    assert.ok(ids.length >= 2 && ids.every(([, id, lang]) => id === lang), `${slug}: article id and lang differ`);
    assert.equal(html.match(/<article/g).length, ids.length, `${slug}: article without id and lang`);
    const links = [...html.match(/<header>.*<\/header>/)[0].matchAll(/<a href="#([^"]+)" lang="([^"]+)">/g)];
    assert.deepEqual(links.map((l) => [l[1], l[2]]), ids.map(([, id, lang]) => [id, lang]), `${slug}: header links`);
    assert.match(html.match(/<header>.*<\/header>/)[0], /<span class="lang">.*<\/span>/, `${slug}: language links grouped`);
    // Final pages carry no draft note or open placeholder; the organiser's templates carry a template note per article.
    const template = ['contestants', 'guardians'].includes(slug);
    assert.equal((html.match(/class="draft"/g) ?? []).length, template ? ids.length : 0, `${slug}: note per article`);
    if (!template) assert.ok(!/\[(YYYY|AAAA|TO FILL|DE COMPLETAT|to verify|de verificat)|\[Proposed|\[Propus|<mark>/.test(html), `${slug}: open placeholder`);
    const ro = html.slice(html.indexOf('<article id="ro"'), html.lastIndexOf('</article>'));
    for (const [, href] of ro.matchAll(/href="(\.\.\/[a-z]+\/[^"]*)"/g)) assert.ok(href.endsWith('#ro') || /#[a-z-]+$/.test(href), `${slug}: Romanian link ${href} lacks a language anchor`);
    for (const [, href] of html.matchAll(/href="(\.[^"]*|#[^"]*)"/g)) {
      const [path, anchor] = href.split('#');
      let target = new URL(path || 'index.html', page);
      // "../../" is the site root, which the build makes from site/index.html.
      if (href === '../../') continue;
      if (path.endsWith('/')) target = new URL('index.html', target);
      assert.ok(existsSync(target), `${slug}: ${href} leads nowhere`);
      if (anchor) assert.ok(readFileSync(target, 'utf8').includes(`id="${anchor}"`), `${slug}: no #${anchor}`);
    }
  });
}

test('the only address of the project in the legal pages is the support one', () => {
  for (const slug of SLUGS) {
    const html = readFileSync(new URL(`${slug}/index.html`, root), 'utf8');
    for (const [address] of html.matchAll(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g)) assert.equal(address, 'support@contestkeeper.com', slug);
  }
});

test('the landing page links to the privacy, terms, cookie and imprint pages', () => {
  for (const slug of ['privacy', 'terms', 'cookies', 'imprint']) assert.ok(app.includes(`/legal/${slug}/`), slug);
});

test('the privacy notice says, in both languages, what a stick cannot guarantee', () => {
  const html = readFileSync(new URL('privacy/index.html', root), 'utf8');
  const ro = html.indexOf('<article id="ro"');
  const [en, rom] = [html.slice(0, ro), html.slice(ro)];
  // Holding a stick allows forged reports; a missing warning is not proof of fair play; the firmware advice.
  for (const [text, parts] of [
    [en, ['not a deliberate forgery by whoever holds the stick', 'No warning does not mean there was no cheating', 'firmware password']],
    [rom, ['nu o falsificare intenționată', 'Lipsa unui avertisment nu înseamnă că nu s-a fraudat', 'parolă de firmware']],
  ]) {
    for (const part of parts) assert.ok(text.includes(part), part);
  }
});

test('no legal page publishes the house number of the correspondence address', () => {
  for (const slug of SLUGS) {
    const html = readFileSync(new URL(`${slug}/index.html`, root), 'utf8');
    // "Legea nr. 506/2004" is a law citation and stays: only "nr. 5" not followed by a digit, or "Tuculescu nr", is the number.
    assert.ok(!/Tuculescu[\s,.]*(nr|no)?\.?\s*\d|nr\.\s*5(?!\d)/i.test(html), `${slug}: house number published`);
  }
});

test('no legal page names the internal key org-data-kek', () => {
  for (const slug of SLUGS) {
    assert.ok(!readFileSync(new URL(`${slug}/index.html`, root), 'utf8').includes('org-data-kek'), `${slug}: internal key name published`);
  }
});

test('no legal page carries internal notes for us or the lawyer', () => {
  // ".md" is not listed: licences.md in terms 1.2 is a public file name.
  const markers = ['Implementation note', 'Lawyer review', 'Notă de implementare', 'Notă pentru avocat', 'records-of-processing', 'sessions/', 'TODO', 'for the reviewing'];
  for (const slug of SLUGS) {
    const html = readFileSync(new URL(`${slug}/index.html`, root), 'utf8');
    for (const m of markers) assert.ok(!html.includes(m), `${slug}: internal note "${m}" published`);
  }
});
