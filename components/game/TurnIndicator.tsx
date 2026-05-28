import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';
import { colors, fontSize, spacing, radius } from '@/constants/theme';

interface TurnIndicatorProps {
  isMyTurn: boolean;
  currentPlayerName: string;
}

export default function TurnIndicator({ isMyTurn, currentPlayerName }: TurnIndicatorProps) {
  return (
    <Animated.View
      entering={FadeInDown.duration(300)}
      exiting={FadeOutUp.duration(200)}
      style={[styles.container, isMyTurn && styles.myTurn]}
    >
      <Text style={[styles.text, isMyTurn && styles.myTurnText]}>
        {isMyTurn ? "Your Turn!" : `${currentPlayerName}'s turn`}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  myTurn: {
    backgroundColor: colors.accent,
    borderColor: colors.accentSoft,
  },
  text: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  myTurnText: {
    color: '#000',
    fontSize: fontSize.md,
  },
});
