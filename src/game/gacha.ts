import type {
  AchievementDef,
  AchievementId,
  CharacterId,
  DailyQuestDef,
  DailyQuestId,
  DailyQuestMetric,
  DailyRewardDef,
  EventBannerNotice,
  GachaPoolItem,
  GachaRarity,
  LanguageCode,
  PullRecord,
  SaveData,
} from './types';
import {
  createInitialDailyQuestsState,
  createInitialGemsAdsState,
  isCharacterUnlocked,
} from './storage';

export const GACHA_COST_SINGLE = 160;
export const GACHA_COST_TEN = 1600;
export const HARD_PITY_LIMIT = 80;
export const SOFT_PITY_START = 65;
export const GEMS_ADS_REWARD_GEMS = 1999;
export const GEMS_ADS_DAILY_LIMIT = 3;

export const FEATURED_LUNA: GachaPoolItem = {
  id: 'char_luna_ssr',
  name: 'Luna · Umbral Scythe',
  rarity: 'SSR',
  category: 'Character',
  description:
    'Pembunuh berkerudung gelap bersenjata sabit kosmik ungu-kebiruan. Meningkatkan Umbral Awakening (+4.8% ATK & Crit DMG per tingkat).',
  atkBonus: 26,
  hpBonus: 120,
};

export const FEATURED_CHARACTER: GachaPoolItem = {
  id: 'char_velvera_ssr',
  name: 'Velvera · Abyssal Demon',
  rarity: 'SSR',
  category: 'Character',
  description:
    'Ras Demon pengguna Dual Blade berenergi ungu. Membuka atau meningkatkan Demon Awakening (+4.8% ATK & Crit DMG per tingkat).',
  atkBonus: 25,
  hpBonus: 120,
};

export const FEATURED_LYRA: GachaPoolItem = {
  id: 'char_lyra_ssr',
  name: 'Lyra · Crimson Striker',
  rarity: 'SSR',
  category: 'Character',
  description:
    'Petarung martial tangan & kaki dengan aura menyala emas-merah. Meningkatkan Martial Awakening (+4.8% ATK & Crit DMG per tingkat).',
  atkBonus: 25,
  hpBonus: 120,
};

export const FEATURED_WITCH: GachaPoolItem = {
  id: 'char_witch_ssr',
  name: 'Seraphina · Celestial Witch',
  rarity: 'SSR',
  category: 'Character',
  description:
    'Penyihir bintang bertongkat Celestial Staff permata ungu. Meningkatkan Astral Awakening (+4.8% ATK & Crit DMG per tingkat).',
  atkBonus: 24,
  hpBonus: 115,
};

export const FEATURED_LYRIA: GachaPoolItem = {
  id: 'char_lyria_ssr',
  name: 'Lyria · Astral Tome',
  rarity: 'SSR',
  category: 'Character',
  description:
    'Penyihir kitab sihir biru-keemasan dengan badai galaksi dan pelindung suci. Meningkatkan Astral Awakening (+4.8% ATK & Crit DMG per tingkat).',
  atkBonus: 25,
  hpBonus: 115,
};

export const FEATURED_REN: GachaPoolItem = {
  id: 'char_ren_ssr',
  name: 'Ren · Ember Katana',
  rarity: 'SSR',
  category: 'Character',
  description:
    'Pendekar katana bertebasan hitam-emas-merah dengan 1/1 HP, MP Tak Terbatas, Melihat Kelemahan & Blink.',
  atkBonus: 28,
  hpBonus: 0,
};

export const ALL_SSR_HERO_POOL: readonly GachaPoolItem[] = [
  FEATURED_CHARACTER,
  FEATURED_LUNA,
  FEATURED_LYRA,
  FEATURED_WITCH,
  FEATURED_LYRIA,
  FEATURED_REN,
];

