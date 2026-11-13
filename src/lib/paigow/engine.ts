// Face Up Pai Gow Poker engine: 53-card deck (52 + joker), hand evaluation,
// and a rules-driven House Way splitter.

export type Suit = "s" | "h" | "d" | "c" | "j";

export interface Card {
  id: string;
  /** 2-14 (14 = Ace). 0 for the joker. */
  rank: number;
  suit: Suit;
}

export const RANK_LABEL: Record<number, string> = {
  14: "A",
  13: "K",
  12: "Q",
  11: "J",
  10: "10",
  9: "9",
  8: "8",
  7: "7",
  6: "6",
  5: "5",
  4: "4",
  3: "3",
  2: "2",
};

export const SUIT_SYMBOL: Record<Suit, string> = {
  s: "♠",
  h: "♥",
  d: "♦",
  c: "♣",
  j: "★",
};

export const SUIT_NAME: Record<Suit, string> = {
  s: "Spades",
  h: "Hearts",
  d: "Diamonds",
  c: "Clubs",
  j: "Joker",
};

export function rankLabel(rank: number) {
  return RANK_LABEL[rank] ?? String(rank);
}

export function isRed(card: Card) {
  return card.suit === "h" || card.suit === "d";
}

export function cardLabel(card: Card) {
  if (card.suit === "j") return "Joker";
  return `${rankLabel(card.rank)}${SUIT_SYMBOL[card.suit]}`;
}

export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of ["s", "h", "d", "c"] as Suit[]) {
    for (let rank = 2; rank <= 14; rank++) {
      deck.push({ id: `${rank}${suit}`, rank, suit });
    }
  }
  deck.push({ id: "joker", rank: 0, suit: "j" });
  return deck;
}

function shuffled(): Card[] {
  const deck = createDeck();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = deck[i]!;
    deck[i] = deck[j]!;
    deck[j] = a;
  }
  return deck;
}

export function dealSeven(): Card[] {
  return shuffled().slice(0, 7).sort((x, y) => effRank(y) - effRank(x));
}

/** Deal seven cards to the player and seven to the dealer from one deck. */
export function dealTable(): { player: Card[]; dealer: Card[] } {
  const deck = shuffled();
  const sort = (cards: Card[]) => [...cards].sort((x, y) => effRank(y) - effRank(x));
  return { player: sort(deck.slice(0, 7)), dealer: sort(deck.slice(7, 14)) };
}

/** Sorting rank only: the joker is fully wild and sorts as an ace. */
export function effRank(card: Card) {
  return card.suit === "j" ? 14 : card.rank;
}

export interface HandValue {
  cat: number;
  tie: number[];
  name: string;
}

const FIVE_CAT_NAME: Record<number, string> = {
  9: "Five Aces",
  8: "Straight Flush",
  7: "Four of a Kind",
  6: "Full House",
  5: "Flush",
  4: "Straight",
  3: "Three of a Kind",
  2: "Two Pair",
  1: "One Pair",
  0: "High Card",
};

function catName(cat: number) {
  return FIVE_CAT_NAME[cat] ?? "Hand";
}

