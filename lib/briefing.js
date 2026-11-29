/** Returns the URL only if it is https://, else null. */
export function safeUrl(u) {
  if (typeof u !== 'string') return null;
  try {
    return new URL(u).protocol === 'https:' ? u : null;
  } catch {
    return null;
  }
}

const isStr = (v) => typeof v === 'string' && v.length > 0;
const isArr = Array.isArray;

function validItem(i, keys) {
  return i && typeof i === 'object' && keys.every((k) => isStr(i[k]));
}

function validTeam(t) {
  if (!t || typeof t !== 'object' || !isArr(t.news)) return false;
  if (t.last != null && !validItem(t.last, ['opponent', 'score', 'competition'])) return false;
  if (t.next != null && !validItem(t.next, ['opponent', 'kickoff_utc', 'competition'])) return false;
  return t.news.every((n) => validItem(n, ['tag', 'title', 'summary', 'source']));
}

/** Parses data/briefing.json text. Returns the object, or null if the shape is wrong. */
export function parseBriefing(text) {
  let b;
  try {
    b = JSON.parse(text);
  } catch {
    return null;
  }
  if (!b || typeof b !== 'object' || !isStr(b.generated_at)) return null;
  if (!isArr(b.bim) || !b.bim.every((i) => validItem(i, ['category', 'title', 'summary', 'source']))) return null;
  if (!b.football || !validTeam(b.football.liverpool) || !validTeam(b.football.agf)) return null;
  if (!isArr(b.think) || !b.think.every((q) => validItem(q, ['quote', 'author', 'apply']))) return null;
  return b;
}
