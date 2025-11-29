import { create } from 'zustand';
import { TimerMode } from '../types';
import { useAppStore } from './useAppStore';
import { playGameSound, startAlarm, stopAlarm } from '../lib/utils';

interface TimerState {
  mode: TimerMode;
  timeLeft: number;
  initialTime: number;
  isRunning: boolean;
  isRinging: boolean;
  pomosCompleted: number; // Session counter
  
  // Actions
  tick: () => void;
  toggleTimer: () => void;
  resetTimer: () => void;
  stopRing: () => void;
  setMode: (mode: TimerMode) => void;
  skip: () => void;
}

export const useTimerStore = create<TimerState>((set, get) => ({
  mode: TimerMode.WORK,
  timeLeft: 25 * 60,
  initialTime: 25 * 60,
  isRunning: false,
  isRinging: false,
  pomosCompleted: 0,

  tick: () => {
    const { timeLeft, mode, pomosCompleted } = get();
    const appStore = useAppStore.getState();

    if (timeLeft > 0) {
      set({ timeLeft: timeLeft - 1 });
    } else {
      // Timer finished
      if (appStore.settings.soundEnabled) {
        startAlarm();
        set({ isRinging: true });
      }

      set({ isRunning: false });

      // Logic for switching modes automatically
      if (mode === TimerMode.WORK) {
        appStore.recordPomoStat();
        if (appStore.activeTaskId) {
          appStore.incrementTaskPomo(appStore.activeTaskId);
        }

        const newPomosCompleted = pomosCompleted + 1;
        const isLongBreak = newPomosCompleted % appStore.settings.longBreakInterval === 0;
        const nextMode = isLongBreak ? TimerMode.LONG_BREAK : TimerMode.SHORT_BREAK;
        
        set({ 
          pomosCompleted: newPomosCompleted,
          mode: nextMode,
          initialTime: (isLongBreak ? appStore.settings.longBreakDuration : appStore.settings.shortBreakDuration) * 60,
          timeLeft: (isLongBreak ? appStore.settings.longBreakDuration : appStore.settings.shortBreakDuration) * 60,
        });

        if (appStore.settings.autoStartBreaks) {
          set({ isRunning: true });
        }

      } else {
        // Break finished, back to work
        set({ 
          mode: TimerMode.WORK,
          initialTime: appStore.settings.workDuration * 60,
          timeLeft: appStore.settings.workDuration * 60,
        });

        if (appStore.settings.autoStartWork) {
          set({ isRunning: true });
        }
      }
    }
  },

  toggleTimer: () => set((state) => ({ isRunning: !state.isRunning })),

  resetTimer: () => {
    const { mode } = get();
    stopAlarm(); // Stop alarm if resetting
    const settings = useAppStore.getState().settings;
    let duration = settings.workDuration;
    if (mode === TimerMode.SHORT_BREAK) duration = settings.shortBreakDuration;
    if (mode === TimerMode.LONG_BREAK) duration = settings.longBreakDuration;
    
    set({ 
      isRunning: false, 
      isRinging: false,
      timeLeft: duration * 60,
      initialTime: duration * 60
    });
  },

  stopRing: () => {
    stopAlarm();
    set({ isRinging: false });
  },

  setMode: (mode) => {
    stopAlarm();
    const settings = useAppStore.getState().settings;
    let duration = settings.workDuration;
    if (mode === TimerMode.SHORT_BREAK) duration = settings.shortBreakDuration;
    if (mode === TimerMode.LONG_BREAK) duration = settings.longBreakDuration;

    set({ 
      mode, 
      isRunning: false, 
      isRinging: false,
      timeLeft: duration * 60, 
      initialTime: duration * 60 
    });
  },

  skip: () => {
    stopAlarm();
    set({ timeLeft: 0 }); // Force end next tick or manually trigger transition logic
    // For smoother UX, we just perform the end logic immediately
    get().tick();
  }
}));