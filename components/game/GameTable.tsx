import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients } from '@/constants/theme';

interface GameTableProps {
  children: React.ReactNode;
}

export default function GameTable({ children }: GameTableProps) {
  return (
    <LinearGradient
      colors={gradients.feltTable}
      style={styles.table}
      locations={[0, 0.35, 0.7, 1]}
    >
      {/* Outer oval rail */}
      <View style={styles.feltOuter} pointerEvents="none">
        <View style={styles.ovalRail} />
        {/* Inner oval — subtle lighter felt */}
        <LinearGradient
          colors={['#1A4D28', '#12381E', '#0E2D18']}
          style={styles.ovalInner}
        />
      </View>
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  table: {
    flex: 1,
    position: 'relative',
  },
  feltOuter: {
    position: 'absolute',
    inset: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ovalRail: {
    position: 'absolute',
    width: '92%',
    height: '56%',
    borderRadius: 130,
    borderWidth: 3,
    borderColor: 'rgba(200, 162, 74, 0.18)',
  },
  ovalInner: {
    width: '86%',
    height: '48%',
    borderRadius: 120,
    opacity: 0.5,
  },
});
