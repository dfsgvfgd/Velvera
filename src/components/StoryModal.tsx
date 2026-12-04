import React, { useEffect } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Compass,
  Crown,
  FastForward,
  Lock,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import { getUiStrings } from '../game/i18n';
import { CHARACTER_ROSTER } from '../game/progression';
import {
  getCharacterStoryCampaign,
  getStoryChapterDef,
  getStoryLocationBadge,
  isStoryChapterUnlocked,
  STORY_CHAPTER_COUNT,
  STORY_CHARACTER_ORDER,
} from '../game/story';
import type {
  CharacterId,
  LanguageCode,
  StoryProgressEntry,
} from '../game/types';
import { CleanPortrait } from './CleanPortrait';

interface StoryModeModalProps {
  open: boolean;
  language: LanguageCode;
  selectedHeroId: CharacterId;
  storyProgress: Record<CharacterId, StoryProgressEntry>;
  onSelectHero: (id: CharacterId) => void;
  onStartChapter: (heroId: CharacterId, chapterNumber: number) => void;
  onResetHeroStory?: (heroId: CharacterId) => void;
  onClose: () => void;
}

export const StoryModeModal: React.FC<StoryModeModalProps> = ({
  open,
  language,
  selectedHeroId,
  storyProgress,
  onSelectHero,
  onStartChapter,
  onResetHeroStory,
  onClose,
}) => {
  if (!open) return null;
  const t = getUiStrings(language);
  const isEn = language === 'en';
  const campaign = getCharacterStoryCampaign(selectedHeroId);
  const heroMeta = CHARACTER_ROSTER[selectedHeroId] ?? CHARACTER_ROSTER.velvera;
  const heroProg = storyProgress[selectedHeroId] ?? {
    unlockedChapter: 1,
    completedChapters: [],
    storyCompleted: false,
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-2.5 sm:p-4 bg-[#05060A]/92"
      role="dialog"
      aria-modal="true"
      aria-label={t.storyModeTitle}
      data-testid="story-mode-modal"
    >
      <div className="df-modal-frame w-full max-w-4xl max-h-[94dvh] flex flex-col rounded-lg overflow-hidden shadow-2xl border border-[#8A7656]/75">
        {/* Header */}
        <div className="df-modal-header shrink-0 flex items-center justify-between gap-2 px-4 py-2.5 sm:px-5 sm:py-3 [@media(max-height:520px)]:px-3 [@media(max-height:520px)]:py-1.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 [@media(max-height:520px)]:w-6 [@media(max-height:520px)]:h-6 rounded bg-[#23173A] border border-[#C084FC]/70 flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4 [@media(max-height:520px)]:w-3.5 [@media(max-height:520px)]:h-3.5 text-[#E9D5FF]" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono-num font-bold uppercase tracking-widest text-[#FACC15]">
                {t.storyModeTitle}
              </div>
              <p className="text-[11px] [@media(max-height:520px)]:hidden text-[#94A3B8] truncate">
                {t.storyModeSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="story-modal-close"
            onClick={(e) => {
              e.currentTarget.blur();
              onClose();
            }}
            aria-label={t.closeBtn}
            className="flex items-center gap-1 px-2.5 py-1 [@media(max-height:520px)]:py-0.5 text-xs font-semibold text-[#E2E8F0] bg-[#1B1D2B] hover:bg-[#272A3D] border border-[#474D66] rounded cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span>{t.closeBtn}</span>
          </button>
        </div>

        {/* Main Split Layout (Stacks on narrow portrait, side-by-side on landscape/desktop) */}
        <div className="flex-1 min-h-0 flex flex-col sm:flex-row overflow-hidden">
          {/* Left Hero Selector Rail */}
          <div className="sm:w-[225px] [@media(max-height:520px)]:sm:w-[195px] shrink-0 border-b sm:border-b-0 sm:border-r border-[#2B2E42] bg-[#0B0C14]/95 p-2 [@media(max-height:520px)]:p-1.5 overflow-x-auto sm:overflow-y-auto abyss-scroll">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] px-1 mb-1.5 [@media(max-height:520px)]:mb-1 hidden sm:block">
              {t.storySelectHeroLabel}
            </div>
            <div className="flex sm:flex-col gap-1.5 [@media(max-height:520px)]:gap-1">
              {STORY_CHARACTER_ORDER.map((charId) => {
                const meta = CHARACTER_ROSTER[charId];
                const camp = getCharacterStoryCampaign(charId);
                const prog = storyProgress[charId] ?? {
                  unlockedChapter: 1,
                  completedChapters: [],
                  storyCompleted: false,
                };
                const selected = charId === selectedHeroId;
                const clearedCount = prog.completedChapters.length;

                return (
                  <button
                    key={charId}
                    type="button"
                    data-testid={`story-hero-${charId}`}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onSelectHero(charId);
                    }}
                    className={`shrink-0 sm:w-full flex items-center gap-2 p-2 [@media(max-height:520px)]:p-1.5 rounded border text-left transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#1D1631] border-[#C084FC] shadow-[0_0_12px_rgba(192,132,252,0.22)]'
                        : 'bg-[#12131D] hover:bg-[#191B2B] border-[#292D42]'
                    }`}
                  >
                    <div
                      className="w-8 h-8 [@media(max-height:520px)]:w-7 [@media(max-height:520px)]:h-7 rounded overflow-hidden bg-[#090A10] border shrink-0"
                      style={{ borderColor: meta.accentHex }}
                    >
                      <CleanPortrait
                        src={meta.portraitPath}
                        alt={meta.name}
                        className="w-full h-full object-contain pixelated"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-display text-xs font-bold text-[#F8FAFC] truncate">
                          {meta.name}
                        </span>
                        <span
                          className={`px-1 py-0.5 rounded font-mono-num text-[9px] font-bold shrink-0 ${
                            prog.storyCompleted
                              ? 'bg-[#143322] text-[#4ADE80] border border-[#22C55E]/50'
                              : 'bg-[#181A28] text-[#CBD5E1] border border-[#32364C]'
                          }`}
                        >
                          {prog.storyCompleted
                            ? t.storyCompletedBadge
                            : `${clearedCount}/${STORY_CHAPTER_COUNT}`}
                        </span>
                      </div>
                      <div className="text-[10px] text-[#94A3B8] truncate hidden sm:block">
                        {isEn ? camp.epithetEn : camp.epithetId}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Hero Story Lore & Chapter Progression */}
          <div className="flex-1 min-h-0 overflow-y-auto abyss-scroll p-3 sm:p-4 [@media(max-height:520px)]:p-2.5 space-y-3 [@media(max-height:520px)]:space-y-2 bg-[#0F1019]/85">
            {/* Hero Bio Banner */}
            <div className="rounded-md border border-[#383C54] bg-[#141623] p-3 [@media(max-height:520px)]:p-2 flex flex-col gap-2 [@media(max-height:520px)]:gap-1.5">
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-12 h-12 [@media(max-height:520px)]:w-9 [@media(max-height:520px)]:h-9 rounded-md overflow-hidden bg-[#090A10] border-2 shrink-0"
                    style={{ borderColor: heroMeta.accentHex }}
                  >
                    <CleanPortrait
                      src={heroMeta.portraitPath}
                      alt={heroMeta.name}
                      className="w-full h-full object-contain pixelated"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h2 className="font-display text-base sm:text-lg [@media(max-height:520px)]:text-sm font-bold text-[#F8FAFC]">
                        {heroMeta.name}
                      </h2>
                      <span
                        className="px-1.5 py-0.5 rounded text-[10px] font-bold border"
                        style={{
                          color: heroMeta.accentHex,
                          borderColor: `${heroMeta.accentHex}66`,
                          backgroundColor: '#0B0C14',
                        }}
                      >
                        {isEn ? campaign.epithetEn : campaign.epithetId}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono-num text-[#B09567] mt-0.5">
                      {t.storyProgressLabel}: {heroProg.completedChapters.length}/{STORY_CHAPTER_COUNT}
                      {heroProg.storyCompleted ? ` · ${t.storyCompletedBadge}` : ''}
                    </div>
                  </div>
                </div>

                {heroProg.completedChapters.length > 0 && onResetHeroStory && (
                  <button
                    type="button"
                    data-testid="story-reset-hero-btn"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onResetHeroStory(selectedHeroId);
                    }}
                    className="shrink-0 flex items-center gap-1 px-2 py-1 rounded bg-[#1A1C2B] hover:bg-[#26293F] border border-[#474D66] text-[10px] font-semibold text-[#CBD5E1] cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{t.storyResetProgressBtn}</span>
                  </button>
                )}
              </div>

              <p
                data-testid="story-hero-backstory"
                className="text-xs [@media(max-height:520px)]:text-[11px] text-[#CBD5E1] leading-relaxed [@media(max-height:520px)]:leading-snug"
              >
                {isEn ? campaign.backstoryEn : campaign.backstoryId}
              </p>

              {(campaign.specialRuleNoteId || campaign.specialRuleNoteEn) && (
                <div
                  data-testid="story-ren-special-rule"
                  className="px-2.5 py-1.5 rounded border border-[#F59E0B]/65 bg-[#241219]/90 flex items-center gap-2 text-[11px] [@media(max-height:520px)]:text-[10px] font-semibold text-[#FEF08A]"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
                  <span>{isEn ? campaign.specialRuleNoteEn : campaign.specialRuleNoteId}</span>
                </div>
              )}
            </div>

            {/* Chapter List */}
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] mb-2 [@media(max-height:520px)]:mb-1">
                {t.storyChaptersLabel}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 [@media(max-height:520px)]:gap-1.5">
                {campaign.chapters.map((ch) => {
                  const unlocked = isStoryChapterUnlocked(
                    storyProgress,
                    selectedHeroId,
                    ch.chapterNumber
                  );
                  const cleared = heroProg.completedChapters.includes(ch.chapterNumber);
                  const isOuter = ch.locationTag === 'luar_kuil';
                  const locBadge = getStoryLocationBadge(ch.locationTag, language);

                  return (
                    <div
                      key={ch.chapterNumber}
                      data-testid={`story-chapter-${ch.chapterNumber}`}
                      className={`p-3 [@media(max-height:520px)]:p-2 rounded-md border flex flex-col justify-between gap-2 [@media(max-height:520px)]:gap-1.5 ${
                        cleared
                          ? 'bg-[#121D1A] border-[#22C55E]/55'
                          : unlocked
                            ? 'bg-[#161826] border-[#4A3B70]'
                            : 'bg-[#0B0C12] border-[#1F2233] opacity-60'
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono-num text-[11px] font-bold text-[#FACC15]">
                              {t.storyChapterPrefix} {ch.chapterNumber}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                                isOuter
                                  ? 'bg-[#132433] border-[#38BDF8]/50 text-[#7DD3FC]'
                                  : 'bg-[#281538] border-[#C084FC]/50 text-[#E9D5FF]'
                              }`}
                            >
                              {locBadge}
                            </span>
                            <span className="font-mono-num text-[10px] text-[#94A3B8]">
                              S{ch.stageNumber}
                            </span>
                          </div>

                          {cleared && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#4ADE80]">
                              <CheckCircle2 className="w-3 h-3" />
                              {t.storyClearedTag}
                            </span>
                          )}
                        </div>

                        <h3 className="font-display text-sm [@media(max-height:520px)]:text-xs font-bold text-[#F8FAFC]">
                          {isEn ? ch.titleEn : ch.titleId}
                        </h3>
                        <p className="text-[11px] [@media(max-height:520px)]:text-[10px] text-[#B8C0D2] mt-1 leading-snug">
                          {isEn ? ch.summaryEn : ch.summaryId}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/5">
                        <div className="text-[10px] font-mono-num text-[#FDE047] truncate">
                          {cleared
                            ? isEn
                              ? 'Bonus Claimed'
                              : 'Hadiah Diklaim'
                            : `+${ch.rewardGems}G · +${ch.rewardGold} Au · +${ch.rewardEssence} Es`}
                        </div>

                        {unlocked ? (
                          <button
                            type="button"
                            data-testid={`story-start-chapter-${ch.chapterNumber}`}
                            onClick={(e) => {
                              e.currentTarget.blur();
                              onStartChapter(selectedHeroId, ch.chapterNumber);
                            }}
                            className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                              cleared
                                ? 'bg-[#1D283A] hover:bg-[#2B3B54] text-[#E2E8F0] border border-[#475569]'
                                : 'bg-[#7E22CE] hover:bg-[#9333EA] text-white'
                            }`}
                          >
                            {cleared ? (
                              <>
                                <Swords className="w-3 h-3" />
                                <span>{t.storyReplayChapterBtn}</span>
                              </>
                            ) : (
                              <>
                                <Play className="w-3 h-3 fill-current" />
                                <span>{t.storyStartChapterBtn}</span>
                              </>
                            )}
                          </button>
                        ) : (
                          <span className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded bg-[#141622] text-[#64748B] text-[10px] font-semibold">
                            <Lock className="w-3 h-3" />
                            <span>{t.storyLockedChapterBtn}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export interface StoryCutsceneState {
  phase: 'prologue' | 'outro';
  characterId: CharacterId;
  chapterNumber: number;
  lineIndex: number;
  showEpilogue: boolean;
  rewardSummary?: {
    isFirstClear: boolean;
    gems: number;
    gold: number;
    essence: number;
  };
}

interface StoryDialogueOverlayProps {
  cutscene: StoryCutsceneState | null;
  language: LanguageCode;
  onAdvanceLine: () => void;
  onSkipToAction: () => void;
  onContinueNextChapter?: () => void;
  onReturnToChapters: () => void;
}

export const StoryDialogueOverlay: React.FC<StoryDialogueOverlayProps> = ({
  cutscene,
  language,
  onAdvanceLine,
  onSkipToAction,
  onContinueNextChapter,
  onReturnToChapters,
}) => {
  useEffect(() => {
    if (!cutscene) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        if (cutscene.showEpilogue) {
          onReturnToChapters();
        } else {
          onAdvanceLine();
        }
      } else if (e.code === 'Escape') {
        e.preventDefault();
        if (cutscene.showEpilogue) {
          onReturnToChapters();
        } else {
          onSkipToAction();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cutscene, onAdvanceLine, onSkipToAction, onReturnToChapters]);

  if (!cutscene) return null;
  const t = getUiStrings(language);
  const isEn = language === 'en';
  const campaign = getCharacterStoryCampaign(cutscene.characterId);
  const chapter = getStoryChapterDef(cutscene.characterId, cutscene.chapterNumber);
  const heroMeta = CHARACTER_ROSTER[cutscene.characterId] ?? CHARACTER_ROSTER.velvera;
  const lines = cutscene.phase === 'prologue' ? chapter.prologue : chapter.outro;
  const safeIndex = Math.max(0, Math.min(lines.length - 1, cutscene.lineIndex));
  const currentLine = lines[safeIndex];
  const isLastLine = safeIndex >= lines.length - 1;
  const hasNextChapter = cutscene.chapterNumber < STORY_CHAPTER_COUNT;
  const isOuter = chapter.locationTag === 'luar_kuil';

  if (cutscene.showEpilogue) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#040509]/95"
        role="dialog"
        aria-modal="true"
        aria-label={isEn ? campaign.epilogueTitleEn : campaign.epilogueTitleId}
        data-testid="story-epilogue-panel"
      >
        <div className="df-modal-frame w-full max-w-xl max-h-[92dvh] overflow-y-auto abyss-scroll rounded-lg p-5 [@media(max-height:520px)]:p-3.5 border-2 border-[#FACC15]/75 shadow-2xl">
          <div className="flex items-center justify-center gap-2 text-[11px] font-mono-num font-bold uppercase tracking-[0.22em] text-[#FACC15]">
            <Crown className="w-4 h-4" />
            <span>{t.storyEpilogueBadge}</span>
          </div>

          <h2 className="font-display text-xl sm:text-2xl [@media(max-height:520px)]:text-lg font-bold text-[#F8FAFC] text-center mt-1.5">
            {isEn ? campaign.epilogueTitleEn : campaign.epilogueTitleId}
          </h2>

          <div className="mt-3 [@media(max-height:520px)]:mt-2 flex items-center justify-center gap-2.5">
            <div
              className="w-12 h-12 [@media(max-height:520px)]:w-9 [@media(max-height:520px)]:h-9 rounded-md overflow-hidden bg-[#090A10] border-2"
              style={{ borderColor: heroMeta.accentHex }}
            >
              <CleanPortrait
                src={heroMeta.portraitPath}
                alt={heroMeta.name}
                className="w-full h-full object-contain pixelated"
              />
            </div>
            <div className="text-left">
              <div className="font-display text-sm font-bold text-[#F8FAFC]">{heroMeta.name}</div>
              <div className="text-[11px] text-[#C084FC]">
                {isEn ? campaign.epithetEn : campaign.epithetId}
              </div>
            </div>
          </div>

          <div className="mt-3 [@media(max-height:520px)]:mt-2 space-y-2">
            {campaign.epilogueLines.map((line, idx) => (
              <div
                key={idx}
                className="rounded border border-[#2D3146] bg-[#121421] p-2.5 [@media(max-height:520px)]:p-2"
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#FACC15]">
                  {isEn ? line.speakerNameEn : line.speakerNameId}
                </div>
                <p className="text-xs [@media(max-height:520px)]:text-[11px] text-[#E2E8F0] mt-1 leading-relaxed">
                  {isEn ? line.textEn : line.textId}
                </p>
              </div>
            ))}
          </div>

          {cutscene.rewardSummary?.isFirstClear && (
            <div className="mt-3 py-1.5 px-3 rounded bg-[#17211B] border border-[#22C55E]/55 text-center font-mono-num text-xs text-[#86EFAC]">
              {t.storyRewardLabel}: +{cutscene.rewardSummary.gems} Gems · +
              {cutscene.rewardSummary.gold} Gold · +{cutscene.rewardSummary.essence} Essence
            </div>
          )}

          <button
            type="button"
            data-testid="story-epilogue-finish-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onReturnToChapters();
            }}
            className="w-full mt-4 [@media(max-height:520px)]:mt-2.5 py-2.5 [@media(max-height:520px)]:py-1.5 rounded bg-[#FACC15] hover:bg-[#FDE047] text-[#09090E] text-xs font-bold cursor-pointer"
          >
            {t.storyBackToChaptersBtn}
          </button>
        </div>
      </div>
    );
  }

  const speakerCharMeta =
    currentLine && currentLine.speakerId !== 'narrator' && currentLine.speakerId !== 'boss'
      ? CHARACTER_ROSTER[currentLine.speakerId]
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between p-3 sm:p-6 [@media(max-height:520px)]:p-2.5 bg-[#040509]/92"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? chapter.titleEn : chapter.titleId}
      data-testid="story-dialogue-overlay"
    >
      {/* Top Location & Chapter Header */}
      <div className="max-w-3xl w-full mx-auto flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold border ${
              isOuter
                ? 'bg-[#122230] border-[#38BDF8]/65 text-[#7DD3FC]'
                : 'bg-[#261436] border-[#C084FC]/65 text-[#E9D5FF]'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>{isEn ? chapter.locationLabelEn : chapter.locationLabelId}</span>
          </span>
          <span className="font-mono-num text-[11px] font-bold text-[#FACC15]">
            {t.storyChapterPrefix} {chapter.chapterNumber} · {isEn ? chapter.titleEn : chapter.titleId}
          </span>
        </div>

        <button
          type="button"
          data-testid="story-dialogue-skip"
          onClick={(e) => {
            e.currentTarget.blur();
            onSkipToAction();
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#191B29] hover:bg-[#25283C] border border-[#474D66] text-[11px] font-semibold text-[#CBD5E1] cursor-pointer shrink-0"
        >
          <FastForward className="w-3.5 h-3.5" />
          <span>{t.storySkipBtn}</span>
        </button>
      </div>

      {/* Center Atmospheric Hero Crest */}
      <div className="flex-1 min-h-0 flex items-center justify-center py-2">
        <div className="flex flex-col items-center text-center gap-1.5">
          <div
            className="w-20 h-20 sm:w-24 sm:h-24 [@media(max-height:520px)]:w-14 [@media(max-height:520px)]:h-14 rounded-xl overflow-hidden bg-[#0E1019] border-2 shadow-2xl flex items-center justify-center"
            style={{ borderColor: speakerCharMeta?.accentHex ?? heroMeta.accentHex }}
          >
            {speakerCharMeta ? (
              <CleanPortrait
                src={speakerCharMeta.portraitPath}
                alt={speakerCharMeta.name}
                className="w-full h-full object-contain pixelated"
              />
            ) : (
              <Sparkles className="w-8 h-8 text-[#FACC15]" />
            )}
          </div>
          {cutscene.phase === 'outro' && cutscene.rewardSummary?.isFirstClear && (
            <div className="px-2.5 py-0.5 rounded bg-[#142B1D] border border-[#22C55E]/60 font-mono-num text-[11px] font-bold text-[#86EFAC]">
              +{cutscene.rewardSummary.gems} Gems · +{cutscene.rewardSummary.gold} Gold · +
              {cutscene.rewardSummary.essence} Essence
            </div>
          )}
        </div>
      </div>

      {/* Bottom Narrative Box */}
      <div className="max-w-3xl w-full mx-auto rounded-lg border-2 border-[#8A7656]/85 bg-[#0D0E17]/96 p-3.5 sm:p-4 [@media(max-height:520px)]:p-2.5 shadow-2xl">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span
            className="font-display text-xs sm:text-sm font-bold uppercase tracking-wider"
            style={{ color: speakerCharMeta?.accentHex ?? '#FACC15' }}
          >
            {currentLine
              ? isEn
                ? currentLine.speakerNameEn
                : currentLine.speakerNameId
              : heroMeta.name}
          </span>
          <span className="font-mono-num text-[10px] text-[#94A3B8]">
            {safeIndex + 1} / {lines.length}
          </span>
        </div>

        <p
          data-testid="story-dialogue-text"
          className="text-xs sm:text-sm [@media(max-height:520px)]:text-xs text-[#F1F5F9] leading-relaxed min-h-[42px] [@media(max-height:520px)]:min-h-[34px]"
        >
          {currentLine ? (isEn ? currentLine.textEn : currentLine.textId) : ''}
        </p>

        <div className="mt-3 [@media(max-height:520px)]:mt-2 flex flex-wrap items-center justify-end gap-2">
          {cutscene.phase === 'outro' && isLastLine && hasNextChapter && onContinueNextChapter && (
            <button
              type="button"
              data-testid="story-dialogue-next-chapter"
              onClick={(e) => {
                e.currentTarget.blur();
                onContinueNextChapter();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-[#1E2438] hover:bg-[#2C3552] border border-[#C084FC]/60 text-xs font-bold text-[#E9D5FF] cursor-pointer"
            >
              <span>{t.storyContinueNextChapterBtn}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            data-testid="story-dialogue-next"
            onClick={(e) => {
              e.currentTarget.blur();
              onAdvanceLine();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#7E22CE] hover:bg-[#9333EA] text-xs font-bold text-white cursor-pointer shadow"
          >
            <span>
              {cutscene.phase === 'prologue' && isLastLine
                ? t.storyEnterBattleBtn
                : cutscene.phase === 'outro' && isLastLine && !hasNextChapter
                  ? t.storyEpilogueBadge
                  : cutscene.phase === 'outro' && isLastLine
                    ? t.storyBackToChaptersBtn
                    : t.storyNextBtn}
            </span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
