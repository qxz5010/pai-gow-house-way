import test from 'node:test';
import assert from 'node:assert/strict';
import * as current from '../src/lib/paigow/engine-core.js';
import * as production from './fixtures/production-engine.mjs';

function seeded(seed, work) {
  const random = Math.random;
  Math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  try { return work(); } finally { Math.random = random; }
}

test('archived production scenarios retain valid splits and repair invalid legacy recommendations', () => {
  const deck = current.createDeck();
  for (const scenario of production.PRACTICE_SCENARIOS) {
    const hand = scenario.cards.split(' ').map(id => deck.find(card => card.id === id));
    assert.ok(hand.every(Boolean), scenario.caseName);
    const expected = production.houseWay(hand);
    const actual = current.houseWay(hand);
    const splitIds = split => [...split.high,...split.low].map(card => card.id).sort();
    assert.equal(new Set(splitIds(actual)).size, 7, scenario.caseName);
    assert.deepEqual(splitIds(actual), hand.map(card => card.id).sort(), scenario.caseName);
    if (new Set(splitIds(expected)).size !== 7 || JSON.stringify(splitIds(expected)) !== JSON.stringify(hand.map(card => card.id).sort())) {
      assert.equal(current.compareToHouseWay(actual.high, actual.low, actual).same, true);
      continue;
    }
    assert.deepEqual(actual, expected, scenario.caseName);
    assert.deepEqual(current.evaluate5(actual.high), production.evaluate5(expected.high));
    assert.deepEqual(current.evaluate2(actual.low), production.evaluate2(expected.low));
  }
});

test('accuracy test retains the full 100-question production plan', () => {
  for (const seed of [1, 2026, 5010]) {
    const expected = seeded(seed, () => production.accuracyQuestionTypes());
    const actual = seeded(seed, () => current.accuracyQuestionTypes());
    assert.equal(actual.length, 100);
    assert.deepEqual(actual, expected);
    for (const question of actual.filter(question => question.cards)) {
      const expectedDeal = seeded(seed, () => production.dealPracticeTable(question));
      const actualDeal = seeded(seed, () => current.dealPracticeTable(question));
      assert.deepEqual(actualDeal, expectedDeal, question.caseName);
    }
  }
});

test('speed test shuffles each player hand while retaining the dealer, cards and mixed results', () => {
  const expected = seeded(5010, () => production.dealSpeedHands());
  const actual = seeded(5010, () => current.dealSpeedHands());
  assert.equal(actual.length, 7);
  assert.deepEqual(actual[0], expected[0], 'dealer order is unchanged');
  const ids = hand => hand.map(card => card.id).sort();
  for (let index = 1; index < actual.length; index++) {
    assert.deepEqual(ids(actual[index]), ids(expected[index]), `player ${index} keeps the same cards`);
    assert.notDeepEqual(actual[index], expected[index], `player ${index} is no longer sorted`);
    const actualSplit = current.houseWay(actual[index]);
    const expectedSplit = current.houseWay(expected[index]);
    assert.deepEqual(current.evaluate5(actualSplit.high), current.evaluate5(expectedSplit.high), `player ${index} keeps the same high value`);
    assert.deepEqual(current.evaluate2(actualSplit.low), current.evaluate2(expectedSplit.low), `player ${index} keeps the same low value`);
  }
  assert.equal(new Set(actual.flat().map(card => card.id)).size, 49);
  assert.ok(actual.flat().filter(card => card.suit === 'j').length <= 1);
  const [dealer, ...players] = actual.map(hand => current.houseWay(hand));
  const outcomes = players.map(player => {
    const result = current.settle(player.high, player.low, dealer.high, dealer.low);
    assert.deepEqual(result, production.settle(player.high, player.low, dealer.high, dealer.low));
    return result.outcome;
  });
  assert.deepEqual(new Set(outcomes), new Set(['win','lose','push']));
});
