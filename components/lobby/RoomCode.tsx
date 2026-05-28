import React, { useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { colors, spacing, fontSize, radius } from '@/constants/theme';
import { strings } from '@/constants/strings';

interface RoomCodeProps {
  code: string;
  onCopied?: () => void;
}

export default function RoomCode({ code, onCopied }: RoomCodeProps) {
  const chars = code.split('');

  const handleCopy = useCallback(async () => {
    await Clipboard.setStringAsync(code);
    onCopied?.();
  }, [code, onCopied]);

  const handleShare = useCallback(async () => {
    await Share.share({
      message: `Join my Deck'd game! Room code: ${code}`,
    });
  }, [code]);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{strings.lobby.roomCodeLabel}</Text>
      <View style={styles.codeRow}>
        {chars.map((char, i) => (
          <View key={i} style={styles.charBox}>
            <Text style={styles.charText}>{char}</Text>
          </View>
        ))}
      </View>
      <View style={styles.actions}>
        <Pressable onPress={handleCopy} style={styles.actionBtn}>
          <Text style={styles.actionText}>Copy</Text>
        </Pressable>
        <Pressable onPress={handleShare} style={styles.actionBtn}>
          <Text style={styles.actionText}>Share</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.md,
  },
  label: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  codeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  charBox: {
    width: 48,
    height: 64,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  charText: {
    color: colors.accent,
    fontSize: fontSize.xxl,
    fontWeight: '700',
    letterSpacing: 0,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionBtn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionText: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
});
