import type { AudioSettings } from '../game/types';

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

export type PlaylistTrackId =
  | 'track_01'
  | 'track_02'
  | 'track_03'
  | 'track_04'
  | 'track_05'
  | 'track_06'
  | 'track_07'
  | 'track_08'
  | 'track_09'
  | 'track_10';

export interface BgmPlaylistEntry {
  id: PlaylistTrackId;
  numberLabel: string;
  title: string;
  subtitleId: string;
  subtitleEn: string;
  durationSec: number;
  source: 'mp3' | 'empty';
  mp3Url: string | null;
  contextKey?: BgmTrackId;
  isCalm?: boolean;
}

export const BGM_PLAYLIST: readonly BgmPlaylistEntry[] = [
  {
    id: 'track_01',
    numberLabel: '01',
    title: 'Slot 01 · Sanctuary',
    subtitleId: 'Slot MP3 kosong — hening tanpa musik sintetis',
    subtitleEn: 'Empty MP3 slot — silent (no synthesized BGM)',
    durationSec: 0,
    source: 'empty',
    mp3Url: null,
    contextKey: 'lobby',
    isCalm: true,
  },
  {
    id: 'track_02',
    numberLabel: '02',
    title: 'In Limine Tenebrarum',
    subtitleId: 'Orkestra Kegelapan Ambang Dungeon',
    subtitleEn: 'Threshold of Shadows Orchestral Theme',
    durationSec: 164,
    source: 'mp3',
    mp3Url: './assets/aistudio/In_limine_tenebrarum_b2916203.mp3',
    contextKey: 'stage_1',
  },
  {
    id: 'track_03',
    numberLabel: '03',
    title: 'Labyrinthum Noctis',
    subtitleId: 'Labirin Malam & Ketegangan Pertarungan',
    subtitleEn: 'Nocturnal Labyrinth Combat Theme',
    durationSec: 172,
    source: 'mp3',
    mp3Url: './assets/aistudio/Labyrinthum_Noctis_dab5b21a.mp3',
    contextKey: 'stage_2',
  },
  {
    id: 'track_04',
    numberLabel: '04',
    title: 'Janua Mortis',
    subtitleId: 'Gerbang Kematian & Duel Penjaga Kuil',
    subtitleEn: 'Gate of Death Boss Encounter Theme',
    durationSec: 168,
    source: 'mp3',
    mp3Url: './assets/aistudio/Janua_Mortis_59b1db44.mp3',
    contextKey: 'stage_5',
  },
  {
    id: 'track_05',
    numberLabel: '05',
    title: 'Slot 05 · Enchant',
    subtitleId: 'Slot MP3 kosong — hening tanpa musik sintetis',
    subtitleEn: 'Empty MP3 slot — silent (no synthesized BGM)',
    durationSec: 0,
    source: 'empty',
    mp3Url: null,
    contextKey: 'enchant',
    isCalm: true,
  },
  {
    id: 'track_06',
    numberLabel: '06',
    title: 'Sanguis Antiquus',
    subtitleId: 'Darah Kuno & Konfrontasi Abyssal',
    subtitleEn: 'Ancient Bloodline Abyssal Theme',
    durationSec: 178,
    source: 'mp3',
    mp3Url: './assets/aistudio/Sanguis_Antiquus_77e4538d.mp3',
    contextKey: 'stage_6',
  },
  {
    id: 'track_07',
    numberLabel: '07',
    title: 'Slot 07 · Cathedral',
    subtitleId: 'Slot MP3 kosong — siap diisi file MP3',
    subtitleEn: 'Empty MP3 slot — unassigned',
    durationSec: 0,
    source: 'empty',
    mp3Url: null,
    contextKey: 'stage_3',
  },
  {
    id: 'track_08',
    numberLabel: '08',
    title: 'Slot 08 · Abyssal Crypt',
    subtitleId: 'Slot MP3 kosong — siap diisi file MP3',
    subtitleEn: 'Empty MP3 slot — unassigned',
    durationSec: 0,
    source: 'empty',
    mp3Url: null,
    contextKey: 'stage_4',
  },
  {
    id: 'track_09',
    numberLabel: '09',
    title: 'Slot 09 · Dragon Caldera',
    subtitleId: 'Slot MP3 kosong — siap diisi file MP3',
    subtitleEn: 'Empty MP3 slot — unassigned',
    durationSec: 0,
    source: 'empty',
    mp3Url: null,
    contextKey: 'stage_9',
  },
  {
    id: 'track_10',
    numberLabel: '10',
    title: 'Slot 10 · Celestial Throne',
    subtitleId: 'Slot MP3 kosong — siap diisi file MP3',
    subtitleEn: 'Empty MP3 slot — unassigned',
    durationSec: 0,
    source: 'empty',
    mp3Url: null,
    contextKey: 'stage_10',
  },
] as const;

