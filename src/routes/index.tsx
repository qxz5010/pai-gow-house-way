import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { PlayingCard } from "@/components/paigow/PlayingCard";
import {
  HOUSE_WAY_RULES,
  compareToHouseWay,
  dealSeven,
  effRank,
  evaluate2,
  evaluate5,
  houseWay,
  type Card,
} from "@/lib/paigow/engine";

const TITLE = "牌九·路数助手 — Face Up Pai Gow House Way 训练台";
const DESCRIPTION =
  "发七张牌，自己拆成大牌区五张与小牌区两张，一键对照庄家路数（House Way）的拆分与规则理由。纯策略训练，无真实投注。";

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

type Zone = "high" | "low";

function Index() {
  const [round, setRound] = useState(1);
  const [hand, setHand] = useState<Card[]>(() => dealSeven());
  const [high, setHigh] = useState<Card[]>([]);
  const [low, setLow] = useState<Card[]>([]);
  const [target, setTarget] = useState<Zone>("high");
  const [showHouse, setShowHouse] = useState(false);

  const placedIds = useMemo(
    () => new Set([...high, ...low].map((c) => c.id)),
    [high, low],
  );
  const tray = hand.filter((c) => !placedIds.has(c.id));
  const house = useMemo(() => houseWay(hand), [hand]);
  const complete = high.length === 5 && low.length === 2;
  const result = complete ? compareToHouseWay(high, low, house) : null;

  function place(card: Card) {
    const wantsHigh = target === "high" ? high.length < 5 : low.length >= 2;
    if (wantsHigh && high.length < 5) {
      setHigh((prev) => [...prev, card].sort((a, b) => effRank(b) - effRank(a)));
    } else if (low.length < 2) {
      setLow((prev) => [...prev, card].sort((a, b) => effRank(b) - effRank(a)));
    } else if (high.length < 5) {
      setHigh((prev) => [...prev, card].sort((a, b) => effRank(b) - effRank(a)));
    }
  }

  function remove(card: Card, zone: Zone) {
    const setter = zone === "high" ? setHigh : setLow;
    setter((prev) => prev.filter((c) => c.id !== card.id));
  }

  function reset(newHand?: Card[]) {
    setHigh([]);
    setLow([]);
    setShowHouse(false);
    if (newHand) setHand(newHand);
  }

  function deal() {
    reset(dealSeven());
    setRound((r) => r + 1);
  }

  function useHouseWay() {
    setHigh(house.high);
    setLow(house.low);
    setShowHouse(true);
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
              <p className="text-lg font-semibold text-balance">牌九·路数助手</p>
              <p className="text-xs text-paper/50 tracking-wide">Face-Up Pai Gow 训练台</p>
            </div>
          </div>
          <span className="hidden sm:inline text-sm text-paper/60">手牌拆分训练 · 非真实投注</span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5">
        <section className="py-10 sm:py-14">
          <div className="max-w-2xl">
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-gold">
              House Way 训练器
            </p>
            <h1 className="mt-3 text-5xl sm:text-6xl font-semibold leading-none text-balance">
              把七张牌，
              <br className="hidden sm:block" />
              拆成对得赢的下注。
            </h1>
            <p className="mt-4 text-base text-paper/70 text-pretty max-w-[56ch]">
              点击七张牌把它们放进下面两个手牌区，再点「显示庄家路数」，看看官方拆分与规则理由。
            </p>
          </div>
        </section>

        <section className="relative rounded-[28px] felt-sheen ring-1 ring-white/10 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)] overflow-hidden">
          <div className="absolute inset-3 rounded-[20px] border border-white/10 pointer-events-none" />
          <div className="relative px-5 sm:px-8 py-8 sm:py-10">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-paper/60">
                发牌托盘
              </span>
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-sm font-semibold text-gold">第 {round} 局</span>
            </div>

            <div className="flex gap-2 sm:gap-3 justify-center flex-wrap min-h-28 sm:min-h-32">
              {tray.length === 0 ? (
                <span className="self-center text-sm text-paper/40">七张牌已全部放好</span>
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
              <span className="text-xs text-paper/50">点击后放入</span>
              <div className="flex rounded-full bg-felt-deep/60 p-1 ring-1 ring-white/10">
                {(["high", "low"] as Zone[]).map((zone) => (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => setTarget(zone)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      target === zone ? "bg-ribbon text-paper" : "text-paper/60 hover:text-paper"
                    }`}
                  >
                    {zone === "high" ? "大牌区" : "小牌区"}
                  </button>
                ))}
              </div>
              <span className="text-xs text-paper/40">点击已放入的牌可退回托盘</span>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
              <HandZone
                badge="5"
                badgeClass="bg-ribbon"
                title="大牌区 · 五张"
                empty="放入五张牌"
                cards={high}
                valueName={high.length === 5 ? evaluate5(high).name : undefined}
                onCardClick={(card) => remove(card, "high")}
              />
              <HandZone
                badge="2"
                badgeClass="bg-ink ring-1 ring-white/15"
                title="小牌区 · 两张"
                empty="放入两张牌"
                cards={low}
                valueName={low.length === 2 ? evaluate2(low).name : undefined}
                onCardClick={(card) => remove(card, "low")}
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowHouse(true)}
                className="rounded-full bg-ribbon hover:bg-ribbon-deep transition-colors py-3 px-6 text-base font-semibold text-paper ring-1 ring-ribbon/40"
              >
                显示庄家路数
              </button>
              <button
                type="button"
                onClick={useHouseWay}
                className="rounded-full bg-white/5 hover:bg-white/10 transition-colors py-3 px-5 text-base font-medium text-paper/80 ring-1 ring-white/10"
              >
                按路数摆牌
              </button>
              <button
                type="button"
                onClick={() => reset()}
                className="rounded-full bg-white/5 hover:bg-white/10 transition-colors py-3 px-5 text-base font-medium text-paper/80 ring-1 ring-white/10"
              >
                清空手牌区
              </button>
              <button
                type="button"
                onClick={deal}
                className="rounded-full bg-white/5 hover:bg-white/10 transition-colors py-3 px-5 text-base font-medium text-paper/80 ring-1 ring-white/10"
              >
                重新发牌
              </button>
            </div>

            {result && !result.legal && (
              <p className="mt-4 text-sm font-semibold text-gold">
                这样摆不合法：大牌区必须不小于小牌区，否则算「摆错」直接输。
              </p>
            )}

            {showHouse && (
              <div className="mt-6 rounded-2xl bg-paper text-ink p-5 ring-1 ring-black/5">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-ribbon shrink-0" />
                  <p className="text-sm font-semibold uppercase tracking-[0.14em] text-ribbon-deep">
                    庄家路数建议
                  </p>
                </div>
                <p className="mt-2 text-lg sm:text-xl font-semibold text-balance leading-tight">
                  {house.rule}
                </p>
                <p className="mt-1 text-sm text-ink/70 text-pretty max-w-[56ch]">{house.detail}</p>

                <div className="mt-4 grid gap-4 sm:grid-cols-[1.6fr_1fr]">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/50">
                      大牌区 · {evaluate5(house.high).name}
                    </p>
                    <div className="mt-2 flex gap-2">
                      {house.high.map((card) => (
                        <PlayingCard key={card.id} card={card} size="sm" />
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/50">
                      小牌区 · {evaluate2(house.low).name}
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
                      <span className="text-ribbon-deep">你的拆分与庄家路数完全一致。</span>
                    ) : (
                      <span className="text-ink/70">
                        你的拆分是 {result.highValue.name} / {result.lowValue.name}，与庄家路数不同。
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
            <p className="text-sm font-medium uppercase tracking-[0.22em] text-gold">路数速查</p>
            <h2 className="mt-2 text-3xl font-semibold text-balance">按牌型查拆分</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {HOUSE_WAY_RULES.map((rule) => (
              <div
                key={rule.type}
                className="rounded-2xl bg-felt-light/30 ring-1 ring-white/10 p-5"
              >
                <p className="text-base font-semibold text-gold">{rule.type}</p>
                <p className="mt-1 text-sm text-paper/70 text-pretty">{rule.action}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10">
        <div className="mx-auto max-w-6xl px-5 py-6 flex items-center justify-between gap-3">
          <p className="text-sm text-paper/50">纯策略训练，无真实投注。</p>
          <p className="text-xs text-paper/30">牌九路数助手 · 训练原型</p>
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
  onCardClick: (card: Card) => void;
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
              <PlayingCard key={card.id} card={card} onClick={() => onCardClick(card)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
