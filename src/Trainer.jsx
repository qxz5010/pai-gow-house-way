// Recovered from the verified production release to preserve all existing behavior.
// See MIGRATION.json for original Lovable export and source-history provenance.
import React from "react";
import {
  SPEED_SET_SIZE,
  SPEED_LIMIT_MS,
  SPEED_HAND_LIMIT_MS,
  startSpeedRun,
  speedHandDeadline,
  expireSpeedHands,
  answerSpeedHand,
} from "./lib/paigow/speed-test.js";
import {
  isRed,
  RANK_LABEL,
  SUIT_SYMBOL,
  SUIT_NAME,
  evaluate5,
  evaluate2,
  accuracyQuestionTypes,
  dealPracticeTable,
  houseWay,
  compareToHouseWay,
  settle,
  cardLabel,
  effRank,
  dealSpeedHands,
  GOLDEN_RULE,
  HOUSE_WAY_RULES_JOKER,
  HOUSE_WAY_RULES,
} from "./lib/paigow/engine";
import jokerImg from "./assets/joker.png";
import jackImg from "./assets/court-jack.png";
import queenImg from "./assets/court-queen.png";
import kingImg from "./assets/court-king.png";
const COURT_NAME = {
  11: `Jack`,
  12: `Queen`,
  13: `King`,
};
const COURT_ART = {
  11: jackImg,
  12: queenImg,
  13: kingImg,
};
const PIP_LAYOUT = {
  2: [
    [50, 27],
    [50, 73, true],
  ],
  3: [
    [50, 27],
    [50, 50],
    [50, 73, true],
  ],
  4: [
    [35, 27],
    [65, 27],
    [35, 73, true],
    [65, 73, true],
  ],
  5: [
    [35, 27],
    [65, 27],
    [50, 50],
    [35, 73, true],
    [65, 73, true],
  ],
  6: [
    [35, 25],
    [65, 25],
    [35, 50],
    [65, 50],
    [35, 75, true],
    [65, 75, true],
  ],
  7: [
    [35, 24],
    [65, 24],
    [50, 37],
    [35, 50],
    [65, 50],
    [35, 76, true],
    [65, 76, true],
  ],
  8: [
    [35, 24],
    [65, 24],
    [50, 37],
    [35, 50],
    [65, 50],
    [50, 63, true],
    [35, 76, true],
    [65, 76, true],
  ],
  9: [
    [35, 20],
    [65, 20],
    [35, 37],
    [65, 37],
    [50, 50],
    [35, 63, true],
    [65, 63, true],
    [35, 80, true],
    [65, 80, true],
  ],
  10: [
    [35, 19],
    [65, 19],
    [50, 29],
    [35, 39],
    [65, 39],
    [35, 61, true],
    [65, 61, true],
    [50, 71, true],
    [35, 81, true],
    [65, 81, true],
  ],
};
function CardBack({ delayMs: e = 0, size: t = `md` }) {
  let n = t === `md` ? `w-20 h-[120px] sm:w-24 sm:h-36` : `w-12 h-[68px]`;
  return (
    <div
      className={`deal`}
      style={{
        animationDelay: `${e}ms`,
      }}
    >
      <div
        aria-label={`Face-down card`}
        className={`${n} rounded-[10px] shadow-lg relative overflow-hidden ring-1 ring-black/20 bg-ribbon`}
      >
        <div
          className={`absolute inset-1.5 rounded-[7px] border border-paper/30`}
        />
        <div
          className={`absolute inset-0 opacity-25`}
          style={{
            backgroundImage: `repeating-linear-gradient(45deg, rgba(255,255,255,0.5) 0 2px, transparent 2px 8px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.5) 0 2px, transparent 2px 8px)`,
          }}
        />
      </div>
    </div>
  );
}
function PlayingCard({
  card: e,
  onClick: t,
  delayMs: n = 0,
  size: r = `md`,
  highlighted: s,
  uprightRightIndex: l = false,
  upsideDown: u = false,
}) {
  let d = e.suit === `j`,
    f = d || isRed(e) ? `text-redsuit` : `text-blacksuit`,
    p = r === `md` ? `w-20 h-[120px] sm:w-24 sm:h-36` : `w-12 h-[68px]`,
    ee = r === `md` ? `text-6xl sm:text-7xl` : `text-3xl`,
    m = r === `md` ? `text-[13px] sm:text-[16px]` : `text-[9px]`,
    h = r === `md` ? `text-[20px] sm:text-[24px]` : `text-[12px]`,
    g = r === `md` ? `text-[14px] sm:text-[16px]` : `text-[9px]`,
    _ = COURT_NAME[e.rank],
    v = COURT_ART[e.rank],
    y = PIP_LAYOUT[e.rank],
    b = (
      <React.Fragment>
        <span className={d ? g : h}>{d ? `JKR` : RANK_LABEL[e.rank]}</span>
        {!d && <span className={g}>{SUIT_SYMBOL[e.suit]}</span>}
      </React.Fragment>
    ),
    x = `absolute flex flex-col items-center font-semibold font-card leading-none ${f}`,
    S = (
      <React.Fragment>
        <span className={`${x} top-1 left-1`}>{b}</span>
        <span
          className={`${x} ${l ? `top-1 right-1` : `bottom-1 right-1 rotate-180`}`}
        >
          {b}
        </span>
      </React.Fragment>
    );
  return (
    <div
      className={`deal`}
      style={{
        animationDelay: `${n}ms`,
      }}
    >
      <button
        type={`button`}
        onClick={t}
        disabled={!t}
        aria-label={
          d
            ? `Joker`
            : _
              ? `${_} of ${SUIT_NAME[e.suit]}`
              : `${RANK_LABEL[e.rank]} ${SUIT_SYMBOL[e.suit]}`
        }
        className={`${p} rounded-[10px] bg-paper shadow-lg grid place-items-center relative overflow-hidden transition-transform duration-200 ${u ? `rotate-180` : ``} ${t ? `cursor-pointer hover:-translate-y-1.5` : `cursor-default`} ${s ? `ring-2 ring-gold` : `ring-1 ring-black/5`}`}
      >
        {S}
        {d ? (
          <img
            src={jokerImg}
            alt={``}
            loading={`lazy`}
            className={r === `md` ? `w-14 sm:w-16 h-auto` : `w-8 h-auto`}
          />
        ) : v ? (
          <span
            className={`absolute inset-x-2 inset-y-6 flex items-center justify-center pointer-events-none`}
          >
            <img
              src={v}
              alt={``}
              loading={`lazy`}
              className={`h-full w-auto max-w-full object-contain`}
            />
          </span>
        ) : y ? (
          y.map(([t, n, r], i) => (
            <span
              className={`absolute ${m} font-card leading-none ${f}`}
              style={{
                left: `${t}%`,
                top: `${n}%`,
                transform: `translate(-50%, -50%)${r ? ` rotate(180deg)` : ``}`,
              }}
              key={i}
            >
              {SUIT_SYMBOL[e.suit]}
            </span>
          ))
        ) : (
          <span className={`${ee} font-card leading-none ${f}`}>
            {SUIT_SYMBOL[e.suit]}
          </span>
        )}
      </button>
    </div>
  );
}
const ACC_QUESTIONS = 100;
const ACC_MAX_WRONG = 5;
const ACC_WARNING_MS = 1800 * 1e3;
const ACC_LIMIT_MS = 2400 * 1e3;
const TWO_PAIR_ROWS = [
  {
    highest: `A / K / Q`,
    keepTogether: `Never — split the pairs`,
  },
  {
    highest: `J / 10 / 9`,
    keepTogether: `A among the single cards`,
  },
  {
    highest: `8 / 7 / 6`,
    keepTogether: `A or K among the single cards`,
  },
  {
    highest: `5 / 4 / 3`,
    keepTogether: `A, K, or Q among the single cards`,
  },
];
const STRAIGHT_FLUSH_CASES = [
  {
    label: `No Pair`,
    text: `Complete Hand in the High Hand; two highest single cards in the Low Hand.`,
  },
  {
    label: `Pair OR Complete Hand`,
    text: `Keep the Complete Hand in the High Hand; split the pair and place the strongest available cards in the Low Hand.`,
  },
  {
    label: `Pair AND Complete Hand`,
    text: `Place the pair in the Low Hand and the Complete Hand in the High Hand.`,
  },
  {
    label: `Two Pair`,
    text: `Apply the Two Pair House Way; break the Complete Hand as required.`,
  },
];
const JOKER_STRAIGHT_FLUSH_CASES = [
  {
    label: `No Natural Pair`,
    text: `If only four natural cards can make the Straight, Flush, or Straight Flush, use the joker to complete the High Hand and put the other two single cards low. If five or more natural cards already make a complete hand, put the joker with the remaining single card low and keep the complete hand high.`,
  },
  {
    label: `One Pair, Cannot Keep Both`,
    text: `Break the complete hand and keep the natural pair. Pair the joker with the highest single card, put the smaller pair low, and keep the larger pair high.`,
  },
  {
    label: `One Pair, Can Keep Both`,
    text: `Put the pair in the Low Hand and the complete five-card hand in the High Hand.`,
  },
  {
    label: `Two Natural Pairs`,
    text: `Break the complete hand and put the highest available pair low. If that pair uses the joker, the two natural pairs stay high. Otherwise, the joker makes Three of a Kind from the remaining natural pair in the High Hand.`,
  },
  {
    label: `Three of a Kind`,
    text: `Split off a pair for the Low Hand and keep the complete five-card hand in the High Hand.`,
  },
];
const JOKER_FULL_HOUSE_CASES = [
  {
    label: `Three of a Kind + Pair + Single`,
    text: `Play the higher pair low. If the natural pair is higher, the joker joins the Three of a Kind to make Four of a Kind high. If the joker and single card make the higher pair, they play low and the natural Full House stays high.`,
  },
];
const JOKER_TRIPS_CASES = [
  {
    label: `AAA + Joker + Three Singles`,
    text: `Split AAA: put one Ace and the joker in the Low Hand. Keep the other two Aces and all three single cards in the High Hand.`,
  },
  {
    label: `KKK or Lower + Joker + Three Singles`,
    text: `Keep the Three of a Kind in the High Hand. Put the joker with the highest single card in the Low Hand to make a pair.`,
  },
  {
    label: `Two Three of a Kinds + Joker`,
    text: `Split the higher Three of a Kind: put its pair in the Low Hand. The joker joins the lower Three of a Kind to make Four of a Kind in the High Hand.`,
  },
];
const TRIPS_CASES = [
  {
    label: `One Set`,
    text: `Keep the Three of a Kind in the High Hand and put the two highest remaining cards low. Split three Aces, or split a set when a pair can play low with a complete hand high.`,
  },
  {
    label: `Two Sets`,
    text: `Split the higher Three of a Kind: place the pair in the Low Hand and keep the lower Three of a Kind in the High Hand.`,
  },
];
const FULL_HOUSE_CASES = [
  {
    label: `Three of a Kind + One Pair`,
    text: `Split the Full House: place the pair in the Low Hand and keep the Three of a Kind in the High Hand.`,
  },
  {
    label: `Three of a Kind + Two Pairs`,
    text: `Place the higher pair in the Low Hand; retain the Full House with the lower pair in the High Hand.`,
  },
];
const QUAD_SINGLE_CASES = [
  {
    label: `AAAA / KKKK / QQQQ`,
    text: `Always split the Four of a Kind: one pair in the Low Hand and one pair in the High Hand.`,
  },
  {
    label: `JJJJ / 10-10-10-10 / 9999`,
    text: `With an Ace or King among the single cards, keep the Four of a Kind in the High Hand and place the two highest single cards in the Low Hand. Otherwise, split the Four of a Kind.`,
  },
  {
    label: `8888 / 7777 / 6666`,
    text: `With an Ace, King, or Queen among the single cards, keep the Four of a Kind in the High Hand and place the two highest single cards in the Low Hand. Otherwise, split the Four of a Kind.`,
  },
  {
    label: `5555 or Lower`,
    text: `Keep the Four of a Kind in the High Hand and place the two highest single cards in the Low Hand.`,
  },
];
const QUAD_PAIR_CASES = [
  {
    label: `Four of a Kind + One Pair + One Single`,
    text: `Put the pair in the Low Hand. Keep all four matching cards and the single card in the High Hand.`,
  },
  {
    label: `Four of a Kind + Three of a Kind`,
    text: `Compare their ranks and put the higher pair in the Low Hand. If it comes from the Four of a Kind, the High Hand is a Full House; if it comes from the Three of a Kind, the High Hand keeps the Four of a Kind.`,
  },
];
const JOKER_QUAD_CASES = [
  {
    label: `Four of a Kind + Joker + Two Singles`,
    text: `The joker always plays low with the higher single card. Keep all four matching cards and the lower single card high.`,
  },
  {
    label: `Four of a Kind + Pair + Joker`,
    text: `The joker always stays high. Compare the Four of a Kind rank with the natural pair: if the Four of a Kind is higher, split off its pair low and keep a Full House high. If the natural pair is higher, put it low and keep Five of a Kind high.`,
  },
];
function formatClock(e) {
  return `${(e / 1e3).toFixed(1)}s`;
}
function formatCountdown(e) {
  let t = Math.ceil(Math.max(0, e) / 1e3);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, `0`)}`;
}
const STATUS_LABEL = {
  correct: `House Way`,
  wrong: `Not House Way`,
  foul: `Foul split`,
};
const OUTCOME_LABEL = {
  win: `Player won`,
  lose: `Dealer won`,
  push: `Push`,
};
function PlayerCardSpread({
  cards: e = [],
  faceDown: t = false,
  onCardClick: n,
  poppedIds: r,
}) {
  let i = t ? 7 : e.length;
  return (
    <div
      className={`speed-spread flex w-fit max-w-full items-start justify-center py-2 pr-1 pt-6`}
      role={`group`}
      aria-label={
        t ? `Seven face-down player cards` : `Player cards in casino spread`
      }
    >
      {Array.from(
        {
          length: i,
        },
        (a, o) => {
          let s = e[o],
            c = s ? r?.has(s.id) : false,
            l = 50 + (i - 1 - o) * 70;
          return (
            <div
              className={`${o === 0 ? `relative` : `relative -ml-10 sm:-ml-12`} transition-transform duration-200 ${c ? `-translate-y-5` : ``}`}
              style={{
                zIndex: c ? i + 1 : i - o,
              }}
              key={s?.id ?? `card-back-${o}`}
            >
              {t || !s ? (
                <CardBack delayMs={l} />
              ) : (
                <PlayingCard
                  card={s}
                  delayMs={l}
                  highlighted={c === true}
                  uprightRightIndex={true}
                  upsideDown={true}
                  onClick={n ? () => n(s) : void 0}
                />
              )}
            </div>
          );
        },
      )}
    </div>
  );
}
function HandPreview({ label: e, high: t, low: n }) {
  return (
    <div className={`rounded-xl bg-black/20 ring-1 ring-white/10 p-3`}>
      <p
        className={`text-xs font-semibold uppercase tracking-[0.14em] text-paper/60`}
      >
        {e}
      </p>
      <div className={`mt-3 grid gap-3`}>
        <div>
          <p className={`mb-2 text-xs text-paper/60`}>
            {`High · `}
            {evaluate5(t).name}
          </p>
          <div className={`flex flex-wrap gap-1.5`}>
            {t.map((e) => (
              <PlayingCard card={e} size={`sm`} key={e.id} />
            ))}
          </div>
        </div>
        <div>
          <p className={`mb-2 text-xs text-paper/60`}>
            {`Low · `}
            {evaluate2(n).name}
          </p>
          <div className={`flex flex-wrap gap-1.5`}>
            {n.map((e) => (
              <PlayingCard card={e} size={`sm`} key={e.id} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
function Trainer() {
  let [mode, setMode] = React.useState(`training`),
    [round, setRound] = React.useState(1),
    [table, setTable] = React.useState(null),
    practiceQueue = React.useRef([]);
  function nextPracticeType() {
    return (
      practiceQueue.current.length === 0 &&
        (practiceQueue.current = accuracyQuestionTypes()),
      practiceQueue.current.shift()
    );
  }
  React.useEffect(() => {
    (setTable((e) => e ?? dealPracticeTable(nextPracticeType())),
      setAccStart((e) => e ?? Date.now()));
  }, []);
  let hand = React.useMemo(() => table?.player ?? [], [table]),
    [low, setLow] = React.useState([]),
    [showHouse, setShowHouse] = React.useState(false),
    [showdown, setShowdown] = React.useState(false),
    [score, setScore] = React.useState({
      win: 0,
      lose: 0,
      push: 0,
    }),
    [dealerOwn, setDealerOwn] = React.useState([]),
    [dealerLow, setDealerLow] = React.useState([]),
    dealerSetupRef = React.useRef(null),
    speedHands = React.useRef([]),
    [setStart, setSetStart] = React.useState(null),
    [setDone, setSetDone] = React.useState(0),
    [setErrors, setSetErrors] = React.useState(0),
    [setResult, setSetResult] = React.useState(null),
    [setLog, setSetLog] = React.useState([]),
    [now, setNow] = React.useState(() => Date.now()),
    [accAnswered, setAccAnswered] = React.useState(0),
    [accWrong, setAccWrong] = React.useState(0),
    [accDone, setAccDone] = React.useState(null),
    [accStart, setAccStart] = React.useState(null),
    [accMistakes, setAccMistakes] = React.useState([]),
    accCountedRef = React.useRef(false),
    accResultsRef = React.useRef(null);
  const speedRunRef = React.useRef(null);
  const speedTickRef = React.useRef(null);
  (React.useEffect(() => {
    if (mode !== `training` || !accDone) return;
    let t = window.requestAnimationFrame(() =>
      accResultsRef.current?.scrollIntoView({
        behavior: `smooth`,
        block: `start`,
      }),
    );
    return () => window.cancelAnimationFrame(t);
  }, [mode, accDone]),
    React.useEffect(() => {
      if (mode !== `training` || accStart === null || accDone) return;
      let t = () => {
        let e = Date.now();
        (setNow(e),
          e - accStart >= ACC_LIMIT_MS &&
            setAccDone(
              (e) =>
                e ?? {
                  answered: accAnswered,
                  wrong: accWrong,
                  passed: false,
                  reason: `timeout`,
                },
            ));
      };
      t();
      let n = window.setInterval(t, 1e3);
      return (
        window.addEventListener(`visibilitychange`, t),
        () => {
          (window.clearInterval(n),
            window.removeEventListener(`visibilitychange`, t));
        }
      );
    }, [mode, accStart, accDone, accAnswered, accWrong]),
    React.useEffect(() => {
      if (mode !== `game` || setStart === null || setResult) return;
      const tick = () => speedTickRef.current?.();
      tick();
      const timer = window.setInterval(tick, 50);
      document.addEventListener("visibilitychange", tick);
      window.addEventListener("focus", tick);
      return () => {
        window.clearInterval(timer);
        document.removeEventListener("visibilitychange", tick);
        window.removeEventListener("focus", tick);
      };
    }, [mode, setStart, setResult]));
  let elapsedMs = setResult
      ? setResult.ms
      : setStart === null
        ? 0
        : Math.max(0, now - setStart),
    speedPhase = setResult ? `done` : setStart === null ? `setup` : `running`,
    overLimit = elapsedMs > SPEED_LIMIT_MS,
    speedRemainingMs = Math.max(0, SPEED_LIMIT_MS - elapsedMs),
    handRemainingMs = speedPhase === "running" && speedRunRef.current
      ? Math.max(0, speedHandDeadline(speedRunRef.current) - now)
      : speedPhase === "done" ? 0 : SPEED_HAND_LIMIT_MS,
    accElapsedMs = accStart === null ? 0 : Math.max(0, now - accStart),
    accWarning =
      mode === `training` && !accDone && accElapsedMs >= ACC_WARNING_MS,
    accRemainingMs = Math.max(0, ACC_LIMIT_MS - accElapsedMs),
    lowIds = React.useMemo(() => new Set(low.map((e) => e.id)), [low]),
    tray = hand.filter((e) => !lowIds.has(e.id)),
    [jokerRules, setJokerRules] = React.useState(false),
    high = React.useMemo(
      () => (low.length === 2 ? hand.filter((e) => !lowIds.has(e.id)) : []),
      [hand, lowIds, low.length],
    ),
    house = React.useMemo(
      () => (hand.length === 7 ? houseWay(hand) : null),
      [hand],
    ),
    setSummary = React.useMemo(
      () => ({
        correct: setLog.filter((e) => e.status === `correct`).length,
        wrong: setLog.filter((e) => e.status === `wrong` || e.status === "timeout").length,
        foul: setLog.filter((e) => e.status === `foul`).length,
      }),
      [setLog],
    ),
    dealerLowIds = React.useMemo(
      () => new Set(dealerLow.map((e) => e.id)),
      [dealerLow],
    ),
    dealerTray = dealerOwn.filter((e) => !dealerLowIds.has(e.id)),
    dealerHigh = React.useMemo(
      () =>
        dealerLow.length === 2
          ? dealerOwn.filter((e) => !dealerLowIds.has(e.id))
          : [],
      [dealerOwn, dealerLowIds, dealerLow.length],
    ),
    dealerOwnHouse = React.useMemo(
      () => (dealerOwn.length === 7 ? houseWay(dealerOwn) : null),
      [dealerOwn],
    ),
    dealerReady = dealerLow.length === 2 && dealerHigh.length === 5,
    dealerComparison =
      dealerReady && dealerOwnHouse
        ? compareToHouseWay(dealerHigh, dealerLow, dealerOwnHouse)
        : null,
    dealerCorrect = dealerComparison?.same === true,
    dealerNeedsCorrection = dealerComparison !== null && !dealerCorrect;
  React.useEffect(() => {
    if (mode !== `game` || speedPhase !== `setup` || !dealerNeedsCorrection)
      return;
    let t = window.requestAnimationFrame(() =>
      dealerSetupRef.current?.scrollIntoView({
        behavior: `smooth`,
        block: `center`,
      }),
    );
    return () => window.cancelAnimationFrame(t);
  }, [mode, speedPhase, dealerNeedsCorrection]);
  let dealerSplit =
      mode === `game`
        ? dealerCorrect
          ? {
              high: dealerHigh,
              low: dealerLow,
            }
          : null
        : table
          ? houseWay(table.dealer)
          : null,
    complete = low.length === 2 && high.length === 5,
    result = complete && house ? compareToHouseWay(high, low, house) : null,
    settlement =
      complete && showdown && dealerSplit
        ? settle(high, low, dealerSplit.high, dealerSplit.low)
        : null;
  React.useEffect(() => {
    if (
      mode !== `training` ||
      !result ||
      !house ||
      accDone ||
      accCountedRef.current ||
      accStart === null
    )
      return;
    if (Date.now() - accStart >= ACC_LIMIT_MS) {
      setAccDone(
        (e) =>
          e ?? {
            answered: accAnswered,
            wrong: accWrong,
            passed: false,
            reason: `timeout`,
          },
      );
      return;
    }
    ((accCountedRef.current = true),
      result.same ||
        setAccMistakes((e) => [
          ...e,
          {
            question: accAnswered + 1,
            cards: [...hand],
            yourHigh: [...high],
            yourLow: [...low],
            houseHigh: [...house.high],
            houseLow: [...house.low],
            rule: house.rule,
            detail: house.detail,
            foul: !result.legal,
          },
        ]));
    let t = accWrong + +!result.same,
      n = accAnswered + 1;
    (setAccWrong(t),
      setAccAnswered(n),
      (t > ACC_MAX_WRONG || n >= ACC_QUESTIONS) &&
        setAccDone(
          (e) =>
            e ?? {
              answered: n,
              wrong: t,
              passed: t <= ACC_MAX_WRONG,
              reason: t > ACC_MAX_WRONG ? `mistakes` : `completed`,
            },
        ));
  }, [
    mode,
    result,
    house,
    hand,
    high,
    low,
    accDone,
    accWrong,
    accAnswered,
    accStart,
  ]);
  function resetAccTest() {
    let e = Date.now();
    (setAccStart(e),
      setNow(e),
      setAccAnswered(0),
      setAccWrong(0),
      setAccDone(null),
      setAccMistakes([]),
      (accCountedRef.current = false));
  }
  let callRef = React.useRef(null);
  React.useEffect(() => {
    mode === `game` &&
      speedPhase === `running` &&
      !showdown &&
      complete &&
      callRef.current?.scrollIntoView({
        behavior: `smooth`,
        block: `center`,
      });
  }, [mode, speedPhase, showdown, complete]);
  function speedEntry(index, call = null) {
    const cards = speedHands.current[index];
    const recommendation = houseWay(cards);
    const selectedHigh = index === setDone ? high : [];
    const selectedLow = index === setDone ? low : [];
    const comparison = selectedHigh.length === 5 && selectedLow.length === 2
      ? compareToHouseWay(selectedHigh, selectedLow, recommendation)
      : { legal: false, same: false };
    const expected = selectedHigh.length === 5 && selectedLow.length === 2
      ? settle(selectedHigh, selectedLow, dealerHigh, dealerLow)
      : settle(recommendation.high, recommendation.low, dealerHigh, dealerLow);
    const correct = call !== null && comparison.legal && comparison.same && call === expected.outcome;
    return {
      status: !comparison.legal ? "foul" : correct ? "correct" : "wrong",
      yourHigh: selectedHigh.map(cardLabel).join(" "),
      yourLow: selectedLow.map(cardLabel).join(" "),
      yourHighName: selectedHigh.length === 5 ? evaluate5(selectedHigh).name : "Incomplete",
      yourLowName: selectedLow.length === 2 ? evaluate2(selectedLow).name : "Incomplete",
      houseHigh: recommendation.high.map(cardLabel).join(" "),
      houseLow: recommendation.low.map(cardLabel).join(" "),
      houseHighName: evaluate5(recommendation.high).name,
      houseLowName: evaluate2(recommendation.low).name,
      rule: recommendation.rule,
      outcome: call,
      actualOutcome: expected.outcome,
      correct,
    };
  }
  function applySpeedRun(run, firstHand = false) {
    const previous = speedRunRef.current;
    speedRunRef.current = run;
    setSetDone(run.index);
    setSetErrors(run.errors);
    setSetLog(run.entries);
    setSetResult(run.result);
    if (run.result) setShowdown(true);
    else if (firstHand || !previous || previous.index !== run.index) dealSpeedPlayer(run.index);
  }
  speedTickRef.current = () => {
    const run = speedRunRef.current;
    if (mode !== "game" || !run || run.result) return;
    const timestamp = Date.now();
    setNow(timestamp);
    const next = expireSpeedHands(run, timestamp, index => speedEntry(index));
    if (next !== run) applySpeedRun(next);
  };
  function revealShowdown(call) {
    const run = speedRunRef.current;
    // Lock each displayed question immediately, including double-clicks and
    // clicks arriving as its timer advances to the next hand.
    if (!complete || showdown || !dealerSplit || mode !== "game" ||
      !run || run.result || run.index !== setDone) return;
    const timestamp = Date.now();
    const entry = speedEntry(run.index, call);
    const answered = answerSpeedHand(run, timestamp, entry, entry.correct, index => speedEntry(index));
    if (answered.accepted) setScore(previous => ({ ...previous, [call]: previous[call] + 1 }));
    setNow(timestamp);
    applySpeedRun(answered.run);
  }
  function place(t) {
    showdown ||
      (mode === `training` && (result !== null || accDone)) ||
      (mode === `game` && speedPhase === `setup`) ||
      (low.length < 2 &&
        setLow((e) => [...e, t].sort((e, t) => effRank(t) - effRank(e))));
  }
  function remove(t) {
    showdown ||
      (mode === `training` && (result !== null || accDone)) ||
      setLow((e) => e.filter((e) => e.id !== t.id));
  }
  function placeDealer(e) {
    speedPhase === `setup` &&
      dealerLow.length < 2 &&
      setDealerLow((t) => [...t, e].sort((e, t) => effRank(t) - effRank(e)));
  }
  function removeDealer(e) {
    speedPhase === `setup` &&
      setDealerLow((t) => t.filter((t) => t.id !== e.id));
  }
  function clearHand() {
    (setLow([]), setShowHouse(false), setShowdown(false));
  }
  function dealAccuracy(e = false) {
    if (!e && accStart !== null && Date.now() - accStart >= ACC_LIMIT_MS) {
      setAccDone(
        (e) =>
          e ?? {
            answered: accAnswered,
            wrong: accWrong,
            passed: false,
            reason: `timeout`,
          },
      );
      return;
    }
    (clearHand(),
      (accCountedRef.current = false),
      setTable(dealPracticeTable(nextPracticeType())),
      setRound((e) => e + 1));
  }
  function dealSpeedPlayer(e) {
    let t = speedHands.current[e];
    t &&
      (clearHand(),
      setTable({
        player: t,
        dealer: dealerOwn,
      }),
      setRound((e) => e + 1));
  }
  function prepareSpeedHands() {
    let [e, ...t] = dealSpeedHands();
    ((speedHands.current = t),
      setDealerOwn(e),
      setDealerLow([]),
      setTable({
        player: t[0],
        dealer: e,
      }),
      clearHand());
  }
  function startSet() {
    if (!dealerCorrect) return;
    const timestamp = Date.now();
    setSetStart(timestamp);
    setNow(timestamp);
    setScore({ win: 0, lose: 0, push: 0 });
    applySpeedRun(startSpeedRun(timestamp), true);
  }
  function restartSet() {
    speedRunRef.current = null;
    (setSetStart(null),
      setSetResult(null),
      setSetDone(0),
      setSetErrors(0),
      setSetLog([]),
      setScore({
        win: 0,
        lose: 0,
        push: 0,
      }),
      prepareSpeedHands());
  }
  function changeMode(n) {
    if (n !== mode) speedRunRef.current = null;
    n !== mode &&
      (setMode(n),
      setSetStart(null),
      setSetResult(null),
      setSetDone(0),
      setSetErrors(0),
      setSetLog([]),
      setScore({
        win: 0,
        lose: 0,
        push: 0,
      }),
      resetAccTest(),
      (practiceQueue.current = []),
      n === `game` ? prepareSpeedHands() : dealAccuracy(true));
  }
  function setHouseWay() {
    showdown ||
      !house ||
      (mode === `training` && (result !== null || accDone)) ||
      (mode === `game` && speedPhase === `setup`) ||
      (setLow(house.low), setShowHouse(true));
  }
  return !table || !house ? (
    <div
      className={`page-shell min-h-screen text-paper font-sans antialiased grid place-items-center`}
    >
      <p
        className={`text-sm text-paper/60 tracking-wide`}
      >{`Shuffling the deck…`}</p>
    </div>
  ) : (
    <div className={`page-shell min-h-screen text-paper font-sans antialiased`}>
      <header className={`border-b border-white/10 bg-felt-deep/60`}>
        <div
          className={`mx-auto max-w-6xl px-5 py-4 flex items-center justify-between gap-4`}
        >
          <div className={`flex items-center gap-3`}>
            <div
              className={`size-10 rounded-xl bg-ribbon grid place-items-center ring-1 ring-white/10`}
            >
              <span
                className={`font-card text-xl font-semibold text-paper leading-none`}
              >{`P`}</span>
            </div>
            <div className={`leading-tight`}>
              <p
                className={`text-lg font-semibold text-balance`}
              >{`Pai Gow House Way`}</p>
              <p
                className={`text-xs text-paper/50 tracking-wide`}
              >{`Face-Up Pai Gow Trainer`}</p>
            </div>
          </div>
          <div className={`flex items-center gap-3`}>
            <span
              className={`hidden lg:inline text-sm text-paper/60`}
            >{`Hand-splitting practice · No real betting`}</span>
            <div
              className={`flex items-center gap-2`}
              role={`group`}
              aria-label={`Training mode`}
            >
              <span
                className={`hidden sm:inline text-xs font-semibold uppercase tracking-[0.18em] text-paper/50`}
              >{`Training Mode`}</span>
              <div
                className={`flex rounded-full bg-felt-deep/60 p-1 ring-1 ring-white/10`}
              >
                {[`training`, `game`].map((t) => (
                  <button
                    type={`button`}
                    onClick={() => changeMode(t)}
                    aria-pressed={mode === t}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${mode === t ? `bg-gold text-ink` : `text-paper/60 hover:text-paper`}`}
                    key={t}
                  >
                    {t === `training` ? `Accuracy` : `Speed`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>
      <main className={`mx-auto max-w-6xl px-5`}>
        <section className={`py-10 sm:py-14`}>
          <div className={`max-w-2xl`}>
            <p
              className={`text-sm font-medium uppercase tracking-[0.22em] text-gold`}
            >
              {mode === `training`
                ? `Training Mode · Accuracy`
                : `Training Mode · Speed`}
            </p>
            <h1
              className={`mt-3 text-5xl sm:text-6xl font-semibold leading-none text-balance`}
            >
              {`Seven cards in.`}
              <br className={`hidden sm:block`} />
              {`Two winning hands out.`}
            </h1>
            {mode === `game` && (
              <p
                className={`mt-4 text-base text-paper/70 text-pretty max-w-[56ch]`}
              >{`You are the banker. One 53-card deck deals your hand and six player hands. Set your own hand first, then split and compare the six player hands before the clock runs out.`}</p>
            )}
          </div>
        </section>
        <section
          className={`relative rounded-[28px] felt-sheen ring-1 ring-white/10 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)] overflow-hidden`}
        >
          <div
            className={`absolute inset-3 rounded-[20px] border border-white/10 pointer-events-none`}
          />
          <div className={`relative px-5 sm:px-8 py-8 sm:py-10`}>
            {mode === `training` && (
              <React.Fragment>
                <div
                  className={`mb-5 rounded-2xl bg-felt-deep/50 ring-1 ring-white/10 p-4 flex flex-wrap items-center gap-4`}
                >
                  <div>
                    <p
                      className={`text-xs font-semibold uppercase tracking-[0.16em] text-paper/50`}
                    >
                      {`Accuracy Test · `}
                      {ACC_QUESTIONS}
                      {` Hands · Up to `}
                      {ACC_MAX_WRONG}
                      {` wrong allowed · 40 min limit`}
                    </p>
                    <p
                      className={`font-card text-4xl font-semibold leading-none tabular-nums text-paper`}
                    >
                      {Math.min(
                        accAnswered + (accDone || result ? 0 : 1),
                        ACC_QUESTIONS,
                      )}
                      <span className={`text-paper/40 text-2xl`}>
                        {` / `}
                        {ACC_QUESTIONS}
                      </span>
                    </p>
                    <p className={`mt-1 text-xs text-paper/45`}>
                      {accDone
                        ? `Test finished`
                        : result
                          ? `Answered — deal the next hand`
                          : `Current question`}
                    </p>
                  </div>
                  <div className={`h-10 w-px bg-white/10`} />
                  <div className={`text-sm text-paper/70`}>
                    <p>
                      {`Wrong`}
                      {` `}
                      <span
                        className={`font-semibold ${accWrong > 0 ? `text-ribbon` : `text-gold`}`}
                      >
                        {accWrong}
                      </span>
                      {` `}
                      {`of `}
                      {ACC_MAX_WRONG}
                      {` allowed`}
                    </p>
                    <p className={`mt-1 text-xs text-paper/50`}>
                      {`Correct so far: `}
                      <span className={`font-semibold text-paper/80`}>
                        {accAnswered - accWrong}
                      </span>
                    </p>
                  </div>
                  <button
                    type={`button`}
                    onClick={() => {
                      ((practiceQueue.current = []),
                        resetAccTest(),
                        dealAccuracy(true));
                    }}
                    className={`ml-auto rounded-full bg-white/5 hover:bg-white/10 transition-colors py-2 px-4 text-sm font-medium text-paper/80 ring-1 ring-white/10`}
                  >{`Restart Test`}</button>
                </div>
                {accWarning && (
                  <div
                    role={`status`}
                    className={`mb-5 flex flex-wrap items-center gap-4 rounded-2xl bg-ribbon/20 px-5 py-4 ring-2 ring-ribbon/70`}
                  >
                    <div>
                      <p
                        className={`text-sm font-bold uppercase tracking-[0.12em] text-paper`}
                      >{`10-minute warning`}</p>
                      <p
                        className={`mt-1 text-sm text-paper/75`}
                      >{`Finish the remaining questions before the 40-minute limit.`}</p>
                    </div>
                    <p
                      role={`timer`}
                      aria-live={`off`}
                      className={`ml-auto font-card text-4xl font-bold tabular-nums text-paper`}
                    >
                      {formatCountdown(accRemainingMs)}
                    </p>
                  </div>
                )}
                {accDone && (
                  <div
                    ref={accResultsRef}
                    className={`mb-5 rounded-2xl p-5 ring-1 ${accDone.passed ? `bg-gold/15 ring-gold/40` : `bg-ribbon/20 ring-ribbon/40`}`}
                  >
                    <p
                      className={`text-2xl font-semibold ${accDone.passed ? `text-gold` : `text-paper`}`}
                    >
                      {accDone.passed ? `Test passed.` : `Test not passed.`}
                    </p>
                    <p
                      className={`mt-2 text-sm text-paper/70 max-w-[70ch] text-pretty`}
                    >
                      {accDone.answered}
                      {` `}
                      {accDone.answered === 1 ? `hand` : `hands`}
                      {` answered with`}
                      {` `}
                      <span className={`font-semibold text-ribbon`}>
                        {accDone.wrong}
                      </span>
                      {` `}
                      {accDone.wrong === 1 ? `mistake` : `mistakes`}
                      {`.`}
                      {` `}
                      {accDone.passed
                        ? `At most ${ACC_MAX_WRONG} mistakes are allowed — well played.`
                        : accDone.reason === `timeout`
                          ? `The 40-minute limit expired before all ${ACC_QUESTIONS} hands were finished. Press Restart Test to try again.`
                          : `More than ${ACC_MAX_WRONG} mistakes — press Restart Test to try the full ${ACC_QUESTIONS} hands again.`}
                    </p>
                  </div>
                )}
                {accDone && (
                  <section
                    aria-labelledby={`accuracy-review-title`}
                    className={`mb-5 rounded-2xl bg-felt-deep/50 ring-1 ring-white/10 p-4 sm:p-5`}
                  >
                    <div className={`flex flex-wrap items-center gap-3`}>
                      <h2
                        id={`accuracy-review-title`}
                        className={`text-lg font-semibold text-paper`}
                      >{`Mistakes to Review`}</h2>
                      <span
                        className={`rounded-full bg-ribbon/20 px-2.5 py-1 text-xs font-semibold text-paper/80`}
                      >
                        {accMistakes.length}
                        {` `}
                        {accMistakes.length === 1 ? `hand` : `hands`}
                      </span>
                    </div>
                    {accMistakes.length === 0 ? (
                      <p
                        className={`mt-3 text-sm text-paper/60`}
                      >{`No mistakes in this test.`}</p>
                    ) : (
                      <ol className={`mt-4 grid gap-4`}>
                        {accMistakes.map((e) => (
                          <li
                            className={`rounded-xl bg-white/[0.04] ring-1 ring-white/10 p-4`}
                            key={e.question}
                          >
                            <div
                              className={`flex flex-wrap items-center gap-2`}
                            >
                              <span
                                className={`grid size-8 place-items-center rounded-lg bg-ribbon text-sm font-semibold text-paper`}
                              >
                                {e.question}
                              </span>
                              <h3 className={`font-semibold text-paper`}>
                                {`Question `}
                                {e.question}
                              </h3>
                              <span className={`text-xs text-ribbon`}>
                                {e.foul ? `Foul split` : `Incorrect split`}
                              </span>
                            </div>
                            <p
                              className={`mt-4 mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-paper/55`}
                            >{`Original Seven Cards`}</p>
                            <div className={`flex flex-wrap gap-1.5`}>
                              {e.cards.map((e) => (
                                <PlayingCard card={e} size={`sm`} key={e.id} />
                              ))}
                            </div>
                            <div className={`mt-4 grid gap-3 md:grid-cols-2`}>
                              <HandPreview
                                label={`Your Split`}
                                high={e.yourHigh}
                                low={e.yourLow}
                              />
                              <HandPreview
                                label={`House Way`}
                                high={e.houseHigh}
                                low={e.houseLow}
                              />
                            </div>
                            <div
                              className={`mt-4 rounded-xl bg-gold/10 ring-1 ring-gold/25 p-3`}
                            >
                              <p className={`text-sm font-semibold text-gold`}>
                                {e.rule}
                              </p>
                              <p className={`mt-1 text-sm text-paper/70`}>
                                {e.detail}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ol>
                    )}
                  </section>
                )}
              </React.Fragment>
            )}
            {mode === `game` && (
              <React.Fragment>
                <div
                  className={`mb-5 rounded-2xl bg-felt-deep/50 ring-1 p-4 flex flex-wrap items-center gap-4 ${overLimit ? `ring-ribbon/60 bg-ribbon/10` : `ring-white/10`}`}
                >
                  <div>
                    <p
                      className={`text-xs font-semibold uppercase tracking-[0.16em] text-paper/50`}
                    >
                      {`Timed Set · 1 Dealer + `}
                      {SPEED_SET_SIZE}
                      {` Players · `}
                      {SPEED_LIMIT_MS / 1e3}
                      {`s total · max 6s per hand`}
                    </p>
                    <p
                      className={`font-card text-4xl font-semibold leading-none tabular-nums ${overLimit ? `text-ribbon` : setResult && setResult.passed ? `text-gold` : `text-paper`}`}
                    >
                      {formatClock(elapsedMs)}
                    </p>
                    <p
                      className={`mt-1 text-xs ${overLimit ? `text-ribbon/90` : `text-paper/45`}`}
                    >
                      {overLimit
                        ? `Over the 35s limit`
                        : setResult
                          ? `Total time`
                          : speedPhase === `setup`
                            ? dealerCorrect
                              ? `Press Start Set to begin`
                              : dealerReady
                                ? `Correct your dealer split`
                                : `Set your own hand first`
                            : `Elapsed`}
                    </p>
                  </div>
                  <div className="text-sm text-paper/70" aria-live="off">
                    <p className="text-xs text-paper/50">Total time remaining</p>
                    <p className="font-card text-3xl tabular-nums text-paper" aria-label="Total time remaining">
                      {formatClock(speedRemainingMs)}
                    </p>
                    <p className="mt-1 text-xs text-paper/50">Current hand time remaining</p>
                    <p className={`font-card text-3xl tabular-nums ${handRemainingMs <= 2000 ? "text-ribbon" : "text-gold"}`} aria-label="Current hand time remaining">
                      {formatClock(handRemainingMs)}
                    </p>
                  </div>
                  <div className={`h-10 w-px bg-white/10`} />
                  <div className={`text-sm text-paper/70`}>
                    <p>
                      {`Player`}
                      {` `}
                      <span className={`font-semibold text-gold`}>
                        {Math.min(setDone + +!setResult, SPEED_SET_SIZE)}
                      </span>
                      {` `}
                      {`of `}
                      {SPEED_SET_SIZE}
                    </p>
                    <p className={`mt-1 text-xs text-paper/50`}>
                      {`Wrong or timed out: `}
                      <span className={`font-semibold text-paper/80`}>
                        {setErrors}
                      </span>
                    </p>
                  </div>
                  <button
                    type={`button`}
                    onClick={speedPhase === `setup` ? startSet : restartSet}
                    disabled={speedPhase === `setup` && !dealerCorrect}
                    className={`ml-auto rounded-full bg-white/5 hover:bg-white/10 disabled:opacity-40 transition-colors py-2 px-4 text-sm font-medium text-paper/80 ring-1 ring-white/10`}
                  >
                    {speedPhase === `setup` ? `Start Set` : `New Set`}
                  </button>
                  <span className={`text-xs text-paper/50`}>
                    {`W `}
                    {score.win}
                    {` · L `}
                    {score.lose}
                    {` · P `}
                    {score.push}
                  </span>
                </div>
                {setResult && (
                  <div
                    className={`mb-5 rounded-2xl p-5 ring-1 ${setResult.passed ? `bg-gold/15 ring-gold/40` : `bg-ribbon/20 ring-ribbon/40`}`}
                  >
                    <p
                      className={`text-2xl font-semibold ${setResult.passed ? `text-gold` : `text-paper`}`}
                    >
                      {setResult.passed ? `Set passed.` : `Set not passed.`}
                    </p>
                    <p
                      className={`mt-2 text-sm text-paper/70 max-w-[70ch] text-pretty`}
                    >
                      {SPEED_SET_SIZE}
                      {` players in`}
                      {` `}
                      <span
                        className={`font-semibold tabular-nums ${setResult.ms > SPEED_LIMIT_MS ? `text-ribbon` : `text-paper/90`}`}
                      >
                        {formatClock(setResult.ms)}
                      </span>
                      {` `}
                      {`with `}
                      {setResult.errors}
                      {` `}
                      {setResult.errors === 1 ? `mistake` : `mistakes`}
                      {`.`}
                      {` `}
                      {setResult.passed
                        ? `All six splits and calls were correct within each hand's time limit and 35 seconds total.`
                        : `All six hands must be answered correctly. A wrong split, wrong call, or timeout means the set is not passed.`}
                    </p>
                  </div>
                )}
                {setResult && setLog.length > 0 && (
                  <div
                    className={`mb-5 rounded-2xl bg-felt-deep/50 ring-1 ring-white/10 p-4 sm:p-5`}
                  >
                    <div className={`flex flex-wrap items-center gap-3 mb-4`}>
                      <p
                        className={`text-sm font-semibold uppercase tracking-[0.16em] text-paper/70`}
                      >{`Hand-by-hand Review`}</p>
                      <div className={`h-px flex-1 bg-white/10`} />
                      <span className={`text-xs text-paper/50`}>
                        <span className={`font-semibold text-gold`}>
                          {setSummary.correct}
                        </span>
                        {` correct ·`}
                        {` `}
                        <span className={`font-semibold text-paper/80`}>
                          {setSummary.wrong}
                        </span>
                        {` wrong ·`}
                        {` `}
                        <span className={`font-semibold text-ribbon`}>
                          {setSummary.foul}
                        </span>
                        {` foul`}
                      </span>
                    </div>
                    <ul className={`grid gap-2`}>
                      {setLog.map((e) => (
                        <li
                          className={`rounded-xl bg-white/[0.03] ring-1 ring-white/10 p-3`}
                          key={e.player}
                        >
                          <div
                            className={`flex flex-wrap items-center gap-x-3 gap-y-1`}
                          >
                            <span
                              className={`size-7 shrink-0 rounded-lg bg-ink ring-1 ring-white/15 grid place-items-center text-xs font-semibold text-paper leading-none`}
                            >
                              {e.player}
                            </span>
                            <span
                              className={`text-sm font-semibold ${e.status === `correct` ? `text-gold` : `text-ribbon`}`}
                            >
                              {e.status === "timeout" ? "Time expired" : STATUS_LABEL[e.status]}
                            </span>
                            {e.status !== "timeout" && e.outcome !== e.actualOutcome && (
                              <span
                                className={`text-sm font-semibold text-ribbon`}
                              >{`Wrong call`}</span>
                            )}
                            <span className={`text-xs text-paper/50`}>
                              {e.status === "timeout" ? "No answer — automatically skipped" : `You called ${OUTCOME_LABEL[e.outcome]}`}
                              {e.status !== "timeout" && e.outcome !== e.actualOutcome &&
                                ` · actually ${OUTCOME_LABEL[e.actualOutcome]}`}
                            </span>
                            <span
                              className={`ml-auto text-xs text-paper/40 tabular-nums`}
                            >
                              {formatClock(e.atMs)}
                            </span>
                          </div>
                          {e.status !== `correct` && (
                            <div className={`mt-3 grid gap-3 sm:grid-cols-2`}>
                              <div>
                                <p
                                  className={`text-[11px] font-semibold uppercase tracking-[0.14em] text-paper/45`}
                                >{`Your Split`}</p>
                                <p className={`mt-1 text-sm text-paper/85`}>
                                  <span className={`font-semibold`}>
                                    {e.yourHighName}
                                  </span>
                                  {` `}
                                  <span className={`font-mono text-xs`}>
                                    {e.yourHigh}
                                  </span>
                                  <span
                                    className={`text-paper/50`}
                                  >{` + `}</span>
                                  <span className={`font-semibold`}>
                                    {e.yourLowName}
                                  </span>
                                  {` `}
                                  <span className={`font-mono text-xs`}>
                                    {e.yourLow}
                                  </span>
                                </p>
                              </div>
                              <div>
                                <p
                                  className={`text-[11px] font-semibold uppercase tracking-[0.14em] text-gold/80`}
                                >{`House Way`}</p>
                                <p className={`mt-1 text-sm text-paper/85`}>
                                  <span className={`font-semibold`}>
                                    {e.houseHighName}
                                  </span>
                                  {` `}
                                  <span className={`font-mono text-xs`}>
                                    {e.houseHigh}
                                  </span>
                                  <span
                                    className={`text-paper/50`}
                                  >{` + `}</span>
                                  <span className={`font-semibold`}>
                                    {e.houseLowName}
                                  </span>
                                  {` `}
                                  <span className={`font-mono text-xs`}>
                                    {e.houseLow}
                                  </span>
                                </p>
                              </div>
                              <p
                                className={`sm:col-span-2 text-xs text-paper/55 text-pretty`}
                              >
                                {e.rule}
                              </p>
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {speedPhase === `setup` && (
                  <div>
                    <div className={`flex items-center gap-3 mb-5`}>
                      <span
                        className={`text-xs font-medium uppercase tracking-[0.18em] text-paper/60`}
                      >{`Step 1 · Set Your Own Dealer Hand`}</span>
                      <div className={`h-px flex-1 bg-white/10`} />
                      {!dealerNeedsCorrection && (
                        <button
                          type={`button`}
                          onClick={prepareSpeedHands}
                          className={`rounded-full bg-white/5 hover:bg-white/10 transition-colors py-1.5 px-4 text-xs font-medium text-paper/80 ring-1 ring-white/10`}
                        >{`New Dealer Hand`}</button>
                      )}
                    </div>
                    <div
                      className={`flex gap-2 sm:gap-3 justify-center flex-wrap min-h-28 sm:min-h-32`}
                    >
                      {dealerTray.length === 0 ? (
                        <span
                          className={`self-center text-sm text-paper/40`}
                        >{`Dealer hand is set — press Start Set`}</span>
                      ) : (
                        dealerTray.map((e, t) => (
                          <PlayingCard
                            card={e}
                            delayMs={40 + t * 50}
                            onClick={() => placeDealer(e)}
                            key={e.id}
                          />
                        ))
                      )}
                    </div>
                    {dealerNeedsCorrection && (
                      <div
                        ref={dealerSetupRef}
                        role={`alert`}
                        className={`mt-5 flex flex-wrap items-center gap-4 rounded-2xl border-2 border-[#ffb3b3] bg-[#831c2b] px-5 py-5 text-white ring-4 ring-ribbon/70 shadow-[0_18px_42px_rgba(0,0,0,0.45)]`}
                      >
                        <span
                          aria-hidden={`true`}
                          className={`grid size-10 shrink-0 place-items-center rounded-full bg-white text-2xl font-black text-[#831c2b]`}
                        >{`!`}</span>
                        <p
                          className={`text-xl font-black uppercase leading-tight tracking-wide sm:text-2xl`}
                        >{`Incorrect split`}</p>
                        <button
                          type={`button`}
                          onClick={restartSet}
                          className={`ml-auto rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#831c2b] transition-colors hover:bg-[#ffe8e8]`}
                        >{`Deal New Set`}</button>
                      </div>
                    )}
                    {dealerCorrect && (
                      <p
                        role={`status`}
                        className={`mt-5 rounded-xl bg-gold/15 px-4 py-3 text-sm font-semibold text-gold ring-1 ring-gold/40`}
                      >{`Dealer split matches the House Way. Press Start Set when ready.`}</p>
                    )}
                    <p
                      className={`mt-5 text-xs text-paper/50`}
                    >{`Pick two cards for your dealer Low Hand — the clock only starts once your own hand is set. Click a card in the Low Hand to take it back.`}</p>
                    <div
                      className={`mt-5 grid grid-cols-1 md:grid-cols-2 gap-5`}
                    >
                      <HandZone
                        badge={`5`}
                        badgeClass={`bg-ribbon`}
                        title={`Dealer High Hand · Five Cards`}
                        empty={`Filled automatically once you pick your Low Hand`}
                        cards={dealerHigh}
                        valueName={
                          dealerHigh.length === 5
                            ? evaluate5(dealerHigh).name
                            : void 0
                        }
                      />
                      <HandZone
                        badge={`2`}
                        badgeClass={`bg-ink ring-1 ring-white/15`}
                        title={`Dealer Low Hand · Two Cards`}
                        empty={`Pick two cards`}
                        cards={dealerLow}
                        valueName={
                          dealerLow.length === 2
                            ? evaluate2(dealerLow).name
                            : void 0
                        }
                        onCardClick={(e) => removeDealer(e)}
                        error={dealerNeedsCorrection}
                      />
                    </div>
                    {dealerOwnHouse && (
                      <p
                        className={`mt-4 text-xs text-paper/45 max-w-[70ch] text-pretty`}
                      >
                        {`House Way for your own hand: `}
                        {dealerOwnHouse.rule}
                      </p>
                    )}
                  </div>
                )}
              </React.Fragment>
            )}
            {(mode === `training` || speedPhase !== `setup`) && (
              <React.Fragment>
                <div className={`flex items-center gap-3 mt-8 mb-6`}>
                  <span
                    className={`text-xs font-medium uppercase tracking-[0.18em] text-paper/60`}
                  >
                    {mode === `game`
                      ? `Player Hand · Face Up`
                      : complete
                        ? `Your Split`
                        : `Your Deal Tray`}
                  </span>
                  <div className={`h-px flex-1 bg-white/10`} />
                  <span className={`text-sm font-semibold text-gold`}>
                    {mode === `game`
                      ? `Player ${Math.min(setDone + +!setResult, SPEED_SET_SIZE)}`
                      : `Round ${round}`}
                  </span>
                </div>
                {(mode === `game` || !complete) && (
                  <React.Fragment>
                    <div className={`flex justify-center min-h-28 sm:min-h-32`}>
                      {mode === `game` && speedPhase === `setup` ? (
                        <PlayerCardSpread faceDown={true} />
                      ) : mode === `game` ? (
                        <PlayerCardSpread
                          cards={hand}
                          poppedIds={lowIds}
                          onCardClick={
                            speedPhase === `running` && !showdown
                              ? (e) => (lowIds.has(e.id) ? remove(e) : place(e))
                              : void 0
                          }
                        />
                      ) : tray.length === 0 ? (
                        <span
                          className={`self-center text-sm text-paper/40`}
                        >{`Low Hand picked — High Hand is set`}</span>
                      ) : (
                        tray.map((e, t) => (
                          <PlayingCard
                            card={e}
                            delayMs={50 + t * 70}
                            onClick={() => place(e)}
                            key={e.id}
                          />
                        ))
                      )}
                    </div>
                    <div className={`mt-6 flex items-center gap-2`}>
                      <span className={`text-xs text-paper/50`}>
                        {mode === `game` && speedPhase === `setup`
                          ? `Your own hand is set below — press Start Set to reveal and time player 1.`
                          : mode === `game` && speedPhase === `done`
                            ? `The timed set is complete. Start a new set to play again.`
                            : `Pick two cards for the Low Hand — the other five form the High Hand automatically.`}
                      </span>
                      {(mode === `training`
                        ? low.length > 0
                        : speedPhase === `running` && !showdown) && (
                        <span
                          className={`text-xs text-paper/40`}
                        >{`Click a card in the Low Hand to take it back`}</span>
                      )}
                    </div>
                    {mode === `training` && low.length > 0 && !complete && (
                      <div className={`mt-6`}>
                        <p
                          className={`mb-2 text-center text-xs font-semibold uppercase tracking-[0.16em] text-paper/50`}
                        >
                          {`Low Hand · `}
                          {low.length}
                          {` of 2 selected`}
                        </p>
                        <div className={`flex justify-center gap-2 sm:gap-3`}>
                          {low.map((e) => (
                            <PlayingCard
                              card={e}
                              onClick={() => remove(e)}
                              key={e.id}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                )}
                {complete && !(mode === `game` && speedPhase === `running`) && (
                  <div
                    className={`mt-6 flex flex-wrap items-start justify-center gap-8 sm:gap-14`}
                  >
                    <div>
                      <p
                        className={`text-xs font-semibold uppercase tracking-[0.16em] text-paper/50 text-center`}
                      >
                        {mode === `game` ? `Player High` : `High Hand`}
                        {` · `}
                        {evaluate5(high).name}
                      </p>
                      <div
                        className={`mt-2 flex gap-2 sm:gap-3 flex-wrap justify-center`}
                      >
                        {high.map((t) => (
                          <PlayingCard
                            card={t}
                            upsideDown={mode === `game`}
                            key={t.id}
                          />
                        ))}
                      </div>
                    </div>
                    <div>
                      <p
                        className={`text-xs font-semibold uppercase tracking-[0.16em] text-paper/50 text-center`}
                      >
                        {mode === `game` ? `Player Low` : `Low Hand`}
                        {` · `}
                        {evaluate2(low).name}
                      </p>
                      <div
                        className={`mt-2 flex gap-2 sm:gap-3 justify-center`}
                      >
                        {low.map((t) => (
                          <PlayingCard
                            card={t}
                            upsideDown={mode === `game`}
                            onClick={
                              mode === `training` && !result
                                ? () => remove(t)
                                : void 0
                            }
                            key={t.id}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                {mode === `game` &&
                  speedPhase === `running` &&
                  !showdown &&
                  complete && (
                    <div
                      ref={callRef}
                      className={`my-8 flex items-center gap-4 border-y border-gold/20 bg-black/20 px-3 py-4`}
                    >
                      <p
                        className={`hidden shrink-0 text-[11px] font-semibold uppercase leading-tight tracking-[0.2em] text-gold sm:block`}
                      >
                        {`Call`}
                        <br />
                        {`the result`}
                      </p>
                      <div
                        className={`flex flex-1 flex-wrap items-center justify-center gap-3`}
                      >
                        {[`win`, `push`, `lose`].map((e) => (
                          <button
                            type={`button`}
                            onClick={() => revealShowdown(e)}
                            className={`rounded-full bg-gold hover:brightness-110 transition-all py-2.5 px-8 text-sm font-semibold text-ink ring-1 ring-white/10`}
                            key={e}
                          >
                            {e === `win`
                              ? `Win`
                              : e === `push`
                                ? `Tie`
                                : `Lose`}
                          </button>
                        ))}
                      </div>
                      <p
                        className={`hidden max-w-[18ch] shrink-0 text-xs text-paper/45 lg:block`}
                      >{`Your High vs dealer High, your Low vs dealer Low.`}</p>
                    </div>
                  )}
                {mode === `game` && speedPhase !== `setup` && dealerSplit && (
                  <React.Fragment>
                    <div className={`flex items-center gap-3 mt-8 mb-4`}>
                      <span
                        className={`text-xs font-medium uppercase tracking-[0.18em] text-gold`}
                      >{`Dealer · Your Own Hand`}</span>
                      <div className={`h-px flex-1 bg-white/10`} />
                    </div>
                    <div
                      className={`rounded-2xl bg-felt-deep/40 ring-1 ring-white/10 p-4 grid gap-4 sm:grid-cols-[1.6fr_1fr]`}
                    >
                      <div>
                        <p
                          className={`text-xs font-semibold uppercase tracking-[0.16em] text-paper/50`}
                        >
                          {`Dealer High · `}
                          {evaluate5(dealerSplit.high).name}
                        </p>
                        <div className={`mt-2 flex gap-2 flex-wrap`}>
                          {dealerSplit.high.map((e) => (
                            <PlayingCard card={e} key={e.id} />
                          ))}
                        </div>
                      </div>
                      <div>
                        <p
                          className={`text-xs font-semibold uppercase tracking-[0.16em] text-paper/50`}
                        >
                          {`Dealer Low · `}
                          {evaluate2(dealerSplit.low).name}
                        </p>
                        <div className={`mt-2 flex gap-2 flex-wrap`}>
                          {dealerSplit.low.map((e) => (
                            <PlayingCard card={e} key={e.id} />
                          ))}
                        </div>
                      </div>
                    </div>
                  </React.Fragment>
                )}
                <div className={`mt-6 flex flex-wrap items-center gap-3`}>
                  {mode === `game` && setResult && (
                    <button
                      type={`button`}
                      onClick={restartSet}
                      className={`rounded-full bg-gold hover:brightness-110 transition-all py-3 px-6 text-base font-semibold text-ink ring-1 ring-white/10`}
                    >{`Start New Set`}</button>
                  )}
                  <button
                    type={`button`}
                    onClick={() => setShowHouse(true)}
                    className={`rounded-full bg-ribbon hover:bg-ribbon-deep transition-colors py-3 px-6 text-base font-semibold text-paper ring-1 ring-ribbon/40`}
                  >{`Show House Way`}</button>
                  <button
                    type={`button`}
                    onClick={setHouseWay}
                    disabled={
                      mode === `training` &&
                      (result !== null || accDone !== null)
                    }
                    className={`rounded-full bg-white/5 hover:bg-white/10 disabled:opacity-40 transition-colors py-3 px-5 text-base font-medium text-paper/80 ring-1 ring-white/10`}
                  >{`Set House Way`}</button>
                  <button
                    type={`button`}
                    onClick={() => clearHand()}
                    disabled={
                      mode === `training` &&
                      (result !== null || accDone !== null)
                    }
                    className={`rounded-full bg-white/5 hover:bg-white/10 disabled:opacity-40 transition-colors py-3 px-5 text-base font-medium text-paper/80 ring-1 ring-white/10`}
                  >{`Clear Hands`}</button>
                  {mode === `training` && result && !accDone && (
                    <button
                      type={`button`}
                      onClick={() => dealAccuracy()}
                      className={`rounded-full bg-gold hover:brightness-110 text-ink transition-all py-3 px-6 text-base font-semibold ring-1 ring-white/10`}
                    >{`Next Question`}</button>
                  )}
                </div>
              </React.Fragment>
            )}
            {settlement && (
              <div
                className={`mt-6 rounded-2xl p-5 ring-1 ${settlement.outcome === `win` ? `bg-gold/15 ring-gold/40` : settlement.outcome === `lose` ? `bg-ribbon/20 ring-ribbon/40` : `bg-white/5 ring-white/15`}`}
              >
                <p
                  className={`text-2xl font-semibold ${settlement.outcome === `win` ? `text-gold` : `text-paper`}`}
                >
                  {settlement.summary}
                </p>
                <p
                  className={`mt-2 text-sm text-paper/70 text-pretty max-w-[70ch]`}
                >
                  {settlement.detail}
                </p>
                <div
                  className={`mt-3 flex gap-4 text-xs font-semibold uppercase tracking-[0.14em]`}
                >
                  <OutcomeBadge
                    label={`High`}
                    outcome={settlement.highResult}
                  />
                  <OutcomeBadge label={`Low`} outcome={settlement.lowResult} />
                </div>
              </div>
            )}
            {mode === `training` && result && (
              <div
                className={`mt-6 rounded-2xl p-5 ring-1 ${result.same ? `bg-gold/15 ring-gold/40` : `bg-ribbon/20 ring-ribbon/40`}`}
              >
                <p
                  className={`text-2xl font-semibold ${result.same ? `text-gold` : `text-paper`}`}
                >
                  {result.legal
                    ? result.same
                      ? `That is the House Way.`
                      : `Not the House Way.`
                    : `That split fouls.`}
                </p>
                <p
                  className={`mt-2 text-sm text-paper/70 text-pretty max-w-[70ch]`}
                >
                  {result.legal
                    ? result.same
                      ? `Your split meets the House Way with an equally strong or stronger high hand. Well played.`
                      : `Your split is ${result.highValue.name} / ${result.lowValue.name}. The House Way recommendation is shown below.`
                    : `The high hand must outrank the low hand — in a real game this hand is an automatic loss.`}
                </p>
              </div>
            )}
            {mode === `game` && result && !result.legal && !showdown && (
              <p
                className={`mt-4 text-sm font-semibold text-gold`}
              >{`That split fouls: the high hand must outrank the low hand — otherwise the hand is an automatic loss.`}</p>
            )}
            {(showHouse ||
              (mode === `training` && result !== null && !result.same)) && (
              <div
                className={`mt-6 rounded-2xl bg-paper text-ink p-5 ring-1 ring-black/5`}
              >
                <div className={`flex items-center gap-2`}>
                  <span className={`size-2 rounded-full bg-ribbon shrink-0`} />
                  <p
                    className={`text-sm font-semibold uppercase tracking-[0.14em] text-ribbon-deep`}
                  >{`House Way Recommendation`}</p>
                </div>
                <p
                  className={`mt-2 text-lg sm:text-xl font-semibold text-balance leading-tight`}
                >
                  {house.rule}
                </p>
                <p
                  className={`mt-1 text-sm text-ink/70 text-pretty max-w-[56ch]`}
                >
                  {house.detail}
                </p>
                <div className={`mt-4 grid gap-4 sm:grid-cols-[1.6fr_1fr]`}>
                  <div>
                    <p
                      className={`text-xs font-semibold uppercase tracking-[0.16em] text-ink/50`}
                    >
                      {`High Hand · `}
                      {evaluate5(house.high).name}
                    </p>
                    <div className={`mt-2 flex gap-2`}>
                      {house.high.map((e) => (
                        <PlayingCard card={e} size={`sm`} key={e.id} />
                      ))}
                    </div>
                  </div>
                  <div>
                    <p
                      className={`text-xs font-semibold uppercase tracking-[0.16em] text-ink/50`}
                    >
                      {`Low Hand · `}
                      {evaluate2(house.low).name}
                    </p>
                    <div className={`mt-2 flex gap-2`}>
                      {house.low.map((e) => (
                        <PlayingCard card={e} size={`sm`} key={e.id} />
                      ))}
                    </div>
                  </div>
                </div>
                {result && (
                  <p className={`mt-4 text-sm font-semibold`}>
                    {result.same ? (
                      <span
                        className={`text-ribbon-deep`}
                      >{`Your split meets the House Way with an equally strong or stronger high hand.`}</span>
                    ) : (
                      <span className={`text-ink/70`}>
                        {`Your split is `}
                        {result.highValue.name}
                        {` / `}
                        {result.lowValue.name}
                        {` — different from the House Way.`}
                      </span>
                    )}
                  </p>
                )}
              </div>
            )}
          </div>
        </section>
        <section className={`py-12 sm:py-16`}>
          <div className={`max-w-2xl mb-6`}>
            <p
              className={`text-sm font-medium uppercase tracking-[0.22em] text-gold`}
            >{`House Way Cheat Sheet`}</p>
            <h2
              className={`mt-2 text-3xl font-semibold text-balance`}
            >{`How to Split Each Hand Type`}</h2>
            <div
              className={`mt-5 rounded-2xl border border-gold/40 bg-gold/10 px-5 py-4`}
            >
              <p
                className={`text-sm font-semibold uppercase tracking-[0.15em] text-gold`}
              >{`Golden Rule`}</p>
              <p className={`mt-1 text-base font-medium text-paper`}>
                {GOLDEN_RULE}
              </p>
            </div>
            <div
              className={`mt-4 inline-flex rounded-full bg-black/30 p-1 ring-1 ring-white/10`}
            >
              {[
                {
                  key: false,
                  label: `Without Joker`,
                },
                {
                  key: true,
                  label: `With Joker`,
                },
              ].map((e) => (
                <button
                  type={`button`}
                  onClick={() => setJokerRules(e.key)}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${jokerRules === e.key ? `bg-gold text-ink` : `text-paper/60 hover:text-paper`}`}
                  key={e.label}
                >
                  {e.label}
                </button>
              ))}
            </div>
          </div>
          <div className={`grid grid-cols-1 sm:grid-cols-2 gap-4`}>
            {(jokerRules ? HOUSE_WAY_RULES_JOKER : HOUSE_WAY_RULES).map((e) => (
              <div
                className={`rounded-2xl bg-felt-light/30 ring-1 ring-white/10 p-5`}
                key={e.type}
              >
                <p className={`text-base font-semibold text-gold`}>{e.type}</p>
                {jokerRules && e.type === `Four of a Kind` ? (
                  <ol className={`mt-3 space-y-3 text-sm text-paper/70`}>
                    {JOKER_QUAD_CASES.map((e, t) => (
                      <li className={`flex gap-3`} key={e.label}>
                        <span
                          className={`flex size-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-semibold text-gold`}
                        >
                          {t + 1}
                        </span>
                        <p className={`text-pretty`}>
                          <span className={`font-semibold text-paper`}>
                            {e.label}
                            {`:`}
                          </span>
                          {` `}
                          {e.text}
                        </p>
                      </li>
                    ))}
                  </ol>
                ) : jokerRules && e.type === `Three of a Kind` ? (
                  <ol className={`mt-3 space-y-3 text-sm text-paper/70`}>
                    {JOKER_TRIPS_CASES.map((e, t) => (
                      <li className={`flex gap-3`} key={e.label}>
                        <span
                          className={`flex size-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-semibold text-gold`}
                        >
                          {t + 1}
                        </span>
                        <p className={`text-pretty`}>
                          <span className={`font-semibold text-paper`}>
                            {e.label}
                            {`:`}
                          </span>
                          {` `}
                          {e.text}
                        </p>
                      </li>
                    ))}
                  </ol>
                ) : jokerRules && e.type === `Full House` ? (
                  <ol className={`mt-3 space-y-3 text-sm text-paper/70`}>
                    {JOKER_FULL_HOUSE_CASES.map((e, t) => (
                      <li className={`flex gap-3`} key={e.label}>
                        <span
                          className={`flex size-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-semibold text-gold`}
                        >
                          {t + 1}
                        </span>
                        <p className={`text-pretty`}>
                          <span className={`font-semibold text-paper`}>
                            {e.label}
                            {`:`}
                          </span>
                          {` `}
                          {e.text}
                        </p>
                      </li>
                    ))}
                  </ol>
                ) : jokerRules &&
                  e.type === `Straight / Flush / Straight Flush` ? (
                  <ol className={`mt-3 space-y-3 text-sm text-paper/70`}>
                    {JOKER_STRAIGHT_FLUSH_CASES.map((e, t) => (
                      <li className={`flex gap-3`} key={e.label}>
                        <span
                          className={`flex size-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-semibold text-gold`}
                        >
                          {t + 1}
                        </span>
                        <p className={`text-pretty`}>
                          <span className={`font-semibold text-paper`}>
                            {e.label}
                            {`:`}
                          </span>
                          {` `}
                          {e.text}
                        </p>
                      </li>
                    ))}
                  </ol>
                ) : !jokerRules && e.type === `Two Pair` ? (
                  <div className={`mt-3`}>
                    <table
                      className={`w-full table-fixed text-left text-sm text-paper/80`}
                    >
                      <thead className={`text-xs font-semibold text-gold/80`}>
                        <tr className={`border-b border-paper/20`}>
                          <th
                            scope={`col`}
                            className={`w-[34%] pb-2 pr-3 align-top`}
                          >{`Highest pair`}</th>
                          <th
                            scope={`col`}
                            className={`pb-2 align-top`}
                          >{`Keep both pairs high when`}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {TWO_PAIR_ROWS.map((e) => (
                          <tr
                            className={`border-b border-paper/10 last:border-0`}
                            key={e.highest}
                          >
                            <th
                              scope={`row`}
                              className={`py-2.5 pr-3 align-top font-semibold text-paper`}
                            >
                              {e.highest}
                            </th>
                            <td className={`py-2.5 align-top`}>
                              {e.keepTogether}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p
                      className={`mt-3 border-t border-paper/20 pt-3 text-sm text-paper/70`}
                    >
                      <span
                        className={`font-semibold text-paper`}
                      >{`Both pairs high:`}</span>
                      {` the two highest single cards go low.`}
                      {` `}
                      <span
                        className={`font-semibold text-paper`}
                      >{`Otherwise:`}</span>
                      {` higher pair high, lower pair low.`}
                    </p>
                  </div>
                ) : !jokerRules &&
                  e.type === `Straight / Flush / Straight Flush` ? (
                  <ol className={`mt-3 space-y-3 text-sm text-paper/70`}>
                    {STRAIGHT_FLUSH_CASES.map((e, t) => (
                      <li className={`flex gap-3`} key={e.label}>
                        <span
                          className={`flex size-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-semibold text-gold`}
                        >
                          {t + 1}
                        </span>
                        <p className={`text-pretty`}>
                          <span className={`font-semibold text-paper`}>
                            {e.label}
                            {`:`}
                          </span>
                          {` `}
                          {e.text}
                        </p>
                      </li>
                    ))}
                  </ol>
                ) : !jokerRules && e.type === `Three of a Kind` ? (
                  <ol className={`mt-3 space-y-3 text-sm text-paper/70`}>
                    {TRIPS_CASES.map((e, t) => (
                      <li className={`flex gap-3`} key={e.label}>
                        <span
                          className={`flex size-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-semibold text-gold`}
                        >
                          {t + 1}
                        </span>
                        <p className={`text-pretty`}>
                          <span className={`font-semibold text-paper`}>
                            {e.label}
                            {`:`}
                          </span>
                          {` `}
                          {e.text}
                        </p>
                      </li>
                    ))}
                  </ol>
                ) : !jokerRules && e.type === `Full House` ? (
                  <ol className={`mt-3 space-y-3 text-sm text-paper/70`}>
                    {FULL_HOUSE_CASES.map((e, t) => (
                      <li className={`flex gap-3`} key={e.label}>
                        <span
                          className={`flex size-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-semibold text-gold`}
                        >
                          {t + 1}
                        </span>
                        <p className={`text-pretty`}>
                          <span className={`font-semibold text-paper`}>
                            {e.label}
                            {`:`}
                          </span>
                          {` `}
                          {e.text}
                        </p>
                      </li>
                    ))}
                  </ol>
                ) : !jokerRules && e.type === `Four of a Kind` ? (
                  <div className={`mt-3 space-y-4`}>
                    <ol className={`space-y-3 text-sm text-paper/70`}>
                      {QUAD_PAIR_CASES.map((e, t) => (
                        <li className={`flex gap-3`} key={e.label}>
                          <span
                            className={`flex size-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-semibold text-gold`}
                          >
                            {t + 1}
                          </span>
                          <p className={`text-pretty`}>
                            <span className={`font-semibold text-paper`}>
                              {e.label}
                              {`:`}
                            </span>
                            {` `}
                            {e.text}
                          </p>
                        </li>
                      ))}
                    </ol>
                    <div className={`border-t border-paper/15 pt-4`}>
                      <p
                        className={`mb-3 text-sm font-semibold text-paper`}
                      >{`Four of a Kind + Three Single Cards`}</p>
                      <ol className={`space-y-3 text-sm text-paper/70`}>
                        {QUAD_SINGLE_CASES.map((e, t) => (
                          <li className={`flex gap-3`} key={e.label}>
                            <span
                              className={`flex size-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-semibold text-gold`}
                            >
                              {t + 1}
                            </span>
                            <p className={`text-pretty`}>
                              <span className={`font-semibold text-paper`}>
                                {e.label}
                                {`:`}
                              </span>
                              {` `}
                              {e.text}
                            </p>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                ) : (
                  <p className={`mt-1 text-sm text-paper/70 text-pretty`}>
                    {e.action}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className={`border-t border-white/10`}>
        <div
          className={`mx-auto max-w-6xl px-5 py-6 flex items-center justify-between gap-3`}
        >
          <p
            className={`text-sm text-paper/50`}
          >{`Strategy practice only. No real betting.`}</p>
          <p
            className={`text-xs text-paper/30`}
          >{`Pai Gow House Way · Trainer`}</p>
        </div>
      </footer>
    </div>
  );
}
function HandZone({
  badge: e,
  badgeClass: t,
  title: n,
  empty: r,
  cards: i,
  valueName: a,
  onCardClick: o,
  error: s,
}) {
  return (
    <div
      className={`rounded-2xl p-5 ${s ? `bg-[#531d28] ring-4 ring-ribbon` : `bg-felt-deep/50 ring-1 ring-white/10`}`}
    >
      <div className={`flex items-center gap-2 mb-4`}>
        <span
          className={`size-7 rounded-lg grid place-items-center text-sm font-semibold text-paper leading-none ${t}`}
        >
          {e}
        </span>
        <p className={`text-sm font-medium text-paper/80`}>{n}</p>
        {a && <p className={`ml-auto text-sm font-semibold text-gold`}>{a}</p>}
      </div>
      <div
        className={`min-h-32 sm:min-h-36 rounded-xl border-2 border-dashed grid place-items-center p-3 ${s ? `border-ribbon bg-black/15` : `border-white/15`}`}
      >
        {i.length === 0 ? (
          <span className={`text-sm text-paper/40`}>{r}</span>
        ) : (
          <div className={`flex flex-wrap gap-2 justify-center`}>
            {i.map((e) => (
              <PlayingCard
                card={e}
                onClick={o ? () => o(e) : void 0}
                key={e.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
function OutcomeBadge({ label: e, outcome: t }) {
  return (
    <span
      className={
        t === `win`
          ? `text-gold`
          : t === `lose`
            ? `text-paper/60`
            : `text-paper/70`
      }
    >
      {e}
      {`: `}
      {t === `win` ? `Won` : t === `lose` ? `Lost` : `Push`}
    </span>
  );
}
export default Trainer;
