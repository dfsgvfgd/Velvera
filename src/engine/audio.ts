import type { AudioSettings } from '../game/types';
import {
  createInitialAudioBackgroundState,
  isAudioBackgrounded,
  reduceAudioForeground,
  reduceAudioSuspend,
  shouldAllowAudioPlayback,
  type AudioBackgroundState,
} from './audioLifecycle';

export type BgmTrackId =
  | 'title'
  | 'lobby'
  | 'enchant'
  | 'stage_1'
  | 'stage_2'
  | 'stage_3'
  | 'stage_4'
  | 'stage_5'
  | 'stage_6'
  | 'stage_7'
  | 'stage_8'
  | 'stage_9'
  | 'stage_10';

export type PlaylistTrackId = string;

export interface BgmPlaylistEntry {
  id: PlaylistTrackId;
  numberLabel: string;
  title: string;
  subtitleId: string;
  subtitleEn: string;
  durationSec: number;
  source: 'mp3';
  mp3Url: string;
  isBuiltin?: boolean;
  isObjectUrl?: boolean;
  contextKey?: BgmTrackId;
}

const BGM_DELETED_STORAGE_KEY = 'velvera_bgm_deleted_v1';

export const DEFAULT_BUILTIN_BGM_TRACKS: readonly BgmPlaylistEntry[] = [
  {
    id: 'track_02',
    numberLabel: '01',
    title: 'In Limine Tenebrarum',
    subtitleId: 'Orkestra Kegelapan Ambang Dungeon',
    subtitleEn: 'Threshold of Shadows Orchestral Theme',
    durationSec: 164,
    source: 'mp3',
    mp3Url: './assets/aistudio/In_limine_tenebrarum_b2916203.mp3',
    isBuiltin: true,
    contextKey: 'stage_1',
  },
  {
    id: 'track_03',
    numberLabel: '02',
    title: 'Labyrinthum Noctis',
    subtitleId: 'Labirin Malam & Ketegangan Pertarungan',
    subtitleEn: 'Nocturnal Labyrinth Combat Theme',
    durationSec: 172,
    source: 'mp3',
    mp3Url: './assets/aistudio/Labyrinthum_Noctis_dab5b21a.mp3',
    isBuiltin: true,
    contextKey: 'stage_2',
  },
  {
    id: 'track_04',
    numberLabel: '03',
    title: 'Janua Mortis',
    subtitleId: 'Gerbang Kematian & Duel Penjaga Kuil',
    subtitleEn: 'Gate of Death Boss Encounter Theme',
    durationSec: 168,
    source: 'mp3',
    mp3Url: './assets/aistudio/Janua_Mortis_59b1db44.mp3',
    isBuiltin: true,
    contextKey: 'stage_5',
  },
  {
    id: 'track_06',
    numberLabel: '04',
    title: 'Sanguis Antiquus',
    subtitleId: 'Darah Kuno & Konfrontasi Abyssal',
    subtitleEn: 'Ancient Bloodline Abyssal Theme',
    durationSec: 178,
    source: 'mp3',
    mp3Url: './assets/aistudio/Sanguis_Antiquus_77e4538d.mp3',
    isBuiltin: true,
    contextKey: 'stage_6',
  },
] as const;

export function compactBgmPlaylist(
  tracks: readonly (BgmPlaylistEntry | null | undefined)[]
): BgmPlaylistEntry[] {
  const dense: BgmPlaylistEntry[] = [];
  for (let i = 0; i < tracks.length; i++) {
    const item = tracks[i];
    if (!item || !item.mp3Url) continue;
    dense.push({
      ...item,
      source: 'mp3',
      numberLabel: String(dense.length + 1).padStart(2, '0'),
    });
  }
  return dense;
}

export function removeTrackFromPlaylist(
  tracks: readonly BgmPlaylistEntry[],
  trackId: string
): BgmPlaylistEntry[] {
  return compactBgmPlaylist(tracks.filter((t) => t.id !== trackId));
}

export function addTrackToPlaylist(
  tracks: readonly BgmPlaylistEntry[],
  track: Omit<BgmPlaylistEntry, 'numberLabel'>
): BgmPlaylistEntry[] {
  if (!track.mp3Url) return compactBgmPlaylist(tracks);
  const filtered = tracks.filter((t) => t.id !== track.id);
  return compactBgmPlaylist([
    ...filtered,
    {
      ...track,
      numberLabel: String(filtered.length + 1).padStart(2, '0'),
    },
  ]);
}

function loadDeletedBuiltinIds(): Set<string> {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return new Set();
    const raw = window.localStorage.getItem(BGM_DELETED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((id): id is string => typeof id === 'string'));
  } catch {
    return new Set();
  }
}

function saveDeletedBuiltinIds(ids: Set<string>): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (ids.size === 0) {
      window.localStorage.removeItem(BGM_DELETED_STORAGE_KEY);
    } else {
      window.localStorage.setItem(BGM_DELETED_STORAGE_KEY, JSON.stringify([...ids]));
    }
  } catch {
    // Ignore storage quota errors
  }
}

function buildInitialPlaylist(): BgmPlaylistEntry[] {
  const deleted = loadDeletedBuiltinIds();
  return compactBgmPlaylist(DEFAULT_BUILTIN_BGM_TRACKS.filter((t) => !deleted.has(t.id)));
}

