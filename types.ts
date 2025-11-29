export enum TimerMode {
  WORK = 'work',
  SHORT_BREAK = 'short_break',
  LONG_BREAK = 'long_break',
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  estPomos: number;
  actPomos: number;
  createdAt: number;
}

export interface Settings {
  workDuration: number; // in minutes
  shortBreakDuration: number;
  longBreakDuration: number;
  autoStartBreaks: boolean;
  autoStartWork: boolean;
  longBreakInterval: number;
  soundEnabled: boolean;
  darkMode: boolean;
}

export interface DailyStats {
  date: string; // YYYY-MM-DD
  pomodoros: number;
  tasksCompleted: number;
}
