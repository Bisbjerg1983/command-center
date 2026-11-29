import { formatHKT } from './time.js';

const KINDS = new Set(['TODO', 'IDEA']);
const MAX = 80;

/** "[TODO] first line…" — max 80 chars. Throws Error('empty') for blank notes. */
export function buildSubject(kind, text) {
  if (!KINDS.has(kind)) throw new Error('unknown kind');
  const line = String(text ?? '')
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .find((l) => l.length > 0);
  if (!line) throw new Error('empty');
  const prefix = `[${kind}] `;
  const full = prefix + line;
  return full.length <= MAX ? full : full.slice(0, MAX - 1) + '…';
}

/** mailto: URL that opens the phone's mail app with subject and body filled in. */
export function buildMailto(to, kind, text, now = new Date()) {
  const subject = buildSubject(kind, text);
  const body = `${String(text).trim()}\n\n— Captured ${formatHKT(now.toISOString())} HKT`;
  return `mailto:${encodeURIComponent(to).replace(/%40/g, '@')}` +
    `?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
