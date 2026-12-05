import { useCallback, useEffect, useState } from 'react';
import { audioEngine } from '../lib/audio';

export function useAudioEngine() {
  const [state, setState] = useState(() => audioEngine.getState());

  useEffect(() => {
    return audioEngine.subscribe(() => {
      setState(audioEngine.getState());
    });
  }, []);

  const unlockAndPrime = useCallback(() => audioEngine.unlockAndPrime(), []);
  const toggleMute = useCallback(() => audioEngine.toggleMute(), []);
  const playCue = useCallback((cue: string | undefined) => audioEngine.playCue(cue), []);
  const playSfx = useCallback(
    (kind: 'projector' | 'shutter' | 'chime') => audioEngine.playSfx(kind),
    []
  );
  const duck = useCallback((factor?: number) => audioEngine.duck(factor), []);
  const restoreDuck = useCallback(() => audioEngine.restoreDuck(), []);
  const retryCurrent = useCallback(() => audioEngine.retryCurrent(), []);
  const nextTrack = useCallback(() => audioEngine.nextTrack(), []);

  return {
    ...state,
    unlockAndPrime,
    toggleMute,
    playCue,
    playSfx,
    duck,
    restoreDuck,
    retryCurrent,
    nextTrack,
  };
}
