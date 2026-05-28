import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import Animated, { FadeInLeft } from 'react-native-reanimated';
import Avatar from '@/components/ui/Avatar';
import { LobbyPlayer } from '@/types/game';
import { colors, spacing, fontSize, radius } from '@/constants/theme';

interface PlayerListProps {
  players: LobbyPlayer[];
  hostId?: string;
}

function PlayerRow({ player, index }: { player: LobbyPlayer; index: number }) {
  return (
    <Animated.View entering={FadeInLeft.delay(index * 80).duration(300)} style={styles.row}>
      <Avatar
        name={player.name}
        color={player.avatarColor}
        size="medium"
        isHost={player.isHost}
        isConnected={player.isConnected}
      />
      <View style={styles.info}>
        <Text style={styles.name}>{player.name}</Text>
        <Text style={styles.role}>
          {player.isHost ? '★ Host' : player.isReady ? 'Ready' : 'Waiting...'}
        </Text>
      </View>
      <View style={[styles.statusDot, { backgroundColor: player.isConnected ? colors.success : colors.danger }]} />
    </Animated.View>
  );
}

export default function PlayerList({ players }: PlayerListProps) {
  return (
    <View style={styles.container}>
      {players.map((player, index) => (
        <PlayerRow key={player.id} player={player} index={index} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },
  info: {
    flex: 1,
  },
  name: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  role: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
