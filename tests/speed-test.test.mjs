import test from 'node:test';
import assert from 'node:assert/strict';
import { startSpeedRun, speedHandDeadline, expireSpeedHands, answerSpeedHand } from '../src/lib/paigow/speed-test.js';

const timeoutEntry = index => ({ question: index + 1 });
const answer = (run, now, correct = true) => answerSpeedHand(run, now, { status: correct ? 'correct' : 'wrong' }, correct, timeoutEntry).run;

test('unanswered hands expire at 6, 12, 18, 24, 30 and 35 seconds', () => {
  let run = startSpeedRun(1000);
  for (const elapsed of [6000,12000,18000,24000,30000,35000]) {
    assert.equal(speedHandDeadline(run), 1000 + elapsed);
    run = expireSpeedHands(run, 1000 + elapsed, timeoutEntry);
  }
  assert.equal(run.index, 6);
  assert.deepEqual(run.entries.map(entry => entry.atMs), [6000,12000,18000,24000,30000,35000]);
  assert.deepEqual(run.result, { ms: 35000, errors: 6, passed: false });
});

test('an answer just before the deadline counts, one at the deadline does not', () => {
  assert.equal(answerSpeedHand(startSpeedRun(0), 5999, {}, true, timeoutEntry).accepted, true);
  const late = answerSpeedHand(startSpeedRun(0), 6000, {}, true, timeoutEntry);
  assert.equal(late.accepted, false);
  assert.equal(late.run.index, 1);
  assert.equal(late.run.errors, 1);
  assert.equal(late.run.entries[0].status, 'timeout');
});

test('early answers start a fresh six-second hand without extending the set', () => {
  let run = answer(startSpeedRun(0), 1000);
  assert.equal(speedHandDeadline(run), 7000);
  for (const time of [6999,12998,18997,24996]) run = answer(run, time);
  assert.equal(speedHandDeadline(run), 30996);
  run = answer(run, 30995);
  assert.deepEqual(run.result, { ms: 30995, errors: 0, passed: true });
});

test('five nearly six-second answers leave only the total remaining time', () => {
  let run = startSpeedRun(0);
  for (const time of [5999,11998,17997,23996,29995]) run = answer(run, time);
  assert.equal(speedHandDeadline(run), 35000);
  assert.equal(speedHandDeadline(run) - run.handStartedAt, 5005);
  assert.equal(answer(run, 34999).result.passed, true);
  assert.equal(answer(run, 35000).result.passed, false);
});

test('background timer delays do not grant extra time or duplicate results', () => {
  const run = expireSpeedHands(startSpeedRun(0), 90000, timeoutEntry);
  assert.equal(run.entries.length, 6);
  assert.equal(run.result.ms, 35000);
  assert.equal(expireSpeedHands(run, 100000, timeoutEntry), run);
  assert.equal(answer(run, 100000), run);
});

test('one wrong answer or timeout prevents passing even if the rest are correct', () => {
  let wrong = startSpeedRun(0);
  for (let i = 1; i <= 6; i++) wrong = answer(wrong, i * 1000, i !== 3);
  assert.equal(wrong.result.errors, 1);
  assert.equal(wrong.result.passed, false);
  let timedOut = expireSpeedHands(startSpeedRun(0), 6000, timeoutEntry);
  for (let i = 1; i <= 5; i++) timedOut = answer(timedOut, 6000 + i * 1000);
  assert.equal(timedOut.result.errors, 1);
  assert.equal(timedOut.result.passed, false);
});
