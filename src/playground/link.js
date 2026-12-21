// Deep links: #/playground?code=<base64url of UTF-8 source>
export function encodeCode(code) {
  const bytes = new TextEncoder().encode(String(code ?? ''));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeCode(s) {
  try {
    const b64 = String(s).replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } catch {
    return null;
  }
}

/** Hash link that opens the playground with `code` loaded and visualized. */
export function playgroundLink(code) {
  return `#/playground?code=${encodeCode(code)}`;
}

/** Read the ?code= parameter from the current hash (null if absent/invalid). */
export function codeFromHash(hash = location.hash) {
  const q = hash.indexOf('?');
  if (q < 0) return null;
  const v = new URLSearchParams(hash.slice(q + 1)).get('code');
  return v ? decodeCode(v) : null;
}
