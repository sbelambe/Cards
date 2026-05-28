import { Suit, Rank } from '@/types/game';

export const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];

export const RANKS: Rank[] = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];

export const SUIT_SYMBOLS: Record<Suit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};

export const SUIT_COLORS: Record<Suit, string> = {
  spades: '#1A1A2E',
  hearts: '#E05252',
  diamonds: '#E05252',
  clubs: '#1A1A2E',
};

export const RANK_VALUES: Record<Rank, number> = {
  '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7,
  '8': 8, '9': 9, '10': 10, J: 11, Q: 12, K: 13, A: 14,
};

export const CARD_BACK_PATTERN = {
  primaryColor: '#1A3A2A',
  accentColor: '#C9A84C',
  patternOpacity: 0.3,
};
