import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
};
const store = await import('../lib/store.js');

beforeEach(() => mem.clear());

test('email round-trips and trims', () => {
  assert.equal(store.getEmail(), '');
  store.setEmail('  a@b.com ');
  assert.equal(store.getEmail(), 'a@b.com');
});

test('recent keeps newest first and caps at 20', () => {
  for (let i = 0; i < 25; i++) store.addRecent({ text: 'n' + i, kind: 'TODO', at: i });
  const r = store.getRecent();
  assert.equal(r.length, 20);
  assert.equal(r[0].text, 'n24');
});

test('favourites toggle on and off', () => {
  const q = { quote: 'Q', author: 'A' };
  assert.equal(store.toggleFav(q), true);
  assert.equal(store.getFavs().length, 1);
  assert.equal(store.isFav(q), true);
  assert.equal(store.toggleFav(q), false);
  assert.equal(store.getFavs().length, 0);
});

test('corrupt storage falls back to empty', () => {
  mem.set('cc.recent', '{bad');
  assert.deepEqual(store.getRecent(), []);
});
