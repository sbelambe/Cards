import { Card, Suit, Rank } from '@/types/game';
import { SUITS, RANKS, RANK_VALUES } from '@/constants/cards';

export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ suit, rank, id: `${rank}_${suit}` });
    }
  }
  return deck;
}

export function shuffle(deck: Card[]): Card[] {
  const d = [...deck];
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

export function deal(
  deck: Card[],
  players: number,
  cardsEach: number
): { hands: Card[][]; remaining: Card[] } {
  const hands: Card[][] = Array.from({ length: players }, () => []);
  const remaining = [...deck];
  for (let i = 0; i < cardsEach; i++) {
    for (let p = 0; p < players; p++) {
      const card = remaining.shift();
      if (card) hands[p].push(card);
    }
  }
  return { hands, remaining };
}

export function cardValue(card: Card): number {
  return RANK_VALUES[card.rank];
}

export function sortHand(hand: Card[]): Card[] {
  return [...hand].sort((a, b) => cardValue(a) - cardValue(b));
}
