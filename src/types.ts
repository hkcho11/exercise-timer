// src/types.ts
export type TimerPhase = 'IDLE' | 'EXERCISE' | 'REST' | 'DONE';

export interface TimerSettings {
  exerciseTime: number; // seconds
  rounds: number;
  restTime: number; // seconds
}

export const DEFAULT_SETTINGS: TimerSettings = {
  exerciseTime: 180, // 3 minutes
  rounds: 5,
  restTime: 60, // 1 minute
};
