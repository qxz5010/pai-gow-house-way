import { RANK_LABEL, SUIT_SYMBOL, isRed, type Card } from "@/lib/paigow/engine";
import jokerImg from "@/assets/joker.png";

interface Props {
  card: Card;
  onClick?: (() => void) | undefined;
  delayMs?: number;
  size?: "md" | "sm";
  highlighted?: boolean;
}

// Classic pip layouts for ranks 2-10. Each pip: [x%, y%, flipped].
// Flipped pips are rotated 180 so they point toward the card center,
// like a real deck.
type Pip = [number, number, boolean?];
const PIP_LAYOUTS: Record<number, Pip[]> = {
  2: [
    [50, 28],
    [50, 72, true],
  ],
  3: [
    [50, 28],
    [50, 50],
    [50, 72, true],
  ],
  4: [
    [32, 28],
    [68, 28],
    [32, 72, true],
    [68, 72, true],
  ],
  5: [
    [32, 28],
    [68, 28],
    [50, 50],
    [32, 72, true],
    [68, 72, true],
  ],
  6: [
    [32, 26],
    [68, 26],
    [32, 50],
    [68, 50],
    [32, 74, true],
    [68, 74, true],
  ],
  7: [
    [32, 25],
    [68, 25],
    [50, 37],
    [32, 50],
    [68, 50],
    [32, 74, true],
    [68, 74, true],
  ],
  8: [
    [32, 24],
    [68, 24],
    [50, 36],
    [32, 49],
    [68, 49],
    [50, 61, true],
    [32, 74, true],
    [68, 74, true],
  ],
  9: [
    [32, 22],
    [68, 22],
    [32, 39],
    [68, 39],
    [50, 50],
    [32, 61, true],
    [68, 61, true],
    [32, 78, true],
    [68, 78, true],
  ],
  10: [
    [32, 22],
    [68, 22],
    [50, 31],
    [32, 39],
    [68, 39],
    [32, 61, true],
    [68, 61, true],
    [50, 69, true],
    [32, 78, true],
    [68, 78, true],
  ],
};

export function PlayingCard({ card, onClick, delayMs = 0, size = "md", highlighted }: Props) {
  const joker = card.suit === "j";
  const color = joker || isRed(card) ? "text-redsuit" : "text-blacksuit";
  const box = size === "md" ? "w-16 sm:w-20 h-24 sm:h-28" : "w-12 h-[68px]";
  const glyph = size === "md" ? "text-3xl sm:text-4xl" : "text-2xl";
  const pipSize = size === "md" ? "text-base sm:text-lg" : "text-[10px]";
  const pips = PIP_LAYOUTS[card.rank];

  return (
    <div className="deal" style={{ animationDelay: `${delayMs}ms` }}>
      <button
        type="button"
        onClick={onClick}
        disabled={!onClick}
        aria-label={joker ? "Joker" : `${RANK_LABEL[card.rank]} ${SUIT_SYMBOL[card.suit]}`}
        className={`${box} rounded-[10px] bg-paper shadow-lg grid place-items-center relative overflow-hidden transition-transform duration-200 ${
          onClick ? "cursor-pointer hover:-translate-y-1.5" : "cursor-default"
        } ${highlighted ? "ring-2 ring-gold" : "ring-1 ring-black/5"}`}
      >
        <span
          className={`absolute top-1.5 left-2 text-xs font-semibold font-card leading-none ${color}`}
        >
          {joker ? "J" : RANK_LABEL[card.rank]}
        </span>
        <span
          className={`absolute bottom-1.5 right-2 rotate-180 text-xs font-semibold font-card leading-none ${color}`}
        >
          {joker ? "J" : RANK_LABEL[card.rank]}
        </span>
        {joker ? (
          <img
            src={jokerImg}
            alt=""
            loading="lazy"
            className={size === "md" ? "w-12 sm:w-14 h-auto" : "w-8 h-auto"}
          />
        ) : pips ? (
          pips.map(([x, y, flip], i) => (
            <span
              key={i}
              className={`absolute ${pipSize} font-card leading-none ${color} ${flip ? "rotate-180" : ""}`}
              style={{ left: `${x}%`, top: `${y}%`, transform: `translate(-50%, -50%)${flip ? " rotate(180deg)" : ""}` }}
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
