import { Card, Rank, Suit, PokerState, PokerPlayer, PokerAction, HandRank, HandRankName } from '@/types/game';
import { Player } from '@/types/game';
import { createDeck, shuffle } from './deck';

const RANK_ORDER: Rank[] = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];

function rv(rank: Rank): number {
  return RANK_ORDER.indexOf(rank);
}

// ─── Hand Evaluation ───────────────────────────────────────────────────────

function countByRank(cards: Card[]): Map<Rank, number> {
  const map = new Map<Rank, number>();
  for (const c of cards) map.set(c.rank, (map.get(c.rank) ?? 0) + 1);
  return map;
}

function countBySuit(cards: Card[]): Map<Suit, number> {
  const map = new Map<Suit, number>();
  for (const c of cards) map.set(c.suit, (map.get(c.suit) ?? 0) + 1);
  return map;
}

function isStraight(sortedVals: number[]): boolean {
  for (let i = 0; i < sortedVals.length - 1; i++) {
    if (sortedVals[i + 1] - sortedVals[i] !== 1) return false;
  }
  return true;
}

function getBestFiveFromSeven(cards: Card[]): Card[] {
  let best: Card[] | null = null;
  let bestRank = -1;

  for (let i = 0; i < cards.length; i++) {
    for (let j = i + 1; j < cards.length; j++) {
      const five = cards.filter((_, idx) => idx !== i && idx !== j);
      const rank = evaluateHand(five);
      if (rank.rank > bestRank) {
        bestRank = rank.rank;
        best = five;
      }
    }
  }

  return best ?? cards.slice(0, 5);
}

export function evaluateHand(cards: Card[]): HandRank {
  const sorted = [...cards].sort((a, b) => rv(b.rank) - rv(a.rank));
  const vals = sorted.map((c) => rv(c.rank));
  const rankCounts = countByRank(sorted);
  const suitCounts = countBySuit(sorted);

  const counts = [...rankCounts.values()].sort((a, b) => b - a);
  const isFlush = [...suitCounts.values()].some((n) => n >= 5);
  const isStraightHand = isStraight(vals) || (vals[0] === 12 && isStraight([0, ...vals.slice(1)]));

  const make = (rank: number, name: HandRankName, tiebreakers: number[]): HandRank =>
    ({ rank, name, tiebreakers });

  if (isFlush && isStraightHand && vals[0] === 12 && vals[4] === 8) {
    return make(9, 'Royal Flush', vals);
  }
  if (isFlush && isStraightHand) return make(8, 'Straight Flush', vals);
  if (counts[0] === 4) {
    const fourRank = [...rankCounts.entries()].find(([, v]) => v === 4)![0];
    return make(7, 'Four of a Kind', [rv(fourRank), ...vals.filter((v) => v !== rv(fourRank))]);
  }
  if (counts[0] === 3 && counts[1] === 2) {
    const tripleRank = [...rankCounts.entries()].find(([, v]) => v === 3)![0];
    const pairRank = [...rankCounts.entries()].find(([, v]) => v === 2)![0];
    return make(6, 'Full House', [rv(tripleRank), rv(pairRank)]);
  }
  if (isFlush) return make(5, 'Flush', vals);
  if (isStraightHand) return make(4, 'Straight', vals);
  if (counts[0] === 3) {
    const tripleRank = [...rankCounts.entries()].find(([, v]) => v === 3)![0];
    return make(3, 'Three of a Kind', [rv(tripleRank), ...vals.filter((v) => v !== rv(tripleRank))]);
  }
  if (counts[0] === 2 && counts[1] === 2) {
    const pairs = [...rankCounts.entries()].filter(([, v]) => v === 2).map(([r]) => rv(r)).sort((a, b) => b - a);
    const kickers = vals.filter((v) => !pairs.includes(v));
    return make(2, 'Two Pair', [...pairs, ...kickers]);
  }
  if (counts[0] === 2) {
    const pairRank = [...rankCounts.entries()].find(([, v]) => v === 2)![0];
    return make(1, 'One Pair', [rv(pairRank), ...vals.filter((v) => v !== rv(pairRank))]);
  }
  return make(0, 'High Card', vals);
}

