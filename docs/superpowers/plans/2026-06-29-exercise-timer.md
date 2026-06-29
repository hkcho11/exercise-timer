# Exercise Timer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** iPhone용 운동 타이머 앱을 React Native + Expo로 구현한다. 운동 시간/라운드/쉬는 시간을 한 화면에서 설정하고, 5초 전 경고음과 종료음으로 알림을 제공한다.

**Architecture:** 단일 MainScreen 안에서 IDLE→EXERCISE→REST→DONE 상태 머신이 동작한다. useTimer 훅이 타이머 로직을 담당하고, useSoundAlert 훅이 소리를 관리한다. 설정값은 AsyncStorage에 영구 저장된다.

**Tech Stack:** React Native, Expo SDK (Managed Workflow), TypeScript, expo-av, @react-native-picker/picker, @react-native-async-storage/async-storage, expo-haptics, expo-linking, jest-expo, @testing-library/react-native

## Global Constraints

- Expo Managed Workflow — `expo install` 로만 패키지 추가 (npx expo install)
- TypeScript strict mode
- 모든 시간 단위는 **초(seconds)** 로 통일 — 컴포넌트에서만 MM:SS 문자열로 변환
- 운동 시간 범위: 10 ~ 3590초 (10초 단위)
- 쉬는 시간 범위: 0 ~ 3590초 (10초 단위, 0 = 쉬는 시간 없음)
- 라운드 범위: 1 ~ 20
- 5초 경고는 `timeRemaining === 5` 시점에 정확히 1회만 재생
- 백그라운드 오디오 활성화 필수 (`staysActiveInBackground: true`)

---

## 파일 맵

```
exercise-timer/
├── App.tsx                              [수정] 딥링크 핸들러 등록
├── app.json                             [수정] URL 스킴, EAS 설정
├── eas.json                             [생성] EAS Update 설정
├── src/
│   ├── types.ts                         [생성] 공용 타입 정의
│   ├── utils/
│   │   └── storage.ts                   [생성] AsyncStorage 래퍼
│   ├── hooks/
│   │   ├── useTimer.ts                  [생성] 상태 머신 + 카운트다운
│   │   └── useSoundAlert.ts             [생성] 소리 재생 관리
│   ├── components/
│   │   ├── DrumRollPicker.tsx           [생성] 시간/라운드 드럼롤 피커
│   │   ├── TimerDisplay.tsx             [생성] 타이머 숫자 + 상태 표시
│   │   └── ControlButtons.tsx          [생성] 시작/일시정지/종료 버튼
│   ├── screens/
│   │   └── MainScreen.tsx              [생성] 전체 화면 조립
│   └── assets/sounds/
│       ├── warning.mp3                  [추가] 5초 전 호루라기
│       └── complete.mp3                 [추가] 종료음
└── __tests__/
    ├── utils/storage.test.ts
    ├── hooks/useTimer.test.ts
    ├── hooks/useSoundAlert.test.ts
    ├── components/DrumRollPicker.test.tsx
    ├── components/TimerDisplay.test.tsx
    ├── components/ControlButtons.test.tsx
    └── screens/MainScreen.test.tsx
```

---

## Task 1: 프로젝트 초기화 및 의존성 설치

**Files:**
- Create: `src/types.ts`
- Create: `src/assets/sounds/warning.mp3`, `complete.mp3`
- Modify: `package.json` (의존성)

**Interfaces:**
- Produces:
  ```typescript
  // src/types.ts
  export type TimerPhase = 'IDLE' | 'EXERCISE' | 'REST' | 'DONE';

  export interface TimerSettings {
    exerciseTime: number; // seconds
    rounds: number;
    restTime: number; // seconds
  }

  export const DEFAULT_SETTINGS: TimerSettings = {
    exerciseTime: 180, // 3분
    rounds: 5,
    restTime: 60,     // 1분
  };
  ```

- [ ] **Step 1: Expo 프로젝트 초기화**

현재 디렉토리(`C:\_HK\workspace\exercise-timer`)에서 실행:
```bash
npx create-expo-app . --template blank-typescript
```
덮어쓸지 물으면 `y` 입력.

- [ ] **Step 2: 의존성 설치**

```bash
npx expo install expo-av expo-haptics expo-linking @react-native-async-storage/async-storage @react-native-picker/picker
npm install --save-dev @testing-library/react-native @types/jest
```

- [ ] **Step 3: jest 설정 확인**

`package.json`에 아래가 있는지 확인. 없으면 추가:
```json
{
  "jest": {
    "preset": "jest-expo",
    "setupFilesAfterFramework": ["@testing-library/react-native/extend-expect"],
    "transformIgnorePatterns": [
      "node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg)"
    ]
  }
}
```

- [ ] **Step 4: 소리 파일 추가**

`src/assets/sounds/` 디렉토리 생성 후 두 파일을 넣는다.

