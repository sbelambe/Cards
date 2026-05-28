import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import GameTable from '@/components/game/GameTable';
import CardHand from '@/components/cards/CardHand';
import CardPile from '@/components/cards/CardPile';
import PlayerSeat from '@/components/game/PlayerSeat';
import TurnIndicator from '@/components/game/TurnIndicator';
import ActionBar from '@/components/game/ActionBar';
import WinCelebration from '@/components/game/WinCelebration';
import Button from '@/components/ui/Button';
import { useGameState } from '@/lib/hooks/useGameState';
import { usePlayerStore } from '@/store/playerStore';
import { useLobbyStore } from '@/store/lobbyStore';
import { PokerState, PokerPlayer, Player } from '@/types/game';
import { colors, spacing, fontSize } from '@/constants/theme';
import { strings } from '@/constants/strings';

export default function PokerScreen() {
  const lobbyStore = useLobbyStore();
  const playerStore = usePlayerStore();
  const roomId = lobbyStore.roomId ?? '';

  const { gameState, isMyTurn, isLoading, sendAction } = useGameState(roomId);
  const state = gameState as PokerState | null;
  const [showCelebration, setShowCelebration] = useState(false);

  const myPlayer = state?.players.find((p) => p.id === playerStore.playerId) as PokerPlayer | undefined;
  const opponents = state?.players.filter((p) => p.id !== playerStore.playerId) as PokerPlayer[] ?? [];
  const isFinished = state?.phase === 'finished' || state?.phase === 'showdown';
  const iWon = state?.handWinner === playerStore.playerId;

  useEffect(() => {
    if (isFinished) setShowCelebration(iWon);
  }, [isFinished, iWon]);

  const handleAction = useCallback(async (action: string, payload?: Record<string, unknown>) => {
    await sendAction(action, payload ?? {});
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
  const winner = state.players.find((p) => p.id === state.handWinner);

  return (
    <GameTable>
      <SafeAreaView style={styles.safe}>
        {/* Opponents */}
        <View style={styles.opponentsRow}>
          {opponents.map((opp) => (
            <PlayerSeat
              key={opp.id}
              player={opp as Player}
              isCurrentTurn={state.currentTurn === opp.id}
              cardCount={opp.hand.length}
            />
          ))}
        </View>

        {/* Community cards + pot */}
        <View style={styles.center}>
          <TurnIndicator isMyTurn={isMyTurn} currentPlayerName={currentPlayer?.name ?? ''} />

          <View style={styles.potDisplay}>
            <Text style={styles.potLabel}>Pot</Text>
            <Text style={styles.potAmount}>{state.pot} chips</Text>
          </View>

          <View style={styles.communityCards}>
            {state.communityCards.map((card, i) => (
              <View key={card.id} style={styles.communityCard}>
                <CardPile cards={[card]} maxVisible={1} />
              </View>
            ))}
            {Array.from({ length: 5 - state.communityCards.length }).map((_, i) => (
              <View key={`empty-${i}`} style={styles.emptyCard} />
            ))}
          </View>

          <Text style={styles.phaseLabel}>
            {state.phase.toUpperCase()}
          </Text>

          {isFinished && winner && (
            <Text style={styles.handWinner}>
              {winner.id === playerStore.playerId ? '🏆 You win!' : `${winner.name} wins!`}
              {state.handRanks?.[winner.id] && ` (${state.handRanks[winner.id].name})`}
            </Text>
          )}
        </View>

        {/* Hole cards */}
        <View style={styles.myArea}>
          <View style={styles.chipCount}>
            <Text style={styles.chipLabel}>Your chips: </Text>
            <Text style={styles.chipAmount}>{myPlayer?.chips ?? 0}</Text>
            {myPlayer?.hasFolded && <Text style={styles.foldedTag}>FOLDED</Text>}
          </View>
          {myPlayer && !myPlayer.hasFolded && (
            <CardHand cards={myPlayer.hand} isMyHand={true} />
          )}
        </View>

        {/* Action bar */}
        {!isFinished && !myPlayer?.hasFolded ? (
          <ActionBar
            gameType="poker"
            isMyTurn={isMyTurn}
            onAction={handleAction}
            currentBet={state.currentBet}
            myChips={myPlayer?.chips ?? 0}
            myChipsInPot={myPlayer?.currentBet ?? 0}
            pot={state.pot}
          />
        ) : isFinished ? (
          <View style={styles.gameOver}>
            <Button label={strings.gameover.backToLobby} onPress={() => router.replace('/preview')} fullWidth />
          </View>
        ) : (
          <View style={styles.foldedBanner}>
            <Text style={styles.foldedText}>You folded. Watching the round...</Text>
          </View>
        )}

        <WinCelebration visible={showCelebration} />
      </SafeAreaView>
    </GameTable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.md },
  loadingText: { color: colors.textMuted, fontSize: fontSize.md },
  opponentsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: spacing.md,
    padding: spacing.md,
  },
  potDisplay: { alignItems: 'center' },
  potLabel: { color: colors.textMuted, fontSize: fontSize.xs, textTransform: 'uppercase', letterSpacing: 1 },
  potAmount: { color: colors.accent, fontSize: fontSize.xl, fontWeight: '700' },
  communityCards: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  communityCard: {},
  emptyCard: {
    width: 50,
    height: 72,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderStyle: 'dashed',
  },
  phaseLabel: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  handWinner: {
    color: colors.accent,
    fontSize: fontSize.lg,
    fontWeight: '700',
    textAlign: 'center',
  },
  myArea: {
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  chipCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  chipLabel: { color: colors.textMuted, fontSize: fontSize.sm },
  chipAmount: { color: colors.accentSoft, fontSize: fontSize.lg, fontWeight: '700' },
  foldedTag: {
    backgroundColor: colors.danger,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 4,
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
    marginLeft: spacing.sm,
  },
  gameOver: { padding: spacing.xl },
  foldedBanner: {
    padding: spacing.lg,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  foldedText: { color: colors.textMuted, fontSize: fontSize.sm, fontStyle: 'italic' },
});
