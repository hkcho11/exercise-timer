export type TimerPhase = 'IDLE' | 'EXERCISE' | 'EXERCISE_REST' | 'ROUND_REST' | 'DONE';

export type SoundStyle = 'gentle' | 'softbeep';

export const SOUND_STYLE_LABELS: Record<SoundStyle, string> = {
  gentle: '게임 시그널',
  softbeep: '소프트 비프',
};

export interface TimerSettings {
  exerciseTime: number;
  exerciseCount: number;
  rounds: number;
  restTime: number;
  roundRestTime: number;
}

export const DEFAULT_SETTINGS: TimerSettings = {
  exerciseTime: 180,
  exerciseCount: 5,
  rounds: 1,
  restTime: 60,
  roundRestTime: 60,
};
