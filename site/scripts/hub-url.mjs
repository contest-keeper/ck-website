// Rejects unsafe or malformed VITE_HUB_URL values at build/dev time so a misconfigured
// environment cannot inject javascript: or plaintext http:// sign-in and download links.
export function validateHubUrl(env, mode) {
  const raw = env.VITE_HUB_URL?.trim();
  if (!raw) {
    if (env.VITE_FORGE_CHANNEL === 'dev') {
      throw new Error('Set VITE_HUB_URL (HUB_URL in the develop workflow) for the develop site.');
    }
    return;
  }

  // Reject whitespace or control characters before URL() silently strips tabs/newlines.
  if (/\s/.test(raw) || [...raw].some((ch) => ch.charCodeAt(0) < 0x20 || ch.charCodeAt(0) === 0x7f)) {
    throw new Error('VITE_HUB_URL must not contain whitespace or control characters.');
  }

  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error('VITE_HUB_URL must be a valid https:// URL.');
  }

  // Reject userinfo so payloads like http://localhost:8088@evil.com cannot bypass host checks.
  if (parsed.username || parsed.password) {
    throw new Error('VITE_HUB_URL must not include credentials.');
  }

  // App.svelte appends /download/... directly, so query strings or fragments would break links.
  if (parsed.search || parsed.hash) {
    throw new Error('VITE_HUB_URL must not include a query string or fragment.');
  }

  if (parsed.protocol === 'https:') {
    return;
  }

  const isLocalDev =
    mode === 'development' &&
    parsed.protocol === 'http:' &&
    (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
  if (isLocalDev) {
    return;
  }

  throw new Error('VITE_HUB_URL must start with https:// (or http://localhost: / http://127.0.0.1: in development).');
}
