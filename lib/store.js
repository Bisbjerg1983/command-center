const K = { email: 'cc.email', recent: 'cc.recent', favs: 'cc.favs', lang: 'cc.lang' };

function read(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v == null ? fallback : JSON.parse(v);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: keep working without it */
  }
}

export const getEmail = () => String(read(K.email, '') || '');
export const setEmail = (v) => write(K.email, String(v || '').trim());

export const getLang = () => (read(K.lang, 'en-GB') === 'da-DK' ? 'da-DK' : 'en-GB');
export const setLang = (v) => write(K.lang, v);

export function getRecent() {
  const r = read(K.recent, []);
  return Array.isArray(r) ? r : [];
}

export function addRecent(entry) {
  write(K.recent, [entry, ...getRecent()].slice(0, 20));
}

const favKey = (q) => `${q.author}::${q.quote}`;

export function getFavs() {
  const f = read(K.favs, []);
  return Array.isArray(f) ? f : [];
}

export const isFav = (q) => getFavs().some((f) => favKey(f) === favKey(q));

/** Toggles a quote in favourites; returns true if it is now a favourite. */
export function toggleFav(q) {
  const favs = getFavs();
  const k = favKey(q);
  const has = favs.some((f) => favKey(f) === k);
  write(K.favs, has ? favs.filter((f) => favKey(f) !== k) : [{ quote: q.quote, author: q.author, source_work: q.source_work || '' }, ...favs]);
  return !has;
}
