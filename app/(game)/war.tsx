import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import GameTable from '@/components/game/GameTable';
import PlayingCard from '@/components/cards/PlayingCard';
import PlayerSeat from '@/components/game/PlayerSeat';
import TurnIndicator from '@/components/game/TurnIndicator';
import ActionBar from '@/components/game/ActionBar';
import WinCelebration from '@/components/game/WinCelebration';
import Button from '@/components/ui/Button';
import { useGameState } from '@/lib/hooks/useGameState';
import { usePlayerStore } from '@/store/playerStore';
import { useLobbyStore } from '@/store/lobbyStore';
import { WarState } from '@/types/game';
import { colors, spacing, fontSize } from '@/constants/theme';
import { strings } from '@/constants/strings';

export default function WarScreen() {
  const lobbyStore = useLobbyStore();
  const playerStore = usePlayerStore();
  const roomId = lobbyStore.roomId ?? '';

  const { gameState, isMyTurn, isLoading, error, sendAction } = useGameState(roomId);
  const state = gameState as WarState | null;

  const [showCelebration, setShowCelebration] = useState(false);

  const myPlayer = state?.players.find((p) => p.id === playerStore.playerId);
  const opponent = state?.players.find((p) => p.id !== playerStore.playerId);
  const isFinished = state?.phase === 'finished';
  const winner = state?.winner;
  const iWon = winner === playerStore.playerId;

  useEffect(() => {
    if (isFinished) setShowCelebration(iWon);
  }, [isFinished, iWon]);

  const handleAction = useCallback(async (action: string, payload?: Record<string, unknown>) => {
    await sendAction(action, payload ?? {});
  }, [sendAction]);

  const handlePlayAgain = useCallback(() => {
    router.replace('/preview');
  }, []);

  const handleHome = useCallback(() => {
    router.replace('/preview');
  }, []);

  if (isLoading || !state) {
    return (
      <GameTable>
        <View style={styles.center}>
          <Text style={styles.loadingText}>Loading game...</Text>
        </View>
      </GameTable>
    );
  }

  const myLastFlipped = myPlayer ? state.lastFlipped[myPlayer.id] : null;
  const opponentLastFlipped = opponent ? state.lastFlipped[opponent.id] : null;
  const currentPlayer = state.players.find((p) => p.id === state.currentTurn);

  return (
    <GameTable>
      <SafeAreaView style={styles.safe}>
        {/* Opponent area */}
        <View style={styles.opponentArea}>
          {opponent && (
            <PlayerSeat
              player={opponent}
              isCurrentTurn={state.currentTurn === opponent.id}
              cardCount={opponent.hand.length}
            />
          )}
        </View>

        {/* Center table */}
        <View style={styles.centerArea}>
          <TurnIndicator
            isMyTurn={isMyTurn}
            currentPlayerName={currentPlayer?.name ?? ''}
          />

          {state.phase === 'war' && (
            <Text style={styles.warLabel}>{strings.game.war}</Text>
          )}

          <View style={styles.flippedCards}>
            {opponentLastFlipped && (
              <View style={styles.flippedCard}>
                <Text style={styles.flippedLabel}>{opponent?.name}</Text>
                <PlayingCard card={opponentLastFlipped} size="large" />
              </View>
            )}
            {myLastFlipped && (
              <View style={styles.flippedCard}>
                <Text style={styles.flippedLabel}>You</Text>
                <PlayingCard card={myLastFlipped} size="large" />
              </View>
            )}
          </View>

          {state.roundWinner && (
            <Text style={styles.roundResult}>
              {state.roundWinner === playerStore.playerId ? '🏆 You win the round!' : `${opponent?.name} wins the round`}
            </Text>
          )}

          <View style={styles.deckCounts}>
            <Text style={styles.deckText}>
              You: {myPlayer?.hand.length ?? 0} cards
            </Text>
            <Text style={styles.deckText}>
              {opponent?.name}: {opponent?.hand.length ?? 0} cards
            </Text>
          </View>
        </View>

        {/* Game over overlay */}
        {isFinished && (
          <View style={styles.gameOver}>
            <Text style={styles.gameOverTitle}>
              {strings.gameover.winner(iWon ? 'You' : (opponent?.name ?? 'Opponent'))}
            </Text>
            <View style={styles.gameOverActions}>
              <Button label={strings.gameover.playAgain} onPress={handlePlayAgain} />
              <Button label={strings.gameover.backToLobby} onPress={handleHome} variant="ghost" />
            </View>
          </View>
        )}

        {/* Action bar */}
        {!isFinished && (
          <View style={styles.actionBar}>
            <ActionBar
              gameType="war"
              isMyTurn={isMyTurn}
              onAction={handleAction}
            />
          </View>
        )}

        <WinCelebration visible={showCelebration} />
      </SafeAreaView>
    </GameTable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: colors.textMuted, fontSize: fontSize.md },
  opponentArea: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    alignItems: 'center',
  },
  centerArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
  },
  warLabel: {
    color: colors.danger,
    fontSize: fontSize.xxl,
    fontWeight: '900',
    letterSpacing: 4,
  },
  flippedCards: {
    flexDirection: 'row',
    gap: spacing.xl,
    alignItems: 'flex-end',
  },
  flippedCard: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  flippedLabel: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  roundResult: {
    color: colors.accent,
    fontSize: fontSize.lg,
    fontWeight: '700',
    textAlign: 'center',
  },
  deckCounts: {
    gap: spacing.xs,
    alignItems: 'center',
  },
  deckText: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
  },
  gameOver: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xl,
    padding: spacing.xl,
  },
  gameOverTitle: {
    color: colors.accent,
    fontSize: fontSize.xxxl,
    fontWeight: '900',
    textAlign: 'center',
  },
  gameOverActions: {
    gap: spacing.md,
    width: '100%',
  },
  actionBar: {},
});
