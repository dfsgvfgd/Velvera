import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Skull, Sparkles, X } from 'lucide-react';
import {
  subscribeMonsterAssetsReady,
  subscribeMonsterPreviewTick,
} from '../engine/monsterAssets';
import { type EnemyAnimPose, getMonsterSprite } from '../engine/pixelSprites';
import {
  getItemCategoryLabel,
  getSubSkillElementLabel,
  getUiStrings,
} from '../game/i18n';
import {
  ALL_RUN_ITEM_IDS,
  ALL_SUB_SKILL_IDS,
  BESTIARY_ENTRIES,
  formatRunItemStatSummary,
  getBestiaryDropStats,
  getLocalizedBestiaryEntry,
  getLocalizedItem,
  getLocalizedSubSkill,
  getSubSkillDisplayPct,
  getSubSkillScaledStats,
} from '../game/progression';
import type { LanguageCode, MonsterType, SaveData } from '../game/types';
import { RunItemIcon, SubSkillIcon } from './ItemSkillIcons';
import { safeDrawImage } from '../game/canvasSafety';

interface SubSkillItemCatalogModalProps {
  open: boolean;
  language: LanguageCode;
  save?: SaveData;
  onClaimBestiary?: (monsterId: MonsterType) => void;
  onClose: () => void;
}

type CatalogFilterTab = 'all' | 'subskills' | 'items' | 'bestiary';

const CATALOG_POSES: EnemyAnimPose[] = ['idle', 'idle', 'walk', 'windup', 'attack', 'recover'];

const CatalogMonsterSpriteCanvas: React.FC<{ monsterType: MonsterType }> = ({ monsterType }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    let lastTick = 0;
    const renderFrame = (tick: number = lastTick) => {
      lastTick = tick;
      try {
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, c.width, c.height);
        const frame = tick % 4;
        const pose = CATALOG_POSES[Math.floor(tick / 4) % CATALOG_POSES.length];
        const spr = getMonsterSprite(monsterType, frame, 1, false, pose);
        if (!spr || spr.width <= 0 || spr.height <= 0) return;
        const scale = Math.min((c.width - 6) / spr.width, (c.height - 6) / spr.height);
        const dw = Math.round(spr.width * scale);
        const dh = Math.round(spr.height * scale);
        safeDrawImage(
          ctx,
          spr,
          Math.round((c.width - dw) * 0.5),
          Math.round((c.height - dh) * 0.5),
          dw,
          dh
        );
      } catch {
        // Ignore transient draw error
      }
    };
    const unsubTick = subscribeMonsterPreviewTick(renderFrame);
    const unsubMonster = subscribeMonsterAssetsReady(() => renderFrame(lastTick));
    return () => {
      unsubTick();
      unsubMonster();
    };
  }, [monsterType]);

  return (
    <canvas
      ref={ref}
      width={60}
      height={60}
      className="pixelated shrink-0 bg-[#0A0B12] border border-[#2C3042] rounded"
    />
  );
};

