import { DEFAULT_SETTINGS, TimerSettings, SoundStyle } from '../types';

const SETTINGS_KEY = 'exercise_timer_settings';
const SOUND_KEY = 'exercise_timer_sound_style';

export function saveSettings(settings: TimerSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadSettings(): TimerSettings | null {
  const raw = localStorage.getItem(SETTINGS_KEY);
  if (!raw) return null;
  try {
    const saved = JSON.parse(raw) as Partial<TimerSettings>;

    // 기존 버전의 rounds 값은 운동 개수로 이전한다.
    if (saved.exerciseCount === undefined) {
      return {
        ...DEFAULT_SETTINGS,
        ...saved,
        exerciseCount: saved.rounds ?? DEFAULT_SETTINGS.exerciseCount,
        rounds: 1,
      };
    }

    return { ...DEFAULT_SETTINGS, ...saved };
  } catch {
    return null;
  }
}

export function saveSoundStyle(style: SoundStyle): void {
  localStorage.setItem(SOUND_KEY, style);
}

export function loadSoundStyle(): SoundStyle {
  const raw = localStorage.getItem(SOUND_KEY);
  if (raw === 'gentle' || raw === 'softbeep') return raw;
  return 'gentle';
}
