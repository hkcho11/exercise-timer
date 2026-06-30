import { useCallback, useEffect, useRef } from 'react';
import { SoundStyle } from '../types';

// ── Speech synthesis ──────────────────────────────────────────────────────

let cachedVoice: SpeechSynthesisVoice | null = null;
const MALE_KO_NAMES = ['유성', 'Yosung', 'Byungsup', '병섭', 'male', '남성'];

function pickMaleKoreanVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find(v => v.lang.startsWith('ko') && MALE_KO_NAMES.some(n => v.name.toLowerCase().includes(n.toLowerCase()))) ||
    voices.find(v => v.lang.startsWith('ko')) ||
    null
  );
}

window.speechSynthesis.addEventListener('voiceschanged', () => {
  cachedVoice = pickMaleKoreanVoice();
});
cachedVoice = pickMaleKoreanVoice();

function speak(text: string, rate = 1.0, pitch = 1.0) {
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ko-KR';
  u.rate = rate;
  u.pitch = pitch;
  u.volume = 1.0;
  const voice = cachedVoice ?? pickMaleKoreanVoice();
  if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
}

// ── Primitive helpers ─────────────────────────────────────────────────────
// All startTime values are ABSOLUTE ctx time (now + offset)

function tone(
  ctx: AudioContext,
  type: OscillatorType,
  freq: number,
  startTime: number,
  duration: number,
  volume: number,
  harmonics = false,
) {
  const pairs = harmonics
    ? [[freq, volume], [freq * 2, volume / 2], [freq * 3, volume / 4]]
    : [[freq, volume]];

  pairs.forEach(([f, v]) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = f;
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(v, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration);
  });
}

function whistle(ctx: AudioContext, freq: number, startTime: number, duration: number) {
  const osc = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  const gain = ctx.createGain();

  lfo.frequency.value = 6;
  lfoGain.gain.value = 40;
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(0.55, startTime + 0.02);
  gain.gain.setValueAtTime(0.55, startTime + duration - 0.04);
  gain.gain.linearRampToValueAtTime(0, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  lfo.start(startTime);
  lfo.stop(startTime + duration);
  osc.start(startTime);
  osc.stop(startTime + duration);

  const bufLen = Math.floor(ctx.sampleRate * duration);
  const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;

  const src = ctx.createBufferSource();
  src.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = freq;
  bp.Q.value = 20;
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.07, startTime);

  src.connect(bp);
  bp.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  src.start(startTime);
  src.stop(startTime + duration);
}

function kick(ctx: AudioContext, t: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.setValueAtTime(160, t);
  osc.frequency.exponentialRampToValueAtTime(40, t + 0.35);
  gain.gain.setValueAtTime(0.9, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.45);
}

function snare(ctx: AudioContext, t: number) {
  const len = Math.floor(ctx.sampleRate * 0.25);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1000;
  filter.Q.value = 0.8;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.6, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(t);
  src.stop(t + 0.25);

  tone(ctx, 'sine', 220, t, 0.12, 0.4);
}

function crash(ctx: AudioContext, t: number, duration: number) {
  const len = Math.floor(ctx.sampleRate * duration);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 5000;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.4, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(t);
  src.stop(t + duration);
}

function marimba(ctx: AudioContext, freq: number, startTime: number) {
  const osc1 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  osc1.type = 'sine';
  osc1.frequency.value = freq;
  gain1.gain.setValueAtTime(0, startTime);
  gain1.gain.linearRampToValueAtTime(0.55, startTime + 0.005);
  gain1.gain.exponentialRampToValueAtTime(0.001, startTime + 0.55);
  osc1.connect(gain1);
  gain1.connect(ctx.destination);
  osc1.start(startTime);
  osc1.stop(startTime + 0.55);

  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = 'sine';
  osc2.frequency.value = freq * 4.0;
  gain2.gain.setValueAtTime(0, startTime);
  gain2.gain.linearRampToValueAtTime(0.2, startTime + 0.003);
  gain2.gain.exponentialRampToValueAtTime(0.001, startTime + 0.08);
  osc2.connect(gain2);
  gain2.connect(ctx.destination);
  osc2.start(startTime);
  osc2.stop(startTime + 0.08);
}

