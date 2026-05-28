import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import GameTable from '@/components/game/GameTable';
import CardHand from '@/components/cards/CardHand';
import CardDeck from '@/components/cards/CardDeck';
import PlayerSeat from '@/components/game/PlayerSeat';
import TurnIndicator from '@/components/game/TurnIndicator';
import ActionBar from '@/components/game/ActionBar';
import WinCelebration from '@/components/game/WinCelebration';
import Button from '@/components/ui/Button';
import { useGameState } from '@/lib/hooks/useGameState';
import { usePlayerStore } from '@/store/playerStore';
import { useLobbyStore } from '@/store/lobbyStore';
import { useGameStore } from '@/store/gameStore';
import { GoFishState, Player } from '@/types/game';
import { colors, spacing, fontSize } from '@/constants/theme';
import { strings } from '@/constants/strings';

export default function GoFishScreen() {
  const lobbyStore = useLobbyStore();
  const playerStore = usePlayerStore();
  const gameStore = useGameStore();
  const roomId = lobbyStore.roomId ?? '';

  const { gameState, isMyTurn, isLoading, sendAction } = useGameState(roomId);
  const state = gameState as GoFishState | null;
  const [showCelebration, setShowCelebration] = useState(false);

  const myPlayer = state?.players.find((p) => p.id === playerStore.playerId);
  const opponents = state?.players.filter((p) => p.id !== playerStore.playerId) ?? [];
  const isFinished = state?.phase === 'finished';
  const iWon = state?.winner === playerStore.playerId;

  useEffect(() => {
    if (isFinished) setShowCelebration(iWon);
  }, [isFinished, iWon]);

  const handleAction = useCallback(async (action: string, payload?: Record<string, unknown>) => {
    await sendAction(action, payload ?? {});
    gameStore.setSelectedCard(null);
  }, [sendAction]);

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
        {/* Opponents row */}
        <View style={styles.opponentsRow}>
          {opponents.map((opp) => (
            <PlayerSeat
              key={opp.id}
              player={opp}
              isCurrentTurn={state.currentTurn === opp.id}
              cardCount={opp.hand.length}
            />
          ))}
        </View>

        {/* Center */}
        <View style={styles.center}>
          <TurnIndicator isMyTurn={isMyTurn} currentPlayerName={currentPlayer?.name ?? ''} />

          <CardDeck cardCount={state.deck.length} label="Draw Pile" />

          {state.lastAction && (
            <Text style={styles.lastAction}>{state.lastAction}</Text>
          )}

          <View style={styles.books}>
            <Text style={styles.booksLabel}>Books collected: {state.books.filter((b) => b.playerId === playerStore.playerId).length}</Text>
          </View>
        </View>

        {/* My hand */}
        <View style={styles.myHandArea}>
          {myPlayer && (
            <CardHand
              cards={myPlayer.hand}
              isMyHand={true}
              selectedCardId={gameStore.selectedCardId}
              onCardSelect={(c) => gameStore.setSelectedCard(c.id)}
            />
          )}
        </View>

        {/* Action bar */}
        {!isFinished ? (
          <ActionBar
            gameType="gofish"
            isMyTurn={isMyTurn}
            onAction={handleAction}
            players={state.players as Player[]}
            currentPlayerId={playerStore.playerId ?? undefined}
          />
        ) : (
          <View style={styles.gameOver}>
            <Text style={styles.gameOverTitle}>
              {strings.gameover.winner(iWon ? 'You' : (currentPlayer?.name ?? 'Opponent'))}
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
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.lg, padding: spacing.xl },
  loadingText: { color: colors.textMuted, fontSize: fontSize.md },
  opponentsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: spacing.md,
    padding: spacing.md,
  },
  lastAction: {
    color: colors.accentSoft,
    fontSize: fontSize.sm,
    textAlign: 'center',
    fontStyle: 'italic',
    maxWidth: 280,
  },
  books: { alignItems: 'center' },
  booksLabel: { color: colors.textMuted, fontSize: fontSize.sm },
  myHandArea: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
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
