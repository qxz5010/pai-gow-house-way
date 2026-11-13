export type Suit = "s" | "h" | "d" | "c" | "j";

export interface Card {
  id: string;
  /** 2-14 (14 = Ace). 0 for the joker. */
  rank: number;
  suit: Suit;
}

export type PracticeHandType = (typeof core.PRACTICE_HAND_TYPES)[number];

export interface HandValue {
  cat: number;
  tie: number[];
  name: string;
}

export interface Split {
  high: Card[];
  low: Card[];
  rule: string;
  detail: string;
}

export interface SplitComparison {
  same: boolean;
  highValue: HandValue;
  lowValue: HandValue;
  legal: boolean;
}

export interface RuleEntry {
  type: string;
  action: string;
}

export type Outcome = "win" | "lose" | "push";

export interface Settlement {
  outcome: Outcome;
  highResult: Outcome;
  lowResult: Outcome;
  summary: string;
  detail: string;
}

import * as core from './engine-core.js';
export * from './engine-core.js';
export const RANK_LABEL: Record<number, string> = core.RANK_LABEL;
export const SUIT_SYMBOL: Record<Suit, string> = core.SUIT_SYMBOL;
export const SUIT_NAME: Record<Suit, string> = core.SUIT_NAME;
