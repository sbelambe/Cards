import React from 'react';
import { View, StyleSheet } from 'react-native';
import PlayingCard from './PlayingCard';
import { Card } from '@/types/game';

interface CardPileProps {
  cards: Card[];
  isFaceDown?: boolean;
  maxVisible?: number;
  label?: string;
}

export default function CardPile({ cards, isFaceDown = false, maxVisible = 3 }: CardPileProps) {
  const visible = cards.slice(-maxVisible);

  if (visible.length === 0) {
    return <View style={styles.emptyPile} />;
  }

  return (
    <View style={styles.container}>
      {visible.map((card, i) => (
        <View
          key={card.id}
          style={[
            styles.cardLayer,
            {
              top: -i * 2,
              left: (i - visible.length + 1) * 1.5,
              zIndex: i,
              transform: [{ rotate: `${(i - visible.length) * 3}deg` }],
            },
          ]}
        >
          <PlayingCard card={isFaceDown ? undefined : card} isFaceDown={isFaceDown} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 70,
    height: 100,
    position: 'relative',
  },
  cardLayer: {
    position: 'absolute',
  },
  emptyPile: {
    width: 70,
    height: 100,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderStyle: 'dashed',
  },
});
