// Every language has every text of the page, with the same placeholders, and every text is used.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const app = read('../src/App.svelte');
const module = read('../src/i18n.svelte.js');
const languages = readdirSync(new URL('../src/i18n/', import.meta.url)).map((file) => file.replace('.json', ''));
const catalogue = (code) => JSON.parse(read(`../src/i18n/${code}.json`));
const en = catalogue('en');
const placeholders = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

test('every language has the keys and placeholders of English, without a cedilla', () => {
  for (const code of languages) {
    const texts = catalogue(code);
    assert.ok(module.includes(`import ${code} from './i18n/${code}.json'`), `${code} is not in LANGUAGES`);
    assert.deepEqual(Object.keys(texts).sort(), Object.keys(en).sort(), code);
    for (const [key, text] of Object.entries(texts)) {
      assert.ok(text.trim(), `${code}: ${key} is empty`);
      assert.deepEqual(placeholders(text), placeholders(en[key]), `${code}: ${key}`);
      // Romanian is written with the comma below (ș ț), never the cedilla (ş ţ).
      assert.ok(!/[şţŞŢ]/.test(text), `${code}: ${key} uses a cedilla`);
    }
  }
});

test('the page asks only for texts that exist, and uses every one', () => {
  const asked = [...app.matchAll(/\bt\('([^']+)'/g)].map((m) => m[1]);
  assert.ok(asked.length > 40, 'the page reads its texts from the catalogue');
  for (const key of asked) assert.ok(key in en, `the page asks for ${key}, which en.json lacks`);
  const unused = Object.keys(en).filter((key) => !key.startsWith('lang.') && !app.includes(`'${key}'`));
  assert.deepEqual(unused, []);
});
