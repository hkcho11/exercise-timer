// src/screens/MainScreen.tsx
import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, SafeAreaView } from 'react-native';
import { useTimer } from '../hooks/useTimer';
import { useSoundAlert } from '../hooks/useSoundAlert';
import { DrumRollPicker } from '../components/DrumRollPicker';
import { TimerDisplay } from '../components/TimerDisplay';
import { ControlButtons } from '../components/ControlButtons';
import { saveSettings, loadSettings } from '../utils/storage';
import { TimerSettings, DEFAULT_SETTINGS } from '../types';

const EXERCISE_VALUES = Array.from({ length: 359 }, (_, i) => (i + 1) * 10); // 10..3590
const REST_VALUES = Array.from({ length: 360 }, (_, i) => i * 10);           // 0..3590
const ROUND_VALUES = Array.from({ length: 20 }, (_, i) => i + 1);            // 1..20

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

type ActivePicker = 'exercise' | 'rest' | 'rounds' | null;

interface MainScreenProps {
  onToggleRef?: React.MutableRefObject<(() => void) | null>;
}

export function MainScreen({ onToggleRef }: MainScreenProps) {
  const [localSettings, setLocalSettings] = useState<TimerSettings>(DEFAULT_SETTINGS);
  const [activePicker, setActivePicker] = useState<ActivePicker>(null);

  const { playWarning, playComplete } = useSoundAlert();
  const { phase, currentRound, timeRemaining, isPaused, start, togglePause, stop, updateSettings } = useTimer(
    playWarning,
    playComplete,
  );

  useEffect(() => {
    loadSettings().then((saved) => {
      if (saved) {
        setLocalSettings(saved);
        updateSettings(saved);
      }
    });
  }, [updateSettings]);

  // Expose togglePause via ref for Back Tap (Task 9)
  useEffect(() => {
    if (onToggleRef) {
      onToggleRef.current = togglePause;
    }
  }, [onToggleRef, togglePause]);

  const handleSettingChange = useCallback(
    (key: keyof TimerSettings, value: number) => {
      const next = { ...localSettings, [key]: value };
      setLocalSettings(next);
      updateSettings(next);
      saveSettings(next);
    },
    [localSettings, updateSettings],
  );

  const handleStart = useCallback(() => {
    setActivePicker(null);
    start();
  }, [start]);

  const isRunning = phase !== 'IDLE';

  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title}>운동 타이머</Text>

      {!isRunning ? (
        <Pressable style={styles.settingsContainer} onPress={() => setActivePicker(null)}>
          <DrumRollPicker
            label="운동 시간"
            values={EXERCISE_VALUES}
            selectedValue={localSettings.exerciseTime}
            onValueChange={(v) => handleSettingChange('exerciseTime', v)}
            formatValue={formatTime}
            visible={activePicker === 'exercise'}
            onClose={() => setActivePicker(activePicker === 'exercise' ? null : 'exercise')}
          />
          <DrumRollPicker
            label="라운드 수"
            values={ROUND_VALUES}
            selectedValue={localSettings.rounds}
            onValueChange={(v) => handleSettingChange('rounds', v)}
            formatValue={(v) => `${v} 회`}
            visible={activePicker === 'rounds'}
            onClose={() => setActivePicker(activePicker === 'rounds' ? null : 'rounds')}
          />
          <DrumRollPicker
            label="쉬는 시간"
            values={REST_VALUES}
            selectedValue={localSettings.restTime}
            onValueChange={(v) => handleSettingChange('restTime', v)}
            formatValue={formatTime}
            visible={activePicker === 'rest'}
            onClose={() => setActivePicker(activePicker === 'rest' ? null : 'rest')}
          />
        </Pressable>
      ) : (
        <TimerDisplay
          phase={phase}
          timeRemaining={timeRemaining}
          currentRound={currentRound}
          totalRounds={localSettings.rounds}
        />
      )}

      <ControlButtons
        phase={phase}
        isPaused={isPaused}
        onStart={handleStart}
        onTogglePause={togglePause}
        onStop={stop}
        onConfirmDone={stop}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#000' },
  title: { fontSize: 20, fontWeight: '600', color: '#fff', textAlign: 'center', paddingTop: 16, paddingBottom: 8 },
  settingsContainer: { flex: 1, paddingHorizontal: 28, paddingTop: 24 },
});
