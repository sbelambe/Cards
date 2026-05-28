import { GameState, Player, Card } from '@/types/game';

export interface GameEngine<S extends GameState> {
  init(players: Player[]): S;
  isGameOver(state: S): boolean;
  getWinner(state: S): string | undefined;
}

export function nextTurn(players: Player[], currentId: string): string {
  const activePlayers = players.filter((p) => p.isConnected);
  const idx = activePlayers.findIndex((p) => p.id === currentId);
  return activePlayers[(idx + 1) % activePlayers.length]?.id ?? currentId;
}

export function removeCard(hand: Card[], cardId: string): Card[] {
  return hand.filter((c) => c.id !== cardId);
}

export function findCard(hand: Card[], cardId: string): Card | undefined {
  return hand.find((c) => c.id === cardId);
}
