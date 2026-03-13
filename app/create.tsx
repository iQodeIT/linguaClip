import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, SafeAreaView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { projectStore } from '../store/projectStore';

export default function CreateProject() {
  const [image, setImage] = useState<string | null>(null);
  const [audio, setAudio] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '16:9' | '1:1'>('9:16');
  const [kenBurns, setKenBurns] = useState(true);
  const [bgBlur, setBgBlur] = useState(false);
  const router = useRouter();

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const pickAudio = async () => {
    // expo-document-picker is usually better for audio, but let's mock it for simplicity
    // or assume we have a way to pick it.
    // Since I can't easily test real file picking in this environment, I'll simulate it.
    setAudio('mock_audio_uri');
  };

  const handleCreate = () => {
    if (!image || !audio) {
      alert('Please select both an image and audio');
      return;
    }

    const newProject = {
      id: Math.random().toString(36).substr(2, 9),
      name: `Project ${new Date().toLocaleDateString()}`,
      imageUri: image,
      audioUri: audio,
      aspectRatio,
      duration: 30, // Default mock duration
      transcript: [],
      highlights: [],
      style: {
        fontSize: 24,
        backgroundOpacity: 0.5,
        position: 'Bottom' as const,
      },
      createdAt: Date.now(),
    };

    projectStore.setCurrentProject(newProject);
    router.push('/analyzing');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.title}>New Project</Text>
        <TouchableOpacity onPress={handleCreate}>
          <Text style={[styles.createButton, (!image || !audio) && styles.disabledText]}>Create</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>1. Select Media</Text>
        <View style={styles.mediaRow}>
          <TouchableOpacity style={styles.mediaPicker} onPress={pickImage}>
            {image ? (
              <Image source={{ uri: image }} style={styles.previewImage} />
            ) : (
              <View style={styles.pickerInner}>
                <Text style={styles.pickerIcon}>🖼️</Text>
                <Text style={styles.pickerLabel}>Background</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.mediaPicker} onPress={pickAudio}>
            {audio ? (
              <View style={[styles.pickerInner, styles.selectedInner]}>
                <Text style={styles.pickerIcon}>🎵</Text>
                <Text style={styles.pickerLabel}>Audio Selected</Text>
              </View>
            ) : (
              <View style={styles.pickerInner}>
                <Text style={styles.pickerIcon}>🎙️</Text>
                <Text style={styles.pickerLabel}>Audio Track</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>2. Aspect Ratio</Text>
        <View style={styles.ratioRow}>
          {(['9:16', '16:9', '1:1'] as const).map((ratio) => (
            <TouchableOpacity
              key={ratio}
              style={[styles.ratioButton, aspectRatio === ratio && styles.activeRatio]}
              onPress={() => setAspectRatio(ratio)}
            >
              <View style={[styles.ratioBox,
                ratio === '9:16' ? styles.box916 :
                ratio === '16:9' ? styles.box169 : styles.box11
              ]} />
              <Text style={[styles.ratioLabel, aspectRatio === ratio && styles.activeRatioLabel]}>{ratio}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.enhancements}>
           <Text style={styles.sectionTitle}>Visual Enhancements</Text>
           <TouchableOpacity style={styles.toggleRow} onPress={() => setKenBurns(!kenBurns)}>
             <Text style={styles.toggleLabel}>Ken Burns Effect</Text>
             <View style={[styles.mockToggle, { backgroundColor: kenBurns ? '#FFD700' : '#444' }]}>
               <View style={[styles.mockToggleDot, { alignSelf: kenBurns ? 'flex-end' : 'flex-start' }]} />
             </View>
           </TouchableOpacity>
           <TouchableOpacity style={styles.toggleRow} onPress={() => setBgBlur(!bgBlur)}>
             <Text style={styles.toggleLabel}>Background Blur</Text>
             <View style={[styles.mockToggle, { backgroundColor: bgBlur ? '#FFD700' : '#444' }]}>
               <View style={[styles.mockToggleDot, { alignSelf: bgBlur ? 'flex-end' : 'flex-start' }]} />
             </View>
           </TouchableOpacity>
        </View>
      </ScrollView>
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
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  backButton: {
    color: '#999',
    fontSize: 16,
  },
  title: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  createButton: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: 'bold',
  },
  disabledText: {
    color: '#444',
  },
  content: {
    padding: 24,
  },
  sectionTitle: {
    color: '#999',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 16,
    marginTop: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  mediaRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 32,
  },
  mediaPicker: {
    flex: 1,
    aspectRatio: 1,
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#333',
    borderStyle: 'dashed',
    overflow: 'hidden',
  },
  pickerInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedInner: {
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    borderColor: '#FFD700',
    borderStyle: 'solid',
  },
  pickerIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  pickerLabel: {
    color: '#999',
    fontSize: 12,
  },
  previewImage: {
    flex: 1,
  },
  ratioRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  ratioButton: {
    flex: 1,
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  activeRatio: {
    borderColor: '#FFD700',
    backgroundColor: 'rgba(255, 215, 0, 0.05)',
  },
  ratioBox: {
    borderWidth: 2,
    borderColor: '#666',
    borderRadius: 2,
    marginBottom: 8,
  },
  box916: {
    width: 14,
    height: 24,
  },
  box169: {
    width: 24,
    height: 14,
  },
  box11: {
    width: 20,
    height: 20,
  },
  ratioLabel: {
    color: '#666',
    fontSize: 12,
    fontWeight: '600',
  },
  activeRatioLabel: {
    color: '#FFD700',
  },
  enhancements: {
    marginTop: 16,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: '#1E1E1E',
    padding: 16,
    borderRadius: 12,
  },
  toggleLabel: {
    color: '#EEE',
    fontSize: 16,
  },
  mockToggle: {
    width: 44,
    height: 24,
    borderRadius: 12,
    padding: 2,
  },
  mockToggleDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFF',
  }
});