export const GACHA_STANDARD_POOL: GachaPoolItem[] = [
  {
    id: 'skin_amethyst_crescent',
    name: 'Soulfire Daggers',
    rarity: 'SR',
    category: 'Weapon Skin',
    description: 'Dwi-belati api biru dingin Velvera dengan tebasan dan Vortex api es.',
    atkBonus: 14,
  },
  {
    id: 'skin_eclipse_edge',
    name: 'Crimson Thorn Blades',
    rarity: 'SR',
    category: 'Weapon Skin',
    description: 'Dwi-belati duri merah darah Velvera dengan efek badai duri crimson.',
    atkBonus: 16,
  },
  {
    id: 'rune_abyssal_horn',
    name: 'Rune: Obsidian Horn Crest',
    rarity: 'SR',
    category: 'Demon Rune',
    description: 'Kristal tanduk ungu yang memperkuat Damage Skill sebesar +6%.',
    atkBonus: 10,
  },
  {
    id: 'rune_shadow_feather',
    name: 'Rune: Feathered Mantle',
    rarity: 'R',
    category: 'Demon Rune',
    description: 'Bulu mantel obsidian penambah Max HP & kecepatan gerak ringan.',
    hpBonus: 45,
  },
  {
    id: 'rune_violet_claw',
    name: 'Rune: Violet Claw Ember',
    rarity: 'R',
    category: 'Demon Rune',
    description: 'Percikan energi cakar ungu yang menambah serangan dasar.',
    atkBonus: 6,
  },
  {
    id: 'rune_cathedral_ash',
    name: 'Rune: Cathedral Ash',
    rarity: 'R',
    category: 'Demon Rune',
    description: 'Abu reruntuhan katedral yang mempercepat regenerasi MP.',
    hpBonus: 30,
  },
];

export const DAILY_LOGIN_REWARDS: DailyRewardDef[] = [
  { day: 1, label: 'Hari 1', gems: 30, gold: 400, shards: 6 },
  { day: 2, label: 'Hari 2', gems: 40, gold: 550, shards: 8 },
  { day: 3, label: 'Hari 3', gems: 50, gold: 700, shards: 10 },
  { day: 4, label: 'Hari 4', gems: 65, gold: 900, shards: 12 },
  { day: 5, label: 'Hari 5', gems: 80, gold: 1100, shards: 15 },
  { day: 6, label: 'Hari 6', gems: 100, gold: 1400, shards: 18 },
  { day: 7, label: 'Hari 7', gems: 160, gold: 2200, shards: 30 },
];

export const EVENT_BANNERS: EventBannerNotice[] = [
  {
    id: 'event_velvera_launch_2026',
    title: 'Event Banner Baru: Enam Pahlawan Abyssal',
    subtitle: 'Rate-Up SSR Velvera, Luna, Lyra, Seraphina, Lyria & Ren',
    description:
      'Banner eksklusif kini hadir untuk Velvera, Luna (Sabit), Lyra (Martial), Seraphina (Celestial Staff), Lyria (Kitab Sihir), dan Ren (Katana 1 HP)! Jaminan SSR pada tarikan ke-80 (Pity) dengan Soft Pity mulai tarikan ke-65. Duplikat meningkatkan Awakening hingga Lv.6.',
    periodLabel: 'Berlangsung · Musim Abyssal IV',
    rewardGems: 800,
    isNew: true,
  },
  {
    id: 'event_10_stage_conquest',
    title: 'Misi Penaklukan 10 Stage Dungeon',
    subtitle: 'Peti Harta, Set Aksesoris & Sub-Skill Otomatis',
    description:
      'Taklukkan monster dan Boss dari Stage 1-1 hingga 10-5. Buka 3-5 Peti Oranye berisi pilihan item aksesoris sinergi, serta kalahkan Boss multi-bar untuk Sub-Skill otomatis.',
    periodLabel: 'Aktif · Permanen',
    rewardGems: 320,
    isNew: true,
  },
];

export function calculateSsrRate(currentPity: number): number {
  if (currentPity + 1 >= HARD_PITY_LIMIT) {
    return 1;
  }
  const baseRate = 0.016; // 1.6%
  if (currentPity + 1 >= SOFT_PITY_START) {
    const extraSteps = currentPity + 1 - SOFT_PITY_START + 1;
    return Math.min(1, baseRate + extraSteps * 0.06);
  }
  return baseRate;
}

