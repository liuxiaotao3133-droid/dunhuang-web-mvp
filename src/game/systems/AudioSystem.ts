export type SfxKey = 'button' | 'battleStart' | 'attack' | 'skill' | 'supportSkill' | 'enemyHit' | 'victory' | 'defeat' | 'purchase' | 'notEnough' | 'reward';

type OscillatorTypeName = 'sine' | 'square' | 'sawtooth' | 'triangle';

export interface SfxStep {
  frequency: number;
  duration: number;
  waveform: OscillatorTypeName;
  gain: number;
  slideTo?: number;
}

export interface SfxPlan {
  masterGain: number;
  totalDuration: number;
  steps: SfxStep[];
}

const sfxPlans: Record<SfxKey, SfxPlan> = {
  button: {
    masterGain: 0.08,
    totalDuration: 0.11,
    steps: [
      { frequency: 880, duration: 0.045, waveform: 'triangle', gain: 0.9 },
      { frequency: 1320, duration: 0.065, waveform: 'sine', gain: 0.52 }
    ]
  },
  battleStart: {
    masterGain: 0.13,
    totalDuration: 0.42,
    steps: [
      { frequency: 120, duration: 0.16, waveform: 'sine', gain: 0.8, slideTo: 88 },
      { frequency: 220, duration: 0.12, waveform: 'triangle', gain: 0.58 },
      { frequency: 330, duration: 0.14, waveform: 'triangle', gain: 0.46 }
    ]
  },
  attack: {
    masterGain: 0.13,
    totalDuration: 0.18,
    steps: [
      { frequency: 180, duration: 0.055, waveform: 'sawtooth', gain: 0.85, slideTo: 96 },
      { frequency: 92, duration: 0.075, waveform: 'square', gain: 0.46 },
      { frequency: 620, duration: 0.05, waveform: 'triangle', gain: 0.32 }
    ]
  },
  skill: {
    masterGain: 0.16,
    totalDuration: 0.48,
    steps: [
      { frequency: 260, duration: 0.12, waveform: 'sawtooth', gain: 0.52, slideTo: 420 },
      { frequency: 520, duration: 0.16, waveform: 'triangle', gain: 0.62, slideTo: 760 },
      { frequency: 130, duration: 0.2, waveform: 'sawtooth', gain: 0.48, slideTo: 86 }
    ]
  },
  supportSkill: {
    masterGain: 0.1,
    totalDuration: 0.42,
    steps: [
      { frequency: 660, duration: 0.14, waveform: 'sine', gain: 0.5 },
      { frequency: 880, duration: 0.14, waveform: 'sine', gain: 0.42 },
      { frequency: 990, duration: 0.14, waveform: 'triangle', gain: 0.28 }
    ]
  },
  enemyHit: {
    masterGain: 0.12,
    totalDuration: 0.16,
    steps: [
      { frequency: 160, duration: 0.07, waveform: 'square', gain: 0.58, slideTo: 92 },
      { frequency: 700, duration: 0.09, waveform: 'triangle', gain: 0.3 }
    ]
  },
  victory: {
    masterGain: 0.14,
    totalDuration: 0.56,
    steps: [
      { frequency: 392, duration: 0.12, waveform: 'triangle', gain: 0.48 },
      { frequency: 523, duration: 0.12, waveform: 'triangle', gain: 0.52 },
      { frequency: 659, duration: 0.14, waveform: 'triangle', gain: 0.58 },
      { frequency: 784, duration: 0.18, waveform: 'sine', gain: 0.5 }
    ]
  },
  defeat: {
    masterGain: 0.12,
    totalDuration: 0.62,
    steps: [
      { frequency: 330, duration: 0.18, waveform: 'sine', gain: 0.5 },
      { frequency: 247, duration: 0.2, waveform: 'triangle', gain: 0.46 },
      { frequency: 165, duration: 0.24, waveform: 'sine', gain: 0.42 }
    ]
  },
  purchase: {
    masterGain: 0.1,
    totalDuration: 0.28,
    steps: [
      { frequency: 760, duration: 0.07, waveform: 'triangle', gain: 0.54 },
      { frequency: 980, duration: 0.08, waveform: 'triangle', gain: 0.52 },
      { frequency: 1240, duration: 0.13, waveform: 'sine', gain: 0.42 }
    ]
  },
  notEnough: {
    masterGain: 0.09,
    totalDuration: 0.3,
    steps: [
      { frequency: 220, duration: 0.14, waveform: 'triangle', gain: 0.5, slideTo: 170 },
      { frequency: 150, duration: 0.16, waveform: 'sine', gain: 0.38 }
    ]
  },
  reward: {
    masterGain: 0.11,
    totalDuration: 0.34,
    steps: [
      { frequency: 660, duration: 0.08, waveform: 'triangle', gain: 0.46 },
      { frequency: 990, duration: 0.1, waveform: 'triangle', gain: 0.52 },
      { frequency: 1320, duration: 0.16, waveform: 'sine', gain: 0.36 }
    ]
  }
};

export function createSfxPlan(key: SfxKey): SfxPlan {
  return sfxPlans[key];
}

class GameAudioManager {
  private context?: AudioContext;
  private enabled = true;

  play(key: SfxKey): void {
    if (!this.enabled || typeof window === 'undefined') return;
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    if (!this.context) this.context = new AudioContextClass();
    if (this.context.state === 'suspended') void this.context.resume();

    const plan = createSfxPlan(key);
    let offset = 0;
    plan.steps.forEach(step => {
      this.playStep(step, plan.masterGain, offset);
      offset += step.duration;
    });
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  private playStep(step: SfxStep, masterGain: number, offset: number): void {
    if (!this.context) return;
    const now = this.context.currentTime + offset;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = step.waveform;
    oscillator.frequency.setValueAtTime(step.frequency, now);
    if (step.slideTo) oscillator.frequency.exponentialRampToValueAtTime(step.slideTo, now + step.duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, step.gain * masterGain), now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + step.duration);
    oscillator.connect(gain);
    gain.connect(this.context.destination);
    oscillator.start(now);
    oscillator.stop(now + step.duration + 0.02);
  }
}

export const gameAudio = new GameAudioManager();
