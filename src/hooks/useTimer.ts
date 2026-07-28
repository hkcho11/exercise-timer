// src/hooks/useTimer.ts
import { useState, useRef, useEffect, useCallback } from 'react';
import { TimerPhase, TimerSettings, DEFAULT_SETTINGS } from '../types';

export interface UseTimerReturn {
  phase: TimerPhase;
  currentRound: number;
  currentExercise: number;
  timeRemaining: number;
  isPaused: boolean;
  settings: TimerSettings;
  updateSettings: (s: TimerSettings) => void;
  start: () => void;
  togglePause: () => void;
  stop: () => void;
}

export function useTimer(
  onWarning: () => void,
  onComplete: () => void,
  onFinish: () => void,
): UseTimerReturn {
  const [settings, setSettings] = useState<TimerSettings>(DEFAULT_SETTINGS);
  const [phase, setPhase] = useState<TimerPhase>('IDLE');
  const [currentRound, setCurrentRound] = useState(1);
  const [currentExercise, setCurrentExercise] = useState(1);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [startCount, setStartCount] = useState(0);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const warningFiredRef = useRef(false);
  // Store mutable values accessible inside the interval callback
  const stateRef = useRef({ phase, currentRound, currentExercise, settings });

  useEffect(() => {
    stateRef.current = { phase, currentRound, currentExercise, settings };
  }, [phase, currentRound, currentExercise, settings]);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startPhase = useCallback(
    (newPhase: 'EXERCISE' | 'EXERCISE_REST' | 'ROUND_REST', duration: number) => {
      warningFiredRef.current = false;
      setPhase(newPhase);
      setTimeRemaining(duration);
      setStartCount(c => c + 1);
    },
    [],
  );

  const advancePhase = useCallback(
    (
      finishedPhase: TimerPhase,
      round: number,
      exercise: number,
      currentSettings: TimerSettings,
    ) => {
      if (finishedPhase === 'EXERCISE') {
        if (exercise < currentSettings.exerciseCount) {
          onComplete();
          if (currentSettings.restTime > 0) {
            startPhase('EXERCISE_REST', currentSettings.restTime);
          } else {
            setCurrentExercise(exercise + 1);
            startPhase('EXERCISE', currentSettings.exerciseTime);
          }
        } else if (round < currentSettings.rounds) {
          onComplete();
          if (currentSettings.roundRestTime > 0) {
            startPhase('ROUND_REST', currentSettings.roundRestTime);
          } else {
            setCurrentRound(round + 1);
            setCurrentExercise(1);
            startPhase('EXERCISE', currentSettings.exerciseTime);
          }
        } else {
          setPhase('DONE');
          clearTimer();
          onFinish();
        }
      } else if (finishedPhase === 'EXERCISE_REST') {
        onComplete();
        setCurrentExercise(exercise + 1);
        startPhase('EXERCISE', currentSettings.exerciseTime);
      } else if (finishedPhase === 'ROUND_REST') {
        onComplete();
        setCurrentRound(round + 1);
        setCurrentExercise(1);
        startPhase('EXERCISE', currentSettings.exerciseTime);
      }
    },
    [onComplete, onFinish, startPhase, clearTimer],
  );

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
          const {
            phase: p,
            currentRound: r,
            currentExercise: e,
            settings: s,
          } = stateRef.current;
          advancePhase(p, r, e, s);
          return 0;
        }

        return next;
      });
    }, 1000);

    return clearTimer;
  }, [phase, isPaused, startCount, onWarning, advancePhase, clearTimer]);

  const start = useCallback(() => {
    setCurrentRound(1);
    setCurrentExercise(1);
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
    setCurrentExercise(1);
    setTimeRemaining(0);
    setIsPaused(false);
  }, [clearTimer]);

  const updateSettings = useCallback((s: TimerSettings) => {
    setSettings(s);
  }, []);

  return {
    phase,
    currentRound,
    currentExercise,
    timeRemaining,
    isPaused,
    settings,
    updateSettings,
    start,
    togglePause,
    stop,
  };
}
