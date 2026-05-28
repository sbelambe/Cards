import { useSharedValue, useAnimatedStyle, withTiming, withSpring, Easing } from 'react-native-reanimated';

export function useCardFlip() {
  const rotation = useSharedValue(0);
  const isFaceUp = useSharedValue(false);

  const flip = () => {
    'worklet';
    isFaceUp.value = !isFaceUp.value;
    rotation.value = withTiming(isFaceUp.value ? 0 : 180, {
      duration: 400,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    });
  };

  const frontStyle = useAnimatedStyle(() => ({
    transform: [{ rotateY: `${rotation.value}deg` }],
    backfaceVisibility: 'hidden',
  }));

  const backStyle = useAnimatedStyle(() => ({
    transform: [{ rotateY: `${rotation.value + 180}deg` }],
    backfaceVisibility: 'hidden',
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  }));

  return { flip, frontStyle, backStyle, rotation };
}

export function useCardRaise() {
  const translateY = useSharedValue(0);

  const raise = () => {
    'worklet';
    translateY.value = withSpring(-20, { damping: 15, stiffness: 200 });
  };

  const lower = () => {
    'worklet';
    translateY.value = withSpring(0, { damping: 15, stiffness: 200 });
  };

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return { raise, lower, style };
}

export function useCardDeal(index: number) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(-300);
  const opacity = useSharedValue(0);

  const deal = () => {
    'worklet';
    const delay = index * 100;
    opacity.value = withTiming(1, { duration: 200 });
    translateY.value = withTiming(0, {
      duration: 500,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    });
  };

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
    opacity: opacity.value,
  }));

  return { deal, style };
}

export function useTurnPulse(isActive: boolean) {
  const opacity = useSharedValue(isActive ? 1 : 0);
  const scale = useSharedValue(1);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return { pulseStyle };
}
