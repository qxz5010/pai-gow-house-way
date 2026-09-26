import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";

import { PlayingCard, CardBack } from "@/components/paigow/PlayingCard";
import {
  HOUSE_WAY_RULES,
  HOUSE_WAY_RULES_JOKER,
  accuracyQuestionTypes,
  cardLabel,
  compareToHouseWay,
  dealPracticeTable,
  dealSevenHands,
  effRank,
  evaluate2,
  evaluate5,
  houseWay,
  settle,
  type Card,
  type Outcome,
  type PracticeHandType,
} from "@/lib/paigow/engine";

const TITLE = "Face Up Pai Gow Poker — House Way Trainer";
const DESCRIPTION =
  "Deal seven cards, split them into a five-card high hand and a two-card low hand, then compare against the House Way with rule-by-rule reasoning. Strategy practice only — no real betting.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Mode = "training" | "game";

const SPEED_SET_SIZE = 6;
const SPEED_LIMIT_MS = 35_000;
const ACC_QUESTIONS = 100;
const ACC_MAX_WRONG = 5;

const TWO_PAIR_ROWS = [
  { highest: "A / K / Q", keepTogether: "Never — split the pairs" },
  { highest: "J / 10 / 9", keepTogether: "A among the single cards" },
  { highest: "8 / 7 / 6", keepTogether: "A or K among the single cards" },
  { highest: "5 / 4 / 3", keepTogether: "A, K, or Q among the single cards" },
];

const STRAIGHT_FLUSH_CASES = [
  {
    label: "No Pair",
    text: "Complete Hand in the High Hand; two highest single cards in the Low Hand.",
  },
  {
    label: "Pair OR Complete Hand",
    text: "Keep the Complete Hand in the High Hand; split the pair and place the strongest available cards in the Low Hand.",
  },
  {
    label: "Pair AND Complete Hand",
    text: "Place the pair in the Low Hand and the Complete Hand in the High Hand.",
  },
  {
    label: "Two Pair",
    text: "Apply the Two Pair House Way; break the Complete Hand as required.",
  },
];

const JOKER_STRAIGHT_FLUSH_CASES = [
  {
    label: "No Natural Pair",
    text: "If only four natural cards can make the Straight, Flush, or Straight Flush, use the joker to complete the High Hand and put the other two single cards low. If five or more natural cards already make a complete hand, put the joker with the remaining single card low and keep the complete hand high.",
  },
  {
    label: "One Pair, Cannot Keep Both",
    text: "Break the complete hand and keep the natural pair. Pair the joker with the highest single card, put the smaller pair low, and keep the larger pair high.",
  },
  {
    label: "One Pair, Can Keep Both",
    text: "Put the pair in the Low Hand and the complete five-card hand in the High Hand.",
  },
  {
    label: "Two Natural Pairs",
    text: "Break the complete hand and put the highest available pair low. If that pair uses the joker, the two natural pairs stay high. Otherwise, the joker makes Three of a Kind from the remaining natural pair in the High Hand.",
  },
  {
    label: "Three of a Kind",
    text: "Split off a pair for the Low Hand and keep the complete five-card hand in the High Hand.",
  },
];

const JOKER_FULL_HOUSE_CASES = [
  {
    label: "Three of a Kind + Pair + Single",
    text: "Play the higher pair low. If the natural pair is higher, the joker joins the Three of a Kind to make Four of a Kind high. If the joker and single card make the higher pair, they play low and the natural Full House stays high.",
  },
  {
    label: "Two Three of a Kinds",
    text: "Split the higher Three of a Kind: put two of those cards low. The joker stays in the High Hand with the lower Three of a Kind to make Four of a Kind.",
  },
];

const THREE_OF_A_KIND_CASES = [
  {
    label: "One Set",
    text: "Keep the Three of a Kind in the High Hand and put the two highest remaining cards low. Split three Aces, or split a set when a pair can play low with a complete hand high.",
  },
  {
    label: "Two Sets",
    text: "Split the higher Three of a Kind: place the pair in the Low Hand and keep the lower Three of a Kind in the High Hand.",
  },
];

const FULL_HOUSE_CASES = [
  {
    label: "Three of a Kind + One Pair",
    text: "Split the Full House: place the pair in the Low Hand and keep the Three of a Kind in the High Hand.",
  },
  {
    label: "Three of a Kind + Two Pairs",
    text: "Place the higher pair in the Low Hand; retain the Full House with the lower pair in the High Hand.",
  },
];

const FOUR_OF_A_KIND_CASES = [
  {
    label: "AAAA / KKKK / QQQQ",
    text: "Always split the Four of a Kind: one pair in the Low Hand and one pair in the High Hand.",
  },
  {
    label: "JJJJ / 10-10-10-10 / 9999",
    text: "With an Ace or King among the single cards, keep the Four of a Kind in the High Hand and place the two highest single cards in the Low Hand. Otherwise, split the Four of a Kind.",
  },
  {
    label: "8888 / 7777 / 6666",
    text: "With an Ace, King, or Queen among the single cards, keep the Four of a Kind in the High Hand and place the two highest single cards in the Low Hand. Otherwise, split the Four of a Kind.",
  },
  {
    label: "5555 or Lower",
    text: "Keep the Four of a Kind in the High Hand and place the two highest single cards in the Low Hand.",
  },
];

const FOUR_WITH_GROUP_CASES = [
  {
    label: "Four of a Kind + One Pair + One Single",
    text: "Put the pair in the Low Hand. Keep all four matching cards and the single card in the High Hand.",
  },
  {
    label: "Four of a Kind + Three of a Kind",
    text: "Compare their ranks and put the higher pair in the Low Hand. If it comes from the Four of a Kind, the High Hand is a Full House; if it comes from the Three of a Kind, the High Hand keeps the Four of a Kind.",
  },
];

const JOKER_FOUR_OF_A_KIND_CASES = [
  {
    label: "Four of a Kind + Joker + Two Singles",
    text: "The joker always plays low with the higher single card. Keep all four matching cards and the lower single card high.",
  },
  {
    label: "Four of a Kind + Pair + Joker",
    text: "The joker always stays high. Compare the Four of a Kind rank with the natural pair: if the Four of a Kind is higher, split off its pair low and keep a Full House high. If the natural pair is higher, put it low and keep Five of a Kind high.",
  },
];

function formatClock(ms: number) {
  const total = ms / 1000;
  return `${total.toFixed(1)}s`;
}

type SetStatus = "correct" | "wrong" | "foul";

