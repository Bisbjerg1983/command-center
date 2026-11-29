import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseBriefing, safeUrl } from '../lib/briefing.js';

const item = { category: 'AI in BIM', title: 'T', summary: 'S', source: 'Src', url: 'https://a.com', date: '2026-11-28' };
const news = { tag: 'Injury', title: 'T', summary: 'S', source: 'Src', url: 'https://a.com', date: '2026-11-28' };
const team = {
  last: { opponent: 'X', score: '2-1', competition: 'Premier League', date: '2026-11-25' },
  next: { opponent: 'Y', kickoff_utc: '2026-12-06T15:00:00Z', competition: 'Premier League', venue: 'Home' },
  news: [news],
};
const valid = {
  generated_at: '2026-11-29T22:40:00Z',
  bim: [item],
  football: { liverpool: team, agf: team },
  think: [{ quote: 'Q', author: 'A', source_work: 'W', apply: 'Do it' }],
};

test('valid briefing parses', () => {
  const b = parseBriefing(JSON.stringify(valid));
  assert.equal(b.bim.length, 1);
  assert.equal(b.football.agf.next.opponent, 'Y');
});

test('malformed JSON returns null', () => {
  assert.equal(parseBriefing('{nope'), null);
  assert.equal(parseBriefing('null'), null);
});

test('missing sections return null', () => {
  const { bim, ...rest } = valid;
  assert.equal(parseBriefing(JSON.stringify(rest)), null);
  assert.equal(parseBriefing(JSON.stringify({ ...valid, football: { liverpool: team } })), null);
});

test('next/last may be null (off-season)', () => {
  const t = { ...team, next: null, last: null };
  const b = parseBriefing(JSON.stringify({ ...valid, football: { liverpool: t, agf: t } }));
  assert.ok(b);
});

test('safeUrl only allows https', () => {
  assert.equal(safeUrl('https://x.com/a'), 'https://x.com/a');
  assert.equal(safeUrl('http://x.com'), null);
  assert.equal(safeUrl('javascript:alert(1)'), null);
  assert.equal(safeUrl(undefined), null);
});