export const SubSkillItemCatalogModal: React.FC<SubSkillItemCatalogModalProps> = ({
  open,
  language,
  save,
  onClaimBestiary,
  onClose,
}) => {
  const [tab, setTab] = useState<CatalogFilterTab>('all');
  if (!open) return null;

  const t = getUiStrings(language);
  const showSubs = tab === 'all' || tab === 'subskills';
  const showItems = tab === 'all' || tab === 'items';
  const showBestiary = tab === 'bestiary';

  return (
    <div
      data-testid="catalog-modal"
      role="dialog"
      aria-modal="true"
      aria-label={t.catalogTitle}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#05060A]/90"
    >
      <div className="df-modal-frame w-full max-w-4xl max-h-[92dvh] rounded-lg overflow-hidden flex flex-col">
        {/* Header */}
        <div className="df-modal-header px-3.5 sm:px-5 py-2.5 sm:py-3.5 [@media(max-height:520px)]:py-2 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 [@media(max-height:520px)]:w-7 [@media(max-height:520px)]:h-7 rounded border border-[#A855F7]/70 bg-[#1B112B] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-[#E9D5FF]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-lg [@media(max-height:520px)]:text-sm font-bold text-[#F8FAFC] truncate">
                {t.catalogTitle}
              </h2>
              <p className="text-[10px] sm:text-xs text-[#94A3B8] truncate">
                {t.catalogSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="catalog-close-btn"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 [@media(max-height:520px)]:py-1 rounded border border-[#3C4157] bg-[#141622] hover:border-[#C084FC] text-xs font-semibold text-[#E2E8F0] cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span>{t.closeBtn}</span>
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="px-3.5 sm:px-5 py-2 [@media(max-height:520px)]:py-1.5 bg-[#0D0F18] border-b border-[#232638] flex flex-wrap items-center gap-1.5 shrink-0">
          {(
            [
              {
                id: 'all',
                label: `${t.catalogTabAll} (${ALL_SUB_SKILL_IDS.length + ALL_RUN_ITEM_IDS.length})`,
              },
              {
                id: 'subskills',
                label: `${t.catalogTabSubSkills} (${ALL_SUB_SKILL_IDS.length})`,
              },
              {
                id: 'items',
                label: `${t.catalogTabItems} (${ALL_RUN_ITEM_IDS.length})`,
              },
              {
                id: 'bestiary',
                label: `${t.catalogTabBestiary} (${BESTIARY_ENTRIES.length})`,
              },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`catalog-tab-${item.id}`}
                onClick={() => setTab(item.id)}
                className={`px-3 py-1 [@media(max-height:520px)]:py-0.5 rounded text-[11px] sm:text-xs font-bold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2C1B47] border-[#C084FC] text-[#F3E8FF]'
                    : 'bg-[#141622] border-[#2E3245] text-[#94A3B8] hover:text-[#E2E8F0]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="abyss-scroll flex-1 overflow-y-auto p-3 sm:p-4 [@media(max-height:520px)]:p-2.5 space-y-4 [@media(max-height:520px)]:space-y-2.5">
          {showSubs && (
            <section>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-[#C084FC] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t.catalogSubSectionTitle}</span>
                </h3>
                <span className="font-mono-num text-[10px] sm:text-xs text-[#94A3B8]">
                  {ALL_SUB_SKILL_IDS.length} Sub-Skill
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 [@media(max-height:520px)]:gap-1.5">
                {ALL_SUB_SKILL_IDS.map((subId) => {
                  const sub = getLocalizedSubSkill(subId, language);
                  const lv1 = getSubSkillScaledStats(subId, 1);
                  const lv2 = getSubSkillScaledStats(subId, 2);
                  const lv3 = getSubSkillScaledStats(subId, 3);
                  const pct1 = getSubSkillDisplayPct(subId, 1);
                  const pct2 = getSubSkillDisplayPct(subId, 2);
                  const pct3 = getSubSkillDisplayPct(subId, 3);

                  return (
                    <div
                      key={subId}
                      data-testid={`catalog-sub-${subId}`}
                      className="rounded-md border border-[#322B4A] bg-[#121320] p-2.5 [@media(max-height:520px)]:p-2 flex flex-col gap-1.5"
                    >
                      <div className="flex items-start gap-2">
                        <div
                          className="w-8 h-8 rounded border flex items-center justify-center shrink-0 bg-[#0A0B12]"
                          style={{ borderColor: `${sub.accentHex}88` }}
                        >
                          <SubSkillIcon skillId={subId} color={sub.accentHex} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <h4 className="font-display text-xs font-bold text-[#F8FAFC] truncate">
                              {sub.name}
                            </h4>
                          </div>
                          <span
                            className="inline-block mt-0.5 px-1.5 py-0.2 rounded text-[9px] font-bold border"
                            style={{
                              color: sub.accentHex,
                              borderColor: `${sub.accentHex}55`,
                              backgroundColor: `${sub.accentHex}16`,
                            }}
                          >
                            {getSubSkillElementLabel(sub, language)}
                          </span>
                        </div>
                      </div>

                      <p className="text-[10px] text-[#94A3B8] leading-snug line-clamp-2">
                        {sub.description}
                      </p>

                      <div className="mt-auto pt-1 border-t border-[#232638] space-y-0.5 font-mono-num text-[9px] text-[#CBD5E1]">
                        <div className="flex justify-between">
                          <span className="text-[#94A3B8]">Lv.1</span>
                          <span>{pct1}% ATK · CD {lv1.cooldown}s</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#C084FC]">Lv.2</span>
                          <span>{pct2}% ATK · CD {lv2.cooldown}s</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#FACC15]">Lv.3</span>
                          <span>{pct3}% ATK · CD {lv3.cooldown}s</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {showItems && (
            <section>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-[#F97316]">
                  {t.catalogItemSectionTitle}
                </h3>
                <span className="font-mono-num text-[10px] sm:text-xs text-[#94A3B8]">
                  {ALL_RUN_ITEM_IDS.length} Item
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 [@media(max-height:520px)]:gap-1.5">
                {ALL_RUN_ITEM_IDS.map((itemId) => {
                  const def = getLocalizedItem(itemId, language);
                  return (
                    <div
                      key={itemId}
                      data-testid={`catalog-item-${itemId}`}
                      className="rounded-md border border-[#3B3027] bg-[#13141E] p-2.5 [@media(max-height:520px)]:p-2 flex flex-col gap-1.5"
                    >
                      <div className="flex items-start gap-2">
                        <div
                          className="w-8 h-8 rounded border flex items-center justify-center shrink-0 bg-[#0A0B12]"
                          style={{ borderColor: `${def.accentHex}88` }}
                        >
                          <RunItemIcon itemId={itemId} color={def.accentHex} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="font-display text-xs font-bold text-[#F8FAFC] truncate">
                            {def.name}
                          </h4>
                          <span
                            className="inline-block mt-0.5 px-1.5 py-0.2 rounded text-[9px] font-bold border"
                            style={{
                              color: def.accentHex,
                              borderColor: `${def.accentHex}55`,
                              backgroundColor: `${def.accentHex}16`,
                            }}
                          >
                            {getItemCategoryLabel(def.category, language)}
                          </span>
                        </div>
                      </div>

                      <p className="text-[10px] text-[#94A3B8] leading-snug line-clamp-2">
                        {def.description}
                      </p>

                      <div className="mt-auto pt-1 border-t border-[#26242E] space-y-0.5 font-mono-num text-[9px] text-[#CBD5E1]">
                        <div className="flex justify-between gap-2">
                          <span className="text-[#94A3B8] shrink-0">Lv.1</span>
                          <span className="truncate">{formatRunItemStatSummary(itemId, 1, language)}</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[#FB923C] shrink-0">Lv.2</span>
                          <span className="truncate">{formatRunItemStatSummary(itemId, 2, language)}</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[#FACC15] shrink-0">Lv.3</span>
                          <span className="truncate">{formatRunItemStatSummary(itemId, 3, language)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {showBestiary && (
            <section data-testid="catalog-bestiary-section">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-[#C084FC] flex items-center gap-1.5">
                    <Skull className="w-3.5 h-3.5" />
                    <span>{t.bestiaryLogTitle}</span>
                  </h3>
                  <p className="text-[10px] sm:text-xs text-[#94A3B8] mt-0.5">
                    {t.bestiaryLogSubtitle}
                  </p>
                </div>
                <span className="font-mono-num text-[10px] sm:text-xs text-[#94A3B8]">
                  {BESTIARY_ENTRIES.filter((e) => (save?.bestiaryKills[e.id] ?? 0) > 0).length}/
                  {BESTIARY_ENTRIES.length}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 [@media(max-height:520px)]:gap-2">
                {BESTIARY_ENTRIES.map((rawEntry) => {
                  const entry = getLocalizedBestiaryEntry(rawEntry, language);
                  const dropStats = getBestiaryDropStats(entry.id, language);
                  const kills = save?.bestiaryKills[entry.id] ?? 0;
                  const claimed = save?.claimedBestiaryIds.includes(entry.id) ?? false;
                  const canClaim = Boolean(onClaimBestiary && kills >= entry.targetKills && !claimed);
                  const pct = Math.min(100, (kills / entry.targetKills) * 100);

                  return (
                    <div
                      key={entry.id}
                      data-testid={`catalog-bestiary-${entry.id}`}
                      className="rounded-md border border-[#322B4A] bg-[#121320] p-3 flex flex-col justify-between gap-2.5"
                    >
                      <div className="flex items-start gap-2.5">
                        <CatalogMonsterSpriteCanvas monsterType={entry.id} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="font-display text-xs sm:text-sm font-bold text-[#F8FAFC] truncate">
                              {entry.name}
                            </h4>
                            <span className="font-mono-num text-[10px] font-semibold text-[#C084FC] whitespace-nowrap">
                              {entry.spawnRateLabel}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#CBD5E1] leading-snug mt-1">
                            {kills > 0
                              ? entry.lore
                              : language === 'en'
                                ? 'Not defeated yet. Defeat this monster inside the dungeon to unlock its lore and drop statistics.'
                                : 'Belum pernah dikalahkan. Kalahkan monster ini di dalam dungeon untuk membuka lore dan statistik drop.'}
                          </p>
                        </div>
                      </div>

                      {kills > 0 && (
                        <div className="rounded border border-[#24283A] bg-[#0B0C14] p-2 space-y-1 font-mono-num text-[10px]">
                          <div className="flex items-center justify-between">
                            <span className="text-[#94A3B8]">{t.bestiarySilverDropLabel}</span>
                            <span className="font-bold text-[#E2E8F0]">
                              {dropStats.silverStage1}–{dropStats.silverStage10} Silver (S1–S10)
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[#94A3B8]">Gold & HP</span>
                            <span className="text-[#FACC15]">
                              {dropStats.goldNote} · {dropStats.baseHp.toLocaleString('id-ID')} HP
                            </span>
                          </div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[#94A3B8] shrink-0">{t.bestiaryStageLootLabel}</span>
                            <span className="text-right text-[#C084FC]">{dropStats.materialNote}</span>
                          </div>
                        </div>
                      )}

                      <div className="space-y-1.5 pt-1 border-t border-[#232638]">
                        <div className="flex items-center justify-between text-[10px] font-mono-num">
                          <span className="text-[#94A3B8]">
                            {t.bestiaryDefeatedLabel}:{' '}
                            <strong className="text-[#F8FAFC]">{kills}</strong> / {entry.targetKills}
                          </span>
                          <span className="text-[#FACC15]">
                            +{entry.rewardGems} Gems · +{entry.rewardGold}G
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-[#191B28] rounded-sm overflow-hidden">
                          <div className="h-full bg-[#A855F7]" style={{ width: `${pct}%` }} />
                        </div>
                        {onClaimBestiary && (
                          <button
                            type="button"
                            disabled={!canClaim}
                            onClick={() => onClaimBestiary(entry.id)}
                            className="w-full py-1.5 text-[11px] font-bold rounded bg-[#C084FC] hover:bg-[#D8B4FE] disabled:bg-[#1E2030] disabled:text-[#64748B] text-[#09090E] cursor-pointer disabled:cursor-not-allowed"
                          >
                            {claimed
                              ? language === 'en'
                                ? 'Entry Reward Claimed'
                                : 'Hadiah Entri Diklaim'
                              : canClaim
                                ? language === 'en'
                                  ? `Claim Reward (+${entry.rewardGems} Gems)`
                                  : `Klaim Hadiah (+${entry.rewardGems} Gems)`
                                : language === 'en'
                                  ? `Defeat ${entry.targetKills - kills} More`
                                  : `Kalahkan ${entry.targetKills - kills} Lagi`}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
