import { Player, Card, WarState, WarPhase } from '@/types/game';
import { createDeck, shuffle, cardValue } from './deck';

export function initWar(players: Player[]): WarState {
  const deck = shuffle(createDeck());
  const half = Math.floor(deck.length / 2);
  const updatedPlayers = players.map((p, i) => ({
    ...p,
    hand: i === 0 ? deck.slice(0, half) : deck.slice(half),
    score: 0,
  }));

  return {
    players: updatedPlayers,
    deck: [],
    discard: [],
    currentTurn: players[0].id,
    phase: 'flip' as WarPhase,
    round: 0,
    warPile: [],
    lastFlipped: {},
  };
}

export function playRound(state: WarState): WarState {
  const [p1, p2] = state.players;
  if (p1.hand.length === 0 || p2.hand.length === 0) {
    return {
      ...state,
      phase: 'finished',
      winner: p1.hand.length > 0 ? p1.id : p2.id,
    };
  }

  const card1 = p1.hand[0];
  const card2 = p2.hand[0];
  const newP1Hand = p1.hand.slice(1);
  const newP2Hand = p2.hand.slice(1);

  const val1 = cardValue(card1);
  const val2 = cardValue(card2);

  const warPile = [...state.warPile, card1, card2];

  if (val1 > val2) {
    return resolveWin(state, 0, 1, newP1Hand, newP2Hand, warPile, card1, card2);
  } else if (val2 > val1) {
    return resolveWin(state, 1, 0, newP2Hand, newP1Hand, warPile, card1, card2);
  } else {
    return resolveWar(state, newP1Hand, newP2Hand, warPile, card1, card2);
  }
}

function resolveWin(
  state: WarState,
  winnerIdx: number,
  loserIdx: number,
  winnerHand: Card[],
  loserHand: Card[],
  warPile: Card[],
  card1: Card,
  card2: Card
): WarState {
  const players = [...state.players];
  players[winnerIdx] = {
    ...players[winnerIdx],
    hand: [...winnerHand, ...warPile],
    score: players[winnerIdx].score + warPile.length,
  };
  players[loserIdx] = { ...players[loserIdx], hand: loserHand };

  const finished = players[loserIdx].hand.length === 0;
  return {
    ...state,
    players,
    phase: finished ? 'finished' : 'flip',
    round: state.round + 1,
    warPile: [],
    lastFlipped: { [state.players[0].id]: card1, [state.players[1].id]: card2 },
    roundWinner: players[winnerIdx].id,
    winner: finished ? players[winnerIdx].id : undefined,
  };
}

function resolveWar(
  state: WarState,
  p1Hand: Card[],
  p2Hand: Card[],
  warPile: Card[],
  card1: Card,
  card2: Card
): WarState {
  const warCards1: Card[] = p1Hand.splice(0, Math.min(3, p1Hand.length));
  const warCards2: Card[] = p2Hand.splice(0, Math.min(3, p2Hand.length));

  const newWarPile = [...warPile, ...warCards1, ...warCards2];

  if (p1Hand.length === 0 || p2Hand.length === 0) {
    const winner = p1Hand.length >= p2Hand.length
      ? state.players[0].id
      : state.players[1].id;
    return {
      ...state,
      players: [
        { ...state.players[0], hand: p1Hand },
        { ...state.players[1], hand: p2Hand },
      ],
      phase: 'finished',
      winner,
      warPile: newWarPile,
      lastFlipped: { [state.players[0].id]: card1, [state.players[1].id]: card2 },
    };
  }

  return {
    ...state,
    players: [
      { ...state.players[0], hand: p1Hand },
      { ...state.players[1], hand: p2Hand },
    ],
    phase: 'war',
    warPile: newWarPile,
    round: state.round + 1,
    lastFlipped: { [state.players[0].id]: card1, [state.players[1].id]: card2 },
    roundWinner: undefined,
  };
}

export function isWarGameOver(state: WarState): boolean {
  return state.phase === 'finished' || state.players.some((p) => p.hand.length === 0);
}

export function getWarWinner(state: WarState): string | undefined {
  return state.winner;
}