function compareValue(a: HandValue, b: HandValue) {
  if (a.cat !== b.cat) return a.cat - b.cat;
  const len = Math.max(a.tie.length, b.tie.length);
  for (let i = 0; i < len; i++) {
    const diff = (a.tie[i] ?? 0) - (b.tie[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

export const compareHands = compareValue;

function evaluatePlain5(cards: Card[]): HandValue {
  const ranks = cards.map((c) => c.rank).sort((a, b) => b - a);
  const suits = cards.map((c) => c.suit);
  const counts = new Map<number, number>();
  for (const r of ranks) counts.set(r, (counts.get(r) ?? 0) + 1);

  const groups = [...counts.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0]);
  const top = groups[0]!;
  const isFlush = suits.every((s) => s === suits[0]);

  const unique = [...new Set(ranks)].sort((a, b) => b - a);
  let straightHigh = 0;
  if (unique.length === 5) {
    if (unique[0]! - unique[4]! === 4) straightHigh = unique[0]!;
    // A-2-3-4-5 ranks just below A-K-Q-J-10 in Pai Gow.
    else if (unique[0] === 14 && unique[1] === 5 && unique[4] === 2) straightHigh = 13.5;
  }

  if (counts.get(14) === 5) return { cat: 9, tie: [14], name: catName(9) };
  if (straightHigh && isFlush) return { cat: 8, tie: [straightHigh], name: catName(8) };
  if (top[1] === 4) return { cat: 7, tie: [top[0], groups[1]![0]], name: catName(7) };
  if (top[1] === 3 && groups[1]?.[1] === 2)
    return { cat: 6, tie: [top[0], groups[1]![0]], name: catName(6) };
  if (isFlush) return { cat: 5, tie: unique, name: catName(5) };
  if (straightHigh) return { cat: 4, tie: [straightHigh], name: catName(4) };
  if (top[1] === 3)
    return { cat: 3, tie: [top[0], ...groups.slice(1).map((g) => g[0])], name: catName(3) };
  if (top[1] === 2 && groups[1]?.[1] === 2)
    return { cat: 2, tie: [top[0], groups[1]![0], groups[2]![0]], name: catName(2) };
  if (top[1] === 2)
    return { cat: 1, tie: [top[0], ...groups.slice(1).map((g) => g[0])], name: catName(1) };
  return { cat: 0, tie: unique, name: catName(0) };
}

/** Evaluate a 5-card hand. The joker is fully wild: it becomes any card. */
export function evaluate5(cards: Card[]): HandValue {
  const jokerIndex = cards.findIndex((c) => c.suit === "j");
  if (jokerIndex === -1) return evaluatePlain5(cards);

  const others = cards.filter((_, i) => i !== jokerIndex);
  let best: HandValue | null = null;
  const deck = createDeck().filter((c) => c.suit !== "j");
  for (const sub of deck) {
    if (others.some((c) => c.id === sub.id)) continue;
    const value = evaluatePlain5([...others, sub]);
    if (!best || compareValue(value, best) > 0) best = value;
  }
  return best ?? evaluatePlain5([...others, { id: "14s", rank: 14, suit: "s" }]);
}

export function evaluate2(cards: Card[]): HandValue {
  // Fully wild joker: it copies the other card to make a pair.
  if (cards.length === 2 && cards.some((c) => c.suit === "j")) {
    const other = cards.find((c) => c.suit !== "j");
    const r = other ? other.rank : 14;
    return { cat: 1, tie: [r, r], name: `Pair of ${rankLabel(r)}s` };
  }
  const ranks = cards.map(effRank).sort((a, b) => b - a);
  const first = ranks[0] ?? 0;
  const second = ranks[1] ?? 0;
  if (first === second)
    return { cat: 1, tie: ranks, name: `Pair of ${rankLabel(first)}s` };
  return {
    cat: 0,
    tie: ranks,
    name: `${rankLabel(first)} / ${rankLabel(second)} High`,
  };
}


/** A split is legal when the 5-card hand outranks the 2-card hand. */
export function isLegalSplit(high: Card[], low: Card[]) {
  if (high.length !== 5 || low.length !== 2) return false;
  const h = evaluate5(high);
  const l = evaluate2(low);
  if (h.cat > 1) return true;
  if (h.cat !== l.cat) return h.cat > l.cat;
  const highRanks = high.map(effRank).sort((a, b) => b - a);
  const hTop = h.cat === 1 ? h.tie[0]! : highRanks[0]!;
  const lTop = l.tie[0]!;
  if (hTop !== lTop) return hTop > lTop;
  const hSecond = h.cat === 1 ? h.tie[1]! : highRanks[1]!;
  return hSecond >= (l.tie[1] ?? 0);
}

export interface Split {
  high: Card[];
  low: Card[];
  rule: string;
  detail: string;
}

function combos2(cards: Card[]): [Card[], Card[]][] {
  const out: [Card[], Card[]][] = [];
  for (let i = 0; i < cards.length; i++) {
    for (let j = i + 1; j < cards.length; j++) {
      const low = [cards[i]!, cards[j]!];
      const high = cards.filter((_, k) => k !== i && k !== j);
      out.push([high, low]);
    }
  }
  return out;
}

/** Among legal splits, pick the strongest possible 2-card hand. */
function bestLegal(cards: Card[]): { high: Card[]; low: Card[] } {
  let best: { high: Card[]; low: Card[]; l: HandValue; h: HandValue } | null = null;
  for (const [high, low] of combos2(cards)) {
    if (!isLegalSplit(high, low)) continue;
    const l = evaluate2(low);
    const h = evaluate5(high);
    const lowDiff = best ? compareValue(l, best.l) : 1;
    if (!best || lowDiff > 0 || (lowDiff === 0 && compareValue(h, best.h) > 0)) {
      best = { high, low, l, h };
    }
  }
  if (!best) {
    const sorted = [...cards].sort((a, b) => effRank(b) - effRank(a));
    return { high: sorted.slice(0, 5), low: sorted.slice(5) };
  }
  return { high: best.high, low: best.low };
}

/** Keep a made 5-card hand (straight or better) in back, best front possible. */
function keepMadeHandBack(cards: Card[], minCat: number) {
  let best: { high: Card[]; low: Card[]; l: HandValue; h: HandValue } | null = null;
  for (const [high, low] of combos2(cards)) {
    const h = evaluate5(high);
    if (h.cat < minCat) continue;
    if (!isLegalSplit(high, low)) continue;
    const l = evaluate2(low);
    const lowDiff = best ? compareValue(l, best.l) : 1;
    if (!best || lowDiff > 0 || (lowDiff === 0 && compareValue(h, best.h) > 0)) {
      best = { high, low, l, h };
    }
  }
  return best;
}

interface Analysis {
  sorted: Card[];
  pairs: number[];
  trips: number[];
  quads: number[];
  quints: number[];
  byRank: Map<number, Card[]>;
}

function analyze(cards: Card[]): Analysis {
  const sorted = [...cards].sort((a, b) => effRank(b) - effRank(a));
  const byRank = new Map<number, Card[]>();
  for (const c of sorted) {
    const r = effRank(c);
    byRank.set(r, [...(byRank.get(r) ?? []), c]);
  }
  const pairs: number[] = [];
  const trips: number[] = [];
  const quads: number[] = [];
  const quints: number[] = [];
  for (const [rank, group] of byRank) {
    if (group.length === 2) pairs.push(rank);
    if (group.length === 3) trips.push(rank);
    if (group.length === 4) quads.push(rank);
    if (group.length >= 5) quints.push(rank);
  }
  pairs.sort((a, b) => b - a);
  trips.sort((a, b) => b - a);
  return { sorted, pairs, trips, quads, quints, byRank };
}

function without(cards: Card[], remove: Card[]) {
  const ids = new Set(remove.map((c) => c.id));
  return cards.filter((c) => !ids.has(c.id));
}

const byRankDesc = (a: Card, b: Card) => effRank(b) - effRank(a);

function finish(high: Card[], low: Card[], rule: string, detail: string, all: Card[]): Split {
  if (high.length === 5 && low.length === 2 && isLegalSplit(high, low)) {
    return {
      high: [...high].sort(byRankDesc),
      low: [...low].sort(byRankDesc),
      rule,
      detail,
    };
  }
  const fb = bestLegal(all);
  return {
    high: [...fb.high].sort(byRankDesc),
    low: [...fb.low].sort(byRankDesc),
    rule: "Best legal split",
    detail:
      "No fixed house rule covers this hand, so the split maximizes the low hand while keeping the high hand at least as strong.",
  };
}

/**
 * Standard-style House Way. The joker is fully wild: we try it as every card
 * left in the deck and keep the strongest resulting split.
 */
export function houseWay(cards: Card[]): Split {
  const jokerIndex = cards.findIndex((c) => c.suit === "j");
  if (jokerIndex === -1) return houseWayPlain(cards);

  const joker = cards[jokerIndex]!;
  const others = cards.filter((_, i) => i !== jokerIndex);

  // House rule: joker with six singletons and no straight or flush available —
  // the largest and third-largest cards go to the low hand; the joker pairs
  // the second-largest card high.
  const ranks = new Set(others.map((c) => c.rank));
  const rlist = [...ranks];
  const hasStraight =
    rlist.some((r) => [0, 1, 2, 3, 4].every((k) => ranks.has(r + k))) ||
    (ranks.has(14) && [2, 3, 4, 5].every((r) => ranks.has(r)));
  const suitCounts = new Map<Suit, number>();
  for (const c of others) suitCounts.set(c.suit, (suitCounts.get(c.suit) ?? 0) + 1);
  const hasFlush = [...suitCounts.values()].some((n) => n >= 5);
  if (others.length === 6 && ranks.size === 6 && !hasStraight && !hasFlush) {
    const sorted = [...others].sort(byRankDesc);
    const low = [sorted[0]!, sorted[2]!];
    const high = [joker, sorted[1]!, sorted[3]!, sorted[4]!, sorted[5]!];
    if (isLegalSplit(high, low)) {
      return {
        high: [...high].sort(byRankDesc),
        low: [...low].sort(byRankDesc),
        rule: "Joker with six singletons",
        detail:
          "With the joker and six singletons, the largest and third-largest cards play in the low hand, and the joker pairs the second-largest card in the high hand.",
      };
    }
  }

  // House rule: joker with exactly one pair (no straight or flush available) —
  // the joker pairs the highest singleton, the smaller pair plays in the low
  // hand and the bigger pair stays in the high hand.
  const rankCounts = new Map<number, Card[]>();
  for (const c of others) {
    const list = rankCounts.get(c.rank) ?? [];
    list.push(c);
    rankCounts.set(c.rank, list);
  }
  const pairRanks = [...rankCounts.entries()]
    .filter(([, list]) => list.length === 2)
    .map(([r]) => r);
  const hasBigger = [...rankCounts.values()].some((list) => list.length >= 3);
  if (
    others.length === 6 &&
    pairRanks.length === 1 &&
    !hasBigger &&
    !hasStraight &&
    !hasFlush
  ) {
    const pairRank = pairRanks[0]!;
    const pair = rankCounts.get(pairRank)!;
    const singles = others.filter((c) => c.rank !== pairRank).sort(byRankDesc);
    const top = singles[0]!;
    const jokerPair = [joker, top];
    const jokerPairRank = top.rank;
    const rest = singles.slice(1);
    const lowPair = jokerPairRank > pairRank ? pair : jokerPair;
    const highPair = jokerPairRank > pairRank ? jokerPair : pair;
    const high = [...highPair, ...rest.slice(0, 3)];
    const low = lowPair;
    if (high.length === 5 && low.length === 2 && isLegalSplit(high, low)) {
      return {
        high: [...high].sort(byRankDesc),
        low: [...low].sort(byRankDesc),
        rule: "Joker with one pair",
        detail:
          "The joker pairs the highest singleton, the smaller pair plays in the low hand and the bigger pair stays in the high hand.",
      };
    }
  }


  const deck = createDeck().filter(
    (c) => c.suit !== "j" && !others.some((o) => o.id === c.id),
  );
  let best: { split: Split; h: HandValue; l: HandValue } | null = null;
  for (const sub of deck) {
    const raw = houseWayPlain([...others, sub]);
    const swap = (list: Card[]) => list.map((c) => (c.id === sub.id ? joker : c));
    const split: Split = { ...raw, high: swap(raw.high), low: swap(raw.low) };
    if (!isLegalSplit(split.high, split.low)) continue;
    const h = evaluate5(split.high);
    const l = evaluate2(split.low);
    const hDiff = best ? compareValue(h, best.h) : 1;
    if (!best || hDiff > 0 || (hDiff === 0 && compareValue(l, best.l) > 0)) {
      best = { split, h, l };
    }
  }
  if (best) return best.split;
  const fb = bestLegal(cards);
  return {
    high: [...fb.high].sort(byRankDesc),
    low: [...fb.low].sort(byRankDesc),
    rule: "Best legal split",
    detail:
      "The joker plays as any card here, so the split maximizes the low hand while keeping the high hand at least as strong.",
  };
}

function houseWayPlain(cards: Card[]): Split {
  const a = analyze(cards);
  const s = a.sorted;



  // 五条 A（含鬼牌）
  if (a.quints.length) {
    const aces = a.byRank.get(14) ?? [];
    const rest = without(s, aces);
    return finish(
      [...aces.slice(0, 3), ...rest.slice(0, 2)],
      aces.slice(3, 5),
      "Five Aces: split them",
      "Three aces stay in the high hand and two go low — both hands stay monster-strong, better than parking all five in back.",
      cards,
    );
  }

  // 四条
  if (a.quads.length) {
    const rank = a.quads[0]!;
    const quad = a.byRank.get(rank) ?? [];
    const rest = without(s, quad);
    const frontKeep = rest.slice(0, 2);
    const frontValue = evaluate2(frontKeep);
    const strongFront = frontValue.cat === 1 || frontValue.tie[0] === 14;
    if (rank <= 6 || strongFront) {
      return finish(
        [...quad, ...rest.slice(0, 1)],
        frontKeep,
        `Four ${rankLabel(rank)}s: keep together`,
        rank <= 6
          ? "Small quads (2–6) are easily beaten, so keep them together in the high hand and use the two highest remaining cards up front."
          : "The remaining cards can carry the low hand (a pair or an ace), so the quads stay intact.",
        cards,
      );
    }
    return finish(
      [...quad.slice(0, 2), ...rest.slice(0, 3)],
      quad.slice(2, 4),
      `Four ${rankLabel(rank)}s: split into two pairs`,
      "When the leftovers can't carry the low hand, split the quads: two cards go low as a pair, two stay in the high hand.",
      cards,
    );
  }

  // 两组三条
  if (a.trips.length === 2) {
    const hi = a.byRank.get(a.trips[0]!) ?? [];
    const lo = a.byRank.get(a.trips[1]!) ?? [];
    const rest = without(s, [...hi, ...lo]);
    return finish(
      [...lo, ...hi.slice(2, 3), ...rest.slice(0, 1)],
      hi.slice(0, 2),
      "Two sets of trips: split the higher set",
      "Break a pair off the higher trips for the low hand and keep the lower trips in the high hand, so both hands stay strong.",
      cards,
    );
  }

  // 葫芦（三条 + 对子）
  if (a.trips.length === 1 && a.pairs.length >= 1) {
    const trip = a.byRank.get(a.trips[0]!) ?? [];
    const pair = a.byRank.get(a.pairs[0]!) ?? [];
    const rest = without(s, [...trip, ...pair]);
    return finish(
      [...trip, ...rest.slice(0, 2)],
      pair,
      "Full House: always split",
      "Trips stay in the high hand and the pair goes low. With two pairs, use the higher pair up front.",
      cards,
    );
  }

  // 同花顺 / 同花 / 顺子
  if (a.trips.length === 0) {
    const made = keepMadeHandBack(cards, 4);
    if (made) {
      const h = evaluate5(made.high);
      return finish(
        made.high,
        made.low,
        `${h.name}: keep in the high hand`,
        "Keep the straight or flush in the high hand and put the two highest available cards in the low hand.",
        cards,
      );
    }
  }

  // 三条
  if (a.trips.length === 1) {
    const rank = a.trips[0]!;
    const trip = a.byRank.get(rank) ?? [];
    const rest = without(s, trip);
    if (rank === 14) {
      return finish(
        [...trip.slice(0, 2), ...rest.slice(0, 3)],
        [trip[2]!, rest[0]!],
        "Trip Aces: split them",
        "Keep a pair of aces in the high hand; the third ace plus the highest kicker go low — the only trips that get split.",
        cards,
      );
    }
    return finish(
      [...trip, ...rest.slice(2, 4)],
      rest.slice(0, 2),
      `Trip ${rankLabel(rank)}s: keep together`,
      "Trips stay intact; the low hand takes the two highest remaining cards.",
      cards,
    );
  }

  // 三个对子
  if (a.pairs.length === 3) {
    const front = a.byRank.get(a.pairs[0]!) ?? [];
    const rest = without(s, front);
    return finish(
      rest,
      front,
      "Three pairs: highest pair goes low",
      "The highest pair plays in the low hand; the other two pairs stay in the high hand.",
      cards,
    );
  }

  // 两个对子
  if (a.pairs.length === 2) {
    const hi = a.pairs[0]!;
    const lo = a.pairs[1]!;
    const hiPair = a.byRank.get(hi) ?? [];
    const loPair = a.byRank.get(lo) ?? [];
    const rest = without(s, [...hiPair, ...loPair]);
    const kicker = rest[0]!;
    const sum = hi + lo;
    const keepTogether =
      hi !== 14 &&
      ((sum <= 6 && effRank(kicker) >= 13) ||
        (sum >= 7 && sum <= 11 && effRank(kicker) === 14));
    if (keepTogether) {
      return finish(
        [...hiPair, ...loPair, kicker],
        rest.slice(1, 3),
        "Two pair: keep together with a big kicker",
        `The pairs total ${sum}, and with a kicker like ${cardLabel(kicker)} the two pair are worth more kept together in the high hand.`,
        cards,
      );
    }
    return finish(
      [...hiPair, ...rest.slice(0, 3)],
      loPair,
      "Two pair: split, big pair stays high",
      "The higher pair stays in the high hand and the lower pair goes low, so neither hand is wasted.",
      cards,
    );
  }

  // 一个对子
  if (a.pairs.length === 1) {
    const pairRank = a.pairs[0]!;
    const pair = a.byRank.get(pairRank) ?? [];
    const rest = without(s, pair);
    return finish(
      [...pair, ...rest.slice(2, 5)],
      rest.slice(0, 2),
      `Pair of ${rankLabel(pairRank)}s: pair stays high`,
      "The pair stays in the high hand; the low hand takes the two highest remaining cards.",
      cards,
    );
  }

  // 散牌
  return finish(
    [s[0]!, ...s.slice(3, 7)],
    [s[1]!, s[2]!],
    "High Card: top card stays high",
    "The highest card stays in the high hand; the second- and third-highest go low.",
    cards,
  );
}

export interface SplitComparison {
  same: boolean;
  highValue: HandValue;
  lowValue: HandValue;
  legal: boolean;
}

export function compareToHouseWay(high: Card[], low: Card[], house: Split): SplitComparison {
  const ids = (cards: Card[]) =>
    cards
      .map((c) => c.id)
      .sort()
      .join(",");
  const highValue = evaluate5(high);
  const lowValue = evaluate2(low);
  const legal = isLegalSplit(high, low);
  // Suits do not break ties, but can improve the high hand to a flush.
  // Require the original seven cards and the same low-hand value; accept an
  // equal or stronger high hand instead of requiring identical card IDs.
  const sameCards = ids([...high, ...low]) === ids([...house.high, ...house.low]);
  return {
    same:
      legal &&
      sameCards &&
      compareValue(lowValue, evaluate2(house.low)) === 0 &&
      compareValue(highValue, evaluate5(house.high)) >= 0,
    highValue,
    lowValue,
    legal,
  };
}

export interface RuleEntry {
  type: string;
  action: string;
  items?: { title: string; text: string }[];
}

export const GOLDEN_RULE =
  "Make both hands as strong as possible while keeping the five-card High Hand stronger than the two-card Low Hand. When one hand has the same value, choose the split that makes the other hand stronger.";

export const HOUSE_WAY_RULES: RuleEntry[] = [
  {
    type: "High Card",
    action: "Highest card stays in the high hand; second- and third-highest go low.",
  },
  {
    type: "One Pair",
    action: "Pair stays in the high hand; the low hand takes the two highest remaining cards.",
  },
  {
    type: "Two Pair",
    action:
      "Usually split with the big pair staying high; keep both pairs together only when they're small and you hold a K or A kicker.",
  },
  {
    type: "Three Pairs",
    action: "The highest pair goes low; the other two pairs stay in the high hand.",
  },
  {
    type: "Three of a Kind",
    action:
      "Keep together in the high hand — except trip aces: keep one pair of aces high, send the third ace low.",
  },
  {
    type: "Straight / Flush / Straight Flush",
    action: "The made hand stays in the high hand; the low hand takes the two best available cards.",
  },
  {
    type: "Full House",
    action: "Always split: trips stay in the high hand, the pair goes low.",
  },
  {
    type: "Four of a Kind",
    action:
      "2–6 stay together; higher quads split into two pairs when the leftovers can't carry the low hand.",
  },
];

export const HOUSE_WAY_RULES_JOKER: RuleEntry[] = [
  {
    type: "High Card",
    action:
      "With no pair, straight, or flush, put the highest and third-highest single cards in the Low Hand. The joker pairs the second-highest card in the High Hand.",
  },
  {
    type: "One Pair",
    action:
      "Pair the joker with the highest single card. Put the smaller pair in the Low Hand and the bigger pair in the High Hand.",
  },
  {
    type: "Two Pair",
    action:
      "Put the highest pair in the Low Hand. If that pair uses the joker, the two smaller natural pairs stay in the High Hand. Otherwise, the joker turns the smaller pair in the High Hand into three of a kind.",
  },
  {
    type: "Three Pairs",
    action:
      "Put the highest pair in the Low Hand. The joker turns the two remaining pairs into a full house in the High Hand.",
  },
  {
    type: "Three of a Kind",
    action:
      "With three aces, put one ace and the joker in the Low Hand. Keep the other two aces in the High Hand.",
  },
  {
    type: "Full House",
    action: "",
    items: [
      {
        title: "Three of a Kind + Pair + Single",
        text: "Play the higher pair low. If the natural pair is higher, the joker joins the Three of a Kind to make Four of a Kind high. If the joker and single card make the higher pair, they play low and the natural Full House stays high.",
      },
      {
        title: "Two Three of a Kinds",
        text: "Split the higher Three of a Kind: put two of those cards low. The joker stays in the High Hand with the lower Three of a Kind to make Four of a Kind.",
      },
    ],
  },
  {
    type: "Four of a Kind",
    action: "",
    items: [
      {
        title: "Four of a Kind + Joker + Two Singles",
        text: "The joker always plays low with the higher single card. Keep all four matching cards and the lower single card high.",
      },
      {
        title: "Four of a Kind + Pair + Joker",
        text: "The joker always stays high. Compare the Four of a Kind rank with the natural pair: if the Four of a Kind is higher, split off its pair low and keep a Full House high. If the natural pair is higher, put it low and keep Five of a Kind high.",
      },
    ],
  },
  {
    type: "Straight / Flush / Straight Flush",
    action: "",
    items: [
      {
        title: "No Natural Pair",
        text: "If only four natural cards can make the Straight, Flush, or Straight Flush, use the joker to complete the High Hand and put the other two single cards low. If five or more natural cards already make a complete hand, put the joker with the remaining single card low and keep the complete hand high.",
      },
      {
        title: "One Pair, Cannot Keep Both",
        text: "Break the complete hand and keep the natural pair. Pair the joker with the highest single card, put the smaller pair low, and keep the larger pair high.",
      },
      {
        title: "One Pair, Can Keep Both",
        text: "Put the pair in the Low Hand and the complete five-card hand in the High Hand.",
      },
      {
        title: "Two Natural Pairs",
        text: "Break the complete hand and put the highest available pair low. If that pair uses the joker, the two natural pairs stay high. Otherwise, the joker makes Three of a Kind from the remaining natural pair in the High Hand.",
      },
      {
        title: "Three of a Kind",
        text: "Split off a pair for the Low Hand and keep the complete five-card hand in the High Hand.",
      },
    ],
  },
];

export type Outcome = "win" | "lose" | "push";

export interface Settlement {
  outcome: Outcome;
  highResult: Outcome;
  lowResult: Outcome;
  summary: string;
  detail: string;
}

function compareSide(mine: HandValue, theirs: HandValue): Outcome {
  const diff = compareValue(mine, theirs);
  // Copy hands go to the dealer.
  return diff > 0 ? "win" : "lose";
}

const OUTCOME_WORD: Record<Outcome, string> = {
  win: "wins",
  lose: "loses",
  push: "pushes",
};

/** Settle a player split against the dealer's House Way split. */
export function settle(
  playerHigh: Card[],
  playerLow: Card[],
  dealerHigh: Card[],
  dealerLow: Card[],
): Settlement {
  if (!isLegalSplit(playerHigh, playerLow)) {
    return {
      outcome: "lose",
      highResult: "lose",
      lowResult: "lose",
      summary: "Foul — automatic loss",
      detail: "The high hand must outrank the low hand. A fouled hand loses the bet outright.",
    };
  }

  const ph = evaluate5(playerHigh);
  const pl = evaluate2(playerLow);
  const dh = evaluate5(dealerHigh);
  const dl = evaluate2(dealerLow);

  const highResult = compareSide(ph, dh);
  const lowResult = compareSide(pl, dl);

  const outcome: Outcome =
    highResult === "win" && lowResult === "win"
      ? "win"
      : highResult === "lose" && lowResult === "lose"
        ? "lose"
        : "push";

  const summary =
    outcome === "win" ? "You win the hand" : outcome === "lose" ? "Dealer wins the hand" : "Push";

  return {
    outcome,
    highResult,
    lowResult,
    summary,
    detail: `High hand: ${ph.name} vs ${dh.name} — your high hand ${OUTCOME_WORD[highResult]}. Low hand: ${pl.name} vs ${dl.name} — your low hand ${OUTCOME_WORD[lowResult]}. Identical hands (copies) go to the dealer.`,
  };
}