export function performSinglePull(
  save: SaveData,
  options: { rng?: () => number; now?: number; guaranteeSr?: boolean } = {}
): { nextSave: SaveData; record: PullRecord; item: GachaPoolItem } {
  const rng = options.rng ?? Math.random;
  const now = options.now ?? Date.now();

  if (save.gems < GACHA_COST_SINGLE) {
    throw new Error('Abyssal Gems tidak cukup untuk tarikan gacha.');
  }

  const ssrRate = calculateSsrRate(save.pityCount);
  const roll = rng();

  let chosen: GachaPoolItem;
  let nextPity = save.pityCount + 1;

  if (roll < ssrRate) {
    chosen = ALL_SSR_HERO_POOL[Math.floor(rng() * ALL_SSR_HERO_POOL.length) % ALL_SSR_HERO_POOL.length];
    nextPity = 0;
  } else {
    const srPool = GACHA_STANDARD_POOL.filter((i) => i.rarity === 'SR');
    const rPool = GACHA_STANDARD_POOL.filter((i) => i.rarity === 'R');
    const srThreshold = options.guaranteeSr ? 1.0 : 0.14;
    if (rng() < srThreshold && srPool.length > 0) {
      chosen = srPool[Math.floor(rng() * srPool.length) % srPool.length];
    } else {
      chosen = rPool[Math.floor(rng() * rPool.length) % rPool.length];
    }
  }

  const existingRuneCounts: Record<string, number> = {
    ...(save.gachaRuneCounts ?? {}),
  };
  const existingOwnedRunes: string[] = Array.isArray(save.ownedGachaRunes)
    ? [...save.ownedGachaRunes]
    : [];

  const isRuneItem = chosen.category === 'Demon Rune';
  const isDuplicate =
    chosen.id === FEATURED_LUNA.id
      ? Boolean(save.lunaUnlocked)
      : chosen.id === FEATURED_CHARACTER.id
        ? Boolean(save.velveraUnlocked)
        : chosen.id === FEATURED_LYRA.id
          ? Boolean(save.lyraUnlocked)
          : chosen.id === FEATURED_WITCH.id
            ? Boolean(save.witchUnlocked)
            : chosen.id === FEATURED_LYRIA.id
              ? Boolean(save.lyriaUnlocked)
              : chosen.id === FEATURED_REN.id
                ? Boolean(save.renUnlocked)
                : chosen.id === 'skin_amethyst_crescent'
                  ? (save.unlockedBladeStyles ?? []).includes('amethyst_crescent')
                  : chosen.id === 'skin_eclipse_edge'
                    ? (save.unlockedBladeStyles ?? []).includes('eclipse_edge')
                    : isRuneItem
                      ? existingOwnedRunes.includes(chosen.id) || (existingRuneCounts[chosen.id] ?? 0) > 0
                      : false;

  const nextUnlockedStyles = [...(save.unlockedBladeStyles ?? ['abyss_fang'])];
  if (chosen.id === 'skin_amethyst_crescent' && !nextUnlockedStyles.includes('amethyst_crescent')) {
    nextUnlockedStyles.push('amethyst_crescent');
  }
  if (chosen.id === 'skin_eclipse_edge' && !nextUnlockedStyles.includes('eclipse_edge')) {
    nextUnlockedStyles.push('eclipse_edge');
  }

  if (isRuneItem) {
    if (!existingOwnedRunes.includes(chosen.id)) {
      existingOwnedRunes.push(chosen.id);
    }
    existingRuneCounts[chosen.id] = (existingRuneCounts[chosen.id] ?? 0) + 1;
  }

  const nextLunaAwakening =
    chosen.id === FEATURED_LUNA.id && isDuplicate
      ? Math.min(6, (save.lunaAwakening ?? 0) + 1)
      : (save.lunaAwakening ?? 0);

  const nextVelveraAwakening =
    chosen.id === FEATURED_CHARACTER.id && isDuplicate
      ? Math.min(6, (save.velveraAwakening ?? 0) + 1)
      : (save.velveraAwakening ?? 0);

  const nextLyraAwakening =
    chosen.id === FEATURED_LYRA.id && isDuplicate
      ? Math.min(6, (save.lyraAwakening ?? 0) + 1)
      : (save.lyraAwakening ?? 0);

  const nextWitchAwakening =
    chosen.id === FEATURED_WITCH.id && isDuplicate
      ? Math.min(6, (save.witchAwakening ?? 0) + 1)
      : (save.witchAwakening ?? 0);

  const nextLyriaAwakening =
    chosen.id === FEATURED_LYRIA.id && isDuplicate
      ? Math.min(6, (save.lyriaAwakening ?? 0) + 1)
      : (save.lyriaAwakening ?? 0);

  const nextRenAwakening =
    chosen.id === FEATURED_REN.id && isDuplicate
      ? Math.min(6, (save.renAwakening ?? 0) + 1)
      : (save.renAwakening ?? 0);

  const bonusShards = isDuplicate ? (chosen.rarity === 'SSR' ? 40 : chosen.rarity === 'SR' ? 12 : 4) : 0;
  const bonusEssence = chosen.rarity === 'R' ? 8 : chosen.rarity === 'SR' ? 18 : 40;

  const pullIndex = (save.totalPulls ?? 0) + 1;
  const record: PullRecord = {
    id: `pull_${now}_${pullIndex}`,
    pullIndex,
    itemId: chosen.id,
    name: chosen.name,
    rarity: chosen.rarity,
    category: chosen.category,
    isDuplicate,
    gemsSpent: GACHA_COST_SINGLE,
    timestamp: now,
  };

  const prevHistory = Array.isArray(save.pullHistory) ? save.pullHistory : [];

  const nextSave: SaveData = {
    ...save,
    gems: save.gems - GACHA_COST_SINGLE,
    forgeShards: save.forgeShards + bonusShards,
    skillEssence: save.skillEssence + bonusEssence,
    lunaUnlocked: Boolean(save.lunaUnlocked) || chosen.id === FEATURED_LUNA.id,
    lunaAwakening: nextLunaAwakening,
    velveraUnlocked: Boolean(save.velveraUnlocked) || chosen.id === FEATURED_CHARACTER.id,
    velveraAwakening: nextVelveraAwakening,
    lyraUnlocked: Boolean(save.lyraUnlocked) || chosen.id === FEATURED_LYRA.id,
    lyraAwakening: nextLyraAwakening,
    witchUnlocked: Boolean(save.witchUnlocked) || chosen.id === FEATURED_WITCH.id,
    witchAwakening: nextWitchAwakening,
    lyriaUnlocked: Boolean(save.lyriaUnlocked) || chosen.id === FEATURED_LYRIA.id,
    lyriaAwakening: nextLyriaAwakening,
    renUnlocked: Boolean(save.renUnlocked) || chosen.id === FEATURED_REN.id,
    renAwakening: nextRenAwakening,
    pityCount: nextPity,
    totalPulls: pullIndex,
    unlockedBladeStyles: nextUnlockedStyles,
    ownedGachaRunes: existingOwnedRunes,
    gachaRuneCounts: existingRuneCounts,
    pullHistory: [record, ...prevHistory].slice(0, 200),
  };

  return { nextSave, record, item: chosen };
}

