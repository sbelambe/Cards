import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colors, radius, shadows, fontSize } from '@/constants/theme';

interface CardDeckProps {
  cardCount: number;
  onDraw?: () => void;
  disabled?: boolean;
  label?: string;
}

export default function CardDeck({ cardCount, onDraw, disabled = false, label }: CardDeckProps) {
  const stackCount = Math.min(cardCount > 0 ? 3 : 0, 3);

  return (
    <Pressable
      onPress={disabled ? undefined : onDraw}
      style={styles.container}
      disabled={disabled}
    >
      {Array.from({ length: stackCount }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.stackCard,
            {
              top: -i * 2,
              left: i * 2,
              zIndex: i,
            },
          ]}
        />
      ))}
      <View style={[styles.topCard, { zIndex: stackCount }]}>
        <View style={styles.patternBorder} />
        <Text style={styles.countText}>{cardCount}</Text>
      </View>
      {label && <Text style={styles.label}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 70,
    height: 100,
    position: 'relative',
    alignItems: 'center',
  },
  stackCard: {
    position: 'absolute',
    width: 70,
    height: 100,
    backgroundColor: colors.cardBack,
    borderRadius: radius.md,
    ...shadows.card,
  },
  topCard: {
    position: 'absolute',
    width: 70,
    height: 100,
    backgroundColor: colors.cardBack,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.card,
  },
  patternBorder: {
    position: 'absolute',
    inset: 6,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: radius.sm,
    opacity: 0.5,
  },
  countText: {
    color: colors.accent,
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  label: {
    marginTop: 108,
    color: colors.textMuted,
    fontSize: fontSize.xs,
    textAlign: 'center',
  },
});
