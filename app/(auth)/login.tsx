import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import Button from '@/components/ui/Button';
import { colors, spacing, fontSize } from '@/constants/theme';
import { strings } from '@/constants/strings';

export default function LoginScreen() {
  return (
    <LinearGradient colors={[colors.background, '#0D1A10']} style={styles.container}>
      <View style={styles.inner}>
        <Text style={styles.appName}>{strings.app.name}</Text>
        <Text style={styles.tagline}>{strings.app.tagline}</Text>

        <View style={styles.actions}>
          <Button
            label={strings.auth.playAsGuest}
            onPress={() => router.push('/(auth)/guest')}
            fullWidth
          />
          <Button
            label={strings.auth.orSignIn}
            onPress={() => router.push('/(auth)/guest')}
            variant="ghost"
            fullWidth
          />
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.xxl,
  },
  appName: {
    color: colors.accent,
    fontSize: 72,
    fontWeight: '800',
    letterSpacing: -2,
  },
  tagline: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  actions: {
    width: '100%',
    gap: spacing.md,
  },
});
