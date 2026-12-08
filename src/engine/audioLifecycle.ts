export interface AudioBackgroundState {
  hidden: boolean;
  blurred: boolean;
  frozen: boolean;
  unloading: boolean;
  resumeBgmPending: boolean;
}

export function createInitialAudioBackgroundState(docHidden = false): AudioBackgroundState {
  return {
    hidden: docHidden,
    blurred: false,
    frozen: false,
    unloading: false,
    resumeBgmPending: false,
  };
}

export function isAudioBackgrounded(
  state: AudioBackgroundState,
  docHiddenNow = false
): boolean {
  return state.hidden || state.blurred || state.frozen || state.unloading || docHiddenNow;
}

export function reduceAudioSuspend(
  state: AudioBackgroundState,
  reason: 'hidden' | 'blur' | 'freeze' | 'unload',
  currentlyPlayingBgm: boolean
): AudioBackgroundState {
  return {
    hidden: reason === 'hidden' ? true : state.hidden,
    blurred: reason === 'blur' ? true : state.blurred,
    frozen: reason === 'freeze' ? true : state.frozen,
    unloading: reason === 'unload' ? true : state.unloading,
    resumeBgmPending: reason === 'unload' ? false : state.resumeBgmPending || currentlyPlayingBgm,
  };
}

export function reduceAudioForeground(
  state: AudioBackgroundState,
  reason: 'visible' | 'focus' | 'resume' | 'pageshow' | 'interaction',
  docHiddenNow = false
): { nextState: AudioBackgroundState; canResumeNow: boolean; shouldResumeBgm: boolean } {
  const nextState: AudioBackgroundState = {
    hidden: reason === 'visible' || reason === 'pageshow' || reason === 'interaction' ? docHiddenNow : state.hidden || docHiddenNow,
    blurred: reason === 'focus' || reason === 'pageshow' || reason === 'interaction' ? false : state.blurred,
    frozen: reason === 'resume' || reason === 'pageshow' || reason === 'interaction' ? false : state.frozen,
    unloading: reason === 'pageshow' ? false : state.unloading,
    resumeBgmPending: state.resumeBgmPending,
  };
  const canResumeNow = !isAudioBackgrounded(nextState, docHiddenNow);
  const shouldResumeBgm = canResumeNow && nextState.resumeBgmPending;
  if (canResumeNow) {
    nextState.resumeBgmPending = false;
  }
  return { nextState, canResumeNow, shouldResumeBgm };
}

export function shouldAllowAudioPlayback(
  state: AudioBackgroundState,
  docHiddenNow: boolean,
  options: {
    userUnlocked: boolean;
    muted: boolean;
    pausedByUser?: boolean;
    gainScale: number;
  }
): boolean {
  if (isAudioBackgrounded(state, docHiddenNow)) return false;
  if (!options.userUnlocked || options.muted) return false;
  if (options.pausedByUser) return false;
  if (!Number.isFinite(options.gainScale) || options.gainScale <= 0.001) return false;
  return true;
}