export const PLAYABLE_BGM_TRACKS = BGM_PLAYLIST.filter(
  (t) => t.source === 'mp3' && Boolean(t.mp3Url)
);

export function getBgmPlaylistEntry(id: PlaylistTrackId): BgmPlaylistEntry {
  return BGM_PLAYLIST.find((t) => t.id === id) ?? BGM_PLAYLIST[0];
}

export function getNextBgmTrackId(
  currentId: PlaylistTrackId,
  shuffle: boolean,
  rng: () => number = Math.random
): PlaylistTrackId {
  if (PLAYABLE_BGM_TRACKS.length === 0) return currentId;
  if (shuffle && PLAYABLE_BGM_TRACKS.length > 1) {
    const candidates = PLAYABLE_BGM_TRACKS.filter((t) => t.id !== currentId);
    const pick = candidates[Math.floor(rng() * candidates.length) % candidates.length];
    return pick?.id ?? PLAYABLE_BGM_TRACKS[0].id;
  }
  const startIdx = BGM_PLAYLIST.findIndex((t) => t.id === currentId);
  const len = BGM_PLAYLIST.length;
  for (let offset = 1; offset <= len; offset++) {
    const candidate = BGM_PLAYLIST[(Math.max(0, startIdx) + offset) % len];
    if (candidate.source === 'mp3' && candidate.mp3Url) {
      return candidate.id;
    }
  }
  return PLAYABLE_BGM_TRACKS[0].id;
}

export function getPrevBgmTrackId(currentId: PlaylistTrackId): PlaylistTrackId {
  if (PLAYABLE_BGM_TRACKS.length === 0) return currentId;
  const startIdx = BGM_PLAYLIST.findIndex((t) => t.id === currentId);
  const len = BGM_PLAYLIST.length;
  for (let offset = 1; offset <= len; offset++) {
    const idx = ((startIdx >= 0 ? startIdx : 0) - offset + len) % len;
    const candidate = BGM_PLAYLIST[idx];
    if (candidate.source === 'mp3' && candidate.mp3Url) {
      return candidate.id;
    }
  }
  return PLAYABLE_BGM_TRACKS[0].id;
}

export function mapContextBgmToPlaylistId(track: BgmTrackId): PlaylistTrackId {
  switch (track) {
    case 'title':
    case 'lobby':
      return 'track_01';
    case 'enchant':
      return 'track_05';
    case 'stage_1':
    case 'stage_7':
      return 'track_02';
    case 'stage_2':
    case 'stage_8':
      return 'track_03';
    case 'stage_3':
      return 'track_07';
    case 'stage_4':
      return 'track_08';
    case 'stage_5':
      return 'track_04';
    case 'stage_6':
      return 'track_06';
    case 'stage_9':
      return 'track_09';
    case 'stage_10':
      return 'track_10';
    default:
      return 'track_01';
  }
}

