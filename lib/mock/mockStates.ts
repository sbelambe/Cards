import { Player, WarState, GoFishState, SpoonsState, PokerState, PokerPlayer } from '@/types/game';
import { createDeck, shuffle } from '@/lib/games/deck';
import { initWar } from '@/lib/games/war';
import { initGoFish } from '@/lib/games/gofish';
import { initSpoons } from '@/lib/games/spoons';
import { initPoker, dealHoleCards } from '@/lib/games/poker';

export const MOCK_PLAYER_ID = 'mock-player-1';
export const MOCK_OPPONENT_ID = 'mock-player-2';

const mockPlayers: Player[] = [
  {
    id: MOCK_PLAYER_ID,
    name: 'You',
    hand: [],
    score: 3,
    avatarColor: '#C8A24A',
    seatIndex: 0,
    isConnected: true,
    isReady: true,
  },
  {
    id: MOCK_OPPONENT_ID,
    name: 'Alex',
    hand: [],
    score: 2,
    avatarColor: '#3A9B5C',
    seatIndex: 1,
    isConnected: true,
    isReady: true,
  },
];

export function getMockWarState(): WarState {
  return initWar(mockPlayers);
}

export function getMockGoFishState(): GoFishState {
  return initGoFish([
    mockPlayers[0],
    mockPlayers[1],
    { ...mockPlayers[1], id: 'mock-player-3', name: 'Sam', avatarColor: '#7B52E0', seatIndex: 2 },
  ]);
}

export function getMockSpoonsState(): SpoonsState {
  return initSpoons([
    mockPlayers[0],
    mockPlayers[1],
    { ...mockPlayers[1], id: 'mock-player-3', name: 'Sam', avatarColor: '#7B52E0', seatIndex: 2 },
    { ...mockPlayers[1], id: 'mock-player-4', name: 'Jordan', avatarColor: '#E05252', seatIndex: 3 },
  ]);
}

export function getMockPokerState(): PokerState {
  const base = initPoker(mockPlayers, 1000);
  return dealHoleCards(base);
}
