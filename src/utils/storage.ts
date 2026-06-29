import AsyncStorage from '@react-native-async-storage/async-storage';
import { TimerSettings } from '../types';

const SETTINGS_KEY = '@exercise_timer_settings';

export async function saveSettings(settings: TimerSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export async function loadSettings(): Promise<TimerSettings | null> {
  const raw = await AsyncStorage.getItem(SETTINGS_KEY);
  if (!raw) return null;
  return JSON.parse(raw) as TimerSettings;
}
