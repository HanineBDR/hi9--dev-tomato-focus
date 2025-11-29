import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Task, Settings, DailyStats } from '../types';
import { getTodayStr } from '../lib/utils';

interface AppState {
  tasks: Task[];
  activeTaskId: string | null;
  settings: Settings;
  stats: Record<string, DailyStats>; // Key is YYYY-MM-DD
  
  // Actions
  addTask: (title: string, estPomos: number) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  updateTaskTitle: (id: string, title: string) => void;
  setActiveTask: (id: string | null) => void;
  reorderTasks: (newTasks: Task[]) => void;
  incrementTaskPomo: (id: string) => void;
  updateSettings: (newSettings: Partial<Settings>) => void;
  toggleDarkMode: () => void;
  recordPomoStat: () => void;
}

const DEFAULT_SETTINGS: Settings = {
  workDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  autoStartBreaks: false,
  autoStartWork: false,
  longBreakInterval: 4,
  soundEnabled: true,
  darkMode: false, // System default usually, but explicit here
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      tasks: [],
      activeTaskId: null,
      settings: DEFAULT_SETTINGS,
      stats: {},

      addTask: (title, estPomos) => set((state) => ({
        tasks: [...state.tasks, {
          id: Math.random().toString(36).substring(2, 9),
          title,
          completed: false,
          estPomos,
          actPomos: 0,
          createdAt: Date.now()
        }]
      })),

      toggleTask: (id) => set((state) => {
        const today = getTodayStr();
        const task = state.tasks.find(t => t.id === id);
        
        // If completing a task, update stats
        if (task && !task.completed) {
           const currentStats = state.stats[today] || { date: today, pomodoros: 0, tasksCompleted: 0 };
           set(s => ({
             stats: {
               ...s.stats,
               [today]: { ...currentStats, tasksCompleted: currentStats.tasksCompleted + 1 }
             }
           }));
        }

        return {
          tasks: state.tasks.map(t => 
            t.id === id ? { ...t, completed: !t.completed } : t
          ),
          activeTaskId: state.activeTaskId === id ? null : state.activeTaskId // Deselect if completed
        };
      }),

      deleteTask: (id) => set((state) => ({
        tasks: state.tasks.filter(t => t.id !== id),
        activeTaskId: state.activeTaskId === id ? null : state.activeTaskId
      })),

      updateTaskTitle: (id, title) => set((state) => ({
        tasks: state.tasks.map(t => t.id === id ? { ...t, title } : t)
      })),

      setActiveTask: (id) => set({ activeTaskId: id }),

      reorderTasks: (newTasks) => set({ tasks: newTasks }),

      incrementTaskPomo: (id) => set((state) => ({
        tasks: state.tasks.map(t => t.id === id ? { ...t, actPomos: t.actPomos + 1 } : t)
      })),

      updateSettings: (newSettings) => set((state) => ({
        settings: { ...state.settings, ...newSettings }
      })),

      toggleDarkMode: () => set((state) => {
        const newMode = !state.settings.darkMode;
        if (newMode) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        return { settings: { ...state.settings, darkMode: newMode } };
      }),

      recordPomoStat: () => set((state) => {
        const today = getTodayStr();
        const currentStats = state.stats[today] || { date: today, pomodoros: 0, tasksCompleted: 0 };
        return {
          stats: {
            ...state.stats,
            [today]: { ...currentStats, pomodoros: currentStats.pomodoros + 1 }
          }
        };
      }),
    }),
    {
      name: 'focusflow-storage',
    }
  )
);
