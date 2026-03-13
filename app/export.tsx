import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Alert, Share } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  FadeInRight,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing
} from 'react-native-reanimated';
import { projectStore, Project } from '../store/projectStore';

export default function Export() {
  const [project, setProject] = useState<Project | null>(null);
  const [isExporting, setIsExporting] = useState(true);
  const [exportProgress, setExportProgress] = useState(0);
  const [showRecap, setShowRecap] = useState(false);
  const [resolution, setResolution] = useState<'720p' | '1080p'>('1080p');
  const router = useRouter();
  const progress = useSharedValue(0);

  useEffect(() => {
    const p = projectStore.getCurrentProject();
    if (!p) {
      router.replace('/');
      return;
    }
    setProject(p);

    // Simulated Export
    const interval = setInterval(() => {
      setExportProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsExporting(false);
          setShowRecap(true);
          return 100;
        }
        return prev + Math.random() * 5;
      });
    }, 200);

    return () => clearInterval(interval);
  }, []);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out my new LinguaClip video! I learned: ${project?.highlights.map(h => h.word).join(', ')}`,
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleSave = () => {
    Alert.alert("Success", "Video saved to your camera roll!");
  };

  if (!project) return null;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{isExporting ? 'Exporting...' : 'Export Complete'}</Text>
        {!isExporting && (
          <TouchableOpacity onPress={() => router.replace('/')}>
            <Text style={styles.doneButton}>Done</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.content}>
        {isExporting ? (
          <View style={styles.exportSection}>
             <View style={styles.resolutionPicker}>
                <TouchableOpacity
                  style={[styles.resBtn, resolution === '720p' && styles.resBtnActive]}
                  onPress={() => setResolution('720p')}
                >
                  <Text style={[styles.resText, resolution === '720p' && styles.resTextActive]}>720p</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.resBtn, resolution === '1080p' && styles.resBtnActive]}
                  onPress={() => setResolution('1080p')}
                >
                  <Text style={[styles.resText, resolution === '1080p' && styles.resTextActive]}>1080p</Text>
                </TouchableOpacity>
             </View>

             <View style={styles.progressContainer}>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressBar, { width: `${exportProgress}%` }]} />
                </View>
                <Text style={styles.progressLabel}>{Math.round(exportProgress)}%</Text>
             </View>
             <Text style={styles.statusText}>Burning in captions and definitions...</Text>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.recapContainer}>
            <Text style={styles.recapTitle}>Words from this episode</Text>
            {project.highlights.filter(h => h.enabled).map((h, i) => (
              <Animated.View
                key={h.id}
                entering={FadeInRight.delay(i * 150).springify()}
                style={styles.recapCard}
              >
                <Text style={styles.recapWord}>{h.word}</Text>
                <Text style={styles.recapDef}>{h.definition}</Text>
              </Animated.View>
            ))}

            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.actionButton} onPress={handleSave}>
                <Text style={styles.actionIcon}>⬇️</Text>
                <Text style={styles.actionText}>Save to Device</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionButton, styles.shareBtn]} onPress={handleShare}>
                <Text style={styles.actionIcon}>🔗</Text>
                <Text style={styles.actionText}>Share Story</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  doneButton: {
    color: '#FFD700',
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 24,
  },
  exportSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resolutionPicker: {
    flexDirection: 'row',
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 4,
    marginBottom: 48,
  },
  resBtn: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  resBtnActive: {
    backgroundColor: '#333',
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  resText: {
    color: '#666',
    fontWeight: '600',
  },
  resTextActive: {
    color: '#FFD700',
  },
  progressContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
  },
  progressTrack: {
    width: '100%',
    height: 8,
    backgroundColor: '#1E1E1E',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FFD700',
  },
  progressLabel: {
    color: '#FFD700',
    fontSize: 24,
    fontWeight: 'bold',
  },
  statusText: {
    color: '#999',
    fontSize: 14,
  },
  recapContainer: {
    paddingBottom: 40,
  },
  recapTitle: {
    color: '#FFD700',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  recapCard: {
    backgroundColor: '#1E1E1E',
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#FFD700',
  },
  recapWord: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
    textTransform: 'capitalize',
  },
  recapDef: {
    color: '#999',
    fontSize: 14,
    lineHeight: 20,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 32,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#1E1E1E',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  shareBtn: {
    backgroundColor: '#FFD700',
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  actionText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
});
