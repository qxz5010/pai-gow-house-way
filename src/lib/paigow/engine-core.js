// Recovered from the verified production release to preserve all existing behavior.
// See MIGRATION.json for original Lovable export and source-history provenance.
const RANK_LABEL = {
  14: `A`,
  13: `K`,
  12: `Q`,
  11: `J`,
  10: `10`,
  9: `9`,
  8: `8`,
  7: `7`,
  6: `6`,
  5: `5`,
  4: `4`,
  3: `3`,
  2: `2`,
};
const SUIT_SYMBOL = {
  s: `♠`,
  h: `♥`,
  d: `♦`,
  c: `♣`,
  j: `★`,
};
const SUIT_NAME = {
  s: `Spades`,
  h: `Hearts`,
  d: `Diamonds`,
  c: `Clubs`,
  j: `Joker`,
};
function rankLabel(rank) {
  return RANK_LABEL[rank] ?? String(rank);
}
function isRed(card) {
  return card.suit === `h` || card.suit === `d`;
}
function cardLabel(card) {
  return card.suit === `j`
    ? `Joker`
    : `${rankLabel(card.rank)}${SUIT_SYMBOL[card.suit]}`;
}
function createDeck() {
  let e = [];
  for (let t of [`s`, `h`, `d`, `c`])
    for (let n = 2; n <= 14; n++)
      e.push({
        id: `${n}${t}`,
        rank: n,
        suit: t,
      });
  return (
    e.push({
      id: `joker`,
      rank: 0,
      suit: `j`,
    }),
    e
  );
}
function dealSpeedHands() {
  let e = Math.random() < 49 / 53 ? `Joker` : `Three of a Kind`;
  for (let t = 0; t < 250; t++) {
    let t = dealPracticeTable(`One Pair`).player,
      n = houseWay(t),
      r = [...t],
      i = [],
      a = [
        {
          type: `Flush`,
          highCategory: 5,
        },
        {
          type: `Straight`,
          highCategory: 4,
        },
        {
          type: e,
          highCategory: 3,
        },
        {
          type: `Two Pair`,
          highCategory: 2,
        },
        {
          type: `One Pair`,
          highCategory: 1,
        },
        {
          type: `High Card`,
          highCategory: 0,
        },
      ];
    for (let e of a) {
      let t = false;
      for (let n = 0; n < 40; n++) {
        let n;
        try {
          n = dealPracticeTable(e.type, r).player;
        } catch {
          break;
        }
        if (evaluate5(houseWay(n).high).cat === e.highCategory) {
          (i.push(n), r.push(...n), (t = true));
          break;
        }
      }
      if (!t) break;
    }
    if (i.length !== 6) continue;
    let o = i.map((e) => {
      let t = houseWay(e);
      return settle(t.high, t.low, n.high, n.low).outcome;
    });
    if (new Set(o).size === 3)
      return [t, ...shuffleCards(i).map((hand) => shuffleCards(hand))];
  }
  throw Error(`Could not deal six distinct Speed hands with mixed outcomes`);
}
const PRACTICE_HAND_TYPES = [
  `High Card`,
  `One Pair`,
  `Two Pair`,
  `Three Pairs`,
  `Three of a Kind`,
  `Straight`,
  `Flush`,
  `Full House`,
  `Four of a Kind`,
  `Straight Flush`,
  `Joker`,
];
const COMPLETE_HAND_SCENARIOS = [
  {
    type: `Straight`,
    caseName: `No Joker Complete: Straight / No Pair`,
    cards: `10s 11h 12d 13c 14s 7h 3d`,
  },
  {
    type: `Straight`,
    caseName: `No Joker Complete: Straight / Pair OR`,
    cards: `10s 11h 12d 13c 14s 14h 3d`,
  },
  {
    type: `Straight`,
    caseName: `No Joker Complete: Straight / Pair AND`,
    cards: `10s 11h 12d 13c 14s 3h 3d`,
  },
  {
    type: `Straight`,
    caseName: `No Joker Complete: Straight / Two Pair`,
    cards: `10s 11h 12d 13c 14s 10h 11d`,
  },
  {
    type: `Flush`,
    caseName: `No Joker Complete: Flush / No Pair`,
    cards: `2h 4h 6h 9h 13h 7s 11c`,
  },
  {
    type: `Flush`,
    caseName: `No Joker Complete: Flush / Pair OR`,
    cards: `2h 4h 6h 9h 13h 13s 11c`,
  },
  {
    type: `Flush`,
    caseName: `No Joker Complete: Flush / Pair AND`,
    cards: `2h 4h 6h 9h 13h 11s 11c`,
  },
  {
    type: `Flush`,
    caseName: `No Joker Complete: Flush / Two Pair`,
    cards: `2h 4h 6h 9h 13h 2s 4s`,
  },
  {
    type: `Straight Flush`,
    caseName: `No Joker Complete: Straight Flush / No Pair`,
    cards: `10h 11h 12h 13h 14h 3s 7c`,
  },
  {
    type: `Straight Flush`,
    caseName: `No Joker Complete: Straight Flush / Pair OR`,
    cards: `10h 11h 12h 13h 14h 13s 3c`,
  },
  {
    type: `Straight Flush`,
    caseName: `No Joker Complete: Straight Flush / Pair AND`,
    cards: `10h 11h 12h 13h 14h 3s 3c`,
  },
  {
    type: `Straight Flush`,
    caseName: `No Joker Complete: Straight Flush / Two Pair`,
    cards: `10h 11h 12h 13h 14h 10s 11s`,
  },
  {
    type: `Joker`,
    caseName: `Joker Complete: Straight / No Pair`,
    cards: `joker 10s 11h 12d 13c 7h 3d`,
  },
  {
    type: `Joker`,
    caseName: `Joker Complete: Straight / Pair Cannot Keep Both`,
    cards: `joker 10s 11h 12d 13c 13s 3h`,
  },
  {
    type: `Joker`,
    caseName: `Joker Complete: Straight / Pair Can Keep Both`,
    cards: `joker 10s 11h 12d 13c 3s 3h`,
  },
  {
    type: `Joker`,
    caseName: `Joker Complete: Straight / Two Pair`,
    cards: `joker 10s 10h 11d 11c 12s 13h`,
  },
  {
    type: `Joker`,
    caseName: `Joker Complete: Straight / Three of a Kind`,
    cards: `joker 10s 10h 10d 11c 12s 13h`,
  },
  {
    type: `Joker`,
    caseName: `Joker Complete: Flush / No Pair`,
    cards: `joker 2h 4h 6h 9h 13s 11c`,
  },
  {
    type: `Joker`,
    caseName: `Joker Complete: Flush / Pair Cannot Keep Both`,
    cards: `joker 2h 4h 6h 9h 9s 13c`,
  },
  {
    type: `Joker`,
    caseName: `Joker Complete: Flush / Pair Can Keep Both`,
    cards: `joker 2h 4h 6h 9h 13s 13d`,
  },
  {
    type: `Joker`,
    caseName: `Joker Complete: Flush / Two Pair`,
    cards: `joker 2h 2s 4h 4s 6h 9h`,
  },
  {
    type: `Joker`,
    caseName: `Joker Complete: Flush / Three of a Kind`,
    cards: `joker 2h 2s 2d 4h 6h 9h`,
  },
  {
    type: `Joker`,
    caseName: `Joker Complete: Straight Flush / No Pair`,
    cards: `joker 10h 11h 12h 13h 3s 7c`,
  },
  {
    type: `Joker`,
    caseName: `Joker Complete: Straight Flush / Pair Cannot Keep Both`,
    cards: `joker 10h 11h 12h 13h 13s 3c`,
  },
  {
    type: `Joker`,
    caseName: `Joker Complete: Straight Flush / Pair Can Keep Both`,
    cards: `joker 10h 11h 12h 13h 3s 3d`,
  },
  {
    type: `Joker`,
    caseName: `Joker Complete: Straight Flush / Two Pair`,
    cards: `joker 10h 10s 11h 11s 12h 13h`,
  },
  {
    type: `Joker`,
    caseName: `Joker Complete: Straight Flush / Three of a Kind`,
    cards: `joker 10h 10s 10d 11h 12h 13h`,
  },
];
const NATURAL_COMPLETE_WITH_JOKER = {
  Straight: `joker 10s 11h 12d 13c 14s 3h`,
  Flush: `joker 2h 4h 6h 9h 13h 11c`,
  "Straight Flush": `joker 10h 11h 12h 13h 14h 3s`,
};
const PRACTICE_SCENARIOS = [
  {
    type: `High Card`,
    caseName: `No Joker: High Card`,
    cards: `14s 13h 11d 9c 7s 4h 2d`,
  },
  {
    type: `One Pair`,
    caseName: `No Joker: One Pair`,
    cards: `10s 10h 14d 12c 8s 5h 2d`,
  },
  {
    type: `Two Pair`,
    caseName: `No Joker: Two Pair A-K-Q`,
    cards: `14s 14h 9s 9h 13d 7c 3s`,
  },
  {
    type: `Two Pair`,
    caseName: `No Joker: Two Pair J-10-9`,
    cards: `11s 11h 8s 8h 14d 5c 2s`,
  },
  {
    type: `Two Pair`,
    caseName: `No Joker: Two Pair 8-7-6`,
    cards: `8s 8h 5s 5h 13d 4c 2s`,
  },
  {
    type: `Two Pair`,
    caseName: `No Joker: Two Pair 5-4-3`,
    cards: `5s 5h 2s 2h 12d 9c 7s`,
  },
  {
    type: `Three Pairs`,
    caseName: `No Joker: Three Pairs`,
    cards: `14s 14h 9s 9h 4s 4h 2d`,
  },
  {
    type: `Three of a Kind`,
    caseName: `No Joker: One Three of a Kind`,
    cards: `13s 13h 13d 14c 9s 6h 2d`,
  },
  {
    type: `Three of a Kind`,
    caseName: `No Joker: Two Three of a Kinds`,
    cards: `14s 14h 14d 9s 9h 9d 2c`,
  },
  {
    type: `Full House`,
    caseName: `No Joker: Full House with One Pair`,
    cards: `13s 13h 13d 8s 8h 5c 2d`,
  },
  {
    type: `Full House`,
    caseName: `No Joker: Full House with Two Pairs`,
    cards: `13s 13h 13d 8s 8h 5s 5h`,
  },
  {
    type: `Four of a Kind`,
    caseName: `No Joker: Four A-K-Q`,
    cards: `14s 14h 14d 14c 10s 7h 3d`,
  },
  {
    type: `Four of a Kind`,
    caseName: `No Joker: Four J-10-9 kept`,
    cards: `10s 10h 10d 10c 14s 7h 3d`,
  },
  {
    type: `Four of a Kind`,
    caseName: `No Joker: Four J-10-9 split`,
    cards: `10s 10h 10d 10c 12s 7h 3d`,
  },
  {
    type: `Four of a Kind`,
    caseName: `No Joker: Four 8-7-6 kept`,
    cards: `7s 7h 7d 7c 12s 10h 3d`,
  },
  {
    type: `Four of a Kind`,
    caseName: `No Joker: Four 8-7-6 split`,
    cards: `7s 7h 7d 7c 11s 10h 3d`,
  },
  {
    type: `Four of a Kind`,
    caseName: `No Joker: Four 5 or lower`,
    cards: `5s 5h 5d 5c 14s 7h 3d`,
  },
  {
    type: `Four of a Kind`,
    caseName: `No Joker: Four plus Pair`,
    cards: `9s 9h 9d 9c 14s 14h 3d`,
  },
  {
    type: `Four of a Kind`,
    caseName: `No Joker: Four plus Three, higher pair from three`,
    cards: `9s 9h 9d 9c 13s 13h 13d`,
  },
  {
    type: `Four of a Kind`,
    caseName: `No Joker: Four plus Three, higher pair from four`,
    cards: `13s 13h 13d 13c 9s 9h 9d`,
  },
  {
    type: `Joker`,
    caseName: `Joker: High Card`,
    cards: `joker 14s 12h 10d 7c 5s 3h`,
  },
  {
    type: `Joker`,
    caseName: `Joker: One Pair`,
    cards: `joker 10s 10h 14d 12c 7s 3h`,
  },
  {
    type: `Joker`,
    caseName: `Joker: Two Pair`,
    cards: `joker 10s 10h 7s 7h 14d 3c`,
  },
  {
    type: `Joker`,
    caseName: `Joker: Three Pairs`,
    cards: `joker 14s 14h 9s 9h 3s 3h`,
  },
  {
    type: `Joker`,
    caseName: `Joker: AAA plus Three Singles`,
    cards: `joker 14s 14h 14d 10c 7s 3h`,
  },
  {
    type: `Joker`,
    caseName: `Joker: KKK or lower plus Three Singles`,
    cards: `joker 13s 13h 13d 14c 7s 3h`,
  },
  {
    type: `Joker`,
    caseName: `Joker: Two Three of a Kinds`,
    cards: `joker 14s 14h 14d 9s 9h 9d`,
  },
  {
    type: `Joker`,
    caseName: `Joker: Full House, Joker pair higher`,
    cards: `joker 13s 13h 13d 8s 8h 14c`,
  },
  {
    type: `Joker`,
    caseName: `Joker: Full House, natural pair higher`,
    cards: `joker 8s 8h 8d 13s 13h 2c`,
  },
  {
    type: `Joker`,
    caseName: `Joker: Four plus Two Singles`,
    cards: `joker 9s 9h 9d 9c 14s 3h`,
  },
  {
    type: `Joker`,
    caseName: `Joker: Four plus Pair, natural pair higher`,
    cards: `joker 9s 9h 9d 9c 14s 14h`,
  },
  {
    type: `Joker`,
    caseName: `Joker: Four plus Pair, four higher`,
    cards: `joker 14s 14h 14d 14c 9s 9h`,
  },
  ...COMPLETE_HAND_SCENARIOS,
];
function shuffleCards(items) {
  let t = [...items];
  for (let e = t.length - 1; e > 0; e--) {
    let n = Math.floor(Math.random() * (e + 1));
    [t[e], t[n]] = [t[n], t[e]];
  }
  return t;
}
function accuracyQuestionTypes() {
  let e = PRACTICE_HAND_TYPES.filter(
      (e) =>
        e !== `Joker` &&
        e !== `Straight` &&
        e !== `Flush` &&
        e !== `Straight Flush`,
    ),
    t = [...PRACTICE_SCENARIOS],
    n = COMPLETE_HAND_SCENARIOS.filter((e) => e.type !== `Joker`),
    r = COMPLETE_HAND_SCENARIOS.filter((e) => e.type === `Joker`);
  t.push(...n);
  let i = r.filter((e) => e.caseName?.endsWith(`/ No Pair`));
  for (
    t.push(
      ...i.map((e) => ({
        ...e,
        cards:
          NATURAL_COMPLETE_WITH_JOKER[
            e.caseName.split(`: `)[1].split(` / `)[0]
          ],
      })),
    ),
      t.push(...shuffleCards(r.filter((e) => !i.includes(e))).slice(0, 10));
    t.length < 100;
  )
    t.push(
      ...shuffleCards(e)
        .slice(0, 100 - t.length)
        .map((e) => ({
          type: e,
        })),
    );
  return shuffleCards(t);
}
function practiceType(cards) {
  if (cards.some((e) => e.suit === `j`)) return `Joker`;
  let t = houseWay(cards).rule;
  return t.startsWith(`Four `)
    ? `Four of a Kind`
    : t.startsWith(`Two Sets`) || t.startsWith(`Full House`)
      ? `Full House`
      : t.startsWith(`Two Pair`)
        ? `Two Pair`
        : t.startsWith(`Three pairs`)
          ? `Three Pairs`
          : t.includes(`Straight Flush`)
            ? `Straight Flush`
            : t.includes(`Flush`)
              ? `Flush`
              : t.includes(`Straight`)
                ? `Straight`
                : t.startsWith(`Trip `)
                  ? `Three of a Kind`
                  : t.startsWith(`Pair `)
                    ? `One Pair`
                    : t.startsWith(`High Card`)
                      ? `High Card`
                      : null;
}
function practiceCandidate(type, available) {
  let n = new Map();
  for (let e of available) n.set(e.rank, [...(n.get(e.rank) ?? []), e]);
  let r = type === `Joker` ? available.find((e) => e.suit === `j`) : void 0;
  if (type === `Joker` && !r) return null;
  if (type === `Straight` || type === `Straight Flush`) {
    let r = shuffleCards([2, 3, 4, 5, 6, 7, 8, 9, 10]);
    for (let i of r) {
      let r = Array.from(
          {
            length: 5,
          },
          (e, t) => i + t,
        ),
        a =
          type === `Straight Flush`
            ? shuffleCards([`s`, `h`, `d`, `c`])
            : [null];
      for (let e of a) {
        let i = r.map((t) =>
          shuffleCards(n.get(t) ?? []).find((t) => !e || t.suit === e),
        );
        if (i.some((e) => !e)) continue;
        let a = i,
          o = new Set(a.map((e) => e.id)),
          s = shuffleCards(
            available.filter((e) => e.suit !== `j` && !o.has(e.id)),
          ).slice(0, 2);
        if (s.length === 2) return [...a, ...s];
      }
    }
    return null;
  }
  if (type === `Flush`) {
    for (let e of shuffleCards([`s`, `h`, `d`, `c`])) {
      let n = shuffleCards(available.filter((t) => t.suit === e)).slice(0, 5),
        r = shuffleCards(
          available.filter((t) => t.suit !== e && t.suit !== `j`),
        ).slice(0, 2);
      if (n.length === 5 && r.length === 2) return [...n, ...r];
    }
    return null;
  }
  let i =
      type === `Joker`
        ? shuffleCards([
            [1, 1, 1, 1, 1, 1],
            [2, 1, 1, 1, 1],
            [2, 2, 1, 1],
            [2, 2, 2],
            [3, 1, 1, 1],
            [3, 2, 1],
            [3, 3],
            [4, 1, 1],
            [4, 2],
          ])[0]
        : type === `High Card`
          ? [1, 1, 1, 1, 1, 1, 1]
          : type === `One Pair`
            ? [2, 1, 1, 1, 1, 1]
            : type === `Two Pair`
              ? [2, 2, 1, 1, 1]
              : type === `Three Pairs`
                ? [2, 2, 2, 1]
                : type === `Three of a Kind`
                  ? [3, 1, 1, 1, 1]
                  : type === `Full House`
                    ? [3, 2, 1, 1]
                    : type === `Four of a Kind`
                      ? shuffleCards([
                          [4, 1, 1, 1],
                          [4, 2, 1],
                          [4, 3],
                        ])[0]
                      : [4, 1, 1, 1],
    a = [],
    o = shuffleCards(
      Array.from(
        {
          length: 13,
        },
        (e, t) => t + 2,
      ),
    );
  for (let e of i) {
    let t = o.findIndex((t) => (n.get(t)?.length ?? 0) >= e);
    if (t === -1) return null;
    let r = o.splice(t, 1)[0];
    a.push(...shuffleCards(n.get(r)).slice(0, e));
  }
  return r ? [r, ...a] : a;
}
function dealPracticeTable(type, fixedDealer) {
  let n =
      typeof type == `string`
        ? {
            type: type,
          }
        : type,
    r = n.type,
    i = new Set(fixedDealer?.map((e) => e.id) ?? []),
    a = createDeck().filter((e) => !i.has(e.id));
  if (n.cards) {
    let e = shuffleCards([`s`, `h`, `d`, `c`]),
      i = new Map([`s`, `h`, `d`, `c`].map((t, n) => [t, e[n]])),
      o = n.cards
        .split(` `)
        .map((e) =>
          e === `joker` ? e : `${e.slice(0, -1)}${i.get(e.slice(-1))}`,
        ),
      s = o.map((e) => a.find((t) => t.id === e));
    if (s.length !== 7 || s.some((e) => !e) || new Set(o).size !== 7)
      throw Error(`Invalid Accuracy case: ${n.caseName ?? r}`);
    let c = new Set(o),
      l =
        fixedDealer ?? shuffleCards(a.filter((e) => !c.has(e.id))).slice(0, 7);
    return {
      player: s.sort((e, t) => effRank(t) - effRank(e)),
      dealer: [...l].sort((e, t) => effRank(t) - effRank(e)),
    };
  }
  for (let e = 0; e < 500; e++) {
    let e = practiceCandidate(r, a);
    if (!e || practiceType(e) !== r) continue;
    let n = e.sort((e, t) => effRank(t) - effRank(e)),
      i = new Set(n.map((e) => e.id));
    return {
      player: n,
      dealer: [
        ...(fixedDealer ??
          shuffleCards(a.filter((e) => !i.has(e.id))).slice(0, 7)),
      ].sort((e, t) => effRank(t) - effRank(e)),
    };
  }
  throw Error(`Could not deal practice hand: ${r}`);
}
function effRank(card) {
  return card.suit === `j` ? 14 : card.rank;
}
const FIVE_CAT_NAME = {
  9: `Five of a Kind`,
  8: `Straight Flush`,
  7: `Four of a Kind`,
  6: `Full House`,
  5: `Flush`,
  4: `Straight`,
  3: `Three of a Kind`,
  2: `Two Pair`,
  1: `One Pair`,
  0: `High Card`,
};
function catName(cat) {
  return FIVE_CAT_NAME[cat] ?? `Hand`;
}
function compareValue(a, b) {
  if (a.cat !== b.cat) return a.cat - b.cat;
  let n = Math.max(a.tie.length, b.tie.length);
  for (let r = 0; r < n; r++) {
    let n = (a.tie[r] ?? 0) - (b.tie[r] ?? 0);
    if (n !== 0) return n;
  }
  return 0;
}
function evaluatePlain5(cards) {
  let t = cards.map((e) => e.rank).sort((e, t) => t - e),
    n = cards.map((e) => e.suit),
    r = new Map();
  for (let e of t) r.set(e, (r.get(e) ?? 0) + 1);
  let i = [...r.entries()].sort((e, t) => t[1] - e[1] || t[0] - e[0]),
    a = i[0],
    o = n.every((e) => e === n[0]),
    s = [...new Set(t)].sort((e, t) => t - e),
    c = 0;
  return (
    s.length === 5 &&
      (s[0] - s[4] === 4
        ? (c = s[0])
        : s[0] === 14 && s[1] === 5 && s[4] === 2 && (c = 13.5)),
    a[1] === 5
      ? {
          cat: 9,
          tie: [a[0]],
          name: catName(9),
        }
      : c && o
        ? {
            cat: 8,
            tie: [c],
            name: catName(8),
          }
        : a[1] === 4
          ? {
              cat: 7,
              tie: [a[0], i[1][0]],
              name: catName(7),
            }
          : a[1] === 3 && i[1]?.[1] === 2
            ? {
                cat: 6,
                tie: [a[0], i[1][0]],
                name: catName(6),
              }
            : o
              ? {
                  cat: 5,
                  tie: s,
                  name: catName(5),
                }
              : c
                ? {
                    cat: 4,
                    tie: [c],
                    name: catName(4),
                  }
                : a[1] === 3
                  ? {
                      cat: 3,
                      tie: [a[0], ...i.slice(1).map((e) => e[0])],
                      name: catName(3),
                    }
                  : a[1] === 2 && i[1]?.[1] === 2
                    ? {
                        cat: 2,
                        tie: [a[0], i[1][0], i[2][0]],
                        name: catName(2),
                      }
                    : a[1] === 2
                      ? {
                          cat: 1,
                          tie: [a[0], ...i.slice(1).map((e) => e[0])],
                          name: catName(1),
                        }
                      : {
                          cat: 0,
                          tie: s,
                          name: catName(0),
                        }
  );
}
function evaluate5(cards) {
  let t = cards.findIndex((e) => e.suit === `j`);
  if (t === -1) return evaluatePlain5(cards);
  let n = cards.filter((e, n) => n !== t),
    r = null,
    i = createDeck().filter((e) => e.suit !== `j`);
  for (let e of i) {
    let t = evaluatePlain5([...n, e]);
    (!r || compareValue(t, r) > 0) && (r = t);
  }
  return (
    r ??
    evaluatePlain5([
      ...n,
      {
        id: `14s`,
        rank: 14,
        suit: `s`,
      },
    ])
  );
}
function evaluate2(cards) {
  if (cards.length === 2 && cards.some((e) => e.suit === `j`)) {
    let t = cards.find((e) => e.suit !== `j`),
      n = t ? t.rank : 14;
    return {
      cat: 1,
      tie: [n, n],
      name: `Pair of ${rankLabel(n)}s`,
    };
  }
  let t = cards.map(effRank).sort((e, t) => t - e),
    n = t[0] ?? 0,
    r = t[1] ?? 0;
  return n === r
    ? {
        cat: 1,
        tie: t,
        name: `Pair of ${rankLabel(n)}s`,
      }
    : {
        cat: 0,
        tie: t,
        name: `${rankLabel(n)} / ${rankLabel(r)} High`,
      };
}
function isLegalSplit(high, low) {
  if (high.length !== 5 || low.length !== 2) return false;
  let n = evaluate5(high),
    r = evaluate2(low);
  if (n.cat > 1) return true;
  if (n.cat !== r.cat) return n.cat > r.cat;
  let i = high.map(effRank).sort((e, t) => t - e),
    a = n.cat === 1 ? n.tie[0] : i[0],
    o = r.tie[0];
  return a === o
    ? (n.cat === 1 && r.cat === 1) ||
        (n.cat === 1 ? n.tie[1] : i[1]) >= (r.tie[1] ?? 0)
    : a > o;
}
function combos2(cards) {
  let t = [];
  for (let n = 0; n < cards.length; n++)
    for (let r = n + 1; r < cards.length; r++) {
      let i = [cards[n], cards[r]],
        a = cards.filter((e, t) => t !== n && t !== r);
      t.push([a, i]);
    }
  return t;
}
function bestLegal(cards) {
  let t = null;
  for (let [n, r] of combos2(cards)) {
    if (!isLegalSplit(n, r)) continue;
    let e = evaluate2(r),
      i = evaluate5(n),
      a = t ? compareValue(e, t.l) : 1;
    (!t || a > 0 || (a === 0 && compareValue(i, t.h) > 0)) &&
      (t = {
        high: n,
        low: r,
        l: e,
        h: i,
      });
  }
  if (!t) {
    let t = [...cards].sort((e, t) => effRank(t) - effRank(e));
    return {
      high: t.slice(0, 5),
      low: t.slice(5),
    };
  }
  return {
    high: t.high,
    low: t.low,
  };
}
function keepMadeHandBack(cards, minCat) {
  let best = null;
  for (const [high, low] of combos2(cards)) {
    const highValue = evaluate5(high);
    if (highValue.cat < minCat || !isLegalSplit(high, low)) continue;
    const lowValue = evaluate2(low);
    const lowDiff = best ? compareValue(lowValue, best.l) : 1;
    if (
      !best ||
      lowDiff > 0 ||
      (lowDiff === 0 && compareValue(highValue, best.h) > 0)
    ) {
      best = {
        high,
        low,
        h: highValue,
        l: lowValue,
      };
    }
  }
  return best;
}
function analyze(cards) {
  let t = [...cards].sort((e, t) => effRank(t) - effRank(e)),
    n = new Map();
  for (let e of t) {
    let t = effRank(e);
    n.set(t, [...(n.get(t) ?? []), e]);
  }
  let r = [],
    i = [],
    a = [],
    o = [];
  for (let [e, t] of n)
    (t.length === 2 && r.push(e),
      t.length === 3 && i.push(e),
      t.length === 4 && a.push(e),
      t.length >= 5 && o.push(e));
  return (
    r.sort((e, t) => t - e),
    i.sort((e, t) => t - e),
    {
      sorted: t,
      pairs: r,
      trips: i,
      quads: a,
      quints: o,
      byRank: n,
    }
  );
}
function without(cards, remove) {
  let n = new Set(remove.map((e) => e.id));
  return cards.filter((e) => !n.has(e.id));
}
const byRankDesc = (e, t) => effRank(t) - effRank(e);
function usesOriginalCardsOnce(high, low, cards) {
  const split = [...high, ...low];
  const ids = list => list.map(card => card.id).sort().join(",");
  return high.length === 5 && low.length === 2 && cards.length === 7 &&
    new Set(split.map(card => card.id)).size === 7 && ids(split) === ids(cards);
}
function finish(high, low, rule, detail, all) {
  if (usesOriginalCardsOnce(high, low, all) && isLegalSplit(high, low))
    return {
      high: [...high].sort(byRankDesc),
      low: [...low].sort(byRankDesc),
      rule: rule,
      detail: detail,
    };
  let a = bestLegal(all);
  return {
    high: [...a.high].sort(byRankDesc),
    low: [...a.low].sort(byRankDesc),
    rule: `Best legal split`,
    detail: `No fixed house rule covers this hand, so the split maximizes the low hand while keeping the high hand at least as strong.`,
  };
}
function pairLowCompleteHigh(cards) {
  let t = null;
  for (let [n, r] of combos2(cards)) {
    let e = evaluate2(r);
    if (e.cat !== 1) continue;
    let i = evaluate5(n);
    i.cat < 4 ||
      ((!t ||
        compareValue(e, t.l) > 0 ||
        (compareValue(e, t.l) === 0 && compareValue(i, t.h) > 0)) &&
        (t = {
          high: n,
          low: r,
          h: i,
          l: e,
        }));
  }
  return t
    ? finish(
        t.high,
        t.low,
        `${t.h.name} — Pair in Low Hand`,
        `Golden Rule: play the ${t.l.name} in the Low Hand and keep the complete ${t.h.name} in the High Hand.`,
        cards,
      )
    : null;
}
function houseWay(cards) {
  let t = cards.findIndex((e) => e.suit === `j`);
  if (t === -1) return houseWayPlain(cards);
  let n = cards[t],
    r = cards.filter((e, n) => n !== t),
    i = new Map();
  for (let e of r) i.set(e.rank, [...(i.get(e.rank) ?? []), e]);
  let a = [...i.values()].find((e) => e.length === 4),
    o = [...i.values()].find((e) => e.length === 2);
  if (a && o) {
    let t = a[0].rank > o[0].rank,
      n = t ? a.slice(0, 2) : o;
    return finish(
      without(cards, n),
      n,
      `Four of a Kind + Pair + Joker — Higher Pair Low`,
      t
        ? `Split the higher Four of a Kind and put one pair low. The remaining pair, natural pair, and joker make a Full House in the High Hand.`
        : `The higher natural pair plays low. Keep the Four of a Kind with the joker in the High Hand as Five of a Kind.`,
      cards,
    );
  }
  let s = [...i.values()]
    .filter((e) => e.length === 1)
    .map((e) => e[0])
    .sort(byRankDesc);
  if (a && s.length === 2) {
    let t = [n, s[0]];
    return finish(
      without(cards, t),
      t,
      `Four of a Kind + Joker — Higher Singleton Low`,
      `The joker always plays low with the higher single card. Keep all four matching cards and the lower single card in the High Hand.`,
      cards,
    );
  }
  let c = [...i.values()]
    .filter((e) => e.length === 3)
    .sort((e, t) => t[0].rank - e[0].rank);
  if (c.length === 2) {
    let t = c[0].slice(0, 2);
    return finish(
      without(cards, t),
      t,
      `Two Three of a Kinds + Joker — Higher Pair Low`,
      `Take a pair from the higher Three of a Kind for the Low Hand. The joker joins the lower Three of a Kind to make Four of a Kind in the High Hand.`,
      cards,
    );
  }
  let l = [...i.values()].find((e) => e.length === 3),
    d = [...i.values()].find((e) => e.length === 2),
    f = [...i.values()].find((e) => e.length === 1)?.[0];
  if (l && d && f) {
    let t = f.rank > d[0].rank,
      r = t ? [n, f] : d;
    return finish(
      without(cards, r),
      r,
      `Full House + Joker — Highest Pair Low`,
      t
        ? `The joker pairs the higher single card in the Low Hand, leaving the natural Full House in the High Hand.`
        : `The natural pair is higher and plays low; the joker joins the Three of a Kind to make Four of a Kind in the High Hand.`,
      cards,
    );
  }
  if (
    d &&
    [...i.values()].filter((e) => e.length === 2).length === 1 &&
    c.length === 0 &&
    !a
  ) {
    let t = without(cards, d);
    if (evaluate5(t).cat >= 4)
      return finish(
        t,
        d,
        `Complete Hand + Natural Pair — Pair Low`,
        `Keep the natural pair in the Low Hand and the complete hand in the High Hand.`,
        cards,
      );
  }
  if (l && s.length === 3) {
    let t = pairLowCompleteHigh(cards);
    if (t) return t;
    if (l[0].rank === 14) {
      let t = [l[0], n];
      return finish(
        without(cards, t),
        t,
        `Three Aces + Joker — Ace and Joker Low`,
        `Split three Aces: put one Ace with the joker in the Low Hand. Keep the other two Aces and all three single cards in the High Hand.`,
        cards,
      );
    }
    let r = [n, s[0]];
    return finish(
      without(cards, r),
      r,
      `Three of a Kind + Joker — Keep the Set High`,
      `Keep the natural Three of a Kind in the High Hand. Pair the joker with the highest single card in the Low Hand.`,
      cards,
    );
  }
  let p = new Set(r.map((e) => e.rank)),
    ee =
      [...p].some((e) => [0, 1, 2, 3, 4].every((t) => p.has(e + t))) ||
      (p.has(14) && [2, 3, 4, 5].every((e) => p.has(e))),
    m = new Map();
  for (let e of r) m.set(e.suit, (m.get(e.suit) ?? 0) + 1);
  let h = [...m.values()].some((e) => e >= 5);
  if (r.length === 6 && p.size === 6) {
    let t = null;
    for (let e of r) {
      let i = without(r, [e]),
        a = evaluate5(i);
      if (a.cat !== 4 && a.cat !== 5 && a.cat !== 8) continue;
      let o = [n, e],
        s = evaluate2(o);
      (!t ||
        compareValue(s, t.l) > 0 ||
        (compareValue(s, t.l) === 0 && compareValue(a, t.h) > 0)) &&
        (t = {
          high: i,
          low: o,
          h: a,
          l: s,
        });
    }
    if (t)
      return finish(
        t.high,
        t.low,
        `${t.h.name} — Joker Pair Low`,
        `Five natural cards make the complete High Hand; the joker pairs the remaining single card in the Low Hand.`,
        cards,
      );
  }
  if (r.length === 6 && p.size === 6) {
    let t = null;
    for (let [n, r] of combos2(cards)) {
      if (!n.some((e) => e.suit === `j`)) continue;
      let e = evaluate5(n);
      if (e.cat !== 4 && e.cat !== 5 && e.cat !== 8) continue;
      let i = evaluate2(r);
      (!t ||
        compareValue(e, t.h) > 0 ||
        (compareValue(e, t.h) === 0 && compareValue(i, t.l) > 0)) &&
        (t = {
          high: n,
          low: r,
          h: e,
          l: i,
        });
    }
    if (t)
      return finish(
        t.high,
        t.low,
        `${t.h.name} — Joker Completes High Hand`,
        `Four natural cards and the joker complete the ${t.h.name} in the High Hand; the two remaining single cards play low.`,
        cards,
      );
  }
  if (r.length === 6 && p.size === 6 && !ee && !h) {
    let e = [...r].sort(byRankDesc),
      t = [e[0], e[2]],
      i = [n, e[1], e[3], e[4], e[5]];
    if (isLegalSplit(i, t))
      return {
        high: [...i].sort(byRankDesc),
        low: [...t].sort(byRankDesc),
        rule: `Joker with six singletons`,
        detail: `With the joker and six singletons, the largest and third-largest cards play in the low hand, and the joker pairs the second-largest card in the high hand.`,
      };
  }
  let g = new Map();
  for (let e of r) {
    let t = g.get(e.rank) ?? [];
    (t.push(e), g.set(e.rank, t));
  }
  let _ = [...g.entries()].filter(([, e]) => e.length === 2).map(([e]) => e),
    v = [...g.values()].some((e) => e.length >= 3);
  if (r.length === 6 && _.length === 1 && !v) {
    let e = _[0],
      t = g.get(e),
      i = r.filter((t) => t.rank !== e).sort(byRankDesc),
      a = i[0],
      o = [n, a],
      s = a.rank,
      c = i.slice(1),
      l = s > e ? t : o,
      u = [...(s > e ? o : t), ...c.slice(0, 3)],
      d = l;
    if (u.length === 5 && d.length === 2 && isLegalSplit(u, d))
      return {
        high: [...u].sort(byRankDesc),
        low: [...d].sort(byRankDesc),
        rule: `Joker with one pair`,
        detail: `The joker pairs the highest singleton, the smaller pair plays in the low hand and the bigger pair stays in the high hand.`,
      };
  }
  if (r.length === 6 && _.length === 2 && !v) {
    let [t, i] = [..._].sort((e, t) => t - e),
      a = g.get(t);
    g.get(i);
    let o = r.filter((e) => e.rank !== t && e.rank !== i).sort(byRankDesc),
      s = o[0].rank > t,
      c = s ? [n, o[0]] : a;
    return finish(
      without(cards, c),
      c,
      `Joker with Two Pairs — Highest Pair Low`,
      s
        ? `The joker pairs the highest singleton for the strongest Low Hand; the two natural pairs stay in the High Hand.`
        : `The higher natural pair plays low; the joker turns the remaining pair into Three of a Kind in the High Hand.`,
      cards,
    );
  }
  let y = pairLowCompleteHigh(cards);
  if (y) return y;
  let b = createDeck().filter(
      (e) => e.suit !== `j` && !r.some((t) => t.id === e.id),
    ),
    x = null;
  for (let e of b) {
    let t = houseWayPlain([...r, e]),
      i = (t) => t.map((t) => (t.id === e.id ? n : t)),
      a = {
        ...t,
        high: i(t.high),
        low: i(t.low),
      };
    if (!isLegalSplit(a.high, a.low)) continue;
    let o = evaluate5(a.high),
      s = evaluate2(a.low),
      c = x ? compareValue(o, x.h) : 1;
    (!x || c > 0 || (c === 0 && compareValue(s, x.l) > 0)) &&
      (x = {
        split: a,
        h: o,
        l: s,
      });
  }
  if (x) return x.split;
  let S = bestLegal(cards);
  return {
    high: [...S.high].sort(byRankDesc),
    low: [...S.low].sort(byRankDesc),
    rule: `Best legal split`,
    detail: `The joker plays as any card here, so the split maximizes the low hand while keeping the high hand at least as strong.`,
  };
}
function houseWayPlain(cards) {
  let t = analyze(cards),
    n = t.sorted;
  if (t.quints.length) {
    let r = t.byRank.get(14) ?? [],
      i = without(n, r);
    return finish(
      [...r.slice(0, 3), ...i.slice(0, 2)],
      r.slice(3, 5),
      `Five Aces: split them`,
      `Three aces stay in the high hand and two go low — both hands stay monster-strong, better than parking all five in back.`,
      cards,
    );
  }
  if (t.quads.length) {
    let r = t.quads[0],
      i = t.byRank.get(r) ?? [],
      a = without(n, i);
    if (t.trips.length) {
      let a = t.trips[0],
        o = t.byRank.get(a) ?? [],
        s = r > a ? i.slice(0, 2) : o.slice(0, 2);
      return finish(
        without(n, s),
        s,
        `Four of a Kind + Three of a Kind — Higher Pair Low`,
        r > a
          ? `The Four of a Kind makes the higher pair, so put two of those cards in the Low Hand; the remaining cards form a Full House in the High Hand.`
          : `The Three of a Kind makes the higher pair, so put two of those cards in the Low Hand; the Four of a Kind stays in the High Hand.`,
        cards,
      );
    }
    if (t.pairs.length) {
      let r = t.byRank.get(t.pairs[0]) ?? [];
      return finish(
        without(n, r),
        r,
        `Four of a Kind + One Pair — Pair Low`,
        `Put the pair in the Low Hand and keep the Four of a Kind and single card in the High Hand.`,
        cards,
      );
    }
    let o = a.some((e) => effRank(e) >= 13),
      c = a.some((e) => effRank(e) >= 12);
    return r <= 5 || (r >= 9 && r <= 11 && o) || (r >= 6 && r <= 8 && c)
      ? finish(
          [...i, ...a.slice(2, 3)],
          a.slice(0, 2),
          `Four ${rankLabel(r)}s — Keep Intact`,
          r <= 6
            ? `Keep the Four of a Kind in the High Hand and place the two highest single cards in the Low Hand.`
            : `The single cards include the required high card. Keep the Four of a Kind in the High Hand and place the two highest single cards in the Low Hand.`,
          cards,
        )
      : finish(
          [...i.slice(0, 2), ...a.slice(0, 3)],
          i.slice(2, 4),
          `Four ${rankLabel(r)}s — Split into Pairs`,
          `Split the Four of a Kind: place one pair in the Low Hand and retain the other pair in the High Hand.`,
          cards,
        );
  }
  if (t.trips.length === 2) {
    let r = t.byRank.get(t.trips[0]) ?? [],
      i = t.byRank.get(t.trips[1]) ?? [],
      a = without(n, [...r, ...i]);
    return finish(
      [...i, ...r.slice(2, 3), ...a.slice(0, 1)],
      r.slice(0, 2),
      `Two Sets of Three of a Kind — Split the Higher Set`,
      `Place a pair from the higher Three of a Kind in the Low Hand and retain the lower Three of a Kind in the High Hand.`,
      cards,
    );
  }
  if (t.trips.length === 1 && t.pairs.length >= 1) {
    let r = t.byRank.get(t.trips[0]) ?? [],
      i = t.byRank.get(t.pairs[0]) ?? [],
      a = without(n, [...r, ...i]),
      o = t.pairs.length >= 2;
    return finish(
      [...r, ...a.slice(0, 2)],
      i,
      o ? `Full House with Two Pairs` : `Full House — Split`,
      o
        ? `Place the higher pair in the Low Hand and retain the Full House with the lower pair in the High Hand.`
        : `Place the pair in the Low Hand and retain the Three of a Kind in the High Hand.`,
      cards,
    );
  }
  if (t.pairs.length === 2) {
    let r = t.pairs[0],
      i = t.pairs[1],
      a = t.byRank.get(r) ?? [],
      o = t.byRank.get(i) ?? [],
      s = without(n, [...a, ...o]),
      c = s[0];
    return (r >= 9 && r <= 11 && effRank(c) === 14) ||
      (r >= 6 && r <= 8 && effRank(c) >= 13) ||
      (r >= 3 && r <= 5 && effRank(c) >= 12)
      ? finish(
          [...a, ...o, s[2]],
          s.slice(0, 2),
          `Two Pair — Standard House Way`,
          `Apply the standard Two Pair House Way. Retain both pairs in the High Hand and place the two highest remaining single cards in the Low Hand. Any available Straight, Flush, or Straight Flush is disregarded for this determination.`,
          cards,
        )
      : finish(
          [...a, ...s.slice(0, 3)],
          o,
          `Two Pair — Standard House Way`,
          `Apply the standard Two Pair House Way. Retain the higher pair in the High Hand and place the lower pair in the Low Hand. Any available Straight, Flush, or Straight Flush is disregarded for this determination.`,
          cards,
        );
  }
  let r = pairLowCompleteHigh(cards);
  if (r) return r;
  if (t.trips.length === 0) {
    let n = keepMadeHandBack(cards, 4);
    if (n) {
      let r = evaluate5(n.high),
        i = evaluate2(n.low),
        a = t.pairs.length === 1 && i.cat === 1,
        o =
          t.pairs.length === 0
            ? `${r.name} — No Pair`
            : a
              ? `${r.name} — Pair in Low Hand`
              : `${r.name} — Pair Split`,
        s =
          t.pairs.length === 0
            ? `${r.name} in the High Hand; two highest single cards in the Low Hand.`
            : a
              ? `Pair and ${r.name}: pair in the Low Hand; ${r.name} in the High Hand.`
              : `Pair or ${r.name}: keep the ${r.name} in the High Hand; split the pair and place the strongest available cards in the Low Hand.`;
      return finish(n.high, n.low, o, s, cards);
    }
  }
  if (t.trips.length === 1) {
    let r = t.trips[0],
      i = t.byRank.get(r) ?? [],
      a = without(n, i);
    return r === 14
      ? finish(
          [...i.slice(0, 2), ...a.slice(1, 4)],
          [i[2], a[0]],
          `Trip Aces: split them`,
          `Keep a pair of aces in the high hand; the third ace plus the highest kicker go low — the only trips that get split.`,
          cards,
        )
      : finish(
          [...i, ...a.slice(2, 4)],
          a.slice(0, 2),
          `Trip ${rankLabel(r)}s: keep together`,
          `Trips stay intact; the low hand takes the two highest remaining cards.`,
          cards,
        );
  }
  if (t.pairs.length === 3) {
    let r = t.byRank.get(t.pairs[0]) ?? [];
    return finish(
      without(n, r),
      r,
      `Three pairs: highest pair goes low`,
      `The highest pair plays in the low hand; the other two pairs stay in the high hand.`,
      cards,
    );
  }
  if (t.pairs.length === 1) {
    let r = t.pairs[0],
      i = t.byRank.get(r) ?? [],
      a = without(n, i);
    return finish(
      [...i, ...a.slice(2, 5)],
      a.slice(0, 2),
      `Pair of ${rankLabel(r)}s: pair stays high`,
      `The pair stays in the high hand; the low hand takes the two highest remaining cards.`,
      cards,
    );
  }
  return finish(
    [n[0], ...n.slice(3, 7)],
    [n[1], n[2]],
    `High Card: top card stays high`,
    `The highest card stays in the high hand; the second- and third-highest go low.`,
    cards,
  );
}
function compareToHouseWay(high, low, house) {
  const highValue = evaluate5(high),
    lowValue = evaluate2(low),
    legal = isLegalSplit(high, low);
  const ids = (cards) =>
    cards
      .map((card) => card.id)
      .sort()
      .join(",");
  return {
    same:
      legal &&
      ids([...high, ...low]) === ids([...house.high, ...house.low]) &&
      compareValue(lowValue, evaluate2(house.low)) === 0 &&
      compareValue(highValue, evaluate5(house.high)) >= 0,
    highValue,
    lowValue,
    legal,
  };
}
const HOUSE_WAY_RULES = [
  {
    type: `High Card`,
    action: `Highest card stays in the high hand; second- and third-highest go low.`,
  },
  {
    type: `One Pair`,
    action: `Pair stays in the high hand; the low hand takes the two highest remaining cards.`,
  },
  {
    type: `Two Pair`,
    action: `Highest pair A, K, or Q: put the higher pair in the High Hand and the lower pair in the Low Hand. Highest pair J, 10, or 9: keep both pairs in the High Hand if a remaining single card is an A. Highest pair 8, 7, or 6: keep both pairs high if a remaining single card is an A or K. Highest pair 5, 4, or 3: keep both pairs high if a remaining single card is an A, K, or Q. When keeping both pairs high, put the highest and second-highest single cards in the Low Hand; otherwise split, with the higher pair high and lower pair low.`,
  },
  {
    type: `Three Pairs`,
    action: `The highest pair goes low; the other two pairs stay in the high hand.`,
  },
  {
    type: `Three of a Kind`,
    action: `One set remains in the High Hand, except three Aces or when a pair from the set can play low with a complete hand high. With two sets, split the higher Three of a Kind: place the pair in the Low Hand and retain the lower Three of a Kind in the High Hand.`,
  },
  {
    type: `Straight / Flush / Straight Flush`,
    action: `Determine the split according to pair composition: no pair; Pair OR Complete Hand; Pair AND Complete Hand; or two pairs governed by the standard Two Pair House Way.`,
  },
  {
    type: `Full House`,
    action: `With one pair, split the Full House. With two pairs, place the higher pair in the Low Hand and retain the Full House with the lower pair in the High Hand.`,
  },
  {
    type: `Four of a Kind`,
    action: `With a pair and a single card, put the pair low and keep the Four of a Kind high. With a Three of a Kind, put the higher possible pair low. With three single cards, use the rank-based split rules.`,
  },
];
const HOUSE_WAY_RULES_JOKER = [
  {
    type: `High Card`,
    action: `With no pair, straight, or flush, put the highest and third-highest single cards in the Low Hand. The joker pairs the second-highest card in the High Hand.`,
  },
  {
    type: `One Pair`,
    action: `Pair the joker with the highest single card. Put the smaller pair in the Low Hand and the bigger pair in the High Hand.`,
  },
  {
    type: `Two Pair`,
    action: `Put the highest pair in the Low Hand. If that pair uses the joker, the two smaller natural pairs stay in the High Hand. Otherwise, the joker turns the smaller pair in the High Hand into three of a kind.`,
  },
  {
    type: `Three Pairs`,
    action: `Put the highest pair in the Low Hand. The joker turns the two remaining pairs into a full house in the High Hand.`,
  },
  {
    type: `Three of a Kind`,
    action: `With one natural Three of a Kind, the joker, and three single cards: split only AAA, putting one Ace and the joker low. With KKK or lower, keep the Three of a Kind high and pair the joker with the highest single card low. With two natural sets, split the higher set and put its pair low; the joker joins the lower set to make Four of a Kind high.`,
  },
  {
    type: `Full House`,
    action: `With a natural Three of a Kind, a pair, and one single card, play the higher pair low. If the natural pair is higher, the joker joins the Three of a Kind to make Four of a Kind high. If the joker and single card make the higher pair, they play low and the natural Full House stays high.`,
  },
  {
    type: `Four of a Kind`,
    action: `With Four of a Kind, the joker, and two single cards, the joker plays low with the higher single card. With Four of a Kind, a natural pair, and the joker, the joker always stays high: put the higher possible pair low. Splitting the Four of a Kind leaves a Full House high; putting the natural pair low leaves Five of a Kind high.`,
  },
  {
    type: `Straight / Flush / Straight Flush`,
    action: `Use the five cases below to decide whether the joker completes the High Hand, pairs a Low Hand card, or stays with the remaining pair after breaking the complete hand.`,
  },
];
function compareSide(mine, theirs) {
  return compareValue(mine, theirs) > 0 ? `win` : `lose`;
}
const OUTCOME_WORD = {
  win: `wins`,
  lose: `loses`,
  push: `pushes`,
};
function settle(playerHigh, playerLow, dealerHigh, dealerLow) {
  if (!isLegalSplit(playerHigh, playerLow))
    return {
      outcome: `lose`,
      highResult: `lose`,
      lowResult: `lose`,
      summary: `Foul — automatic loss`,
      detail: `The high hand must outrank the low hand. A fouled hand loses the bet outright.`,
    };
  let i = evaluate5(playerHigh),
    a = evaluate2(playerLow),
    o = evaluate5(dealerHigh),
    s = evaluate2(dealerLow),
    c = compareSide(i, o),
    l = compareSide(a, s),
    u =
      c === `win` && l === `win`
        ? `win`
        : c === `lose` && l === `lose`
          ? `lose`
          : `push`;
  return {
    outcome: u,
    highResult: c,
    lowResult: l,
    summary:
      u === `win`
        ? `You win the hand`
        : u === `lose`
          ? `Dealer wins the hand`
          : `Push`,
    detail: `High hand: ${i.name} vs ${o.name} — your high hand ${OUTCOME_WORD[c]}. Low hand: ${a.name} vs ${s.name} — your low hand ${OUTCOME_WORD[l]}. Identical hands (copies) go to the dealer.`,
  };
}
export {
  RANK_LABEL,
  SUIT_SYMBOL,
  SUIT_NAME,
  rankLabel,
  isRed,
  cardLabel,
  createDeck,
  dealSpeedHands,
  PRACTICE_HAND_TYPES,
  PRACTICE_SCENARIOS,
  COMPLETE_HAND_SCENARIOS,
  accuracyQuestionTypes,
  dealPracticeTable,
  effRank,
  compareValue,
  evaluate5,
  evaluate2,
  isLegalSplit,
  houseWay,
  compareToHouseWay,
  HOUSE_WAY_RULES,
  HOUSE_WAY_RULES_JOKER,
  settle,
};
export const compareHands = compareValue;
export const GOLDEN_RULE =
  "Make both hands as strong as possible while keeping the five-card High Hand stronger than the two-card Low Hand. When one hand has the same value, choose the split that makes the other hand stronger.";
