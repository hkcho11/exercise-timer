import { TimerSettings, SoundStyle } from '../types';

const SETTINGS_KEY = 'exercise_timer_settings';
const SOUND_KEY = 'exercise_timer_sound_style';

export function saveSettings(settings: TimerSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadSettings(): TimerSettings | null {
  const raw = localStorage.getItem(SETTINGS_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as TimerSettings;
  } catch {
    return null;
  }
}

export function saveSoundStyle(style: SoundStyle): void {
  localStorage.setItem(SOUND_KEY, style);
}

export function loadSoundStyle(): SoundStyle {
  const raw = localStorage.getItem(SOUND_KEY);
  if (raw === 'bell' || raw === 'beep' || raw === 'whistle' || raw === 'drum' ||
      raw === 'marimba' || raw === 'chime' || raw === 'notification' || raw === 'softbeep' ||
      raw === 'voice') return raw;
  return 'softbeep';
}