interface SetEntry {
  player: number;
  status: SetStatus;
  yourHigh: string;
  yourLow: string;
  yourHighName: string;
  yourLowName: string;
  houseHigh: string;
  houseLow: string;
  houseHighName: string;
  houseLowName: string;
  rule: string;
  outcome: Outcome;
  actualOutcome: Outcome;
  atMs: number;
}

const STATUS_LABEL: Record<SetStatus, string> = {
  correct: "House Way",
  wrong: "Not House Way",
  foul: "Foul split",
};

const OUTCOME_LABEL: Record<Outcome, string> = {
  win: "Player won",
  lose: "Dealer won",
  push: "Push",
};

interface PlayerCardSpreadProps {
  cards?: Card[];
  faceDown?: boolean;
  onCardClick?: ((card: Card) => void) | undefined;
  poppedIds?: Set<string>;
}

// Casino-style right-to-left dealer spread from the player's viewpoint: the
// first card stays visible and every overlapping card exposes half its face.
// Cards whose id is in poppedIds are raised out of the spread — how a dealer
// lifts the two low cards before calling the result.
function PlayerCardSpread({ cards = [], faceDown = false, onCardClick, poppedIds }: PlayerCardSpreadProps) {
  const count = faceDown ? 7 : cards.length;

  return (
    <div
      className="flex w-fit max-w-full items-start justify-center py-2 pr-1 pt-6"
      role="group"
      aria-label={faceDown ? "Seven face-down player cards" : "Player cards in casino spread"}
    >
      {Array.from({ length: count }, (_, i) => {
        const card = cards[i];
        const popped = card ? poppedIds?.has(card.id) : false;
        return (
          <div
            key={card?.id ?? `card-back-${i}`}
            className={`${i === 0 ? "relative" : "relative -ml-10 sm:-ml-12"} transition-transform duration-200 ${
              popped ? "-translate-y-5" : ""
            }`}
            style={{ zIndex: popped ? count + 1 : count - i }}
          >
            {faceDown || !card ? (
              <CardBack delayMs={50 + i * 70} />
            ) : (
              <PlayingCard
                card={card}
                delayMs={50 + i * 70}
                highlighted={popped === true}
                onClick={onCardClick ? () => onCardClick(card) : undefined}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}


function Index() {
  const [mode, setMode] = useState<Mode>("training");
  const [round, setRound] = useState(1);
  const [table, setTable] = useState<{ player: Card[]; dealer: Card[] } | null>(null);
  const practiceQueue = useRef<PracticeHandType[]>([]);

  function nextPracticeType(): PracticeHandType {
    if (practiceQueue.current.length === 0) practiceQueue.current = accuracyQuestionTypes();
    return practiceQueue.current.shift()!;
  }

  useEffect(() => {
    setTable((t) => t ?? dealPracticeTable(nextPracticeType()));
  }, []);

  const hand = useMemo(() => table?.player ?? [], [table]);
  const [low, setLow] = useState<Card[]>([]);
  const [showHouse, setShowHouse] = useState(false);
  const [showdown, setShowdown] = useState(false);
  const [score, setScore] = useState({ win: 0, lose: 0, push: 0 });

  // Speed mode: the trainee is the dealer. Own hand is set before the clock starts.
  const [dealerOwn, setDealerOwn] = useState<Card[]>([]);
  const [dealerLow, setDealerLow] = useState<Card[]>([]);
  const speedHands = useRef<Card[][]>([]);

  // Speed mode: timed set of SPEED_SET_SIZE player hands
  const [setStart, setSetStart] = useState<number | null>(null);
  const [setDone, setSetDone] = useState(0);
  const [setErrors, setSetErrors] = useState(0);
  const [setResult, setSetResult] = useState<{ ms: number; errors: number; passed: boolean } | null>(
    null,
  );
  const [setLog, setSetLog] = useState<SetEntry[]>([]);
  const [now, setNow] = useState(() => Date.now());

  // Accuracy mode: a 100-question test, more than ACC_MAX_WRONG wrong = fail
  const [accAnswered, setAccAnswered] = useState(0);
  const [accWrong, setAccWrong] = useState(0);
  const [accDone, setAccDone] = useState<{ answered: number; wrong: number; passed: boolean } | null>(null);
  const accCountedRef = useRef(false);

  useEffect(() => {
    if (mode !== "game" || setStart === null || setResult) return;
    const id = window.setInterval(() => setNow(Date.now()), 100);
    return () => window.clearInterval(id);
  }, [mode, setStart, setResult]);

  const elapsedMs = setResult
    ? setResult.ms
    : setStart === null
      ? 0
      : Math.max(0, now - setStart);

  const speedPhase: "setup" | "running" | "done" = setResult
    ? "done"
    : setStart === null
      ? "setup"
      : "running";

  const overLimit = elapsedMs > SPEED_LIMIT_MS;


  const lowIds = useMemo(() => new Set(low.map((c) => c.id)), [low]);
  const tray = hand.filter((c) => !lowIds.has(c.id));
  const [jokerRules, setJokerRules] = useState(false);
  const high = useMemo(
    () => (low.length === 2 ? hand.filter((c) => !lowIds.has(c.id)) : []),
    [hand, lowIds, low.length],
  );
  const house = useMemo(() => (hand.length === 7 ? houseWay(hand) : null), [hand]);

  const setSummary = useMemo(
    () => ({
      correct: setLog.filter((e) => e.status === "correct").length,
      wrong: setLog.filter((e) => e.status === "wrong").length,
      foul: setLog.filter((e) => e.status === "foul").length,
    }),
    [setLog],
  );

  const dealerLowIds = useMemo(() => new Set(dealerLow.map((c) => c.id)), [dealerLow]);
  const dealerTray = dealerOwn.filter((c) => !dealerLowIds.has(c.id));
  const dealerHigh = useMemo(
    () => (dealerLow.length === 2 ? dealerOwn.filter((c) => !dealerLowIds.has(c.id)) : []),
    [dealerOwn, dealerLowIds, dealerLow.length],
  );
  const dealerOwnHouse = useMemo(
    () => (dealerOwn.length === 7 ? houseWay(dealerOwn) : null),
    [dealerOwn],
  );
  const dealerReady = dealerLow.length === 2 && dealerHigh.length === 5;

  const dealerSplit =
    mode === "game"
      ? dealerReady
        ? { high: dealerHigh, low: dealerLow }
        : null
      : table
        ? houseWay(table.dealer)
        : null;

  const complete = low.length === 2 && high.length === 5;
  const result = complete && house ? compareToHouseWay(high, low, house) : null;
  const settlement =
    complete && showdown && dealerSplit
      ? settle(high, low, dealerSplit.high, dealerSplit.low)
      : null;

  // Accuracy test: score each hand once, the moment the split is complete.
  // Foul splits count as wrong. The test ends at 100 answers, or early once
  // passing is no longer possible (more than ACC_MAX_WRONG wrong).
  useEffect(() => {
    if (mode !== "training" || !result || accDone || accCountedRef.current) return;
    accCountedRef.current = true;
    const wrong = accWrong + (result.same ? 0 : 1);
    const answered = accAnswered + 1;
    setAccWrong(wrong);
    setAccAnswered(answered);
    if (wrong > ACC_MAX_WRONG || answered >= ACC_QUESTIONS) {
      setAccDone({ answered, wrong, passed: wrong <= ACC_MAX_WRONG });
    }
  }, [mode, result, accDone, accWrong, accAnswered]);

  function resetAccTest() {
    setAccAnswered(0);
    setAccWrong(0);
    setAccDone(null);
    accCountedRef.current = false;
  }

  // The call buttons sit in the gap between the player's cards and the dealer's.
  // On short screens that gap can fall out of view, so centre it when it appears.
  const callRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (mode === "game" && speedPhase === "running" && !showdown && complete) {
      callRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [mode, speedPhase, showdown, complete]);

  function revealShowdown(call: Outcome) {
    if (!complete || showdown || !dealerSplit) return;
    const s = settle(high, low, dealerSplit.high, dealerSplit.low);
    setShowdown(true);
    setScore((prev) => ({ ...prev, [call]: prev[call] + 1 }));

    if (mode === "game" && !setResult && setStart !== null && house) {
      const mistake = !result || !result.legal || !result.same || call !== s.outcome;
      const errors = setErrors + (mistake ? 1 : 0);
      const done = setDone + 1;
      const entry: SetEntry = {
        player: done,
        status: !result || !result.legal ? "foul" : result.same ? "correct" : "wrong",
        yourHigh: high.map(cardLabel).join(" "),
        yourLow: low.map(cardLabel).join(" "),
        yourHighName: evaluate5(high).name,
        yourLowName: evaluate2(low).name,
        houseHigh: house.high.map(cardLabel).join(" "),
        houseLow: house.low.map(cardLabel).join(" "),
        houseHighName: evaluate5(house.high).name,
        houseLowName: evaluate2(house.low).name,
        rule: house.rule,
        outcome: call,
        actualOutcome: s.outcome,
        atMs: Date.now() - setStart,
      };
      setSetLog((prev) => [...prev, entry]);
      setSetErrors(errors);
      setSetDone(done);
      if (done >= SPEED_SET_SIZE) {
        const ms = setStart === null ? 0 : Date.now() - setStart;
        setSetResult({ ms, errors, passed: ms <= SPEED_LIMIT_MS && errors === 0 });
      } else {
        showSpeedPlayer(done);
      }
    }
  }

  function place(card: Card) {
    if (showdown) return;
    if (mode === "training" && (result !== null || accDone)) return;
    if (mode === "game" && speedPhase === "setup") return;
    if (low.length < 2) {
      setLow((prev) => [...prev, card].sort((a, b) => effRank(b) - effRank(a)));
    }
  }

  function remove(card: Card) {
    if (showdown) return;
    if (mode === "training" && (result !== null || accDone)) return;
    setLow((prev) => prev.filter((c) => c.id !== card.id));
  }

  function placeDealer(card: Card) {
    if (speedPhase !== "setup") return;
    if (dealerLow.length < 2) {
      setDealerLow((prev) => [...prev, card].sort((a, b) => effRank(b) - effRank(a)));
    }
  }

  function removeDealer(card: Card) {
    if (speedPhase !== "setup") return;
    setDealerLow((prev) => prev.filter((c) => c.id !== card.id));
  }

  function reset() {
    setLow([]);
    setShowHouse(false);
    setShowdown(false);
  }

  function dealAccuracy() {
    reset();
    accCountedRef.current = false;
    setTable(dealPracticeTable(nextPracticeType()));
    setRound((r) => r + 1);
  }

  function showSpeedPlayer(index: number) {
    const player = speedHands.current[index];
    if (!player) return;
    reset();
    setTable({ player, dealer: dealerOwn });
    setRound((r) => r + 1);
  }

  function newDealerHand() {
    const [dealer, ...players] = dealSevenHands();
    speedHands.current = players;
    setDealerOwn(dealer!);
    setDealerLow([]);
    setTable({ player: players[0]!, dealer: dealer! });
    reset();
  }

  function startSet() {
    if (!dealerReady) return;
    setSetDone(0);
    setSetErrors(0);
    setSetLog([]);
    setSetResult(null);
    setSetStart(Date.now());
    setNow(Date.now());
    setScore({ win: 0, lose: 0, push: 0 });
    showSpeedPlayer(0);
  }

  function newSet() {
    setSetStart(null);
    setSetResult(null);
    setSetDone(0);
    setSetErrors(0);
    setSetLog([]);
    setScore({ win: 0, lose: 0, push: 0 });
    newDealerHand();
  }

  function switchMode(next: Mode) {
    if (next === mode) return;
    setMode(next);
    setSetStart(null);
    setSetResult(null);
    setSetDone(0);
    setSetErrors(0);
    setSetLog([]);
    setScore({ win: 0, lose: 0, push: 0 });
    resetAccTest();
    practiceQueue.current = [];
    if (next === "game") {
      newDealerHand();
    } else {
      dealAccuracy();
    }
  }

  function useHouseWay() {
    if (showdown || !house) return;
    if (mode === "training" && (result !== null || accDone)) return;
    if (mode === "game" && speedPhase === "setup") return;
    setLow(house.low);
    setShowHouse(true);
  }

  if (!table || !house) {
    return (
      <div className="page-shell min-h-screen text-paper font-sans antialiased grid place-items-center">
        <p className="text-sm text-paper/60 tracking-wide">Shuffling the deck…</p>
      </div>
    );
  }

  return (
    <div className="page-shell min-h-screen text-paper font-sans antialiased">
      <header className="border-b border-white/10 bg-felt-deep/60">
        <div className="mx-auto max-w-6xl px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-ribbon grid place-items-center ring-1 ring-white/10">
              <span className="font-card text-xl font-semibold text-paper leading-none">P</span>
            </div>
            <div className="leading-tight">
              <p className="text-lg font-semibold text-balance">Pai Gow House Way</p>
              <p className="text-xs text-paper/50 tracking-wide">Face-Up Pai Gow Trainer</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden lg:inline text-sm text-paper/60">
              Hand-splitting practice · No real betting
            </span>
            <div className="flex items-center gap-2" role="group" aria-label="Training mode">
              <span className="hidden sm:inline text-xs font-semibold uppercase tracking-[0.18em] text-paper/50">
                Training Mode
              </span>
              <div className="flex rounded-full bg-felt-deep/60 p-1 ring-1 ring-white/10">
                {(["training", "game"] as Mode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => switchMode(m)}
                    aria-pressed={mode === m}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      mode === m ? "bg-gold text-ink" : "text-paper/60 hover:text-paper"
                    }`}
                  >
                    {m === "training" ? "Accuracy" : "Speed"}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5">
        <section className="py-10 sm:py-14">
          <div className="max-w-2xl">
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-gold">
              {mode === "training" ? "Training Mode · Accuracy" : "Training Mode · Speed"}
            </p>
            <h1 className="mt-3 text-5xl sm:text-6xl font-semibold leading-none text-balance">
              Seven cards in.
              <br className="hidden sm:block" />
              Two winning hands out.
            </h1>
            <p className="mt-4 text-base text-paper/70 text-pretty max-w-[56ch]">
              {mode === "training"
                ? `A ${ACC_QUESTIONS}-hand test with balanced hand types and 35% joker deals: split each hand by the House Way. The 6th mistake ends the test.`
                : "You are the dealer. One 53-card deck deals your hand and six player hands. Set your own hand first, then split and compare the six player hands before the clock runs out."}
            </p>
          </div>
        </section>

        <section className="relative rounded-[28px] felt-sheen ring-1 ring-white/10 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)] overflow-hidden">
          <div className="absolute inset-3 rounded-[20px] border border-white/10 pointer-events-none" />
          <div className="relative px-5 sm:px-8 py-8 sm:py-10">
            {mode === "training" && (
            <>
            <div className="mb-5 rounded-2xl bg-felt-deep/50 ring-1 ring-white/10 p-4 flex flex-wrap items-center gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-paper/50">
                  Accuracy Test · {ACC_QUESTIONS} Hands · Up to {ACC_MAX_WRONG} wrong allowed
                </p>
                <p className="font-card text-4xl font-semibold leading-none tabular-nums text-paper">
                  {Math.min(accAnswered + (accDone || result ? 0 : 1), ACC_QUESTIONS)}
                  <span className="text-paper/40 text-2xl"> / {ACC_QUESTIONS}</span>
                </p>
                <p className="mt-1 text-xs text-paper/45">
                  {accDone ? "Test finished" : result ? "Answered — deal the next hand" : "Current question"}
                </p>
              </div>
              <div className="h-10 w-px bg-white/10" />
              <div className="text-sm text-paper/70">
                <p>
                  Wrong{" "}
                  <span className={`font-semibold ${accWrong > 0 ? "text-ribbon" : "text-gold"}`}>
                    {accWrong}
                  </span>{" "}
                  of {ACC_MAX_WRONG} allowed
                </p>
                <p className="mt-1 text-xs text-paper/50">
                  Correct so far: <span className="font-semibold text-paper/80">{accAnswered - accWrong}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  practiceQueue.current = [];
                  resetAccTest();
                  dealAccuracy();
                }}
                className="ml-auto rounded-full bg-white/5 hover:bg-white/10 transition-colors py-2 px-4 text-sm font-medium text-paper/80 ring-1 ring-white/10"
              >
                Restart Test
              </button>
            </div>

            {accDone && (
              <div
                className={`mb-5 rounded-2xl p-5 ring-1 ${
                  accDone.passed ? "bg-gold/15 ring-gold/40" : "bg-ribbon/20 ring-ribbon/40"
                }`}
              >
                <p className={`text-2xl font-semibold ${accDone.passed ? "text-gold" : "text-paper"}`}>
                  {accDone.passed ? "Test passed." : "Test not passed."}
                </p>
                <p className="mt-2 text-sm text-paper/70 max-w-[70ch] text-pretty">
                  {accDone.answered} {accDone.answered === 1 ? "hand" : "hands"} answered with{" "}
                  <span className="font-semibold text-ribbon">{accDone.wrong}</span>{" "}
                  {accDone.wrong === 1 ? "mistake" : "mistakes"}.{" "}
                  {accDone.passed
                    ? `At most ${ACC_MAX_WRONG} mistakes are allowed — well played.`
                    : `More than ${ACC_MAX_WRONG} mistakes — press Restart Test to try the full ${ACC_QUESTIONS} hands again.`}
                </p>
              </div>
            )}
            </>
            )}
            {mode === "game" && (
            <>
            <div
              className={`mb-5 rounded-2xl bg-felt-deep/50 ring-1 p-4 flex flex-wrap items-center gap-4 ${
                overLimit ? "ring-ribbon/60 bg-ribbon/10" : "ring-white/10"
              }`}
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-paper/50">
                  Timed Set · 1 Dealer + {SPEED_SET_SIZE} Players · {SPEED_LIMIT_MS / 1000}s
                </p>
                <p
                  className={`font-card text-4xl font-semibold leading-none tabular-nums ${
                    overLimit ? "text-ribbon" : setResult && setResult.passed ? "text-gold" : "text-paper"
                  }`}
                >
                  {formatClock(elapsedMs)}
                </p>
                <p className={`mt-1 text-xs ${overLimit ? "text-ribbon/90" : "text-paper/45"}`}>
                  {overLimit
                    ? "Over the 35s limit"
                    : setResult
                      ? "Total time"
                      : speedPhase === "setup"
                        ? dealerReady
                          ? "Press Start Set to begin"
                          : "Set your own hand first"
                        : "Elapsed"}
                </p>
              </div>
              <div className="h-10 w-px bg-white/10" />
              <div className="text-sm text-paper/70">
                <p>
                  Player{" "}
                  <span className="font-semibold text-gold">
                    {Math.min(setDone + (setResult ? 0 : 1), SPEED_SET_SIZE)}
                  </span>{" "}
                  of {SPEED_SET_SIZE}
                </p>
                <p className="mt-1 text-xs text-paper/50">
                  House Way misses: <span className="font-semibold text-paper/80">{setErrors}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={speedPhase === "setup" ? startSet : newSet}
                disabled={speedPhase === "setup" && !dealerReady}
                className="ml-auto rounded-full bg-white/5 hover:bg-white/10 disabled:opacity-40 transition-colors py-2 px-4 text-sm font-medium text-paper/80 ring-1 ring-white/10"
              >
                {speedPhase === "setup" ? "Start Set" : "New Set"}
              </button>
              <span className="text-xs text-paper/50">
                W {score.win} · L {score.lose} · P {score.push}
              </span>
            </div>

            {setResult && (
              <div
                className={`mb-5 rounded-2xl p-5 ring-1 ${
                  setResult.passed ? "bg-gold/15 ring-gold/40" : "bg-ribbon/20 ring-ribbon/40"
                }`}
              >
                <p
                  className={`text-2xl font-semibold ${
                    setResult.passed ? "text-gold" : "text-paper"
                  }`}
                >
                  {setResult.passed ? "Set passed." : "Set not passed."}
                </p>
                <p className="mt-2 text-sm text-paper/70 max-w-[70ch] text-pretty">
                  {SPEED_SET_SIZE} players in{" "}
                  <span
                    className={`font-semibold tabular-nums ${
                      setResult.ms > SPEED_LIMIT_MS ? "text-ribbon" : "text-paper/90"
                    }`}
                  >
                    {formatClock(setResult.ms)}
                  </span>{" "}
                  with {setResult.errors} {setResult.errors === 1 ? "mistake" : "mistakes"}.{" "}
                  {setResult.passed
                    ? "Inside the 35-second limit with every split and every win/tie/lose call correct."
                    : setResult.ms > SPEED_LIMIT_MS && setResult.errors > 0
                      ? "Over the 35-second limit and at least one split or call was wrong."
                      : setResult.ms > SPEED_LIMIT_MS
                        ? "Over the 35-second limit."
                        : "At least one split or win/tie/lose call was wrong."}
                </p>
              </div>
            )}

            {setResult && setLog.length > 0 && (
              <div className="mb-5 rounded-2xl bg-felt-deep/50 ring-1 ring-white/10 p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-paper/70">
                    Hand-by-hand Review
                  </p>
                  <div className="h-px flex-1 bg-white/10" />
                  <span className="text-xs text-paper/50">
                    <span className="font-semibold text-gold">{setSummary.correct}</span> correct ·{" "}
                    <span className="font-semibold text-paper/80">{setSummary.wrong}</span> wrong ·{" "}
                    <span className="font-semibold text-ribbon">{setSummary.foul}</span> foul
                  </span>
                </div>
                <ul className="grid gap-2">
                  {setLog.map((entry) => (
                    <li
                      key={entry.player}
                      className="rounded-xl bg-white/[0.03] ring-1 ring-white/10 p-3"
                    >
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="size-7 shrink-0 rounded-lg bg-ink ring-1 ring-white/15 grid place-items-center text-xs font-semibold text-paper leading-none">
                          {entry.player}
                        </span>
                        <span
                          className={`text-sm font-semibold ${
                            entry.status === "correct" ? "text-gold" : "text-ribbon"
                          }`}
                        >
                          {STATUS_LABEL[entry.status]}
                        </span>
                        {entry.outcome !== entry.actualOutcome && (
                          <span className="text-sm font-semibold text-ribbon">Wrong call</span>
                        )}
                        <span className="text-xs text-paper/50">
                          You called {OUTCOME_LABEL[entry.outcome]}
                          {entry.outcome !== entry.actualOutcome &&
                            ` · actually ${OUTCOME_LABEL[entry.actualOutcome]}`}
                        </span>
                        <span className="ml-auto text-xs text-paper/40 tabular-nums">
                          {formatClock(entry.atMs)}
                        </span>
                      </div>
                      {entry.status !== "correct" && (
                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-paper/45">
                              Your Split
                            </p>
                            <p className="mt-1 text-sm text-paper/85">
                              <span className="font-semibold">{entry.yourHighName}</span>{" "}
                              <span className="font-mono text-xs">{entry.yourHigh}</span>
                              <span className="text-paper/50"> + </span>
                              <span className="font-semibold">{entry.yourLowName}</span>{" "}
                              <span className="font-mono text-xs">{entry.yourLow}</span>
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold/80">
                              House Way
                            </p>
                            <p className="mt-1 text-sm text-paper/85">
                              <span className="font-semibold">{entry.houseHighName}</span>{" "}
                              <span className="font-mono text-xs">{entry.houseHigh}</span>
                              <span className="text-paper/50"> + </span>
                              <span className="font-semibold">{entry.houseLowName}</span>{" "}
                              <span className="font-mono text-xs">{entry.houseLow}</span>
                            </p>
                          </div>
                          <p className="sm:col-span-2 text-xs text-paper/55 text-pretty">
                            {entry.rule}
                          </p>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {speedPhase === "setup" && !dealerReady && (
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <span className="text-xs font-medium uppercase tracking-[0.18em] text-paper/60">
                    Step 1 · Set Your Own Dealer Hand
                  </span>
                  <div className="h-px flex-1 bg-white/10" />
                  <button
                    type="button"
                    onClick={newDealerHand}
                    className="rounded-full bg-white/5 hover:bg-white/10 transition-colors py-1.5 px-4 text-xs font-medium text-paper/80 ring-1 ring-white/10"
                  >
                    New Dealer Hand
                  </button>
                </div>

                <div className="flex gap-2 sm:gap-3 justify-center flex-wrap min-h-28 sm:min-h-32">
                  {dealerTray.length === 0 ? (
                    <span className="self-center text-sm text-paper/40">
                      Dealer hand is set — press Start Set
                    </span>
                  ) : (
                    dealerTray.map((card, i) => (
                      <PlayingCard
                        key={card.id}
                        card={card}
                        delayMs={40 + i * 50}
                        onClick={() => placeDealer(card)}
                      />
                    ))
                  )}
                </div>

                <p className="mt-5 text-xs text-paper/50">
                  Pick two cards for your dealer Low Hand — the clock only starts once your own hand
                  is set. Click a card in the Low Hand to take it back.
                </p>

                <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                  <HandZone
                    badge="5"
                    badgeClass="bg-ribbon"
                    title="Dealer High Hand · Five Cards"
                    empty="Filled automatically once you pick your Low Hand"
                    cards={dealerHigh}
                    valueName={dealerHigh.length === 5 ? evaluate5(dealerHigh).name : undefined}
                  />
                  <HandZone
                    badge="2"
                    badgeClass="bg-ink ring-1 ring-white/15"
                    title="Dealer Low Hand · Two Cards"
                    empty="Pick two cards"
                    cards={dealerLow}
                    valueName={dealerLow.length === 2 ? evaluate2(dealerLow).name : undefined}
                    onCardClick={(card) => removeDealer(card)}
                  />
                </div>

                {dealerOwnHouse && (
                  <p className="mt-4 text-xs text-paper/45 max-w-[70ch] text-pretty">
                    House Way for your own hand: {dealerOwnHouse.rule}
                  </p>
                )}
              </div>
            )}
            </>
            )}

            {(mode === "training" || dealerReady) && (
            <>
            <div className="flex items-center gap-3 mt-8 mb-6">
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-paper/60">
                {mode === "game" ? "Player Hand · Face Up" : "Your Deal Tray"}
              </span>
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-sm font-semibold text-gold">
                {mode === "game"
                  ? `Player ${Math.min(setDone + (setResult ? 0 : 1), SPEED_SET_SIZE)}`
                  : `Round ${round}`}
              </span>
            </div>


            {(
              <>
                <div className="flex justify-center min-h-28 sm:min-h-32">
                  {mode === "game" && speedPhase === "setup" ? (
                    <PlayerCardSpread faceDown />
                  ) : mode === "game" && speedPhase === "running" ? (
                    <PlayerCardSpread
                      cards={hand}
                      poppedIds={lowIds}
                      onCardClick={(card) => (lowIds.has(card.id) ? remove(card) : place(card))}
                    />
                  ) : tray.length === 0 ? (
                    <span className="self-center text-sm text-paper/40">Low Hand picked — High Hand is set</span>
                  ) : (
                    tray.map((card, i) => (
                      <PlayingCard
                        key={card.id}
                        card={card}
                        delayMs={50 + i * 70}
                        onClick={() => place(card)}
                      />
                    ))
                  )}
                </div>

                <div className="mt-6 flex items-center gap-2">
                  <span className="text-xs text-paper/50">
                    {mode === "game" && speedPhase === "setup"
                      ? "Your own hand is set below — press Start Set to reveal and time player 1."
                      : "Pick two cards for the Low Hand — the other five form the High Hand automatically."}
                  </span>
                  {!(mode === "game" && speedPhase === "setup") && (
                    <span className="text-xs text-paper/40">Click a card in the Low Hand to take it back</span>
                  )}
                </div>
              </>
            )}

            {complete && !(mode === "game" && speedPhase === "running") && (
              <div className="mt-6 flex flex-wrap items-start justify-center gap-8 sm:gap-14">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-paper/50 text-center">
                    {mode === "game" ? "Player High" : "High Hand"} · {evaluate5(high).name}
                  </p>
                  <div className="mt-2 flex gap-2 sm:gap-3 flex-wrap justify-center">
                    {high.map((card) => (
                      <PlayingCard key={card.id} card={card} />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-paper/50 text-center">
                    {mode === "game" ? "Player Low" : "Low Hand"} · {evaluate2(low).name}
                  </p>
                  <div className="mt-2 flex gap-2 sm:gap-3 justify-center">
                    {low.map((card) => (
                      <PlayingCard key={card.id} card={card} onClick={() => remove(card)} />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {mode === "game" && speedPhase === "running" && !showdown && complete && (
              <div
                ref={callRef}
                className="my-8 flex items-center gap-4 border-y border-gold/20 bg-black/20 px-3 py-4"
              >
                <p className="hidden shrink-0 text-[11px] font-semibold uppercase leading-tight tracking-[0.2em] text-gold sm:block">
                  Call
                  <br />
                  the result
                </p>
                <div className="flex flex-1 flex-wrap items-center justify-center gap-3">
                  {(["win", "push", "lose"] as Outcome[]).map((o) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => revealShowdown(o)}
                      className="rounded-full bg-gold hover:brightness-110 transition-all py-2.5 px-8 text-sm font-semibold text-ink ring-1 ring-white/10"
                    >
                      {o === "win" ? "Win" : o === "push" ? "Tie" : "Lose"}
                    </button>
                  ))}
                </div>
                <p className="hidden max-w-[18ch] shrink-0 text-xs text-paper/45 lg:block">
                  Your High vs dealer High, your Low vs dealer Low.
                </p>
              </div>
            )}

            {mode === "game" && dealerSplit && (
              <>
                <div className="flex items-center gap-3 mt-8 mb-4">
                  <span className="text-xs font-medium uppercase tracking-[0.18em] text-gold">
                    Dealer · Your Own Hand
                  </span>
                  <div className="h-px flex-1 bg-white/10" />
                  {speedPhase === "setup" && (
                    <button
                      type="button"
                      onClick={newDealerHand}
                      className="rounded-full bg-white/5 hover:bg-white/10 transition-colors py-1.5 px-4 text-xs font-medium text-paper/80 ring-1 ring-white/10"
                    >
                      New Dealer Hand
                    </button>
                  )}
                </div>
                <div className="rounded-2xl bg-felt-deep/40 ring-1 ring-white/10 p-4 grid gap-4 sm:grid-cols-[1.6fr_1fr]">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-paper/50">
                      Dealer High · {evaluate5(dealerSplit.high).name}
                    </p>
                    <div className="mt-2 flex gap-2 flex-wrap">
                      {dealerSplit.high.map((card) => (
                        <PlayingCard key={card.id} card={card} />
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-paper/50">
                      Dealer Low · {evaluate2(dealerSplit.low).name}
                    </p>
                    <div className="mt-2 flex gap-2 flex-wrap">
                      {dealerSplit.low.map((card) => (
                        <PlayingCard key={card.id} card={card} />
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {mode === "game" && setResult && (
                <button
                  type="button"
                  onClick={newSet}
                  className="rounded-full bg-gold hover:brightness-110 transition-all py-3 px-6 text-base font-semibold text-ink ring-1 ring-white/10"
                >
                  Start New Set
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowHouse(true)}
                className="rounded-full bg-ribbon hover:bg-ribbon-deep transition-colors py-3 px-6 text-base font-semibold text-paper ring-1 ring-ribbon/40"
              >
                Show House Way
              </button>
              <button
                type="button"
                onClick={useHouseWay}
                disabled={mode === "training" && (result !== null || accDone !== null)}
                className="rounded-full bg-white/5 hover:bg-white/10 disabled:opacity-40 transition-colors py-3 px-5 text-base font-medium text-paper/80 ring-1 ring-white/10"
              >
                Set House Way
              </button>
              <button
                type="button"
                onClick={() => reset()}
                disabled={mode === "training" && (result !== null || accDone !== null)}
                className="rounded-full bg-white/5 hover:bg-white/10 disabled:opacity-40 transition-colors py-3 px-5 text-base font-medium text-paper/80 ring-1 ring-white/10"
              >
                Clear Hands
              </button>
              {mode === "training" && !accDone && (
                <button
                  type="button"
                  onClick={dealAccuracy}
                  className={`rounded-full transition-all py-3 px-6 text-base font-semibold ring-1 ring-white/10 ${
                    result
                      ? "bg-gold hover:brightness-110 text-ink"
                      : "bg-white/5 hover:bg-white/10 font-medium text-paper/80"
                  }`}
                >
                  {result ? "Next Question" : "Skip This Hand"}
                </button>
              )}
            </div>
            </>
            )}

            {settlement && (
              <div
                className={`mt-6 rounded-2xl p-5 ring-1 ${
                  settlement.outcome === "win"
                    ? "bg-gold/15 ring-gold/40"
                    : settlement.outcome === "lose"
                      ? "bg-ribbon/20 ring-ribbon/40"
                      : "bg-white/5 ring-white/15"
                }`}
              >
                <p
                  className={`text-2xl font-semibold ${
                    settlement.outcome === "win" ? "text-gold" : "text-paper"
                  }`}
                >
                  {settlement.summary}
                </p>
                <p className="mt-2 text-sm text-paper/70 text-pretty max-w-[70ch]">
                  {settlement.detail}
                </p>
                <div className="mt-3 flex gap-4 text-xs font-semibold uppercase tracking-[0.14em]">
                  <SideTag label="High" outcome={settlement.highResult} />
                  <SideTag label="Low" outcome={settlement.lowResult} />
                </div>
              </div>
            )}

            {mode === "training" && result && (
              <div
                className={`mt-6 rounded-2xl p-5 ring-1 ${
                  result.same ? "bg-gold/15 ring-gold/40" : "bg-ribbon/20 ring-ribbon/40"
                }`}
              >
                <p className={`text-2xl font-semibold ${result.same ? "text-gold" : "text-paper"}`}>
                  {!result.legal
                    ? "That split fouls."
                    : result.same
                      ? "That is the House Way."
                      : "Not the House Way."}
                </p>
                <p className="mt-2 text-sm text-paper/70 text-pretty max-w-[70ch]">
                  {!result.legal
                    ? "The high hand must outrank the low hand — in a real game this hand is an automatic loss."
                    : result.same
                      ? "Your split matches the casino's House Way exactly. Well played."
                      : `Your split is ${result.highValue.name} / ${result.lowValue.name}. The House Way recommendation is shown below.`}
                </p>
              </div>
            )}

            {mode === "game" && result && !result.legal && !showdown && (
              <p className="mt-4 text-sm font-semibold text-gold">
                That split fouls: the high hand must outrank the low hand — otherwise the hand is an automatic loss.
              </p>
            )}

            {(showHouse || (mode === "training" && result !== null && !result.same)) && (
              <div className="mt-6 rounded-2xl bg-paper text-ink p-5 ring-1 ring-black/5">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-ribbon shrink-0" />
                  <p className="text-sm font-semibold uppercase tracking-[0.14em] text-ribbon-deep">
                    House Way Recommendation
                  </p>
                </div>
                <p className="mt-2 text-lg sm:text-xl font-semibold text-balance leading-tight">
                  {house.rule}
                </p>
                <p className="mt-1 text-sm text-ink/70 text-pretty max-w-[56ch]">{house.detail}</p>

                <div className="mt-4 grid gap-4 sm:grid-cols-[1.6fr_1fr]">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/50">
                      High Hand · {evaluate5(house.high).name}
                    </p>
                    <div className="mt-2 flex gap-2">
                      {house.high.map((card) => (
                        <PlayingCard key={card.id} card={card} size="sm" />
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/50">
                      Low Hand · {evaluate2(house.low).name}
                    </p>
                    <div className="mt-2 flex gap-2">
                      {house.low.map((card) => (
                        <PlayingCard key={card.id} card={card} size="sm" />
                      ))}
                    </div>
                  </div>
                </div>

                {result && (
                  <p className="mt-4 text-sm font-semibold">
                    {result.same ? (
                      <span className="text-ribbon-deep">Your split matches the House Way exactly.</span>
                    ) : (
                      <span className="text-ink/70">
                        Your split is {result.highValue.name} / {result.lowValue.name} — different
                        from the House Way.
                      </span>
                    )}
                  </p>
                )}
              </div>
            )}
          </div>
        </section>

        <section className="py-12 sm:py-16">
          <div className="max-w-2xl mb-6">
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-gold">House Way Cheat Sheet</p>
            <h2 className="mt-2 text-3xl font-semibold text-balance">How to Split Each Hand Type</h2>
            <div className="mt-5 rounded-2xl border border-gold/40 bg-gold/10 px-5 py-4">
              <p className="text-sm font-semibold uppercase tracking-[0.15em] text-gold">Golden Rule</p>
              <p className="mt-1 text-base font-medium text-paper">
                Whenever possible, play a pair in the Low Hand and a complete five-card hand in the High Hand.
              </p>
            </div>
            <div className="mt-4 inline-flex rounded-full bg-black/30 p-1 ring-1 ring-white/10">
              {([
                { key: false, label: "Without Joker" },
                { key: true, label: "With Joker" },
              ] as const).map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setJokerRules(opt.key)}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                    jokerRules === opt.key
                      ? "bg-gold text-ink"
                      : "text-paper/60 hover:text-paper"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(jokerRules ? HOUSE_WAY_RULES_JOKER : HOUSE_WAY_RULES).map((rule) => (
              <div
                key={rule.type}
                className="rounded-2xl bg-felt-light/30 ring-1 ring-white/10 p-5"
              >
                <p className="text-base font-semibold text-gold">{rule.type}</p>
                {jokerRules && rule.type === "Four of a Kind" ? (
                  <ol className="mt-3 space-y-3 text-sm text-paper/70">
                    {JOKER_FOUR_OF_A_KIND_CASES.map((item, index) => (
                      <li key={item.label} className="flex gap-3">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-semibold text-gold">
                          {index + 1}
                        </span>
                        <p className="text-pretty">
                          <span className="font-semibold text-paper">{item.label}:</span>{" "}
                          {item.text}
                        </p>
                      </li>
                    ))}
                  </ol>
                ) : jokerRules && rule.type === "Full House" ? (
                  <ol className="mt-3 space-y-3 text-sm text-paper/70">
                    {JOKER_FULL_HOUSE_CASES.map((item, index) => (
                      <li key={item.label} className="flex gap-3">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-semibold text-gold">
                          {index + 1}
                        </span>
                        <p className="text-pretty">
                          <span className="font-semibold text-paper">{item.label}:</span>{" "}
                          {item.text}
                        </p>
                      </li>
                    ))}
                  </ol>
                ) : jokerRules && rule.type === "Straight / Flush / Straight Flush" ? (
                  <ol className="mt-3 space-y-3 text-sm text-paper/70">
                    {JOKER_STRAIGHT_FLUSH_CASES.map((item, index) => (
                      <li key={item.label} className="flex gap-3">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-semibold text-gold">
                          {index + 1}
                        </span>
                        <p className="text-pretty">
                          <span className="font-semibold text-paper">{item.label}:</span>{" "}
                          {item.text}
                        </p>
                      </li>
                    ))}
                  </ol>
                ) : !jokerRules && rule.type === "Two Pair" ? (
                  <div className="mt-3">
                    <table className="w-full table-fixed text-left text-sm text-paper/80">
                      <thead className="text-xs font-semibold text-gold/80">
                        <tr className="border-b border-paper/20">
                          <th scope="col" className="w-[34%] pb-2 pr-3 align-top">Highest pair</th>
                          <th scope="col" className="pb-2 align-top">Keep both pairs high when</th>
                        </tr>
                      </thead>
                      <tbody>
                        {TWO_PAIR_ROWS.map((row) => (
                          <tr key={row.highest} className="border-b border-paper/10 last:border-0">
                            <th scope="row" className="py-2.5 pr-3 align-top font-semibold text-paper">
                              {row.highest}
                            </th>
                            <td className="py-2.5 align-top">{row.keepTogether}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p className="mt-3 border-t border-paper/20 pt-3 text-sm text-paper/70">
                      <span className="font-semibold text-paper">Both pairs high:</span> the two highest single cards go low.
                      {" "}<span className="font-semibold text-paper">Otherwise:</span> higher pair high, lower pair low.
                    </p>
                  </div>
                ) : !jokerRules && rule.type === "Straight / Flush / Straight Flush" ? (
                  <ol className="mt-3 space-y-3 text-sm text-paper/70">
                    {STRAIGHT_FLUSH_CASES.map((item, index) => (
                      <li key={item.label} className="flex gap-3">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-semibold text-gold">
                          {index + 1}
                        </span>
                        <p className="text-pretty">
                          <span className="font-semibold text-paper">{item.label}:</span>{" "}
                          {item.text}
                        </p>
                      </li>
                    ))}
                  </ol>
                ) : !jokerRules && rule.type === "Three of a Kind" ? (
                  <ol className="mt-3 space-y-3 text-sm text-paper/70">
                    {THREE_OF_A_KIND_CASES.map((item, index) => (
                      <li key={item.label} className="flex gap-3">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-semibold text-gold">
                          {index + 1}
                        </span>
                        <p className="text-pretty">
                          <span className="font-semibold text-paper">{item.label}:</span>{" "}
                          {item.text}
                        </p>
                      </li>
                    ))}
                  </ol>
                ) : !jokerRules && rule.type === "Full House" ? (
                  <ol className="mt-3 space-y-3 text-sm text-paper/70">
                    {FULL_HOUSE_CASES.map((item, index) => (
                      <li key={item.label} className="flex gap-3">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-semibold text-gold">
                          {index + 1}
                        </span>
                        <p className="text-pretty">
                          <span className="font-semibold text-paper">{item.label}:</span>{" "}
                          {item.text}
                        </p>
                      </li>
                    ))}
                  </ol>
                ) : !jokerRules && rule.type === "Four of a Kind" ? (
                  <div className="mt-3 space-y-4">
                    <ol className="space-y-3 text-sm text-paper/70">
                      {FOUR_WITH_GROUP_CASES.map((item, index) => (
                        <li key={item.label} className="flex gap-3">
                          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-semibold text-gold">
                            {index + 1}
                          </span>
                          <p className="text-pretty">
                            <span className="font-semibold text-paper">{item.label}:</span>{" "}
                            {item.text}
                          </p>
                        </li>
                      ))}
                    </ol>
                    <div className="border-t border-paper/15 pt-4">
                      <p className="mb-3 text-sm font-semibold text-paper">Four of a Kind + Three Single Cards</p>
                      <ol className="space-y-3 text-sm text-paper/70">
                        {FOUR_OF_A_KIND_CASES.map((item, index) => (
                          <li key={item.label} className="flex gap-3">
                            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-semibold text-gold">
                              {index + 1}
                            </span>
                            <p className="text-pretty">
                              <span className="font-semibold text-paper">{item.label}:</span>{" "}
                              {item.text}
                            </p>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-paper/70 text-pretty">{rule.action}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10">
        <div className="mx-auto max-w-6xl px-5 py-6 flex items-center justify-between gap-3">
          <p className="text-sm text-paper/50">Strategy practice only. No real betting.</p>
          <p className="text-xs text-paper/30">Pai Gow House Way · Trainer</p>
        </div>
      </footer>
    </div>
  );
}

interface ZoneProps {
  badge: string;
  badgeClass: string;
  title: string;
  empty: string;
  cards: Card[];
  valueName?: string | undefined;
  onCardClick?: ((card: Card) => void) | undefined;
}

function HandZone({ badge, badgeClass, title, empty, cards, valueName, onCardClick }: ZoneProps) {
  return (
    <div className="rounded-2xl bg-felt-deep/50 ring-1 ring-white/10 p-5">
      <div className="flex items-center gap-2 mb-4">
        <span
          className={`size-7 rounded-lg grid place-items-center text-sm font-semibold text-paper leading-none ${badgeClass}`}
        >
          {badge}
        </span>
        <p className="text-sm font-medium text-paper/80">{title}</p>
        {valueName && <p className="ml-auto text-sm font-semibold text-gold">{valueName}</p>}
      </div>
      <div className="min-h-32 sm:min-h-36 rounded-xl border-2 border-dashed border-white/15 grid place-items-center p-3">
        {cards.length === 0 ? (
          <span className="text-sm text-paper/40">{empty}</span>
        ) : (
          <div className="flex flex-wrap gap-2 justify-center">
            {cards.map((card) => (
              <PlayingCard
                key={card.id}
                card={card}
                onClick={onCardClick ? () => onCardClick(card) : undefined}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SideTag({ label, outcome }: { label: string; outcome: Outcome }) {
  const tone =
    outcome === "win" ? "text-gold" : outcome === "lose" ? "text-paper/60" : "text-paper/70";
  return (
    <span className={tone}>
      {label}: {outcome === "win" ? "Won" : outcome === "lose" ? "Lost" : "Push"}
    </span>
  );
}
