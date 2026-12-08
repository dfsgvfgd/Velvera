import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpDown,
  Bell,
  BookOpen,
  Calendar,
  Check,
  Coins,
  Flame,
  Gem,
  History,
  Lock,
  PlayCircle,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  X,
} from 'lucide-react';
import { ATK_PER_CHAR_LEVEL, COMBAT_DAMAGE_SCALE, computePlayerStats } from '../game/combatMath';
import {
  ACHIEVEMENTS,
  DAILY_LOGIN_REWARDS,
  DAILY_QUESTS,
  EVENT_BANNERS,
  filterAndSortPullRecords,
  GACHA_COST_SINGLE,
  GACHA_COST_TEN,
  type GachaHistorySortMode,
  GEMS_ADS_DAILY_LIMIT,
  GEMS_ADS_REWARD_GEMS,
  getAchievementProgress,
  getClaimableAchievementCount,
  getClaimableDailyQuestCount,
  getLocalizedDailyRewardLabel,
  getLocalizedEventBanner,
  getNextClaimableDailyDay,
  getPullRecordRarityCounts,
  getRemainingGemsAdsCount,
  HARD_PITY_LIMIT,
  SOFT_PITY_START,
  syncDailyQuestDate,
  syncGemsAdsDate,
} from '../game/gacha';
import {
  BESTIARY_ENTRIES,
  BLADE_AURAS,
  BLADE_STYLES,
  CHARACTER_ROSTER,
  formatPctValue,
  getActiveSkillUpgradeCost,
  getBestiaryDropStats,
  getCharacterActiveSkills,
  getCharacterUpgradeCost,
  getForgeCost,
  getLocalizedHeroInnatePassives,
  getLocalizedActiveSkill,
  getLocalizedBestiaryEntry,
  getLocalizedBladeUnlockNote,
  getLocalizedCharacterMeta,
  getLocalizedWeaponEnchant,
  getLocalizedWeaponSubtitle,
  getVelveraSkinVisualColors,
  LUNA_SCYTHE_ART_PATH,
  LUNA_SCYTHE_STYLES,
  LYRA_CHI_AURA_PATH,
  LYRA_WEAPON_STYLES,
  LYRIA_BOOK_ART_PATH,
  LYRIA_WEAPON_STYLES,
  MAX_ACTIVE_SKILL_LEVEL,
  REN_PASSIVE_SKILLS,
  REN_SKIN_ORDER,
  REN_SKINS,
  REN_WEAPON_STYLES,
  getRenBlinkAccentHex,
  getRenBlinkDisplayName,
  getRenSkinDef,
  SERAPHINA_STAFF_ART_PATH,
  WEAPON_ENCHANTS,
  WITCH_WEAPON_STYLES,
} from '../game/progression';
import { getUiStrings } from '../game/i18n';
import { getCharacterLevel, getTodayDateKey, isCharacterUnlocked } from '../game/storage';
import type {
  AchievementId,
  ActiveSkillId,
  BladeAuraId,
  BladeStyleId,
  CharacterId,
  DailyQuestId,
  GachaRarity,
  LanguageCode,
  LyraWeaponId,
  LyriaWeaponId,
  MonsterType,
  PullRecord,
  RenSkinId,
  RenWeaponId,
  SaveData,
  ScytheWeaponId,
  WeaponEnchantId,
  WitchWeaponId,
} from '../game/types';
import {
  type EnemyAnimPose,
  getLunaSprite,
  getLyraSprite,
  getLyriaSprite,
  getMonsterSprite,
  getRenSprite,
  getVelveraDualBladeArtCanvas,
  getVelveraSprite,
  getWitchSprite,
} from '../engine/pixelSprites';
import {
  REN_PASSIVE_ICON_PATHS,
  REN_SKIN_BLINK_ICON_PATHS,
  REN_SKIN_KATANA_PATHS,
  subscribeHeroSheetAssetsReady,
} from '../engine/heroSheetAssets';
import { subscribeLunaAssetsReady } from '../engine/lunaAssets';
import {
  subscribeMonsterAssetsReady,
  subscribeMonsterPreviewTick,
} from '../engine/monsterAssets';
import {
  getVelveraSkillAccentHex,
  subscribeVelveraAssetsReady,
} from '../engine/velveraAssets';
import { CleanPortrait } from './CleanPortrait';
import { SkillFantasyIcon } from './FantasyActionUi';
import { PassivePixelIcon } from './PassivePixelIcon';
import {
  getSanctumNavForScope,
  type SanctumScope,
  type SanctumTab,
} from '../game/sanctumNav';
import { safeDrawImage } from '../game/canvasSafety';

export type { SanctumScope, SanctumTab };

const PREVIEW_POSES: EnemyAnimPose[] = ['idle', 'idle', 'walk', 'windup', 'attack', 'recover'];

const MonsterPreviewCanvas: React.FC<{ monsterType: MonsterType }> = ({ monsterType }) => {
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
        const pose = PREVIEW_POSES[Math.floor(tick / 4) % PREVIEW_POSES.length];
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
        // Skip broken frame safely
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
      width={72}
      height={72}
      className="pixelated shrink-0 bg-[#0B0C12] border border-[#252838] rounded"
    />
  );
};

interface SanctumModalProps {
  open: boolean;
  scope?: SanctumScope;
  initialTab: SanctumTab;
  language?: LanguageCode;
  save: SaveData;
  latestPulls: PullRecord[];
  onClose: () => void;
  onSelectCharacter: (id: CharacterId) => void;
  onOpenGachaForHero?: () => void;
  onOpenPassives?: () => void;
  onPullSingle: () => void;
  onPullTen: () => void;
  onChangeLunaWeaponStyle: (style: ScytheWeaponId) => void;
  onChangeWeaponStyle: (style: BladeStyleId) => void;
  onChangeLyraWeaponStyle: (style: LyraWeaponId) => void;
  onChangeWitchWeaponStyle: (style: WitchWeaponId) => void;
  onChangeLyriaWeaponStyle: (style: LyriaWeaponId) => void;
  onChangeRenWeaponStyle: (style: RenWeaponId) => void;
  onChangeRenSkin?: (skin: RenSkinId) => void;
  onChangeWeaponAura: (aura: BladeAuraId) => void;
  onChangeWeaponEnchant: (enchant: WeaponEnchantId) => void;
  onForgeWeapon: () => void;
  onEquipSkill: (slot: 0 | 1 | 2, skillId: ActiveSkillId) => void;
  onUpgradeActiveSkill: (skillId: ActiveSkillId) => void;
  onUpgradeCharacter: () => void;
  onClaimBestiary: (monsterId: MonsterType) => void;
  onClaimDaily: () => void;
  onClaimDailyQuest: (questId: DailyQuestId) => void;
  onWatchGemsAd: () => void;
  onClaimAchievement: (achievementId: AchievementId) => void;
  onClaimEvent: (eventId: string) => void;
}

