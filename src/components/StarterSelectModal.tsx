import React, { useEffect, useState } from 'react';
import { Check, Lock, Sparkles, Swords, X } from 'lucide-react';
import { getUiStrings } from '../game/i18n';
import {
  getCharacterActiveSkills,
  getLocalizedActiveSkill,
  getLocalizedCharacterMeta,
  getLocalizedHeroInnatePassives,
  REN_PASSIVE_SKILLS,
} from '../game/progression';
import { ALL_CHARACTER_IDS } from '../game/storage';
import type { CharacterId, LanguageCode } from '../game/types';
import { CleanPortrait } from './CleanPortrait';
import { SkillFantasyIcon } from './FantasyActionUi';

interface StarterSelectModalProps {
  open: boolean;
  language?: LanguageCode;
  onConfirm: (starterId: CharacterId) => void;
  onCancel: () => void;
}

export const StarterSelectModal: React.FC<StarterSelectModalProps> = ({
  open,
  language = 'id',
  onConfirm,
  onCancel,
}) => {
  const [selectedId, setSelectedId] = useState<CharacterId>('velvera');

  useEffect(() => {
    if (open) {
      setSelectedId('velvera');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && !e.repeat) {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const t = getUiStrings(language);
  const focusMeta = getLocalizedCharacterMeta(selectedId, language);
  const focusSkills = getCharacterActiveSkills(selectedId);
  const focusPassives = getLocalizedHeroInnatePassives(selectedId, language);
  const isRen = selectedId === 'ren';

  return (
    <div
      data-testid="starter-select-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 [@media(max-height:520px)]:p-1.5 bg-[#05060A]/92"
      role="dialog"
      aria-modal="true"
      aria-label={t.starterModalTitle}
    >
      <div className="df-modal-frame w-full max-w-4xl max-h-[94dvh] flex flex-col rounded-lg overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="df-modal-header flex items-center justify-between gap-3 px-4 sm:px-5 py-2.5 sm:py-3.5 [@media(max-height:520px)]:px-3 [@media(max-height:520px)]:py-1.5 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-sm sm:text-lg [@media(max-height:520px)]:text-sm font-bold text-[#F8FAFC] tracking-wide truncate">
              {t.starterModalTitle}
            </h2>
            <p className="text-[11px] [@media(max-height:520px)]:hidden text-[#94A3B8] mt-0.5 truncate">
              {t.starterModalSubtitle}
            </p>
          </div>

          <button
            type="button"
            data-testid="starter-close-btn"
            onClick={onCancel}
            aria-label={t.starterCancelBtn}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-[#E2E8F0] bg-[#1B1D2B] hover:bg-[#272A3D] border border-[#383C52] rounded cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.starterCancelBtn}</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto abyss-scroll p-3.5 sm:p-5 [@media(max-height:520px)]:p-2 space-y-3 [@media(max-height:520px)]:space-y-1.5">
          {/* 6-Hero Starter Selection Grid */}
          <div
            data-testid="starter-hero-grid"
            className="grid grid-cols-3 sm:grid-cols-6 gap-2 [@media(max-height:520px)]:gap-1.5"
          >
            {ALL_CHARACTER_IDS.map((heroId) => {
              const meta = getLocalizedCharacterMeta(heroId, language);
              const isSelected = selectedId === heroId;

              return (
                <button
                  key={heroId}
                  type="button"
                  data-testid={`starter-hero-${heroId}`}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(heroId)}
                  className={`group relative rounded-md border-2 overflow-hidden flex flex-col text-left cursor-pointer transition-transform ${
                    isSelected
                      ? 'bg-[#1D1731] -translate-y-0.5 shadow-[0_0_14px_rgba(192,132,252,0.3)]'
                      : 'bg-[#11131D] border-[#292D42] hover:border-[#8A7656]'
                  }`}
                  style={isSelected ? { borderColor: meta.accentHex } : undefined}
                >
                  <div
                    className="relative w-full h-[64px] sm:h-[76px] [@media(max-height:520px)]:h-[46px] flex items-center justify-center overflow-hidden"
                    style={{
                      background: `radial-gradient(circle at 50% 35%, ${meta.accentHex}38 0%, #090A10 80%)`,
                    }}
                  >
                    <CleanPortrait
                      src={meta.portraitPath}
                      alt={meta.name}
                      className="w-full h-full object-contain pixelated"
                    />
                    <span
                      className="absolute top-1 right-1 px-1.5 py-[1px] rounded font-mono-num text-[9px] font-bold leading-tight border"
                      style={
                        isSelected
                          ? {
                              backgroundColor: meta.accentHex,
                              color: '#09090E',
                              borderColor: meta.accentHex,
                            }
                          : {
                              backgroundColor: 'rgba(9,9,14,0.86)',
                              color: '#94A3B8',
                              borderColor: '#33384D',
                            }
                      }
                    >
                      {isSelected ? (
                        <span className="inline-flex items-center gap-0.5">
                          <Check className="w-2.5 h-2.5" />
                          <span>{t.starterSelectedTag}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5">
                          <Lock className="w-2 h-2" />
                          <span>Gacha</span>
                        </span>
                      )}
                    </span>
                  </div>

                  <div
                    className="px-1.5 py-1 [@media(max-height:520px)]:py-0.5 border-t text-center"
                    style={{
                      backgroundColor: isSelected ? `${meta.accentHex}20` : '#090A10',
                      borderColor: isSelected ? `${meta.accentHex}88` : '#232638',
                    }}
                  >
                    <div className="font-display text-[11px] [@media(max-height:520px)]:text-[10px] font-extrabold uppercase tracking-wide text-[#F8FAFC] truncate">
                      {meta.name}
                    </div>
                    <div className="text-[9px] [@media(max-height:520px)]:hidden text-[#94A3B8] truncate">
                      {meta.title}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Focused Hero Preview Card */}
          <div
            data-testid="starter-hero-detail"
            className="rounded-md border bg-[#10121B] p-3 sm:p-4 [@media(max-height:520px)]:p-2 flex flex-col sm:flex-row gap-3 [@media(max-height:520px)]:gap-2"
            style={{ borderColor: `${focusMeta.accentHex}66` }}
          >
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div
                className="w-14 h-14 sm:w-16 sm:h-16 [@media(max-height:520px)]:w-11 [@media(max-height:520px)]:h-11 rounded border bg-[#09090E] shrink-0 overflow-hidden"
                style={{ borderColor: focusMeta.accentHex }}
              >
                <CleanPortrait
                  src={focusMeta.portraitPath}
                  alt={focusMeta.name}
                  className="w-full h-full object-contain pixelated"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <h3 className="font-display text-sm sm:text-base [@media(max-height:520px)]:text-xs font-extrabold text-[#F8FAFC]">
                    {focusMeta.name}
                  </h3>
                  <span className="text-[11px] font-semibold" style={{ color: focusMeta.accentHex }}>
                    {focusMeta.title}
                  </span>
                  <span aria-hidden="true" className="text-[#475569]">·</span>
                  <span className="text-[11px] text-[#B09567] inline-flex items-center gap-1">
                    <Swords className="w-3 h-3 shrink-0" />
                    <span>{focusMeta.weaponStyle}</span>
                  </span>
                </div>

                <p className="text-[11px] [@media(max-height:520px)]:text-[10px] text-[#CBD5E1] mt-1 [@media(max-height:520px)]:mt-0.5 leading-snug line-clamp-2">
                  {focusMeta.description}
                </p>

                {/* Active Skills & Passive Summary */}
                <div className="mt-2 [@media(max-height:520px)]:mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] [@media(max-height:520px)]:text-[9.5px] text-[#94A3B8]">
                  {focusSkills.slice(0, 3).map((skId) => {
                    const sk = getLocalizedActiveSkill(skId, language);
                    return (
                      <span key={skId} className="inline-flex items-center gap-1 text-[#E2E8F0]">
                        <span className="w-4 h-4 [@media(max-height:520px)]:w-3.5 [@media(max-height:520px)]:h-3.5 rounded-[2px] border border-[#383C52] bg-[#080A12] overflow-hidden inline-flex items-center justify-center shrink-0">
                          <SkillFantasyIcon skillId={skId} className="w-full h-full" />
                        </span>
                        <span className="font-semibold">{sk.name}</span>
                      </span>
                    );
                  })}
                  <span aria-hidden="true" className="text-[#475569]">·</span>
                  {isRen ? (
                    <span className="font-mono-num text-[#FACC15]">
                      {REN_PASSIVE_SKILLS.map((p) => (language === 'en' ? p.nameEn : p.nameId)).join(' · ')}
                    </span>
                  ) : (
                    <span className="text-[#B09567]">
                      {focusPassives.map((p) => `${p.name} (${p.badgeText})`).join(' · ')}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] [@media(max-height:520px)]:text-[10px] text-[#94A3B8]">
            <Sparkles className="w-3.5 h-3.5 text-[#C084FC] shrink-0" />
            <span>{t.starterGachaNote}</span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 px-4 sm:px-5 py-2.5 sm:py-3 [@media(max-height:520px)]:px-3 [@media(max-height:520px)]:py-1.5 border-t border-[#252838] bg-[#0B0C13] shrink-0">
          <button
            type="button"
            data-testid="starter-cancel-btn"
            onClick={onCancel}
            className="px-3.5 py-2 [@media(max-height:520px)]:py-1.5 text-xs font-semibold rounded bg-[#181A28] hover:bg-[#23263A] text-[#CBD5E1] border border-[#33384D] cursor-pointer"
          >
            {t.starterCancelBtn}
          </button>
          <button
            type="button"
            data-testid="starter-confirm-btn"
            onClick={() => onConfirm(selectedId)}
            className="px-4 sm:px-5 py-2 [@media(max-height:520px)]:py-1.5 text-xs font-extrabold rounded text-[#09090E] cursor-pointer shadow-lg transition-transform hover:brightness-110 active:translate-y-px"
            style={{ backgroundColor: focusMeta.accentHex }}
          >
            {t.starterConfirmBtn} {focusMeta.name}
          </button>
        </div>
      </div>
    </div>
  );
};
