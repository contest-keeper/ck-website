// Rejects unsafe or malformed VITE_HUB_URL values at build/dev time so a misconfigured
// environment cannot inject javascript: or plaintext http:// sign-in and download links.
export function validateHubUrl(env, mode) {
  const original = env.VITE_HUB_URL;
  const raw = original?.trim();
  if (!raw) {
    if (env.VITE_FORGE_CHANNEL === 'dev') {
      throw new Error('Set VITE_HUB_URL (HUB_URL in the develop workflow) for the develop site.');
    }
    return;
  }

  // Reject whitespace or control characters on the original input before URL() strips them silently.
  if (/\s/.test(original) || [...original].some((ch) => ch.charCodeAt(0) < 0x20 || ch.charCodeAt(0) === 0x7f)) {
    throw new Error('VITE_HUB_URL must not contain whitespace or control characters.');
  }

  // URL() also accepts https:host and https:/host; require the literal scheme separator.
  if (!/^https?:\/\//i.test(raw)) {
    throw new Error('VITE_HUB_URL must start with https:// (or http://localhost: / http://127.0.0.1: in development).');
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

  // App.svelte appends /download/... directly, so query strings, fragments, or bare ?/# would break links.
  if (parsed.search || parsed.hash || /[?#]/.test(raw)) {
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
