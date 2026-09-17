import { RANK_LABEL, SUIT_SYMBOL, isRed, type Card } from "@/lib/paigow/engine";

interface Props {
  card: Card;
  onClick?: (() => void) | undefined;
  delayMs?: number;
  size?: "md" | "sm";
  highlighted?: boolean;
}

export function PlayingCard({ card, onClick, delayMs = 0, size = "md", highlighted }: Props) {
  const joker = card.suit === "j";
  const color = joker || isRed(card) ? "text-redsuit" : "text-blacksuit";
  const box = size === "md" ? "w-16 sm:w-20 h-24 sm:h-28" : "w-12 h-[68px]";
  const glyph = size === "md" ? "text-3xl sm:text-4xl" : "text-2xl";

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
          <span
            className={`font-card font-bold tracking-[0.2em] text-redsuit ${
              size === "md" ? "text-sm sm:text-base" : "text-[10px]"
            } [writing-mode:vertical-rl] rotate-180 leading-none`}
          >
            JOKER
          </span>
        ) : (
          <span className={`${glyph} font-card leading-none ${color}`}>{SUIT_SYMBOL[card.suit]}</span>
        )}
      </button>
    </div>
  );
}
