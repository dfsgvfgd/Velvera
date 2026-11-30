import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  BGM_PLAYLIST,
  type BgmPlayerSnapshot,
  gameAudio,
  getBgmPlaylistEntry,
} from '../engine/audio';
import { getUiStrings } from '../game/i18n';
import type { LanguageCode } from '../game/types';

/** 16-bit Pixel Art Music Note Icon (crisp edges, dark-fantasy gold & violet palette) */
export const PixelMusicNoteIcon: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={className}
    aria-hidden="true"
  >
    {/* Double beamed eighth notes */}
    <rect x="6" y="2" width="7" height="2" fill="#FACC15" />
    <rect x="6" y="3" width="7" height="1" fill="#CA8A04" />
    <rect x="6" y="4" width="2" height="7" fill="#E6C98F" />
    <rect x="11" y="4" width="2" height="6" fill="#E6C98F" />
    {/* Left note head */}
    <rect x="3" y="10" width="4" height="3" fill="#C084FC" />
    <rect x="4" y="9" width="3" height="1" fill="#E9D5FF" />
    <rect x="4" y="11" width="1" height="1" fill="#F8FAFC" />
    {/* Right note head */}
    <rect x="8" y="9" width="4" height="3" fill="#C084FC" />
    <rect x="9" y="8" width="3" height="1" fill="#E9D5FF" />
    <rect x="9" y="10" width="1" height="1" fill="#F8FAFC" />
  </svg>
);

/** 16-bit Pixel Art Play / Pause Toggle Icon */
export const PixelPlayPauseIcon: React.FC<{
  playing: boolean;
  className?: string;
}> = ({ playing, className = 'w-5 h-5' }) =>
  playing ? (
    <svg
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {/* Pause twin pillars */}
      <rect x="3" y="2" width="4" height="12" fill="#FACC15" />
      <rect x="4" y="3" width="2" height="10" fill="#FEF08A" />
      <rect x="9" y="2" width="4" height="12" fill="#FACC15" />
      <rect x="10" y="3" width="2" height="10" fill="#FEF08A" />
    </svg>
  ) : (
    <svg
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {/* Stepped pixel play triangle */}
      <rect x="4" y="2" width="2" height="12" fill="#4ADE80" />
      <rect x="6" y="3" width="2" height="10" fill="#86EFAC" />
      <rect x="8" y="4" width="2" height="8" fill="#4ADE80" />
      <rect x="10" y="5" width="2" height="6" fill="#22C55E" />
      <rect x="12" y="6" width="1" height="4" fill="#16A34A" />
    </svg>
  );

const PixelPrevIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="2" y="3" width="2" height="10" fill="currentColor" />
    <rect x="11" y="3" width="2" height="10" fill="currentColor" />
    <rect x="9" y="4" width="2" height="8" fill="currentColor" />
    <rect x="7" y="5" width="2" height="6" fill="currentColor" />
    <rect x="5" y="6" width="2" height="4" fill="currentColor" />
  </svg>
);

const PixelNextIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="3" y="3" width="2" height="10" fill="currentColor" />
    <rect x="5" y="4" width="2" height="8" fill="currentColor" />
    <rect x="7" y="5" width="2" height="6" fill="currentColor" />
    <rect x="9" y="6" width="2" height="4" fill="currentColor" />
    <rect x="12" y="3" width="2" height="10" fill="currentColor" />
  </svg>
);

const PixelShuffleIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="2" y="4" width="3" height="2" fill="currentColor" />
    <rect x="5" y="6" width="2" height="2" fill="currentColor" />
    <rect x="7" y="8" width="2" height="2" fill="currentColor" />
    <rect x="9" y="10" width="4" height="2" fill="currentColor" />
    <rect x="12" y="9" width="2" height="4" fill="currentColor" />
    <rect x="2" y="10" width="3" height="2" fill="currentColor" />
    <rect x="7" y="6" width="2" height="2" fill="currentColor" />
    <rect x="9" y="4" width="4" height="2" fill="currentColor" />
    <rect x="12" y="3" width="2" height="4" fill="currentColor" />
  </svg>
);

