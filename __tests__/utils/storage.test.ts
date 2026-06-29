import AsyncStorage from '@react-native-async-storage/async-storage';
import { saveSettings, loadSettings } from '../../src/utils/storage';
import { TimerSettings } from '../../src/types';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

const mockSettings: TimerSettings = {
  exerciseTime: 180,
  rounds: 5,
  restTime: 60,
};

describe('storage', () => {
  beforeEach(() => AsyncStorage.clear());

  it('saves and loads settings', async () => {
    await saveSettings(mockSettings);
    const loaded = await loadSettings();
    expect(loaded).toEqual(mockSettings);
  });

  it('returns null when no settings saved', async () => {
    const loaded = await loadSettings();
    expect(loaded).toBeNull();
  });

  it('overwrites previous settings', async () => {
    await saveSettings(mockSettings);
    const updated = { ...mockSettings, rounds: 10 };
    await saveSettings(updated);
    const loaded = await loadSettings();
    expect(loaded?.rounds).toBe(10);
  });
});
