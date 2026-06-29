import { useEffect, useRef, useCallback } from 'react';
import { Audio } from 'expo-av';

const WARNING_SOUND = require('../assets/sounds/warning.mp3');
const COMPLETE_SOUND = require('../assets/sounds/complete.mp3');

export interface UseSoundAlertReturn {
  playWarning: () => Promise<void>;
  playComplete: () => Promise<void>;
}

export function useSoundAlert(): UseSoundAlertReturn {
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
