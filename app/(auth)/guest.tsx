import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { signInAsGuest } from '@/lib/firebase/auth';
import { usePlayerStore } from '@/store/playerStore';
import Button from '@/components/ui/Button';
import { colors, gradients, spacing, fontSize, radius, shadows } from '@/constants/theme';
import { strings } from '@/constants/strings';

export default function GuestScreen() {
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const playerStore = usePlayerStore();

  const handleContinue = useCallback(async () => {
    const trimmed = name.trim();
    if (!trimmed || trimmed.length < 2) {
      setError('Please enter a name with at least 2 characters.');
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const user = await signInAsGuest(trimmed);
      playerStore.setPlayer(user.uid, trimmed, playerStore.avatarColor, true);
      router.replace('/(lobby)');
    } catch (err) {
      setError('Failed to sign in. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [name]);

  return (
    <LinearGradient colors={gradients.background} style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.inner}
      >
        <View style={styles.logoArea}>
          <Text style={styles.appName}>{strings.app.name}</Text>
          <Text style={styles.tagline}>{strings.app.tagline}</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.formLabel}>{strings.auth.enterName}</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={strings.auth.namePlaceholder}
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            maxLength={20}
            returnKeyType="done"
            onSubmitEditing={handleContinue}
            autoFocus
          />
          {!!error && <Text style={styles.error}>{error}</Text>}
          <Button
            label={isLoading ? '' : strings.auth.continueButton}
            onPress={handleContinue}
            isLoading={isLoading}
            disabled={!name.trim()}
            fullWidth
          />
        </View>

        <View style={styles.cardSuit}>
          <Text style={styles.suitSymbol}>♠</Text>
          <Text style={styles.suitSymbol}>♥</Text>
          <Text style={styles.suitSymbol}>♦</Text>
          <Text style={styles.suitSymbol}>♣</Text>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inner: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.xxl,
  },
  logoArea: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  appName: {
    color: colors.accent,
    fontSize: fontSize.display,
    fontWeight: '800',
    letterSpacing: -1,
  },
  tagline: {
    color: colors.textMuted,
    fontSize: fontSize.md,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  form: {
    gap: spacing.md,
  },
  formLabel: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '600',
    ...shadows.card,
  },
  error: {
    color: colors.danger,
    fontSize: fontSize.sm,
  },
  cardSuit: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.lg,
  },
  suitSymbol: {
    fontSize: 28,
    opacity: 0.2,
    color: colors.accent,
  },
});
