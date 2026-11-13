import { RANK_LABEL, SUIT_NAME, SUIT_SYMBOL, isRed, type Card } from "@/lib/paigow/engine";
import jokerImg from "@/assets/joker.png";
import jackImg from "@/assets/court-jack.png";
import queenImg from "@/assets/court-queen.png";
import kingImg from "@/assets/court-king.png";

interface Props {
  card: Card;
  onClick?: (() => void) | undefined;
  delayMs?: number;
  size?: "md" | "sm";
  highlighted?: boolean;
}

// Full titles shown on the face of court cards.
const COURT_NAME: Record<number, string> = {
  11: "Jack",
  12: "Queen",
  13: "King",
};

// Classic double-headed court illustrations, shared across suits.
const COURT_ART: Record<number, string> = {
  11: jackImg,
  12: queenImg,
  13: kingImg,
};

// Classic pip layouts for ranks 2-10. Each pip: [x%, y%, flipped].
// Flipped pips are rotated 180 so they point toward the card center,
// like a real deck.
type Pip = [number, number, boolean?];
const PIP_LAYOUTS: Record<number, Pip[]> = {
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

// Face-down card back, shown before a hand is revealed.
export function CardBack({ delayMs = 0, size = "md" }: { delayMs?: number; size?: "md" | "sm" }) {
  const box = size === "md" ? "w-20 h-[120px] sm:w-24 sm:h-36" : "w-12 h-[68px]";
  return (
    <div className="deal" style={{ animationDelay: `${delayMs}ms` }}>
      <div
        aria-label="Face-down card"
        className={`${box} rounded-[10px] shadow-lg relative overflow-hidden ring-1 ring-black/20 bg-ribbon`}
      >
        <div className="absolute inset-1.5 rounded-[7px] border border-paper/30" />
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "repeating-linear-gradient(45deg, rgba(255,255,255,0.5) 0 2px, transparent 2px 8px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.5) 0 2px, transparent 2px 8px)",
          }}
        />
      </div>
    </div>
  );
}

export function PlayingCard({ card, onClick, delayMs = 0, size = "md", highlighted }: Props) {
  const joker = card.suit === "j";
  const color = joker || isRed(card) ? "text-redsuit" : "text-blacksuit";
  const box = size === "md" ? "w-20 h-[120px] sm:w-24 sm:h-36" : "w-12 h-[68px]";
  const glyph = size === "md" ? "text-6xl sm:text-7xl" : "text-3xl";
  const pipSize = size === "md" ? "text-[13px] sm:text-[16px]" : "text-[9px]";
  const indexSize = size === "md" ? "text-[20px] sm:text-[24px]" : "text-[12px]";
  const indexSuit = size === "md" ? "text-[14px] sm:text-[16px]" : "text-[9px]";
  const courtName = COURT_NAME[card.rank];
  const courtArt = COURT_ART[card.rank];
  const pips = PIP_LAYOUTS[card.rank];

  const indexStack = (
    <>
      <span className={joker ? indexSuit : indexSize}>
        {joker ? "JKR" : RANK_LABEL[card.rank]}
      </span>
      {!joker && <span className={indexSuit}>{SUIT_SYMBOL[card.suit]}</span>}

    </>
  );
  const stackClass = `absolute flex flex-col items-center font-semibold font-card leading-none ${color}`;
  const cornerIndex = (
    <>
      <span className={`${stackClass} top-1 left-1`}>{indexStack}</span>
      <span className={`${stackClass} bottom-1 right-1 rotate-180`}>{indexStack}</span>
    </>
  );

  return (
    <div className="deal" style={{ animationDelay: `${delayMs}ms` }}>
      <button
        type="button"
        onClick={onClick}
        disabled={!onClick}
        aria-label={
          joker
            ? "Joker"
            : courtName
              ? `${courtName} of ${SUIT_NAME[card.suit]}`
              : `${RANK_LABEL[card.rank]} ${SUIT_SYMBOL[card.suit]}`
        }
        className={`${box} rounded-[10px] bg-paper shadow-lg grid place-items-center relative overflow-hidden transition-transform duration-200 ${
          onClick ? "cursor-pointer hover:-translate-y-1.5" : "cursor-default"
        } ${highlighted ? "ring-2 ring-gold" : "ring-1 ring-black/5"}`}
      >
        {cornerIndex}
        {joker ? (
          <img
            src={jokerImg}
            alt=""
            loading="lazy"
            className={size === "md" ? "w-14 sm:w-16 h-auto" : "w-8 h-auto"}
          />
        ) : courtArt ? (
          <span className="absolute inset-x-2 inset-y-6 flex items-center justify-center pointer-events-none">
            <img
              src={courtArt}
              alt=""
              loading="lazy"
              className="h-full w-auto max-w-full object-contain"
            />
          </span>
        ) : pips ? (
          pips.map(([x, y, flip], i) => (
            <span
              key={i}
              className={`absolute ${pipSize} font-card leading-none ${color}`}
              style={{
                left: `${x}%`,
                top: `${y}%`,
                transform: `translate(-50%, -50%)${flip ? " rotate(180deg)" : ""}`,
              }}
            >
              {SUIT_SYMBOL[card.suit]}
            </span>
          ))
        ) : (
          <span className={`${glyph} font-card leading-none ${color}`}>{SUIT_SYMBOL[card.suit]}</span>
        )}
      </button>
    </div>
  );
}