소리 파일 만드는 방법:
1. [Audacity](https://www.audacityteam.org/) 무료 설치
2. `warning.mp3`: Generate > Tone > Frequency 1000Hz, Duration 0.3s → Export as MP3
3. `complete.mp3`: Generate > Tone > Frequency 880Hz, Duration 0.8s → Export as MP3

또는 freesound.org 등에서 "whistle short" / "bell complete" 키워드로 Creative Commons 파일 다운로드.

- [ ] **Step 5: types.ts 생성**

```typescript
// src/types.ts
export type TimerPhase = 'IDLE' | 'EXERCISE' | 'REST' | 'DONE';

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
```

- [ ] **Step 6: 테스트 실행 확인**

```bash
npx jest --passWithNoTests
```
Expected: `Test Suites: 0 passed`

- [ ] **Step 7: 커밋**

```bash
git add .
git commit -m "feat: initialize Expo project with dependencies and types"
```

---

## Task 2: 스토리지 유틸리티

**Files:**
- Create: `src/utils/storage.ts`
- Create: `__tests__/utils/storage.test.ts`

**Interfaces:**
- Consumes: `TimerSettings` from `src/types.ts`
- Produces:
  ```typescript
  saveSettings(settings: TimerSettings): Promise<void>
  loadSettings(): Promise<TimerSettings | null>
  ```

- [ ] **Step 1: 테스트 파일 작성**

```typescript
// __tests__/utils/storage.test.ts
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
```

- [ ] **Step 2: 테스트 실패 확인**

```bash
npx jest __tests__/utils/storage.test.ts
```
Expected: FAIL (모듈 없음)

- [ ] **Step 3: 구현**

```typescript
// src/utils/storage.ts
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
```

- [ ] **Step 4: 테스트 통과 확인**

```bash
npx jest __tests__/utils/storage.test.ts
```
Expected: PASS (3 tests)

- [ ] **Step 5: 커밋**

```bash
git add src/utils/storage.ts __tests__/utils/storage.test.ts
git commit -m "feat: add settings persistence with AsyncStorage"
```

---

## Task 3: useSoundAlert 훅

**Files:**
- Create: `src/hooks/useSoundAlert.ts`
- Create: `__tests__/hooks/useSoundAlert.test.ts`

**Interfaces:**
- Produces:
  ```typescript
  interface UseSoundAlertReturn {
    playWarning: () => Promise<void>;
    playComplete: () => Promise<void>;
  }
  useSoundAlert(): UseSoundAlertReturn
  ```

- [ ] **Step 1: expo-av 목 파일 생성**

```typescript
// __mocks__/expo-av.ts
export const Audio = {
  setAudioModeAsync: jest.fn().mockResolvedValue(undefined),
  Sound: {
    createAsync: jest.fn().mockResolvedValue({
      sound: {
        playAsync: jest.fn().mockResolvedValue(undefined),
        unloadAsync: jest.fn().mockResolvedValue(undefined),
        setPositionAsync: jest.fn().mockResolvedValue(undefined),
      },
    }),
  },
};
```

- [ ] **Step 2: 테스트 파일 작성**

```typescript
// __tests__/hooks/useSoundAlert.test.ts
import { renderHook, act } from '@testing-library/react-native';
import { Audio } from 'expo-av';
import { useSoundAlert } from '../../src/hooks/useSoundAlert';

jest.mock('expo-av');

describe('useSoundAlert', () => {
  it('playWarning calls sound playAsync', async () => {
    const { result } = renderHook(() => useSoundAlert());
    await act(async () => {
      await result.current.playWarning();
    });
    const mockSound = (await (Audio.Sound.createAsync as jest.Mock).mock.results[0]?.value)?.sound;
    expect(mockSound?.playAsync).toHaveBeenCalled();
  });

  it('playComplete calls sound playAsync', async () => {
    const { result } = renderHook(() => useSoundAlert());
    await act(async () => {
      await result.current.playComplete();
    });
    const mockSound = (await (Audio.Sound.createAsync as jest.Mock).mock.results[0]?.value)?.sound;
    expect(mockSound?.playAsync).toHaveBeenCalled();
  });
});
```

- [ ] **Step 3: 테스트 실패 확인**

```bash
npx jest __tests__/hooks/useSoundAlert.test.ts
```
Expected: FAIL

- [ ] **Step 4: 구현**

```typescript
// src/hooks/useSoundAlert.ts
import { useEffect, useRef, useCallback } from 'react';
import { Audio } from 'expo-av';

const WARNING_SOUND = require('../assets/sounds/warning.mp3');
const COMPLETE_SOUND = require('../assets/sounds/complete.mp3');

export function useSoundAlert() {
  const audioConfigured = useRef(false);

  useEffect(() => {
    if (!audioConfigured.current) {
      Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: false,
        playThroughEarpieceAndroid: false,
      });
      audioConfigured.current = true;
    }
  }, []);

  const playSound = useCallback(async (source: object): Promise<void> => {
    const { sound } = await Audio.Sound.createAsync(source);
    sound.setOnPlaybackStatusUpdate((status) => {
      if ('didJustFinish' in status && status.didJustFinish) {
        sound.unloadAsync();
      }
    });
    await sound.playAsync();
  }, []);

  const playWarning = useCallback(() => playSound(WARNING_SOUND), [playSound]);
  const playComplete = useCallback(() => playSound(COMPLETE_SOUND), [playSound]);

  return { playWarning, playComplete };
}
```

- [ ] **Step 5: 테스트 통과 확인**

```bash
npx jest __tests__/hooks/useSoundAlert.test.ts
```
Expected: PASS

- [ ] **Step 6: 커밋**

```bash
git add src/hooks/useSoundAlert.ts __tests__/hooks/useSoundAlert.test.ts __mocks__/expo-av.ts
git commit -m "feat: add sound alert hook with background audio support"
```

---

## Task 4: useTimer 훅 (핵심 상태 머신)

**Files:**
- Create: `src/hooks/useTimer.ts`
- Create: `__tests__/hooks/useTimer.test.ts`

**Interfaces:**
- Consumes: `TimerPhase`, `TimerSettings` from `src/types.ts`
- Produces:
  ```typescript
  interface UseTimerReturn {
    phase: TimerPhase;
    currentRound: number;
    timeRemaining: number;
    isPaused: boolean;
    settings: TimerSettings;
    updateSettings: (s: TimerSettings) => void;
    start: () => void;
    togglePause: () => void;
    stop: () => void;
  }
  useSoundAlert 콜백을 주입받음:
  useTimer(onWarning: () => void, onComplete: () => void): UseTimerReturn
  ```

- [ ] **Step 1: 테스트 파일 작성**

```typescript
// __tests__/hooks/useTimer.test.ts
import { renderHook, act } from '@testing-library/react-native';
import { useTimer } from '../../src/hooks/useTimer';

jest.useFakeTimers();

describe('useTimer', () => {
  const onWarning = jest.fn();
  const onComplete = jest.fn();

  beforeEach(() => jest.clearAllMocks());

  it('starts in IDLE phase', () => {
    const { result } = renderHook(() => useTimer(onWarning, onComplete));
    expect(result.current.phase).toBe('IDLE');
  });

  it('transitions to EXERCISE on start', () => {
    const { result } = renderHook(() => useTimer(onWarning, onComplete));
    act(() => result.current.start());
    expect(result.current.phase).toBe('EXERCISE');
  });

  it('counts down timeRemaining each second', () => {
    const { result } = renderHook(() => useTimer(onWarning, onComplete));
    act(() => result.current.start());
    const initial = result.current.timeRemaining;
    act(() => jest.advanceTimersByTime(1000));
    expect(result.current.timeRemaining).toBe(initial - 1);
  });

  it('calls onWarning when timeRemaining reaches 5', () => {
    const { result } = renderHook(() => useTimer(onWarning, onComplete));
    act(() => result.current.start());
    const remaining = result.current.timeRemaining;
    act(() => jest.advanceTimersByTime((remaining - 5) * 1000));
    expect(onWarning).toHaveBeenCalledTimes(1);
  });

  it('does not call onWarning twice when resuming after warning', () => {
    const { result } = renderHook(() => useTimer(onWarning, onComplete));
    act(() => result.current.start());
    const remaining = result.current.timeRemaining;
    act(() => jest.advanceTimersByTime((remaining - 5) * 1000));
    act(() => result.current.togglePause());
    act(() => result.current.togglePause());
    expect(onWarning).toHaveBeenCalledTimes(1);
  });

  it('transitions EXERCISE → REST when restTime > 0', () => {
    const { result } = renderHook(() => useTimer(onWarning, onComplete));
    act(() => result.current.start());
    const remaining = result.current.timeRemaining;
    act(() => jest.advanceTimersByTime(remaining * 1000));
    expect(result.current.phase).toBe('REST');
    expect(result.current.currentRound).toBe(1);
  });

  it('transitions EXERCISE → next EXERCISE when restTime is 0', () => {
    const { result } = renderHook(() => useTimer(onWarning, onComplete));
    act(() => result.current.updateSettings({ exerciseTime: 10, rounds: 3, restTime: 0 }));
    act(() => result.current.start());
    act(() => jest.advanceTimersByTime(10 * 1000));
    expect(result.current.phase).toBe('EXERCISE');
    expect(result.current.currentRound).toBe(2);
  });

  it('transitions to DONE after all rounds', () => {
    const { result } = renderHook(() => useTimer(onWarning, onComplete));
    act(() => result.current.updateSettings({ exerciseTime: 10, rounds: 1, restTime: 0 }));
    act(() => result.current.start());
    act(() => jest.advanceTimersByTime(10 * 1000));
    expect(result.current.phase).toBe('DONE');
  });

  it('stop resets to IDLE', () => {
    const { result } = renderHook(() => useTimer(onWarning, onComplete));
    act(() => result.current.start());
    act(() => result.current.stop());
    expect(result.current.phase).toBe('IDLE');
    expect(result.current.currentRound).toBe(1);
  });

  it('togglePause pauses and resumes', () => {
    const { result } = renderHook(() => useTimer(onWarning, onComplete));
    act(() => result.current.start());
    act(() => result.current.togglePause());
    expect(result.current.isPaused).toBe(true);
    act(() => result.current.togglePause());
    expect(result.current.isPaused).toBe(false);
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

```bash
npx jest __tests__/hooks/useTimer.test.ts
```
Expected: FAIL

- [ ] **Step 3: 구현**

```typescript
// src/hooks/useTimer.ts
import { useState, useRef, useEffect, useCallback } from 'react';
import { TimerPhase, TimerSettings, DEFAULT_SETTINGS } from '../types';

export function useTimer(
  onWarning: () => void,
  onComplete: () => void,
) {
  const [settings, setSettings] = useState<TimerSettings>(DEFAULT_SETTINGS);
  const [phase, setPhase] = useState<TimerPhase>('IDLE');
  const [currentRound, setCurrentRound] = useState(1);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const warningFiredRef = useRef(false);
  // Store mutable values accessible inside the interval callback
  const stateRef = useRef({ phase, currentRound, settings, isPaused });

  useEffect(() => {
    stateRef.current = { phase, currentRound, settings, isPaused };
  }, [phase, currentRound, settings, isPaused]);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startPhase = useCallback(
    (newPhase: 'EXERCISE' | 'REST', duration: number) => {
      warningFiredRef.current = false;
      setPhase(newPhase);
      setTimeRemaining(duration);
    },
    [],
  );

  const advancePhase = useCallback(
    (finishedPhase: TimerPhase, round: number, currentSettings: TimerSettings) => {
      onComplete();
      if (finishedPhase === 'EXERCISE') {
        if (round < currentSettings.rounds) {
          if (currentSettings.restTime > 0) {
            setCurrentRound(round); // round increments after REST
            startPhase('REST', currentSettings.restTime);
          } else {
            setCurrentRound(round + 1);
            startPhase('EXERCISE', currentSettings.exerciseTime);
          }
        } else {
          setPhase('DONE');
          clearTimer();
        }
      } else {
        // REST finished
        setCurrentRound(round + 1);
        startPhase('EXERCISE', currentSettings.exerciseTime);
      }
    },
    [onComplete, startPhase, clearTimer],
  );

  // Tick every 500ms for responsiveness, but only update display when seconds change
  useEffect(() => {
    if (phase === 'IDLE' || phase === 'DONE' || isPaused) return;

    intervalRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        const next = prev - 1;

        if (next === 5 && !warningFiredRef.current) {
          warningFiredRef.current = true;
          onWarning();
        }

        if (next <= 0) {
          clearTimer();
          const { phase: p, currentRound: r, settings: s } = stateRef.current;
          advancePhase(p, r, s);
          return 0;
        }

        return next;
      });
    }, 1000);

    return clearTimer;
  }, [phase, isPaused, onWarning, advancePhase, clearTimer]);

  const start = useCallback(() => {
    setCurrentRound(1);
    startPhase('EXERCISE', settings.exerciseTime);
    setIsPaused(false);
  }, [settings.exerciseTime, startPhase]);

  const togglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  const stop = useCallback(() => {
    clearTimer();
    setPhase('IDLE');
    setCurrentRound(1);
    setTimeRemaining(0);
    setIsPaused(false);
  }, [clearTimer]);

  const updateSettings = useCallback((s: TimerSettings) => {
    setSettings(s);
  }, []);

  return {
    phase,
    currentRound,
    timeRemaining,
    isPaused,
    settings,
    updateSettings,
    start,
    togglePause,
    stop,
  };
}
```

- [ ] **Step 4: 테스트 통과 확인**

```bash
npx jest __tests__/hooks/useTimer.test.ts
```
Expected: PASS (9 tests)

- [ ] **Step 5: 커밋**

```bash
git add src/hooks/useTimer.ts __tests__/hooks/useTimer.test.ts
git commit -m "feat: add timer state machine hook with countdown and phase transitions"
```

---

## Task 5: DrumRollPicker 컴포넌트

**Files:**
- Create: `src/components/DrumRollPicker.tsx`
- Create: `__tests__/components/DrumRollPicker.test.tsx`

**Interfaces:**
- Produces:
  ```typescript
  interface DrumRollPickerProps {
    values: number[];
    selectedValue: number;
    onValueChange: (value: number) => void;
    formatValue: (value: number) => string;
    visible: boolean;
    onClose: () => void;
    label: string;
  }
  ```

- [ ] **Step 1: @react-native-picker/picker 목 설정**

`package.json`의 jest 설정에 moduleNameMapper 추가:
```json
{
  "jest": {
    "moduleNameMapper": {
      "@react-native-picker/picker": "<rootDir>/__mocks__/@react-native-picker/picker.tsx"
    }
  }
}
```

목 파일 생성:
```typescript
// __mocks__/@react-native-picker/picker.tsx
import React from 'react';
import { View } from 'react-native';

