import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import Button from '@/components/ui/Button';
import { colors, spacing, fontSize, radius } from '@/constants/theme';
import { GameType, PokerAction, Player, Rank } from '@/types/game';

interface ActionBarProps {
  gameType: GameType;
  isMyTurn: boolean;
  onAction: (action: string, payload?: Record<string, unknown>) => void;
  players?: Player[];
  currentPlayerId?: string;
  currentBet?: number;
  myChips?: number;
  pot?: number;
  myChipsInPot?: number;
}

function WarActions({ onAction, isMyTurn }: { onAction: ActionBarProps['onAction']; isMyTurn: boolean }) {
  return (
    <Button
      label="Flip Card"
      onPress={() => onAction('play_round', {})}
      disabled={!isMyTurn}
      fullWidth
    />
  );
}

function GoFishActions({ onAction, isMyTurn, players, currentPlayerId }: {
  onAction: ActionBarProps['onAction'];
  isMyTurn: boolean;
  players?: Player[];
  currentPlayerId?: string;
}) {
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);
  const [selectedRank, setSelectedRank] = useState<Rank | null>(null);

  const otherPlayers = players?.filter((p) => p.id !== currentPlayerId) ?? [];
  const ranks: Rank[] = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];

  return (
    <View style={styles.goFishActions}>
      <Text style={styles.actionLabel}>Ask for:</Text>
      <View style={styles.rankPicker}>
        {ranks.map((r) => (
          <Pressable
            key={r}
            onPress={() => setSelectedRank(r)}
            style={[styles.rankBtn, selectedRank === r && styles.rankBtnSelected]}
          >
            <Text style={[styles.rankText, selectedRank === r && styles.rankTextSelected]}>{r}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.actionLabel}>From:</Text>
      <View style={styles.playerPicker}>
        {otherPlayers.map((p) => (
          <Pressable
            key={p.id}
            onPress={() => setSelectedTarget(p.id)}
            style={[styles.playerBtn, selectedTarget === p.id && styles.playerBtnSelected]}
          >
            <Text style={[styles.playerBtnText, selectedTarget === p.id && styles.playerBtnTextSelected]}>
              {p.name}
            </Text>
          </Pressable>
        ))}
      </View>
      <Button
        label="Ask!"
        onPress={() => {
          if (selectedTarget && selectedRank) {
            onAction('ask', { targetId: selectedTarget, rank: selectedRank });
            setSelectedTarget(null);
            setSelectedRank(null);
          }
        }}
        disabled={!isMyTurn || !selectedTarget || !selectedRank}
        fullWidth
      />
    </View>
  );
}

function PokerActions({ onAction, isMyTurn, currentBet = 0, myChips = 0, myChipsInPot = 0 }: {
  onAction: ActionBarProps['onAction'];
  isMyTurn: boolean;
  currentBet?: number;
  myChips?: number;
  myChipsInPot?: number;
}) {
  const [raiseAmount, setRaiseAmount] = useState(20);
  const callAmount = currentBet - myChipsInPot;
  const canCheck = callAmount <= 0;

  return (
    <View style={styles.pokerActions}>
      <View style={styles.pokerRow}>
        <Button
          label="Fold"
          onPress={() => onAction('player_action', { pokerAction: 'fold' })}
          disabled={!isMyTurn}
          variant="danger"
          style={styles.pokerBtn}
        />
        {canCheck ? (
          <Button
            label="Check"
            onPress={() => onAction('player_action', { pokerAction: 'check' })}
            disabled={!isMyTurn}
            variant="secondary"
            style={styles.pokerBtn}
          />
        ) : (
          <Button
            label={`Call ${callAmount}`}
            onPress={() => onAction('player_action', { pokerAction: 'call' })}
            disabled={!isMyTurn || myChips < callAmount}
            variant="secondary"
            style={styles.pokerBtn}
          />
        )}
        <Button
          label={`Raise ${raiseAmount}`}
          onPress={() => onAction('player_action', { pokerAction: 'raise', amount: raiseAmount })}
          disabled={!isMyTurn || myChips <= 0}
          variant="primary"
          style={styles.pokerBtn}
        />
      </View>
    </View>
  );
}

function SpoonsActions({ onAction, isMyTurn }: { onAction: ActionBarProps['onAction']; isMyTurn: boolean }) {
  return (
    <Button
      label="Grab Spoon!"
      onPress={() => onAction('grab_spoon', {})}
      variant="danger"
      fullWidth
    />
  );
}

export default function ActionBar({ gameType, isMyTurn, onAction, players, currentPlayerId, currentBet, myChips, pot, myChipsInPot }: ActionBarProps) {
  return (
    <Animated.View entering={FadeInUp.duration(300)} style={styles.container}>
      {gameType === 'war' && <WarActions onAction={onAction} isMyTurn={isMyTurn} />}
      {gameType === 'gofish' && (
        <GoFishActions onAction={onAction} isMyTurn={isMyTurn} players={players} currentPlayerId={currentPlayerId} />
      )}
      {gameType === 'poker' && (
        <PokerActions onAction={onAction} isMyTurn={isMyTurn} currentBet={currentBet} myChips={myChips} myChipsInPot={myChipsInPot} />
      )}
      {gameType === 'spoons' && <SpoonsActions onAction={onAction} isMyTurn={isMyTurn} />}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
  goFishActions: {
    gap: spacing.sm,
  },
  actionLabel: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  rankPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  rankBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  rankBtnSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  rankText: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  rankTextSelected: {
    color: '#000',
  },
  playerPicker: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  playerBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  playerBtnSelected: {
    backgroundColor: colors.felt,
    borderColor: colors.success,
  },
  playerBtnText: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
  },
  playerBtnTextSelected: {
    color: colors.text,
    fontWeight: '600',
  },
  pokerActions: {
    gap: spacing.sm,
  },
  pokerRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  pokerBtn: {
    flex: 1,
  },
});
