import { useEffect, useState } from 'react';
import { useTimer } from './hooks/useTimer';
import { useSoundAlert } from './hooks/useSoundAlert';
import { saveSettings, loadSettings, saveSoundStyle, loadSoundStyle } from './utils/storage';
import { TimerSettings, SoundStyle, SOUND_STYLE_LABELS } from './types';

const EXERCISE_VALUES = Array.from({ length: 359 }, (_, i) => (i + 1) * 10);
const REST_VALUES = [0, ...Array.from({ length: 719 }, (_, i) => (i + 1) * 5)];
const EXERCISE_COUNT_VALUES = Array.from({ length: 20 }, (_, i) => i + 1);
const ROUND_VALUES = Array.from({ length: 20 }, (_, i) => i + 1);
const SOUND_STYLES = Object.keys(SOUND_STYLE_LABELS) as SoundStyle[];

function fmt(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export default function App() {
  const [soundStyle, setSoundStyle] = useState<SoundStyle>(loadSoundStyle);

  const { playWarning, playComplete, playFinish, unlock } = useSoundAlert(soundStyle);
  const {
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
  } =
    useTimer(playWarning, playComplete, playFinish);

  useEffect(() => {
    const saved = loadSettings();
    if (saved) updateSettings(saved);
  }, [updateSettings]);

  function handleSettingChange(key: keyof TimerSettings, value: number) {
    const next = { ...settings, [key]: value };
    updateSettings(next);
    saveSettings(next);
  }

  function handleSoundStyleChange(s: SoundStyle) {
    setSoundStyle(s);
    saveSoundStyle(s);
  }

  // ── IDLE ──
  if (phase === 'IDLE') {
    return (
      <div className="app">
        <div className="settings">
          <div className="setting-row">
            <span className="setting-label">운동 시간</span>
            <select
              className="setting-select"
              value={settings.exerciseTime}
              onChange={e => handleSettingChange('exerciseTime', Number(e.target.value))}
            >
              {EXERCISE_VALUES.map(v => (
                <option key={v} value={v}>{fmt(v)}</option>
              ))}
            </select>
          </div>
          <div className="setting-row">
            <span className="setting-label">운동 개수</span>
            <select
              className="setting-select"
              value={settings.exerciseCount}
              onChange={e => handleSettingChange('exerciseCount', Number(e.target.value))}
            >
              {EXERCISE_COUNT_VALUES.map(v => (
                <option key={v} value={v}>{v}개</option>
              ))}
            </select>
          </div>
          <div className="setting-row">
            <span className="setting-label">운동 사이 휴식</span>
            <select
              className="setting-select"
              value={settings.restTime}
              onChange={e => handleSettingChange('restTime', Number(e.target.value))}
            >
              {REST_VALUES.map(v => (
                <option key={v} value={v}>{v === 0 ? '없음' : fmt(v)}</option>
              ))}
            </select>
          </div>
          <div className="setting-row">
            <span className="setting-label">라운드</span>
            <select
              className="setting-select"
              value={settings.rounds}
              onChange={e => handleSettingChange('rounds', Number(e.target.value))}
            >
              {ROUND_VALUES.map(v => (
                <option key={v} value={v}>{v}회</option>
              ))}
            </select>
          </div>
          <div className="setting-row">
            <span className="setting-label">라운드 사이 휴식</span>
            <select
              className="setting-select"
              value={settings.roundRestTime}
              onChange={e => handleSettingChange('roundRestTime', Number(e.target.value))}
            >
              {REST_VALUES.map(v => (
                <option key={v} value={v}>{v === 0 ? '없음' : fmt(v)}</option>
              ))}
            </select>
          </div>
          <div className="setting-row">
            <span className="setting-label">소리</span>
            <select
              className="setting-select"
              value={soundStyle}
              onChange={e => handleSoundStyleChange(e.target.value as SoundStyle)}
            >
              {SOUND_STYLES.map(s => (
                <option key={s} value={s}>{SOUND_STYLE_LABELS[s]}</option>
              ))}
            </select>
          </div>
          <div className="sound-preview-row">
            <button className="btn-preview-labeled" onClick={playWarning}>5초 카운트</button>
            <button className="btn-preview-labeled" onClick={playComplete}>종목·휴식 종료</button>
            <button className="btn-preview-labeled" onClick={playFinish}>전체 완료</button>
          </div>
        </div>
        <div className="controls">
          <button className="btn btn-primary" onClick={() => { unlock(); start(); }}>시작</button>
        </div>
      </div>
    );
  }

  // ── DONE ──
  if (phase === 'DONE') {
    return (
      <div className="app">
        <div className="timer">
          <div className="timer-phase">완료!</div>
          <div className="timer-time">🎉</div>
        </div>
        <div className="controls">
          <button className="btn btn-done" onClick={stop}>확인</button>
        </div>
      </div>
    );
  }

  // ── EXERCISE / REST ──
  const totalRemaining = (() => {
    const { rounds, exerciseCount, exerciseTime, restTime, roundRestTime } = settings;
    const fullRoundTime = exerciseCount * exerciseTime + (exerciseCount - 1) * restTime;
    const roundsAfterCurrent = rounds - currentRound;

    if (phase === 'EXERCISE') {
      const exercisesAfterCurrent = exerciseCount - currentExercise;
      return timeRemaining
        + exercisesAfterCurrent * (restTime + exerciseTime)
        + roundsAfterCurrent * (roundRestTime + fullRoundTime);
    }

    if (phase === 'EXERCISE_REST') {
      const exercisesRemaining = exerciseCount - currentExercise;
      return timeRemaining
        + exercisesRemaining * exerciseTime
        + Math.max(0, exercisesRemaining - 1) * restTime
        + roundsAfterCurrent * (roundRestTime + fullRoundTime);
    }

    return timeRemaining
      + roundsAfterCurrent * fullRoundTime
      + Math.max(0, roundsAfterCurrent - 1) * roundRestTime;
  })();

  const isRest = phase !== 'EXERCISE';
  const phaseLabel = phase === 'EXERCISE'
    ? '운동'
    : phase === 'EXERCISE_REST'
      ? '운동 사이 휴식'
      : '라운드 사이 휴식';

  return (
    <div className="app">
      <div className="timer">
        <div className="timer-round">
          라운드 {currentRound} / {settings.rounds}
        </div>
        <div className="timer-exercise">
          {phaseLabel} · {currentExercise} / {settings.exerciseCount}
        </div>
        <div className={`timer-time ${isRest ? 'timer-time--rest' : ''}`}>{fmt(timeRemaining)}</div>
        <div className="timer-total">전체 {fmt(totalRemaining)}</div>
      </div>
      <div className="controls">
        <button className="btn btn-sm btn-secondary" onClick={togglePause}>
          {isPaused ? '재개' : '일시정지'}
        </button>
        <button className="btn btn-sm btn-danger" onClick={stop}>종료</button>
      </div>
    </div>
  );
}
