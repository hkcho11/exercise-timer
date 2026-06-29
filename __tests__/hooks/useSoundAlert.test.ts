import { renderHook, act } from '@testing-library/react-native';
import { Audio } from 'expo-av';
import { useSoundAlert } from '../../src/hooks/useSoundAlert';

jest.mock('expo-av');

describe('useSoundAlert', () => {
  it('playWarning calls sound playAsync', async () => {
    const { result } = await renderHook(() => useSoundAlert());
    await act(async () => {
      await result.current.playWarning();
    });
    const mockSound = (await (Audio.Sound.createAsync as jest.Mock).mock.results[0]?.value)?.sound;
    expect(mockSound?.playAsync).toHaveBeenCalled();
  });

  it('playComplete calls sound playAsync', async () => {
    const { result } = await renderHook(() => useSoundAlert());
    await act(async () => {
      await result.current.playComplete();
    });
    const mockSound = (await (Audio.Sound.createAsync as jest.Mock).mock.results[0]?.value)?.sound;
    expect(mockSound?.playAsync).toHaveBeenCalled();
  });
});
