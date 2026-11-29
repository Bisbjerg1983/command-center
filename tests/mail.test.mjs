import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSubject, buildMailto } from '../lib/mail.js';

test('subject uses first non-empty line with prefix', () => {
  assert.equal(buildSubject('TODO', '\n  Check clash report  \nmore detail'), '[TODO] Check clash report');
  assert.equal(buildSubject('IDEA', 'Auto-tag RFIs'), '[IDEA] Auto-tag RFIs');
});

test('subject collapses whitespace and truncates to 80 chars with ellipsis', () => {
  const s = buildSubject('TODO', 'a   b ' + 'x'.repeat(200));
  assert.equal(s.length, 80);
  assert.ok(s.endsWith('…'));
  assert.ok(s.startsWith('[TODO] a b x'));
});

test('subject of exactly 80 chars is not truncated', () => {
  const text = 'y'.repeat(80 - '[TODO] '.length);
  assert.equal(buildSubject('TODO', text), '[TODO] ' + text);
});

test('empty note throws', () => {
  assert.throws(() => buildSubject('TODO', '   \n  '), /empty/);
});

test('unknown kind throws', () => {
  assert.throws(() => buildSubject('X', 'hi'), /kind/);
});

test('mailto encodes Danish chars, &, # and newlines', () => {
  const text = 'Møde på Åbenrå & #3\nline two';
  const url = buildMailto('me@example.com', 'TODO', text, new Date('2026-12-06T15:00:00Z'));
  assert.ok(url.startsWith('mailto:me@example.com?subject='));
  const q = new URLSearchParams(url.split('?')[1].replace(/\+/g, '%2B'));
  assert.equal(q.get('subject'), '[TODO] Møde på Åbenrå & #3');
  const body = q.get('body');
  assert.ok(body.startsWith(text));
  assert.ok(body.endsWith('Captured Sun 6 Dec, 23:00 HKT'), body);
});
