import React, { useCallback, useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import RoomCode from '@/components/lobby/RoomCode';
import PlayerList from '@/components/lobby/PlayerList';
import Button from '@/components/ui/Button';
import Toast from '@/components/ui/Toast';
import { useLobby } from '@/lib/hooks/useLobby';
import { colors, spacing, fontSize } from '@/constants/theme';
import { strings } from '@/constants/strings';

const MIN_PLAYERS: Record<string, number> = {
  poker: 2, gofish: 2, spoons: 3, war: 2,
};

export default function WaitingScreen() {
  const { roomId, room, players, isHost, startGame } = useLobby();
  const [toast, setToast] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  const gameType = room?.gameType ?? 'war';
  const minPlayers = MIN_PLAYERS[gameType] ?? 2;
  const canStart = isHost && players.length >= minPlayers;

  // Navigate to game when room status changes to 'playing'
  useEffect(() => {
    if (room?.status === 'playing') {
      router.replace(`/(game)/${gameType}`);
    }
  }, [room?.status, gameType]);

  const handleStart = useCallback(async () => {
    setIsStarting(true);
    try {
      await startGame();
    } catch {
      setToast('Failed to start game.');
    } finally {
      setIsStarting(false);
    }
  }, [startGame]);

  const handleCopied = useCallback(() => {
    setToast(strings.lobby.codeCopied);
  }, []);

  if (!roomId) {
    return (
      <LinearGradient colors={[colors.background, colors.surface]} style={styles.bg}>
        <SafeAreaView style={styles.safe}>
          <View style={styles.center}>
            <Text style={styles.errorText}>No room found.</Text>
            <Button label="Back to Home" onPress={() => router.replace('/(lobby)')} />
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={[colors.background, colors.surface]} style={styles.bg}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.header}>
            <Text style={styles.title}>{strings.lobby.waitingForPlayers}</Text>
            {room?.gameType && (
              <Text style={styles.gameType}>{strings.games[room.gameType].name}</Text>
            )}
          </View>

          <RoomCode code={roomId} onCopied={handleCopied} />

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Players ({players.length}/{room?.maxPlayers ?? '?'})
            </Text>
            <PlayerList players={players} />
          </View>

          {isHost && (
            <View style={styles.actions}>
              {!canStart && (
                <Text style={styles.hint}>
                  {strings.lobby.minimumPlayersNeeded(minPlayers)}
                </Text>
              )}
              <Button
                label={isStarting ? '' : strings.lobby.startGame}
                onPress={handleStart}
                isLoading={isStarting}
                disabled={!canStart}
                fullWidth
              />
            </View>
          )}

          {!isHost && (
            <Text style={styles.waitingText}>Waiting for the host to start the game...</Text>
          )}
        </ScrollView>

        {toast && (
          <Toast message={toast} type="success" onDismiss={() => setToast(null)} />
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  safe: { flex: 1 },
  scroll: {
    padding: spacing.xl,
    gap: spacing.xl,
  },
  header: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingTop: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: fontSize.xl,
    fontWeight: '700',
  },
  gameType: {
    color: colors.accent,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  section: {
    gap: spacing.md,
  },
  sectionTitle: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  actions: {
    gap: spacing.sm,
  },
  hint: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    textAlign: 'center',
  },
  waitingText: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.lg,
  },
  errorText: {
    color: colors.danger,
    fontSize: fontSize.md,
  },
});
