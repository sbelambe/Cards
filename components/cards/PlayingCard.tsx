import React, { useCallback } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { Card, Suit } from '@/types/game';
import { colors, cardDimensions, radius, shadows } from '@/constants/theme';
import { SUIT_SYMBOLS, SUIT_COLORS } from '@/constants/cards';

interface PlayingCardProps {
  card?: Card;
  isFaceDown?: boolean;
  isSelected?: boolean;
  isRaised?: boolean;
  size?: 'small' | 'medium' | 'large';
  onPress?: () => void;
  onDoublePress?: () => void;
  style?: object;
  disabled?: boolean;
}

const CARD_SIZES = {
  small: { width: 50, height: 72 },
  medium: { width: cardDimensions.width, height: cardDimensions.height },
  large: { width: cardDimensions.widthLarge, height: cardDimensions.heightLarge },
};

function CardBackPattern() {
  return (
    <View style={styles.cardBackPattern}>
      {/* Diamond grid pattern */}
      {Array.from({ length: 5 }).map((_, row) =>
        Array.from({ length: 4 }).map((_, col) => (
          <View
            key={`${row}-${col}`}
            style={[
              styles.patternDiamond,
              { top: row * 18 + 5, left: col * 16 + 5 },
            ]}
          />
        ))
      )}
      {/* Center crest */}
      <View style={styles.patternCrest}>
        <Text style={styles.patternCrestText}>♠</Text>
      </View>
    </View>
  );
}

export default function PlayingCard({
  card,
  isFaceDown = false,
  isSelected = false,
  isRaised = false,
  size = 'medium',
  onPress,
  onDoublePress,
  style,
  disabled = false,
}: PlayingCardProps) {
  const rotation = useSharedValue(isFaceDown ? 180 : 0);
  const translateY = useSharedValue(isRaised ? -20 : 0);
  const scale = useSharedValue(1);

  const dimensions = CARD_SIZES[size];
  const suitColor = card ? SUIT_COLORS[card.suit] : colors.text;
  const symbol = card ? SUIT_SYMBOLS[card.suit] : '';

  const frontAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { rotateY: `${interpolate(rotation.value, [0, 180], [0, 180])}deg` },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
    backfaceVisibility: 'hidden',
  }));

  const backAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { rotateY: `${interpolate(rotation.value, [0, 180], [180, 360])}deg` },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
    backfaceVisibility: 'hidden',
    position: 'absolute',
    top: 0,
    left: 0,
  }));

  const handlePress = useCallback(() => {
    if (disabled) return;
    scale.value = withTiming(0.95, { duration: 80 }, () => {
      scale.value = withSpring(1, { damping: 10 });
    });
    onPress?.();
  }, [disabled, onPress]);

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      style={[{ width: dimensions.width, height: dimensions.height }, style]}
    >
      {/* Card Front */}
      <Animated.View
        style={[
          styles.card,
          dimensions,
          styles.cardFront,
          isSelected && styles.cardSelected,
          frontAnimStyle,
        ]}
      >
        {card && (
          <>
            <View style={styles.cornerTop}>
              <Text style={[styles.rank, { color: suitColor }]}>{card.rank}</Text>
              <Text style={[styles.suitSmall, { color: suitColor }]}>{symbol}</Text>
            </View>
            <Text style={[styles.suitCenter, { color: suitColor }]}>{symbol}</Text>
            <View style={styles.cornerBottom}>
              <Text style={[styles.rank, { color: suitColor, transform: [{ rotate: '180deg' }] }]}>
                {card.rank}
              </Text>
              <Text style={[styles.suitSmall, { color: suitColor, transform: [{ rotate: '180deg' }] }]}>
                {symbol}
              </Text>
            </View>
          </>
        )}
      </Animated.View>

      {/* Card Back */}
      <Animated.View style={[styles.card, dimensions, styles.cardBack, backAnimStyle]}>
        <CardBackPattern />
        <View style={styles.cardBackBorder} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.md,
    ...shadows.card,
  },
  cardFront: {
    backgroundColor: colors.card,
    padding: 5,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardBack: {
    backgroundColor: colors.cardBack,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(200,162,74,0.12)',
  },
  cardSelected: {
    borderWidth: 2,
    borderColor: colors.accent,
  },
  cornerTop: {
    position: 'absolute',
    top: 5,
    left: 6,
    alignItems: 'center',
  },
  cornerBottom: {
    position: 'absolute',
    bottom: 5,
    right: 6,
    alignItems: 'center',
  },
  rank: {
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 15,
  },
  suitSmall: {
    fontSize: 10,
    lineHeight: 12,
  },
  suitCenter: {
    fontSize: 28,
  },
  cardBackPattern: {
    position: 'absolute',
    inset: 0,
    overflow: 'hidden',
  },
  patternDiamond: {
    position: 'absolute',
    width: 6,
    height: 6,
    backgroundColor: colors.accentDim,
    opacity: 0.35,
    transform: [{ rotate: '45deg' }],
  },
  patternCrest: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  patternCrestText: {
    fontSize: 22,
    color: colors.accent,
    opacity: 0.35,
  },
  cardBackBorder: {
    position: 'absolute',
    inset: 5,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: radius.sm,
    opacity: 0.3,
  },
});
