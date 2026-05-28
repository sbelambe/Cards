import React, { useState, useCallback } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import PlayingCard from './PlayingCard';
import { Card } from '@/types/game';
import * as Haptics from 'expo-haptics';

interface CardHandProps {
  cards: Card[];
  isFaceDown?: boolean;
  isMyHand?: boolean;
  selectedCardId?: string | null;
  onCardSelect?: (card: Card) => void;
  onCardPlay?: (card: Card) => void;
  maxVisible?: number;
}

const FAN_ANGLE = 5;
const CARD_OVERLAP = 0.65;

interface AnimatedCardWrapperProps {
  card: Card;
  index: number;
  total: number;
  isSelected: boolean;
  isFaceDown: boolean;
  isMyHand: boolean;
  onPress: (card: Card) => void;
}

function AnimatedCardWrapper({ card, index, total, isSelected, isFaceDown, isMyHand, onPress }: AnimatedCardWrapperProps) {
  const translateY = useSharedValue(isSelected ? -24 : 0);

  const midpoint = (total - 1) / 2;
  const angle = (index - midpoint) * FAN_ANGLE;
  const yOffset = Math.abs(index - midpoint) * 4;

  const wrapperStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const handlePress = useCallback(() => {
    if (!isMyHand) return;
    translateY.value = isSelected
      ? withSpring(0, { damping: 15 })
      : withSpring(-24, { damping: 15 });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress(card);
  }, [isSelected, card, onPress]);

  return (
    <Animated.View
      style={[
        styles.cardWrapper,
        {
          transform: [{ rotate: `${angle}deg` }, { translateY: yOffset }],
          zIndex: index,
        },
        wrapperStyle,
      ]}
    >
      <PlayingCard
        card={isFaceDown ? undefined : card}
        isFaceDown={isFaceDown}
        isSelected={isSelected}
        onPress={handlePress}
        disabled={!isMyHand}
      />
    </Animated.View>
  );
}

export default function CardHand({
  cards,
  isFaceDown = false,
  isMyHand = false,
  selectedCardId = null,
  onCardSelect,
  onCardPlay,
  maxVisible = 13,
}: CardHandProps) {
  const visibleCards = cards.slice(0, maxVisible);
  const cardWidth = 70;
  const overlapOffset = cardWidth * CARD_OVERLAP;
  const totalWidth = cardWidth + overlapOffset * (visibleCards.length - 1);

  const handleCardPress = useCallback((card: Card) => {
    if (selectedCardId === card.id) {
      onCardPlay?.(card);
    } else {
      onCardSelect?.(card);
    }
  }, [selectedCardId, onCardSelect, onCardPlay]);

  return (
    <View style={[styles.container, { width: Math.min(totalWidth, 340) }]}>
      {visibleCards.map((card, index) => (
        <View key={card.id} style={index === 0 ? undefined : styles.cardWrapper}>
          <AnimatedCardWrapper
            card={card}
            index={index}
            total={visibleCards.length}
            isSelected={selectedCardId === card.id}
            isFaceDown={isFaceDown}
            isMyHand={isMyHand}
            onPress={handleCardPress}
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    height: 130,
  },
  cardWrapper: {
    marginLeft: -42,
  },
});
