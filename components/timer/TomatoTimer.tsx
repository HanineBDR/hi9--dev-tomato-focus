import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TimerMode } from '../../types';
import { cn, playGameSound } from '../../lib/utils';
import { Play, Pause, RotateCcw, SkipForward, BellOff } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

interface TomatoTimerProps {
  progress: number; // 0 to 1
  timeString: string;
  mode: TimerMode;
  isRunning: boolean;
  isRinging: boolean;
  onToggle: () => void;
  onReset: () => void;
  onSkip: () => void;
  onStopAlarm: () => void;
}

// A smoother, plumper tomato shape
const TOMATO_BODY_PATH = "M100,35 C140,35 175,60 175,115 C175,170 145,195 100,195 C55,195 25,170 25,115 C25,60 60,35 100,35 Z";

// Wave path for the liquid surface (wider than viewbox to allow scrolling)
const WAVE_PATH = "M0,10 C40,20 60,0 100,10 C140,20 160,0 200,10 C240,20 260,0 300,10 V200 H0 Z";

const TomatoTimer: React.FC<TomatoTimerProps> = ({
  progress,
  timeString,
  mode,
  isRunning,
  isRinging,
  onToggle,
  onReset,
  onSkip,
  onStopAlarm,
}) => {
  const { settings } = useAppStore();
  
  // Fill logic: "Fill from bottom as time passes". 
  const fillPercentage = (1 - progress) * 100;
  const isBreak = mode === TimerMode.SHORT_BREAK || mode === TimerMode.LONG_BREAK;
  
  // Confetti particles
  const [particles, setParticles] = useState<{id: number, x: number, y: number, r: number, color: string}[]>([]);

  // Blinking state
  const [isBlinking, setIsBlinking] = useState(false);

  const handleToggle = () => {
    if (isRinging) {
      onStopAlarm();
      return;
    }
    if (settings.soundEnabled) {
      playGameSound(isRunning ? 'pause' : 'start');
    }
    onToggle();
  };

  const handleReset = () => {
    if (settings.soundEnabled) playGameSound('click');
    onReset();
  }

  const handleSkip = () => {
    if (settings.soundEnabled) playGameSound('click');
    onSkip();
  }

  useEffect(() => {
    // Random blinking interval
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        setIsBlinking(true);
        setTimeout(() => setIsBlinking(false), 200);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress === 0 && mode === TimerMode.WORK) {
      // Trigger confetti
      const newParticles = Array.from({ length: 40 }).map((_, i) => ({
        id: i,
        x: (Math.random() - 0.5) * 350,
        y: (Math.random() - 1) * 350 - 50,
        r: Math.random() * 360,
        color: Math.random() > 0.5 ? '#FF6347' : '#A7D948'
      }));
      setParticles(newParticles);
      setTimeout(() => setParticles([]), 3000);
    }
  }, [progress, mode]);

  return (
    <div className="flex flex-col items-center justify-center relative w-full max-w-[340px] mx-auto">
      <div className="relative w-80 h-80 cursor-pointer group select-none" onClick={handleToggle}>
        
        {/* Confetti */}
        <AnimatePresence>
          {particles.map(p => (
            <motion.div
              key={p.id}
              initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
              animate={{ x: p.x, y: p.y, opacity: 0, scale: [0, 1.5, 1], rotate: p.r }}
              transition={{ duration: 1.5, ease: "circOut" }}
              className="absolute top-1/2 left-1/2 w-4 h-4 rounded-full z-30 pointer-events-none"
              style={{ backgroundColor: p.color }}
            />
          ))}
        </AnimatePresence>

        {/* The Tomato SVG */}
        <motion.div
           animate={isRinging ? {
             scale: [1, 1.1, 1],
             rotate: [-5, 5, -5, 5, 0],
             transition: { duration: 0.4, repeat: Infinity }
           } : progress === 0 ? {
             scale: [1, 1.25, 0.9, 1.1, 1],
             rotate: [0, -10, 10, -5, 5, 0],
             transition: { duration: 0.8, ease: "backOut" }
           } : isRunning ? {
             scale: [1, 1.03, 1],
             transition: { repeat: Infinity, duration: 3, ease: "easeInOut" }
           } : { scale: 1 }}
           whileHover={{ scale: 1.05, rotate: isRunning ? 0 : [0, -2, 2, 0] }}
           whileTap={{ scale: 0.95 }}
           className="w-full h-full drop-shadow-2xl transition-transform duration-300"
        >
          <svg viewBox="0 0 200 200" className="w-full h-full overflow-visible">
            <defs>
              <linearGradient id="juiceGradient" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#ef4444" /> {/* Red-500 */}
                <stop offset="100%" stopColor="#FF6347" /> {/* Tomato */}
              </linearGradient>
              <linearGradient id="breakGradient" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#65a30d" /> {/* Lime-600 */}
                <stop offset="100%" stopColor="#A7D948" /> {/* Leaf */}
              </linearGradient>
              
              <clipPath id="tomatoClip">
                 <path d={TOMATO_BODY_PATH} />
              </clipPath>
            </defs>

            {/* Stem/Leaves (Behind) */}
            <motion.path 
              d="M100,35 Q115,15 135,20 Q120,40 110,45 Q135,42 145,55 Q115,60 100,50 Q85,60 55,55 Q65,42 90,45 Q80,40 65,20 Q85,15 100,35 Z" 
              fill="#A7D948" 
              stroke="#65a30d" 
              strokeWidth="2"
              strokeLinejoin="round"
              className="origin-[100px_40px]"
              animate={{ rotate: isRunning ? [0, 5, 0, -5, 0] : 0 }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            />

            {/* Tomato Body Background (Empty State) */}
            <path 
              d={TOMATO_BODY_PATH}
              fill={isBreak ? "#ECFCCB" : "#FFE4E6"} /* Lime-100 or Rose-100 */
              stroke={isBreak ? "#A7D948" : "#FF6347"}
              strokeWidth="6"
              className="transition-colors duration-500"
            />

            {/* Filling Liquid with Wave */}
            <g clipPath="url(#tomatoClip)">
              <motion.g 
                 initial={{ y: 200 }}
                 animate={{ y: 200 - (fillPercentage * 2.1) }} // Fill logic
                 transition={{ duration: 0.5, ease: "linear" }}
              >
                  {/* The Liquid Wave */}
                  <motion.path
                    d={WAVE_PATH}
                    fill={isBreak ? "url(#breakGradient)" : "url(#juiceGradient)"}
                    // Waving animation: transform X
                    animate={{ x: [-100, 0] }}
                    transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                    // Position the wave so the flat bottom covers the tomato
                    transform="translate(0, -10)" 
                  />
                  {/* Fill rectangle below wave */}
                  <rect x="0" y="180" width="300" height="200" fill={isBreak ? "url(#breakGradient)" : "url(#juiceGradient)"} />
              </motion.g>
              
              {/* Bubbles in liquid */}
              {isRunning && (
                <>
                  <motion.circle cx="70" cy="150" r="4" fill="white" opacity="0.3" animate={{ y: [0, -100], x: [0, 5, -5, 0], opacity: [0, 0.4, 0] }} transition={{ repeat: Infinity, duration: 4 }} />
                  <motion.circle cx="130" cy="170" r="2" fill="white" opacity="0.2" animate={{ y: [0, -80], x: [0, -3, 3, 0], opacity: [0, 0.3, 0] }} transition={{ repeat: Infinity, duration: 3, delay: 0.5 }} />
                  <motion.circle cx="100" cy="130" r="3" fill="white" opacity="0.25" animate={{ y: [0, -60], opacity: [0, 0.5, 0] }} transition={{ repeat: Infinity, duration: 5, delay: 1 }} />
                </>
              )}
            </g>

            {/* Shiny Highlight (Gloss) */}
            <path 
              d="M50,85 Q65,55 100,55" 
              fill="none" 
              stroke="white" 
              strokeWidth="6" 
              strokeLinecap="round" 
              opacity="0.5"
            />
            <circle cx="150" cy="80" r="4" fill="white" opacity="0.4" />

            {/* Face Expressions */}
            <g transform="translate(100, 115)">
              {isRinging ? (
                // Ringing Face (Excited)
                <g className="opacity-90">
                  <path d="M-15,-5 L-5,5 L-15,15" stroke="#7f1d1d" strokeWidth="3" fill="none" />
                  <path d="M15,-5 L5,5 L15,15" stroke="#7f1d1d" strokeWidth="3" fill="none" />
                  <circle cx="0" cy="10" r="8" fill="#7f1d1d" />
                </g>
              ) : isBreak ? (
                // Sleepy / Chill Face
                <g className="opacity-70">
                   <motion.path 
                     d="M-22,0 Q-12,8 -2,0" fill="none" stroke="#365314" strokeWidth="3" strokeLinecap="round" 
                     animate={{ d: isRunning ? "M-22,0 Q-12,8 -2,0" : ["M-22,0 Q-12,8 -2,0", "M-22,5 Q-12,5 -2,5", "M-22,0 Q-12,8 -2,0"] }}
                     transition={{ duration: 4, repeat: Infinity }}
                   />
                   <motion.path 
                     d="M22,0 Q12,8 2,0" fill="none" stroke="#365314" strokeWidth="3" strokeLinecap="round" 
                     animate={{ d: isRunning ? "M22,0 Q12,8 2,0" : ["M22,0 Q12,8 2,0", "M22,5 Q12,5 2,5", "M22,0 Q12,8 2,0"] }}
                     transition={{ duration: 4, repeat: Infinity }}
                   />
                  <path d="M-5,12 Q0,15 5,12" fill="none" stroke="#365314" strokeWidth="3" strokeLinecap="round" />
                  {/* Zzz animation */}
                  {!isRunning && (
                    <motion.text x="30" y="-30" fontSize="20" fill="#365314" animate={{ y: [-30, -50], opacity: [0, 1, 0], x: [30, 40] }} transition={{ repeat: Infinity, duration: 2 }}>Z</motion.text>
                  )}
                </g>
              ) : (
                // Focus Face
                <g className="opacity-80">
                  <motion.g animate={isBlinking ? { scaleY: 0.1 } : { scaleY: 1 }} transition={{ duration: 0.1 }}>
                    <ellipse cx="-20" cy="-5" rx="5" ry="7" fill="#7f1d1d" />
                    <ellipse cx="20" cy="-5" rx="5" ry="7" fill="#7f1d1d" />
                    <circle cx="-18" cy="-8" r="2" fill="white" />
                    <circle cx="22" cy="-8" r="2" fill="white" />
                  </motion.g>
                  <motion.path 
                    d="M-8,10 Q0,16 8,10" fill="none" stroke="#7f1d1d" strokeWidth="3" strokeLinecap="round" 
                    animate={isRunning ? { d: ["M-8,10 Q0,16 8,10", "M-8,12 Q0,8 8,12", "M-8,10 Q0,16 8,10"] } : {}}
                    transition={{ repeat: Infinity, duration: 2 }}
                  />
                </g>
              )}
            </g>
          </svg>

          {/* Time Display Overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pt-10 pointer-events-none">
             <div className="flex items-baseline justify-center text-[3.5rem] leading-none font-display font-bold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)] tabular-nums tracking-tight">
                {/* Heartbeat Effect on Time */}
                <motion.span animate={isRunning ? { opacity: 1, scale: 1 } : { opacity: 1 }}>
                    {timeString.split(':')[0]}
                </motion.span>
                <motion.span 
                    animate={isRunning ? { opacity: [1, 0.5, 1] } : { opacity: 1 }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="mx-1 pb-2"
                >
                    :
                </motion.span>
                <motion.span animate={isRunning ? { opacity: 1, scale: 1 } : { opacity: 1 }}>
                    {timeString.split(':')[1]}
                </motion.span>
             </div>
             <motion.span 
               key={mode}
               initial={{ y: 5, opacity: 0 }}
               animate={{ y: 0, opacity: 1 }}
               className="text-white/90 text-sm font-bold uppercase tracking-[0.2em] drop-shadow-md mt-2 font-sans"
             >
                {isRinging ? "Time's Up!" : isBreak ? "Relax" : "Focus"}
             </motion.span>
          </div>
        </motion.div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-6 mt-10">
         <motion.button
          onClick={handleReset}
          whileHover={{ scale: 1.1, rotate: -10 }}
          whileTap={{ scale: 0.9 }}
          className="p-4 rounded-2xl bg-white dark:bg-dark-800 text-gray-400 hover:text-tomato-500 dark:hover:text-tomato-400 hover:bg-tomato-50 dark:hover:bg-dark-700 transition-colors shadow-sm"
          aria-label="Reset"
        >
          <RotateCcw size={20} strokeWidth={2.5} />
        </motion.button>

        <motion.button
          onClick={handleToggle}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          animate={isRunning || isRinging ? { boxShadow: "0px 0px 20px rgba(255, 99, 71, 0.4)" } : {}}
          className={cn(
            "p-6 rounded-[2rem] shadow-xl flex items-center justify-center text-white border-4 border-white/30 backdrop-blur-sm",
            isRinging ? "bg-red-600 hover:bg-red-700 shadow-red-600/30 animate-pulse" :
            isBreak ? "bg-leaf-500 hover:bg-leaf-600 shadow-leaf-500/30" : "bg-tomato-500 hover:bg-tomato-600 shadow-tomato-500/30"
          )}
        >
          <AnimatePresence mode="wait">
            {isRinging ? (
               <motion.div key="stop" initial={{ scale: 0, rotate: 15 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}>
                 <BellOff size={32} fill="currentColor" />
               </motion.div>
            ) : isRunning ? (
              <motion.div key="pause" initial={{ scale: 0, rotate: 90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0, rotate: -90 }}>
                <Pause size={32} fill="currentColor" />
              </motion.div>
            ) : (
              <motion.div key="play" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0, rotate: 90 }}>
                <Play size={32} fill="currentColor" className="ml-1" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>

        <motion.button
          onClick={handleSkip}
          whileHover={{ scale: 1.1, rotate: 10 }}
          whileTap={{ scale: 0.9 }}
          className="p-4 rounded-2xl bg-white dark:bg-dark-800 text-gray-400 hover:text-tomato-500 dark:hover:text-tomato-400 hover:bg-tomato-50 dark:hover:bg-dark-700 transition-colors shadow-sm"
          aria-label="Skip"
        >
          <SkipForward size={20} strokeWidth={2.5} />
        </motion.button>
      </div>
    </div>
  );
};

export default TomatoTimer;