export const SanctumModal: React.FC<SanctumModalProps> = ({
  open,
  scope = 'character',
  initialTab,
  language = 'id',
  save,
  latestPulls,
  onClose,
  onSelectCharacter,
  onOpenGachaForHero,
  onOpenPassives,
  onPullSingle,
  onPullTen,
  onChangeLunaWeaponStyle,
  onChangeWeaponStyle,
  onChangeLyraWeaponStyle,
  onChangeWitchWeaponStyle,
  onChangeLyriaWeaponStyle,
  onChangeRenWeaponStyle,
  onChangeRenSkin,
  onChangeWeaponAura,
  onChangeWeaponEnchant,
  onForgeWeapon,
  onEquipSkill,
  onUpgradeActiveSkill,
  onUpgradeCharacter,
  onClaimBestiary,
  onClaimDaily,
  onClaimDailyQuest,
  onWatchGemsAd,
  onClaimAchievement,
  onClaimEvent,
}) => {
  const [tab, setTab] = useState<SanctumTab>(initialTab);
  const [dailySubTab, setDailySubTab] = useState<'daily' | 'gems_ads' | 'achievements'>('daily');
  const [adWatching, setAdWatching] = useState(false);
  const [adProgressPct, setAdProgressPct] = useState(0);
  const [adJustClaimed, setAdJustClaimed] = useState(false);
  const adTimerRef = useRef<number | null>(null);
  const onWatchGemsAdRef = useRef(onWatchGemsAd);
  onWatchGemsAdRef.current = onWatchGemsAd;
  const [showHistory, setShowHistory] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<'ALL' | GachaRarity>('ALL');
  const [historySort, setHistorySort] = useState<GachaHistorySortMode>('newest');
  const [latestFilter, setLatestFilter] = useState<'ALL' | GachaRarity>('ALL');
  const [latestSort, setLatestSort] = useState<GachaHistorySortMode>('newest');
  const [selectedSkillSlot, setSelectedSkillSlot] = useState<0 | 1 | 2>(0);
  const [inspectedHero, setInspectedHero] = useState<CharacterId>(
    save.selectedCharacter ?? 'velvera'
  );
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const velveraBladeArtCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const stopAdPlayback = () => {
    if (adTimerRef.current !== null) {
      window.clearInterval(adTimerRef.current);
      adTimerRef.current = null;
    }
    setAdWatching(false);
    setAdProgressPct(0);
  };

  useEffect(() => {
    setTab(initialTab);
    if (open) {
      setShowHistory(false);
      setDailySubTab('daily');
      setAdJustClaimed(false);
      setInspectedHero(save.selectedCharacter ?? 'velvera');
    } else {
      stopAdPlayback();
      setAdJustClaimed(false);
    }
  }, [initialTab, open, save.selectedCharacter]);

  useEffect(() => {
    return () => {
      if (adTimerRef.current !== null) {
        window.clearInterval(adTimerRef.current);
        adTimerRef.current = null;
      }
    };
  }, []);

  const handleStartGemsAdWatch = () => {
    if (adWatching) return;
    const remaining = getRemainingGemsAdsCount(save, getTodayDateKey());
    if (remaining <= 0) return;

    setAdJustClaimed(false);
    setAdWatching(true);
    setAdProgressPct(12);
    const startAt = Date.now();
    const durationMs = 1100;

    if (adTimerRef.current !== null) {
      window.clearInterval(adTimerRef.current);
    }
    adTimerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startAt;
      const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
      setAdProgressPct(pct);
      if (elapsed >= durationMs) {
        if (adTimerRef.current !== null) {
          window.clearInterval(adTimerRef.current);
          adTimerRef.current = null;
        }
        setAdWatching(false);
        setAdProgressPct(0);
        setAdJustClaimed(true);
        onWatchGemsAdRef.current();
      }
    }, 60);
  };

  useEffect(() => {
    if (!open || tab !== 'weapon') return;
    const drawPreview = () => {
      try {
        const canvas = previewCanvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const spr =
          save.selectedCharacter === 'luna'
            ? getLunaSprite('idle0', save.lunaWeapon?.style ?? 'umbral_crescent_scythe', false)
            : save.selectedCharacter === 'witch'
              ? getWitchSprite('idle0', save.witchWeapon?.style ?? 'raven_gnarled_staff', false)
              : save.selectedCharacter === 'lyria'
                ? getLyriaSprite('idle0', save.lyriaWeapon?.style ?? 'abyssal_codex', false)
                : save.selectedCharacter === 'ren'
                  ? getRenSprite(
                      'idle0',
                      save.renWeapon?.style ?? 'ember_obsidian_katana',
                      false,
                      save.renSkin ?? 'default'
                    )
                  : save.selectedCharacter === 'lyra'
                    ? getLyraSprite('idle0', true, false, save.lyraWeapon?.style ?? 'iron_knuckle')
                    : getVelveraSprite('idle0', save.weapon.style, save.weapon.aura, false);
        if (spr && spr.width > 0 && spr.height > 0) {
          const scale = Math.min((canvas.width - 14) / spr.width, (canvas.height - 14) / spr.height);
          const dw = Math.round(spr.width * scale);
          const dh = Math.round(spr.height * scale);
          safeDrawImage(
            ctx,
            spr,
            Math.round((canvas.width - dw) * 0.5),
            Math.round((canvas.height - dh) * 0.5),
            dw,
            dh
          );
        }
        if (save.selectedCharacter === 'velvera' && velveraBladeArtCanvasRef.current) {
          const bc = velveraBladeArtCanvasRef.current;
          const bctx = bc.getContext('2d');
          if (bctx) {
            bctx.imageSmoothingEnabled = false;
            bctx.clearRect(0, 0, bc.width, bc.height);
            const art = getVelveraDualBladeArtCanvas(save.weapon.style, save.weapon.aura);
            if (art && art.width > 0 && art.height > 0) {
              const bs = Math.min((bc.width - 8) / art.width, (bc.height - 8) / art.height);
              const bw = Math.round(art.width * bs);
              const bh = Math.round(art.height * bs);
              safeDrawImage(
                bctx,
                art,
                Math.round((bc.width - bw) * 0.5),
                Math.round((bc.height - bh) * 0.5),
                bw,
                bh
              );
            }
          }
        }
      } catch {
        // Ignore transient preview draw errors
      }
    };
    drawPreview();
    if (save.selectedCharacter === 'velvera') {
      return subscribeVelveraAssetsReady(drawPreview);
    }
    if (save.selectedCharacter === 'luna') {
      return subscribeLunaAssetsReady(drawPreview);
    }
    return subscribeHeroSheetAssetsReady(drawPreview);
  }, [
    open,
    tab,
    save.selectedCharacter,
    save.lunaWeapon?.style,
    save.witchWeapon?.style,
    save.lyriaWeapon?.style,
    save.renWeapon?.style,
    save.renSkin,
    save.weapon.style,
    save.weapon.aura,
    save.lyraWeapon?.style,
  ]);

  if (!open) return null;

  const stats = computePlayerStats(save);
  const isLuna = save.selectedCharacter === 'luna';
  const isLyra = save.selectedCharacter === 'lyra';
  const isWitch = save.selectedCharacter === 'witch';
  const isLyria = save.selectedCharacter === 'lyria';
  const isRen = save.selectedCharacter === 'ren';
  const activeCharLevel = getCharacterLevel(save, save.selectedCharacter);
  const activeForgeLevel = isLuna
    ? save.lunaWeapon?.forgeLevel ?? 0
    : isWitch
      ? save.witchWeapon?.forgeLevel ?? 0
      : isLyria
        ? save.lyriaWeapon?.forgeLevel ?? 0
        : isRen
          ? save.renWeapon?.forgeLevel ?? 0
          : isLyra
            ? save.lyraWeapon?.forgeLevel ?? 0
            : save.weapon.forgeLevel;
  const forgeCost = getForgeCost(activeForgeLevel);
  const charCost = getCharacterUpgradeCost(activeCharLevel);
  const todayKey = getTodayDateKey();
  const nextDailyDay = getNextClaimableDailyDay(save, todayKey);

  const latestCounts = getPullRecordRarityCounts(latestPulls);
  const filteredLatestPulls = filterAndSortPullRecords(latestPulls, latestFilter, latestSort);
  const historyCounts = getPullRecordRarityCounts(save.pullHistory);
  const filteredHistory = filterAndSortPullRecords(save.pullHistory, historyFilter, historySort);

  const t = getUiStrings(language);
  const navConfig = getSanctumNavForScope(scope);

  const tabMeta: Record<SanctumTab, { label: string; icon: React.ReactNode }> = {
    skills: {
      label: `${t.sanctumTabCharacter} & ${t.sanctumTabSkills}`,
      icon: <Flame className="w-4 h-4" />,
    },
    weapon: {
      label: t.sanctumTabWeapon,
      icon: <Swords className="w-4 h-4" />,
    },
    gacha: {
      label: t.sanctumTabGacha,
      icon: <Sparkles className="w-4 h-4" />,
    },
    bestiary: {
      label: t.sanctumTabBestiary,
      icon: <BookOpen className="w-4 h-4" />,
    },
    daily: {
      label: t.sanctumTabDaily,
      icon: <Calendar className="w-4 h-4" />,
    },
    events: {
      label: t.sanctumTabEvents,
      icon: <Bell className="w-4 h-4" />,
    },
  };

  const unreadEventCount = EVENT_BANNERS.filter(
    (ev) => !save.claimedEventRewardIds.includes(ev.id)
  ).length;

  const modalTitle =
    scope === 'gacha'
      ? 'SUMMON GACHA'
      : scope === 'weapon'
        ? language === 'en'
          ? 'ENCHANT & FORGE ALTAR'
          : 'ALTAR ENCHANT & SENJATA'
        : scope === 'events'
          ? language === 'en'
            ? 'EVENT BANNERS & NOTICES'
            : 'EVENT & PENGUMUMAN'
          : scope === 'daily'
            ? language === 'en'
              ? 'DAILY LOGIN & QUESTS'
              : 'HARIAN & MISI'
            : language === 'en'
              ? 'CHARACTER · SKILL · WEAPON'
              : 'KARAKTER · SKILL · SENJATA';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-4 md:p-6 [@media(max-height:520px)]:p-1.5 bg-[#05060A]/90"
      role="dialog"
      aria-modal="true"
      aria-label={modalTitle}
    >
      <div className="df-modal-frame w-full max-w-5xl max-h-[92dvh] flex flex-col rounded-lg overflow-hidden shadow-2xl">
        {/* Top Modal Header */}
        <div className="df-modal-header flex flex-wrap items-center justify-between gap-2 sm:gap-4 px-3.5 sm:px-5 py-2.5 sm:py-4 [@media(max-height:520px)]:py-2 shrink-0">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <h2 className="font-display text-sm sm:text-lg md:text-xl [@media(max-height:520px)]:text-sm font-bold text-[#F8FAFC] tracking-wide truncate">
              {modalTitle}
            </h2>
            <div className="hidden sm:flex items-center gap-2.5 text-[11px] sm:text-xs font-mono-num text-[#CBD5E1] shrink-0">
              <span className="inline-flex items-center gap-1 text-[#C084FC] font-bold">
                <Gem className="w-3.5 h-3.5" />
                {save.gems.toLocaleString(language === 'en' ? 'en-US' : 'id-ID')}
              </span>
              <span className="inline-flex items-center gap-1 text-[#FACC15] font-bold">
                <Coins className="w-3.5 h-3.5" />
                {save.gold.toLocaleString(language === 'en' ? 'en-US' : 'id-ID')}
              </span>
              <span aria-hidden="true">·</span>
              <span>{save.forgeShards} Shards</span>
              <span aria-hidden="true">·</span>
              <span>{save.skillEssence} Essence</span>
            </div>
          </div>

          <button
            type="button"
            data-testid="sanctum-close-btn"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 text-xs font-semibold text-[#E2E8F0] bg-[#1B1D2B] hover:bg-[#272A3D] border border-[#383C52] rounded cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>{t.closeBtn}</span>
          </button>
        </div>

        {/* Focused Scope Navigation Tabs + Dedicated Side Access Button */}
        <div
          data-testid="sanctum-nav-bar"
          className="flex items-center justify-between gap-2 px-3.5 sm:px-5 py-2 [@media(max-height:520px)]:py-1.5 border-b border-[#252838] bg-[#0B0C13] overflow-x-auto shrink-0"
        >
          <div className="flex items-center gap-1.5">
            {navConfig.primaryTabs.map((tabId) => {
              const active = tab === tabId;
              const meta = tabMeta[tabId];
              return (
                <button
                  key={tabId}
                  type="button"
                  data-testid={`sanctum-tab-${tabId}`}
                  onClick={() => setTab(tabId)}
                  className={`flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:py-2 [@media(max-height:520px)]:py-1 text-xs font-semibold rounded whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#7E22CE] text-[#FFFFFF]'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#171925]'
                  }`}
                >
                  {meta.icon}
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>

          {navConfig.sideTab ? (
            <div className="flex items-center gap-2 shrink-0 pl-3 border-l border-[#252838]">
              {tab === navConfig.sideTab && (
                <button
                  type="button"
                  data-testid="sanctum-back-main-btn"
                  onClick={() => setTab(navConfig.primaryTabs[0])}
                  className="px-3 py-1.5 sm:py-2 [@media(max-height:520px)]:py-1 text-xs font-semibold rounded bg-[#171925] hover:bg-[#222536] text-[#CBD5E1] border border-[#33384D] cursor-pointer whitespace-nowrap"
                >
                  ← {tabMeta[navConfig.primaryTabs[0]].label}
                </button>
              )}
              <button
                type="button"
                data-testid={`sanctum-side-${navConfig.sideTab}`}
                onClick={() => setTab(navConfig.sideTab!)}
                className={`relative flex items-center gap-2 px-3 py-1.5 sm:py-2 [@media(max-height:520px)]:py-1 text-xs font-semibold rounded whitespace-nowrap shrink-0 cursor-pointer border ${
                  tab === navConfig.sideTab
                    ? 'bg-[#8A7656] text-[#09090E] border-[#FACC15] font-bold'
                    : 'bg-[#151724] text-[#E2E8F0] hover:bg-[#1F2235] border-[#383C52]'
                }`}
              >
                {tabMeta[navConfig.sideTab].icon}
                <span>{tabMeta[navConfig.sideTab].label}</span>
                {navConfig.sideTab === 'events' && unreadEventCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-mono-num font-bold rounded bg-[#FACC15] text-[#09090E]">
                    {unreadEventCount}
                  </span>
                )}
                {navConfig.sideTab === 'daily' && nextDailyDay !== null && (
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 rounded-full bg-[#FACC15]"
                  />
                )}
              </button>
            </div>
          ) : (
            navConfig.scope === 'character' && (
              <div className="flex items-center gap-2 shrink-0 pl-3 border-l border-[#252838]">
                {onOpenPassives && (
                  <button
                    type="button"
                    data-testid="sanctum-open-passives-btn"
                    onClick={onOpenPassives}
                    className="flex items-center gap-1.5 px-3 py-1.5 sm:py-2 [@media(max-height:520px)]:py-1 text-xs font-semibold rounded whitespace-nowrap shrink-0 cursor-pointer border bg-[#191625] hover:bg-[#241E38] text-[#E6C98F] border-[#8A7656]/80 hover:border-[#FACC15]"
                  >
                    <Shield className="w-4 h-4 text-[#E6C98F]" />
                    <span>{language === 'en' ? 'Character Passives' : 'Pasif Karakter'}</span>
                  </button>
                )}
                {tab === 'bestiary' && (
                  <button
                    type="button"
                    data-testid="sanctum-back-main-btn"
                    onClick={() => setTab('skills')}
                    className="px-3 py-1.5 sm:py-2 [@media(max-height:520px)]:py-1 text-xs font-semibold rounded bg-[#171925] hover:bg-[#222536] text-[#CBD5E1] border border-[#33384D] cursor-pointer whitespace-nowrap"
                  >
                    ← {tabMeta.skills.label}
                  </button>
                )}
                <button
                  type="button"
                  data-testid="sanctum-tab-bestiary"
                  onClick={() => setTab('bestiary')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 sm:py-2 [@media(max-height:520px)]:py-1 text-xs font-semibold rounded whitespace-nowrap shrink-0 cursor-pointer border ${
                    tab === 'bestiary'
                      ? 'bg-[#7E22CE] text-[#FFFFFF] border-[#C084FC]'
                      : 'bg-[#151724] text-[#E2E8F0] hover:bg-[#1F2235] border-[#383C52]'
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-[#C084FC]" />
                  <span>{t.catalogTabBestiary}</span>
                </button>
              </div>
            )
          )}
        </div>

        {/* Scrollable Content Body */}
        <div
          data-testid="sanctum-scroll-body"
          className="flex-1 overflow-y-auto abyss-scroll p-3.5 sm:p-5 md:p-6 [@media(max-height:520px)]:p-2"
        >
          {/* TAB 1: UNIFIED SUMMON GACHA & HISTORI */}
          {tab === 'gacha' && (
            <div
              data-testid="unified-gacha-panel"
              className="space-y-2.5 sm:space-y-3 [@media(max-height:520px)]:space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#2B1740] border border-[#C084FC]/60 text-[10px] font-bold uppercase tracking-wider text-[#FACC15]">
                    {language === 'en' ? 'Abyssal Summon · 6 SSR Heroes' : 'Summon Abyssal · 6 Hero SSR'}
                  </span>
                  <div className="text-[11px] text-[#B8C0D2] font-mono-num">
                    Pity SSR:{' '}
                    <strong className="text-[#C084FC]">
                      {save.pityCount} / {HARD_PITY_LIMIT}
                    </strong>{' '}
                    <span className="hidden md:inline">
                      ({language === 'en' ? `Soft Pity at ${SOFT_PITY_START}` : `Soft Pity mulai ${SOFT_PITY_START}`})
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="gacha-history-toggle"
                  onClick={() => setShowHistory((v) => !v)}
                  className="flex items-center gap-1.5 px-2.5 py-1 [@media(max-height:520px)]:py-0.5 text-[11px] font-semibold text-[#E8EEF5] bg-[#161824] hover:bg-[#212436] border border-[#8A7656]/55 rounded cursor-pointer whitespace-nowrap"
                >
                  <History className="w-3.5 h-3.5 text-[#C084FC]" />
                  <span>
                    {showHistory
                      ? language === 'en'
                        ? 'Back to Summon'
                        : 'Kembali ke Summon'
                      : language === 'en'
                        ? `History (${save.pullHistory.length})`
                        : `Histori (${save.pullHistory.length})`}
                  </span>
                </button>
              </div>

              {!showHistory ? (
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-3 items-stretch">
                  {/* Unified 6-Hero SSR Showcase (Compact 3x2 grid) */}
                  <div className="sm:col-span-6 rounded-md overflow-hidden border border-[#8A7656]/60 bg-[#10121B] p-2 sm:p-2.5 [@media(max-height:520px)]:p-1.5 flex flex-col justify-between gap-1.5">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5 [@media(max-height:520px)]:mb-1">
                        <span className="text-[10px] font-bold text-[#FACC15] tracking-wider uppercase">
                          {language === 'en' ? 'Featured SSR Pool' : 'Daftar Hero SSR'}
                        </span>
                        <span className="text-[10px] font-mono-num text-[#94A3B8]">
                          {language === 'en' ? 'Pulls' : 'Tarikan'}: {save.totalPulls}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5 [@media(max-height:520px)]:gap-1">
                        {(['velvera', 'luna', 'lyra', 'witch', 'lyria', 'ren'] as CharacterId[]).map((hId) => {
                          const hMeta = getLocalizedCharacterMeta(hId, language);
                          const hUnlocked = isCharacterUnlocked(save, hId);
                          const hAwk =
                            hId === 'luna'
                              ? save.lunaAwakening ?? 0
                              : hId === 'witch'
                                ? save.witchAwakening ?? 0
                                : hId === 'lyria'
                                  ? save.lyriaAwakening ?? 0
                                  : hId === 'ren'
                                    ? save.renAwakening ?? 0
                                    : hId === 'lyra'
                                      ? save.lyraAwakening
                                      : save.velveraAwakening;

                          return (
                            <div
                              key={hId}
                              data-testid={`gacha-pool-hero-${hId}`}
                              data-unlocked={hUnlocked ? 'true' : 'false'}
                              className="rounded border bg-[#0A0B12] overflow-hidden flex flex-col"
                              style={{ borderColor: hUnlocked ? `${hMeta.accentHex}80` : '#252838' }}
                            >
                              <div
                                className="relative h-[44px] sm:h-[48px] [@media(max-height:520px)]:h-[34px] flex items-center justify-center overflow-hidden"
                                style={{
                                  background: `radial-gradient(circle at 50% 40%, ${hMeta.accentHex}2E 0%, #090A10 80%)`,
                                }}
                              >
                                <CleanPortrait
                                  src={hMeta.portraitPath}
                                  alt={hMeta.name}
                                  className={`w-full h-full object-contain pixelated ${
                                    !hUnlocked ? 'grayscale opacity-75' : ''
                                  }`}
                                />
                                <span
                                  className="absolute top-0.5 right-0.5 px-1 py-[1px] rounded bg-[#09090E]/90 border font-mono-num text-[8px] font-bold leading-none"
                                  style={{
                                    color: hUnlocked ? hMeta.accentHex : '#FACC15',
                                    borderColor: hUnlocked ? `${hMeta.accentHex}66` : '#8A7656',
                                  }}
                                >
                                  {hUnlocked ? `A${hAwk}` : <Lock className="w-2 h-2 inline" />}
                                </span>
                              </div>
                              <div className="px-1 py-0.5 text-center border-t border-[#1D2030]">
                                <div className="text-[9.5px] [@media(max-height:520px)]:text-[9px] font-bold text-[#F8FAFC] truncate leading-tight">
                                  {hMeta.name}
                                </div>
                                <div className="text-[8.5px] [@media(max-height:520px)]:text-[8px] text-[#94A3B8] truncate leading-tight">
                                  {hUnlocked
                                    ? language === 'en'
                                      ? 'Unlocked'
                                      : 'Terbuka'
                                    : language === 'en'
                                      ? 'Locked'
                                      : 'Terkunci'}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="[@media(max-height:520px)]:hidden px-2 py-1.5 rounded bg-[#0B0C14] border border-[#232638] text-[10px] text-[#CBD5E1] leading-snug">
                      {language === 'en'
                        ? 'SSR drops recruit or awaken any of the 6 Abyssal Heroes (Velvera, Luna, Lyra, Seraphina, Lyria, Ren).'
                        : 'Perolehan SSR membuka atau meningkatkan Awakening dari 6 Hero Abyssal (Velvera, Luna, Lyra, Seraphina, Lyria, Ren).'}
                    </div>
                  </div>

                  {/* Pull Controls & Latest Pull Results */}
                  <div className="sm:col-span-6 rounded-md border border-[#272B3F] bg-[#10121B]/75 p-2.5 sm:p-3 [@media(max-height:520px)]:p-2 flex flex-col justify-between gap-2">
                    <div className="space-y-2 [@media(max-height:520px)]:space-y-1.5">
                      <div>
                        <h3 className="font-display text-sm sm:text-base [@media(max-height:520px)]:text-sm font-bold text-[#F8FAFC] leading-tight">
                          {language === 'en'
                            ? 'Banner: Six Abyssal Heroes'
                            : 'Banner: Enam Pahlawan Abyssal'}
                        </h3>
                        <p className="[@media(max-height:520px)]:hidden text-[11px] text-[#B8C0D2] leading-snug mt-1">
                          {language === 'en'
                            ? 'Unified banner for SSR heroes, weapon skins & demon runes. Guaranteed SSR at pull 80 (Soft Pity 65).'
                            : 'Banner terpadu hero SSR, skin senjata & rune abyssal. Jaminan SSR pada tarikan ke-80 (Soft Pity 65).'}
                        </p>
                      </div>

                      {/* Pity Progress Bar */}
                      <div>
                        <div className="flex justify-between text-[10.5px] font-mono-num mb-1">
                          <span className="text-[#94A3B8]">
                            {language === 'en' ? 'SSR Pity Progress' : 'Progres Pity SSR'}
                          </span>
                          <span className="text-[#C084FC] font-bold">
                            {save.pityCount} / {HARD_PITY_LIMIT}
                          </span>
                        </div>
                        <div className="h-2 w-full bg-[#191B28] rounded-sm overflow-hidden">
                          <div
                            className="h-full bg-[#A855F7]"
                            style={{ width: `${Math.min(100, (save.pityCount / HARD_PITY_LIMIT) * 100)}%` }}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          data-testid="gacha-pull-1x"
                          disabled={save.gems < GACHA_COST_SINGLE}
                          onClick={() => onPullSingle()}
                          className="px-2.5 py-2 [@media(max-height:520px)]:py-1.5 text-[11px] sm:text-xs font-bold rounded bg-[#1D1F2F] hover:bg-[#2A2D42] disabled:opacity-45 text-[#F8FAFC] border border-[#8A7656]/70 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap text-center"
                        >
                          {language === 'en' ? 'Pull 1x' : 'Tarik 1x'} · {GACHA_COST_SINGLE}
                        </button>
                        <button
                          type="button"
                          data-testid="gacha-pull-10x"
                          disabled={save.gems < GACHA_COST_TEN}
                          onClick={() => onPullTen()}
                          className="px-2.5 py-2 [@media(max-height:520px)]:py-1.5 text-[11px] sm:text-xs font-bold rounded bg-[#C084FC] hover:bg-[#D8B4FE] disabled:opacity-45 text-[#09090E] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap text-center"
                        >
                          {language === 'en' ? 'Pull 10x' : 'Tarik 10x'} · {GACHA_COST_TEN}
                        </button>
                      </div>
                    </div>

                    {/* Latest Pull Reveal (Pull Record) */}
                    <div
                      data-testid="gacha-latest-results"
                      className="border-t border-[#252838] pt-2 [@media(max-height:520px)]:pt-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5 [@media(max-height:520px)]:mb-1">
                        <div className="text-[10.5px] font-semibold text-[#94A3B8]">
                          {language === 'en' ? 'Pull Record' : 'Catatan Tarikan'}
                        </div>
                        {latestPulls.length > 0 && (
                          <div className="flex items-center gap-1 flex-wrap">
                            <div className="flex items-center gap-0.5 p-0.5 bg-[#141621] border border-[#252838] rounded">
                              {(['ALL', 'SSR', 'SR', 'R'] as const).map((r) => (
                                <button
                                  key={r}
                                  type="button"
                                  data-testid={`gacha-latest-filter-${r}`}
                                  onClick={() => setLatestFilter(r)}
                                  className={`px-1.5 py-[1px] text-[9px] font-semibold rounded cursor-pointer transition-colors ${
                                    latestFilter === r
                                      ? r === 'SSR'
                                        ? 'bg-[#B45309] text-[#FEF08A]'
                                        : 'bg-[#7E22CE] text-white'
                                      : 'text-[#94A3B8] hover:text-white'
                                  }`}
                                >
                                  {r === 'ALL' ? (language === 'en' ? 'All' : 'Semua') : r}
                                  <span className="ml-0.5 font-mono-num opacity-80">
                                    ({latestCounts[r]})
                                  </span>
                                </button>
                              ))}
                            </div>
                            <button
                              type="button"
                              data-testid="gacha-latest-sort-toggle"
                              onClick={() =>
                                setLatestSort((prev) => (prev === 'newest' ? 'rarity' : 'newest'))
                              }
                              className={`inline-flex items-center gap-1 px-1.5 py-[2px] text-[9px] font-semibold rounded border cursor-pointer transition-colors ${
                                latestSort === 'rarity'
                                  ? 'bg-[#2B1740] border-[#FACC15]/60 text-[#FDE047]'
                                  : 'bg-[#141621] border-[#252838] text-[#CBD5E1] hover:text-white'
                              }`}
                            >
                              <ArrowUpDown className="w-2.5 h-2.5" />
                              <span>
                                {latestSort === 'rarity'
                                  ? 'SSR → R'
                                  : language === 'en'
                                    ? 'Newest'
                                    : 'Terbaru'}
                              </span>
                            </button>
                          </div>
                        )}
                      </div>
                      {latestPulls.length === 0 ? (
                        <p className="text-[10.5px] text-[#64748B] leading-snug">
                          {language === 'en'
                            ? 'Claim Abyssal Gems from Daily Login or Events, then summon!'
                            : 'Klaim Abyssal Gems dari Login Harian atau Event lalu lakukan tarikan!'}
                        </p>
                      ) : filteredLatestPulls.length === 0 ? (
                        <p
                          data-testid="gacha-latest-empty"
                          className="text-[10.5px] text-[#64748B] leading-snug py-1"
                        >
                          {language === 'en'
                            ? `No ${latestFilter} pulls in this record.`
                            : `Tidak ada hasil ${latestFilter} pada tarikan ini.`}
                        </p>
                      ) : (
                        <div className="grid grid-cols-5 gap-1">
                          {filteredLatestPulls.map((rec) => (
                            <div
                              key={rec.id}
                              data-testid="gacha-latest-card"
                              data-rarity={rec.rarity}
                              className={`p-1 [@media(max-height:520px)]:px-1 [@media(max-height:520px)]:py-0.5 rounded border text-left ${
                                rec.rarity === 'SSR'
                                  ? 'bg-[#2B1740] border-[#FACC15]'
                                  : rec.rarity === 'SR'
                                    ? 'bg-[#1B172B] border-[#A855F7]'
                                    : 'bg-[#141621] border-[#2C3042]'
                              }`}
                            >
                              <div
                                className={`font-mono-num text-[9.5px] font-bold leading-none ${
                                  rec.rarity === 'SSR'
                                    ? 'text-[#FACC15]'
                                    : rec.rarity === 'SR'
                                      ? 'text-[#C084FC]'
                                      : 'text-[#94A3B8]'
                                }`}
                              >
                                {rec.rarity}
                              </div>
                              <div className="text-[9.5px] font-semibold text-[#F8FAFC] truncate mt-0.5 leading-tight">
                                {rec.name}
                              </div>
                              <div className="[@media(max-height:520px)]:hidden text-[8.5px] text-[#94A3B8] truncate">
                                {rec.isDuplicate
                                  ? language === 'en'
                                    ? 'Dup (+Shards)'
                                    : 'Dup (+Shards)'
                                  : rec.category}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* Pull History Panel */
                <div data-testid="gacha-history-panel" className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <h3 className="font-display text-base font-bold text-[#F8FAFC]">
                      {language === 'en' ? 'Gacha Pull History' : 'Riwayat Tarikan Gacha'}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-1 p-1 bg-[#141621] border border-[#252838] rounded">
                        {(['ALL', 'SSR', 'SR', 'R'] as const).map((r) => (
                          <button
                            key={r}
                            type="button"
                            data-testid={`gacha-history-filter-${r}`}
                            onClick={() => setHistoryFilter(r)}
                            className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer transition-colors ${
                              historyFilter === r
                                ? r === 'SSR'
                                  ? 'bg-[#B45309] text-[#FEF08A]'
                                  : 'bg-[#7E22CE] text-white'
                                : 'text-[#94A3B8] hover:text-white'
                            }`}
                          >
                            {r === 'ALL' ? (language === 'en' ? 'All' : 'Semua') : r}
                            <span className="ml-1 font-mono-num text-[11px] opacity-85">
                              ({historyCounts[r]})
                            </span>
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        data-testid="gacha-history-sort-toggle"
                        onClick={() =>
                          setHistorySort((prev) => (prev === 'newest' ? 'rarity' : 'newest'))
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border cursor-pointer transition-colors ${
                          historySort === 'rarity'
                            ? 'bg-[#2B1740] border-[#FACC15]/60 text-[#FDE047]'
                            : 'bg-[#141621] border-[#252838] text-[#CBD5E1] hover:text-white'
                        }`}
                      >
                        <ArrowUpDown className="w-3.5 h-3.5" />
                        <span>
                          {historySort === 'rarity'
                            ? 'Rarity: SSR → SR → R'
                            : language === 'en'
                              ? 'Order: Newest'
                              : 'Urutan: Terbaru'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {filteredHistory.length === 0 ? (
                    <p
                      data-testid="gacha-history-empty"
                      className="text-sm text-[#64748B] py-8 text-center"
                    >
                      {language === 'en'
                        ? 'No pull history found for this filter.'
                        : 'Belum ada riwayat tarikan untuk filter ini.'}
                    </p>
                  ) : (
                    <div className="border border-[#252838] rounded overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#141621] text-[#94A3B8] border-b border-[#252838]">
                          <tr>
                            <th className="py-2.5 px-3 font-mono-num">#</th>
                            <th className="py-2.5 px-3">Rarity</th>
                            <th className="py-2.5 px-3">
                              {language === 'en' ? 'Item / Character' : 'Item / Karakter'}
                            </th>
                            <th className="py-2.5 px-3">
                              {language === 'en' ? 'Category' : 'Kategori'}
                            </th>
                            <th className="py-2.5 px-3 text-right">
                              {language === 'en' ? 'Time' : 'Waktu'}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1E2130]">
                          {filteredHistory.slice(0, 40).map((row) => (
                            <tr
                              key={row.id}
                              data-testid="gacha-history-row"
                              data-rarity={row.rarity}
                              className="hover:bg-[#141622]"
                            >
                              <td className="py-2 px-3 font-mono-num text-[#94A3B8]">
                                {row.pullIndex}
                              </td>
                              <td
                                className={`py-2 px-3 font-mono-num font-bold ${
                                  row.rarity === 'SSR'
                                    ? 'text-[#FACC15]'
                                    : row.rarity === 'SR'
                                      ? 'text-[#C084FC]'
                                      : 'text-[#94A3B8]'
                                }`}
                              >
                                {row.rarity}
                              </td>
                              <td className="py-2 px-3 font-semibold text-[#F8FAFC]">
                                {row.name}
                                {row.isDuplicate && (
                                  <span className="ml-2 text-[11px] font-normal text-[#B09567]">
                                    {language === 'en' ? '(Duplicate)' : '(Duplikat)'}
                                  </span>
                                )}
                              </td>
                              <td className="py-2 px-3 text-[#CBD5E1]">{row.category}</td>
                              <td className="py-2 px-3 text-right font-mono-num text-[#94A3B8]">
                                {new Date(row.timestamp).toLocaleTimeString(
                                  language === 'en' ? 'en-US' : 'id-ID'
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: WEAPON CUSTOMIZATION & FORGING */}
          {tab === 'weapon' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
              {/* Live Pixel Art Weapon Preview */}
              <div className="lg:col-span-4 flex flex-col items-center justify-between p-4 [@media(max-height:520px)]:p-3 bg-[#12131D] border border-[#282B3C] rounded-md">
                <div className="text-center">
                  <div className="text-xs font-semibold text-[#B09567]">
                    {language === 'en'
                      ? isLuna
                        ? 'Umbral Scythe Pixel Preview'
                        : isWitch
                          ? 'Celestial Staff Pixel Preview'
                          : isLyria
                            ? 'Astral Spell Book Preview'
                            : isRen
                              ? 'Ember Katana Preview'
                              : isLyra
                                ? 'Chi Aura & Martial Gear Preview'
                                : 'Dual Blade Pixel Preview'
                      : isLuna
                        ? 'Pratinjau Pixel Art Sabit Umbral'
                        : isWitch
                          ? 'Pratinjau Celestial Staff'
                          : isLyria
                            ? 'Pratinjau Spell Book Astral'
                            : isRen
                              ? 'Pratinjau Katana Bara'
                              : isLyra
                                ? 'Pratinjau Chi Aura & Teknik'
                                : 'Pratinjau Pixel Art Dual Blade'}
                  </div>
                  <div className="font-display text-base sm:text-lg font-bold text-[#F8FAFC] mt-0.5">
                    {isLuna
                      ? `${LUNA_SCYTHE_STYLES[save.lunaWeapon?.style ?? 'umbral_crescent_scythe'].name} +${activeForgeLevel}`
                      : isWitch
                        ? `${WITCH_WEAPON_STYLES[save.witchWeapon?.style ?? 'raven_gnarled_staff'].name} +${activeForgeLevel}`
                        : isLyria
                          ? `${LYRIA_WEAPON_STYLES[save.lyriaWeapon?.style ?? 'abyssal_codex'].name} +${activeForgeLevel}`
                          : isRen
                            ? `${REN_WEAPON_STYLES[save.renWeapon?.style ?? 'ember_obsidian_katana'].name} +${activeForgeLevel}`
                            : isLyra
                              ? `${LYRA_WEAPON_STYLES[save.lyraWeapon?.style ?? 'iron_knuckle'].name} +${activeForgeLevel}`
                              : `${BLADE_STYLES[save.weapon.style].name} +${activeForgeLevel}`}
                  </div>
                </div>

                <div className="my-3 sm:my-4 [@media(max-height:520px)]:my-2 flex items-center justify-center gap-3">
                  <canvas
                    ref={previewCanvasRef}
                    width={154}
                    height={170}
                    className="pixelated bg-[#0B0C12] border border-[#252838] rounded [@media(max-height:520px)]:h-[120px] [@media(max-height:520px)]:w-[110px]"
                  />
                  {isLuna && (
                    <div className="w-24 h-[170px] [@media(max-height:520px)]:h-[120px] [@media(max-height:520px)]:w-20 rounded border border-[#818CF8]/45 bg-[#0B0C12] flex items-center justify-center p-1.5">
                      <img
                        src={LUNA_SCYTHE_ART_PATH}
                        alt={language === 'en' ? 'Luna Cosmic Scythe' : 'Sabit Kosmik Luna'}
                        className="w-full h-full object-contain pixelated"
                      />
                    </div>
                  )}
                  {isWitch && (
                    <div className="w-24 h-[170px] [@media(max-height:520px)]:h-[120px] [@media(max-height:520px)]:w-20 rounded border border-[#D946EF]/45 bg-[#0B0C12] flex items-center justify-center p-1.5">
                      <img
                        src={SERAPHINA_STAFF_ART_PATH}
                        alt="Celestial Staff"
                        className="w-full h-full object-contain pixelated"
                      />
                    </div>
                  )}
                  {isLyra && (
                    <div className="w-24 h-[170px] [@media(max-height:520px)]:h-[120px] [@media(max-height:520px)]:w-20 rounded border border-[#F97316]/45 bg-[#0B0C12] flex items-center justify-center p-1.5">
                      <img
                        src={LYRA_CHI_AURA_PATH}
                        alt="Chi Aura"
                        className="w-full h-full object-contain pixelated"
                      />
                    </div>
                  )}
                  {isLyria && (
                    <div className="w-24 h-[170px] [@media(max-height:520px)]:h-[120px] [@media(max-height:520px)]:w-20 rounded border border-[#38BDF8]/45 bg-[#0B0C12] flex items-center justify-center p-1.5">
                      <img
                        src={LYRIA_BOOK_ART_PATH}
                        alt="Spell Book"
                        className="w-full h-full object-contain pixelated"
                      />
                    </div>
                  )}
                  {isRen && (() => {
                    const skinDef = getRenSkinDef(save.renSkin);
                    return (
                      <div
                        className="w-24 h-[170px] [@media(max-height:520px)]:h-[120px] [@media(max-height:520px)]:w-20 rounded border bg-[#0B0C12] flex flex-col items-center justify-center p-1.5 gap-1"
                        style={{ borderColor: `${skinDef.accentHex}77` }}
                      >
                        <img
                          src={REN_SKIN_KATANA_PATHS[skinDef.id]}
                          alt={language === 'en' ? skinDef.weaponNameEn : skinDef.weaponNameId}
                          className="w-full h-full object-contain pixelated"
                        />
                      </div>
                    );
                  })()}
                  {!isLuna && !isLyra && !isWitch && !isLyria && !isRen && (() => {
                    const vCol = getVelveraSkinVisualColors(save.weapon.style, save.weapon.aura);
                    return (
                      <div
                        className="w-24 h-[170px] [@media(max-height:520px)]:h-[120px] [@media(max-height:520px)]:w-20 rounded border bg-[#0B0C12] flex items-center justify-center p-1.5"
                        style={{ borderColor: `${vCol.bright}77` }}
                      >
                        <canvas
                          ref={velveraBladeArtCanvasRef}
                          width={84}
                          height={156}
                          aria-label={language === 'en' ? 'Velvera Dual Blades' : 'Dual Blades Velvera'}
                          className="w-full h-full object-contain pixelated"
                        />
                      </div>
                    );
                  })()}
                </div>

                <div className="w-full space-y-1.5 sm:space-y-2 text-xs font-mono-num">
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">
                      {language === 'en' ? 'Total Attack' : 'Total Attack'}
                    </span>
                    <span className="text-[#F8FAFC] font-bold">{stats.attack}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">
                      {language === 'en' ? 'Crit Chance' : 'Peluang Crit'}
                    </span>
                    <span className="text-[#FACC15] font-bold">
                      {formatPctValue(stats.critChance)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">
                      {language === 'en' ? 'Attack Speed' : 'Kecepatan Serang'}
                    </span>
                    <span className="text-[#C084FC] font-bold">
                      {stats.attackSpeedMult.toFixed(2)}x
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={
                    activeForgeLevel >= 10 ||
                    save.gold < forgeCost.gold ||
                    save.forgeShards < forgeCost.shards
                  }
                  onClick={onForgeWeapon}
                  className="w-full mt-3 sm:mt-4 py-2 sm:py-2.5 px-4 text-xs font-bold rounded bg-[#C084FC] hover:bg-[#D8B4FE] disabled:opacity-45 text-[#09090E] transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  {activeForgeLevel >= 10
                    ? language === 'en'
                      ? 'Max Forged (+10)'
                      : 'Tempa Maksimal (+10)'
                    : `${language === 'en' ? 'Forge' : 'Tempa'} +${activeForgeLevel + 1} (${forgeCost.gold}G · ${forgeCost.shards} Shards)`}
                </button>
              </div>

              {/* Customization Options */}
              <div className="lg:col-span-8 space-y-4 sm:space-y-5">
                {isLuna ? (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#B09567] mb-2">
                      {language === 'en'
                        ? '1. Cosmic Violet-Blue Scythe (Luna Weapon)'
                        : '1. Sabit Kosmik Ungu-Kebiruan (Senjata Luna)'}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {(Object.keys(LUNA_SCYTHE_STYLES) as ScytheWeaponId[]).map((id) => {
                        const st = LUNA_SCYTHE_STYLES[id];
                        const unlocked = (save.unlockedLunaWeapons ?? ['umbral_crescent_scythe']).includes(id);
                        const selected = (save.lunaWeapon?.style ?? 'umbral_crescent_scythe') === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            disabled={!unlocked}
                            onClick={() => onChangeLunaWeaponStyle(id)}
                            className={`p-2.5 sm:p-3 rounded border text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                              selected
                                ? 'bg-[#171936] border-[#818CF8]'
                                : 'bg-[#131520] border-[#26293A] hover:border-[#8A7656]'
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs font-bold text-[#F8FAFC]">
                              <span>{st.name}</span>
                              <span className="font-mono-num text-[#818CF8]">+{st.atkBonus} ATK</span>
                            </div>
                            <div className="text-[11px] text-[#94A3B8] mt-1">
                              {unlocked
                                ? getLocalizedWeaponSubtitle(id, st.subtitle, language)
                                : language === 'en'
                                  ? `Locked · Buy at Weapon Shop (${st.shopPrice}G) or Forge`
                                  : `Terkunci · Beli di Toko Senjata (${st.shopPrice}G) atau Tempa`}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : isWitch ? (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#B09567] mb-2">
                      {language === 'en'
                        ? '1. Raven Lantern Staff (Seraphina Weapon)'
                        : '1. Tongkat Lentera Gagak (Senjata Seraphina)'}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {(Object.keys(WITCH_WEAPON_STYLES) as WitchWeaponId[]).map((id) => {
                        const st = WITCH_WEAPON_STYLES[id];
                        const unlocked = (save.unlockedWitchWeapons ?? ['raven_gnarled_staff']).includes(id);
                        const selected = (save.witchWeapon?.style ?? 'raven_gnarled_staff') === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            disabled={!unlocked}
                            onClick={() => onChangeWitchWeaponStyle(id)}
                            className={`p-2.5 sm:p-3 rounded border text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                              selected
                                ? 'bg-[#221536] border-[#C084FC]'
                                : 'bg-[#131520] border-[#26293A] hover:border-[#8A7656]'
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs font-bold text-[#F8FAFC]">
                              <span>{st.name}</span>
                              <span className="font-mono-num text-[#C084FC]">+{st.atkBonus} ATK</span>
                            </div>
                            <div className="text-[11px] text-[#94A3B8] mt-1">
                              {unlocked
                                ? getLocalizedWeaponSubtitle(id, st.subtitle, language)
                                : language === 'en'
                                  ? `Locked · Buy at Weapon Shop (${st.shopPrice}G) or Forge`
                                  : `Terkunci · Beli di Toko Senjata (${st.shopPrice}G) atau Tempa`}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : isLyria ? (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#B09567] mb-2">
                      {language === 'en'
                        ? '1. Astral Spell Book (Lyria Weapon)'
                        : '1. Spell Book Astral (Senjata Lyria)'}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {(Object.keys(LYRIA_WEAPON_STYLES) as LyriaWeaponId[]).map((id) => {
                        const st = LYRIA_WEAPON_STYLES[id];
                        const unlocked = (save.unlockedLyriaWeapons ?? ['abyssal_codex']).includes(id);
                        const selected = (save.lyriaWeapon?.style ?? 'abyssal_codex') === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            disabled={!unlocked}
                            onClick={() => onChangeLyriaWeaponStyle(id)}
                            className={`p-2.5 sm:p-3 rounded border text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                              selected
                                ? 'bg-[#0C2238] border-[#38BDF8]'
                                : 'bg-[#131520] border-[#26293A] hover:border-[#8A7656]'
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs font-bold text-[#F8FAFC]">
                              <span>{st.name}</span>
                              <span className="font-mono-num text-[#38BDF8]">+{st.atkBonus} ATK</span>
                            </div>
                            <div className="text-[11px] text-[#94A3B8] mt-1">
                              {unlocked
                                ? getLocalizedWeaponSubtitle(id, st.subtitle, language)
                                : language === 'en'
                                  ? `Locked · Buy at NPC Weapon Shop (${st.shopPrice}G) or Forge`
                                  : `Terkunci · Beli di Toko Senjata (${st.shopPrice}G) atau Tempa`}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : isRen ? (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#B09567] mb-2">
                        {language === 'en'
                          ? '1. Ren Character Skins (Outfit, Blade & Blink Icon)'
                          : '1. Skin Karakter Ren (Pakaian, Pedang & Ikon Blink)'}
                      </h3>
                      <div
                        data-testid="ren-skin-selector-weapon"
                        className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                      >
                        {REN_SKIN_ORDER.map((skinId) => {
                          const skin = REN_SKINS[skinId];
                          const active = (save.renSkin ?? 'default') === skinId;
                          return (
                            <button
                              key={skinId}
                              type="button"
                              data-testid={`ren-skin-btn-${skinId}`}
                              onClick={() => onChangeRenSkin?.(skinId)}
                              className={`p-2.5 rounded border text-left transition-colors cursor-pointer flex items-center gap-2.5 ${
                                active
                                  ? 'bg-[#171928]'
                                  : 'bg-[#131520] border-[#26293A] hover:border-[#8A7656]'
                              }`}
                              style={active ? { borderColor: skin.accentHex } : undefined}
                            >
                              <img
                                src={REN_SKIN_BLINK_ICON_PATHS[skinId]}
                                alt={language === 'en' ? skin.blinkNameEn : skin.blinkNameId}
                                className="w-10 h-10 rounded-[4px] border border-[#2F354D] object-cover pixelated shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1 text-xs font-bold text-[#F8FAFC]">
                                  <span className="truncate">
                                    {language === 'en' ? skin.nameEn : skin.nameId}
                                  </span>
                                  {active && (
                                    <span
                                      className="text-[10px] font-mono-num font-bold shrink-0"
                                      style={{ color: skin.accentHex }}
                                    >
                                      {language === 'en' ? 'Active' : 'Dipakai'}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10.5px] font-mono-num mt-0.5 truncate" style={{ color: skin.accentHex }}>
                                  {language === 'en' ? skin.weaponNameEn : skin.weaponNameId} ·{' '}
                                  {language === 'en' ? skin.blinkNameEn : skin.blinkNameId}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#B09567] mb-2">
                        {language === 'en'
                          ? '2. Ember Obsidian Katana (Weapon Stats)'
                          : '2. Katana Bara Obsidian (Stat Senjata)'}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {(Object.keys(REN_WEAPON_STYLES) as RenWeaponId[]).map((id) => {
                          const st = REN_WEAPON_STYLES[id];
                          const unlocked = (save.unlockedRenWeapons ?? ['ember_obsidian_katana']).includes(id);
                          const selected = (save.renWeapon?.style ?? 'ember_obsidian_katana') === id;
                          return (
                            <button
                              key={id}
                              type="button"
                              disabled={!unlocked}
                              onClick={() => onChangeRenWeaponStyle(id)}
                              className={`p-2.5 sm:p-3 rounded border text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                                selected
                                  ? 'bg-[#291709] border-[#F59E0B]'
                                  : 'bg-[#131520] border-[#26293A] hover:border-[#8A7656]'
                              }`}
                            >
                              <div className="flex items-center justify-between text-xs font-bold text-[#F8FAFC]">
                                <span>{st.name}</span>
                                <span className="font-mono-num text-[#F59E0B]">+{st.atkBonus} ATK</span>
                              </div>
                              <div className="text-[11px] text-[#94A3B8] mt-1">
                                {unlocked
                                  ? getLocalizedWeaponSubtitle(id, st.subtitle, language)
                                  : language === 'en'
                                    ? `Locked · Buy at NPC Weapon Shop (${st.shopPrice}G) or Forge`
                                    : `Terkunci · Beli di Toko Senjata (${st.shopPrice}G) atau Tempa`}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : isLyra ? (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#B09567] mb-2">
                      {language === 'en'
                        ? '1. Chi Aura & Martial Gear (Lyra)'
                        : '1. Chi Aura & Teknik Martial (Lyra)'}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {(Object.keys(LYRA_WEAPON_STYLES) as LyraWeaponId[]).map((id) => {
                        const st = LYRA_WEAPON_STYLES[id];
                        const unlocked = (save.unlockedLyraWeapons ?? ['iron_knuckle']).includes(id);
                        const selected = (save.lyraWeapon?.style ?? 'iron_knuckle') === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            disabled={!unlocked}
                            onClick={() => onChangeLyraWeaponStyle(id)}
                            className={`p-2.5 sm:p-3 rounded border text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                              selected
                                ? 'bg-[#2B140C] border-[#F97316]'
                                : 'bg-[#131520] border-[#26293A] hover:border-[#8A7656]'
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs font-bold text-[#F8FAFC]">
                              <span>{st.name}</span>
                              <span className="font-mono-num text-[#F97316]">+{st.atkBonus} ATK</span>
                            </div>
                            <div className="text-[11px] text-[#94A3B8] mt-1">
                              {unlocked
                                ? getLocalizedWeaponSubtitle(id, st.subtitle, language)
                                : language === 'en'
                                  ? `Locked · Buy at NPC Weapon Shop (${st.shopPrice}G)`
                                  : `Terkunci · Beli di Pedagang Senjata NPC (${st.shopPrice}G)`}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#B09567] mb-2">
                        {language === 'en' ? '1. Dual Blade Style' : '1. Bentuk Dual Blade'}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {(Object.keys(BLADE_STYLES) as BladeStyleId[]).map((id) => {
                          const st = BLADE_STYLES[id];
                          const unlocked = save.unlockedBladeStyles.includes(id);
                          const selected = save.weapon.style === id;
                          const skinCol = getVelveraSkinVisualColors(id, save.weapon.aura);
                          return (
                            <button
                              key={id}
                              type="button"
                              disabled={!unlocked}
                              onClick={() => onChangeWeaponStyle(id)}
                              className={`p-2.5 sm:p-3 rounded border text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                                selected
                                  ? 'bg-[#171326]'
                                  : 'bg-[#131520] border-[#26293A] hover:border-[#8A7656]'
                              }`}
                              style={
                                selected
                                  ? {
                                      borderColor: skinCol.bright,
                                      backgroundColor: skinCol.vfxBgDark,
                                    }
                                  : undefined
                              }
                            >
                              <div className="flex items-center justify-between text-xs font-bold text-[#F8FAFC]">
                                <span>{st.name}</span>
                                <span
                                  className="font-mono-num"
                                  style={{ color: skinCol.bright }}
                                >
                                  +{st.atkBonus} ATK
                                </span>
                              </div>
                              <div className="text-[11px] text-[#94A3B8] mt-1">
                                {unlocked
                                  ? getLocalizedWeaponSubtitle(id, st.subtitle, language)
                                  : `${language === 'en' ? 'Locked' : 'Terkunci'} · ${getLocalizedBladeUnlockNote(id, language)}`}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#B09567] mb-2">
                        {language === 'en'
                          ? '2. Dual Blade Violet Energy Aura'
                          : '2. Aura Energi Ungu Dual Blade'}
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {(Object.keys(BLADE_AURAS) as BladeAuraId[]).map((id) => {
                          const aura = BLADE_AURAS[id];
                          const selected = save.weapon.aura === id;
                          return (
                            <button
                              key={id}
                              type="button"
                              onClick={() => onChangeWeaponAura(id)}
                              className={`p-2 sm:p-2.5 rounded border text-left cursor-pointer ${
                                selected
                                  ? 'bg-[#221536] border-[#C084FC]'
                                  : 'bg-[#131520] border-[#26293A] hover:border-[#8A7656]'
                              }`}
                            >
                              <div
                                className="w-full h-2 rounded-sm mb-2"
                                style={{ backgroundColor: aura.glowHex }}
                              />
                              <div className="text-xs font-semibold text-[#F8FAFC] truncate">
                                {aura.name}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#B09567] mb-2">
                    {isLuna || isWitch || isLyra || isLyria || isRen
                      ? language === 'en'
                        ? '2. Weapon Rune Enchantment'
                        : '2. Rune Enchantment Senjata'
                      : language === 'en'
                        ? '3. Weapon Rune Enchantment'
                        : '3. Rune Enchantment Senjata'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(Object.keys(WEAPON_ENCHANTS) as WeaponEnchantId[]).map((id) => {
                      const enc = getLocalizedWeaponEnchant(id, language);
                      const selected = save.weapon.enchant === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => onChangeWeaponEnchant(id)}
                          className={`p-2.5 sm:p-3 rounded border text-left cursor-pointer ${
                            selected
                              ? 'bg-[#221536] border-[#C084FC]'
                              : 'bg-[#131520] border-[#26293A] hover:border-[#8A7656]'
                          }`}
                        >
                          <div className="text-xs font-bold text-[#F8FAFC]">{enc.name}</div>
                          <div className="text-[11px] text-[#C084FC] mt-0.5">{enc.effectText}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CHARACTER SELECTION, UPGRADE + SKILL & MASTERY TREE */}
          {tab === 'skills' && (
            <div className="space-y-4 sm:space-y-6 [@media(max-height:520px)]:space-y-3">
              {/* Compact Fighting-Game Roster Grid Character Select (Only Velvera starts unlocked; others unlock via Gacha) */}
              <div className="space-y-1.5 [@media(max-height:520px)]:space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#B09567]">
                    {language === 'en' ? 'Choose Your Fighter' : 'Pilih Karakter'}
                  </h3>
                  <span className="font-mono-num text-[10px] text-[#94A3B8]">
                    {(['velvera', 'luna', 'lyra', 'witch', 'lyria', 'ren'] as CharacterId[]).filter(
                      (id) => isCharacterUnlocked(save, id)
                    ).length}
                    /6 {language === 'en' ? 'Unlocked' : 'Terbuka'}
                  </span>
                </div>

                <div
                  data-testid="character-roster-grid"
                  className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 max-w-[660px]"
                >
                  {(['velvera', 'luna', 'lyra', 'witch', 'lyria', 'ren'] as CharacterId[]).map((cId) => {
                    const charInfo = getLocalizedCharacterMeta(cId, language);
                    const unlocked = isCharacterUnlocked(save, cId);
                    const active = unlocked && save.selectedCharacter === cId;
                    const inspected = inspectedHero === cId;
                    const heroLv = getCharacterLevel(save, cId);
                    const awk =
                      cId === 'luna'
                        ? save.lunaAwakening ?? 0
                        : cId === 'witch'
                          ? save.witchAwakening ?? 0
                          : cId === 'lyria'
                            ? save.lyriaAwakening ?? 0
                            : cId === 'ren'
                              ? save.renAwakening ?? 0
                              : cId === 'lyra'
                                ? save.lyraAwakening
                                : save.velveraAwakening;

                    return (
                      <div
                        key={cId}
                        data-testid={`hero-card-${cId}`}
                        className={`relative rounded border-2 overflow-hidden transition-transform ${
                          active
                            ? 'bg-[#1D1731] shadow-[0_0_12px_rgba(192,132,252,0.28)]'
                            : inspected
                              ? 'bg-[#18192A]'
                              : unlocked
                                ? 'bg-[#12131D] border-[#2B2F44] hover:border-[#8A7656]'
                                : 'bg-[#0C0D14] border-[#222536] opacity-90 hover:border-[#6B5A3E]'
                        }`}
                        style={
                          active
                            ? { borderColor: charInfo.accentHex }
                            : inspected
                              ? { borderColor: '#FACC15' }
                              : undefined
                        }
                      >
                        <button
                          type="button"
                          data-testid={unlocked ? `hero-select-${cId}` : `hero-preview-${cId}`}
                          onClick={() => {
                            setInspectedHero(cId);
                            if (unlocked && !active) {
                              onSelectCharacter(cId);
                            }
                          }}
                          className="w-full flex flex-col text-left cursor-pointer focus:outline-none"
                        >
                          <div
                            className="relative w-full h-[50px] sm:h-[56px] [@media(max-height:520px)]:h-[42px] overflow-hidden flex items-center justify-center"
                            style={{
                              background: `radial-gradient(circle at 50% 35%, ${charInfo.accentHex}38 0%, #090A10 78%)`,
                            }}
                          >
                            <CleanPortrait
                              src={charInfo.portraitPath}
                              alt={charInfo.name}
                              className={`w-full h-full object-contain pixelated ${
                                !unlocked ? 'grayscale brightness-75' : ''
                              }`}
                            />

                            {/* Top-left Level badge */}
                            <span
                              data-testid={`hero-level-badge-${cId}`}
                              className="absolute top-0.5 left-0.5 px-1 py-px rounded bg-[#09090E]/85 border border-[#33384D] font-mono-num text-[8.5px] font-bold text-[#E9D5FF] leading-none"
                            >
                              Lv.{heroLv}
                            </span>

                            {/* Top-right Active / Awakening or Lock */}
                            {unlocked ? (
                              <span
                                className="absolute top-0.5 right-0.5 px-1 py-px rounded bg-[#09090E]/85 border font-mono-num text-[8.5px] font-bold leading-none"
                                style={{
                                  color: active ? '#09090E' : charInfo.accentHex,
                                  backgroundColor: active ? charInfo.accentHex : 'rgba(9,9,14,0.85)',
                                  borderColor: active ? charInfo.accentHex : '#33384D',
                                }}
                              >
                                {active ? (language === 'en' ? 'ON' : 'AKTIF') : `A${awk}`}
                              </span>
                            ) : (
                              <span
                                data-testid={`hero-locked-${cId}`}
                                className="absolute top-0.5 right-0.5 p-0.5 rounded bg-[#09090E]/90 border border-[#8A7656]/70 text-[#FACC15]"
                              >
                                <Lock className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>

                          {/* Classic Fighting-Game Bottom Nameplate */}
                          <div
                            className="px-1 py-0.5 text-center border-t"
                            style={{
                              backgroundColor: active ? `${charInfo.accentHex}24` : '#090A10',
                              borderColor: active ? `${charInfo.accentHex}88` : '#232638',
                            }}
                          >
                            <div className="font-display text-[10px] font-extrabold uppercase tracking-wide text-[#F8FAFC] truncate leading-tight">
                              {charInfo.name}
                            </div>
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Compact Selected / Inspected Fighter Strip */}
                {(() => {
                  const focusId = inspectedHero;
                  const focusMeta = getLocalizedCharacterMeta(focusId, language);
                  const focusUnlocked = isCharacterUnlocked(save, focusId);
                  const focusActive = focusUnlocked && save.selectedCharacter === focusId;
                  const focusLv = getCharacterLevel(save, focusId);
                  const focusAwk =
                    focusId === 'luna'
                      ? save.lunaAwakening ?? 0
                      : focusId === 'witch'
                        ? save.witchAwakening ?? 0
                        : focusId === 'lyria'
                          ? save.lyriaAwakening ?? 0
                          : focusId === 'ren'
                            ? save.renAwakening ?? 0
                            : focusId === 'lyra'
                              ? save.lyraAwakening
                              : save.velveraAwakening;

                  return (
                    <div
                      data-testid="roster-detail-strip"
                      className="px-2.5 py-1.5 rounded border bg-[#10111A] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      style={{ borderColor: `${focusMeta.accentHex}66` }}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className="w-8 h-8 rounded border overflow-hidden shrink-0 bg-[#09090E]"
                          style={{ borderColor: focusMeta.accentHex }}
                        >
                          <CleanPortrait
                            src={focusMeta.portraitPath}
                            alt={focusMeta.name}
                            className={`w-full h-full object-contain pixelated ${
                              !focusUnlocked ? 'grayscale brightness-75' : ''
                            }`}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-display text-xs sm:text-sm font-bold text-[#F8FAFC]">
                              {focusMeta.name}
                            </span>
                            <span className="text-[10px] font-semibold text-[#B09567]">
                              {focusMeta.weaponStyle}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-[#181A28] border border-[#33384D] font-mono-num text-[9.5px] font-bold text-[#C084FC]">
                              Lv.{focusLv} · A{focusAwk}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#94A3B8] line-clamp-1">
                            {focusMeta.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 flex-wrap">
                        {focusUnlocked ? (
                          focusActive ? (
                            <span
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold border"
                              style={{
                                color: focusMeta.accentHex,
                                borderColor: `${focusMeta.accentHex}88`,
                                backgroundColor: `${focusMeta.accentHex}1A`,
                              }}
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>{language === 'en' ? 'Active Fighter' : 'Karakter Dipakai'}</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onSelectCharacter(focusId)}
                              className="px-3 py-1.5 rounded text-xs font-bold text-[#09090E] cursor-pointer"
                              style={{ backgroundColor: focusMeta.accentHex }}
                            >
                              {language === 'en' ? 'Use Fighter' : 'Gunakan Karakter'}
                            </button>
                          )
                        ) : (
                          <>
                            <span
                              data-testid="roster-locked-status"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold bg-[#241A11] border border-[#FACC15]/70 text-[#FACC15]"
                            >
                              <Lock className="w-3 h-3" />
                              <span>
                                {language === 'en'
                                  ? 'Locked · Not Unlocked'
                                  : 'Terkunci / Belum Terbuka'}
                              </span>
                            </span>
                            {onOpenGachaForHero && (
                              <button
                                type="button"
                                data-testid={`hero-unlock-gacha-${focusId}`}
                                onClick={() => onOpenGachaForHero()}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold bg-[#7E22CE] hover:bg-[#9333EA] text-white cursor-pointer"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>{t.heroUnlockGachaBtn}</span>
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Per-Character Level Upgrade (Only upgrades currently selected hero) */}
              <div className="p-3.5 sm:p-4 [@media(max-height:520px)]:p-3 rounded border border-[#8A7656]/60 bg-[#12131D] flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#B09567]">
                    {language === 'en'
                      ? 'Hero Level Upgrade (Selected Character Only)'
                      : 'Peningkatan Level Karakter (Khusus Karakter Ini)'}
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#F8FAFC] mt-0.5">
                    {CHARACTER_ROSTER[save.selectedCharacter].name} · Level {activeCharLevel}/50
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs font-mono-num text-[#CBD5E1] mt-1">
                    {isRen ? (
                      <span>
                        Max HP: <strong className="text-[#EF4444]">1/1</strong>{' '}
                        <span className="text-[#94A3B8]">
                          ({language === 'en' ? 'Fixed Trait' : 'Batas Mutlak'})
                        </span>
                      </span>
                    ) : (
                      <span>
                        Max HP: <strong className="text-[#4ADE80]">{stats.maxHp}</strong> (+18/Lv)
                      </span>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>
                      Attack: <strong className="text-[#C084FC]">{stats.attack}</strong> (+
                      {ATK_PER_CHAR_LEVEL * COMBAT_DAMAGE_SCALE}/Lv)
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Speed:{' '}
                      <strong className="text-[#FACC15]">
                        {stats.attackSpeedMult.toFixed(2)}x
                      </strong>
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="sanctum-upgrade-hero-btn"
                  disabled={
                    activeCharLevel >= 50 ||
                    save.gold < charCost.gold ||
                    save.skillEssence < charCost.essence
                  }
                  onClick={onUpgradeCharacter}
                  className="px-4 py-2 sm:py-2.5 text-xs font-bold rounded bg-[#C084FC] hover:bg-[#D8B4FE] disabled:opacity-45 text-[#09090E] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                >
                  {activeCharLevel >= 50
                    ? language === 'en'
                      ? 'Max Character Level'
                      : 'Level Karakter Maksimal'
                    : `Upgrade Lv.${activeCharLevel + 1} (${charCost.gold}G · ${charCost.essence} Essence)`}
                </button>
              </div>

              {/* Compact Symmetrical Box-Grid for Active Skills & Innate Passives (strictly isolated to inspectedHero) */}
              {(() => {
                const viewedHero = inspectedHero;
                const viewedMeta = CHARACTER_ROSTER[viewedHero];
                const viewedIsRen = viewedHero === 'ren';
                const viewedUnlocked = isCharacterUnlocked(save, viewedHero);
                const viewedActive = viewedUnlocked && save.selectedCharacter === viewedHero;
                const viewedActiveSkills = getCharacterActiveSkills(viewedHero);
                const viewedInnatePassives = getLocalizedHeroInnatePassives(viewedHero, language);
                const activeBar =
                  viewedHero === 'luna'
                    ? save.lunaEquippedSkills
                    : viewedHero === 'witch'
                      ? save.witchEquippedSkills
                      : viewedHero === 'lyria'
                        ? save.lyriaEquippedSkills
                        : viewedHero === 'ren'
                          ? save.renEquippedSkills
                          : viewedHero === 'lyra'
                            ? save.lyraEquippedSkills
                            : save.equippedSkills;

                return (
                  <div data-testid="skills-grid-section" data-hero={viewedHero}>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-sm sm:text-base font-bold text-[#F8FAFC] truncate">
                            {viewedIsRen
                              ? language === 'en'
                                ? `Skills & Abilities · ${viewedMeta.name} (2×2 Grid)`
                                : `Skill & Abilitas ${viewedMeta.name} (Grid 2×2)`
                              : language === 'en'
                                ? `Skills & Passives · ${viewedMeta.name} (${viewedActiveSkills.length} Active · ${viewedInnatePassives.length} Passive)`
                                : `Skill & Pasif ${viewedMeta.name} (${viewedActiveSkills.length} Aktif · ${viewedInnatePassives.length} Pasif)`}
                          </h3>
                          {!viewedUnlocked && (
                            <span
                              data-testid="skills-preview-locked-badge"
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#241A11] border border-[#FACC15]/70 font-mono-num text-[10px] font-bold text-[#FACC15] shrink-0"
                            >
                              <Lock className="w-3 h-3" />
                              <span>
                                {language === 'en'
                                  ? 'Locked · Not Unlocked'
                                  : 'Terkunci / Belum Terbuka'}
                              </span>
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#94A3B8] truncate">
                          {viewedIsRen
                            ? language === 'en'
                              ? '1 Active Blink (1.5s CD), Weakness Sight, Endless MP & 1/1 HP trait.'
                              : '1 Skill Aktif Blink (CD 1.5s), Weakness Sight, Endless MP & Batas 1/1 HP.'
                            : viewedActive
                              ? language === 'en'
                                ? 'Equip 3 active skills into Slots 1–3, upgrade up to Lv.10, backed by 2 permanent passives.'
                                : 'Pasang 3 skill aktif ke Slot 1–3, upgrade hingga Lv.10, plus 2 skill pasif permanen.'
                              : viewedUnlocked
                                ? language === 'en'
                                  ? `Previewing ${viewedMeta.name}. Select fighter above to upgrade or equip skills.`
                                  : `Pratinjau ${viewedMeta.name}. Gunakan karakter ini di atas untuk upgrade atau pasang skill.`
                                : language === 'en'
                                  ? `Skill preview for ${viewedMeta.name} (not yet unlocked). Summon via Gacha to unlock.`
                                  : `Pratinjau skill ${viewedMeta.name} (belum terbuka). Dapatkan lewat Summon Gacha untuk memakai.`}
                        </p>
                      </div>

                      {!viewedIsRen && (
                        <div className="flex items-center gap-1 p-1 bg-[#111422] border border-[#2A2F45] rounded shrink-0">
                          {([0, 1, 2] as const).map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setSelectedSkillSlot(slot)}
                              className={`px-2 py-1 text-[11px] font-semibold rounded cursor-pointer ${
                                selectedSkillSlot === slot
                                  ? 'bg-[#7E22CE] text-white'
                                  : 'text-[#94A3B8] hover:text-white'
                              }`}
                            >
                              {`Slot [${slot + 1}]`}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {viewedIsRen && (
                      <div
                        data-testid="ren-skin-selector-skills"
                        className="mb-3 p-2.5 sm:p-3 rounded border border-[#8A7656]/55 bg-[#10121C]"
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#B09567]">
                            {language === 'en'
                              ? 'Skin Karakter Ren (Outfit, Blade & Blink Icon)'
                              : 'Skin Karakter Ren (Pakaian, Pedang & Ikon Blink)'}
                          </span>
                          <span
                            className="font-mono-num text-[10px] font-bold"
                            style={{ color: getRenBlinkAccentHex(save.renSkin) }}
                          >
                            {getRenSkinDef(save.renSkin).badgeText}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {REN_SKIN_ORDER.map((skinId) => {
                            const skin = REN_SKINS[skinId];
                            const active = (save.renSkin ?? 'default') === skinId;
                            return (
                              <button
                                key={skinId}
                                type="button"
                                disabled={!viewedUnlocked}
                                data-testid={`skills-ren-skin-${skinId}`}
                                onClick={() => onChangeRenSkin?.(skinId)}
                                className={`p-2 rounded border text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed flex items-center gap-2 ${
                                  active
                                    ? 'bg-[#191D2E]'
                                    : 'bg-[#141724] border-[#26293A] hover:border-[#8A7656]'
                                }`}
                                style={active ? { borderColor: skin.accentHex } : undefined}
                              >
                                <img
                                  src={REN_SKIN_BLINK_ICON_PATHS[skinId]}
                                  alt={language === 'en' ? skin.blinkNameEn : skin.blinkNameId}
                                  className="w-8 h-8 rounded-[4px] border border-[#2F354D] object-cover pixelated shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="text-[11px] font-bold text-[#F8FAFC] truncate">
                                    {language === 'en' ? skin.nameEn.replace(/^Skin \d+: /, '') : skin.nameId.replace(/^Skin \d+: /, '')}
                                  </div>
                                  <div
                                    className="text-[9.5px] font-mono-num truncate"
                                    style={{ color: skin.accentHex }}
                                  >
                                    {language === 'en' ? skin.blinkNameEn : skin.blinkNameId}
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div
                      data-testid="skills-box-grid"
                      className={
                        viewedIsRen
                          ? 'grid grid-cols-2 gap-2.5 sm:gap-3'
                          : 'grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-2.5'
                      }
                    >
                      {viewedActiveSkills.map((skillId) => {
                        const def = getLocalizedActiveSkill(skillId, language);
                        const activeRenSkin = viewedIsRen ? (save.renSkin ?? 'default') : undefined;
                        const skillDisplayName =
                          skillId === 'ren_blink'
                            ? getRenBlinkDisplayName(activeRenSkin, language)
                            : def.name;
                        const skillAccentHex =
                          viewedHero === 'velvera'
                            ? getVelveraSkillAccentHex(skillId, save.weapon.style, def.accentHex)
                            : skillId === 'ren_blink'
                              ? getRenBlinkAccentHex(activeRenSkin)
                              : def.accentHex;
                        const lv = save.skillLevels[skillId] ?? 0;
                        const equippedIdx = activeBar.indexOf(skillId);
                        const targetSlot = viewedIsRen ? 0 : selectedSkillSlot;
                        const upgCost = getActiveSkillUpgradeCost(lv);
                        const isMax = lv >= MAX_ACTIVE_SKILL_LEVEL;
                        const canUpgrade =
                          viewedActive &&
                          !isMax &&
                          save.gold >= upgCost.gold &&
                          save.skillEssence >= upgCost.essence;
                        const canEquip = viewedActive && lv > 0 && equippedIdx !== targetSlot;

                        return (
                          <div
                            key={skillId}
                            data-testid={`skill-card-${skillId}`}
                            className="h-full p-2.5 sm:p-3 [@media(max-height:520px)]:p-2 rounded-md border border-[#5B4188]/75 bg-gradient-to-b from-[#131726] to-[#0B0D16] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] flex flex-col justify-between gap-2"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <div
                                    className="w-9 h-9 [@media(max-height:520px)]:w-8 [@media(max-height:520px)]:h-8 rounded-[4px] border border-[#8A7656]/60 bg-[#080A12] flex items-center justify-center shrink-0 overflow-hidden"
                                    style={{ color: skillAccentHex }}
                                  >
                                    <SkillFantasyIcon
                                      skillId={skillId}
                                      bladeStyle={viewedHero === 'velvera' ? save.weapon.style : undefined}
                                      renSkin={activeRenSkin}
                                      className="w-full h-full"
                                    />
                                  </div>
                                  <span className="text-xs font-bold text-[#F8FAFC] leading-tight line-clamp-1">
                                    {skillDisplayName}
                                  </span>
                                </div>
                                <span
                                  className="font-mono-num text-[11px] font-bold shrink-0"
                                  style={{ color: skillAccentHex }}
                                >
                                  {lv > 0
                                    ? `Lv.${lv}/${MAX_ACTIVE_SKILL_LEVEL}`
                                    : language === 'en'
                                      ? 'Locked'
                                      : 'Terkunci'}
                                </span>
                              </div>

                              <div className="text-[10px] font-mono-num text-[#CBD5E1] mt-1.5 truncate">
                                {language === 'en' ? 'Type' : 'Tipe'}: {def.roleLabel} · CD {def.cooldown}s ·{' '}
                                {viewedIsRen ? '∞ MP' : `${def.mpCost} MP`}
                              </div>
                              <p className="text-[10.5px] sm:text-[11px] text-[#94A3B8] mt-1 leading-snug line-clamp-3">
                                {def.description}
                              </p>
                            </div>

                            <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-[#1E2235]">
                              <button
                                type="button"
                                disabled={!canUpgrade}
                                onClick={() => onUpgradeActiveSkill(skillId)}
                                className="px-2 py-1 text-[10px] font-bold rounded bg-[#7E57C2] hover:bg-[#9575CD] disabled:opacity-40 text-[#FFFFFF] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                              >
                                {isMax
                                  ? language === 'en'
                                    ? 'Max Lv.10'
                                    : 'Maks Lv.10'
                                  : `${
                                      lv === 0
                                        ? language === 'en'
                                          ? 'Unlock'
                                          : 'Buka'
                                        : 'Upg'
                                    } ${upgCost.gold}G·${upgCost.essence}E`}
                              </button>

                              <button
                                type="button"
                                disabled={!canEquip}
                                onClick={() => onEquipSkill(targetSlot, skillId)}
                                className="px-2 py-1 text-[10px] font-bold rounded bg-[#181C2B] hover:bg-[#7E22CE] border border-[#2F354D] disabled:opacity-45 text-[#E2E8F0] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                              >
                                {equippedIdx >= 0
                                  ? language === 'en'
                                    ? `Slot [${equippedIdx + 1}]`
                                    : `Terpasang [${equippedIdx + 1}]`
                                  : language === 'en'
                                    ? `Equip [${targetSlot + 1}]`
                                    : `Pasang [${targetSlot + 1}]`}
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      {viewedIsRen
                        ? REN_PASSIVE_SKILLS.map((p) => {
                            const iconSrc =
                              p.id === 'weakness_sight'
                                ? REN_PASSIVE_ICON_PATHS.weakness_sight
                                : p.id === 'endless_mp'
                                  ? REN_PASSIVE_ICON_PATHS.endless_mp
                                  : null;
                            return (
                              <div
                                key={p.id}
                                data-testid={`ren-passive-card-${p.id}`}
                                className="h-full p-2.5 sm:p-3 [@media(max-height:520px)]:p-2 rounded-md border border-[#8A7656]/80 bg-gradient-to-b from-[#16151C] to-[#0D0C12] shadow-[inset_0_1px_0_rgba(250,204,21,0.06)] flex flex-col justify-between gap-2"
                              >
                                <div>
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2 min-w-0">
                                      <div className="w-9 h-9 [@media(max-height:520px)]:w-8 [@media(max-height:520px)]:h-8 rounded-[4px] border border-[#8A7656]/70 bg-[#080A12] flex items-center justify-center shrink-0 overflow-hidden">
                                        {iconSrc ? (
                                          <img
                                            src={iconSrc}
                                            alt={language === 'en' ? p.nameEn : p.nameId}
                                            className="w-full h-full object-cover pixelated"
                                          />
                                        ) : (
                                          <span className="font-mono-num text-[11px] font-extrabold text-[#EF4444]">
                                            1/1
                                          </span>
                                        )}
                                      </div>
                                      <span className="text-xs font-bold text-[#F8FAFC] leading-tight">
                                        {language === 'en' ? p.nameEn : p.nameId}
                                      </span>
                                    </div>
                                    <span className="px-1.5 py-0.5 rounded bg-[#231B0E] border border-[#8A7656]/75 font-mono-num text-[8.5px] sm:text-[9px] font-bold text-[#FACC15] shrink-0 whitespace-nowrap">
                                      {p.badgeText}
                                    </span>
                                  </div>
                                  <p className="text-[10.5px] sm:text-[11px] text-[#CBD5E1] mt-2 leading-snug line-clamp-3">
                                    {language === 'en' ? p.descEn : p.descId}
                                  </p>
                                </div>
                              </div>
                            );
                          })
                        : viewedInnatePassives.map((p) => (
                            <div
                              key={p.id}
                              data-testid={`hero-passive-card-${p.id}`}
                              className="h-full p-2.5 sm:p-3 [@media(max-height:520px)]:p-2 rounded-md border border-[#8A7656]/75 bg-gradient-to-b from-[#131726] to-[#0C0E18] shadow-[inset_0_1px_0_rgba(250,204,21,0.06)] flex flex-col justify-between gap-2"
                            >
                              <div>
                                <div className="flex items-start gap-2">
                                  <div
                                    className="w-9 h-9 [@media(max-height:520px)]:w-8 [@media(max-height:520px)]:h-8 rounded-[4px] border bg-[#080A12] p-0.5 flex items-center justify-center shrink-0 overflow-hidden"
                                    style={{ borderColor: `${p.accentHex}88` }}
                                  >
                                    <PassivePixelIcon passiveId={p.id} className="w-full h-full" />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="text-xs font-bold text-[#F8FAFC] leading-snug">
                                      {p.name}
                                    </div>
                                    <span className="inline-block mt-1 px-1.5 py-0.5 rounded-[3px] bg-[#1B1710] border border-[#8A7656]/75 font-mono-num text-[8.5px] font-bold text-[#E6C98F] whitespace-nowrap">
                                      {p.badgeText}
                                    </span>
                                  </div>
                                </div>

                                <p className="text-[10.5px] sm:text-[11px] text-[#CBD5E1] mt-2 leading-snug">
                                  {p.description}
                                </p>
                              </div>

                              <div className="pt-2 border-t border-[#1E2235] flex items-center justify-between text-[10px] font-mono-num text-[#B09567]">
                                <span>
                                  {language === 'en' ? 'Permanent Passive' : 'Pasif Permanen'}
                                </span>
                                <span
                                  className="font-bold"
                                  style={{ color: viewedUnlocked ? '#4ADE80' : '#94A3B8' }}
                                >
                                  {viewedUnlocked
                                    ? language === 'en'
                                      ? 'Active'
                                      : 'Aktif'
                                    : language === 'en'
                                      ? 'Hero Locked'
                                      : 'Terkunci'}
                                </span>
                              </div>
                            </div>
                          ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB 4: BESTIARY MONSTER ENCYCLOPEDIA */}
          {tab === 'bestiary' && (
            <div className="space-y-4 sm:space-y-5">
              <div>
                <h3 className="font-display text-base sm:text-lg font-bold text-[#F8FAFC]">
                  {t.bestiaryLogTitle}
                </h3>
                <p className="text-xs text-[#94A3B8] mt-0.5">
                  {t.bestiaryLogSubtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                {BESTIARY_ENTRIES.map((rawEntry) => {
                  const entry = getLocalizedBestiaryEntry(rawEntry, language);
                  const dropStats = getBestiaryDropStats(entry.id, language);
                  const kills = save.bestiaryKills[entry.id] ?? 0;
                  const claimed = save.claimedBestiaryIds.includes(entry.id);
                  const canClaim = kills >= entry.targetKills && !claimed;
                  const pct = Math.min(100, (kills / entry.targetKills) * 100);

                  return (
                    <div
                      key={entry.id}
                      data-testid={`sanctum-bestiary-card-${entry.id}`}
                      className="p-3.5 sm:p-4 rounded border border-[#26293A] bg-[#12131D] flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <MonsterPreviewCanvas monsterType={entry.id} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="font-display text-sm sm:text-base font-bold text-[#F8FAFC] truncate">
                              {entry.name}
                            </h4>
                            <span className="font-mono-num text-[11px] font-semibold text-[#C084FC] whitespace-nowrap">
                              {entry.spawnRateLabel}
                            </span>
                          </div>
                          <p className="text-xs text-[#B8C0D2] leading-relaxed mt-1.5">
                            {kills > 0
                              ? entry.lore
                              : language === 'en'
                                ? 'Not defeated yet. Defeat this monster in the dungeon to unlock full lore & drop statistics.'
                                : 'Belum pernah dikalahkan. Kalahkan monster ini di dungeon untuk membuka lore & statistik drop lengkap.'}
                          </p>
                        </div>
                      </div>

                      {kills > 0 && (
                        <div className="p-2.5 rounded border border-[#24283A] bg-[#0B0C14] space-y-1 text-[11px] font-mono-num">
                          <div className="flex items-center justify-between text-[#CBD5E1]">
                            <span className="text-[#94A3B8]">{t.bestiarySilverDropLabel}</span>
                            <span className="font-bold text-[#E2E8F0]">
                              {dropStats.silverStage1}–{dropStats.silverStage10} Silver (S1–S10)
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[#CBD5E1]">
                            <span className="text-[#94A3B8]">Gold & HP</span>
                            <span className="text-[#FACC15]">
                              {dropStats.goldNote} · {dropStats.baseHp.toLocaleString('id-ID')} HP
                            </span>
                          </div>
                          <div className="flex items-start justify-between gap-2 text-[#CBD5E1]">
                            <span className="text-[#94A3B8] shrink-0">{t.bestiaryStageLootLabel}</span>
                            <span className="text-right text-[#C084FC]">{dropStats.materialNote}</span>
                          </div>
                        </div>
                      )}

                      <div className="space-y-2 pt-2 border-t border-[#1E2130]">
                        <div className="flex items-center justify-between text-xs font-mono-num">
                          <span className="text-[#94A3B8]">
                            {t.bestiaryDefeatedLabel}:{' '}
                            <strong className="text-[#F8FAFC]">{kills}</strong> / {entry.targetKills}
                          </span>
                          <span className="text-[#FACC15]">
                            +{entry.rewardGems} Gems · +{entry.rewardGold}G
                          </span>
                        </div>
                        <div className="h-2 w-full bg-[#191B28] rounded-sm overflow-hidden">
                          <div
                            className="h-full bg-[#A855F7]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <button
                          type="button"
                          disabled={!canClaim}
                          onClick={() => onClaimBestiary(entry.id)}
                          className="w-full py-2 text-xs font-bold rounded bg-[#C084FC] hover:bg-[#D8B4FE] disabled:bg-[#1E2030] disabled:text-[#64748B] text-[#09090E] cursor-pointer disabled:cursor-not-allowed"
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
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 5: DAILY LOGIN REWARDS, DAILY QUESTS, GEMS ADS & PERMANENT ACHIEVEMENTS */}
          {tab === 'daily' && (() => {
            const syncedDailySave = syncDailyQuestDate(save, todayKey);
            const syncedAdsSave = syncGemsAdsDate(save, todayKey);
            const adsWatchedToday = syncedAdsSave.gemsAds?.watchedToday ?? 0;
            const adsRemaining = getRemainingGemsAdsCount(syncedAdsSave, todayKey);
            const dailyReadyCount =
              (nextDailyDay !== null ? 1 : 0) + getClaimableDailyQuestCount(save, todayKey);
            const achReadyCount = getClaimableAchievementCount(save);
            return (
              <div className="space-y-3 sm:space-y-4 [@media(max-height:520px)]:space-y-2">
                {/* Compact Sub-Tab Segmented Switcher: Daily | Gems Ads | Achievements */}
                <div
                  data-testid="daily-subtab-bar"
                  className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#252838]"
                >
                  <div className="inline-flex items-center gap-1.5 p-1 rounded-md bg-[#0B0C14] border border-[#282C3F]">
                    <button
                      type="button"
                      data-testid="daily-subtab-daily"
                      onClick={() => setDailySubTab('daily')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 [@media(max-height:520px)]:px-2.5 [@media(max-height:520px)]:py-1 text-xs [@media(max-height:520px)]:text-[11px] font-bold rounded cursor-pointer transition-colors ${
                        dailySubTab === 'daily'
                          ? 'bg-[#7E22CE] text-[#FFFFFF]'
                          : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{t.dailySubTabDaily}</span>
                      {dailyReadyCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-[#FACC15] text-[#09090E] font-mono-num text-[10px] font-extrabold leading-none">
                          {dailyReadyCount}
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      data-testid="daily-subtab-gems-ads"
                      onClick={() => setDailySubTab('gems_ads')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 [@media(max-height:520px)]:px-2.5 [@media(max-height:520px)]:py-1 text-xs [@media(max-height:520px)]:text-[11px] font-bold rounded cursor-pointer transition-colors ${
                        dailySubTab === 'gems_ads'
                          ? 'bg-[#D97706] text-[#09090E]'
                          : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                      }`}
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>{t.dailySubTabGemsAds}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded font-mono-num text-[10px] font-extrabold leading-none ${
                          adsRemaining > 0
                            ? 'bg-[#FACC15] text-[#09090E]'
                            : 'bg-[#1E2030] text-[#64748B]'
                        }`}
                      >
                        {adsRemaining}/{GEMS_ADS_DAILY_LIMIT}
                      </span>
                    </button>
                    <button
                      type="button"
                      data-testid="daily-subtab-achievements"
                      onClick={() => setDailySubTab('achievements')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 [@media(max-height:520px)]:px-2.5 [@media(max-height:520px)]:py-1 text-xs [@media(max-height:520px)]:text-[11px] font-bold rounded cursor-pointer transition-colors ${
                        dailySubTab === 'achievements'
                          ? 'bg-[#8A7656] text-[#09090E]'
                          : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                      }`}
                    >
                      <Trophy className="w-3.5 h-3.5" />
                      <span>{t.dailySubTabAchievements}</span>
                      {achReadyCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-[#FACC15] text-[#09090E] font-mono-num text-[10px] font-extrabold leading-none">
                          {achReadyCount}
                        </span>
                      )}
                    </button>
                  </div>

                  <span className="text-[11px] [@media(max-height:520px)]:text-[10px] font-mono-num text-[#94A3B8]">
                    {dailySubTab === 'achievements'
                      ? `${(save.claimedAchievementIds ?? []).length}/${ACHIEVEMENTS.length} ${t.dailyQuestClaimedBadge}`
                      : dailySubTab === 'gems_ads'
                        ? `${adsRemaining}/${GEMS_ADS_DAILY_LIMIT} ${t.gemsAdsRemainingLabel}`
                        : `${syncedDailySave.dailyQuests.claimedIds.length}/${DAILY_QUESTS.length} ${t.dailyQuestClaimedBadge}`}
                  </span>
                </div>

                {dailySubTab === 'daily' ? (
                  <div className="space-y-3 sm:space-y-4 [@media(max-height:520px)]:space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-display text-sm sm:text-base [@media(max-height:520px)]:text-sm font-bold text-[#F8FAFC]">
                          {language === 'en'
                            ? 'Daily Login Rewards (Premium Currency)'
                            : 'Hadiah Login Harian (Mata Uang Premium)'}
                        </h3>
                        <p className="text-[11px] [@media(max-height:520px)]:hidden text-[#94A3B8] mt-0.5">
                          {language === 'en'
                            ? 'Log in every day to claim Abyssal Gems, Gold, and Forge Shards.'
                            : 'Login setiap hari untuk mengklaim Abyssal Gems, Gold, dan Forge Shards.'}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={nextDailyDay === null}
                        onClick={onClaimDaily}
                        className="px-3.5 sm:px-4 py-1.5 sm:py-2 [@media(max-height:520px)]:py-1 text-xs font-bold rounded bg-[#FACC15] hover:bg-[#FDE047] disabled:opacity-45 text-[#09090E] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                      >
                        {nextDailyDay === null
                          ? language === 'en'
                            ? 'Claimed Today'
                            : 'Sudah Diklaim Hari Ini'
                          : language === 'en'
                            ? `Claim Day ${nextDailyDay} Reward`
                            : `Klaim Hadiah Hari ${nextDailyDay}`}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 [@media(max-height:520px)]:gap-1.5">
                      {DAILY_LOGIN_REWARDS.map((reward) => {
                        const isClaimed = save.dailyLogin.claimedDays.includes(reward.day);
                        const isNext = nextDailyDay === reward.day;
                        return (
                          <div
                            key={reward.day}
                            className={`p-2.5 [@media(max-height:520px)]:p-1.5 rounded border flex flex-col justify-between ${
                              isNext
                                ? 'bg-[#251839] border-[#FACC15]'
                                : isClaimed
                                  ? 'bg-[#12141E] border-[#334155] opacity-75'
                                  : 'bg-[#12131D] border-[#26293A]'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[11px] font-bold">
                              <span className="text-[#E2E8F0]">
                                {getLocalizedDailyRewardLabel(reward.day, language)}
                              </span>
                              {isClaimed && <Check className="w-3.5 h-3.5 text-[#4ADE80]" />}
                            </div>
                            <div className="my-1.5 [@media(max-height:520px)]:my-0.5">
                              <div className="font-mono-num text-sm sm:text-base [@media(max-height:520px)]:text-xs font-bold text-[#C084FC]">
                                +{reward.gems}
                              </div>
                              <div className="text-[10px] text-[#CBD5E1]">Gems</div>
                            </div>
                            <div className="font-mono-num text-[10px] [@media(max-height:520px)]:text-[9px] text-[#94A3B8] truncate">
                              +{reward.gold}G · +{reward.shards}S
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Compact Daily Quests Panel */}
                    <div className="pt-3 [@media(max-height:520px)]:pt-2 border-t border-[#252838] space-y-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-display text-sm sm:text-base [@media(max-height:520px)]:text-sm font-bold text-[#F8FAFC]">
                          {t.dailyQuestsTitle}
                        </h3>
                        <p className="text-[11px] [@media(max-height:520px)]:text-[10px] text-[#94A3B8]">
                          {t.dailyQuestsSubtitle}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 [@media(max-height:520px)]:gap-1.5">
                        {DAILY_QUESTS.map((quest) => {
                          const prog = syncedDailySave.dailyQuests.progress[quest.metric] ?? 0;
                          const claimed = syncedDailySave.dailyQuests.claimedIds.includes(quest.id);
                          const canClaim = !claimed && prog >= quest.target;
                          const pct = Math.min(100, (prog / quest.target) * 100);
                          return (
                            <div
                              key={quest.id}
                              data-testid={`daily-quest-card-${quest.id}`}
                              className={`p-2.5 [@media(max-height:520px)]:p-2 rounded border flex flex-col justify-between gap-1.5 [@media(max-height:520px)]:gap-1 ${
                                canClaim
                                  ? 'bg-[#1D152C] border-[#FACC15]'
                                  : claimed
                                    ? 'bg-[#10121B] border-[#26293A] opacity-75'
                                    : 'bg-[#12131D] border-[#26293A]'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <h4 className="font-display text-xs sm:text-sm [@media(max-height:520px)]:text-xs font-bold text-[#F8FAFC] truncate">
                                    {language === 'en' ? quest.titleEn : quest.titleId}
                                  </h4>
                                  <p className="text-[11px] [@media(max-height:520px)]:text-[10px] text-[#94A3B8] leading-snug line-clamp-1">
                                    {language === 'en' ? quest.descEn : quest.descId}
                                  </p>
                                </div>
                                <span className="font-mono-num text-[11px] font-bold text-[#C084FC] whitespace-nowrap shrink-0">
                                  {Math.min(prog, quest.target)}/{quest.target}
                                </span>
                              </div>

                              <div className="h-1.5 w-full bg-[#191B28] rounded-sm overflow-hidden">
                                <div
                                  className="h-full bg-[#A855F7]"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>

                              <div className="flex items-center justify-between gap-2 pt-0.5">
                                <span className="font-mono-num text-[10.5px] [@media(max-height:520px)]:text-[10px] text-[#FACC15] truncate">
                                  +{quest.rewardGems} Gems · +{quest.rewardGold}G · +{quest.rewardEssence}E
                                </span>
                                <button
                                  type="button"
                                  data-testid={`daily-quest-claim-${quest.id}`}
                                  disabled={!canClaim}
                                  onClick={() => onClaimDailyQuest(quest.id)}
                                  className="px-3 py-1 text-[11px] font-bold rounded bg-[#FACC15] hover:bg-[#FDE047] disabled:bg-[#1E2030] disabled:text-[#64748B] text-[#09090E] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                                >
                                  {claimed ? t.dailyQuestClaimedBadge : t.dailyQuestClaimBtn}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : dailySubTab === 'gems_ads' ? (
                  /* Gems Ads Panel (+1,999 Gems per watch, max 3x per day) */
                  <div
                    data-testid="gems-ads-panel"
                    className="space-y-3 sm:space-y-4 [@media(max-height:520px)]:space-y-2"
                  >
                    <div className="p-3.5 sm:p-5 [@media(max-height:520px)]:p-3 rounded-lg border border-[#FACC15]/45 bg-gradient-to-br from-[#1C1429] via-[#131523] to-[#0E1019] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5">
                      <div className="flex items-start gap-3">
                        <div className="w-11 h-11 sm:w-12 sm:h-12 [@media(max-height:520px)]:w-9 [@media(max-height:520px)]:h-9 rounded-lg bg-[#27183B] border border-[#C084FC]/60 flex items-center justify-center shrink-0">
                          <Gem className="w-5 h-5 sm:w-6 sm:h-6 text-[#C084FC]" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-sm sm:text-base font-bold text-[#F8FAFC]">
                              {t.gemsAdsTitle}
                            </h3>
                            <span
                              data-testid="gems-ads-reward-badge"
                              className="px-2 py-0.5 rounded bg-[#2A1D3D] border border-[#C084FC]/60 font-mono-num text-[11px] font-bold text-[#E9D5FF]"
                            >
                              {t.gemsAdsRewardLabel}
                            </span>
                          </div>
                          <p className="text-[11px] sm:text-xs text-[#94A3B8] mt-1 leading-relaxed">
                            {t.gemsAdsSubtitle}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-mono-num">
                            <span
                              data-testid="gems-ads-remaining-badge"
                              className={`px-2 py-0.5 rounded border font-bold ${
                                adsRemaining > 0
                                  ? 'bg-[#1D2518] border-[#4ADE80]/50 text-[#4ADE80]'
                                  : 'bg-[#22161B] border-[#F43F5E]/40 text-[#FDA4AF]'
                              }`}
                            >
                              {t.gemsAdsRemainingLabel}: {adsRemaining}/{GEMS_ADS_DAILY_LIMIT}
                            </span>
                            {adJustClaimed && (
                              <span
                                data-testid="gems-ads-claimed-toast"
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#14261C] border border-[#4ADE80]/50 text-[#4ADE80] font-bold"
                              >
                                <Check className="w-3 h-3" />
                                {t.gemsAdsClaimedToast}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-stretch sm:items-end gap-2 shrink-0">
                        <button
                          type="button"
                          data-testid="gems-ads-watch-btn"
                          disabled={adWatching || adsRemaining <= 0}
                          onClick={handleStartGemsAdWatch}
                          className={`inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 [@media(max-height:520px)]:py-1.5 text-xs sm:text-sm font-bold rounded cursor-pointer disabled:cursor-not-allowed whitespace-nowrap transition-colors ${
                            adsRemaining <= 0
                              ? 'bg-[#1E2030] text-[#64748B] border border-[#2D3248]'
                              : adWatching
                                ? 'bg-[#7E22CE] text-[#F8FAFC] border border-[#C084FC]/60'
                                : 'bg-[#FACC15] hover:bg-[#FDE047] text-[#09090E]'
                          }`}
                        >
                          <PlayCircle className="w-4 h-4" />
                          <span>
                            {adWatching
                              ? t.gemsAdsWatchingBtn
                              : adsRemaining <= 0
                                ? t.gemsAdsExhaustedBtn
                                : t.gemsAdsWatchBtn}
                          </span>
                        </button>

                        {adWatching && (
                          <div className="w-full sm:w-44 h-2 rounded-sm bg-[#0B0C14] border border-[#333952] overflow-hidden">
                            <div
                              className="h-full bg-[#FACC15] transition-[width] duration-75"
                              style={{ width: `${adProgressPct}%` }}
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 3 Daily Ad Slots Tracker */}
                    <div className="grid grid-cols-3 gap-2 [@media(max-height:520px)]:gap-1.5">
                      {[1, 2, 3].map((slotNum) => {
                        const used = adsWatchedToday >= slotNum;
                        return (
                          <div
                            key={slotNum}
                            data-testid={`gems-ads-slot-${slotNum}`}
                            className={`p-2.5 sm:p-3 [@media(max-height:520px)]:p-2 rounded border flex flex-col justify-between gap-1 ${
                              used
                                ? 'bg-[#10121B] border-[#334155] opacity-75'
                                : 'bg-[#171426] border-[#FACC15]/45'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[11px] font-bold">
                              <span className="text-[#E2E8F0]">Ad #{slotNum}</span>
                              {used ? (
                                <span className="inline-flex items-center gap-1 text-[#4ADE80] text-[10px]">
                                  <Check className="w-3 h-3" />
                                  {t.gemsAdsUsedBadge}
                                </span>
                              ) : (
                                <span className="text-[#FACC15] text-[10px]">Ready</span>
                              )}
                            </div>
                            <div className="font-mono-num text-sm sm:text-base [@media(max-height:520px)]:text-xs font-bold text-[#C084FC]">
                              +{GEMS_ADS_REWARD_GEMS.toLocaleString(language === 'en' ? 'en-US' : 'id-ID')}
                            </div>
                            <div className="text-[10px] text-[#94A3B8]">Gems</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  /* Permanent Achievements Panel */
                  <div
                    data-testid="achievements-panel"
                    className="space-y-2.5 sm:space-y-3 [@media(max-height:520px)]:space-y-2"
                  >
                    <div>
                      <h3 className="font-display text-sm sm:text-base font-bold text-[#F8FAFC]">
                        {t.achievementsTitle}
                      </h3>
                      <p className="text-[11px] [@media(max-height:520px)]:text-[10px] text-[#94A3B8] mt-0.5">
                        {t.achievementsSubtitle}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 [@media(max-height:520px)]:gap-1.5">
                      {ACHIEVEMENTS.map((ach) => {
                        const prog = getAchievementProgress(save, ach);
                        const claimed = (save.claimedAchievementIds ?? []).includes(ach.id);
                        const canClaim = !claimed && prog >= ach.target;
                        const pct = Math.min(100, (prog / ach.target) * 100);
                        return (
                          <div
                            key={ach.id}
                            data-testid={`achievement-card-${ach.id}`}
                            data-claimed={claimed ? 'true' : 'false'}
                            className={`p-2.5 sm:p-3 [@media(max-height:520px)]:p-2 rounded border flex flex-col justify-between gap-1.5 [@media(max-height:520px)]:gap-1 ${
                              canClaim
                                ? 'bg-[#1D152C] border-[#FACC15]'
                                : claimed
                                  ? 'bg-[#10121B] border-[#334155] opacity-80'
                                  : 'bg-[#12131D] border-[#26293A]'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-start gap-2 min-w-0">
                                <div
                                  className="w-7 h-7 rounded bg-[#0A0B12] border flex items-center justify-center shrink-0 mt-0.5"
                                  style={{ borderColor: `${ach.accentHex}88` }}
                                >
                                  <Trophy className="w-3.5 h-3.5" style={{ color: ach.accentHex }} />
                                </div>
                                <div className="min-w-0">
                                  <h4 className="font-display text-xs sm:text-sm [@media(max-height:520px)]:text-xs font-bold text-[#F8FAFC] truncate">
                                    {language === 'en' ? ach.titleEn : ach.titleId}
                                  </h4>
                                  <p className="text-[11px] [@media(max-height:520px)]:text-[10px] text-[#94A3B8] leading-snug">
                                    {language === 'en' ? ach.descEn : ach.descId}
                                  </p>
                                </div>
                              </div>
                              <span
                                className="font-mono-num text-[11px] font-bold whitespace-nowrap shrink-0"
                                style={{ color: ach.accentHex }}
                              >
                                {Math.min(prog, ach.target).toLocaleString(language === 'en' ? 'en-US' : 'id-ID')}/
                                {ach.target.toLocaleString(language === 'en' ? 'en-US' : 'id-ID')}
                              </span>
                            </div>

                            <div className="h-1.5 w-full bg-[#191B28] rounded-sm overflow-hidden">
                              <div
                                className="h-full transition-[width] duration-200"
                                style={{ width: `${pct}%`, backgroundColor: ach.accentHex }}
                              />
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-0.5">
                              <div className="flex flex-wrap items-center gap-1.5 font-mono-num text-[10px] text-[#FACC15]">
                                <span>+{ach.rewardGems} Gems</span>
                                <span>·</span>
                                <span>+{ach.rewardGold}G</span>
                                <span>·</span>
                                <span>+{ach.rewardShards}S</span>
                                <span>·</span>
                                <span>+{ach.rewardEssence}E</span>
                              </div>
                              <button
                                type="button"
                                data-testid={`achievement-claim-${ach.id}`}
                                disabled={!canClaim}
                                onClick={() => onClaimAchievement(ach.id)}
                                className={`px-3 py-1 text-[11px] font-bold rounded whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed ${
                                  claimed
                                    ? 'bg-[#14261C] text-[#4ADE80] border border-[#4ADE80]/40'
                                    : canClaim
                                      ? 'bg-[#FACC15] hover:bg-[#FDE047] text-[#09090E]'
                                      : 'bg-[#1E2030] text-[#64748B]'
                                }`}
                              >
                                {claimed
                                  ? t.dailyQuestClaimedBadge
                                  : canClaim
                                    ? t.dailyQuestClaimBtn
                                    : t.achievementInProgressBadge}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* TAB 5: EVENT BANNER NOTIFICATIONS */}
          {tab === 'events' && (
            <div className="space-y-4">
              <div>
                <h3 className="font-display text-base sm:text-lg font-bold text-[#F8FAFC]">
                  {language === 'en'
                    ? 'Featured Event Banner Notices'
                    : 'Pemberitahuan Event Banner Baru'}
                </h3>
                <p className="text-xs text-[#94A3B8]">
                  {language === 'en'
                    ? 'Official announcements for gacha banners and milestone event gem rewards.'
                    : 'Informasi resmi perilisan banner gacha baru dan bonus hadiah event.'}
                </p>
              </div>

              <div className="space-y-3">
                {EVENT_BANNERS.map((rawEv) => {
                  const ev = getLocalizedEventBanner(rawEv, language);
                  const claimed = save.claimedEventRewardIds.includes(ev.id);
                  return (
                    <div
                      key={ev.id}
                      className="p-3.5 sm:p-4 rounded border border-[#2B2E3D] bg-[#12131D] flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
                    >
                      <div className="space-y-1">
                        <div className="text-xs font-semibold text-[#C084FC]">
                          {ev.periodLabel} · {ev.subtitle}
                        </div>
                        <h4 className="font-display text-sm sm:text-base font-bold text-[#F8FAFC]">
                          {ev.title}
                        </h4>
                        <p className="text-xs text-[#B8C0D2] leading-relaxed max-w-2xl">
                          {ev.description}
                        </p>
                      </div>

                      <div className="shrink-0">
                        <button
                          type="button"
                          disabled={claimed}
                          onClick={() => onClaimEvent(ev.id)}
                          className="px-4 py-2 sm:py-2.5 text-xs font-bold rounded bg-[#C084FC] hover:bg-[#D8B4FE] disabled:bg-[#1E2030] disabled:text-[#64748B] text-[#09090E] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                        >
                          {claimed
                            ? language === 'en'
                              ? 'Event Reward Claimed'
                              : 'Hadiah Event Diklaim'
                            : language === 'en'
                              ? `Claim +${ev.rewardGems} Gems`
                              : `Klaim +${ev.rewardGems} Gems`}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
