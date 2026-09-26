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

/** Seven distinct seven-card hands from one 53-card deck, with one joker total. */
export function dealSevenHands(): Card[][] {
  const deck = shuffled();
  return Array.from({ length: 7 }, (_, index) =>
    deck.slice(index * 7, index * 7 + 7).sort((a, b) => effRank(b) - effRank(a)),
  );
}

export const PRACTICE_HAND_TYPES = [
  "High Card",
  "One Pair",
  "Two Pair",
  "Three Pairs",
  "Three of a Kind",
  "Straight",
  "Flush",
  "Full House",
  "Four of a Kind",
  "Straight Flush",
  "Joker",
] as const;

export type PracticeHandType = (typeof PRACTICE_HAND_TYPES)[number];

function shuffleCards<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/** A 100-deal Accuracy sequence with 35 joker deals and balanced other types. */
export function accuracyQuestionTypes(): PracticeHandType[] {
  const nonJoker = PRACTICE_HAND_TYPES.filter((type) => type !== "Joker");
  const questions: PracticeHandType[] = Array.from({ length: 35 }, () => "Joker");
  while (questions.length < 100) {
    questions.push(...shuffleCards(nonJoker).slice(0, 100 - questions.length));
  }
  return shuffleCards(questions);
}

function practiceType(cards: Card[]): PracticeHandType | null {
  if (cards.some((card) => card.suit === "j")) return "Joker";
  const rule = houseWay(cards).rule;
  if (rule.startsWith("Four ")) return "Four of a Kind";
  if (rule.startsWith("Two Sets") || rule.startsWith("Full House")) return "Full House";
  if (rule.startsWith("Two Pair")) return "Two Pair";
  if (rule.startsWith("Three pairs")) return "Three Pairs";
  if (rule.includes("Straight Flush")) return "Straight Flush";
  if (rule.includes("Flush")) return "Flush";
  if (rule.includes("Straight")) return "Straight";
  if (rule.startsWith("Trip ")) return "Three of a Kind";
  if (rule.startsWith("Pair ")) return "One Pair";
  if (rule.startsWith("High Card")) return "High Card";
  return null;
}

function practiceCandidate(type: PracticeHandType, available: Card[]): Card[] | null {
  const byRank = new Map<number, Card[]>();
  for (const card of available) {
    byRank.set(card.rank, [...(byRank.get(card.rank) ?? []), card]);
  }

  const joker = type === "Joker" ? available.find((card) => card.suit === "j") : undefined;
  if (type === "Joker" && !joker) return null;

  if (type === "Straight" || type === "Straight Flush") {
    const starts = shuffleCards([2, 3, 4, 5, 6, 7, 8, 9, 10]);
    for (const start of starts) {
      const ranks = Array.from({ length: 5 }, (_, i) => start + i);
      const suits = type === "Straight Flush" ? shuffleCards(["s", "h", "d", "c"] as Suit[]) : [null];
      for (const suit of suits) {
        const chosen = ranks.map((rank) => shuffleCards(byRank.get(rank) ?? []).find((card) => !suit || card.suit === suit));
        if (chosen.some((card) => !card)) continue;
        const five = chosen as Card[];
        const ids = new Set(five.map((card) => card.id));
        const rest = shuffleCards(available.filter((card) => card.suit !== "j" && !ids.has(card.id))).slice(0, 2);
        if (rest.length === 2) return [...five, ...rest];
      }
    }
    return null;
  }

  if (type === "Flush") {
    for (const suit of shuffleCards(["s", "h", "d", "c"] as Suit[])) {
      const five = shuffleCards(available.filter((card) => card.suit === suit)).slice(0, 5);
      const rest = shuffleCards(available.filter((card) => card.suit !== suit && card.suit !== "j")).slice(0, 2);
      if (five.length === 5 && rest.length === 2) return [...five, ...rest];
    }
    return null;
  }

  const pattern: number[] =
    type === "Joker" ? shuffleCards([
      [1, 1, 1, 1, 1, 1],
      [2, 1, 1, 1, 1],
      [2, 2, 1, 1],
      [2, 2, 2],
      [3, 1, 1, 1],
      [3, 2, 1],
      [3, 3],
      [4, 1, 1],
      [4, 2],
    ])[0]! :
    type === "High Card" ? [1, 1, 1, 1, 1, 1, 1] :
    type === "One Pair" ? [2, 1, 1, 1, 1, 1] :
    type === "Two Pair" ? [2, 2, 1, 1, 1] :
    type === "Three Pairs" ? [2, 2, 2, 1] :
    type === "Three of a Kind" ? [3, 1, 1, 1, 1] :
    type === "Full House" ? [3, 2, 1, 1] :
    type === "Four of a Kind" ? shuffleCards([[4, 1, 1, 1], [4, 2, 1], [4, 3]])[0]! :
    [4, 1, 1, 1];
  const chosen: Card[] = [];
  const ranks = shuffleCards(Array.from({ length: 13 }, (_, i) => i + 2));
  for (const count of pattern) {
    const index = ranks.findIndex((rank) => (byRank.get(rank)?.length ?? 0) >= count);
    if (index === -1) return null;
    const rank = ranks.splice(index, 1)[0]!;
    chosen.push(...shuffleCards(byRank.get(rank)!).slice(0, count));
  }
  return joker ? [joker, ...chosen] : chosen;
}

