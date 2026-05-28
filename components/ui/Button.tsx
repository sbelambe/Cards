import React, { useCallback } from 'react';
import { Text, StyleSheet, Pressable, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { colors, gradients, radius, fontSize, spacing } from '@/constants/theme';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  isLoading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
}

const GRADIENTS: Record<ButtonVariant, [string, string]> = {
  primary: ['#D4AA52', '#9A7028'],
  secondary: ['#0F2018', '#0A1710'],
  ghost: ['transparent', 'transparent'],
  danger: ['#C04040', '#8A2A2A'],
};

export default function Button({
  label,
  onPress,
  variant = 'primary',
  isLoading = false,
  disabled = false,
  style,
  textStyle,
  fullWidth = false,
}: ButtonProps) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
    scale.value = withSpring(0.96, { damping: 10 }, () => {
      scale.value = withSpring(1, { damping: 10 });
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  }, [onPress]);

  const isTransparent = variant === 'ghost';

  return (
    <Animated.View style={[animStyle, fullWidth && styles.fullWidth, style]}>
      <Pressable
        onPress={disabled || isLoading ? undefined : handlePress}
        style={[styles.pressable, fullWidth && styles.fullWidth]}
      >
        <LinearGradient
          colors={disabled ? ['#0F2018', '#0A1710'] : GRADIENTS[variant]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.gradient,
            variant === 'ghost' && styles.ghostBorder,
            fullWidth && styles.fullWidth,
          ]}
        >
          {isLoading ? (
            <ActivityIndicator color={variant === 'primary' ? '#000' : colors.text} size="small" />
          ) : (
            <Text
              style={[
                styles.label,
                variant === 'primary' && styles.labelPrimary,
                variant === 'ghost' && styles.labelGhost,
                disabled && styles.labelDisabled,
                textStyle,
              ]}
            >
              {label}
            </Text>
          )}
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fullWidth: {
    width: '100%',
  },
  pressable: {},
  gradient: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  ghostBorder: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.text,
    letterSpacing: 0.5,
  },
  labelPrimary: {
    color: '#0A0F0D',
    fontWeight: '700',
  },
  labelGhost: {
    color: colors.textMuted,
  },
  labelDisabled: {
    color: colors.textMuted,
  },
});
