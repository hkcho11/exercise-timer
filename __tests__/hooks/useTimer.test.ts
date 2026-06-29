// __tests__/hooks/useTimer.test.ts
import { renderHook, act } from '@testing-library/react-native';
import { useTimer } from '../../src/hooks/useTimer';

jest.useFakeTimers();

describe('useTimer', () => {
  const onWarning = jest.fn();
  const onComplete = jest.fn();

  beforeEach(() => jest.clearAllMocks());

  it('starts in IDLE phase', async () => {
    const { result } = await renderHook(() => useTimer(onWarning, onComplete));
    expect(result.current.phase).toBe('IDLE');
  });

  it('transitions to EXERCISE on start', async () => {
    const { result } = await renderHook(() => useTimer(onWarning, onComplete));
    await act(async () => { result.current.start(); });
    expect(result.current.phase).toBe('EXERCISE');
  });

  it('counts down timeRemaining each second', async () => {
    const { result } = await renderHook(() => useTimer(onWarning, onComplete));
    await act(async () => { result.current.start(); });
    const initial = result.current.timeRemaining;
    await act(async () => { jest.advanceTimersByTime(1000); });
    expect(result.current.timeRemaining).toBe(initial - 1);
  });

  it('calls onWarning when timeRemaining reaches 5', async () => {
    const { result } = await renderHook(() => useTimer(onWarning, onComplete));
    await act(async () => { result.current.start(); });
    const remaining = result.current.timeRemaining;
    await act(async () => { jest.advanceTimersByTime((remaining - 5) * 1000); });
    expect(onWarning).toHaveBeenCalledTimes(1);
  });

  it('does not call onWarning twice when resuming after warning', async () => {
    const { result } = await renderHook(() => useTimer(onWarning, onComplete));
    await act(async () => { result.current.start(); });
    const remaining = result.current.timeRemaining;
    await act(async () => { jest.advanceTimersByTime((remaining - 5) * 1000); });
    await act(async () => { result.current.togglePause(); });
    await act(async () => { result.current.togglePause(); });
    expect(onWarning).toHaveBeenCalledTimes(1);
  });

  it('transitions EXERCISE → REST when restTime > 0', async () => {
    const { result } = await renderHook(() => useTimer(onWarning, onComplete));
    await act(async () => { result.current.start(); });
    const remaining = result.current.timeRemaining;
    await act(async () => { jest.advanceTimersByTime(remaining * 1000); });
    expect(result.current.phase).toBe('REST');
    expect(result.current.currentRound).toBe(1);
  });

  it('transitions EXERCISE → next EXERCISE when restTime is 0', async () => {
    const { result } = await renderHook(() => useTimer(onWarning, onComplete));
    await act(async () => { result.current.updateSettings({ exerciseTime: 10, rounds: 3, restTime: 0 }); });
    await act(async () => { result.current.start(); });
    await act(async () => { jest.advanceTimersByTime(10 * 1000); });
    expect(result.current.phase).toBe('EXERCISE');
    expect(result.current.currentRound).toBe(2);
  });

  it('transitions to DONE after all rounds', async () => {
    const { result } = await renderHook(() => useTimer(onWarning, onComplete));
    await act(async () => { result.current.updateSettings({ exerciseTime: 10, rounds: 1, restTime: 0 }); });
    await act(async () => { result.current.start(); });
    await act(async () => { jest.advanceTimersByTime(10 * 1000); });
    expect(result.current.phase).toBe('DONE');
  });

  it('stop resets to IDLE', async () => {
    const { result } = await renderHook(() => useTimer(onWarning, onComplete));
    await act(async () => { result.current.start(); });
    await act(async () => { result.current.stop(); });
    expect(result.current.phase).toBe('IDLE');
    expect(result.current.currentRound).toBe(1);
  });

  it('togglePause pauses and resumes', async () => {
    const { result } = await renderHook(() => useTimer(onWarning, onComplete));
    await act(async () => { result.current.start(); });
    await act(async () => { result.current.togglePause(); });
    expect(result.current.isPaused).toBe(true);
    await act(async () => { result.current.togglePause(); });
    expect(result.current.isPaused).toBe(false);
  });
});
