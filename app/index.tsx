import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Image, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { projectStore, Project } from '../store/projectStore';

export default function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = projectStore.subscribe(() => {
      setProjects(projectStore.getProjects());
    });
    setProjects(projectStore.getProjects());
    return unsubscribe;
  }, []);

  const handleCreate = () => {
    router.push('/create');
  };

  const handleSelect = (project: Project) => {
    projectStore.setCurrentProject(project);
    router.push('/editor');
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      "Delete Project",
      "Are you sure you want to delete this project?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => projectStore.deleteProject(id) }
      ]
    );
  };

  const renderItem = ({ item }: { item: Project }) => (
    <TouchableOpacity
      style={styles.projectCard}
      onPress={() => handleSelect(item)}
      onLongPress={() => handleDelete(item.id)}
    >
      <View style={styles.imageContainer}>
        {item.imageUri ? (
          <Image source={{ uri: item.imageUri }} style={styles.thumbnail} />
        ) : (
          <View style={[styles.thumbnail, styles.placeholderThumb]} />
        )}
        <View style={styles.aspectBadge}>
          <Text style={styles.aspectText}>{item.aspectRatio}</Text>
        </View>
      </View>
      <View style={styles.cardInfo}>
        <Text style={styles.projectName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.projectDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>LinguaClip</Text>
        <Text style={styles.subtitle}>Your Projects</Text>
      </View>

      <FlatList
        data={projects}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        numColumns={2}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No projects yet</Text>
            <Text style={styles.emptySubtext}>Tap + to start creating</Text>
          </View>
        }
      />

      <TouchableOpacity style={styles.fab} onPress={handleCreate}>
        <View style={styles.fabInner}>
          <View style={styles.plusVertical} />
          <View style={styles.plusHorizontal} />
        </View>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    padding: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  subtitle: {
    fontSize: 18,
    color: '#999',
    marginTop: 4,
  },
  list: {
    padding: 12,
  },
  projectCard: {
    flex: 1,
    margin: 8,
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#333',
  },
  imageContainer: {
    aspectRatio: 1,
    backgroundColor: '#333',
  },
  thumbnail: {
    flex: 1,
  },
  placeholderThumb: {
    backgroundColor: '#444',
  },
  aspectBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  aspectText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  cardInfo: {
    padding: 12,
  },
  projectName: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  projectDate: {
    color: '#666',
    fontSize: 12,
    marginTop: 2,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
  emptyText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  emptySubtext: {
    color: '#666',
    marginTop: 8,
  },
  fab: {
    position: 'absolute',
    bottom: 32,
    right: 32,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFD700',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabInner: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plusVertical: {
    position: 'absolute',
    width: 4,
    height: 24,
    backgroundColor: '#000',
    borderRadius: 2,
  },
  plusHorizontal: {
    position: 'absolute',
    width: 24,
    height: 4,
    backgroundColor: '#000',
    borderRadius: 2,
  },
});
