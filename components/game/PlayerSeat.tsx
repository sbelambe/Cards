import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Avatar from '@/components/ui/Avatar';
import CardHand from '@/components/cards/CardHand';
import { Player } from '@/types/game';
import { colors, spacing, fontSize, radius } from '@/constants/theme';

interface PlayerSeatProps {
  player: Player;
  isCurrentTurn: boolean;
  isMe?: boolean;
  cardCount?: number;
  showCards?: boolean;
}

export default function PlayerSeat({ player, isCurrentTurn, isMe = false, cardCount, showCards = false }: PlayerSeatProps) {
  const glowOpacity = useSharedValue(isCurrentTurn ? 0.6 : 0);

  React.useEffect(() => {
    if (isCurrentTurn) {
      glowOpacity.value = withRepeat(
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      );
    } else {
      glowOpacity.value = withTiming(0, { duration: 300 });
    }
  }, [isCurrentTurn]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  return (
    <View style={[styles.container, isMe && styles.containerMe]}>
      {isCurrentTurn && (
        <Animated.View style={[styles.glow, glowStyle]} />
      )}
      <Avatar
        name={player.name}
        color={player.avatarColor}
        size={isMe ? 'medium' : 'small'}
        showName
        isConnected={player.isConnected}
      />
      <View style={styles.info}>
        {cardCount !== undefined && (
          <Text style={styles.cardCount}>{cardCount} cards</Text>
        )}
        {player.score > 0 && (
          <Text style={styles.score}>Score: {player.score}</Text>
        )}
        {isCurrentTurn && (
          <View style={styles.turnBadge}>
            <Text style={styles.turnText}>Your Turn</Text>
          </View>
        )}
      </View>
      {showCards && player.hand.length > 0 && (
        <CardHand cards={player.hand} isFaceDown={!isMe} isMyHand={false} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: spacing.sm,
    borderRadius: radius.lg,
    gap: spacing.xs,
    position: 'relative',
    minWidth: 70,
  },
  containerMe: {
    backgroundColor: 'rgba(28, 74, 48, 0.3)',
    borderWidth: 1,
    borderColor: colors.border,
    minWidth: 90,
  },
  glow: {
    position: 'absolute',
    inset: -2,
    borderRadius: radius.lg + 2,
    borderWidth: 2,
    borderColor: colors.accent,
  },
  info: {
    alignItems: 'center',
    gap: 2,
  },
  cardCount: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
  },
  score: {
    color: colors.accentSoft,
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  turnBadge: {
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  turnText: {
    color: '#000',
    fontSize: 10,
    fontWeight: '700',
  },
});
