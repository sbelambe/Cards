import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown, useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useGameStore } from '@/store/gameStore';
import { useLobbyStore } from '@/store/lobbyStore';
import { usePlayerStore } from '@/store/playerStore';
import { MOCK_PLAYER_ID, getMockWarState, getMockGoFishState, getMockSpoonsState, getMockPokerState } from '@/lib/mock/mockStates';
import { GameType } from '@/types/game';
import { colors, gradients, spacing, fontSize, radius, shadows } from '@/constants/theme';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';

const GAMES: { type: GameType; label: string; icon: string; desc: string; players: string }[] = [
  { type: 'war',    label: 'War',     icon: '⚔️',  desc: 'Flip & conquer',         players: '2 players' },
  { type: 'gofish', label: 'Go Fish', icon: '🐟',  desc: 'Classic collecting',      players: '2–4 players' },
  { type: 'spoons', label: 'Spoons',  icon: '🥄',  desc: 'Fast & chaotic',          players: '4 players' },
  { type: 'poker',  label: 'Poker',   icon: '♠️',  desc: "Texas Hold'em",           players: '2 players' },
];

function GameTile({ game, index }: { game: typeof GAMES[0]; index: number }) {
  const router = useRouter();
  const gameStore = useGameStore();
  const lobbyStore = useLobbyStore();
  const playerStore = usePlayerStore();
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePress = useCallback(() => {
    scale.value = withSpring(0.94, { damping: 10 }, () => {
      scale.value = withSpring(1, { damping: 10 });
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Seed stores with mock data so game screens render immediately
    playerStore.setPlayer(MOCK_PLAYER_ID, 'You', '#C8A24A', true);
    lobbyStore.setRoomId('DEMO01');
    lobbyStore.setIsHost(true);

    let state: ReturnType<typeof getMockWarState> | ReturnType<typeof getMockGoFishState> | ReturnType<typeof getMockSpoonsState> | ReturnType<typeof getMockPokerState>;
    switch (game.type) {
      case 'war':    state = getMockWarState(); break;
      case 'gofish': state = getMockGoFishState(); break;
      case 'spoons': state = getMockSpoonsState(); break;
      case 'poker':  state = getMockPokerState(); break;
    }

    gameStore.setGameState(state as never, game.type);
    gameStore.setIsMyTurn(state.currentTurn === MOCK_PLAYER_ID);

    router.push(`/(game)/${game.type}` as never);
  }, [game.type]);

  return (
    <Animated.View entering={FadeInDown.delay(index * 80).duration(400)} style={[animStyle, styles.tileWrapper]}>
      <Pressable onPress={handlePress} style={styles.tilePressable}>
        <LinearGradient
          colors={['#0F2018', '#0A1710']}
          style={styles.tile}
        >
          <View style={styles.tileAccentBar} />
          <Text style={styles.tileIcon}>{game.icon}</Text>
          <Text style={styles.tileName}>{game.label}</Text>
          <Text style={styles.tileDesc}>{game.desc}</Text>
          <View style={styles.tileFooter}>
            <Text style={styles.tilePlayers}>{game.players}</Text>
            <Text style={styles.tilePlay}>Play →</Text>
          </View>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

export default function PreviewScreen() {
  return (
    <LinearGradient colors={gradients.background} style={styles.bg}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Animated.View entering={FadeInDown.duration(500)} style={styles.header}>
            <Text style={styles.logo}>Deck'd</Text>
            <View style={styles.previewBadge}>
              <Text style={styles.previewBadgeText}>PREVIEW MODE</Text>
            </View>
            <Text style={styles.subtitle}>Tap any game to jump straight in</Text>
          </Animated.View>

          <View style={styles.grid}>
            {GAMES.map((g, i) => (
              <GameTile key={g.type} game={g} index={i} />
            ))}
          </View>

          <Animated.Text entering={FadeInDown.delay(400).duration(400)} style={styles.note}>
            No Firebase needed — all game state is local mock data.{'\n'}
            Set up your Firebase config to play for real.
          </Animated.Text>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  safe: { flex: 1 },
  scroll: {
    padding: spacing.xl,
    gap: spacing.xl,
    flexGrow: 1,
  },
  header: {
    alignItems: 'center',
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  logo: {
    color: colors.accent,
    fontSize: fontSize.display,
    fontWeight: '900',
    letterSpacing: -2,
  },
  previewBadge: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.accentDim,
    paddingHorizontal: spacing.md,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  previewBadgeText: {
    color: colors.accentDim,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    marginTop: spacing.xs,
  },
  grid: {
    gap: spacing.md,
  },
  tileWrapper: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  tilePressable: { flex: 1 },
  tile: {
    padding: spacing.lg,
    gap: spacing.xs,
    position: 'relative',
    overflow: 'hidden',
  },
  tileAccentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: colors.accent,
    opacity: 0.6,
  },
  tileIcon: {
    fontSize: 36,
    marginBottom: spacing.xs,
  },
  tileName: {
    color: colors.text,
    fontSize: fontSize.xl,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  tileDesc: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
  },
  tileFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  tilePlayers: {
    color: colors.textSubtle,
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  tilePlay: {
    color: colors.accent,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  note: {
    color: colors.textSubtle,
    fontSize: fontSize.xs,
    textAlign: 'center',
    lineHeight: 18,
    paddingBottom: spacing.xl,
  },
});
