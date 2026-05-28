import { Player, Card, SpoonsState } from '@/types/game';
import { createDeck, shuffle } from './deck';

const SPOONS_WORD = 'SPOONS';

export function initSpoons(players: Player[]): SpoonsState {
  const deck = shuffle(createDeck());
  const updatedPlayers = players.map((p) => ({
    ...p,
    hand: deck.splice(0, 4),
    score: 0,
  }));

  const letters: Record<string, string> = {};
  for (const p of players) letters[p.id] = '';

  return {
    players: updatedPlayers,
    deck,
    discard: [],
    currentTurn: players[0].id,
    phase: 'passing',
    round: 0,
    spoonsRemaining: players.length - 1,
    passQueue: {},
    letters,
    eliminated: [],
  };
}

export function passCard(
  state: SpoonsState,
  playerId: string,
  card: Card
): SpoonsState {
  const players = state.players.map((p) => ({ ...p, hand: [...p.hand] }));
  const playerIdx = players.findIndex((p) => p.id === playerId);
  const player = players[playerIdx];

  if (!player) return state;

  player.hand = player.hand.filter((c) => c.id !== card.id);

  // Pass to the left (next player in circular order)
  const nextIdx = (playerIdx + 1) % players.length;
  const nextPlayer = players[nextIdx];

  const passQueue = { ...state.passQueue };

  if (nextPlayer.hand.length < 4) {
    nextPlayer.hand = [...nextPlayer.hand, card];
  } else {
    passQueue[nextPlayer.id] = [...(passQueue[nextPlayer.id] ?? []), card];
  }

  // Draw a new card from deck for this player if they have < 4
  let deck = [...state.deck];
  if (player.hand.length < 4 && deck.length > 0) {
    const drawn = deck.shift()!;
    player.hand = [...player.hand, drawn];
  }

  return { ...state, players, deck, passQueue };
}

export function grabSpoon(
  state: SpoonsState,
  playerId: string
): SpoonsState {
  if (state.phase === 'spoon_grabbed') return state;

  return {
    ...state,
    phase: 'spoon_grabbed',
    spoonsRemaining: state.spoonsRemaining - 1,
    spoonGrabbedBy: playerId,
  };
}

export function resolveSpoonRound(
  state: SpoonsState,
  loserId: string
): SpoonsState {
  const newLetter = SPOONS_WORD[state.letters[loserId]?.length ?? 0] ?? '';
  const letters = { ...state.letters, [loserId]: (state.letters[loserId] ?? '') + newLetter };

  const eliminated = [...state.eliminated];
  const eliminatedPlayer = state.players.find((p) => p.id === loserId);
  if (letters[loserId] === SPOONS_WORD && eliminatedPlayer) {
    eliminated.push(loserId);
  }

  const activePlayers = state.players.filter(
    (p) => !eliminated.includes(p.id)
  );

  if (activePlayers.length === 1) {
    return {
      ...state,
      letters,
      eliminated,
      phase: 'finished',
      winner: activePlayers[0].id,
    };
  }

  return {
    ...state,
    letters,
    eliminated,
    phase: 'passing',
    spoonsRemaining: activePlayers.length - 1,
    spoonGrabbedBy: undefined,
    round: state.round + 1,
  };
}

export function isEliminated(state: SpoonsState, playerId: string): boolean {
  return state.eliminated.includes(playerId);
}

export function hasFourOfAKind(hand: Card[]): boolean {
  const counts: Record<string, number> = {};
  for (const c of hand) counts[c.rank] = (counts[c.rank] ?? 0) + 1;
  return Object.values(counts).some((n) => n >= 4);
}
