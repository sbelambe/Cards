export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';
export type Rank = '2'|'3'|'4'|'5'|'6'|'7'|'8'|'9'|'10'|'J'|'Q'|'K'|'A';
export type GameType = 'poker' | 'gofish' | 'spoons' | 'war';
export type GameStatus = 'waiting' | 'playing' | 'finished';

export interface Card {
  suit: Suit;
  rank: Rank;
  id: string;
}

export interface Player {
  id: string;
  name: string;
  hand: Card[];
  score: number;
  avatarColor: string;
  seatIndex: number;
  isConnected: boolean;
  isReady: boolean;
}

export interface GameState {
  players: Player[];
  deck: Card[];
  discard: Card[];
  currentTurn: string;
  phase: string;
  winner?: string;
  round: number;
}

// ─── War ───────────────────────────────────────────────────────────────────
export type WarPhase = 'flip' | 'war' | 'finished';

export interface WarState extends GameState {
  phase: WarPhase;
  warPile: Card[];
  lastFlipped: Record<string, Card | null>;
  roundWinner?: string;
}

// ─── Go Fish ───────────────────────────────────────────────────────────────
export type GoFishPhase = 'ask' | 'gofish' | 'finished';

export interface Book {
  rank: Rank;
  playerId: string;
}

export interface GoFishState extends GameState {
  phase: GoFishPhase;
  books: Book[];
  pendingAsk?: { askingId: string; targetId: string; rank: Rank };
  lastAction?: string;
}

// ─── Spoons ────────────────────────────────────────────────────────────────
export type SpoonsPhase = 'passing' | 'spoon_grabbed' | 'finished';

export interface SpoonsState extends GameState {
  phase: SpoonsPhase;
  spoonsRemaining: number;
  passQueue: Record<string, Card[]>;
  letters: Record<string, string>;
  eliminated: string[];
  spoonGrabbedBy?: string;
}

// ─── Poker ─────────────────────────────────────────────────────────────────
export type PokerPhase = 'preflop' | 'flop' | 'turn' | 'river' | 'showdown' | 'finished';
export type PokerAction = 'fold' | 'call' | 'raise' | 'check';
export type HandRankName =
  | 'Royal Flush'
  | 'Straight Flush'
  | 'Four of a Kind'
  | 'Full House'
  | 'Flush'
  | 'Straight'
  | 'Three of a Kind'
  | 'Two Pair'
  | 'One Pair'
  | 'High Card';

export interface HandRank {
  rank: number;
  name: HandRankName;
  tiebreakers: number[];
}

export interface PokerPlayer extends Player {
  chips: number;
  currentBet: number;
  totalBet: number;
  hasFolded: boolean;
  hasActed: boolean;
  isAllIn: boolean;
}

export interface PokerState extends GameState {
  phase: PokerPhase;
  players: PokerPlayer[];
  communityCards: Card[];
  pot: number;
  currentBet: number;
  dealerIndex: number;
  smallBlindIndex: number;
  bigBlindIndex: number;
  smallBlind: number;
  bigBlind: number;
  handWinner?: string;
  handRanks?: Record<string, HandRank>;
}

// ─── Lobby / Room ──────────────────────────────────────────────────────────
export interface LobbyPlayer {
  id: string;
  name: string;
  avatarColor: string;
  isReady: boolean;
  isConnected: boolean;
  isHost: boolean;
}

export interface RoomState {
  roomId: string;
  gameType: GameType;
  status: GameStatus;
  hostId: string;
  maxPlayers: number;
  currentTurn: string;
  round: number;
}
