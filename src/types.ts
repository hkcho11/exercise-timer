export type TimerPhase = 'IDLE' | 'EXERCISE' | 'REST' | 'DONE';

export type SoundStyle = 'bell' | 'beep' | 'whistle' | 'drum' | 'marimba' | 'chime' | 'notification' | 'softbeep' | 'voice';

export const SOUND_STYLE_LABELS: Record<SoundStyle, string> = {
  bell: '피아노/벨',
  beep: '전자 비프',
  whistle: '호루라기',
  drum: '드럼',
  marimba: '마림바',
  chime: '차임',
  notification: '알림음',
  softbeep: '소프트 비프',
  voice: '음성 안내',
};

export interface TimerSettings {
  exerciseTime: number;
  rounds: number;
  restTime: number;
}

export const DEFAULT_SETTINGS: TimerSettings = {
  exerciseTime: 180,
  rounds: 5,
  restTime: 60,
};
