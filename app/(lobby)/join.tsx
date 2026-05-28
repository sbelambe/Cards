import React, { useState, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '@/components/ui/Button';
import Toast from '@/components/ui/Toast';
import { useLobby } from '@/lib/hooks/useLobby';
import { colors, spacing, fontSize, radius, shadows } from '@/constants/theme';
import { strings } from '@/constants/strings';

const CODE_LENGTH = 6;

export default function JoinScreen() {
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const inputRef = useRef<TextInput>(null);
  const { joinGame } = useLobby();

  const handleChange = useCallback((text: string) => {
    const cleaned = text.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, CODE_LENGTH);
    setCode(cleaned);
  }, []);

  const handleJoin = useCallback(async () => {
    if (code.length !== CODE_LENGTH) return;
    setIsLoading(true);
    try {
      const success = await joinGame(code);
      if (success) {
        router.replace('/(lobby)/waiting');
      } else {
        setToast(strings.errors.roomNotFound);
      }
    } catch {
      setToast(strings.errors.failedToJoin);
    } finally {
      setIsLoading(false);
    }
  }, [code, joinGame]);

  const chars = code.split('').concat(Array(CODE_LENGTH - code.length).fill(''));

  return (
    <LinearGradient colors={[colors.background, colors.surface]} style={styles.bg}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>{strings.lobby.joinGame}</Text>
            <Text style={styles.subtitle}>Enter the 6-character room code</Text>
          </View>

          <Pressable onPress={() => inputRef.current?.focus()} style={styles.codeArea}>
            <View style={styles.codeRow}>
              {chars.map((char, i) => (
                <View
                  key={i}
                  style={[
                    styles.charBox,
                    char ? styles.charBoxFilled : styles.charBoxEmpty,
                    i === code.length && styles.charBoxActive,
                  ]}
                >
                  <Text style={styles.charText}>{char}</Text>
                </View>
              ))}
            </View>
            <TextInput
              ref={inputRef}
              value={code}
              onChangeText={handleChange}
              style={styles.hiddenInput}
              maxLength={CODE_LENGTH}
              autoCapitalize="characters"
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleJoin}
            />
          </Pressable>

          <View style={styles.actions}>
            <Button
              label={isLoading ? '' : strings.lobby.joinRoom}
              onPress={handleJoin}
              isLoading={isLoading}
              disabled={code.length !== CODE_LENGTH}
              fullWidth
            />
            <Button
              label="Back"
              onPress={() => router.back()}
              variant="ghost"
              fullWidth
            />
          </View>
        </View>

        {toast && (
          <Toast message={toast} type="error" onDismiss={() => setToast(null)} />
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  safe: { flex: 1 },
  container: {
    flex: 1,
    padding: spacing.xl,
    gap: spacing.xxl,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: fontSize.xxl,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
  },
  codeArea: {
    alignItems: 'center',
    position: 'relative',
  },
  codeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  charBox: {
    width: 48,
    height: 64,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    ...shadows.card,
  },
  charBoxEmpty: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  charBoxFilled: {
    backgroundColor: colors.felt,
    borderColor: colors.accent,
  },
  charBoxActive: {
    borderColor: colors.accentSoft,
    borderWidth: 2,
  },
  charText: {
    color: colors.accent,
    fontSize: fontSize.xxl,
    fontWeight: '700',
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
  },
  actions: {
    gap: spacing.md,
  },
});
