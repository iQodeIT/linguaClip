import React, { useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { WordHighlight } from '../store/projectStore';

interface ActionTrayProps {
  currentTab: 'Timeline' | 'Vocabulary' | 'Style';
  setCurrentTab: (tab: 'Timeline' | 'Vocabulary' | 'Style') => void;
  highlights: WordHighlight[];
  onToggleHighlight: (id: string) => void;
  onUpdateDefinition: (id: string, definition: string) => void;
  onSeek: (time: number) => void;
  style: {
    fontSize: number;
    backgroundOpacity: number;
    position: 'Top' | 'Center' | 'Bottom';
  };
  onUpdateStyle: (style: any) => void;
  transcript: { word: string; start: number; end: number }[];
  currentTime: number;
}

export const ActionTray: React.FC<ActionTrayProps> = ({
  currentTab,
  setCurrentTab,
  highlights,
  onToggleHighlight,
  onUpdateDefinition,
  onSeek,
  style,
  onUpdateStyle,
  transcript,
  currentTime
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.tabBar}>
        {(['Timeline', 'Vocabulary', 'Style'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setCurrentTab(tab)}
            style={[styles.tab, currentTab === tab && styles.activeTab]}
          >
            <Text style={[styles.tabText, currentTab === tab && styles.activeTabText]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.content}>
        {currentTab === 'Timeline' && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.timelineScroll}>
            {transcript.map((item, index) => {
              const isActive = currentTime >= item.start && currentTime < item.end;
              const isHighlight = highlights.some(h => h.startTime === item.start && h.enabled);
              return (
                <TouchableOpacity
                  key={index}
                  onPress={() => onSeek(item.start)}
                  style={[
                    styles.wordChip,
                    isActive && styles.activeWordChip,
                    isHighlight && !isActive && styles.highlightWordChip
                  ]}
                >
                  <Text style={[
                    styles.wordText,
                    isActive && styles.activeWordText,
                    isHighlight && !isActive && styles.highlightWordText
                  ]}>
                    {item.word}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        {currentTab === 'Vocabulary' && (
          <ScrollView style={styles.scroll}>
            {highlights.map((h) => (
              <View key={h.id} style={styles.vocabItem}>
                <View style={styles.vocabHeader}>
                  <Text style={styles.vocabWord}>{h.word}</Text>
                  <TouchableOpacity
                    onPress={() => onToggleHighlight(h.id)}
                    style={[styles.toggle, h.enabled ? styles.toggleOn : styles.toggleOff]}
                  >
                    <View style={[styles.toggleDot, h.enabled ? styles.toggleDotOn : styles.toggleDotOff]} />
                  </TouchableOpacity>
                </View>
                <TextInput
                  style={styles.vocabInput}
                  value={h.definition}
                  onChangeText={(text) => onUpdateDefinition(h.id, text)}
                  multiline
                  placeholderTextColor="#666"
                />
              </View>
            ))}
          </ScrollView>
        )}

        {currentTab === 'Style' && (
          <View style={styles.styleContainer}>
            <View style={styles.styleRow}>
              <Text style={styles.styleLabel}>Font Size</Text>
              <Text style={styles.styleValue}>{style.fontSize}</Text>
            </View>
            <TouchableOpacity
              activeOpacity={1}
              style={styles.sliderTrack}
              onPress={(e) => {
                const x = e.nativeEvent.locationX;
                const newSize = Math.round(12 + (x / 300) * 24); // Assuming ~300 width
                onUpdateStyle({ ...style, fontSize: Math.max(12, Math.min(36, newSize)) });
              }}
            >
              <View style={[styles.sliderFill, { width: `${(style.fontSize - 12) / 24 * 100}%` }]} />
            </TouchableOpacity>

            <View style={styles.styleRow}>
              <Text style={styles.styleLabel}>BG Opacity</Text>
              <Text style={styles.styleValue}>{Math.round(style.backgroundOpacity * 100)}%</Text>
            </View>
            <TouchableOpacity
              activeOpacity={1}
              style={styles.sliderTrack}
              onPress={(e) => {
                const x = e.nativeEvent.locationX;
                const newOpacity = x / 300;
                onUpdateStyle({ ...style, backgroundOpacity: Math.max(0, Math.min(1, newOpacity)) });
              }}
            >
              <View style={[styles.sliderFill, { width: `${style.backgroundOpacity * 100}%` }]} />
            </TouchableOpacity>

            <View style={styles.styleRow}>
              <Text style={styles.styleLabel}>Position</Text>
              <View style={styles.posContainer}>
                {(['Top', 'Center', 'Bottom'] as const).map((pos) => (
                  <TouchableOpacity
                    key={pos}
                    onPress={() => onUpdateStyle({ ...style, position: pos })}
                    style={[styles.posButton, style.position === pos && styles.posButtonActive]}
                  >
                    <Text style={[styles.posButtonText, style.position === pos && styles.posButtonTextActive]}>{pos}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1E1E1E',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#FFD700',
  },
  tabText: {
    color: '#999',
    fontWeight: '600',
  },
  activeTabText: {
    color: '#FFD700',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  scroll: {
    flex: 1,
  },
  timelineScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  wordChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    backgroundColor: '#333',
  },
  activeWordChip: {
    backgroundColor: '#FFD700',
  },
  highlightWordChip: {
    borderColor: '#FFD700',
    borderWidth: 1,
  },
  wordText: {
    color: '#FFF',
  },
  activeWordText: {
    color: '#000',
    fontWeight: 'bold',
  },
  highlightWordText: {
    color: '#FFD700',
  },
  vocabItem: {
    marginBottom: 20,
    backgroundColor: '#2A2A2A',
    padding: 12,
    borderRadius: 12,
  },
  vocabHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  vocabWord: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: 'bold',
  },
  toggle: {
    width: 44,
    height: 24,
    borderRadius: 12,
    padding: 2,
  },
  toggleOn: {
    backgroundColor: '#FFD700',
  },
  toggleOff: {
    backgroundColor: '#444',
  },
  toggleDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFF',
  },
  toggleDotOn: {
    alignSelf: 'flex-end',
  },
  toggleDotOff: {
    alignSelf: 'flex-start',
  },
  vocabInput: {
    color: '#EEE',
    fontSize: 14,
    backgroundColor: '#333',
    padding: 8,
    borderRadius: 8,
    minHeight: 40,
  },
  styleContainer: {
    gap: 16,
  },
  styleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  styleLabel: {
    color: '#EEE',
    fontSize: 16,
  },
  styleValue: {
    color: '#FFD700',
    fontWeight: 'bold',
  },
  sliderTrack: {
    height: 4,
    backgroundColor: '#333',
    borderRadius: 2,
    width: '100%',
    marginVertical: 8,
  },
  sliderFill: {
    height: 4,
    backgroundColor: '#FFD700',
    borderRadius: 2,
  },
  posContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  posButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#333',
  },
  posButtonActive: {
    backgroundColor: '#FFD700',
  },
  posButtonText: {
    color: '#FFF',
    fontSize: 12,
  },
  posButtonTextActive: {
    color: '#000',
    fontWeight: 'bold',
  },
});
