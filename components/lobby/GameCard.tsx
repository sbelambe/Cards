import React, { useCallback } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeInDown,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { colors, spacing, fontSize, radius, shadows } from '@/constants/theme';
import { GameType } from '@/types/game';
import { strings } from '@/constants/strings';

interface GameCardProps {
  gameType: GameType;
  isSelected?: boolean;
  onSelect: (game: GameType) => void;
  index: number;
}

const GAME_GRADIENTS: Record<GameType, [string, string]> = {
  poker: ['#0E2018', '#071510'],
  gofish: ['#0A1C18', '#060F0D'],
  spoons: ['#121E0C', '#090F07'],
  war: ['#1C120C', '#0F0806'],
};

const GAME_ICONS: Record<GameType, string> = {
  poker: '♠️',
  gofish: '🐟',
  spoons: '🥄',
  war: '⚔️',
};

const GAME_ACCENT: Record<GameType, string> = {
  poker: '#C8A24A',   // gold — classic poker
  gofish: '#4A9BC8',  // cool blue
  spoons: '#4AC87A',  // forest green
  war: '#C85A4A',     // deep red
};

export default function GameCard({ gameType, isSelected, onSelect, index }: GameCardProps) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
    scale.value = withSpring(0.95, { damping: 8 }, () => {
      scale.value = withSpring(1, { damping: 8 });
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSelect(gameType);
  }, [gameType, onSelect]);

  const gameInfo = strings.games[gameType];
  const accent = GAME_ACCENT[gameType];

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 100).duration(400)}
      style={[animStyle, styles.wrapper, isSelected && { borderColor: accent, borderWidth: 2 }]}
    >
      <Pressable onPress={handlePress} style={styles.pressable}>
        <LinearGradient
          colors={GAME_GRADIENTS[gameType]}
          style={styles.card}
        >
          {isSelected && <View style={[styles.selectedGlow, { backgroundColor: accent }]} />}
          <Text style={styles.icon}>{GAME_ICONS[gameType]}</Text>
          <Text style={styles.gameName}>{gameInfo.name}</Text>
          <Text style={styles.description}>{gameInfo.description}</Text>
          <View style={[styles.playerBadge, { backgroundColor: accent + '33' }]}>
            <Text style={[styles.playerCount, { color: accent }]}>
              {strings.lobby.playerCount(
                parseInt(gameInfo.players.split('–')[0]),
                parseInt(gameInfo.players.split('–')[1] ?? gameInfo.players)
              )}
            </Text>
          </View>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    borderRadius: radius.xl,
    overflow: 'hidden',
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressable: {
    flex: 1,
  },
  card: {
    padding: spacing.lg,
    gap: spacing.xs,
    minHeight: 150,
    position: 'relative',
    overflow: 'hidden',
  },
  selectedGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    opacity: 0.8,
  },
  icon: {
    fontSize: 32,
    marginBottom: spacing.xs,
  },
  gameName: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  description: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    flex: 1,
  },
  playerBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
    marginTop: spacing.sm,
  },
  playerCount: {
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
});