function chime(ctx: AudioContext, freq: number, startTime: number, duration: number) {
  const ratios = [1, 2.756, 5.404];
  const vols   = [0.4, 0.2, 0.1];
  ratios.forEach((r, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq * r;
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(vols[i], startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * (1 - i * 0.2));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration);
  });
}

function ping(ctx: AudioContext, freq: number, startTime: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(0.45, startTime + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.28);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + 0.28);
}

function softBeep(ctx: AudioContext, freq: number, startTime: number, duration: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(1.0, startTime + 0.025);
  gain.gain.setValueAtTime(1.0, startTime + duration - 0.05);
  gain.gain.linearRampToValueAtTime(0, startTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration);
}

function alarmTone(ctx: AudioContext, freq: number, startTime: number, duration: number, vol = 0.6) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, startTime);
  gain.gain.setValueAtTime(0, startTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.01);
}

// ── Style implementations ─────────────────────────────────────────────────
// Each handler receives ctx and now (= ctx.currentTime at call site).
// All offsets are relative to now.

type SoundHandler = {
  warning:  (ctx: AudioContext, now: number) => void;
  complete: (ctx: AudioContext, now: number) => void;
  finish:   (ctx: AudioContext, now: number) => void;
};

const styles: Record<SoundStyle, SoundHandler> = {
  bell: {
    warning(ctx, now) {
      [523, 659, 784].forEach((f, i) => tone(ctx, 'sine', f, now + i * 0.55, 0.9, 0.5, true));
    },
    complete(ctx, now) {
      tone(ctx, 'sine', 392, now,        1.2, 0.6, true);
      tone(ctx, 'sine', 523, now + 0.55, 1.2, 0.6, true);
    },
    finish(ctx, now) {
      [261, 330, 392, 523].forEach((f, i) => tone(ctx, 'sine', f, now + i * 0.12, 1.0, 0.55, true));
      [523, 659, 784].forEach((f) => tone(ctx, 'sine', f, now + 0.6, 2.0, 0.5, true));
    },
  },

  beep: {
    warning(ctx, now) {
      [0, 0.35, 0.7].forEach(t => tone(ctx, 'square', 800, now + t, 0.2, 0.3));
    },
    complete(ctx, now) {
      tone(ctx, 'square', 700,  now,        0.25, 0.3);
      tone(ctx, 'square', 1000, now + 0.35, 0.35, 0.3);
    },
    finish(ctx, now) {
      [400, 500, 650, 800, 1000].forEach((f, i) => tone(ctx, 'square', f, now + i * 0.1, 0.15, 0.3));
      tone(ctx, 'square', 1000, now + 0.6, 0.8, 0.3);
    },
  },

  whistle: {
    warning(ctx, now) {
      [0, 0.5, 1.0].forEach(t => whistle(ctx, 2800, now + t, 0.35));
    },
    complete(ctx, now) {
      whistle(ctx, 2800, now,        0.4);
      whistle(ctx, 3400, now + 0.5,  0.5);
    },
    finish(ctx, now) {
      [2200, 2600, 3000, 3400].forEach((f, i) => whistle(ctx, f, now + i * 0.18, 0.25));
      whistle(ctx, 3400, now + 0.85, 1.2);
    },
  },

  drum: {
    warning(ctx, now) {
      [0, 0.4, 0.8].forEach(t => snare(ctx, now + t));
    },
    complete(ctx, now) {
      kick(ctx, now);
      snare(ctx, now + 0.35);
    },
    finish(ctx, now) {
      kick(ctx,  now);
      snare(ctx, now + 0.25);
      kick(ctx,  now + 0.5);
      snare(ctx, now + 0.75);
      kick(ctx,  now + 1.0);
      crash(ctx, now + 1.0, 2.0);
    },
  },

  marimba: {
    warning(ctx, now) {
      [349, 440, 523].forEach((f, i) => marimba(ctx, f, now + i * 0.45));
    },
    complete(ctx, now) {
      marimba(ctx, 523, now);
      marimba(ctx, 698, now + 0.45);
    },
    finish(ctx, now) {
      [262, 330, 392, 523, 659].forEach((f, i) => marimba(ctx, f, now + i * 0.18));
      marimba(ctx, 784, now + 0.9);
    },
  },

  chime: {
    warning(ctx, now) {
      [523, 466, 415].forEach((f, i) => chime(ctx, f, now + i * 0.5, 0.8));
    },
    complete(ctx, now) {
      chime(ctx, 415, now,        0.8);
      chime(ctx, 523, now + 0.5,  1.2);
    },
    finish(ctx, now) {
      [261, 329, 392, 523].forEach((f, i) => chime(ctx, f, now + i * 0.3, 1.5));
      chime(ctx, 523, now + 1.2, 2.0);
    },
  },

  notification: {
    warning(ctx, now) {
      [880, 1047, 1175].forEach((f, i) => ping(ctx, f, now + i * 0.22));
    },
    complete(ctx, now) {
      ping(ctx, 880,  now);
      ping(ctx, 1175, now + 0.22);
    },
    finish(ctx, now) {
      [659, 784, 880, 1047, 1175].forEach((f, i) => ping(ctx, f, now + i * 0.15));
      ping(ctx, 1319, now + 0.8);
    },
  },

  softbeep: {
    warning(ctx, now) {
      [0, 0.12, 0.24, 0.36, 0.48].forEach(t => softBeep(ctx, 440, now + t, 0.1));
    },
    complete(ctx, now) {
      softBeep(ctx, 587, now,        0.25);
      softBeep(ctx, 587, now + 0.28, 0.25);
      softBeep(ctx, 587, now + 0.56, 0.25);
    },
    finish(ctx, now) {
      [330, 392, 440, 523, 587].forEach((f, i) => softBeep(ctx, f, now + i * 0.15, 0.2));
      softBeep(ctx, 659, now + 0.75, 0.5);
    },
  },

  voice: {
    warning(ctx, now) {
      [0, 0.28, 0.56].forEach(t => {
        alarmTone(ctx, 660, now + t,        0.12);
        alarmTone(ctx, 440, now + t + 0.13, 0.12);
      });
    },
    complete(_ctx, _now) { speak('라운드 종료', 1.1, 0.8); },
    finish(_ctx, _now)   { speak('운동 완료!',  1.0, 1.0); },
  },
};

