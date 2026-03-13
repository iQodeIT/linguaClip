import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, SafeAreaView, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Audio, Video } from 'expo-av';
import { projectStore, Project, WordHighlight } from '../store/projectStore';
import { WaveformVisualizer } from '../components/WaveformVisualizer';
import { DefinitionCard } from '../components/DefinitionCard';
import { ActionTray } from '../components/ActionTray';

const { width } = Dimensions.get('window');

export default function Editor() {
  const [project, setProject] = useState<Project | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [currentTab, setCurrentTab] = useState<'Timeline' | 'Vocabulary' | 'Style'>('Timeline');
  const router = useRouter();
  const audioRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    const p = projectStore.getCurrentProject();
    if (!p) {
      router.replace('/');
      return;
    }
    setProject(p);
  }, []);

  useEffect(() => {
    async function setupAudio() {
      if (project?.audioUri) {
        try {
          // Unload previous sound if any
          if (audioRef.current) {
            await audioRef.current.unloadAsync();
          }

          // Use mock if it's the mock URI, otherwise try loading
          if (project.audioUri === 'mock_audio_uri') {
            // For mock, we'll keep the interval simulation but bound it to the state
            return;
          }

          const { sound } = await Audio.Sound.createAsync(
            { uri: project.audioUri },
            { shouldPlay: false }
          );
          audioRef.current = sound;

          sound.setOnPlaybackStatusUpdate((status) => {
            if (status.isLoaded) {
              setCurrentTime(status.positionMillis / 1000);
              setIsPlaying(status.isPlaying);
              if (status.didJustFinish) {
                setIsPlaying(false);
                setCurrentTime(0);
              }
            }
          });
        } catch (e) {
          console.error("Failed to load audio", e);
        }
      }
    }
    setupAudio();
    return () => {
      if (audioRef.current) {
        audioRef.current.unloadAsync();
      }
    };
  }, [project?.audioUri]);

  // Fallback timer for mock audio
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && project?.audioUri === 'mock_audio_uri') {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= project.duration) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 0.1;
        });
      }, 100);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, project?.audioUri]);

  const togglePlayback = async () => {
    if (project?.audioUri === 'mock_audio_uri') {
      setIsPlaying(!isPlaying);
    } else if (audioRef.current) {
      if (isPlaying) {
        await audioRef.current.pauseAsync();
      } else {
        await audioRef.current.playAsync();
      }
    }
  };

  const handleToggleHighlight = (id: string) => {
    if (!project) return;
    const updated = {
      ...project,
      highlights: project.highlights.map(h => h.id === id ? { ...h, enabled: !h.enabled } : h)
    };
    setProject(updated);
    projectStore.updateProject(updated);
  };

  const handleUpdateDefinition = (id: string, definition: string) => {
    if (!project) return;
    const updated = {
      ...project,
      highlights: project.highlights.map(h => h.id === id ? { ...h, definition } : h)
    };
    setProject(updated);
    projectStore.updateProject(updated);
  };

  const handleUpdateStyle = (style: any) => {
    if (!project) return;
    const updated = { ...project, style };
    setProject(updated);
    projectStore.updateProject(updated);
  };

  const handleSeek = async (time: number) => {
    setCurrentTime(time);
    if (audioRef.current) {
      await audioRef.current.setPositionAsync(time * 1000);
    }
  };

  if (!project) return null;

  const currentHighlight = project.highlights.find(h =>
    h.enabled && currentTime >= h.startTime && currentTime < h.endTime
  );

  const activeTranscriptIndex = project.transcript.findIndex(t =>
    currentTime >= t.start && currentTime < t.end
  );

  // Get a window of words for the caption
  const startIdx = Math.max(0, activeTranscriptIndex - 3);
  const endIdx = Math.min(project.transcript.length, activeTranscriptIndex + 4);
  const captionWords = project.transcript.slice(startIdx, endIdx);

  const previewHeight = project.aspectRatio === '9:16' ? width * (16/9) :
                        project.aspectRatio === '16:9' ? width * (9/16) : width;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.headerButton}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{project.name}</Text>
        <TouchableOpacity onPress={() => router.push('/export')}>
          <Text style={[styles.headerButton, styles.exportButton]}>Export</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.previewContainer}>
        <View style={[styles.preview, { height: Math.min(previewHeight, 400) }]}>
          <Image source={{ uri: project.imageUri }} style={styles.bgImage} resizeMode="cover" />

          <View style={styles.overlay}>
             {currentHighlight && (
               <DefinitionCard
                 word={currentHighlight.word}
                 definition={currentHighlight.definition}
               />
             )}

             <View style={[
               styles.captionContainer,
               project.style.position === 'Top' ? { top: 120 } :
               project.style.position === 'Center' ? { top: '50%', marginTop: -20 } :
               { bottom: 40 }
             ]}>
               <View style={[styles.captionBg, { opacity: project.style.backgroundOpacity }]}>
                 <View style={styles.captionRow}>
                   {captionWords.map((item, i) => {
                     const isActive = currentTime >= item.start && currentTime < item.end;
                     const isSmart = project.highlights.some(h => h.startTime === item.start && h.enabled);
                     return (
                       <Text
                        key={i}
                        style={[
                          styles.captionWord,
                          { fontSize: project.style.fontSize },
                          isActive && styles.activeCaptionWord,
                          isSmart && styles.smartCaptionWord
                        ]}
                       >
                         {item.word}{' '}
                       </Text>
                     );
                   })}
                 </View>
               </View>
             </View>

             <View style={styles.waveformOverlay}>
               <WaveformVisualizer isPlaying={isPlaying} />
             </View>
          </View>
        </View>

        <View style={styles.controls}>
          <TouchableOpacity onPress={togglePlayback} style={styles.playButton}>
            <Text style={styles.playIcon}>{isPlaying ? '⏸️' : '▶️'}</Text>
          </TouchableOpacity>
          <View style={styles.timeInfo}>
            <Text style={styles.timeText}>
              {Math.floor(currentTime)}s / {project.duration}s
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.trayContainer}>
        <ActionTray
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          highlights={project.highlights}
          onToggleHighlight={handleToggleHighlight}
          onUpdateDefinition={handleUpdateDefinition}
          onSeek={handleSeek}
          style={project.style}
          onUpdateStyle={handleUpdateStyle}
          transcript={project.transcript}
          currentTime={currentTime}
        />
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  headerButton: {
    color: '#999',
    fontSize: 14,
  },
  exportButton: {
    color: '#FFD700',
    fontWeight: 'bold',
  },
  previewContainer: {
    backgroundColor: '#000',
  },
  preview: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  bgImage: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  captionContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  captionBg: {
    backgroundColor: '#000',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  captionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  captionWord: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  activeCaptionWord: {
    transform: [{ scale: 1.1 }],
  },
  smartCaptionWord: {
    color: '#FFD700',
  },
  waveformOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#121212',
  },
  playButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1E1E1E',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  playIcon: {
    fontSize: 20,
  },
  timeInfo: {
    marginLeft: 16,
  },
  timeText: {
    color: '#999',
    fontSize: 14,
    fontFamily: 'monospace',
  },
  trayContainer: {
    flex: 1,
  },
});
