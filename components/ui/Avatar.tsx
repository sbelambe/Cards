import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius, fontSize } from '@/constants/theme';

interface AvatarProps {
  name: string;
  color: string;
  size?: 'small' | 'medium' | 'large';
  showName?: boolean;
  isHost?: boolean;
  isConnected?: boolean;
}

const SIZES = {
  small: { container: 32, font: 13 },
  medium: { container: 44, font: 18 },
  large: { container: 60, font: 24 },
};

export default function Avatar({ name, color, size = 'medium', showName = false, isHost = false, isConnected = true }: AvatarProps) {
  const s = SIZES[size];
  const initial = name.charAt(0).toUpperCase();

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.circle,
          {
            width: s.container,
            height: s.container,
            borderRadius: s.container / 2,
            backgroundColor: color,
          },
          !isConnected && styles.disconnected,
        ]}
      >
        <Text style={[styles.initial, { fontSize: s.font }]}>{initial}</Text>
        {isHost && (
          <View style={styles.hostBadge}>
            <Text style={styles.hostIcon}>★</Text>
          </View>
        )}
      </View>
      {showName && (
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    gap: 4,
  },
  circle: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  initial: {
    color: '#fff',
    fontWeight: '700',
  },
  disconnected: {
    opacity: 0.4,
  },
  hostBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: colors.accent,
    borderRadius: 8,
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hostIcon: {
    fontSize: 9,
    color: '#000',
  },
  name: {
    color: colors.text,
    fontSize: fontSize.xs,
    maxWidth: 60,
    textAlign: 'center',
  },
});
