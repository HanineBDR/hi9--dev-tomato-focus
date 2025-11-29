import React, { useEffect, useState } from 'react';
import { useTimerStore } from './store/useTimerStore';
import { useAppStore } from './store/useAppStore';
import TomatoTimer from './components/timer/TomatoTimer';
import TaskList from './components/tasks/TaskList';
import SettingsModal from './components/SettingsModal';
import StatsView from './components/stats/StatsView';
import { formatTime, cn, playGameSound } from './lib/utils';
import { Settings, BarChart2, ListTodo, Layout } from 'lucide-react';
import { TimerMode } from './types';
import { motion, AnimatePresence, useDragControls } from 'framer-motion';

// Hook to detect mobile view for conditional dragging
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  return isMobile;
}

// Updated Tomato Logo to match Timer style
const TomatoLogo = () => (
  <svg width="32" height="32" viewBox="0 0 200 200" className="drop-shadow-sm">
     <path 
      d="M100,35 C140,35 175,60 175,115 C175,170 145,195 100,195 C55,195 25,170 25,115 C25,60 60,35 100,35 Z"
      fill="#FF6347"
    />
    <path 
      d="M100,35 Q115,15 135,20 Q120,40 110,45 Q135,42 145,55 Q115,60 100,50 Q85,60 55,55 Q65,42 90,45 Q80,40 65,20 Q85,15 100,35 Z" 
      fill="#A7D948" 
    />
    <path d="M50,85 Q65,55 100,55" fill="none" stroke="white" strokeWidth="12" strokeLinecap="round" opacity="0.4" />
  </svg>
);