export function performTenPull(
  save: SaveData,
  options: { rng?: () => number; now?: number } = {}
): { nextSave: SaveData; records: PullRecord[] } {
  const rng = options.rng ?? Math.random;
  const baseNow = options.now ?? Date.now();

  if (save.gems < GACHA_COST_TEN) {
    throw new Error('Abyssal Gems tidak cukup untuk 10x tarikan gacha.');
  }

  let current = save;
  const records: PullRecord[] = [];
  let hasSrOrBetter = false;

  for (let i = 0; i < 10; i++) {
    const forceSr = i === 9 && !hasSrOrBetter;
    const res = performSinglePull(current, {
      rng,
      now: baseNow + i,
      guaranteeSr: forceSr,
    });
    current = res.nextSave;
    records.push(res.record);
    if (res.record.rarity === 'SR' || res.record.rarity === 'SSR') {
      hasSrOrBetter = true;
    }
  }

  return { nextSave: current, records };
}

export function getNextClaimableDailyDay(save: SaveData, todayKey: string): number | null {
  if (save.dailyLogin.lastClaimDate === todayKey) {
    return null;
  }
  const claimedCount = save.dailyLogin.claimedDays.length;
  if (claimedCount >= DAILY_LOGIN_REWARDS.length) {
    return 1; // Cycle resets after Day 7
  }
  return claimedCount + 1;
}

export function claimDailyReward(
  save: SaveData,
  todayKey: string
): { nextSave: SaveData; claimed: DailyRewardDef } {
  const nextDay = getNextClaimableDailyDay(save, todayKey);
  if (nextDay === null) {
    throw new Error('Hadiah login harian hari ini sudah diklaim.');
  }

  const rewardDef = DAILY_LOGIN_REWARDS.find((d) => d.day === nextDay) ?? DAILY_LOGIN_REWARDS[0];
  const resetCycle = save.dailyLogin.claimedDays.length >= DAILY_LOGIN_REWARDS.length;
  const nextClaimedDays = resetCycle ? [nextDay] : [...save.dailyLogin.claimedDays, nextDay];

  const nextSave: SaveData = {
    ...save,
    gems: save.gems + rewardDef.gems,
    gold: save.gold + rewardDef.gold,
    forgeShards: save.forgeShards + rewardDef.shards,
    dailyLogin: {
      claimedDays: nextClaimedDays,
      lastClaimDate: todayKey,
    },
  };

  return { nextSave, claimed: rewardDef };
}

export function claimEventBannerReward(save: SaveData, eventId: string): SaveData {
  const notice = EVENT_BANNERS.find((b) => b.id === eventId);
  if (!notice) return save;
  const alreadyClaimed = save.claimedEventRewardIds.includes(eventId);
  const alreadySeen = save.seenEventIds.includes(eventId);

  return {
    ...save,
    gems: alreadyClaimed ? save.gems : save.gems + notice.rewardGems,
    seenEventIds: alreadySeen ? save.seenEventIds : [...save.seenEventIds, eventId],
    claimedEventRewardIds: alreadyClaimed
      ? save.claimedEventRewardIds
      : [...save.claimedEventRewardIds, eventId],
  };
}

