import React from 'react';
import { useAppStore } from '../store/useAppStore';
import { useTimerStore } from '../store/useTimerStore';
import { TimerMode, Settings } from '../types';
import { X, Moon, Volume2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface SettingsModalProps {
  onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ onClose }) => {
  const { settings, updateSettings, toggleDarkMode } = useAppStore();
  const { mode, isRunning, resetTimer } = useTimerStore();

  const handleDurationChange = (key: keyof Settings, value: string) => {
    const numValue = Math.max(1, parseInt(value) || 0);
    updateSettings({ [key]: numValue });

    // Automatically update the timer display if the changed setting matches current mode
    // and the timer isn't currently ticking (to prevent disrupting an active session).
    if (!isRunning) {
      if (
        (key === 'workDuration' && mode === TimerMode.WORK) ||
        (key === 'shortBreakDuration' && mode === TimerMode.SHORT_BREAK) ||
        (key === 'longBreakDuration' && mode === TimerMode.LONG_BREAK)
      ) {
        // We use setTimeout to ensure the Zustand store update for settings has propagated 
        // before resetTimer reads the new values from useAppStore.getState()
        setTimeout(() => {
            resetTimer();
        }, 0);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-tomato-900/20 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-dark-800 w-full max-w-md rounded-3xl shadow-2xl p-8 animate-in zoom-in-95 duration-200 border border-white/50 dark:border-dark-600">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold font-display text-gray-900 dark:text-white">Settings</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-full transition-colors">
            <X size={24} className="text-gray-400 hover:text-gray-600" />
          </button>
        </div>

        <div className="space-y-8">
          {/* Timer Settings */}
          <div className="space-y-4">
             <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Durations (minutes)</h3>
             <div className="grid grid-cols-3 gap-4">
               <div className="group">
                 <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2 text-center group-hover:text-tomato-500 transition-colors">Focus</label>
                 <input 
                    type="number" 
                    min="1"
                    value={settings.workDuration} 
                    onChange={(e) => handleDurationChange('workDuration', e.target.value)}
                    className="w-full p-3 bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-dark-600 rounded-xl text-center font-bold text-lg focus:ring-2 focus:ring-tomato-500 focus:border-tomato-500 outline-none transition-all"
                 />
               </div>
               <div className="group">
                 <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2 text-center group-hover:text-leaf-500 transition-colors">Short</label>
                 <input 
                    type="number" 
                    min="1"
                    value={settings.shortBreakDuration} 
                    onChange={(e) => handleDurationChange('shortBreakDuration', e.target.value)}
                    className="w-full p-3 bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-dark-600 rounded-xl text-center font-bold text-lg focus:ring-2 focus:ring-leaf-500 focus:border-leaf-500 outline-none transition-all"
                 />
               </div>
               <div className="group">
                 <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2 text-center group-hover:text-blue-500 transition-colors">Long</label>
                 <input 
                    type="number" 
                    min="1"
                    value={settings.longBreakDuration} 
                    onChange={(e) => handleDurationChange('longBreakDuration', e.target.value)}
                    className="w-full p-3 bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-dark-600 rounded-xl text-center font-bold text-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                 />
               </div>
             </div>
          </div>

          {/* Toggles */}
          <div className="space-y-5 pt-6 border-t border-gray-100 dark:border-dark-700">
             
             {[
               { label: 'Auto-start Breaks', value: settings.autoStartBreaks, toggle: () => updateSettings({ autoStartBreaks: !settings.autoStartBreaks }) },
               { label: 'Auto-start Focus', value: settings.autoStartWork, toggle: () => updateSettings({ autoStartWork: !settings.autoStartWork }) },
               { label: 'Sound', value: settings.soundEnabled, toggle: () => updateSettings({ soundEnabled: !settings.soundEnabled }), icon: Volume2 },
               { label: 'Dark Mode', value: settings.darkMode, toggle: toggleDarkMode, icon: Moon }
             ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between group cursor-pointer" onClick={item.toggle}>
                    <div className="flex items-center gap-3">
                        {item.icon && <item.icon size={20} className="text-gray-400 group-hover:text-tomato-500 transition-colors" />}
                        <span className="text-gray-700 dark:text-gray-200 font-bold group-hover:text-gray-900 dark:group-hover:text-white transition-colors">{item.label}</span>
                    </div>
                    <button 
                    className={cn(
                        "w-12 h-7 rounded-full transition-colors relative shadow-inner", 
                        item.value ? "bg-tomato-500" : "bg-gray-200 dark:bg-dark-700"
                    )}
                    >
                    <span className={cn("absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-md transition-transform", item.value ? "translate-x-5" : "")} />
                    </button>
                </div>
             ))}
             
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;