// ─── Game Init / Flow ──────────────────────────────────────────────────────

export function initPoker(players: Player[], startingChips = 1000): PokerState {
  const pokerPlayers: PokerPlayer[] = players.map((p, i) => ({
    ...p,
    chips: startingChips,
    currentBet: 0,
    totalBet: 0,
    hasFolded: false,
    hasActed: false,
    isAllIn: false,
    seatIndex: i,
  }));

  return {
    players: pokerPlayers,
    deck: [],
    discard: [],
    communityCards: [],
    currentTurn: players[1]?.id ?? players[0].id,
    phase: 'preflop',
    round: 0,
    pot: 0,
    currentBet: 0,
    dealerIndex: 0,
    smallBlindIndex: 1 % players.length,
    bigBlindIndex: 2 % players.length,
    smallBlind: 10,
    bigBlind: 20,
  };
}

export function collectBlinds(state: PokerState): PokerState {
  const players = state.players.map((p) => ({ ...p }));
  const sbPlayer = players[state.smallBlindIndex];
  const bbPlayer = players[state.bigBlindIndex];

  const sbAmount = Math.min(state.smallBlind, sbPlayer.chips);
  const bbAmount = Math.min(state.bigBlind, bbPlayer.chips);

  sbPlayer.chips -= sbAmount;
  sbPlayer.currentBet = sbAmount;
  sbPlayer.totalBet = sbAmount;

  bbPlayer.chips -= bbAmount;
  bbPlayer.currentBet = bbAmount;
  bbPlayer.totalBet = bbAmount;

  return {
    ...state,
    players,
    pot: sbAmount + bbAmount,
    currentBet: bbAmount,
    currentTurn: players[(state.bigBlindIndex + 1) % players.length].id,
  };
}

export function dealHoleCards(state: PokerState): PokerState {
  const deck = shuffle(createDeck());
  const players = state.players.map((p) => ({
    ...p,
    hand: deck.splice(0, 2),
    hasFolded: false,
    hasActed: false,
    currentBet: 0,
    totalBet: 0,
  }));

  let newState = { ...state, players, deck, communityCards: [], phase: 'preflop' as const };
  newState = collectBlinds(newState);
  return newState;
}

export function dealFlop(state: PokerState): PokerState {
  const deck = [...state.deck];
  deck.shift();
  const flop = deck.splice(0, 3);
  return {
    ...state,
    deck,
    communityCards: flop,
    phase: 'flop',
    currentBet: 0,
    players: state.players.map((p) => ({ ...p, currentBet: 0, hasActed: false })),
    currentTurn: state.players.find((p) => !p.hasFolded)?.id ?? state.currentTurn,
  };
}

export function dealTurn(state: PokerState): PokerState {
  const deck = [...state.deck];
  deck.shift();
  const turn = deck.splice(0, 1);
  return {
    ...state,
    deck,
    communityCards: [...state.communityCards, ...turn],
    phase: 'turn',
    currentBet: 0,
    players: state.players.map((p) => ({ ...p, currentBet: 0, hasActed: false })),
    currentTurn: state.players.find((p) => !p.hasFolded)?.id ?? state.currentTurn,
  };
}

export function dealRiver(state: PokerState): PokerState {
  const deck = [...state.deck];
  deck.shift();
  const river = deck.splice(0, 1);
  return {
    ...state,
    deck,
    communityCards: [...state.communityCards, ...river],
    phase: 'river',
    currentBet: 0,
    players: state.players.map((p) => ({ ...p, currentBet: 0, hasActed: false })),
    currentTurn: state.players.find((p) => !p.hasFolded)?.id ?? state.currentTurn,
  };
}

