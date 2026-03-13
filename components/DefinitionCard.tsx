import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, { FadeInUp, FadeOutDown } from 'react-native-reanimated';

interface DefinitionCardProps {
  word: string;
  definition: string;
}

export const DefinitionCard: React.FC<DefinitionCardProps> = ({ word, definition }) => {
  return (
    <Animated.View
      entering={FadeInUp.springify()}
      exiting={FadeOutDown}
      style={styles.container}
    >
      <BlurView intensity={30} tint="dark" style={styles.blur}>
        <Text style={styles.word}>{word}</Text>
        <Text style={styles.definition}>{definition}</Text>
      </BlurView>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  blur: {
    padding: 16,
  },
  word: {
    color: '#FFD700', // Lingua Gold
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
    textTransform: 'capitalize',
  },
  definition: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 20,
  },
});
