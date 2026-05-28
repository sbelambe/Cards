import { Player, Card, Rank, GoFishState, Book } from '@/types/game';
import { createDeck, shuffle } from './deck';
import { nextTurn } from './engine';

const DEAL_COUNT = 7;

export function initGoFish(players: Player[]): GoFishState {
  const deck = shuffle(createDeck());
  const cardsEach = players.length > 3 ? 5 : DEAL_COUNT;
  let remaining = [...deck];
  const updatedPlayers = players.map((p) => ({
    ...p,
    hand: remaining.splice(0, cardsEach),
    score: 0,
  }));

  let state: GoFishState = {
    players: updatedPlayers,
    deck: remaining,
    discard: [],
    currentTurn: players[0].id,
    phase: 'ask',
    round: 0,
    books: [],
    lastAction: undefined,
  };

  for (const p of updatedPlayers) {
    state = checkForBooks(state, p.id);
  }

  return state;
}

export function askForCard(
  state: GoFishState,
  askingPlayerId: string,
  targetPlayerId: string,
  rank: Rank
): GoFishState {
  const players = state.players.map((p) => ({ ...p, hand: [...p.hand] }));
  const asking = players.find((p) => p.id === askingPlayerId);
  const target = players.find((p) => p.id === targetPlayerId);

  if (!asking || !target) return state;

  const matching = target.hand.filter((c) => c.rank === rank);

  if (matching.length > 0) {
    target.hand = target.hand.filter((c) => c.rank !== rank);
    asking.hand = [...asking.hand, ...matching];

    let newState: GoFishState = {
      ...state,
      players,
      lastAction: `${asking.name} got ${matching.length} ${rank}(s) from ${target.name}!`,
    };
    newState = checkForBooks(newState, askingPlayerId);
    return newState;
  }

  // Go Fish
  const drawnCard = state.deck[0];
  const newDeck = state.deck.slice(1);

  if (drawnCard) {
    asking.hand = [...asking.hand, drawnCard];
  }

  let newState: GoFishState = {
    ...state,
    players,
    deck: newDeck,
    currentTurn: nextTurn(players, askingPlayerId),
    phase: 'ask',
    lastAction: `Go Fish! ${asking.name} draws a card.`,
  };

  if (drawnCard) {
    newState = checkForBooks(newState, askingPlayerId);
  }

  return newState;
}

export function checkForBooks(state: GoFishState, playerId: string): GoFishState {
  const players = state.players.map((p) => ({ ...p, hand: [...p.hand] }));
  const player = players.find((p) => p.id === playerId);
  if (!player) return state;

  const books = [...state.books];
  const rankCounts: Record<string, Card[]> = {};

  for (const card of player.hand) {
    if (!rankCounts[card.rank]) rankCounts[card.rank] = [];
    rankCounts[card.rank].push(card);
  }

  for (const [rank, cards] of Object.entries(rankCounts)) {
    if (cards.length === 4) {
      books.push({ rank: rank as Rank, playerId });
      player.hand = player.hand.filter((c) => c.rank !== rank);
      player.score += 1;
    }
  }

  return { ...state, players, books };
}

export function isGoFishOver(state: GoFishState): boolean {
  if (state.deck.length > 0) return false;
  return state.players.every((p) => p.hand.length === 0);
}

export function getGoFishWinner(state: GoFishState): string | undefined {
  if (!isGoFishOver(state)) return undefined;
  const sorted = [...state.players].sort((a, b) => b.score - a.score);
  return sorted[0]?.id;
}

