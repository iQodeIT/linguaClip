import AsyncStorage from '@react-native-async-storage/async-storage';

// Note: I'm using a simplified implementation since I shouldn't install zustand if not requested,
// but the prompt mentioned "1 Store" in the architecture.
// I will implement a simple store pattern using React context if needed,
// but for now let's use a singleton store with listeners.

export interface WordHighlight {
  id: string;
  word: string;
  definition: string;
  startTime: number;
  endTime: number;
  enabled: boolean;
}

export interface Project {
  id: string;
  name: string;
  imageUri: string;
  audioUri: string;
  aspectRatio: '9:16' | '16:9' | '1:1';
  duration: number;
  transcript: { word: string; start: number; end: number }[];
  highlights: WordHighlight[];
  style: {
    fontSize: number;
    backgroundOpacity: number;
    position: 'Top' | 'Center' | 'Bottom';
  };
  createdAt: number;
}

class ProjectStore {
  private projects: Project[] = [];
  private currentProject: Project | null = null;
  private listeners: (() => void)[] = [];

  constructor() {
    this.loadProjects();
  }

  private async loadProjects() {
    try {
      const saved = await AsyncStorage.getItem('linguaclip_projects');
      if (saved) {
        this.projects = JSON.parse(saved);
        this.notify();
      }
    } catch (e) {
      console.error('Failed to load projects', e);
    }
  }

  private async saveProjects() {
    try {
      await AsyncStorage.setItem('linguaclip_projects', JSON.stringify(this.projects));
    } catch (e) {
      console.error('Failed to save projects', e);
    }
  }

  subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  getProjects() {
    return this.projects;
  }

  getCurrentProject() {
    return this.currentProject;
  }

  setCurrentProject(project: Project | null) {
    this.currentProject = project;
    this.notify();
  }

  async addProject(project: Project) {
    this.projects = [project, ...this.projects];
    await this.saveProjects();
    this.notify();
  }

  async deleteProject(id: string) {
    this.projects = this.projects.filter(p => p.id !== id);
    if (this.currentProject?.id === id) {
      this.currentProject = null;
    }
    await this.saveProjects();
    this.notify();
  }

  async updateProject(project: Project) {
    this.projects = this.projects.map(p => p.id === project.id ? project : p);
    if (this.currentProject?.id === project.id) {
      this.currentProject = project;
    }
    await this.saveProjects();
    this.notify();
  }

  // Mock AI generation
  generateMockData(text: string, duration: number) {
    const words = text.split(/\s+/);
    const timePerWord = duration / words.length;

    const transcript = words.map((word, i) => ({
      word,
      start: i * timePerWord,
      end: (i + 1) * timePerWord
    }));

    // Identify some "Smart Words"
    const smartWordsPool = [
      { word: 'intelligent', definition: 'Having or showing intelligence; able to learn and understand things.' },
      { word: 'comprehensive', definition: 'Including all or everything that is necessary.' },
      { word: 'aesthetic', definition: 'Relating to beauty or the appreciation of beauty.' },
      { word: 'innovation', definition: 'The act or process of introducing new ideas, devices, or methods.' },
      { word: 'meticulous', definition: 'Very careful about doing something in an extremely accurate way.' },
      { word: 'vibrant', definition: 'Having or showing great life, activity, and energy.' },
    ];

    const highlights: WordHighlight[] = [];
    transcript.forEach((t) => {
      const cleanWord = t.word.toLowerCase().replace(/[.,!?;:]/g, '');
      const smartWord = smartWordsPool.find(sw => sw.word === cleanWord);
      if (smartWord) {
        highlights.push({
          id: Math.random().toString(36).substr(2, 9),
          word: t.word,
          definition: smartWord.definition,
          startTime: t.start,
          endTime: t.end,
          enabled: true
        });
      }
    });

    return { transcript, highlights };
  }
}

export const projectStore = new ProjectStore();
