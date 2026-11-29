import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatHKT, isNightMatch, isStale } from '../lib/time.js';

test('formatHKT converts UTC to Hong Kong time', () => {
  assert.equal(formatHKT('2026-12-06T15:00:00Z'), 'Sun 6 Dec, 23:00');
});

test('night match is kick-off 00:00-05:59 HKT', () => {
  assert.equal(isNightMatch('2026-12-06T15:00:00Z'), false); // 23:00
  assert.equal(isNightMatch('2026-12-06T19:45:00Z'), true);  // 03:45
  assert.equal(isNightMatch('2026-12-06T16:00:00Z'), true);  // 00:00
  assert.equal(isNightMatch('2026-12-06T22:00:00Z'), false); // 06:00
});

test('stale after 36 hours', () => {
  const gen = '2026-12-01T00:00:00Z';
  assert.equal(isStale(gen, new Date('2026-12-02T12:00:00Z')), false);
  assert.equal(isStale(gen, new Date('2026-12-02T12:01:00Z')), true);
});

test('invalid dates are handled', () => {
  assert.equal(formatHKT('nope'), '');
  assert.equal(isNightMatch('nope'), false);
  assert.equal(isStale('nope', new Date()), true);
});