export const PLAYABLE_BGM_TRACKS = DEFAULT_BUILTIN_BGM_TRACKS;

export function getBgmPlaylistEntry(
  id: PlaylistTrackId | null,
  playlist: readonly BgmPlaylistEntry[] = DEFAULT_BUILTIN_BGM_TRACKS
): BgmPlaylistEntry | null {
  if (playlist.length === 0) return null;
  if (!id) return playlist[0] ?? null;
  return playlist.find((t) => t.id === id) ?? playlist[0] ?? null;
}

export function getNextBgmTrackId(
  currentId: PlaylistTrackId | null,
  shuffle: boolean,
  rng: () => number = Math.random,
  playlist: readonly BgmPlaylistEntry[] = DEFAULT_BUILTIN_BGM_TRACKS
): PlaylistTrackId | null {
  const dense = compactBgmPlaylist(playlist);
  if (dense.length === 0) return null;
  if (shuffle && dense.length > 1) {
    const candidates = dense.filter((t) => t.id !== currentId);
    const pick = candidates[Math.floor(rng() * candidates.length) % candidates.length];
    return pick?.id ?? dense[0].id;
  }
  const startIdx = dense.findIndex((t) => t.id === currentId);
  if (startIdx < 0) return dense[0].id;
  return dense[(startIdx + 1) % dense.length].id;
}

export function getPrevBgmTrackId(
  currentId: PlaylistTrackId | null,
  playlist: readonly BgmPlaylistEntry[] = DEFAULT_BUILTIN_BGM_TRACKS
): PlaylistTrackId | null {
  const dense = compactBgmPlaylist(playlist);
  if (dense.length === 0) return null;
  const startIdx = dense.findIndex((t) => t.id === currentId);
  if (startIdx < 0) return dense[dense.length - 1].id;
  return dense[(startIdx - 1 + dense.length) % dense.length].id;
}

export function mapContextBgmToPlaylistId(
  track: BgmTrackId,
  playlist: readonly BgmPlaylistEntry[] = DEFAULT_BUILTIN_BGM_TRACKS
): PlaylistTrackId | null {
  let preferredId: string | null = null;
  switch (track) {
    case 'stage_1':
    case 'stage_7':
      preferredId = 'track_02';
      break;
    case 'stage_2':
    case 'stage_8':
      preferredId = 'track_03';
      break;
    case 'stage_5':
      preferredId = 'track_04';
      break;
    case 'stage_6':
      preferredId = 'track_06';
      break;
    default:
      return null;
  }
  if (!preferredId) return null;
  const found = playlist.find((t) => t.id === preferredId);
  return found ? found.id : null;
}

export interface BgmPlayerSnapshot {
  playlist: BgmPlaylistEntry[];
  currentTrackId: PlaylistTrackId | null;
  isPlaying: boolean;
  isPaused: boolean;
  isShuffle: boolean;
  jukeboxActive: boolean;
  currentTimeSec: number;
  durationSec: number;
  hasDeletedBuiltins: boolean;
}

class GameAudioEngine {
  private ctx: AudioContext | null = null;
  private masterLimiter: DynamicsCompressorNode | null = null;
  private sfxMasterGain: GainNode | null = null;

  private muted = false;
  private masterVol = 0.8;
  private bgmVol = 0.7;
  private sfxVol = 0.85;
  private userUnlocked = false;
  private listenersAttached = false;

  private playlist: BgmPlaylistEntry[] = buildInitialPlaylist();
  private deletedBuiltinIds: Set<string> = loadDeletedBuiltinIds();
  private uploadedSeq = 1;
  private currentTrack: BgmTrackId | null = null;
  private activePlaylistId: PlaylistTrackId | null = null;
  private progressTimer: number | null = null;
  private lastEmittedSec = -1;
  private lastEmittedPlaying = false;

  // MP3 & Jukebox state (strictly MP3-only; zero synthesized/placeholder BGM)
  private activeMp3Audio: HTMLAudioElement | null = null;
  private fadingOutMp3Audio: HTMLAudioElement | null = null;
  private fadeTimer: number | null = null;
  private mp3FadeScale = 1;
  private isPausedByUser = false;
  private isShuffleEnabled = false;
  private jukeboxMode = false;
  private bgmListeners = new Set<(snap: BgmPlayerSnapshot) => void>();
  private pendingSfxTimers = new Set<number>();
  private bgState: AudioBackgroundState = createInitialAudioBackgroundState(
    typeof document !== 'undefined' ? Boolean(document.hidden) : false
  );

  constructor() {
    if (typeof window !== 'undefined') {
      this.attachUnlockListeners();
    }
  }

  private isDocHiddenNow(): boolean {
    return typeof document !== 'undefined' && (Boolean(document.hidden) || document.visibilityState === 'hidden');
  }

  isBackgrounded(): boolean {
    return isAudioBackgrounded(this.bgState, this.isDocHiddenNow());
  }