export function getUnreadEventCount(save: SaveData): number {
  return EVENT_BANNERS.filter(
    (b) => !save.seenEventIds.includes(b.id) || !save.claimedEventRewardIds.includes(b.id)
  ).length;
}

export const DAILY_QUESTS: DailyQuestDef[] = [
  {
    id: 'dq_kill_mobs',
    titleId: 'Pemburu Katedral',
    titleEn: 'Cathedral Slayer',
    descId: 'Kalahkan 20 monster di dalam dungeon.',
    descEn: 'Defeat 20 monsters inside the dungeon.',
    metric: 'kills',
    target: 20,
    rewardGems: 160,
    rewardGold: 500,
    rewardEssence: 10,
  },
  {
    id: 'dq_clear_stages',
    titleId: 'Penjelajah Lorong',
    titleEn: 'Chamber Explorer',
    descId: 'Selesaikan 3 ruangan stage dungeon.',
    descEn: 'Clear 3 dungeon stage chambers.',
    metric: 'stagesCleared',
    target: 3,
    rewardGems: 200,
    rewardGold: 700,
    rewardEssence: 15,
  },
  {
    id: 'dq_open_chests',
    titleId: 'Pemburu Harta',
    titleEn: 'Treasure Seeker',
    descId: 'Buka 3 peti perbekalan atau makam di stage.',
    descEn: 'Open 3 supply chests or tombs in stages.',
    metric: 'chestsOpened',
    target: 3,
    rewardGems: 160,
    rewardGold: 450,
    rewardEssence: 12,
  },
  {
    id: 'dq_gacha_pulls',
    titleId: 'Panggilan Astral',
    titleEn: 'Astral Summoner',
    descId: 'Lakukan 1 kali tarikan Summon Gacha.',
    descEn: 'Perform 1 Summon Gacha pull.',
    metric: 'pulls',
    target: 1,
    rewardGems: 240,
    rewardGold: 600,
    rewardEssence: 15,
  },
];

export function syncDailyQuestDate(save: SaveData, todayKey: string): SaveData {
  if (save.dailyQuests && save.dailyQuests.dateKey === todayKey) {
    return save;
  }
  return {
    ...save,
    dailyQuests: createInitialDailyQuestsState(todayKey),
  };
}

export function trackDailyQuestProgress(
  save: SaveData,
  metric: DailyQuestMetric,
  amount = 1,
  todayKey: string
): SaveData {
  const synced = syncDailyQuestDate(save, todayKey);
  const currentVal = synced.dailyQuests.progress[metric] ?? 0;
  return {
    ...synced,
    dailyQuests: {
      ...synced.dailyQuests,
      progress: {
        ...synced.dailyQuests.progress,
        [metric]: currentVal + Math.max(0, amount),
      },
    },
  };
}

export function claimDailyQuestReward(
  save: SaveData,
  questId: DailyQuestId,
  todayKey: string
): { nextSave: SaveData; quest: DailyQuestDef } {
  const synced = syncDailyQuestDate(save, todayKey);
  const quest = DAILY_QUESTS.find((q) => q.id === questId);
  if (!quest) {
    throw new Error('Misi harian tidak ditemukan.');
  }
  if (synced.dailyQuests.claimedIds.includes(questId)) {
    throw new Error('Hadiah misi harian sudah diklaim.');
  }
  const prog = synced.dailyQuests.progress[quest.metric] ?? 0;
  if (prog < quest.target) {
    throw new Error('Progres misi harian belum selesai.');
  }
  return {
    quest,
    nextSave: {
      ...synced,
      gems: synced.gems + quest.rewardGems,
      gold: synced.gold + quest.rewardGold,
      skillEssence: synced.skillEssence + quest.rewardEssence,
      dailyQuests: {
        ...synced.dailyQuests,
        claimedIds: [...synced.dailyQuests.claimedIds, questId],
      },
    },
  };
}

export function getClaimableDailyQuestCount(save: SaveData, todayKey: string): number {
  const synced = syncDailyQuestDate(save, todayKey);
  return DAILY_QUESTS.filter(
    (q) =>
      !synced.dailyQuests.claimedIds.includes(q.id) &&
      (synced.dailyQuests.progress[q.metric] ?? 0) >= q.target
  ).length;
}

