import React, { useEffect } from 'react';
import { Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  runOnJS,
} from 'react-native-reanimated';
import { colors, radius, spacing, fontSize, shadows } from '@/constants/theme';

type ToastType = 'success' | 'error' | 'info';

interface ToastProps {
  message: string;
  type?: ToastType;
  duration?: number;
  onDismiss: () => void;
}

const TOAST_COLORS: Record<ToastType, string> = {
  success: colors.success,
  error: colors.danger,
  info: colors.accent,
};

export default function Toast({ message, type = 'info', duration = 2500, onDismiss }: ToastProps) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(-20);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 200 });
    translateY.value = withTiming(0, { duration: 200 });

    opacity.value = withDelay(duration, withTiming(0, { duration: 300 }, (done) => {
      if (done) runOnJS(onDismiss)();
    }));
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.container, { borderLeftColor: TOAST_COLORS[type] }, style]}>
      <Text style={styles.text}>{message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: spacing.xl,
    right: spacing.xl,
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 3,
    ...shadows.card,
    zIndex: 1000,
  },
  text: {
    color: colors.text,
    fontSize: fontSize.sm,
    fontWeight: '500',
  },
});