export const Picker = ({ children, onValueChange, selectedValue, testID }: any) => (
  <View testID={testID}>{children}</View>
);
Picker.Item = ({ label, value }: any) => null;
```

- [ ] **Step 2: 테스트 파일 작성**

```typescript
// __tests__/components/DrumRollPicker.test.tsx
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { DrumRollPicker } from '../../src/components/DrumRollPicker';

const values = [60, 120, 180];
const formatValue = (v: number) => {
  const m = Math.floor(v / 60);
  const s = v % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

describe('DrumRollPicker', () => {
  it('renders label', () => {
    const { getByText } = render(
      <DrumRollPicker
        values={values}
        selectedValue={180}
        onValueChange={jest.fn()}
        formatValue={formatValue}
        visible={true}
        onClose={jest.fn()}
        label="운동 시간"
      />
    );
    expect(getByText('운동 시간')).toBeTruthy();
  });

  it('does not render picker when visible is false', () => {
    const { queryByTestId } = render(
      <DrumRollPicker
        values={values}
        selectedValue={180}
        onValueChange={jest.fn()}
        formatValue={formatValue}
        visible={false}
        onClose={jest.fn()}
        label="운동 시간"
      />
    );
    expect(queryByTestId('drum-picker')).toBeNull();
  });

  it('renders picker when visible is true', () => {
    const { getByTestId } = render(
      <DrumRollPicker
        values={values}
        selectedValue={180}
        onValueChange={jest.fn()}
        formatValue={formatValue}
        visible={true}
        onClose={jest.fn()}
        label="운동 시간"
      />
    );
    expect(getByTestId('drum-picker')).toBeTruthy();
  });
});
```

- [ ] **Step 3: 테스트 실패 확인**

```bash
npx jest __tests__/components/DrumRollPicker.test.tsx
```
Expected: FAIL

- [ ] **Step 4: 구현**

```typescript
// src/components/DrumRollPicker.tsx
import React from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { Picker } from '@react-native-picker/picker';

interface DrumRollPickerProps {
  values: number[];
  selectedValue: number;
  onValueChange: (value: number) => void;
  formatValue: (value: number) => string;
  visible: boolean;
  onClose: () => void;
  label: string;
}

export function DrumRollPicker({
  values,
  selectedValue,
  onValueChange,
  formatValue,
  visible,
  onClose,
  label,
}: DrumRollPickerProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity onPress={onClose} style={styles.valueButton}>
        <Text style={styles.valueText}>{formatValue(selectedValue)}</Text>
      </TouchableOpacity>
      {visible && (
        <Picker
          testID="drum-picker"
          selectedValue={selectedValue}
          onValueChange={(v) => onValueChange(Number(v))}
          style={styles.picker}
        >
          {values.map((v) => (
            <Picker.Item key={v} label={formatValue(v)} value={v} />
          ))}
        </Picker>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginVertical: 12 },
  label: { fontSize: 14, color: '#888', marginBottom: 4 },
  valueButton: { paddingVertical: 8 },
  valueText: { fontSize: 32, fontWeight: '600', color: '#fff' },
  picker: { backgroundColor: '#1c1c1e', color: '#fff' },
});
```

- [ ] **Step 5: 테스트 통과 확인**

```bash
npx jest __tests__/components/DrumRollPicker.test.tsx
```
Expected: PASS (3 tests)

- [ ] **Step 6: 커밋**

```bash
git add src/components/DrumRollPicker.tsx __tests__/components/DrumRollPicker.test.tsx __mocks__/@react-native-picker/picker.tsx
git commit -m "feat: add DrumRollPicker component with iOS native picker"
```

---

## Task 6: TimerDisplay 컴포넌트

**Files:**
- Create: `src/components/TimerDisplay.tsx`
- Create: `__tests__/components/TimerDisplay.test.tsx`

**Interfaces:**
- Consumes: `TimerPhase` from `src/types.ts`
- Produces:
  ```typescript
  interface TimerDisplayProps {
    phase: TimerPhase;
    timeRemaining: number; // seconds
    currentRound: number;
    totalRounds: number;
  }
  ```

- [ ] **Step 1: 테스트 파일 작성**

```typescript
// __tests__/components/TimerDisplay.test.tsx
import React from 'react';
import { render } from '@testing-library/react-native';
import { TimerDisplay } from '../../src/components/TimerDisplay';

describe('TimerDisplay', () => {
  it('formats time as MM:SS', () => {
    const { getByText } = render(
      <TimerDisplay phase="EXERCISE" timeRemaining={154} currentRound={2} totalRounds={5} />
    );
    expect(getByText('02:34')).toBeTruthy();
  });

  it('shows round info during EXERCISE', () => {
    const { getByText } = render(
      <TimerDisplay phase="EXERCISE" timeRemaining={60} currentRound={3} totalRounds={5} />
    );
    expect(getByText('ROUND 3 / 5')).toBeTruthy();
  });

  it('shows 운동 중 label during EXERCISE', () => {
    const { getByText } = render(
      <TimerDisplay phase="EXERCISE" timeRemaining={60} currentRound={1} totalRounds={5} />
    );
    expect(getByText('운동 중')).toBeTruthy();
  });

  it('shows 쉬는 시간 label during REST', () => {
    const { getByText } = render(
      <TimerDisplay phase="REST" timeRemaining={30} currentRound={1} totalRounds={5} />
    );
    expect(getByText('쉬는 시간')).toBeTruthy();
  });

  it('shows 운동 완료 during DONE', () => {
    const { getByText } = render(
      <TimerDisplay phase="DONE" timeRemaining={0} currentRound={5} totalRounds={5} />
    );
    expect(getByText('운동 완료!')).toBeTruthy();
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

```bash
npx jest __tests__/components/TimerDisplay.test.tsx
```
Expected: FAIL

- [ ] **Step 3: 구현**

```typescript
// src/components/TimerDisplay.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TimerPhase } from '../types';

interface TimerDisplayProps {
  phase: TimerPhase;
  timeRemaining: number;
  currentRound: number;
  totalRounds: number;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function TimerDisplay({ phase, timeRemaining, currentRound, totalRounds }: TimerDisplayProps) {
  if (phase === 'DONE') {
    return (
      <View style={styles.container}>
        <Text style={styles.doneText}>운동 완료!</Text>
        <Text style={styles.doneSubText}>총 {totalRounds} 라운드 완료</Text>
      </View>
    );
  }

  if (phase === 'IDLE') return null;

  const phaseLabel = phase === 'EXERCISE' ? '운동 중' : '쉬는 시간';
  const phaseColor = phase === 'EXERCISE' ? '#ff3b30' : '#ffd60a';

  return (
    <View style={styles.container}>
      <Text style={styles.roundText}>ROUND {currentRound} / {totalRounds}</Text>
      <Text style={[styles.phaseLabel, { color: phaseColor }]}>{phaseLabel}</Text>
      <Text style={styles.timeText}>{formatTime(timeRemaining)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  roundText: { fontSize: 18, color: '#aaa', marginBottom: 8 },
  phaseLabel: { fontSize: 22, fontWeight: '600', marginBottom: 16 },
  timeText: { fontSize: 80, fontWeight: '700', color: '#fff', fontVariant: ['tabular-nums'] },
  doneText: { fontSize: 36, fontWeight: '700', color: '#30d158', marginBottom: 8 },
  doneSubText: { fontSize: 18, color: '#aaa' },
});
```

- [ ] **Step 4: 테스트 통과 확인**

```bash
npx jest __tests__/components/TimerDisplay.test.tsx
```
Expected: PASS (5 tests)

- [ ] **Step 5: 커밋**

```bash
git add src/components/TimerDisplay.tsx __tests__/components/TimerDisplay.test.tsx
git commit -m "feat: add TimerDisplay component with phase labels and MM:SS format"
```

---

## Task 7: ControlButtons 컴포넌트

**Files:**
- Create: `src/components/ControlButtons.tsx`
- Create: `__tests__/components/ControlButtons.test.tsx`

**Interfaces:**
- Consumes: `TimerPhase` from `src/types.ts`
- Produces:
  ```typescript
  interface ControlButtonsProps {
    phase: TimerPhase;
    isPaused: boolean;
    onStart: () => void;
    onTogglePause: () => void;
    onStop: () => void;
    onConfirmDone: () => void;
  }
  ```

- [ ] **Step 1: 테스트 파일 작성**

```typescript
// __tests__/components/ControlButtons.test.tsx
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ControlButtons } from '../../src/components/ControlButtons';

describe('ControlButtons', () => {
  it('shows 시작 button in IDLE phase', () => {
    const { getByText } = render(
      <ControlButtons phase="IDLE" isPaused={false} onStart={jest.fn()} onTogglePause={jest.fn()} onStop={jest.fn()} onConfirmDone={jest.fn()} />
    );
    expect(getByText('시작')).toBeTruthy();
  });

  it('calls onStart when 시작 is pressed', () => {
    const onStart = jest.fn();
    const { getByText } = render(
      <ControlButtons phase="IDLE" isPaused={false} onStart={onStart} onTogglePause={jest.fn()} onStop={jest.fn()} onConfirmDone={jest.fn()} />
    );
    fireEvent.press(getByText('시작'));
    expect(onStart).toHaveBeenCalledTimes(1);
  });

  it('shows 일시정지 and 종료 in EXERCISE phase', () => {
    const { getByText } = render(
      <ControlButtons phase="EXERCISE" isPaused={false} onStart={jest.fn()} onTogglePause={jest.fn()} onStop={jest.fn()} onConfirmDone={jest.fn()} />
    );
    expect(getByText('일시정지')).toBeTruthy();
    expect(getByText('종료')).toBeTruthy();
  });

  it('shows 재개 when paused', () => {
    const { getByText } = render(
      <ControlButtons phase="EXERCISE" isPaused={true} onStart={jest.fn()} onTogglePause={jest.fn()} onStop={jest.fn()} onConfirmDone={jest.fn()} />
    );
    expect(getByText('재개')).toBeTruthy();
  });

  it('shows 확인 button in DONE phase', () => {
    const { getByText } = render(
      <ControlButtons phase="DONE" isPaused={false} onStart={jest.fn()} onTogglePause={jest.fn()} onStop={jest.fn()} onConfirmDone={jest.fn()} />
    );
    expect(getByText('확인')).toBeTruthy();
  });

  it('calls onStop when 종료 is pressed', () => {
    const onStop = jest.fn();
    const { getByText } = render(
      <ControlButtons phase="EXERCISE" isPaused={false} onStart={jest.fn()} onTogglePause={jest.fn()} onStop={onStop} onConfirmDone={jest.fn()} />
    );
    fireEvent.press(getByText('종료'));
    expect(onStop).toHaveBeenCalledTimes(1);
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

```bash
npx jest __tests__/components/ControlButtons.test.tsx
```
Expected: FAIL

- [ ] **Step 3: 구현**

```typescript
// src/components/ControlButtons.tsx
import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { TimerPhase } from '../types';

interface ControlButtonsProps {
  phase: TimerPhase;
  isPaused: boolean;
  onStart: () => void;
  onTogglePause: () => void;
  onStop: () => void;
  onConfirmDone: () => void;
}

export function ControlButtons({ phase, isPaused, onStart, onTogglePause, onStop, onConfirmDone }: ControlButtonsProps) {
  if (phase === 'IDLE') {
    return (
      <View style={styles.row}>
        <TouchableOpacity style={styles.primaryButton} onPress={onStart}>
          <Text style={styles.primaryText}>시작</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (phase === 'DONE') {
    return (
      <View style={styles.row}>
        <TouchableOpacity style={styles.primaryButton} onPress={onConfirmDone}>
          <Text style={styles.primaryText}>확인</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.row}>
      <TouchableOpacity style={styles.secondaryButton} onPress={onTogglePause}>
        <Text style={styles.secondaryText}>{isPaused ? '재개' : '일시정지'}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.stopButton} onPress={onStop}>
        <Text style={styles.stopText}>종료</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: 16, paddingVertical: 24 },
  primaryButton: { backgroundColor: '#0a84ff', paddingVertical: 16, paddingHorizontal: 48, borderRadius: 14 },
  primaryText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  secondaryButton: { backgroundColor: '#2c2c2e', paddingVertical: 16, paddingHorizontal: 32, borderRadius: 14 },
  secondaryText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  stopButton: { backgroundColor: '#2c2c2e', paddingVertical: 16, paddingHorizontal: 32, borderRadius: 14 },
  stopText: { color: '#ff3b30', fontSize: 16, fontWeight: '600' },
});
```

- [ ] **Step 4: 테스트 통과 확인**

```bash
npx jest __tests__/components/ControlButtons.test.tsx
```
Expected: PASS (6 tests)

- [ ] **Step 5: 커밋**

```bash
git add src/components/ControlButtons.tsx __tests__/components/ControlButtons.test.tsx
git commit -m "feat: add ControlButtons component with phase-aware button rendering"
```

---

## Task 8: MainScreen 통합

**Files:**
- Create: `src/screens/MainScreen.tsx`
- Create: `__tests__/screens/MainScreen.test.tsx`
- Modify: `App.tsx`

**Interfaces:**
- Consumes: 모든 이전 컴포넌트/훅
- Produces: 완성된 앱 화면

- [ ] **Step 1: 테스트 파일 작성**

```typescript
// __tests__/screens/MainScreen.test.tsx
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { MainScreen } from '../../src/screens/MainScreen';

jest.mock('expo-av');
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
jest.useFakeTimers();

describe('MainScreen', () => {
  it('renders settings in IDLE state', () => {
    const { getByText } = render(<MainScreen />);
    expect(getByText('운동 시간')).toBeTruthy();
    expect(getByText('라운드 수')).toBeTruthy();
    expect(getByText('쉬는 시간')).toBeTruthy();
    expect(getByText('시작')).toBeTruthy();
  });

  it('shows timer after pressing 시작', () => {
    const { getByText } = render(<MainScreen />);
    fireEvent.press(getByText('시작'));
    expect(getByText('운동 중')).toBeTruthy();
  });

  it('returns to IDLE after pressing 종료', () => {
    const { getByText } = render(<MainScreen />);
    fireEvent.press(getByText('시작'));
    fireEvent.press(getByText('종료'));
    expect(getByText('시작')).toBeTruthy();
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

```bash
npx jest __tests__/screens/MainScreen.test.tsx
```
Expected: FAIL

- [ ] **Step 3: MainScreen 구현**

```typescript
// src/screens/MainScreen.tsx
import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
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

export function MainScreen() {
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
  }, []);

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
        <View style={styles.settingsContainer}>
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
        </View>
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
```

- [ ] **Step 4: App.tsx 업데이트**

```typescript
// App.tsx
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { MainScreen } from './src/screens/MainScreen';

export default function App() {
  return (
    <>
      <StatusBar style="light" />
      <MainScreen />
    </>
  );
}
```

- [ ] **Step 5: 테스트 통과 확인**

```bash
npx jest __tests__/screens/MainScreen.test.tsx
```
Expected: PASS (3 tests)

- [ ] **Step 6: 전체 테스트 통과 확인**

```bash
npx jest
```
Expected: 모든 테스트 PASS

- [ ] **Step 7: 커밋**

```bash
git add src/screens/MainScreen.tsx App.tsx __tests__/screens/MainScreen.test.tsx
git commit -m "feat: assemble MainScreen with timer, settings, and sound integration"
```

---

## Task 9: Back Tap 딥링크 연동

**Files:**
- Modify: `app.json`
- Modify: `App.tsx`

**Interfaces:**
- 딥링크 스킴: `exercisetimer://toggle` → togglePause 호출

- [ ] **Step 1: app.json에 URL 스킴 추가**

`app.json`의 `expo` 섹션에 추가:
```json
{
  "expo": {
    "scheme": "exercisetimer",
    "ios": {
      "bundleIdentifier": "com.yourname.exercisetimer"
    }
  }
}
```

- [ ] **Step 2: App.tsx에 딥링크 핸들러 추가**

```typescript
// App.tsx
import React, { useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as Linking from 'expo-linking';
import { MainScreen } from './src/screens/MainScreen';

export default function App() {
  const toggleRef = useRef<(() => void) | null>(null);

  React.useEffect(() => {
    const subscription = Linking.addEventListener('url', ({ url }) => {
      if (url === 'exercisetimer://toggle' && toggleRef.current) {
        toggleRef.current();
      }
    });
    return () => subscription.remove();
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <MainScreen onToggleRef={toggleRef} />
    </>
  );
}
```

- [ ] **Step 3: MainScreen에 onToggleRef prop 추가**

`src/screens/MainScreen.tsx`의 props와 useEffect 부분 수정:
```typescript
interface MainScreenProps {
  onToggleRef?: React.MutableRefObject<(() => void) | null>;
}

export function MainScreen({ onToggleRef }: MainScreenProps) {
  // ... 기존 코드 ...
  
  // useEffect 안에 추가:
  useEffect(() => {
    if (onToggleRef) {
      onToggleRef.current = togglePause;
    }
  }, [togglePause, onToggleRef]);
  
  // 나머지 동일
}
```

- [ ] **Step 4: iPhone Back Tap 설정 안내**

앱 실행 후 iPhone에서:
1. 설정 > 손쉬운 사용 > 터치 > 뒤로 탭
2. 이중 탭 또는 삼중 탭 선택
3. 단축어 > "URL 열기" 추가 → `exercisetimer://toggle` 입력

- [ ] **Step 5: 커밋**

```bash
git add app.json App.tsx src/screens/MainScreen.tsx
git commit -m "feat: add Back Tap deep link for pause/resume toggle"
```

---

## Task 10: EAS Update 배포 설정

**Files:**
- Create: `eas.json`

- [ ] **Step 1: EAS CLI 설치 및 로그인**

```bash
npm install -g eas-cli
eas login
```
Expo 계정이 없으면 https://expo.dev 에서 무료 가입.

- [ ] **Step 2: eas.json 생성**

```json
{
  "cli": {
    "version": ">= 5.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    }
  },
  "update": {
    "channel": "production"
  }
}
```

- [ ] **Step 3: 프로젝트 EAS 초기화**

```bash
eas update:configure
```

- [ ] **Step 4: 첫 배포**

```bash
eas update --branch production --message "initial release"
```

배포 완료 후 출력되는 URL 또는 QR 코드를 iPhone의 Expo Go 앱으로 스캔.

- [ ] **Step 5: 최종 커밋**

```bash
git add eas.json app.json
git commit -m "feat: configure EAS Update for production deployment"
```

---

## 전체 테스트 확인

```bash
npx jest --coverage
```

Expected: 모든 테스트 PASS, coverage 주요 파일 80%+
