import { useEffect, useState } from 'react';
import { useTimer } from './hooks/useTimer';
import { useSoundAlert } from './hooks/useSoundAlert';
import { saveSettings, loadSettings, saveSoundStyle, loadSoundStyle } from './utils/storage';
import { TimerSettings, SoundStyle, SOUND_STYLE_LABELS } from './types';

const EXERCISE_VALUES = Array.from({ length: 359 }, (_, i) => (i + 1) * 10);
const REST_VALUES = [0, ...Array.from({ length: 719 }, (_, i) => (i + 1) * 5)];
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
  const { phase, currentRound, timeRemaining, isPaused, settings, updateSettings, start, togglePause, stop } =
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
            <span className="setting-label">쉬는 시간</span>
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
            <button className="btn-preview-labeled" onClick={playWarning}>경고</button>
            <button className="btn-preview-labeled" onClick={playComplete}>완료</button>
            <button className="btn-preview-labeled" onClick={playFinish}>완전종료</button>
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
  const phaseLabel = phase === 'EXERCISE' ? '운동 중' : '쉬는 시간';

  const totalRemaining = (() => {
    const { rounds, exerciseTime, restTime } = settings;
    if (phase === 'EXERCISE') {
      return timeRemaining + (rounds - currentRound) * (exerciseTime + restTime);
    }
    const remaining = rounds - currentRound;
    return timeRemaining + remaining * exerciseTime + (remaining - 1) * restTime;
  })();

  return (
    <div className="app">
      <div className="timer">
        <div className="timer-phase">{phaseLabel}</div>
        <div className="timer-time">{fmt(timeRemaining)}</div>
        <div className="timer-round">{currentRound} / {settings.rounds} 라운드</div>
        <div className="timer-total">전체 {fmt(totalRemaining)}</div>
      </div>
      <div className="controls">
        <button className="btn btn-secondary" onClick={togglePause}>
          {isPaused ? '재개' : '일시정지'}
        </button>
        <button className="btn btn-danger" onClick={stop}>종료</button>
      </div>
    </div>
  );
}