// ── Hook ──────────────────────────────────────────────────────────────────

export interface UseSoundAlertReturn {
  playWarning: () => void;
  playComplete: () => void;
  playFinish: () => void;
  unlock: () => void;
}

export function useSoundAlert(style: SoundStyle): UseSoundAlertReturn {
  const styleRef = useRef(style);
  const ctxRef = useRef<AudioContext | null>(null);

  useEffect(() => { styleRef.current = style; }, [style]);
  useEffect(() => () => { void ctxRef.current?.close(); }, []);

  const getCtx = useCallback((): AudioContext => {
    if (!ctxRef.current || ctxRef.current.state === 'closed') {
      ctxRef.current = new AudioContext();
    }
    if (ctxRef.current.state === 'suspended') {
      void ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  // Call on user gesture (start button) to unlock AudioContext on iOS
  const unlock = useCallback(() => {
    const ctx = getCtx();
    const buf = ctx.createBuffer(1, 1, ctx.sampleRate);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(ctx.currentTime);
  }, [getCtx]);

  const play = useCallback((key: 'warning' | 'complete' | 'finish') => {
    const s = styleRef.current;
    const ctx = getCtx();
    const now = ctx.currentTime;
    styles[s][key](ctx, now);
  }, [getCtx]);

  const playWarning  = useCallback(() => play('warning'),  [play]);
  const playComplete = useCallback(() => play('complete'), [play]);
  const playFinish   = useCallback(() => play('finish'),   [play]);

  return { playWarning, playComplete, playFinish, unlock };
}