export function syncGemsAdsDate(save: SaveData, todayKey: string): SaveData {
  if (save.gemsAds && save.gemsAds.dateKey === todayKey) {
    const clamped = Math.max(0, Math.min(GEMS_ADS_DAILY_LIMIT, Math.floor(save.gemsAds.watchedToday || 0)));
    if (clamped === save.gemsAds.watchedToday) return save;
    return {
      ...save,
      gemsAds: { dateKey: todayKey, watchedToday: clamped },
    };
  }
  return {
    ...save,
    gemsAds: createInitialGemsAdsState(todayKey),
  };
}

export function getRemainingGemsAdsCount(save: SaveData, todayKey: string): number {
  const synced = syncGemsAdsDate(save, todayKey);
  const watched = synced.gemsAds?.watchedToday ?? 0;
  return Math.max(0, GEMS_ADS_DAILY_LIMIT - watched);
}

export function claimGemsAdReward(
  save: SaveData,
  todayKey: string
): { nextSave: SaveData; rewardGems: number; watchedToday: number; remaining: number } {
  const synced = syncGemsAdsDate(save, todayKey);
  const currentWatched = synced.gemsAds?.watchedToday ?? 0;
  if (currentWatched >= GEMS_ADS_DAILY_LIMIT) {
    throw new Error('Batas harian Gems Ads (3/3) sudah habis.');
  }
  const nextWatched = currentWatched + 1;
  return {
    rewardGems: GEMS_ADS_REWARD_GEMS,
    watchedToday: nextWatched,
    remaining: Math.max(0, GEMS_ADS_DAILY_LIMIT - nextWatched),
    nextSave: {
      ...synced,
      gems: synced.gems + GEMS_ADS_REWARD_GEMS,
      gemsAds: {
        dateKey: todayKey,
        watchedToday: nextWatched,
      },
    },
  };
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach_first_blood',
    titleId: 'Pemburu Pemula',
    titleEn: 'First Slayers',
    descId: 'Kalahkan total 15 monster di seluruh dungeon.',
    descEn: 'Defeat 15 total monsters across all dungeon runs.',
    target: 15,
    rewardGems: 140,
    rewardGold: 450,
    rewardShards: 4,
    rewardEssence: 10,
    accentHex: '#FB7185',
  },
  {
    id: 'ach_abyss_slayer',
    titleId: 'Pembantai Jurang',
    titleEn: 'Abyssal Executioner',
    descId: 'Kalahkan total 100 monster di dalam dungeon.',
    descEn: 'Defeat 100 total monsters inside the dungeon.',
    target: 100,
    rewardGems: 360,
    rewardGold: 1200,
    rewardShards: 12,
    rewardEssence: 28,
    accentHex: '#F43F5E',
  },
  {
    id: 'ach_dungeon_explorer',
    titleId: 'Penjelajah Katedral',
    titleEn: 'Cathedral Explorer',
    descId: 'Capai hingga Stage 3 atau lebih tinggi.',
    descEn: 'Reach Stage 3 or higher in the dungeon.',
    target: 3,
    rewardGems: 260,
    rewardGold: 850,
    rewardShards: 8,
    rewardEssence: 18,
    accentHex: '#38BDF8',
  },
  {
    id: 'ach_abyss_conqueror',
    titleId: 'Penakluk Takhta',
    titleEn: 'Throne Conqueror',
    descId: 'Capai hingga Stage 10 untuk menantang sang GOD.',
    descEn: 'Reach Stage 10 to confront the final throne.',
    target: 10,
    rewardGems: 800,
    rewardGold: 3000,
    rewardShards: 30,
    rewardEssence: 60,
    accentHex: '#FACC15',
  },
  {
    id: 'ach_high_score',
    titleId: 'Rekor Abyssal',
    titleEn: 'Abyssal High Score',
    descId: 'Raih Best Score minimal 5.000 poin dalam satu run.',
    descEn: 'Achieve a Best Score of at least 5,000 points.',
    target: 5000,
    rewardGems: 260,
    rewardGold: 950,
    rewardShards: 10,
    rewardEssence: 20,
    accentHex: '#C084FC',
  },
  {
    id: 'ach_astral_summoner',
    titleId: 'Pemuja Takdir',
    titleEn: 'Astral Collector',
    descId: 'Lakukan total 10 tarikan Summon Gacha.',
    descEn: 'Perform 10 total Summon Gacha pulls.',
    target: 10,
    rewardGems: 320,
    rewardGold: 1000,
    rewardShards: 10,
    rewardEssence: 24,
    accentHex: '#E879F9',
  },
  {
    id: 'ach_hero_collector',
    titleId: 'Skuad Enam Pahlawan',
    titleEn: 'Order of Heroes',
    descId: 'Miliki minimal 3 karakter yang telah terbuka.',
    descEn: 'Unlock at least 3 playable heroes in your roster.',
    target: 3,
    rewardGems: 420,
    rewardGold: 1500,
    rewardShards: 16,
    rewardEssence: 32,
    accentHex: '#2DD4BF',
  },
  {
    id: 'ach_master_forger',
    titleId: 'Ahli Tempa Senjata',
    titleEn: 'Master Weaponsmith',
    descId: 'Tempa salah satu senjata karakter hingga Lv.3.',
    descEn: 'Forge any hero weapon to Lv.3 or higher.',
    target: 3,
    rewardGems: 280,
    rewardGold: 1100,
    rewardShards: 14,
    rewardEssence: 24,
    accentHex: '#FB923C',
  },
];

