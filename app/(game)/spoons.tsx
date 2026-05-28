import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import GameTable from '@/components/game/GameTable';
import CardHand from '@/components/cards/CardHand';
import PlayerSeat from '@/components/game/PlayerSeat';
import TurnIndicator from '@/components/game/TurnIndicator';
import ActionBar from '@/components/game/ActionBar';
import WinCelebration from '@/components/game/WinCelebration';
import Button from '@/components/ui/Button';
import { useGameState } from '@/lib/hooks/useGameState';
import { usePlayerStore } from '@/store/playerStore';
import { useLobbyStore } from '@/store/lobbyStore';
import { useGameStore } from '@/store/gameStore';
import { SpoonsState } from '@/types/game';
import { colors, spacing, fontSize } from '@/constants/theme';
import { strings } from '@/constants/strings';

export default function SpoonsScreen() {
  const lobbyStore = useLobbyStore();
  const playerStore = usePlayerStore();
  const gameStore = useGameStore();
  const roomId = lobbyStore.roomId ?? '';

  const { gameState, isMyTurn, isLoading, sendAction } = useGameState(roomId);
  const state = gameState as SpoonsState | null;
  const [showCelebration, setShowCelebration] = useState(false);

  const myPlayer = state?.players.find((p) => p.id === playerStore.playerId);
  const opponents = state?.players.filter((p) => p.id !== playerStore.playerId) ?? [];
  const isFinished = state?.phase === 'finished';
  const iWon = state?.winner === playerStore.playerId;
  const myLetters = playerStore.playerId ? (state?.letters[playerStore.playerId] ?? '') : '';
  const isEliminated = playerStore.playerId ? state?.eliminated.includes(playerStore.playerId) : false;

  useEffect(() => {
    if (isFinished) setShowCelebration(iWon);
  }, [isFinished, iWon]);

  const handleAction = useCallback(async (action: string, payload?: Record<string, unknown>) => {
    if (action === 'pass_card' && gameStore.selectedCardId && myPlayer) {
      const card = myPlayer.hand.find((c) => c.id === gameStore.selectedCardId);
      if (card) {
        await sendAction('pass_card', { card });
        gameStore.setSelectedCard(null);
      }
    } else {
      await sendAction(action, payload ?? {});
    }
  }, [sendAction, gameStore.selectedCardId, myPlayer]);

  if (isLoading || !state) {
    return (
      <GameTable>
        <View style={styles.center}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </GameTable>
    );
  }

  const currentPlayer = state.players.find((p) => p.id === state.currentTurn);

  return (
    <GameTable>
      <SafeAreaView style={styles.safe}>
        {/* Opponents */}
        <View style={styles.opponentsRow}>
          {opponents.map((opp) => (
            <PlayerSeat
              key={opp.id}
              player={opp}
              isCurrentTurn={false}
              cardCount={opp.hand.length}
            />
          ))}
        </View>

        {/* Center - spoons display */}
        <View style={styles.center}>
          <View style={styles.spoonsDisplay}>
            {Array.from({ length: state.spoonsRemaining }).map((_, i) => (
              <Text key={i} style={styles.spoonIcon}>🥄</Text>
            ))}
          </View>

          <Text style={styles.lettersLabel}>
            Your letters: <Text style={styles.letters}>{myLetters || '—'}</Text>
          </Text>

          {state.spoonGrabbedBy && (
            <Text style={styles.spoonGrabbed}>
              {state.spoonGrabbedBy === playerStore.playerId
                ? 'You grabbed a spoon!'
                : `${state.players.find((p) => p.id === state.spoonGrabbedBy)?.name} grabbed a spoon!`}
            </Text>
          )}

          {isEliminated && (
            <Text style={styles.eliminated}>You've been eliminated!</Text>
          )}
        </View>

        {/* My hand */}
        <View style={styles.myHandArea}>
          {myPlayer && !isEliminated && (
            <CardHand
              cards={myPlayer.hand}
              isMyHand={true}
              selectedCardId={gameStore.selectedCardId}
              onCardSelect={(c) => gameStore.setSelectedCard(c.id)}
              onCardPlay={(c) => handleAction('pass_card', { card: c })}
            />
          )}
        </View>

        {/* Action bar */}
        {!isFinished ? (
          <ActionBar
            gameType="spoons"
            isMyTurn={!isEliminated}
            onAction={handleAction}
          />
        ) : (
          <View style={styles.gameOver}>
            <Text style={styles.gameOverTitle}>
              {strings.gameover.winner(iWon ? 'You' : (state.players.find((p) => p.id === state.winner)?.name ?? 'Someone'))}
            </Text>
            <Button label={strings.gameover.backToLobby} onPress={() => router.replace('/preview')} fullWidth />
          </View>
        )}

        <WinCelebration visible={showCelebration} />
      </SafeAreaView>
    </GameTable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.lg },
  loadingText: { color: colors.textMuted, fontSize: fontSize.md },
  opponentsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: spacing.md,
    padding: spacing.md,
  },
  spoonsDisplay: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    maxWidth: 200,
  },
  spoonIcon: {
    fontSize: 32,
  },
  lettersLabel: {
    color: colors.textMuted,
    fontSize: fontSize.md,
  },
  letters: {
    color: colors.danger,
    fontWeight: '700',
    letterSpacing: 4,
  },
  spoonGrabbed: {
    color: colors.accent,
    fontSize: fontSize.lg,
    fontWeight: '700',
    textAlign: 'center',
  },
  eliminated: {
    color: colors.danger,
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  myHandArea: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  gameOver: {
    padding: spacing.xl,
    gap: spacing.md,
    alignItems: 'center',
  },
  gameOverTitle: {
    color: colors.accent,
    fontSize: fontSize.xxl,
    fontWeight: '800',
  },
});