function formatClockSec(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface BgmLibraryModalProps {
  open: boolean;
  language: LanguageCode;
  onClose: () => void;
}

export const BgmLibraryModal: React.FC<BgmLibraryModalProps> = ({
  open,
  language,
  onClose,
}) => {
  const [snap, setSnap] = useState<BgmPlayerSnapshot>(() => gameAudio.getBgmPlayerState());

  useEffect(() => {
    if (!open) return;
    return gameAudio.subscribeBgmState(setSnap);
  }, [open]);

  if (!open) return null;

  const t = getUiStrings(language);
  const currentEntry = getBgmPlaylistEntry(snap.currentTrackId);
  const isCurrentMp3 = currentEntry.source === 'mp3' && Boolean(currentEntry.mp3Url);
  const duration = isCurrentMp3 ? Math.max(1, snap.durationSec || currentEntry.durationSec) : 0;
  const pct =
    isCurrentMp3 && duration > 0
      ? Math.max(0, Math.min(100, (snap.currentTimeSec / duration) * 100))
      : 0;
  const mp3Count = BGM_PLAYLIST.filter((tr) => tr.source === 'mp3' && Boolean(tr.mp3Url)).length;

  return (
    <div
      data-testid="bgm-library-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 [@media(max-height:520px)]:p-2 bg-[#05060A]/88"
      role="dialog"
      aria-modal="true"
      aria-label={t.bgmLibraryTitle}
    >
      <div className="df-modal-frame w-full max-w-2xl max-h-[92dvh] flex flex-col rounded-[6px] overflow-hidden shadow-2xl border-2 border-[#8A7656]">
        {/* Header */}
        <div className="df-modal-header flex items-center justify-between gap-3 px-4 sm:px-5 py-3 [@media(max-height:520px)]:py-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 [@media(max-height:520px)]:w-7 [@media(max-height:520px)]:h-7 rounded-[4px] border border-[#FACC15]/70 bg-[#141222] flex items-center justify-center shrink-0">
              <PixelMusicNoteIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-base font-bold text-[#FACC15] tracking-wider truncate">
                {t.bgmLibraryTitle}
              </h2>
              <p className="text-[11px] text-[#94A3B8] truncate">{t.bgmLibrarySubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            data-testid="bgm-library-close-btn"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="w-8 h-8 flex items-center justify-center rounded-[4px] border border-[#5D5343] bg-[#161824] hover:border-[#FACC15] text-[#E2E8F0] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Now Playing & Transport Controls */}
        <div
          data-testid="bgm-now-playing-card"
          className="px-4 sm:px-5 py-3 [@media(max-height:520px)]:py-2 bg-[#10111C] border-b border-[#2B2740] space-y-2.5 [@media(max-height:520px)]:space-y-1.5 shrink-0"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[10px] font-mono-num uppercase tracking-wider">
                <span className="text-[#C084FC] font-bold">{t.bgmNowPlaying}</span>
                <span className="px-1.5 py-[1px] rounded-[2px] border border-[#8A7656]/70 bg-[#1A1625] text-[#FEF08A] font-bold">
                  #{currentEntry.numberLabel}
                </span>
                <span
                  className={`px-1.5 py-[1px] rounded-[2px] font-bold ${
                    isCurrentMp3
                      ? 'bg-[#2B1740] border border-[#A855F7]/70 text-[#E9D5FF]'
                      : 'bg-[#171923] border border-[#3B4058] text-[#94A3B8]'
                  }`}
                >
                  {isCurrentMp3 ? 'MP3 OST' : t.bgmEmptySlotBadge}
                </span>
              </div>
              <div className="font-display text-base sm:text-lg [@media(max-height:520px)]:text-sm font-bold text-[#F8FAFC] truncate mt-0.5">
                {currentEntry.title}
              </div>
              <div className="text-[11px] text-[#94A3B8] truncate">
                {language === 'en' ? currentEntry.subtitleEn : currentEntry.subtitleId}
              </div>
            </div>

            <div className="text-right shrink-0 font-mono-num">
              <span
                className={`inline-block px-2 py-0.5 rounded-[3px] text-[10px] font-bold border ${
                  !isCurrentMp3
                    ? 'bg-[#161824] border-[#3B4058] text-[#94A3B8]'
                    : snap.isPlaying
                      ? 'bg-[#12261C] border-[#4ADE80]/60 text-[#86EFAC]'
                      : 'bg-[#22191C] border-[#FACC15]/50 text-[#FDE047]'
                }`}
              >
                {!isCurrentMp3
                  ? t.bgmSilentStatus
                  : snap.isPlaying
                    ? t.bgmPlayingStatus
                    : t.bgmPausedStatus}
              </span>
            </div>
          </div>

          {/* Interactive Seek Progress Bar */}
          <div className="space-y-1">
            <button
              type="button"
              data-testid="bgm-progress-bar"
              aria-label="Seek BGM"
              disabled={!isCurrentMp3}
              onClick={(e) => {
                if (!isCurrentMp3 || duration <= 0) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
                gameAudio.seekPlaylistTrack(ratio * duration);
              }}
              className="w-full h-2.5 bg-[#07080D] border border-[#343850] rounded-[2px] overflow-hidden cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 block"
            >
              <div
                className="h-full transition-[width] duration-150"
                style={{
                  width: `${pct}%`,
                  background: 'linear-gradient(90deg, #9333EA 0%, #FACC15 100%)',
                }}
              />
            </button>
            <div className="flex items-center justify-between text-[10px] font-mono-num text-[#94A3B8]">
              <span>{isCurrentMp3 ? formatClockSec(snap.currentTimeSec) : '--:--'}</span>
              <span>{isCurrentMp3 ? formatClockSec(duration) : '--:--'}</span>
            </div>
          </div>

          {/* Transport Bar: Prev, Play/Pause, Next, Shuffle */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="bgm-prev-btn"
                onClick={() => {
                  gameAudio.playClick();
                  gameAudio.playPrevTrack();
                }}
                aria-label={t.bgmPreviousBtn}
                title={t.bgmPreviousBtn}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[4px] border border-[#474D66] bg-[#161826] hover:border-[#FACC15] text-[#E2E8F0] text-xs font-semibold cursor-pointer"
              >
                <PixelPrevIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{language === 'en' ? 'Prev' : 'Sblm'}</span>
              </button>

              <button
                type="button"
                data-testid="bgm-play-pause-btn"
                onClick={() => {
                  gameAudio.playClick();
                  gameAudio.toggleBgmPlayPause();
                }}
                aria-label={snap.isPlaying ? t.bgmPauseBtn : t.bgmPlayBtn}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-[4px] border-2 border-[#D4B475] bg-[#241939] hover:bg-[#322250] text-[#FEF08A] text-xs font-bold cursor-pointer"
              >
                <PixelPlayPauseIcon playing={snap.isPlaying} className="w-4 h-4" />
                <span>{snap.isPlaying ? t.bgmPauseBtn : t.bgmPlayBtn}</span>
              </button>

              <button
                type="button"
                data-testid="bgm-next-btn"
                onClick={() => {
                  gameAudio.playClick();
                  gameAudio.playNextTrack();
                }}
                aria-label={t.bgmNextBtn}
                title={t.bgmNextBtn}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[4px] border border-[#474D66] bg-[#161826] hover:border-[#FACC15] text-[#E2E8F0] text-xs font-semibold cursor-pointer"
              >
                <span className="hidden sm:inline">{language === 'en' ? 'Next' : 'Brkt'}</span>
                <PixelNextIcon className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              data-testid="bgm-shuffle-btn"
              onClick={() => {
                gameAudio.playClick();
                gameAudio.toggleShuffle();
              }}
              aria-pressed={snap.isShuffle}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] border text-xs font-bold cursor-pointer ${
                snap.isShuffle
                  ? 'border-[#C084FC] bg-[#2B1740] text-[#F3E8FF]'
                  : 'border-[#3C4157] bg-[#141622] text-[#94A3B8] hover:text-[#E2E8F0]'
              }`}
            >
              <PixelShuffleIcon className="w-3.5 h-3.5" />
              <span>{snap.isShuffle ? t.bgmShuffleOn : t.bgmShuffleOff}</span>
            </button>
          </div>
        </div>

        {/* 10-Slot Playlist (4 Real MP3 OST + 6 Silent Unassigned Slots) */}
        <div className="flex-1 overflow-y-auto abyss-scroll p-3 sm:p-4 space-y-1.5 bg-[#0A0B12]">
          <div className="flex items-center justify-between px-1 pb-1 text-[11px] font-mono-num text-[#94A3B8]">
            <span className="font-bold uppercase tracking-wider text-[#CBD5E1]">
              {t.bgmTrackListTitle}
            </span>
            <span>
              {mp3Count}/{BGM_PLAYLIST.length} MP3
            </span>
          </div>

          {BGM_PLAYLIST.map((track) => {
            const hasMp3 = track.source === 'mp3' && Boolean(track.mp3Url);
            const isActive = snap.currentTrackId === track.id;
            const isRowPlaying = isActive && snap.isPlaying && hasMp3;
            return (
              <div
                key={track.id}
                data-testid={`bgm-track-row-${track.id}`}
                data-active={isActive ? 'true' : 'false'}
                data-source={track.source}
                className={`flex items-center justify-between gap-2.5 px-3 py-2 [@media(max-height:520px)]:py-1.5 rounded-[5px] border transition-colors ${
                  !hasMp3
                    ? 'border-[#1E202E] bg-[#0D0E16]/80 opacity-65'
                    : isActive
                      ? 'border-[#FACC15]/85 bg-gradient-to-r from-[#241638] via-[#171828] to-[#12131E]'
                      : 'border-[#252838] bg-[#11131D] hover:border-[#4B506B]'
                }`}
              >
                <button
                  type="button"
                  disabled={!hasMp3}
                  onClick={() => {
                    if (!hasMp3) return;
                    gameAudio.playClick();
                    if (isActive) {
                      gameAudio.toggleBgmPlayPause();
                    } else {
                      gameAudio.playPlaylistTrack(track.id, true);
                    }
                  }}
                  className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer disabled:cursor-not-allowed"
                >
                  <span
                    className={`w-7 h-7 rounded-[3px] border font-mono-num text-[11px] font-bold flex items-center justify-center shrink-0 ${
                      !hasMp3
                        ? 'border-[#26293A] bg-[#090A10] text-[#64748B]'
                        : isActive
                          ? 'border-[#FACC15] bg-[#30204A] text-[#FEF08A]'
                          : 'border-[#33384D] bg-[#0B0C14] text-[#94A3B8]'
                    }`}
                  >
                    {track.numberLabel}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-xs sm:text-sm font-bold truncate ${
                          !hasMp3
                            ? 'text-[#94A3B8]'
                            : isActive
                              ? 'text-[#FEF08A]'
                              : 'text-[#F8FAFC]'
                        }`}
                      >
                        {track.title}
                      </span>
                      {hasMp3 ? (
                        <span className="px-1 py-[1px] rounded-[2px] bg-[#2D1745] border border-[#A855F7]/60 text-[9px] font-mono-num font-bold text-[#E9D5FF] shrink-0">
                          MP3
                        </span>
                      ) : (
                        <span className="px-1 py-[1px] rounded-[2px] bg-[#161824] border border-[#33384D] text-[9px] font-mono-num font-bold text-[#64748B] shrink-0">
                          {t.bgmEmptySlotBadge}
                        </span>
                      )}
                    </div>
                    <div className="text-[10.5px] text-[#94A3B8] truncate">
                      {language === 'en' ? track.subtitleEn : track.subtitleId}
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="hidden sm:inline font-mono-num text-[10.5px] text-[#94A3B8]">
                    {hasMp3 ? formatClockSec(isActive ? duration : track.durationSec) : '--:--'}
                  </span>
                  <button
                    type="button"
                    disabled={!hasMp3}
                    data-testid={`bgm-row-toggle-${track.id}`}
                    aria-label={`${isRowPlaying ? t.bgmPauseBtn : t.bgmPlayBtn} ${track.title}`}
                    onClick={() => {
                      if (!hasMp3) return;
                      gameAudio.playClick();
                      if (isActive) {
                        gameAudio.toggleBgmPlayPause();
                      } else {
                        gameAudio.playPlaylistTrack(track.id, true);
                      }
                    }}
                    className={`w-8 h-8 rounded-[4px] border flex items-center justify-center cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                      isRowPlaying
                        ? 'border-[#FACC15] bg-[#2D1D46]'
                        : 'border-[#3B4058] bg-[#161824] hover:border-[#C084FC]'
                    }`}
                  >
                    <PixelPlayPauseIcon playing={isRowPlaying} className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Hint */}
        <div className="px-4 py-2 bg-[#0D0E16] border-t border-[#252838] text-[10.5px] text-[#94A3B8] flex items-center justify-between shrink-0">
          <span>{t.bgmLoopAllHint}</span>
          <span className="font-mono-num text-[#C084FC]">MP3 OST ∞</span>
        </div>
      </div>
    </div>
  );
};

