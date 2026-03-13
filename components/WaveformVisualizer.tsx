import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  interpolate
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');

interface WaveformVisualizerProps {
  isPlaying: boolean;
}

const BAR_COUNT = 42;

export const WaveformVisualizer: React.FC<WaveformVisualizerProps> = ({ isPlaying }) => {
  const bars = Array.from({ length: BAR_COUNT });

  return (
    <View style={styles.container}>
      {bars.map((_, i) => (
        <WaveformBar key={i} index={i} isPlaying={isPlaying} />
      ))}
    </View>
  );
};

const WaveformBar = ({ index, isPlaying }: { index: number, isPlaying: boolean }) => {
  const height = useSharedValue(10);

  useEffect(() => {
    if (isPlaying) {
      height.value = withRepeat(
        withSequence(
          withTiming(15 + Math.random() * 35, { duration: 200 + Math.random() * 300 }),
          withTiming(10, { duration: 200 + Math.random() * 300 })
        ),
        -1,
        true
      );
    } else {
      height.value = withTiming(10);
    }
  }, [isPlaying]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      height: height.value,
      backgroundColor: '#FFD700', // Lingua Gold
    };
  });

  return <Animated.View style={[styles.bar, animatedStyle]} />;
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 60,
    width: '100%',
    gap: 3,
  },
  bar: {
    width: 3,
    borderRadius: 1.5,
  },
});
