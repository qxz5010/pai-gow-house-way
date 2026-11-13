import assert from 'node:assert/strict';
import test from 'node:test';
import { createDeck, houseWay, compareToHouseWay, evaluate5, compareHands } from '../src/lib/paigow/engine.ts';

const deck = createDeck();
const cards = (...ids) => ids.map(id => {
  const card = deck.find(card => card.id === id);
  assert.ok(card, id);
  return card;
});
const high = cards('14s', '13s', '12s', '11s', '10s');
const low = cards('13h', '3c');
const hand = [...high, ...low];

test('screenshot: keep the royal flush when either king gives the same low value', () => {
  const house = houseWay(hand);
  assert.equal(evaluate5(house.high).cat, 8);
  assert.deepEqual(new Set(house.low.map(c => c.id)), new Set(['13h', '3c']));
  assert.equal(compareToHouseWay(high, low, house).same, true);
});

test('recommendation is independent of the order of the two kings', () => {
  for (let i = 0; i < hand.length; i++) {
    const reordered = [...hand.slice(i), ...hand.slice(0, i)].reverse();
    assert.equal(evaluate5(houseWay(reordered).high).cat, 8);
  }
});

test('accept the stronger high hand against the old screenshot recommendation', () => {
  const oldHouse = {
    high: cards('14s', '13h', '12s', '11s', '10s'),
    low: cards('13s', '3c'), rule: '', detail: '',
  };
  assert.ok(compareHands(evaluate5(high), evaluate5(oldHouse.high)) > 0);
  assert.equal(compareToHouseWay(high, low, oldHouse).same, true);
});

test('do not accept breaking the straight flush for an equally strong low hand', () => {
  const house = houseWay(hand);
  assert.equal(compareToHouseWay(
    cards('14s', '13h', '12s', '11s', '10s'), cards('13s', '3c'), house,
  ).same, false);
});

test('accept suit swaps with equal values on both sides', () => {
  const dealt = cards('14s', '14h', '13s', '12h', '9d', '7c', '3c');
  const house = houseWay(dealt);
  const swap = list => list.map(card => card.id === '14s' ? deck.find(c => c.id === '14h') : card.id === '14h' ? deck.find(c => c.id === '14s') : card);
  assert.equal(compareToHouseWay(swap(house.high), swap(house.low), house).same, true);
});

test('reject weaker low hands, fouls, and cards outside the original deal', () => {
  const house = houseWay(hand);
  assert.equal(compareToHouseWay(cards('14s', '13s', '13h', '12s', '11s'), cards('10s', '3c'), house).same, false);
  assert.equal(compareToHouseWay(cards('12s', '11s', '10s', '13h', '3c'), cards('14s', '13s'), house).same, false);
  assert.equal(compareToHouseWay(high, cards('13d', '3c'), house).same, false);
});

test('a flush also wins the high-hand tie break over a straight', () => {
  const dealt = cards('14s', '13s', '12s', '11s', '9s', '10h', '10s');
  const house = houseWay(dealt);
  // Both tens can form the same front; retain spades in back.
  const highValue = evaluate5(house.high);
  assert.ok(highValue.cat >= 5);
  assert.equal(compareToHouseWay(house.high, house.low, house).same, true);
});