export function getAchievementProgress(save: SaveData, def: AchievementDef): number {
  switch (def.id) {
    case 'ach_first_blood':
    case 'ach_abyss_slayer': {
      const kills = Object.values(save.bestiaryKills ?? {}).reduce(
        (acc, v) => acc + (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, v) : 0),
        0
      );
      return Math.min(def.target, kills);
    }
    case 'ach_dungeon_explorer':
    case 'ach_abyss_conqueror':
      return Math.min(def.target, Math.max(1, save.highestStage ?? 1));
    case 'ach_high_score':
      return Math.min(def.target, Math.max(0, save.bestScore ?? 0));
    case 'ach_astral_summoner':
      return Math.min(def.target, Math.max(0, save.totalPulls ?? 0));
    case 'ach_hero_collector': {
      const heroIds: CharacterId[] = ['velvera', 'luna', 'lyra', 'witch', 'lyria', 'ren'];
      const unlockedCount = heroIds.filter((id) => isCharacterUnlocked(save, id)).length;
      return Math.min(def.target, unlockedCount);
    }
    case 'ach_master_forger': {
      const maxForge = Math.max(
        save.weapon?.forgeLevel ?? 0,
        save.lunaWeapon?.forgeLevel ?? 0,
        save.lyraWeapon?.forgeLevel ?? 0,
        save.witchWeapon?.forgeLevel ?? 0,
        save.lyriaWeapon?.forgeLevel ?? 0,
        save.renWeapon?.forgeLevel ?? 0
      );
      return Math.min(def.target, maxForge);
    }
  }
}

export function getClaimableAchievementCount(save: SaveData): number {
  const claimed = save.claimedAchievementIds ?? [];
  return ACHIEVEMENTS.filter(
    (def) => !claimed.includes(def.id) && getAchievementProgress(save, def) >= def.target
  ).length;
}

export function claimAchievementReward(
  save: SaveData,
  achievementId: AchievementId
): { nextSave: SaveData; achievement: AchievementDef } {
  const achievement = ACHIEVEMENTS.find((a) => a.id === achievementId);
  if (!achievement) {
    throw new Error('Pencapaian tidak ditemukan.');
  }
  const claimed = save.claimedAchievementIds ?? [];
  if (claimed.includes(achievementId)) {
    throw new Error('Hadiah pencapaian sudah diklaim.');
  }
  const progress = getAchievementProgress(save, achievement);
  if (progress < achievement.target) {
    throw new Error('Syarat pencapaian belum terpenuhi.');
  }
  return {
    achievement,
    nextSave: {
      ...save,
      gems: save.gems + achievement.rewardGems,
      gold: save.gold + achievement.rewardGold,
      forgeShards: save.forgeShards + achievement.rewardShards,
      skillEssence: save.skillEssence + achievement.rewardEssence,
      claimedAchievementIds: [...claimed, achievementId],
    },
  };
}

