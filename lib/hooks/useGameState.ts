import { useEffect, useCallback } from 'react';
import { useGameStore } from '@/store/gameStore';
import { useLobbyStore } from '@/store/lobbyStore';
import { usePlayerStore } from '@/store/playerStore';

import { playRound } from '@/lib/games/war';
import { askForCard } from '@/lib/games/gofish';
import { passCard, grabSpoon } from '@/lib/games/spoons';
import { playerAction as pokerAction } from '@/lib/games/poker';

// Set to true to disable Firebase and process all actions locally
const PREVIEW_MODE = false;

export function useGameState(roomId: string) {
  const gameStore = useGameStore();
  const lobbyStore = useLobbyStore();
  const playerStore = usePlayerStore();

  useEffect(() => {
    if (PREVIEW_MODE) {
      // Already seeded by preview.tsx — just mark as loaded
      gameStore.setLoading(false);
      return;
    }

    // Firebase path (only runs when PREVIEW_MODE = false)
    const {
      subscribeToRoom,
      subscribeToActions,
    } = require('@/lib/firebase/firestore');
    const { FirestoreRoom, FirestoreAction } = require('@/types/firebase');

    gameStore.setLoading(true);

    const unsubRoom = subscribeToRoom(roomId, (room: Record<string, unknown> | null) => {
      if (!room) return;
      const gs = room.gameState as Record<string, unknown>;
      if (gs && Object.keys(gs).length > 0) {
        gameStore.setGameState(gs as never, room.gameType as never);
        const state = gs as { currentTurn?: string };
        gameStore.setIsMyTurn(state.currentTurn === playerStore.playerId);
      }
      gameStore.setLoading(false);
    });

    return () => { unsubRoom(); };
  }, [roomId]);

  // Local action processor — handles state mutations directly in preview mode
  const processLocalAction = useCallback((
    action: string,
    payload: Record<string, unknown>
  ) => {
    if (!gameStore.gameState || !gameStore.gameType) return;
    let nextState = gameStore.gameState;

    try {
      switch (gameStore.gameType) {
        case 'war': {
          if (action === 'play_round') {
            nextState = playRound(nextState as Parameters<typeof playRound>[0]);
          }
          break;
        }
        case 'gofish': {
          if (action === 'ask') {
            const { targetId, rank } = payload as { targetId: string; rank: string };
            nextState = askForCard(
              nextState as Parameters<typeof askForCard>[0],
              playerStore.playerId ?? '',
              targetId,
              rank as never
            );
          }
          break;
        }
        case 'spoons': {
          if (action === 'pass_card') {
            nextState = passCard(
              nextState as Parameters<typeof passCard>[0],
              playerStore.playerId ?? '',
              payload.card as never
            );
          } else if (action === 'grab_spoon') {
            nextState = grabSpoon(
              nextState as Parameters<typeof grabSpoon>[0],
              playerStore.playerId ?? ''
            );
          }
          break;
        }
        case 'poker': {
          if (action === 'player_action') {
            const { pokerAction: pAction, amount } = payload as { pokerAction: string; amount?: number };
            nextState = pokerAction(
              nextState as Parameters<typeof pokerAction>[0],
              playerStore.playerId ?? '',
              pAction as never,
              amount
            );
          }
          break;
        }
      }

      gameStore.setGameState(nextState as never, gameStore.gameType);
      const state = nextState as { currentTurn?: string };
      gameStore.setIsMyTurn(state.currentTurn === playerStore.playerId);
    } catch (err) {
      console.error('Action error:', err);
    }
  }, [gameStore.gameState, gameStore.gameType, playerStore.playerId]);

  const sendAction = useCallback(async (
    action: string,
    payload: Record<string, unknown>
  ) => {
    if (PREVIEW_MODE) {
      processLocalAction(action, payload);
      return;
    }
    // Firebase path
    const { submitAction } = require('@/lib/firebase/firestore');
    if (!playerStore.playerId) return;
    try {
      await submitAction(roomId, playerStore.playerId, action, payload);
    } catch (err) {
      gameStore.setError('Failed to submit action.');
    }
  }, [roomId, playerStore.playerId, processLocalAction]);

  return {
    gameState: gameStore.gameState,
    gameType: gameStore.gameType,
    isMyTurn: gameStore.isMyTurn,
    isLoading: gameStore.isLoading,
    error: gameStore.error,
    sendAction,
  };
}
