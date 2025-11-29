import React from 'react';
import { motion } from 'framer-motion';
import { TimerMode } from '../../types';
import { cn, formatTime } from '../../lib/utils';
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';

interface CircularProgressProps {
  progress: number; // 0 to 1
  timeString: string;
  mode: TimerMode;
  isRunning: boolean;
  onToggle: () => void;
  onReset: () => void;
  onSkip: () => void;
}

const CircularProgress: React.FC<CircularProgressProps> = ({
  progress,
  timeString,
  mode,
  isRunning,
  onToggle,
  onReset,
  onSkip,
}) => {
  const radius = 120;
  const stroke = 12;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - progress * circumference;

  const getColor = () => {
    switch (mode) {
      case TimerMode.WORK: return 'text-primary-500';
      case TimerMode.SHORT_BREAK: return 'text-break-500';
      case TimerMode.LONG_BREAK: return 'text-longBreak-500';
      default: return 'text-primary-500';
    }
  };

  const getLabel = () => {
    switch (mode) {
      case TimerMode.WORK: return 'Focus';
      case TimerMode.SHORT_BREAK: return 'Short Break';
      case TimerMode.LONG_BREAK: return 'Long Break';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center relative">
      <div className="relative">
        {/* Ring */}
        <svg
          height={radius * 2}
          width={radius * 2}
          className="rotate-[-90deg] transform"
        >
          <circle
            stroke="currentColor"
            fill="transparent"
            strokeWidth={stroke}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            className="text-gray-200 dark:text-gray-800"
          />
          <motion.circle
            stroke="currentColor"
            fill="transparent"
            strokeWidth={stroke}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            className={cn(getColor(), "transition-colors duration-500")}
            style={{ strokeDasharray: circumference + ' ' + circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.5, ease: "linear" }}
          />
        </svg>

        {/* Inner Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-gray-500 dark:text-gray-400 text-sm font-medium uppercase tracking-widest mb-2">
            {getLabel()}
          </span>
          <div className="text-6xl font-bold tracking-tighter text-gray-900 dark:text-white font-mono">
            {timeString}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-6 mt-8">
         <button
          onClick={onReset}
          className="p-3 rounded-full bg-gray-100 dark:bg-dark-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-700 transition-colors"
          aria-label="Reset Timer"
        >
          <RotateCcw size={20} />
        </button>

        <button
          onClick={onToggle}
          className={cn(
            "p-6 rounded-3xl shadow-lg transform transition-all active:scale-95 flex items-center justify-center text-white",
            mode === TimerMode.WORK ? "bg-primary-500 hover:bg-primary-600 shadow-primary-500/30" :
            mode === TimerMode.SHORT_BREAK ? "bg-break-500 hover:bg-break-600 shadow-break-500/30" :
            "bg-longBreak-500 hover:bg-longBreak-600 shadow-longBreak-500/30"
          )}
          aria-label={isRunning ? "Pause" : "Start"}
        >
          {isRunning ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
        </button>

        <button
          onClick={onSkip}
          className="p-3 rounded-full bg-gray-100 dark:bg-dark-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-700 transition-colors"
          aria-label="Skip Session"
        >
          <SkipForward size={20} />
        </button>
      </div>
    </div>
  );
};

export default CircularProgress;