export interface BgmPlayerSnapshot {
  currentTrackId: PlaylistTrackId;
  isPlaying: boolean;
  isPaused: boolean;
  isShuffle: boolean;
  jukeboxActive: boolean;
  currentTimeSec: number;
  durationSec: number;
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

  private currentTrack: BgmTrackId | null = null;
  private activePlaylistId: PlaylistTrackId = 'track_01';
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

  constructor() {
    if (typeof window !== 'undefined') {
      this.attachUnlockListeners();
    }
  }

  private attachUnlockListeners(): void {
    if (this.listenersAttached || typeof window === 'undefined') return;
    this.listenersAttached = true;

    const tryUnlockAndResume = () => {
      this.userUnlocked = true;
      const ctx = this.ensureContext();
      if (ctx && ctx.state === 'suspended' && !this.muted) {
        ctx
          .resume()
          .then(() => {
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
        this.getBgmGainScale() > 0.001
      ) {
        this.ensureActivePlaybackRunning();
      }
      if (
        this.activeMp3Audio &&
        this.activeMp3Audio.paused &&
        !this.isPausedByUser &&
        this.getBgmGainScale() > 0.001
      ) {
        this.activeMp3Audio.play().catch(() => {});
      }
    };

    const onFocusOrVisible = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (this.userUnlocked && this.ctx && this.ctx.state === 'suspended' && !this.muted) {
        this.ctx.resume().catch(() => {});
      }
    };

    window.addEventListener('pointerdown', tryUnlockAndResume, true);
    window.addEventListener('touchstart', tryUnlockAndResume, true);
    window.addEventListener('click', tryUnlockAndResume, true);
    window.addEventListener('keydown', tryUnlockAndResume, true);
    window.addEventListener('focus', onFocusOrVisible);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onFocusOrVisible);
    }
  }

  private ensureActivePlaybackRunning(): void {
    const entry = getBgmPlaylistEntry(this.activePlaylistId);
    if (entry.source === 'mp3' && entry.mp3Url && !this.activeMp3Audio) {
      this.playPlaylistTrackInternal(this.activePlaylistId);
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined' || !this.userUnlocked) return null;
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

    if (!this.muted && this.ctx.state === 'suspended') {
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
    const bgmScale = this.isPausedByUser ? 0 : this.getBgmGainScale();
    if (ctx && this.sfxMasterGain) {
      this.sfxMasterGain.gain.setTargetAtTime(this.getSfxGainScale(), ctx.currentTime, 0.02);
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
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    this.mp3FadeScale = 0.02;
    const steps = 14;
    let tick = 0;
    const startVol = this.fadingOutMp3Audio?.volume ?? 0;

    this.fadeTimer = window.setInterval(() => {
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
        if (this.fadeTimer !== null) {
          window.clearInterval(this.fadeTimer);
          this.fadeTimer = null;
        }
        if (this.fadingOutMp3Audio) {
          this.stopAndClearMp3(this.fadingOutMp3Audio);
          this.fadingOutMp3Audio = null;
        }
      }
    }, 40);
  }

  private ensureProgressTimer(): void {
    if (typeof window === 'undefined' || this.progressTimer !== null) return;
    this.progressTimer = window.setInterval(() => {
      const entry = getBgmPlaylistEntry(this.activePlaylistId);
      if (
        entry.source !== 'mp3' ||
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

  getBgmPlayerState(): BgmPlayerSnapshot {
    const entry = getBgmPlaylistEntry(this.activePlaylistId);
    const hasMp3 = entry.source === 'mp3' && Boolean(entry.mp3Url);
    const mp3Dur =
      hasMp3 &&
      this.activeMp3Audio &&
      Number.isFinite(this.activeMp3Audio.duration) &&
      this.activeMp3Audio.duration > 0
        ? this.activeMp3Audio.duration
        : entry.durationSec;
    const mp3Cur = hasMp3 && this.activeMp3Audio ? this.activeMp3Audio.currentTime || 0 : 0;
    const playing =
      hasMp3 &&
      !this.isPausedByUser &&
      !this.muted &&
      this.getBgmGainScale() > 0.001 &&
      Boolean(this.activeMp3Audio) &&
      !this.activeMp3Audio!.paused;

    return {
      currentTrackId: this.activePlaylistId,
      isPlaying: playing,
      isPaused: this.isPausedByUser,
      isShuffle: this.isShuffleEnabled,
      jukeboxActive: this.jukeboxMode,
      currentTimeSec: Math.max(0, Math.min(mp3Dur, mp3Cur)),
      durationSec: mp3Dur,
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
      cb(snap);
    }
  }

  setAudioSettings(settings: AudioSettings): void {
    this.masterVol = Math.max(0, Math.min(1, settings.masterVolume / 100));
    this.bgmVol = Math.max(0, Math.min(1, settings.bgmVolume / 100));
    this.sfxVol = Math.max(0, Math.min(1, settings.sfxVolume / 100));
    this.muted = settings.muted;
    this.syncMasterGains();

    if (this.muted || this.masterVol <= 0.001 || this.bgmVol <= 0.001) {
      this.clearProgressTimer();
      if (this.activeMp3Audio) {
        this.activeMp3Audio.pause();
      }
    } else if (!this.isPausedByUser) {
      this.ensureActivePlaybackRunning();
      const entry = getBgmPlaylistEntry(this.activePlaylistId);
      if (entry.source === 'mp3' && this.activeMp3Audio && this.activeMp3Audio.paused) {
        this.activeMp3Audio.play().catch(() => {});
        this.ensureProgressTimer();
      }
    }
    this.emitBgmState();
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    this.syncMasterGains();
    if (muted) {
      this.clearProgressTimer();
      if (this.activeMp3Audio) {
        this.activeMp3Audio.pause();
      }
    } else {
      const ctx = this.ensureContext();
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      if (!this.isPausedByUser) {
        this.ensureActivePlaybackRunning();
        const entry = getBgmPlaylistEntry(this.activePlaylistId);
        if (entry.source === 'mp3' && this.activeMp3Audio && this.activeMp3Audio.paused) {
          this.activeMp3Audio.play().catch(() => {});
          this.ensureProgressTimer();
        }
      }
    }
    this.emitBgmState();
  }

  isMuted(): boolean {
    return this.muted;
  }

  getDiagnostics(): {
    currentTrack: BgmTrackId | null;
    playlistTrackId: PlaylistTrackId;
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

  /**
   * Play an assigned MP3 track explicitly from BGM Library (ignores empty unassigned slots).
   */
  playPlaylistTrack(trackId: PlaylistTrackId, fromJukebox = true): void {
    const entry = getBgmPlaylistEntry(trackId);
    if (entry.source !== 'mp3' || !entry.mp3Url) {
      return;
    }
    this.userUnlocked = true;
    this.isPausedByUser = false;
    this.jukeboxMode = fromJukebox;
    this.playPlaylistTrackInternal(trackId);
  }

  toggleBgmPlayPause(): boolean {
    this.userUnlocked = true;
    const entry = getBgmPlaylistEntry(this.activePlaylistId);
    if (entry.source !== 'mp3' || !entry.mp3Url) {
      // If currently positioned on an empty slot, start the first playable MP3 in Jukebox mode
      if (PLAYABLE_BGM_TRACKS.length > 0) {
        this.isPausedByUser = false;
        this.jukeboxMode = true;
        this.playPlaylistTrackInternal(PLAYABLE_BGM_TRACKS[0].id);
        return true;
      }
      return false;
    }

    const nextPaused = !this.isPausedByUser;
    this.isPausedByUser = nextPaused;
    if (nextPaused) {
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
        this.playPlaylistTrackInternal(this.activePlaylistId);
      }
    }
    this.syncMasterGains();
    this.emitBgmState();
    return !this.isPausedByUser;
  }

  playNextTrack(): void {
    if (PLAYABLE_BGM_TRACKS.length === 0) return;
    this.userUnlocked = true;
    this.isPausedByUser = false;
    this.jukeboxMode = true;
    const nextId = getNextBgmTrackId(this.activePlaylistId, this.isShuffleEnabled);
    this.playPlaylistTrackInternal(nextId);
  }

  playPrevTrack(): void {
    if (PLAYABLE_BGM_TRACKS.length === 0) return;
    this.userUnlocked = true;
    this.isPausedByUser = false;
    this.jukeboxMode = true;
    const prevId = getPrevBgmTrackId(this.activePlaylistId);
    this.playPlaylistTrackInternal(prevId);
  }

  toggleShuffle(): boolean {
    this.isShuffleEnabled = !this.isShuffleEnabled;
    this.emitBgmState();
    return this.isShuffleEnabled;
  }

  seekPlaylistTrack(targetSec: number): void {
    const entry = getBgmPlaylistEntry(this.activePlaylistId);
    if (entry.source !== 'mp3' || !this.activeMp3Audio) return;
    const dur =
      Number.isFinite(this.activeMp3Audio.duration) && this.activeMp3Audio.duration > 0
        ? this.activeMp3Audio.duration
        : entry.durationSec;
    const clamped = Math.max(0, Math.min(dur, targetSec));
    try {
      this.activeMp3Audio.currentTime = clamped;
    } catch {
      // Ignore seek error before metadata load
    }
    this.emitBgmState();
  }

  setBgmTrack(track: BgmTrackId): void {
    if (typeof window === 'undefined') return;
    const mappedId = mapContextBgmToPlaylistId(track);
    this.currentTrack = track;
    if (this.jukeboxMode) {
      // Keep user's explicit Jukebox MP3 track running uninterrupted until user changes or stops it
      this.emitBgmState();
      return;
    }
    const entry = getBgmPlaylistEntry(mappedId);
    if (
      this.activePlaylistId === mappedId &&
      ((entry.source === 'mp3' && this.activeMp3Audio) || entry.source === 'empty')
    ) {
      return;
    }
    this.playPlaylistTrackInternal(mappedId);
  }

  private playPlaylistTrackInternal(playlistId: PlaylistTrackId): void {
    if (typeof window === 'undefined') return;
    const entry = getBgmPlaylistEntry(playlistId);
    this.activePlaylistId = playlistId;
    if (entry.contextKey) {
      this.currentTrack = entry.contextKey;
    }

    // Empty slots or muted/paused state must stay completely silent (zero procedural/placeholder BGM)
    if (
      entry.source !== 'mp3' ||
      !entry.mp3Url ||
      this.isPausedByUser ||
      this.getBgmGainScale() <= 0.001
    ) {
      this.clearProgressTimer();
      this.crossfadeOutCurrentMp3();
      this.runCrossfadeAnimation();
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
        if (this.activeMp3Audio !== audio) return;
        if (this.jukeboxMode) {
          this.playNextTrack();
        } else {
          audio.currentTime = 0;
          audio.play().catch(() => {});
        }
      });
      audio.addEventListener('loadedmetadata', () => {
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
    this.jukeboxMode = false;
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
    const scale = this.getSfxGainScale();
    if (scale <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxMasterGain) return;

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
    this.playTone(440, 660, 0.16, 'triangle', 0.12, 0.01, -0.08);
    setTimeout(() => this.playTone(660, 880, 0.2, 'sine', 0.12, 0.01, 0.08), 90);
    if (isHighRarity) {
      setTimeout(() => this.playTone(880, 1320, 0.32, 'sine', 0.14, 0.01, 0), 190);
    }
  }

  playClick(): void {
    this.playTone(520, 320, 0.045, 'sine', 0.08, 0.03);
  }
}

export const gameAudio = new GameAudioEngine();
