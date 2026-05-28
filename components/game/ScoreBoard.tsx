import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Avatar from '@/components/ui/Avatar';
import { Player } from '@/types/game';
import { colors, spacing, fontSize, radius } from '@/constants/theme';

interface ScoreBoardProps {
  players: Player[];
  showChips?: boolean;
}

export default function ScoreBoard({ players, showChips = false }: ScoreBoardProps) {
  const sorted = [...players].sort((a, b) => b.score - a.score);

  return (
    <View style={styles.container}>
      {sorted.map((player, i) => (
        <View key={player.id} style={styles.row}>
          <Text style={styles.rank}>#{i + 1}</Text>
          <Avatar name={player.name} color={player.avatarColor} size="small" />
          <Text style={styles.name} numberOfLines={1}>{player.name}</Text>
          <Text style={styles.score}>
            {showChips ? `${(player as Player & { chips?: number }).chips ?? 0} chips` : `${player.score} pts`}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rank: {
    color: colors.accent,
    fontSize: fontSize.sm,
    fontWeight: '700',
    width: 24,
  },
  name: {
    color: colors.text,
    fontSize: fontSize.sm,
    flex: 1,
  },
  score: {
    color: colors.accentSoft,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
});
