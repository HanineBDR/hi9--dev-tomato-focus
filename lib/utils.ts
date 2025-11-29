import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

export function getTodayStr(): string {
  return new Date().toISOString().split('T')[0];
}

// --- Audio Engine ---

let audioContext: AudioContext | null = null;
let alarmInterval: any = null;

function getAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  return audioContext;
}

type SoundType = 'click' | 'pop' | 'success' | 'alarm' | 'start' | 'pause';

export const stopAlarm = () => {
  if (alarmInterval) {
    clearInterval(alarmInterval);
    alarmInterval = null;
  }
};

export const startAlarm = () => {
  stopAlarm(); // Clear any existing alarm
  // Play immediately
  playGameSound('alarm');
  // Loop every 2.5 seconds (duration of alarm pattern)
  alarmInterval = setInterval(() => {
    playGameSound('alarm');
  }, 2500);
};

export const playGameSound = (type: SoundType) => {
  try {
    const ctx = getAudioContext();
    const t = ctx.currentTime;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);

    if (type === 'click') {
      const osc = ctx.createOscillator();
      osc.connect(gain);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, t);
      osc.frequency.exponentialRampToValueAtTime(1200, t + 0.05);
      
      gain.gain.setValueAtTime(0.05, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.05);
      
      osc.start(t);
      osc.stop(t + 0.05);
    } 
    else if (type === 'pop') {
      const osc = ctx.createOscillator();
      osc.connect(gain);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, t);
      osc.frequency.exponentialRampToValueAtTime(300, t + 0.1);
      
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
      
      osc.start(t);
      osc.stop(t + 0.1);
    }
    else if (type === 'success') {
      // Nice Major Chord Ding
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.connect(oscGain);
        oscGain.connect(ctx.destination);
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        
        oscGain.gain.setValueAtTime(0, t);
        oscGain.gain.linearRampToValueAtTime(0.1 - (i*0.02), t + 0.05);
        oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
        
        osc.start(t);
        osc.stop(t + 0.6);
      });
    }
    else if (type === 'start') {
      const osc = ctx.createOscillator();
      osc.connect(gain);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(880, t + 0.4);
      
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.1, t + 0.1);
      gain.gain.linearRampToValueAtTime(0, t + 0.4);
      
      osc.start(t);
      osc.stop(t + 0.4);
    }
    else if (type === 'pause') {
      const osc = ctx.createOscillator();
      osc.connect(gain);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, t);
      osc.frequency.exponentialRampToValueAtTime(220, t + 0.3);
      
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.3);
      
      osc.start(t);
      osc.stop(t + 0.3);
    }
    else if (type === 'alarm') {
      // Rhythmic beeping
      const now = t;
      for(let i=0; i<3; i++) {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.connect(oscGain);
        oscGain.connect(ctx.destination);
        
        osc.type = 'square';
        osc.frequency.value = 880;
        
        const startTime = now + (i * 0.4);
        oscGain.gain.setValueAtTime(0, startTime);
        oscGain.gain.linearRampToValueAtTime(0.1, startTime + 0.05);
        oscGain.gain.linearRampToValueAtTime(0, startTime + 0.2);
        
        osc.start(startTime);
        osc.stop(startTime + 0.2);
      }
    }

  } catch (e) {
    console.error("Audio play failed", e);
  }
};