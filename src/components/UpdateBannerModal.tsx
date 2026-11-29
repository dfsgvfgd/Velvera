import React from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import type { LanguageCode } from '../game/types';
import { useAppVersionCheck } from '../hooks/useAppVersionCheck';

interface UpdateBannerModalProps {
  language: LanguageCode;
}

export const UpdateBannerModal: React.FC<UpdateBannerModalProps> = ({ language }) => {
  const { updateAvailable, isUpdating, triggerUpdate } = useAppVersionCheck();

  if (!updateAvailable) {
    return null;
  }

  const titleText =
    language === 'en'
      ? 'New update available! Loading latest version...'
      : 'Update baru tersedia! Memuat versi terbaru...';
  const hintText =
    language === 'en'
      ? 'Your saved progress and custom button layout remain safely stored.'
      : 'Progres & pengaturan tombol kustom Anda tetap aman tersimpan.';
  const buttonLabel = isUpdating
    ? language === 'en'
      ? 'Updating...'
      : 'Memuat Update...'
    : language === 'en'
      ? 'Update Now'
      : 'Update Sekarang';

  return (
    <div
      data-testid="app-update-popup"
      role="status"
      aria-live="polite"
      className="fixed top-3 left-1/2 -translate-x-1/2 z-[80] w-[min(92vw,440px)] px-4 py-3 rounded-lg border border-[#FACC15]/80 bg-[#0D101B]/96 shadow-[0_14px_40px_rgba(0,0,0,0.85)] flex items-center justify-between gap-3"
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded bg-[#1B172F] border border-[#C084FC]/60 flex items-center justify-center shrink-0 mt-0.5">
          <Sparkles className="w-4 h-4 text-[#FACC15]" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-bold text-[#F8FAFC] leading-snug">{titleText}</div>
          <p className="text-[10px] text-[#94A3B8] leading-snug mt-0.5">{hintText}</p>
        </div>
      </div>

      <button
        type="button"
        data-testid="app-update-now-btn"
        disabled={isUpdating}
        onClick={triggerUpdate}
        className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#C084FC] hover:bg-[#D8B4FE] disabled:opacity-60 text-[11px] font-bold text-[#09090E] cursor-pointer whitespace-nowrap"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${isUpdating ? 'animate-spin' : ''}`} />
        <span>{buttonLabel}</span>
      </button>
    </div>
  );
};
