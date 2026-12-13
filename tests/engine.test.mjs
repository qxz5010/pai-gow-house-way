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

test('trip aces screenshot: all three ace suits are accepted low with the king', () => {
  const dealt = cards('14c', '14h', '14d', '13s', '10c', '7d', '5s');
  const house = houseWay(dealt);
  assert.equal(house.rule, 'Trip Aces: split them');
  assert.deepEqual(house.high.filter(card => card.rank !== 14).map(card => card.rank), [10, 7, 5]);
  assert.equal(house.high.some(card => card.id === '13s'), false);
  for (const ace of dealt.filter(card => card.rank === 14)) {
    const selectedLow = [ace, dealt.find(card => card.id === '13s')];
    const selectedHigh = dealt.filter(card => !selectedLow.includes(card));
    assert.equal(compareToHouseWay(selectedHigh, selectedLow, house).same, true, ace.id);
  }
});

test('trip ace suit choices remain equivalent regardless of input order or missing ace suit', () => {
  const aces = deck.filter(card => card.rank === 14);
  for (const omitted of aces) {
    const dealt = [...aces.filter(card => card !== omitted), ...cards('13s','10c','7d','5s')];
    for (let offset = 0; offset < dealt.length; offset++) {
      const reordered = [...dealt.slice(offset), ...dealt.slice(0,offset)].reverse();
      const house = houseWay(reordered);
      assert.equal(new Set([...house.high,...house.low].map(card => card.id)).size, 7);
      assert.deepEqual([...house.high,...house.low].map(card => card.id).sort(), dealt.map(card => card.id).sort());
      for (const ace of dealt.filter(card => card.rank === 14)) {
        const selectedLow = [ace, dealt.find(card => card.id === '13s')];
        assert.equal(compareToHouseWay(dealt.filter(card => !selectedLow.includes(card)), selectedLow, house).same, true);
      }
    }
  }
});

test('trip aces still require the strongest kicker low and reject cards outside the deal', () => {
  const dealt = cards('14c','14h','14d','13s','10c','7d','5s');
  const house = houseWay(dealt);
  const weakerLow = cards('14d','10c');
  assert.equal(compareToHouseWay(dealt.filter(card => !weakerLow.includes(card)), weakerLow, house).same, false);
  assert.equal(compareToHouseWay(cards('14c','14h','10c','7d','5s'), cards('14s','13s'), house).same, false);
});

test('recommendations use the original seven cards exactly once across random natural and joker deals', () => {
  let seed = 5010;
  const random = () => { seed = (Math.imul(seed,1664525)+1013904223) >>> 0; return seed / 4294967296; };
  for (let index=0; index<200; index++) {
    const shuffled = deck.filter(card => card.suit !== 'j');
    for (let i=shuffled.length-1; i>0; i--) {
      const j = Math.floor(random()*(i+1));
      [shuffled[i],shuffled[j]] = [shuffled[j],shuffled[i]];
    }
    const dealt = index % 2 ? [deck.find(card => card.suit === 'j'), ...shuffled.slice(0,6)] : shuffled.slice(0,7);
    const house = houseWay(dealt);
    assert.equal(new Set([...house.high,...house.low].map(card => card.id)).size, 7);
    assert.deepEqual([...house.high,...house.low].map(card => card.id).sort(), dealt.map(card => card.id).sort());
    assert.equal(compareToHouseWay(house.high, house.low, house).same, true);
  }
});
