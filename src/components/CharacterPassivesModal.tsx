import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import {
  getLocalizedCharacterMeta,
  getLocalizedHeroInnatePassives,
  PASSIVE_CHARACTER_ORDER,
} from '../game/progression';
import type { LanguageCode } from '../game/types';
import { CleanPortrait } from './CleanPortrait';
import { PassivePixelIcon } from './PassivePixelIcon';

interface CharacterPassivesModalProps {
  open: boolean;
  language?: LanguageCode;
  onClose: () => void;
}

export const CharacterPassivesModal: React.FC<CharacterPassivesModalProps> = ({
  open,
  language = 'id',
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      data-testid="character-passives-modal"
      className="fixed inset-0 z-50 bg-[#05060A]/85 backdrop-blur-xs flex items-center justify-center p-2 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="character-passives-title"
    >
      <div className="relative w-full max-w-4xl max-h-[94vh] rounded-[6px] border-2 border-[#8A7656]/90 bg-gradient-to-b from-[#131522] via-[#0E1019] to-[#0A0B12] shadow-[0_0_52px_rgba(0,0,0,0.92),inset_0_0_0_1px_rgba(91,65,136,0.45)] flex flex-col overflow-hidden">
        {/* Ornate dark-gold corner brackets */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1 left-1 w-3 h-3 border-t-2 border-l-2 border-[#D4B475]/70"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1 right-1 w-3 h-3 border-t-2 border-r-2 border-[#D4B475]/70"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 left-1 w-3 h-3 border-b-2 border-l-2 border-[#D4B475]/70"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 right-1 w-3 h-3 border-b-2 border-r-2 border-[#D4B475]/70"
        />

        {/* Header */}
        <div className="relative flex items-center justify-center px-12 py-2.5 sm:py-3 border-b border-[#8A7656]/45 bg-[#10121D] shrink-0">
          <h2
            id="character-passives-title"
            className="font-display text-sm sm:text-xl font-extrabold tracking-[0.12em] text-[#E6C98F] uppercase text-center"
          >
            {language === 'en' ? 'CHARACTER PASSIVES' : 'PASIF KARAKTER'}
          </h2>
          <button
            type="button"
            data-testid="character-passives-close-btn"
            onClick={onClose}
            aria-label={language === 'en' ? 'Close' : 'Tutup'}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-[4px] border border-[#475069] bg-[#1A1E2E] hover:border-[#E6C98F] hover:text-[#F8FAFC] text-[#CBD5E1] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 5 Character Passive Rows (Velvera, Luna, Seraphina, Lyria, Lyra) */}
        <div className="flex-1 overflow-y-auto abyss-scroll p-2.5 sm:p-4 space-y-2 sm:space-y-2.5 [@media(max-height:520px)]:p-2.5 [@media(max-height:520px)]:space-y-2">
          {PASSIVE_CHARACTER_ORDER.map((heroId) => {
            const meta = getLocalizedCharacterMeta(heroId, language);
            const passives = getLocalizedHeroInnatePassives(heroId, language);

            return (
              <div
                key={heroId}
                data-testid={`passive-row-${heroId}`}
                className="flex flex-col sm:flex-row items-stretch gap-2 sm:gap-2.5"
              >
                {/* Hero Pixel Portrait */}
                <div className="flex items-center gap-2 sm:block shrink-0">
                  <div
                    className="w-14 h-14 sm:w-[76px] sm:h-[76px] rounded-[4px] border-2 border-[#6C5D45] overflow-hidden flex items-center justify-center shrink-0"
                    style={{
                      background: `radial-gradient(circle at 50% 38%, ${meta.accentHex}30 0%, #090B12 78%)`,
                    }}
                  >
                    <CleanPortrait
                      src={meta.portraitPath}
                      alt={meta.name}
                      className="w-full h-full object-contain pixelated"
                    />
                  </div>
                  <span className="sm:hidden font-display text-xs font-bold uppercase tracking-wide text-[#E6C98F]">
                    {meta.name}
                  </span>
                </div>

                {/* 2 Permanent Passive Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 flex-1">
                  {passives.map((p) => (
                    <div
                      key={p.id}
                      data-testid={`passive-overview-card-${p.id}`}
                      className="rounded-[4px] border border-[#3E435A] bg-gradient-to-b from-[#171A28] to-[#11131E] px-2.5 py-2 sm:px-3 sm:py-2.5 flex items-center gap-2.5 sm:gap-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                    >
                      <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-[4px] border border-[#5B5343] bg-[#0B0D14] p-0.5 shrink-0 flex items-center justify-center overflow-hidden">
                        <PassivePixelIcon passiveId={p.id} className="w-full h-full" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="text-xs sm:text-[13px] font-bold text-[#F8FAFC] leading-tight">
                            {p.name}
                          </span>
                          <span
                            data-testid={`passive-owner-tag-${p.id}`}
                            className="px-1.5 py-0.5 rounded-[3px] border border-[#8A7656]/75 bg-[#1B1710] font-mono-num text-[9px] font-bold text-[#E6C98F] whitespace-nowrap shrink-0"
                          >
                            {p.badgeText}
                          </span>
                        </div>
                        <p className="text-[11px] sm:text-xs text-[#CBD5E1] leading-snug mt-1">
                          {p.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
