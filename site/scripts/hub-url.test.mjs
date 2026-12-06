import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateHubUrl } from './hub-url.mjs';

test('unset VITE_HUB_URL is allowed outside the dev channel and rejected in the dev channel', () => {
  for (const env of [{}, { VITE_HUB_URL: '' }, { VITE_HUB_URL: '   ' }]) {
    assert.doesNotThrow(() => validateHubUrl(env, 'production'));
    assert.doesNotThrow(() => validateHubUrl(env, 'development'));
    assert.throws(
      () => validateHubUrl({ ...env, VITE_FORGE_CHANNEL: 'dev' }, 'production'),
      /Set VITE_HUB_URL/,
    );
  }
});

test('https VITE_HUB_URL is accepted in every mode', () => {
  for (const url of ['https://hub.example.com', 'https://hub.example.com/', 'HTTPS://hub.example.com/sub']) {
    assert.doesNotThrow(() => validateHubUrl({ VITE_HUB_URL: url, VITE_FORGE_CHANNEL: 'dev' }, 'production'));
    assert.doesNotThrow(() => validateHubUrl({ VITE_HUB_URL: url }, 'development'));
  }
});

test('http localhost and 127.0.0.1 are allowed only in development mode', () => {
  for (const url of ['http://localhost:8088', 'http://127.0.0.1:8088', 'http://localhost:8088/']) {
    assert.doesNotThrow(() => validateHubUrl({ VITE_HUB_URL: url, VITE_FORGE_CHANNEL: 'dev' }, 'development'));
    assert.throws(() => validateHubUrl({ VITE_HUB_URL: url, VITE_FORGE_CHANNEL: 'dev' }, 'production'), /https:\/\//);
  }
});

test('hostile and plaintext non-local VITE_HUB_URL values are rejected in all modes', () => {
  const bad = [
    'javascript:alert(1)',
    'JAVASCRIPT:alert(1)',
    'java\tscript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox(1)',
    'file:///etc/passwd',
    '//evil.example.com',
    'https://',
    'not-a-url',
    'http://hub.example.com',
    'http://localhost.evil.com:8088',
    'http://127.0.0.1.evil.com:8088',
    'http://localhost:8088@evil.com',
    'https://user:pass@hub.example.com',
    'https://hub.example.com?next=evil',
    'https://hub.example.com#frag',
    'https://hub.example.com?',
    'https://hub.example.com#',
    'https:hub.example.com',
    'https:/hub.example.com',
    ' https://hub.example.com ',
    'https://hub\n.example.com',
  ];

  for (const url of bad) {
    for (const mode of ['production', 'development']) {
      assert.throws(
        () => validateHubUrl({ VITE_HUB_URL: url, VITE_FORGE_CHANNEL: 'dev' }, mode),
        Error,
        `expected rejection for ${JSON.stringify(url)} in ${mode}`,
      );
      assert.throws(
        () => validateHubUrl({ VITE_HUB_URL: url }, mode),
        Error,
        `expected rejection for ${JSON.stringify(url)} without dev channel in ${mode}`,
      );
    }
  }
});

test('vite.config.js enforces validateHubUrl on build', async (t) => {
  let configFn;
  try {
    ({ default: configFn } = await import('../vite.config.js'));
  } catch (err) {
    if (err.code === 'ERR_MODULE_NOT_FOUND' && !process.env.CI) {
      return t.skip('vite dependencies are not installed');
    }
    throw err;
  }

  const prevUrl = process.env.VITE_HUB_URL;
  const prevChannel = process.env.VITE_FORGE_CHANNEL;
  try {
    process.env.VITE_FORGE_CHANNEL = 'dev';
    process.env.VITE_HUB_URL = 'http://hub.example.com';
    assert.throws(() => configFn({ mode: 'production' }), /https:\/\//);

    process.env.VITE_HUB_URL = 'https://hub.example.com';
    const cfg = configFn({ mode: 'production' });
    assert.equal(cfg.base, './');
  } finally {
    if (prevUrl === undefined) delete process.env.VITE_HUB_URL;
    else process.env.VITE_HUB_URL = prevUrl;
    if (prevChannel === undefined) delete process.env.VITE_FORGE_CHANNEL;
    else process.env.VITE_FORGE_CHANNEL = prevChannel;
  }
});
