import React, { useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import GameCard from '@/components/lobby/GameCard';
import Button from '@/components/ui/Button';
import { useLobby } from '@/lib/hooks/useLobby';
import { colors, gradients, spacing, fontSize } from '@/constants/theme';
import { strings } from '@/constants/strings';
import { GameType } from '@/types/game';

const GAMES: GameType[] = ['poker', 'gofish', 'spoons', 'war'];

export default function HomeScreen() {
  const { selectedGame, setSelectedGame } = useLobby();

  const handleCreate = useCallback(() => {
    if (!selectedGame) return;
    router.push('/(lobby)/create');
  }, [selectedGame]);

  const handleJoin = useCallback(() => {
    router.push('/(lobby)/join');
  }, []);

  return (
    <LinearGradient colors={gradients.background} style={styles.bg}>
      <SafeAreaView style={styles.safe}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.appName}>{strings.app.name}</Text>
            <Text style={styles.tagline}>{strings.lobby.selectGame}</Text>
          </View>

          <View style={styles.grid}>
            <View style={styles.gridRow}>
              <GameCard gameType="poker" isSelected={selectedGame === 'poker'} onSelect={setSelectedGame} index={0} />
              <GameCard gameType="gofish" isSelected={selectedGame === 'gofish'} onSelect={setSelectedGame} index={1} />
            </View>
            <View style={styles.gridRow}>
              <GameCard gameType="spoons" isSelected={selectedGame === 'spoons'} onSelect={setSelectedGame} index={2} />
              <GameCard gameType="war" isSelected={selectedGame === 'war'} onSelect={setSelectedGame} index={3} />
            </View>
          </View>

          <View style={styles.actions}>
            <Button
              label={strings.lobby.createGame}
              onPress={handleCreate}
              disabled={!selectedGame}
              fullWidth
            />
            <Button
              label={strings.lobby.joinGame}
              onPress={handleJoin}
              variant="secondary"
              fullWidth
            />
          </View>
        </ScrollView>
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
    flexGrow: 1,
  },
  header: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingTop: spacing.md,
  },
  appName: {
    color: colors.accent,
    fontSize: fontSize.xxxl,
    fontWeight: '800',
    letterSpacing: -1,
  },
  tagline: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  grid: {
    gap: spacing.md,
    flex: 1,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.md,
    flex: 1,
  },
  actions: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
});
