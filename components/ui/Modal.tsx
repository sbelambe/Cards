import React from 'react';
import { View, Text, StyleSheet, Modal as RNModal, Pressable } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, FadeIn, FadeOut } from 'react-native-reanimated';
import { colors, radius, spacing, fontSize, shadows } from '@/constants/theme';
import Button from './Button';

interface ModalProps {
  visible: boolean;
  title: string;
  message?: string;
  onClose?: () => void;
  primaryAction?: { label: string; onPress: () => void };
  secondaryAction?: { label: string; onPress: () => void };
  children?: React.ReactNode;
}

export default function Modal({
  visible,
  title,
  message,
  onClose,
  primaryAction,
  secondaryAction,
  children,
}: ModalProps) {
  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <Text style={styles.title}>{title}</Text>
          {message && <Text style={styles.message}>{message}</Text>}
          {children}
          <View style={styles.actions}>
            {secondaryAction && (
              <Button
                label={secondaryAction.label}
                onPress={secondaryAction.onPress}
                variant="ghost"
                style={styles.actionBtn}
              />
            )}
            {primaryAction && (
              <Button
                label={primaryAction.label}
                onPress={primaryAction.onPress}
                variant="primary"
                style={styles.actionBtn}
              />
            )}
          </View>
        </Pressable>
      </Pressable>
    </RNModal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    width: '100%',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.modal,
  },
  title: {
    color: colors.text,
    fontSize: fontSize.xl,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  message: {
    color: colors.textMuted,
    fontSize: fontSize.md,
    textAlign: 'center',
    marginBottom: spacing.lg,
    lineHeight: 22,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
    justifyContent: 'center',
  },
  actionBtn: {
    flex: 1,
  },
});