function App() {
  const { 
    timeLeft, 
    initialTime, 
    mode, 
    isRunning,
    isRinging,
    tick, 
    toggleTimer, 
    resetTimer, 
    setMode,
    skip,
    stopRing
  } = useTimerStore();

  const { settings } = useAppStore();
  
  const [showSettings, setShowSettings] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showTasks, setShowTasks] = useState(true);

  const isMobile = useIsMobile();
  const dragControls = useDragControls();

  // Timer Tick Effect
  useEffect(() => {
    let interval: number;
    if (isRunning) {
      interval = window.setInterval(tick, 1000);
    }
    return () => window.clearInterval(interval);
  }, [isRunning, tick]);

  // Apply Dark Mode
  useEffect(() => {
    if (settings.darkMode) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
  }, [settings.darkMode]);

  useEffect(() => {
    document.title = `${formatTime(timeLeft)} • Hi9! dev Tomato Focus`;
  }, [timeLeft]);

  const progress = timeLeft / initialTime;

  const handleSetMode = (m: TimerMode) => {
    if (settings.soundEnabled) playGameSound('click');
    setMode(m);
  }

  const toggleSettings = (show: boolean) => {
    if (settings.soundEnabled && show) playGameSound('click');
    setShowSettings(show);
  }

  const toggleStats = (show: boolean) => {
    if (settings.soundEnabled && show) playGameSound('click');
    setShowStats(show);
  }

  const toggleTasks = () => {
    if (settings.soundEnabled) playGameSound('click');
    setShowTasks(!showTasks);
  }

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col md:flex-row font-sans text-dark-900 dark:text-cream-50 transition-colors duration-500 selection:bg-tomato-200 dark:selection:bg-tomato-900">
      
      {/* Background Blobs - Animated */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
         <motion.div 
            animate={{ 
                scale: [1, 1.1, 1], 
                x: [0, 20, 0], 
                y: [0, 10, 0] 
            }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-tomato-300/20 dark:bg-tomato-900/10 blur-3xl" 
         />
         <motion.div 
            animate={{ 
                scale: [1, 1.2, 1], 
                x: [0, -30, 0], 
                y: [0, -20, 0] 
            }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-leaf-400/20 dark:bg-leaf-900/10 blur-3xl" 
         />
         {/* Extra Blob */}
         <motion.div 
             animate={{ opacity: [0.3, 0.6, 0.3] }}
             transition={{ duration: 5, repeat: Infinity }}
             className="absolute top-[40%] left-[20%] w-[20%] h-[20%] rounded-full bg-yellow-300/10 blur-3xl"
         />
      </div>

      {/* Mobile/Sticky Header */}
      <header className="p-4 flex items-center justify-between md:hidden relative z-20 bg-white/80 dark:bg-dark-900/80 backdrop-blur-md sticky top-0 border-b border-tomato-100 dark:border-dark-700">
         <div className="flex items-center gap-2 font-display font-bold text-xl text-tomato-600 dark:text-tomato-400">
            <TomatoLogo />
            <div className="flex flex-col items-start leading-tight">
                <span className="text-xs font-semibold opacity-70">Hi9! dev</span>
                <span>Tomato Focus</span>
            </div>
         </div>
         <div className="flex gap-2">
            <button 
                onClick={toggleTasks} 
                className={cn(
                    "p-2 rounded-xl transition-colors",
                    showTasks ? "bg-tomato-100 text-tomato-600 dark:bg-tomato-900/30 dark:text-tomato-400" : "text-gray-500 dark:text-gray-300 hover:bg-tomato-50 dark:hover:bg-dark-700"
                )}
            >
                <ListTodo size={22} />
            </button>
            <button onClick={() => toggleStats(true)} className="p-2 text-gray-500 dark:text-gray-300 hover:bg-tomato-50 dark:hover:bg-dark-700 rounded-xl transition-colors">
                <BarChart2 size={22} />
            </button>
            <button onClick={() => toggleSettings(true)} className="p-2 text-gray-500 dark:text-gray-300 hover:bg-tomato-50 dark:hover:bg-dark-700 rounded-xl transition-colors">
                <Settings size={22} />
            </button>
         </div>
      </header>

      {/* Left Panel - Timer */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 relative z-10 transition-all duration-500">
         {/* Desktop Header */}
        <div className="hidden md:flex absolute top-8 left-8 items-center gap-3 font-display font-bold text-2xl text-tomato-600 dark:text-tomato-400 select-none cursor-default">
             <motion.div whileHover={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 0.5 }}>
                 <TomatoLogo />
             </motion.div>
             <div className="flex flex-col items-start leading-none">
                <span className="text-sm font-semibold opacity-70">Hi9! dev</span>
                <span>Tomato Focus</span>
            </div>
        </div>

        <div className="w-full max-w-md flex flex-col items-center">
            {/* Mode Switcher */}
            <div className="flex bg-white/60 dark:bg-dark-800/60 p-1.5 rounded-2xl mb-12 shadow-sm border border-white/50 dark:border-white/5 backdrop-blur-sm w-full max-w-sm relative overflow-hidden">
                {[
                    { id: TimerMode.WORK, label: 'Focus' },
                    { id: TimerMode.SHORT_BREAK, label: 'Short Break' },
                    { id: TimerMode.LONG_BREAK, label: 'Long Break' },
                ].map((m) => (
                    <button
                        key={m.id}
                        onClick={() => handleSetMode(m.id)}
                        className={cn(
                            "relative z-10 flex-1 py-2 text-sm font-bold rounded-xl transition-all duration-300 font-display",
                            mode === m.id 
                                ? "text-tomato-600 dark:text-tomato-400" 
                                : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                        )}
                    >
                        {m.label}
                        {mode === m.id && (
                            <motion.div 
                                layoutId="mode-bg"
                                className="absolute inset-0 bg-white dark:bg-dark-700 shadow-md rounded-xl -z-10"
                                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                            />
                        )}
                    </button>
                ))}
            </div>

            <TomatoTimer
                progress={progress}
                timeString={formatTime(timeLeft)}
                mode={mode}
                isRunning={isRunning}
                isRinging={isRinging}
                onToggle={toggleTimer}
                onReset={resetTimer}
                onSkip={skip}
                onStopAlarm={stopRing}
            />
        </div>
        
        {/* Desktop Footer Actions */}
        <div className="hidden md:flex absolute bottom-8 gap-4">
             <motion.button 
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleTasks}
                className={cn(
                    "flex items-center gap-2 px-5 py-2.5 backdrop-blur-sm rounded-xl text-sm font-bold shadow-sm border transition-all",
                    showTasks 
                        ? "bg-tomato-100/80 dark:bg-tomato-900/30 text-tomato-700 dark:text-tomato-300 border-tomato-200 dark:border-tomato-800" 
                        : "bg-white/60 dark:bg-dark-800/60 text-gray-600 dark:text-gray-300 border-white/50 dark:border-dark-700 hover:bg-white dark:hover:bg-dark-700"
                )}
            >
                {showTasks ? <Layout size={18} /> : <ListTodo size={18} />} 
                {showTasks ? 'Hide Tasks' : 'Show Tasks'}
             </motion.button>

             <motion.button 
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleStats(true)} 
                className="flex items-center gap-2 px-5 py-2.5 bg-white/60 dark:bg-dark-800/60 backdrop-blur-sm rounded-xl text-sm font-bold text-gray-600 dark:text-gray-300 shadow-sm border border-white/50 dark:border-dark-700 hover:bg-white dark:hover:bg-dark-700 transition-all"
            >
                <BarChart2 size={18} /> Stats
             </motion.button>
             <motion.button 
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleSettings(true)} 
                className="flex items-center gap-2 px-5 py-2.5 bg-white/60 dark:bg-dark-800/60 backdrop-blur-sm rounded-xl text-sm font-bold text-gray-600 dark:text-gray-300 shadow-sm border border-white/50 dark:border-dark-700 hover:bg-white dark:hover:bg-dark-700 transition-all"
            >
                <Settings size={18} /> Settings
             </motion.button>
        </div>
      </div>

      {/* Right Panel - Tasks */}
      <AnimatePresence mode="popLayout">
        {showTasks && (
            <motion.div 
                key="task-panel"
                // Drag props only active on mobile
                drag={isMobile ? "y" : false}
                dragControls={dragControls}
                dragListener={false} // Only drag via handle
                dragConstraints={{ top: 0 }} // Allow dragging down fully, limit dragging up
                dragElastic={{ top: 0.05, bottom: 0.5 }} // Resistance at top, looser at bottom
                dragSnapToOrigin={true} // Bounces back if not dismissed
                onDragEnd={(e, info) => {
                    // Close if dragged down sufficiently (150px or fast swipe)
                    if (isMobile && (info.offset.y > 150 || info.velocity.y > 300)) {
                        setShowTasks(false);
                    }
                }}
                // Animation variants
                initial={isMobile ? { y: "100%" } : { x: 20, opacity: 0 }}
                animate={isMobile ? { y: 0 } : { x: 0, opacity: 1 }}
                exit={isMobile ? { y: "100%" } : { x: 50, opacity: 0 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className={cn(
                    "bg-white/60 dark:bg-dark-900/60 backdrop-blur-2xl md:bg-white/90 md:dark:bg-dark-900/90 border-l border-tomato-100 dark:border-dark-700 overflow-hidden flex flex-col shadow-[-10px_0_40px_rgba(0,0,0,0.03)]",
                    // Mobile: Fixed bottom sheet
                    isMobile 
                        ? "fixed bottom-0 left-0 right-0 h-[85vh] z-50 rounded-t-[2.5rem] border-t border-white/50" 
                        : "relative h-screen flex-1 z-10 rounded-none"
                )}
            >
                {/* Mobile Drag Handle */}
                <div 
                    className="w-full pt-5 pb-2 cursor-grab active:cursor-grabbing touch-none md:hidden flex justify-center hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    onPointerDown={(e) => dragControls.start(e)}
                >
                    <div className="w-16 h-1.5 bg-gray-300/60 dark:bg-dark-600 rounded-full" />
                </div>
                
                <div className="h-full overflow-hidden p-6 md:p-8 md:pt-24 max-w-2xl mx-auto w-full flex flex-col">
                    <TaskList />
                </div>
            </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <AnimatePresence>
        {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
        {showStats && <StatsView onClose={() => setShowStats(false)} />}
      </AnimatePresence>
    </div>
  );
}

export default App;