  private clearFadeTimer(): void {
    if (this.fadeTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  private clearPendingSfxTimers(): void {
    if (typeof window === 'undefined') {
      this.pendingSfxTimers.clear();
      return;
    }
    for (const tid of this.pendingSfxTimers) {
      window.clearTimeout(tid);
    }
    this.pendingSfxTimers.clear();
  }

  private suspendForBackground(
    reason: 'hidden' | 'blur' | 'freeze' | 'unload'
  ): void {
    const currentlyPlayingBgm =
      Boolean(this.activePlaylistId) &&
      !this.isPausedByUser &&
      !this.muted &&
      this.getBgmGainScale() > 0.001 &&
      (Boolean(this.activeMp3Audio && !this.activeMp3Audio.paused) || this.bgState.resumeBgmPending);

    this.bgState = reduceAudioSuspend(this.bgState, reason, currentlyPlayingBgm);
    this.clearProgressTimer();
    this.clearFadeTimer();
    this.clearPendingSfxTimers();

    if (this.fadingOutMp3Audio) {
      this.stopAndClearMp3(this.fadingOutMp3Audio);
      this.fadingOutMp3Audio = null;
    }

    if (this.activeMp3Audio) {
      if (reason === 'unload') {
        this.stopAndClearMp3(this.activeMp3Audio);
        this.activeMp3Audio = null;
      } else {
        try {
          this.activeMp3Audio.pause();
        } catch {
          // Ignore media pause error
        }
      }
    }

    if (this.ctx) {
      if (this.sfxMasterGain) {
        try {
          this.sfxMasterGain.gain.cancelScheduledValues(this.ctx.currentTime);
          this.sfxMasterGain.gain.setValueAtTime(0, this.ctx.currentTime);
        } catch {
          // Ignore gain node error
        }
      }
      if (this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    }

    this.emitBgmState();
  }

  private resumeFromBackground(
    reason: 'visible' | 'focus' | 'resume' | 'pageshow' | 'interaction'
  ): void {
    const docHidden = this.isDocHiddenNow();
    const { nextState, canResumeNow, shouldResumeBgm } = reduceAudioForeground(
      this.bgState,
      reason,
      docHidden
    );
    this.bgState = nextState;

    if (!canResumeNow) {
      return;
    }

    if (this.userUnlocked && this.ctx && this.ctx.state === 'suspended' && !this.muted) {
      this.ctx
        .resume()
        .then(() => {
          if (!this.isBackgrounded()) {
            this.syncMasterGains();
          }
        })
        .catch(() => {});
    }

    this.syncMasterGains();

    const canPlayBgm = shouldAllowAudioPlayback(this.bgState, this.isDocHiddenNow(), {
      userUnlocked: this.userUnlocked,
      muted: this.muted,
      pausedByUser: this.isPausedByUser,
      gainScale: this.getBgmGainScale(),
    });

    if (shouldResumeBgm && canPlayBgm) {
      const entry = this.getCurrentPlaylistEntry();
      if (entry && entry.mp3Url) {
        if (this.activeMp3Audio) {
          this.mp3FadeScale = 1;
          this.activeMp3Audio.volume = Math.max(0, Math.min(1, this.getBgmGainScale()));
          if (this.activeMp3Audio.paused) {
            this.activeMp3Audio.play().catch(() => {});
          }
          this.ensureProgressTimer();
        } else {
          this.playPlaylistTrackInternal(entry.id);
        }
      }
    }

    this.emitBgmState();
  }

  private attachUnlockListeners(): void {
    if (this.listenersAttached || typeof window === 'undefined') return;
    this.listenersAttached = true;

    const tryUnlockAndResume = () => {
      if (this.isDocHiddenNow() || this.bgState.unloading) return;
      this.userUnlocked = true;
      this.resumeFromBackground('interaction');

      if (this.isBackgrounded()) return;

      const ctx = this.ensureContext();
      if (ctx && ctx.state === 'suspended' && !this.muted) {
        ctx
          .resume()
          .then(() => {
            if (this.isBackgrounded()) return;
            this.syncMasterGains();
            if (!this.isPausedByUser && this.getBgmGainScale() > 0.001) {
              this.ensureActivePlaybackRunning();
            }
          })
          .catch(() => {});
      } else if (
        ctx &&
        ctx.state === 'running' &&
        !this.isPausedByUser &&
        !this.muted &&
        this.getBgmGainScale() > 0.001
      ) {
        this.ensureActivePlaybackRunning();
      }
      if (
        !this.isBackgrounded() &&
        this.activeMp3Audio &&
        this.activeMp3Audio.paused &&
        !this.isPausedByUser &&
        !this.muted &&
        this.getBgmGainScale() > 0.001
      ) {
        this.activeMp3Audio.play().catch(() => {});
        this.ensureProgressTimer();
      }
    };

    const onVisibilityChange = () => {
      if (this.isDocHiddenNow()) {
        this.suspendForBackground('hidden');
      } else {
        this.resumeFromBackground('visible');
      }
    };

    const onWindowBlur = () => {
      this.suspendForBackground('blur');
    };

    const onWindowFocus = () => {
      if (this.isDocHiddenNow()) return;
      this.resumeFromBackground('focus');
    };

    const onPageHide = () => {
      this.suspendForBackground('unload');
    };

    const onPageShow = () => {
      if (this.isDocHiddenNow()) return;
      this.resumeFromBackground('pageshow');
    };

    const onFreeze = () => {
      this.suspendForBackground('freeze');
    };

    const onResume = () => {
      if (this.isDocHiddenNow()) return;
      this.resumeFromBackground('resume');
    };

    window.addEventListener('pointerdown', tryUnlockAndResume, true);
    window.addEventListener('touchstart', tryUnlockAndResume, true);
    window.addEventListener('click', tryUnlockAndResume, true);
    window.addEventListener('keydown', tryUnlockAndResume, true);
    window.addEventListener('focus', onWindowFocus);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pageshow', onPageShow);
    window.addEventListener('beforeunload', onPageHide);
    window.addEventListener('unload', onPageHide);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisibilityChange);
      document.addEventListener('freeze', onFreeze);
      document.addEventListener('resume', onResume);
      document.addEventListener('pause', onFreeze);
    }
  }

  private getCurrentPlaylistEntry(): BgmPlaylistEntry | null {
    if (!this.activePlaylistId) return null;
    return this.playlist.find((t) => t.id === this.activePlaylistId) ?? null;
  }

  private ensureActivePlaybackRunning(): void {
    if (this.isBackgrounded()) return;
    const entry = this.getCurrentPlaylistEntry();
    if (entry && entry.mp3Url && !this.activeMp3Audio) {
      this.playPlaylistTrackInternal(entry.id);
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined' || !this.userUnlocked || this.isBackgrounded()) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      this.ctx = ctx;

      try {
        if (ctx.destination.maxChannelCount >= 2) {
          ctx.destination.channelCount = 2;
        }
        ctx.destination.channelCountMode = 'explicit';
        ctx.destination.channelInterpretation = 'speakers';
      } catch {
        // Fallback safely
      }

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 12;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.16;
      compressor.connect(ctx.destination);
      this.masterLimiter = compressor;

      const sfxMaster = ctx.createGain();
      sfxMaster.gain.value = this.getSfxGainScale();
      sfxMaster.connect(compressor);
      this.sfxMasterGain = sfxMaster;
    }

    if (!this.muted && !this.isBackgrounded() && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private connectWithPan(source: AudioNode, dest: AudioNode, pan: number): void {
    const ctx = this.ctx;
    if (!ctx || Math.abs(pan) < 0.01 || typeof ctx.createStereoPanner !== 'function') {
      source.connect(dest);
      return;
    }
    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-1, Math.min(1, pan));
    source.connect(panner);
    panner.connect(dest);
  }

  private syncMasterGains(): void {
    const ctx = this.ctx;
    const backgrounded = this.isBackgrounded();
    const bgmScale = backgrounded || this.isPausedByUser ? 0 : this.getBgmGainScale();
    if (ctx && this.sfxMasterGain) {
      this.sfxMasterGain.gain.setTargetAtTime(
        backgrounded ? 0 : this.getSfxGainScale(),
        ctx.currentTime,
        0.02
      );
    }
    if (this.activeMp3Audio) {
      this.activeMp3Audio.volume = Math.max(0, Math.min(1, bgmScale * this.mp3FadeScale));
    }
  }

  private stopAndClearMp3(audioEl: HTMLAudioElement | null): void {
    if (!audioEl) return;
    try {
      audioEl.pause();
      audioEl.currentTime = 0;
      audioEl.src = '';
    } catch {
      // Ignore
    }
  }

  private crossfadeOutCurrentMp3(): void {
    if (!this.activeMp3Audio) return;
    if (this.fadingOutMp3Audio && this.fadingOutMp3Audio !== this.activeMp3Audio) {
      this.stopAndClearMp3(this.fadingOutMp3Audio);
    }
    this.fadingOutMp3Audio = this.activeMp3Audio;
    this.activeMp3Audio = null;
  }

  private runCrossfadeAnimation(): void {
    if (typeof window === 'undefined') return;
    this.clearFadeTimer();
    if (this.isBackgrounded()) {
      if (this.fadingOutMp3Audio) {
        this.stopAndClearMp3(this.fadingOutMp3Audio);
        this.fadingOutMp3Audio = null;
      }
      return;
    }
    this.mp3FadeScale = 0.02;
    const steps = 14;
    let tick = 0;
    const startVol = this.fadingOutMp3Audio?.volume ?? 0;

    this.fadeTimer = window.setInterval(() => {
      if (this.isBackgrounded()) {
        this.clearFadeTimer();
        if (this.fadingOutMp3Audio) {
          this.stopAndClearMp3(this.fadingOutMp3Audio);
          this.fadingOutMp3Audio = null;
        }
        return;
      }
      tick++;
      const t = Math.min(1, tick / steps);
      this.mp3FadeScale = t;
      const targetScale = this.isPausedByUser ? 0 : this.getBgmGainScale();
      if (this.activeMp3Audio) {
        this.activeMp3Audio.volume = Math.max(0, Math.min(1, targetScale * t));
      }
      if (this.fadingOutMp3Audio) {
        this.fadingOutMp3Audio.volume = Math.max(0, Math.min(1, startVol * (1 - t)));
      }
      if (t >= 1) {
        this.clearFadeTimer();
        if (this.fadingOutMp3Audio) {
          this.stopAndClearMp3(this.fadingOutMp3Audio);
          this.fadingOutMp3Audio = null;
        }
      }
    }, 40);
  }

  private ensureProgressTimer(): void {
    if (typeof window === 'undefined' || this.progressTimer !== null || this.isBackgrounded()) return;
    this.progressTimer = window.setInterval(() => {
      const entry = this.getCurrentPlaylistEntry();
      if (
        this.isBackgrounded() ||
        !entry ||
        !this.activeMp3Audio ||
        this.isPausedByUser ||
        this.muted ||
        this.getBgmGainScale() <= 0.001
      ) {
        this.clearProgressTimer();
        return;
      }
      if (this.bgmListeners.size === 0) return;
      const curSec = Math.floor(this.activeMp3Audio.currentTime || 0);
      const isPlaying = !this.activeMp3Audio.paused;
      if (curSec !== this.lastEmittedSec || isPlaying !== this.lastEmittedPlaying) {
        this.lastEmittedSec = curSec;
        this.lastEmittedPlaying = isPlaying;
        this.emitBgmState();
      }
    }, 500);
  }

  private clearProgressTimer(): void {
    if (this.progressTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.progressTimer);
      this.progressTimer = null;
    }
  }

  getPlaylist(): BgmPlaylistEntry[] {
    return this.playlist;
  }

  getBgmPlayerState(): BgmPlayerSnapshot {
    const entry = this.getCurrentPlaylistEntry();
    const hasMp3 = Boolean(entry && entry.mp3Url);
    const mp3Dur =
      hasMp3 &&
      this.activeMp3Audio &&
      Number.isFinite(this.activeMp3Audio.duration) &&
      this.activeMp3Audio.duration > 0
        ? this.activeMp3Audio.duration
        : entry?.durationSec ?? 0;
    const mp3Cur = hasMp3 && this.activeMp3Audio ? this.activeMp3Audio.currentTime || 0 : 0;
    const playing =
      !this.isBackgrounded() &&
      hasMp3 &&
      !this.isPausedByUser &&
      !this.muted &&
      this.getBgmGainScale() > 0.001 &&
      Boolean(this.activeMp3Audio) &&
      !this.activeMp3Audio!.paused;

    return {
      playlist: this.playlist,
      currentTrackId: entry ? entry.id : null,
      isPlaying: playing,
      isPaused: this.isPausedByUser,
      isShuffle: this.isShuffleEnabled,
      jukeboxActive: this.jukeboxMode,
      currentTimeSec: Math.max(0, Math.min(mp3Dur, mp3Cur)),
      durationSec: mp3Dur,
      hasDeletedBuiltins: this.deletedBuiltinIds.size > 0,
    };
  }

  subscribeBgmState(listener: (snap: BgmPlayerSnapshot) => void): () => void {
    this.bgmListeners.add(listener);
    listener(this.getBgmPlayerState());
    return () => {
      this.bgmListeners.delete(listener);
    };
  }

  private emitBgmState(): void {
    if (this.bgmListeners.size === 0) return;
    const snap = this.getBgmPlayerState();
    this.lastEmittedSec = Math.floor(snap.currentTimeSec);
    this.lastEmittedPlaying = snap.isPlaying;
    for (const cb of this.bgmListeners) {
      try {
        cb(snap);
      } catch {
        // Ignore unmounted UI audio listener error
      }
    }
  }

  setAudioSettings(settings: AudioSettings): void {
    this.masterVol = Math.max(0, Math.min(1, settings.masterVolume / 100));
    this.bgmVol = Math.max(0, Math.min(1, settings.bgmVolume / 100));
    this.sfxVol = Math.max(0, Math.min(1, settings.sfxVolume / 100));
    this.muted = settings.muted;
    this.syncMasterGains();

    try {
      if (this.muted || this.masterVol <= 0.001 || this.bgmVol <= 0.001) {
        this.bgState = { ...this.bgState, resumeBgmPending: false };
        this.clearProgressTimer();
        if (this.activeMp3Audio) {
          this.activeMp3Audio.pause();
        }
      } else if (this.isBackgrounded()) {
        if (!this.isPausedByUser && this.activePlaylistId && !this.bgState.unloading) {
          this.bgState = { ...this.bgState, resumeBgmPending: true };
        }
        this.clearProgressTimer();
        if (this.activeMp3Audio) {
          this.activeMp3Audio.pause();
        }
      } else if (!this.isPausedByUser) {
        this.ensureActivePlaybackRunning();
        const entry = this.getCurrentPlaylistEntry();
        if (entry && this.activeMp3Audio && this.activeMp3Audio.paused) {
          this.activeMp3Audio.play().catch(() => {});
          this.ensureProgressTimer();
        }
      }
    } catch {
      // Ignore browser audio policy errors
    }
    this.emitBgmState();
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    this.syncMasterGains();
    try {
      if (muted) {
        this.bgState = { ...this.bgState, resumeBgmPending: false };
        this.clearProgressTimer();
        if (this.activeMp3Audio) {
          this.activeMp3Audio.pause();
        }
      } else if (this.isBackgrounded()) {
        if (!this.isPausedByUser && this.activePlaylistId && !this.bgState.unloading && this.getBgmGainScale() > 0.001) {
          this.bgState = { ...this.bgState, resumeBgmPending: true };
        }
        this.clearProgressTimer();
        if (this.activeMp3Audio) {
          this.activeMp3Audio.pause();
        }
      } else {
        const ctx = this.ensureContext();
        if (ctx && ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        if (!this.isPausedByUser && this.getBgmGainScale() > 0.001) {
          this.ensureActivePlaybackRunning();
          const entry = this.getCurrentPlaylistEntry();
          if (entry && this.activeMp3Audio && this.activeMp3Audio.paused) {
            this.activeMp3Audio.play().catch(() => {});
            this.ensureProgressTimer();
          }
        }
      }
    } catch {
      // Ignore browser audio policy errors
    }
    this.emitBgmState();
  }

  isMuted(): boolean {
    return this.muted;
  }

  getDiagnostics(): {
    currentTrack: BgmTrackId | null;
    playlistTrackId: PlaylistTrackId | null;
    unlocked: boolean;
    contextState: AudioContextState | 'uninitialized';
    channelCount: number;
    hasStereoCompressor: boolean;
    bgmScale: number;
    sfxScale: number;
  } {
    return {
      currentTrack: this.currentTrack,
      playlistTrackId: this.activePlaylistId,
      unlocked: this.userUnlocked,
      contextState: this.ctx?.state ?? 'uninitialized',
      channelCount: this.ctx?.destination.channelCount ?? 2,
      hasStereoCompressor: Boolean(this.masterLimiter),
      bgmScale: Number(this.getBgmGainScale().toFixed(3)),
      sfxScale: Number(this.getSfxGainScale().toFixed(3)),
    };
  }

  private getSfxGainScale(): number {
    if (this.muted) return 0;
    return this.masterVol * this.sfxVol;
  }

  private getBgmGainScale(): number {
    if (this.muted) return 0;
    return this.masterVol * this.bgmVol;
  }

  playPlaylistTrack(trackId: PlaylistTrackId, fromJukebox = true): void {
    const entry = this.playlist.find((t) => t.id === trackId);
    if (!entry || !entry.mp3Url) {
      return;
    }
    if (!this.isBackgrounded()) {
      this.userUnlocked = true;
    }
    this.isPausedByUser = false;
    this.jukeboxMode = fromJukebox;
    this.playPlaylistTrackInternal(trackId);
  }

  deleteBgmTrack(trackId: string): void {
    const idx = this.playlist.findIndex((t) => t.id === trackId);
    if (idx < 0) return;
    const removed = this.playlist[idx];
    const wasCurrent = this.activePlaylistId === trackId;
    const wasPlaying =
      wasCurrent && !this.isPausedByUser && Boolean(this.activeMp3Audio && !this.activeMp3Audio.paused);

    if (removed.isBuiltin) {
      this.deletedBuiltinIds.add(removed.id);
      saveDeletedBuiltinIds(this.deletedBuiltinIds);
    }
    if (removed.isObjectUrl && removed.mp3Url) {
      try {
        URL.revokeObjectURL(removed.mp3Url);
      } catch {
        // Ignore URL revoke error
      }
    }

    this.playlist = removeTrackFromPlaylist(this.playlist, trackId);

    if (this.playlist.length === 0) {
      this.activePlaylistId = null;
      this.jukeboxMode = false;
      this.isPausedByUser = false;
      this.clearProgressTimer();
      this.crossfadeOutCurrentMp3();
      this.runCrossfadeAnimation();
      this.emitBgmState();
      return;
    }

    if (wasCurrent) {
      const nextIndex = Math.min(idx, this.playlist.length - 1);
      const nextTrack = this.playlist[nextIndex];
      this.activePlaylistId = nextTrack.id;
      if (wasPlaying) {
        this.isPausedByUser = false;
        this.playPlaylistTrackInternal(nextTrack.id);
        return;
      }
      this.clearProgressTimer();
      this.crossfadeOutCurrentMp3();
      this.runCrossfadeAnimation();
    }

    this.emitBgmState();
  }

  addUploadedBgmFiles(files: FileList | File[]): BgmPlaylistEntry[] {
    const list = Array.from(files ?? []);
    const added: BgmPlaylistEntry[] = [];
    for (const file of list) {
      if (!file || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') continue;
      const cleanName = (file.name || 'Custom Track')
        .replace(/\.(mp3|wav|ogg|m4a|flac|aac|webm)$/i, '')
        .trim();
      const id = `custom_${Date.now()}_${this.uploadedSeq++}`;
      const objectUrl = URL.createObjectURL(file);
      this.playlist = addTrackToPlaylist(this.playlist, {
        id,
        title: cleanName || `Custom Track ${this.uploadedSeq}`,
        subtitleId: 'MP3 Kustom Perangkat',
        subtitleEn: 'Uploaded Device MP3',
        durationSec: 0,
        source: 'mp3',
        mp3Url: objectUrl,
        isBuiltin: false,
        isObjectUrl: true,
      });
      const inserted = this.playlist.find((t) => t.id === id);
      if (inserted) added.push(inserted);
    }
    this.emitBgmState();
    return added;
  }

  restoreDefaultPlaylist(): void {
    this.deletedBuiltinIds.clear();
    saveDeletedBuiltinIds(this.deletedBuiltinIds);
    const customTracks = this.playlist.filter((t) => !t.isBuiltin);
    this.playlist = compactBgmPlaylist([...DEFAULT_BUILTIN_BGM_TRACKS, ...customTracks]);
    this.emitBgmState();
  }

  toggleBgmPlayPause(): boolean {
    if (this.isBackgrounded()) return false;
    this.userUnlocked = true;
    const entry = this.getCurrentPlaylistEntry();
    if (!entry || !entry.mp3Url) {
      if (this.playlist.length > 0) {
        this.isPausedByUser = false;
        this.jukeboxMode = true;
        this.playPlaylistTrackInternal(this.playlist[0].id);
        return true;
      }
      return false;
    }

    const nextPaused = !this.isPausedByUser;
    this.isPausedByUser = nextPaused;
    try {
      if (nextPaused) {
        this.bgState = { ...this.bgState, resumeBgmPending: false };
        this.clearProgressTimer();
        if (this.activeMp3Audio) {
          this.activeMp3Audio.pause();
        }
      } else {
        if (this.activeMp3Audio) {
          this.activeMp3Audio.volume = Math.max(0, Math.min(1, this.getBgmGainScale()));
          this.activeMp3Audio.play().catch(() => {});
          this.ensureProgressTimer();
        } else {
          this.playPlaylistTrackInternal(entry.id);
        }
      }
    } catch {
      // Ignore browser audio policy errors
    }
    this.syncMasterGains();
    this.emitBgmState();
    return !this.isPausedByUser;
  }

  playNextTrack(): void {
    if (this.playlist.length === 0) return;
    if (!this.isBackgrounded()) {
      this.userUnlocked = true;
    }
    this.isPausedByUser = false;
    this.jukeboxMode = true;
    const nextId = getNextBgmTrackId(
      this.activePlaylistId,
      this.isShuffleEnabled,
      Math.random,
      this.playlist
    );
    if (nextId) {
      this.playPlaylistTrackInternal(nextId);
    }
  }

  playPrevTrack(): void {
    if (this.playlist.length === 0) return;
    if (!this.isBackgrounded()) {
      this.userUnlocked = true;
    }
    this.isPausedByUser = false;
    this.jukeboxMode = true;
    const prevId = getPrevBgmTrackId(this.activePlaylistId, this.playlist);
    if (prevId) {
      this.playPlaylistTrackInternal(prevId);
    }
  }

  toggleShuffle(): boolean {
    this.isShuffleEnabled = !this.isShuffleEnabled;
    this.emitBgmState();
    return this.isShuffleEnabled;
  }

  seekPlaylistTrack(targetSec: number): void {
    const entry = this.getCurrentPlaylistEntry();
    if (!entry || !this.activeMp3Audio) return;
    const dur =
      Number.isFinite(this.activeMp3Audio.duration) && this.activeMp3Audio.duration > 0
        ? this.activeMp3Audio.duration
        : entry.durationSec;
    const clamped = Math.max(0, Math.min(Math.max(1, dur), targetSec));
    try {
      this.activeMp3Audio.currentTime = clamped;
    } catch {
      // Ignore seek error before metadata load
    }
    this.emitBgmState();
  }

  setBgmTrack(track: BgmTrackId): void {
    if (typeof window === 'undefined') return;
    const mappedId = mapContextBgmToPlaylistId(track, this.playlist);
    this.currentTrack = track;
    if (this.jukeboxMode) {
      // Keep user's explicit Jukebox MP3 track running uninterrupted until user changes or stops it
      this.emitBgmState();
      return;
    }
    if (!mappedId) {
      this.activePlaylistId = null;
      this.bgState = { ...this.bgState, resumeBgmPending: false };
      this.clearProgressTimer();
      this.crossfadeOutCurrentMp3();
      this.runCrossfadeAnimation();
      this.emitBgmState();
      return;
    }
    if (this.activePlaylistId === mappedId && this.activeMp3Audio) {
      if (this.isBackgrounded()) {
        this.clearProgressTimer();
        try {
          this.activeMp3Audio.pause();
        } catch {
          // Ignore
        }
      }
      return;
    }
    this.playPlaylistTrackInternal(mappedId);
  }

  private playPlaylistTrackInternal(playlistId: PlaylistTrackId | null): void {
    if (typeof window === 'undefined') return;
    const entry = playlistId ? this.playlist.find((t) => t.id === playlistId) ?? null : null;
    this.activePlaylistId = entry ? entry.id : null;
    if (entry?.contextKey) {
      this.currentTrack = entry.contextKey;
    }

    if (!entry || !entry.mp3Url || this.isPausedByUser || this.getBgmGainScale() <= 0.001) {
      this.bgState = { ...this.bgState, resumeBgmPending: false };
      this.clearProgressTimer();
      this.crossfadeOutCurrentMp3();
      this.runCrossfadeAnimation();
      this.emitBgmState();
      return;
    }

    if (this.isBackgrounded()) {
      this.bgState = {
        ...this.bgState,
        resumeBgmPending: !this.bgState.unloading,
      };
      this.clearProgressTimer();
      this.clearFadeTimer();
      if (this.fadingOutMp3Audio) {
        this.stopAndClearMp3(this.fadingOutMp3Audio);
        this.fadingOutMp3Audio = null;
      }
      if (this.activeMp3Audio) {
        this.stopAndClearMp3(this.activeMp3Audio);
        this.activeMp3Audio = null;
      }
      this.emitBgmState();
      return;
    }

    this.crossfadeOutCurrentMp3();

    try {
      const audio = new Audio(entry.mp3Url);
      audio.preload = 'auto';
      audio.loop = !this.jukeboxMode;
      audio.volume = 0.01;
      audio.addEventListener('ended', () => {
        if (this.activeMp3Audio !== audio || this.isBackgrounded()) return;
        if (this.jukeboxMode) {
          this.playNextTrack();
        } else {
          audio.currentTime = 0;
          audio.play().catch(() => {});
        }
      });
      audio.addEventListener('loadedmetadata', () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          this.playlist = this.playlist.map((t) =>
            t.id === entry.id && t.durationSec <= 0
              ? { ...t, durationSec: Math.round(audio.duration) }
              : t
          );
        }
        this.emitBgmState();
      });
      this.activeMp3Audio = audio;
      audio.play().catch(() => {});
      this.ensureProgressTimer();
    } catch {
      // Fallback safely if Audio constructor fails
    }
    this.runCrossfadeAnimation();
    this.emitBgmState();
  }

  stopBgm(): void {
    this.currentTrack = null;
    this.activePlaylistId = null;
    this.jukeboxMode = false;
    this.bgState = { ...this.bgState, resumeBgmPending: false };
    this.clearProgressTimer();
    this.crossfadeOutCurrentMp3();
    this.runCrossfadeAnimation();
    this.emitBgmState();
  }


  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    jitter = 0.08,
    pan = 0
  ): void {
    if (this.isBackgrounded()) return;
    const scale = this.getSfxGainScale();
    if (scale <= 0.001) return;
    if (!Number.isFinite(freqStart) || !Number.isFinite(freqEnd) || !Number.isFinite(duration) || duration <= 0) {
      return;
    }
    try {
      const ctx = this.ensureContext();
      if (!ctx || !this.sfxMasterGain || ctx.state !== 'running') return;

      const now = ctx.currentTime;
      const pitchMod = 1 + (Math.random() * 2 - 1) * jitter;
      const finalVol = Math.max(0.001, volume);

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, freqStart * pitchMod), now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd * pitchMod), now + duration);

      gain.gain.setValueAtTime(finalVol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      this.connectWithPan(gain, this.sfxMasterGain, pan);
      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Ignore WebAudio scheduling errors
    }
  }

  playSlash(comboStep = 1): void {
    const base = 340 + comboStep * 75;
    const pan = comboStep % 2 === 0 ? -0.1 : 0.1;
    this.playTone(base, 110, 0.09, 'sawtooth', 0.11, 0.08, pan);
  }

  playHit(isCrit = false): void {
    const pan = (Math.random() * 2 - 1) * 0.12;
    if (isCrit) {
      this.playTone(620, 140, 0.14, 'square', 0.13, 0.06, pan);
      this.playTone(220, 65, 0.16, 'triangle', 0.15, 0.05, 0);
    } else {
      this.playTone(260, 85, 0.08, 'triangle', 0.11, 0.09, pan);
    }
  }

  playKill(): void {
    this.playTone(420, 90, 0.18, 'sawtooth', 0.12, 0.06);
  }

  playJump(): void {
    this.playTone(210, 480, 0.11, 'sine', 0.1, 0.05);
  }

  playDash(): void {
    this.playTone(540, 180, 0.12, 'triangle', 0.11, 0.06);
  }

  playPlayerHurt(): void {
    this.playTone(170, 58, 0.2, 'sawtooth', 0.15, 0.04);
  }

  playSkill(): void {
    this.playTone(260, 780, 0.22, 'sawtooth', 0.12, 0.05, -0.08);
    this.playTone(520, 210, 0.26, 'sine', 0.11, 0.05, 0.08);
  }

  playPortal(): void {
    this.playTone(330, 660, 0.22, 'sine', 0.11, 0.02, -0.1);
    this.playTone(495, 990, 0.26, 'triangle', 0.09, 0.02, 0.1);
  }

  playChestOrGacha(isHighRarity = false): void {
    if (this.isBackgrounded()) return;
    this.playTone(440, 660, 0.16, 'triangle', 0.12, 0.01, -0.08);
    if (typeof window === 'undefined') return;
    const t1 = window.setTimeout(() => {
      this.pendingSfxTimers.delete(t1);
      if (!this.isBackgrounded()) {
        this.playTone(660, 880, 0.2, 'sine', 0.12, 0.01, 0.08);
      }
    }, 90);
    this.pendingSfxTimers.add(t1);
    if (isHighRarity) {
      const t2 = window.setTimeout(() => {
        this.pendingSfxTimers.delete(t2);
        if (!this.isBackgrounded()) {
          this.playTone(880, 1320, 0.32, 'sine', 0.14, 0.01, 0);
        }
      }, 190);
      this.pendingSfxTimers.add(t2);
    }
  }

  playClick(): void {
    this.playTone(520, 320, 0.045, 'sine', 0.08, 0.03);
  }
}

export const gameAudio = new GameAudioEngine();
