import { test } from 'node:test';
import assert from 'node:assert/strict';
import { releaseDownloads } from '../src/downloads.js';

const page = 'https://example.test/releases';

test('a download button never leads to a file the latest release does not carry', () => {
  for (const release of [{}, { assets: [] }, { assets: [null, { name: 'SHA256SUMS' }] }]) {
    assert.deepEqual(releaseDownloads(release, page), { windows: page, mac: page });
  }
});

test('each system gets its file only when the release carries it', () => {
  assert.deepEqual(releaseDownloads({ assets: [{ name: 'keeper-forge-setup-x64.exe' }] }, page), {
    windows: `${page}/latest/download/keeper-forge-setup-x64.exe`,
    mac: page,
  });
  assert.deepEqual(releaseDownloads({ assets: [{ name: 'keeper-forge-macos-universal.dmg' }] }, page), {
    windows: page,
    mac: `${page}/latest/download/keeper-forge-macos-universal.dmg`,
  });
});