const GACHA_ITEM_EN_DESC: Record<string, string> = {
  char_luna_ssr:
    'Dark-hooded reaper wielding a violet-blue cosmic scythe. Upgrades Umbral Awakening (+4.8% ATK & Crit DMG per tier).',
  char_velvera_ssr:
    'Demon warrior wielding violet-infused Dual Blades. Unlocks or upgrades Demon Awakening (+4.8% ATK & Crit DMG per tier).',
  char_lyra_ssr:
    'Martial fist & kick striker with blazing gold-crimson aura. Upgrades Martial Awakening (+4.8% ATK & Crit DMG per tier).',
  char_witch_ssr:
    'Celestial witch wielding a purple-gem Celestial Staff. Upgrades Astral Awakening (+4.8% ATK & Crit DMG per tier).',
  char_lyria_ssr:
    'Astral mage wielding a blue-gold Spell Book with galaxy vortices and Divine Shield. Upgrades Astral Awakening (+4.8% ATK & Crit DMG per tier).',
  char_ren_ssr:
    'Master katana swordsman with tri-color ember slashes, 1/1 HP, Endless MP, Weakness Sight & Blink.',
  skin_amethyst_crescent:
    'Cold-blue flame dual daggers transforming Velvera’s Twin Slash, Vortex, and Demon Step into Soulfire.',
  skin_eclipse_edge:
    'Blood-crimson thorny dual blades transforming Velvera’s skills into Crimson Thorn strikes.',
  rune_abyssal_horn:
    'Violet horn crystal rune that empowers Skill Damage by +6%.',
  rune_shadow_feather:
    'Obsidian mantle feather granting Max HP and light movement speed.',
  rune_violet_claw:
    'Violet claw spark that boosts basic attack damage.',
  rune_cathedral_ash:
    'Cathedral ruin ash that accelerates MP regeneration.',
};

export function getLocalizedGachaItem(item: GachaPoolItem, language: LanguageCode = 'id'): GachaPoolItem {
  if (language !== 'en') return item;
  return {
    ...item,
    description: GACHA_ITEM_EN_DESC[item.id] ?? item.description,
  };
}

export function getLocalizedDailyRewardLabel(day: number, language: LanguageCode = 'id'): string {
  return language === 'en' ? `Day ${day}` : `Hari ${day}`;
}

export function getLocalizedEventBanner(
  banner: EventBannerNotice,
  language: LanguageCode = 'id'
): EventBannerNotice {
  if (language !== 'en') return banner;
  if (banner.id === 'event_velvera_launch_2026') {
    return {
      ...banner,
      title: 'Featured Banner: Six Abyssal Heroes',
      subtitle: 'Rate-Up SSR Velvera, Luna, Lyra, Seraphina, Lyria & Ren',
      description:
        'Exclusive summon banner featuring Velvera, cosmic scythe Luna, martial artist Lyra, Celestial Staff Seraphina, Spell Book mage Lyria, and 1-HP Katana master Ren! Guaranteed SSR at 80 pulls (Hard Pity) with Soft Pity starting at pull 65. Duplicates raise Awakening up to Lv.6.',
      periodLabel: 'Ongoing · Abyssal Season IV',
    };
  }
  if (banner.id === 'event_10_stage_conquest') {
    return {
      ...banner,
      title: '10-Stage Dungeon Conquest Mission',
      subtitle: 'Treasure Chests, Accessory Sets & Auto Sub-Skills',
      description:
        'Conquer monsters and multi-bar Bosses from Stage 1-1 to 10-5. Open 3–5 Orange Supply Chests for synergy accessories and defeat Bosses to unlock auto-casting Sub-Skills.',
      periodLabel: 'Active · Permanent',
    };
  }
  return banner;
}

export type GachaHistorySortMode = 'newest' | 'rarity';

export const GACHA_RARITY_RANK: Record<GachaRarity, number> = {
  SSR: 3,
  SR: 2,
  R: 1,
};

export interface PullRecordRarityCounts {
  ALL: number;
  SSR: number;
  SR: number;
  R: number;
}

export function getPullRecordRarityCounts(records: readonly PullRecord[]): PullRecordRarityCounts {
  let ssr = 0;
  let sr = 0;
  let r = 0;
  for (let i = 0; i < records.length; i++) {
    const rar = records[i]?.rarity;
    if (rar === 'SSR') ssr++;
    else if (rar === 'SR') sr++;
    else if (rar === 'R') r++;
  }
  return {
    ALL: records.length,
    SSR: ssr,
    SR: sr,
    R: r,
  };
}

export function filterAndSortPullRecords(
  records: readonly PullRecord[],
  rarityFilter: 'ALL' | GachaRarity = 'ALL',
  sortMode: GachaHistorySortMode = 'newest'
): PullRecord[] {
  const filtered =
    rarityFilter === 'ALL'
      ? [...records]
      : records.filter((rec) => rec.rarity === rarityFilter);

  filtered.sort((a, b) => {
    if (sortMode === 'rarity') {
      const rankDiff = (GACHA_RARITY_RANK[b.rarity] ?? 0) - (GACHA_RARITY_RANK[a.rarity] ?? 0);
      if (rankDiff !== 0) return rankDiff;
    }
    const idxDiff = (b.pullIndex ?? 0) - (a.pullIndex ?? 0);
    if (idxDiff !== 0) return idxDiff;
    return (b.timestamp ?? 0) - (a.timestamp ?? 0);
  });

  return filtered;
}


