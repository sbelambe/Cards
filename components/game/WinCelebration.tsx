import React, { useEffect, useRef } from 'react';
import { View, Animated as RNAnimated, Dimensions, StyleSheet } from 'react-native';
import { colors } from '@/constants/theme';

const { width, height } = Dimensions.get('window');

const PARTICLE_COUNT = 40;
const PARTICLE_COLORS = [colors.accent, colors.accentSoft, colors.success, '#fff', '#E8C96A'];

interface Particle {
  x: RNAnimated.Value;
  y: RNAnimated.Value;
  opacity: RNAnimated.Value;
  scale: RNAnimated.Value;
  color: string;
  size: number;
  startX: number;
}

export default function WinCelebration({ visible }: { visible: boolean }) {
  const particles = useRef<Particle[]>(
    Array.from({ length: PARTICLE_COUNT }, () => ({
      x: new RNAnimated.Value(0),
      y: new RNAnimated.Value(0),
      opacity: new RNAnimated.Value(0),
      scale: new RNAnimated.Value(0),
      color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
      size: 6 + Math.random() * 10,
      startX: Math.random() * width,
    }))
  ).current;

  useEffect(() => {
    if (!visible) return;

    const animations = particles.map((p) => {
      p.x.setValue(p.startX);
      p.y.setValue(-20);
      p.opacity.setValue(1);
      p.scale.setValue(0);

      return RNAnimated.parallel([
        RNAnimated.timing(p.y, {
          toValue: height + 50,
          duration: 2000 + Math.random() * 1500,
          useNativeDriver: true,
          delay: Math.random() * 600,
        }),
        RNAnimated.timing(p.x, {
          toValue: p.startX + (Math.random() - 0.5) * 200,
          duration: 2000 + Math.random() * 1000,
          useNativeDriver: true,
          delay: Math.random() * 600,
        }),
        RNAnimated.sequence([
          RNAnimated.timing(p.scale, { toValue: 1, duration: 300, useNativeDriver: true }),
          RNAnimated.timing(p.opacity, {
            toValue: 0,
            duration: 1000,
            delay: 1200,
            useNativeDriver: true,
          }),
        ]),
      ]);
    });

    RNAnimated.stagger(30, animations).start();
  }, [visible]);

  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {particles.map((p, i) => (
        <RNAnimated.View
          key={i}
          style={{
            position: 'absolute',
            width: p.size,
            height: p.size,
            borderRadius: p.size / 2,
            backgroundColor: p.color,
            transform: [{ translateX: p.x }, { translateY: p.y }, { scale: p.scale }],
            opacity: p.opacity,
          }}
        />
      ))}
    </View>
  );
}