export function playerAction(
  state: PokerState,
  playerId: string,
  action: PokerAction,
  amount = 0
): PokerState {
  const players = state.players.map((p) => ({ ...p }));
  const player = players.find((p) => p.id === playerId);
  if (!player) return state;

  let pot = state.pot;
  let currentBet = state.currentBet;

  switch (action) {
    case 'fold':
      player.hasFolded = true;
      player.hasActed = true;
      break;
    case 'check':
      player.hasActed = true;
      break;
    case 'call': {
      const toCall = Math.min(state.currentBet - player.currentBet, player.chips);
      player.chips -= toCall;
      player.currentBet += toCall;
      player.totalBet += toCall;
      player.isAllIn = player.chips === 0;
      player.hasActed = true;
      pot += toCall;
      break;
    }
    case 'raise': {
      const raiseAmount = Math.min(amount, player.chips);
      const toCall = state.currentBet - player.currentBet;
      const total = toCall + raiseAmount;
      player.chips -= total;
      player.currentBet += total;
      player.totalBet += total;
      player.isAllIn = player.chips === 0;
      player.hasActed = true;
      pot += total;
      currentBet = player.currentBet;
      players.forEach((p) => { if (p.id !== playerId) p.hasActed = false; });
      break;
    }
  }

  const activePlayers = players.filter((p) => !p.hasFolded && !p.isAllIn);
  const allActed = activePlayers.every((p) => p.hasActed && p.currentBet >= currentBet);
  const onlyOneLeft = players.filter((p) => !p.hasFolded).length === 1;

  const nextPlayerId = getNextActivePlayer(players, playerId);

  let newState: PokerState = { ...state, players, pot, currentBet, currentTurn: nextPlayerId };

  if (onlyOneLeft || allActed) {
    newState = advancePhase(newState);
  }

  return newState;
}

function getNextActivePlayer(players: PokerPlayer[], currentId: string): string {
  const active = players.filter((p) => !p.hasFolded && !p.isAllIn);
  if (active.length === 0) return currentId;
  const idx = active.findIndex((p) => p.id === currentId);
  return active[(idx + 1) % active.length].id;
}

function advancePhase(state: PokerState): PokerState {
  const activePlayers = state.players.filter((p) => !p.hasFolded);
  if (activePlayers.length === 1) return determineWinner(state);

  switch (state.phase) {
    case 'preflop': return dealFlop(state);
    case 'flop': return dealTurn(state);
    case 'turn': return dealRiver(state);
    case 'river': return determineWinner(state);
    default: return state;
  }
}

export function determineWinner(state: PokerState): PokerState {
  const activePlayers = state.players.filter((p) => !p.hasFolded);
  const handRanks: Record<string, HandRank> = {};

  for (const player of activePlayers) {
    const allCards = [...player.hand, ...state.communityCards];
    handRanks[player.id] = allCards.length >= 7
      ? evaluateHand(getBestFiveFromSeven(allCards))
      : evaluateHand(allCards);
  }

  let bestId = activePlayers[0].id;
  for (const player of activePlayers.slice(1)) {
    const best = handRanks[bestId];
    const current = handRanks[player.id];
    if (current.rank > best.rank) {
      bestId = player.id;
    } else if (current.rank === best.rank) {
      for (let i = 0; i < current.tiebreakers.length; i++) {
        if ((current.tiebreakers[i] ?? 0) > (best.tiebreakers[i] ?? 0)) {
          bestId = player.id;
          break;
        }
        if ((current.tiebreakers[i] ?? 0) < (best.tiebreakers[i] ?? 0)) break;
      }
    }
  }

  const players = state.players.map((p) => {
    if (p.id === bestId) {
      return { ...p, chips: p.chips + state.pot, score: p.score + 1 };
    }
    return p;
  });

  return {
    ...state,
    players,
    phase: 'showdown',
    handWinner: bestId,
    handRanks,
    winner: bestId,
  };
}
