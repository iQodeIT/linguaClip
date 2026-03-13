import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  Easing
} from 'react-native-reanimated';
import { projectStore } from '../store/projectStore';

const steps = [
  "Transcribing audio...",
  "Analyzing vocabulary...",
  "Generating definitions..."
];

export default function Analyzing() {
  const [currentStep, setCurrentStep] = useState(0);
  const router = useRouter();
  const progress = useSharedValue(0);

  useEffect(() => {
    const project = projectStore.getCurrentProject();
    if (!project) {
      router.replace('/');
      return;
    }

    // Simulate AI processing
    progress.value = withTiming(1, { duration: 6000, easing: Easing.linear });

    const stepInterval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev < steps.length - 1) return prev + 1;
        return prev;
      });
    }, 2000);

    const timeout = setTimeout(() => {
      // Mock data generation
      const mockText = "LinguaClip is an intelligent mobile video editor designed specifically for English language learning content creators. It provides comprehensive tools and meticulous analysis for a vibrant learning experience and innovation in education.";
      const { transcript, highlights } = projectStore.generateMockData(mockText, project.duration);

      const updatedProject = {
        ...project,
        transcript,
        highlights
      };

      projectStore.updateProject(updatedProject);
      router.replace('/editor');
    }, 6500);

    return () => {
      clearInterval(stepInterval);
      clearTimeout(timeout);
    };
  }, []);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: withRepeat(withTiming(0.4, { duration: 1000 }), -1, true),
    transform: [{ scale: withRepeat(withTiming(1.1, { duration: 1000 }), -1, true) }]
  }));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Animated.View style={[styles.glowCircle, pulseStyle]} />
        <View style={styles.iconContainer}>
          <Text style={styles.aiIcon}>✨</Text>
        </View>

        <Text style={styles.title}>Analyzing your content...</Text>

        <View style={styles.stepsContainer}>
          {steps.map((step, index) => (
            <View key={index} style={styles.stepRow}>
              <View style={[
                styles.stepDot,
                index < currentStep ? styles.stepDotDone :
                index === currentStep ? styles.stepDotActive : null
              ]} />
              <Text style={[
                styles.stepText,
                index < currentStep ? styles.stepTextDone :
                index === currentStep ? styles.stepTextActive : null
              ]}>
                {step}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressBar, progressStyle]} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  glowCircle: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#1E1E1E',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  aiIcon: {
    fontSize: 32,
  },
  title: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 40,
  },
  stepsContainer: {
    width: '100%',
    marginBottom: 40,
    gap: 16,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#333',
  },
  stepDotActive: {
    backgroundColor: '#FFD700',
  },
  stepDotDone: {
    backgroundColor: '#4CAF50',
  },
  stepText: {
    color: '#666',
    fontSize: 16,
  },
  stepTextActive: {
    color: '#FFF',
    fontWeight: '600',
  },
  stepTextDone: {
    color: '#999',
  },
  progressTrack: {
    width: '100%',
    height: 4,
    backgroundColor: '#1E1E1E',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FFD700',
  },
});
