import assert from 'node:assert/strict';
import test from 'node:test';
import { createSession, generateText, updateSession } from '../src/game/typing.mjs';
import { summarizeStatistics } from '../src/game/statistics.mjs';

test('accepts completed words and recovers from a typo and backspace', () => {
  let session = createSession('раз два.');
  session = updateSession(session, 'раз ', 100);
  assert.equal(session.accepted, 4);
  assert.equal(session.input, '');
  session = updateSession(session, 'двх', 200);
  assert.equal(session.errors, 1);
  assert.equal(session.wrong, true);
  session = updateSession(session, 'дв', 300);
  assert.equal(session.wrong, false);
  session = updateSession(session, 'два.', 1100);
  assert.deepEqual(session.result, { speed: 480, accuracy: 88, time: 1 });
  assert.equal(updateSession(session, '', 1200), session);
});

test('handles instant completion and rejects an empty source', () => {
  assert.equal(generateText({ modeCreate: 'withWords', textBase: '  ' }), '');
  assert.equal(generateText({ modeCreate: 'wholeText', textBase: ['раз\n  два'] }, () => 0), 'раз два.');
  assert.deepEqual(updateSession(createSession('да.'), 'да.', 100).result,
    { speed: 0, accuracy: 100, time: 0 });
});

test('keeps legacy dates separate and handles zero or one result', () => {
  const row = { modeName: 'Обычный', speed: 100, accuracy: 75, time: 20, date: '1.1' };
  assert.equal(summarizeStatistics([]).speed, 0);
  const single = summarizeStatistics([row]);
  assert.equal(single.speed, 100);
  assert.equal(single.name, 'Обычный');
  const mixed = summarizeStatistics([row, { ...row, speed: 140, date: '2026-01-01' }]);
  assert.equal(mixed.speed, 120);
  assert.deepEqual(mixed.points.map(point => point.speed), [100, 140]);
  assert.match(mixed.points[0].label, /без года/);
});
