import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '@/components/ui/Button';
import Toast from '@/components/ui/Toast';
import { useLobby } from '@/lib/hooks/useLobby';
import { usePlayerStore } from '@/store/playerStore';
import { colors, spacing, fontSize, radius } from '@/constants/theme';
import { strings } from '@/constants/strings';

export default function CreateScreen() {
  const { selectedGame, createGame } = useLobby();
  const playerStore = usePlayerStore();
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const handleCreate = useCallback(async () => {
    if (!selectedGame) return;
    setIsLoading(true);
    try {
      const roomId = await createGame(selectedGame);
      if (roomId) {
        router.replace('/(lobby)/waiting');
      } else {
        setToast(strings.errors.failedToCreate);
      }
    } catch {
      setToast(strings.errors.failedToCreate);
    } finally {
      setIsLoading(false);
    }
  }, [selectedGame, createGame]);

  const gameInfo = selectedGame ? strings.games[selectedGame] : null;

  return (
    <LinearGradient colors={[colors.background, colors.surface]} style={styles.bg}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>{strings.lobby.createGame}</Text>
            {gameInfo && (
              <View style={styles.gamePill}>
                <Text style={styles.gamePillText}>{gameInfo.name}</Text>
              </View>
            )}
          </View>

          <View style={styles.playerInfo}>
            <Text style={styles.playerLabel}>Playing as</Text>
            <Text style={styles.playerName}>{playerStore.displayName}</Text>
          </View>

          <View style={styles.gameDetails}>
            {gameInfo && (
              <>
                <Text style={styles.detail}>{gameInfo.description}</Text>
                <Text style={styles.detail}>{gameInfo.players} players</Text>
              </>
            )}
          </View>

          <View style={styles.actions}>
            <Button
              label={isLoading ? '' : strings.lobby.createRoom}
              onPress={handleCreate}
              isLoading={isLoading}
              disabled={!selectedGame}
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
          <Toast
            message={toast}
            type="error"
            onDismiss={() => setToast(null)}
          />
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
    gap: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: fontSize.xxl,
    fontWeight: '800',
  },
  gamePill: {
    backgroundColor: colors.felt,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: colors.success,
  },
  gamePillText: {
    color: colors.success,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  playerInfo: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  playerLabel: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  playerName: {
    color: colors.accent,
    fontSize: fontSize.xl,
    fontWeight: '700',
  },
  gameDetails: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  detail: {
    color: colors.textMuted,
    fontSize: fontSize.md,
  },
  actions: {
    gap: spacing.md,
  },
});