/** Deal a practice question with the requested House Way category. */
export function dealPracticeTable(
  type: PracticeHandType,
  fixedDealer?: Card[],
): { player: Card[]; dealer: Card[] } {
  const excluded = new Set(fixedDealer?.map((card) => card.id) ?? []);
  const available = createDeck().filter((card) => !excluded.has(card.id));
  for (let attempt = 0; attempt < 500; attempt++) {
    const candidate = practiceCandidate(type, available);
    if (!candidate || practiceType(candidate) !== type) continue;
    const player = candidate.sort((a, b) => effRank(b) - effRank(a));
    const used = new Set(player.map((card) => card.id));
    const dealer = fixedDealer ?? shuffleCards(available.filter((card) => !used.has(card.id))).slice(0, 7);
    return { player, dealer: [...dealer].sort((a, b) => effRank(b) - effRank(a)) };
  }
  throw new Error(`Could not deal practice hand: ${type}`);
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
  9: "Five of a Kind",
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

  if (top[1] === 5) return { cat: 9, tie: [top[0]], name: catName(9) };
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


/** A split is legal when the 5-card High Hand is equal to or stronger than the 2-card Low Hand. */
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
  // Equal pair ranks are legal: the High Hand may equal the Low Hand.
  if (h.cat === 1 && l.cat === 1) return true;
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
  let best: { high: Card[]; low: Card[]; l: HandValue } | null = null;
  for (const [high, low] of combos2(cards)) {
    const h = evaluate5(high);
    if (h.cat < minCat) continue;
    if (!isLegalSplit(high, low)) continue;
    const l = evaluate2(low);
    if (!best || compareValue(l, best.l) > 0) best = { high, low, l };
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

/** Prefer a pair low whenever the other five cards can remain a complete hand. */
function pairLowCompleteHigh(cards: Card[]): Split | null {
  let best: { high: Card[]; low: Card[]; h: HandValue; l: HandValue } | null = null;
  for (const [high, low] of combos2(cards)) {
    const l = evaluate2(low);
    if (l.cat !== 1) continue;
    const h = evaluate5(high);
    if (h.cat < 4) continue;
    if (!best || compareValue(l, best.l) > 0 ||
      (compareValue(l, best.l) === 0 && compareValue(h, best.h) > 0)) {
      best = { high, low, h, l };
    }
  }
  if (!best) return null;
  return finish(
    best.high,
    best.low,
    `${best.h.name} — Pair in Low Hand`,
    `Golden Rule: play the ${best.l.name} in the Low Hand and keep the complete ${best.h.name} in the High Hand.`,
    cards,
  );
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
  const groups = new Map<number, Card[]>();
  for (const card of others) groups.set(card.rank, [...(groups.get(card.rank) ?? []), card]);
  const quad = [...groups.values()].find((group) => group.length === 4);
  const naturalPair = [...groups.values()].find((group) => group.length === 2);
  if (quad && naturalPair) {
    const quadPairIsHigher = quad[0]!.rank > naturalPair[0]!.rank;
    const low = quadPairIsHigher ? quad.slice(0, 2) : naturalPair;
    return finish(
      without(cards, low),
      low,
      "Four of a Kind + Pair + Joker — Higher Pair Low",
      quadPairIsHigher
        ? "Split the higher Four of a Kind and put one pair low. The remaining pair, natural pair, and joker make a Full House in the High Hand."
        : "The higher natural pair plays low. Keep the Four of a Kind with the joker in the High Hand as Five of a Kind.",
      cards,
    );
  }
  const singles = [...groups.values()]
    .filter((group) => group.length === 1)
    .map((group) => group[0]!)
    .sort(byRankDesc);
  if (quad && singles.length === 2) {
    const low = [joker, singles[0]!];
    return finish(
      without(cards, low),
      low,
      "Four of a Kind + Joker — Higher Singleton Low",
      "The joker always plays low with the higher single card. Keep all four matching cards and the lower single card in the High Hand.",
      cards,
    );
  }
  const trips = [...groups.values()]
    .filter((group) => group.length === 3)
    .sort((a, b) => b[0]!.rank - a[0]!.rank);
  if (trips.length === 2) {
    const low = trips[0]!.slice(0, 2);
    return finish(
      without(cards, low),
      low,
      "Two Three of a Kinds + Joker — Higher Pair Low",
      "Take a pair from the higher Three of a Kind for the Low Hand. The joker joins the lower Three of a Kind to make Four of a Kind in the High Hand.",
      cards,
    );
  }
  const trip = [...groups.values()].find((group) => group.length === 3);
  const pair = [...groups.values()].find((group) => group.length === 2);
  const single = [...groups.values()].find((group) => group.length === 1)?.[0];
  if (trip && pair && single) {
    const jokerPairIsHigher = single.rank > pair[0]!.rank;
    const low = jokerPairIsHigher ? [joker, single] : pair;
    return finish(
      without(cards, low),
      low,
      "Full House + Joker — Highest Pair Low",
      jokerPairIsHigher
        ? "The joker pairs the higher single card in the Low Hand, leaving the natural Full House in the High Hand."
        : "The natural pair is higher and plays low; the joker joins the Three of a Kind to make Four of a Kind in the High Hand.",
      cards,
    );
  }

  const golden = pairLowCompleteHigh(cards);
  if (golden) return golden;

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
  if (others.length === 6 && ranks.size === 6) {
    let best: { high: Card[]; low: Card[]; h: HandValue; l: HandValue } | null = null;
    for (const [high, low] of combos2(cards)) {
      if (!high.some((card) => card.suit === "j")) continue;
      const h = evaluate5(high);
      if (h.cat !== 4 && h.cat !== 5 && h.cat !== 8) continue;
      const l = evaluate2(low);
      if (!best || compareValue(h, best.h) > 0 ||
        (compareValue(h, best.h) === 0 && compareValue(l, best.l) > 0)) {
        best = { high, low, h, l };
      }
    }
    if (best) {
      return finish(
        best.high,
        best.low,
        `${best.h.name} — Joker Completes High Hand`,
        `Four natural cards and the joker complete the ${best.h.name} in the High Hand; the two remaining single cards play low.`,
        cards,
      );
    }
  }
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
    !hasBigger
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

  if (others.length === 6 && pairRanks.length === 2 && !hasBigger) {
    const [higherRank, lowerRank] = [...pairRanks].sort((a, b) => b - a);
    const higherPair = rankCounts.get(higherRank!)!;
    const lowerPair = rankCounts.get(lowerRank!)!;
    const singles = others
      .filter((card) => card.rank !== higherRank && card.rank !== lowerRank)
      .sort(byRankDesc);
    const jokerPairIsHigher = singles[0]!.rank > higherRank!;
    const low = jokerPairIsHigher ? [joker, singles[0]!] : higherPair;
    const high = without(cards, low);
    return finish(
      high,
      low,
      "Joker with Two Pairs — Highest Pair Low",
      jokerPairIsHigher
        ? "The joker pairs the highest singleton for the strongest Low Hand; the two natural pairs stay in the High Hand."
        : "The higher natural pair plays low; the joker turns the remaining pair into Three of a Kind in the High Hand.",
      cards,
    );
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
    if (a.trips.length) {
      const tripRank = a.trips[0]!;
      const trip = a.byRank.get(tripRank) ?? [];
      const low = rank > tripRank ? quad.slice(0, 2) : trip.slice(0, 2);
      return finish(
        without(s, low),
        low,
        "Four of a Kind + Three of a Kind — Higher Pair Low",
        rank > tripRank
          ? "The Four of a Kind makes the higher pair, so put two of those cards in the Low Hand; the remaining cards form a Full House in the High Hand."
          : "The Three of a Kind makes the higher pair, so put two of those cards in the Low Hand; the Four of a Kind stays in the High Hand.",
        cards,
      );
    }
    if (a.pairs.length) {
      const pair = a.byRank.get(a.pairs[0]!) ?? [];
      return finish(
        without(s, pair),
        pair,
        "Four of a Kind + One Pair — Pair Low",
        "Put the pair in the Low Hand and keep the Four of a Kind and single card in the High Hand.",
        cards,
      );
    }
    const hasAceOrKing = rest.some((card) => effRank(card) >= 13);
    const hasAceKingOrQueen = rest.some((card) => effRank(card) >= 12);
    const keepTogether =
      rank <= 5 ||
      (rank >= 9 && rank <= 11 && hasAceOrKing) ||
      (rank >= 6 && rank <= 8 && hasAceKingOrQueen);
    if (keepTogether) {
      return finish(
        [...quad, ...rest.slice(2, 3)],
        rest.slice(0, 2),
        `Four ${rankLabel(rank)}s — Keep Intact`,
        rank <= 6
          ? "Keep the Four of a Kind in the High Hand and place the two highest single cards in the Low Hand."
          : `The single cards include the required high card. Keep the Four of a Kind in the High Hand and place the two highest single cards in the Low Hand.`,
        cards,
      );
    }
    return finish(
      [...quad.slice(0, 2), ...rest.slice(0, 3)],
      quad.slice(2, 4),
      `Four ${rankLabel(rank)}s — Split into Pairs`,
      "Split the Four of a Kind: place one pair in the Low Hand and retain the other pair in the High Hand.",
      cards,
    );
  }

  const golden = pairLowCompleteHigh(cards);
  if (golden) return golden;

  // 两组三条
  if (a.trips.length === 2) {
    const hi = a.byRank.get(a.trips[0]!) ?? [];
    const lo = a.byRank.get(a.trips[1]!) ?? [];
    const rest = without(s, [...hi, ...lo]);
    return finish(
      [...lo, ...hi.slice(2, 3), ...rest.slice(0, 1)],
      hi.slice(0, 2),
      "Two Sets of Three of a Kind — Split the Higher Set",
      "Place a pair from the higher Three of a Kind in the Low Hand and retain the lower Three of a Kind in the High Hand.",
      cards,
    );
  }

  // 葫芦（三条 + 对子）
  if (a.trips.length === 1 && a.pairs.length >= 1) {
    const trip = a.byRank.get(a.trips[0]!) ?? [];
    const pair = a.byRank.get(a.pairs[0]!) ?? [];
    const rest = without(s, [...trip, ...pair]);
    const hasTwoPairs = a.pairs.length >= 2;
    return finish(
      [...trip, ...rest.slice(0, 2)],
      pair,
      hasTwoPairs ? "Full House with Two Pairs" : "Full House — Split",
      hasTwoPairs
        ? "Place the higher pair in the Low Hand and retain the Full House with the lower pair in the High Hand."
        : "Place the pair in the Low Hand and retain the Three of a Kind in the High Hand.",
      cards,
    );
  }

  // Two pair takes priority over a possible straight, flush, or straight
  // flush. House Way uses the normal two-pair strategy and breaks the made
  // five-card hand when necessary.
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
        "Two Pair — Standard House Way",
        "Apply the standard Two Pair House Way. Retain both pairs in the High Hand and place the two highest remaining single cards in the Low Hand. Any available Straight, Flush, or Straight Flush is disregarded for this determination.",
        cards,
      );
    }
    return finish(
      [...hiPair, ...rest.slice(0, 3)],
      loPair,
      "Two Pair — Standard House Way",
      "Apply the standard Two Pair House Way. Retain the higher pair in the High Hand and place the lower pair in the Low Hand. Any available Straight, Flush, or Straight Flush is disregarded for this determination.",
      cards,
    );
  }

  // 同花顺 / 同花 / 顺子
  if (a.trips.length === 0) {
    const made = keepMadeHandBack(cards, 4);
    if (made) {
      const h = evaluate5(made.high);
      const lowValue = evaluate2(made.low);
      const pairCanPlayLow = a.pairs.length === 1 && lowValue.cat === 1;
      const rule =
        a.pairs.length === 0
          ? `${h.name} — No Pair`
          : pairCanPlayLow
            ? `${h.name} — Pair in Low Hand`
            : `${h.name} — Pair Split`;
      const detail =
        a.pairs.length === 0
          ? `${h.name} in the High Hand; two highest single cards in the Low Hand.`
          : pairCanPlayLow
            ? `Pair and ${h.name}: pair in the Low Hand; ${h.name} in the High Hand.`
            : `Pair or ${h.name}: keep the ${h.name} in the High Hand; split the pair and place the strongest available cards in the Low Hand.`;
      return finish(
        made.high,
        made.low,
        rule,
        detail,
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
  return {
    same: ids(high) === ids(house.high) && ids(low) === ids(house.low),
    highValue: evaluate5(high),
    lowValue: evaluate2(low),
    legal: isLegalSplit(high, low),
  };
}

export interface RuleEntry {
  type: string;
  action: string;
}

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
      "Highest pair A, K, or Q: put the higher pair in the High Hand and the lower pair in the Low Hand. Highest pair J, 10, or 9: keep both pairs in the High Hand if a remaining single card is an A. Highest pair 8, 7, or 6: keep both pairs high if a remaining single card is an A or K. Highest pair 5, 4, or 3: keep both pairs high if a remaining single card is an A, K, or Q. When keeping both pairs high, put the highest and second-highest single cards in the Low Hand; otherwise split, with the higher pair high and lower pair low.",
  },
  {
    type: "Three Pairs",
    action: "The highest pair goes low; the other two pairs stay in the high hand.",
  },
  {
    type: "Three of a Kind",
    action:
      "One set remains in the High Hand, except three Aces or when a pair from the set can play low with a complete hand high. With two sets, split the higher Three of a Kind: place the pair in the Low Hand and retain the lower Three of a Kind in the High Hand.",
  },
  {
    type: "Straight / Flush / Straight Flush",
    action:
      "Determine the split according to pair composition: no pair; Pair OR Complete Hand; Pair AND Complete Hand; or two pairs governed by the standard Two Pair House Way.",
  },
  {
    type: "Full House",
    action:
      "With one pair, split the Full House. With two pairs, place the higher pair in the Low Hand and retain the Full House with the lower pair in the High Hand.",
  },
  {
    type: "Four of a Kind",
    action:
      "With a pair and a single card, put the pair low and keep the Four of a Kind high. With a Three of a Kind, put the higher possible pair low. With three single cards, use the rank-based split rules.",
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
    action:
      "With a natural Three of a Kind, a pair, and one single card, play the higher pair low. If the natural pair is higher, the joker joins the Three of a Kind to make Four of a Kind high. If the joker and single card make the higher pair, they play low and the natural Full House stays high. With two natural Three of a Kinds, take a pair from the higher set low and use the joker to make Four of a Kind from the lower set high.",
  },
  {
    type: "Four of a Kind",
    action:
      "With Four of a Kind, the joker, and two single cards, the joker plays low with the higher single card. With Four of a Kind, a natural pair, and the joker, the joker always stays high: put the higher possible pair low. Splitting the Four of a Kind leaves a Full House high; putting the natural pair low leaves Five of a Kind high.",
  },
  {
    type: "Straight / Flush / Straight Flush",
    action:
      "Use the five cases below to decide whether the joker completes the High Hand, pairs a Low Hand card, or stays with the remaining pair after breaking the complete hand.",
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
