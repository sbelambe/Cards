import { create } from 'zustand';
import { GameState, GameType, WarState, GoFishState, SpoonsState, PokerState } from '@/types/game';

type AnyGameState = WarState | GoFishState | SpoonsState | PokerState | null;

interface GameStore {
  gameType: GameType | null;
  gameState: AnyGameState;
  isMyTurn: boolean;
  isLoading: boolean;
  error: string | null;
  selectedCardId: string | null;
  setGameState: (state: AnyGameState, gameType: GameType) => void;
  setIsMyTurn: (val: boolean) => void;
  setLoading: (val: boolean) => void;
  setError: (msg: string | null) => void;
  setSelectedCard: (id: string | null) => void;
  clearGame: () => void;
}

export const useGameStore = create<GameStore>((set) => ({
  gameType: null,
  gameState: null,
  isMyTurn: false,
  isLoading: false,
  error: null,
  selectedCardId: null,
  setGameState: (state, gameType) => set({ gameState: state, gameType }),
  setIsMyTurn: (val) => set({ isMyTurn: val }),
  setLoading: (val) => set({ isLoading: val }),
  setError: (msg) => set({ error: msg }),
  setSelectedCard: (id) => set({ selectedCardId: id }),
  clearGame: () => set({ gameType: null, gameState: null, isMyTurn: false, error: null, selectedCardId: null }),
}));
