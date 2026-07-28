import { useCallback, useEffect, useRef } from 'react';
import { SoundStyle } from '../types';

const OUTPUT_BOOST = 1.6;

function boostedVolume(volume: number) {
  return Math.min(volume * OUTPUT_BOOST, 0.85);
}

type SoundHandler = {
  warning: (ctx: AudioContext, now: number) => void;
  complete: (ctx: AudioContext, now: number) => void;
  finish: (ctx: AudioContext, now: number) => void;
};

function softBeep(
  ctx: AudioContext,
  frequency: number,
  startTime: number,
  duration: number,
) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = 'triangle';
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(boostedVolume(0.22), startTime + 0.02);
  gain.gain.setValueAtTime(boostedVolume(0.22), startTime + Math.max(0.03, duration - 0.05));
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration);
}

function countdownPulse(
  ctx: AudioContext,
  startTime: number,
  duration: number,
  frequency: number,
) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = 'triangle';
  oscillator.frequency.setValueAtTime(frequency * 1.12, startTime);
  oscillator.frequency.exponentialRampToValueAtTime(frequency, startTime + duration);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(boostedVolume(0.32), startTime + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration);
}

function successSweep(ctx: AudioContext, startTime: number) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = 'triangle';
  oscillator.frequency.setValueAtTime(260, startTime);
  oscillator.frequency.exponentialRampToValueAtTime(880, startTime + 0.42);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(boostedVolume(0.2), startTime + 0.025);
  gain.gain.setValueAtTime(boostedVolume(0.2), startTime + 0.28);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.48);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + 0.48);
}

function fanfareTone(
  ctx: AudioContext,
  frequency: number,
  startTime: number,
  duration: number,
  volume = 0.1,
) {
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  filter.type = 'lowpass';
  filter.frequency.value = 1400;
  filter.Q.value = 1.2;
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(boostedVolume(volume), startTime + 0.018);
  gain.gain.setValueAtTime(boostedVolume(volume), startTime + duration * 0.65);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  filter.connect(gain);
  gain.connect(ctx.destination);

  [
    { type: 'sawtooth' as const, ratio: 1, level: 0.65 },
    { type: 'sine' as const, ratio: 0.5, level: 0.35 },
  ].forEach(({ type, ratio, level }) => {
    const oscillator = ctx.createOscillator();
    const oscillatorGain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency * ratio;
    oscillatorGain.gain.value = level;
    oscillator.connect(oscillatorGain);
    oscillatorGain.connect(filter);
    oscillator.start(startTime);
    oscillator.stop(startTime + duration);
  });
}

const styles: Record<SoundStyle, SoundHandler> = {
  softbeep: {
    warning(ctx, now) {
      [0, 0.2, 0.4].forEach(offset => softBeep(ctx, 440, now + offset, 0.12));
    },
    complete(ctx, now) {
      softBeep(ctx, 523, now, 0.2);
      softBeep(ctx, 659, now + 0.25, 0.28);
    },
    finish(ctx, now) {
      [392, 523, 659, 784].forEach((frequency, index) => {
        softBeep(ctx, frequency, now + index * 0.18, index === 3 ? 0.5 : 0.22);
      });
    },
  },
  gentle: {
    warning(ctx, now) {
      [620, 820, 620, 820, 620].forEach((frequency, index) => {
        countdownPulse(ctx, now + index * 0.22, 0.14, frequency);
      });
    },
    complete(ctx, now) {
      successSweep(ctx, now);
    },
    finish(ctx, now) {
      [392, 523.25, 659.25].forEach((frequency, index) => {
        fanfareTone(ctx, frequency, now + index * 0.2, 0.18);
      });
      [523.25, 659.25, 783.99].forEach(frequency => {
        fanfareTone(ctx, frequency, now + 0.66, 1.15, 0.08);
      });
    },
  },
};

export interface UseSoundAlertReturn {
  playWarning: () => void;
  playComplete: () => void;
  playFinish: () => void;
  unlock: () => void;
}

export function useSoundAlert(style: SoundStyle): UseSoundAlertReturn {
  const styleRef = useRef(style);
  const ctxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    styleRef.current = style;
  }, [style]);

  useEffect(() => () => {
    void ctxRef.current?.close();
  }, []);

  const getCtx = useCallback((): AudioContext => {
    if (!ctxRef.current || ctxRef.current.state === 'closed') {
      ctxRef.current = new AudioContext();
    }
    if (ctxRef.current.state === 'suspended') {
      void ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  const unlock = useCallback(() => {
    const ctx = getCtx();
    const buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(ctx.currentTime);
  }, [getCtx]);

  const play = useCallback((key: keyof SoundHandler) => {
    const ctx = getCtx();
    styles[styleRef.current][key](ctx, ctx.currentTime);
  }, [getCtx]);

  const playWarning = useCallback(() => play('warning'), [play]);
  const playComplete = useCallback(() => play('complete'), [play]);
  const playFinish = useCallback(() => play('finish'), [play]);

  return { playWarning, playComplete, playFinish, unlock };
}
