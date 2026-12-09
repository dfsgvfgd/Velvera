import test from 'node:test';
import assert from 'node:assert/strict';
import type { BladeStyleId, PullRecord, SaveData } from './types';
import {
  ALL_CHARACTER_IDS,
  ALL_MOBILE_BUTTON_IDS,
  clearSavedDungeonRun,
  createInitialSaveData,
  DEFAULT_KEYBINDINGS,
  DEFAULT_MOBILE_CONTROLS,
  getCharacterLevel,
  getTodayDateKey,
  hasExistingSaveData,
  isCharacterUnlocked,
  loadSaveData,
  MOBILE_CONTROLS_LAYOUT_VERSION,
  MOBILE_CONTROLS_STORAGE_KEY,
  normalizeMobileControls,
  normalizeRenSkinId,
  persistMobileControls,
  persistSaveData,
  resetMobileControlsStorage,
  resetSaveData,
  SAVE_STORAGE_KEY,
  sanitizeSavedDungeonRun,
  saveActiveRunToSaveData,
} from './storage';
import {
  completeStoryChapter,
  createInitialStoryProgress,
  getCharacterStoryCampaign,
  getStoryLocationBadge,
  isStoryChapterUnlocked,
  resetCharacterStoryProgress,
  sanitizeStoryProgress,
  STORY_CHAPTER_COUNT,
  STORY_CHARACTER_ORDER,
} from './story';
import {
  ACHIEVEMENTS,
  ALL_SSR_HERO_POOL,
  calculateSsrRate,
  claimAchievementReward,
  claimDailyQuestReward,
  claimDailyReward,
  claimEventBannerReward,
  claimGemsAdReward,
  DAILY_LOGIN_REWARDS,
  DAILY_QUESTS,
  EVENT_BANNERS,
  FEATURED_CHARACTER,
  filterAndSortPullRecords,
  GACHA_COST_SINGLE,
  GACHA_COST_TEN,
  GEMS_ADS_DAILY_LIMIT,
  GEMS_ADS_REWARD_GEMS,
  getAchievementProgress,
  getClaimableAchievementCount,
  getClaimableDailyQuestCount,
  getPullRecordRarityCounts,
  getRemainingGemsAdsCount,
  HARD_PITY_LIMIT,
  performSinglePull,
  performTenPull,
  syncDailyQuestDate,
  syncGemsAdsDate,
  trackDailyQuestProgress,
} from './gacha';
import {
  ACTIVE_SKILLS,
  addRunInventoryItem,
  advanceSubStage,
  ALL_MONSTER_TYPES,
  ALL_RUN_BUFF_IDS,
  ALL_RUN_DEBUFF_IDS,
  ALL_RUN_ITEM_IDS,
  ALL_SUB_SKILL_IDS,
  BESTIARY_ENTRIES,
  BLADE_STYLES,
  BOSS_MAX_HP,
  CHARACTER_ROSTER,
  claimBestiaryReward,
  computeBossBarState,
  computeItemSubSkillComboBonuses,
  computeItemSubSkillCombos,
  computeMonsterSilverDrop,
  computeRunItemBonuses,
  FIVE_CHEST_PROBABILITY,
  forgeWeapon,
  formatPctValue,
  generateCatMerchantOffers,
  generateRoomMonsters,
  getBestiaryDropStats,
  getCharacterActiveSkills,
  getCharacterMovementProfile,
  getHeroInnatePassives,
  getLocalizedActiveSkill,
  getLocalizedHeroInnatePassives,
  getLocalizedRunBuff,
  getLocalizedRunDebuff,
  getRunItemScaledBonuses,
  HERO_INNATE_PASSIVES,
  getStageTheme,
  getStageWeather,
  getSubSkillDisplayPct,
  getSubSkillScaledStats,
  getVelveraSkinTheme,
  getVelveraSkinVisualColors,
  getWeaponSkillVfxPalette,
  ITEM_SUBSKILL_COMBOS,
  LYRIA_WEAPON_STYLES,
  MAX_ACTIVE_SKILL_LEVEL,
  MAX_RUN_INVENTORY,
  MAX_RUN_ITEM_LEVEL,
  MAX_RUN_SUB_SKILLS,
  MAX_SUB_SKILL_LEVEL,
  NORMAL_MONSTER_BASE_HP,
  PASSIVE_CHARACTER_ORDER,
  PASSIVE_TREE,
  purchaseWeaponSkin,
  getRenBlinkAccentHex,
  getRenBlinkDisplayName,
  getRenSkinDef,
  removeRunInventoryItem,
  REN_PASSIVE_SKILLS,
  REN_SKIN_ORDER,
  REN_SKINS,
  REN_WEAPON_STYLES,
  replaceRunSubSkill,
  rollBossChestSkill,
  rollDungeonChestOffer,
  rollOrangeChestItem,
  rollPlayerSpawnX,
  rollPortalSide,
  rollPostStageSkillDraft,
  rollRunBuffDraftChoices,
  rollRunDebuffModifiers,
  rollStageRunDraft,
  rollSupplyChestCount,
  rollSupplyChestHealPct,
  rollTombActiveSkill,
  RUN_BUFFS,
  RUN_DEBUFFS,
  RUN_ITEMS,
  shouldResetDummyMetrics,
  shouldSpawnCatMerchant,
  STAGE_BGM_NAMES,
  STAGE_BOSS_NAMES,
  SUB_SKILLS,
  upgradeCharacterActiveSkill,
  upgradeCharacterLevel,
  upgradePassiveNode,
} from './progression';
import {
  addTrackToPlaylist,
  compactBgmPlaylist,
  DEFAULT_BUILTIN_BGM_TRACKS,
  getNextBgmTrackId,
  getPrevBgmTrackId,
  mapContextBgmToPlaylistId,
  removeTrackFromPlaylist,
} from '../engine/audio';
import {
  MONSTER_CELL_TYPES,
  MONSTER_SHEET_CELLS,
  MONSTER_SHEET_HEIGHT,
  MONSTER_SHEET_PATH,
  MONSTER_SHEET_WIDTH,
} from '../engine/monsterAssets';
import {
  createInitialAudioBackgroundState,
  isAudioBackgrounded,
  reduceAudioForeground,
  reduceAudioSuspend,
  shouldAllowAudioPlayback,
} from '../engine/audioLifecycle';
import {
  canInterruptRenBlink,
  computeRenBasicAtk8Timings,
  computeRenBasicAtkTimings,
  computeRenBlink8VisualX,
  computeRenBlinkVisualX,
  getRenBasicAtk24GridPos,
  getRenBasicAtk8GridPos,
  getRenBlink24GridPos,
  getRenBlink8GridPos,
  REN_BASIC_ATK_KEYFRAMES_30FPS,
  REN_BASIC_ATK_SHEET_24_PATH,
  REN_BASIC_ATK_SHEET_8_PATH,
  REN_BASIC_ATK_VFX_SHEET_24_PATH,
  REN_BLINK_KEYFRAMES_30FPS,
  REN_BLINK_SHEET_24_PATH,
  REN_BLINK_SHEET_8_PATH,
  REN_BLINK_VFX_SHEET_24_PATH,
  REN_SHEET24_FRAME_COUNT,
  REN_SHEET8_FRAME_COUNT,
  resolveRenBasicAtk8Frame,
  resolveRenBasicAtkCompactFrame,
  resolveRenBasicAtkFrame,
  resolveRenBasicAtkKeyframeIndex,
  resolveRenBlink8Frame,
  resolveRenBlinkCompactFrame,
  resolveRenBlinkFrame,
  resolveRenBlinkKeyframeIndex,
  resolveRenSheet24FrameIndex,
  resolveRenSheet8FrameIndex,
} from '../engine/ren24Assets';
import { acquirePooledSlot, VisualPool } from '../engine/particlePool';
import { isNewerBuildAvailable } from '../hooks/useAppVersionCheck';
import {
  aabbOverlap,
  ABYSSAL_SHIELD_DAMAGE_REDUCTION,
  applyAbyssalShieldMitigation,
  ATK_PER_CHAR_LEVEL,
  BASIC_ATTACK_DAMAGE_RATIO,
  calculateSkillDamage,
  calculateSlashDamage,
  COMBAT_DAMAGE_SCALE,
  computeEnemyProjectileOrigin,
  computePlayerStats,
  computeRunModifierEffects,
  computeStraightProjectileVelocity,
  getBasicAttackComboMultiplier,
} from './combatMath';
import {
  COMBO_CHAIN_WINDOW_SEC,
  COMBO_DECAY_WINDOW_SEC,
  computeComboTimerPct,
  createInitialComboChainState,
  CRITICAL_COMBO_INTERVAL,
  getSubSkillVfxScale,
  isCriticalComboMilestone,
  recordSkillChain,
  tickComboChain,
  toComboChainHud,
} from './comboChain';
import {
  getLobbyRoomProps,
  getLobbyRoomSpawnFacing,
  getLobbyRoomSpawnX,
  getLobbyRoomWidth,
  LOBBY_ENCHANT_W,
  LOBBY_EXTERIOR_W,
  LOBBY_GROUND_Y,
  LOBBY_KINGDOM_W,
  LOBBY_MAIN_W,
  resolveLobbyBoundaryTransition,
} from './lobbyLayout';
import { SkillVfxPool } from '../engine/skillVfx';
import { getSanctumNavForScope, getScopeForSanctumTab } from './sanctumNav';
import { getStageLayout, getTerrainYFromSegments, validateStageLayout } from './stageLayouts';
import {
  getVelveraPoseKey,
  getVelveraRun24GridPos,
  getVelveraTargetMoveSpeed,
  HERO_RUN_STRIDE_PX,
  resolveVelveraCompactRunFrame,
  resolveVelveraMoveFrame,
  VELVERA_COMPACT_RUN_STRIDE_PX,
  VELVERA_DUAL_BLADES_ART_PATH,
  VELVERA_PORTRAIT_PATH,
  VELVERA_POSE_PATHS,
  VELVERA_RUN_24_PHASES,
  VELVERA_RUN_FRAME_COUNT,
  VELVERA_RUN_KEYFRAMES_30FPS,
  VELVERA_RUN_SHEET_24_PATH,
  VELVERA_RUN_SPEED,
  VELVERA_RUN_STRIDE_PX,
  VELVERA_SKILL_ICON_PATHS,
} from '../engine/velveraAssets';
import {
  getLunaPoseKey,
  LUNA_PORTRAIT_PATH,
  LUNA_POSE_PATHS,
  LUNA_SCYTHE_ART_PATH,
  LUNA_SCYTHE_SLASH_ART_PATH,
  LUNA_SKILL_ICON_PATHS,
} from '../engine/lunaAssets';
import {
  getRenRun24GridPos,
  getSheetPoseKey,
  LYRA_CHI_AURA_PATH,
  LYRA_CHI_WAVE_PATH,
  LYRA_PORTRAIT_PATH,
  LYRA_POSE_PATHS,
  LYRA_SKILL_ICON_PATHS,
  LYRIA_BOOK_ART_PATH,
  LYRIA_MAGIC_WAVE_PATH,
  LYRIA_PORTRAIT_PATH,
  LYRIA_POSE_PATHS,
  LYRIA_SKILL_ICON_PATHS,
  REN_COMPACT_RUN_STRIDE_PX,
  REN_EMBERS_SLASH_PATH,
  REN_KATANA_ART_PATH,
  REN_PASSIVE_ICON_PATHS,
  REN_PORTRAIT_PATH,
  REN_POSE_PATHS,
  REN_RUN_FRAME_COUNT,
  REN_RUN_KEYFRAMES_30FPS,
  REN_RUN_SHEET_24_PATH,
  REN_RUN_STRIDE_PX,
  REN_SKILL_ICON_PATHS,
  REN_SKIN_BLINK_ICON_PATHS,
  REN_SKIN_KATANA_PATHS,
  REN_SKIN_POSE_PATHS,
  resolveRenCompactRunFrame,
  resolveRenMoveFrame,
  SERAPHINA_MAGIC_WAVE_PATH,
  SERAPHINA_PORTRAIT_PATH,
  SERAPHINA_POSE_PATHS,
  SERAPHINA_SKILL_ICON_PATHS,
  SERAPHINA_STAFF_ART_PATH,
} from '../engine/heroSheetAssets';
import {
  addDampedTrauma,
  computePixelScreenShake,
  computeTargetCameraY,
  computeViewportCameraFit,
} from './cameraView';
import {
  clampCanvasBackingSize,
  clampFrameIndex,
  computeLobbyTransitionAlpha,
  computeSafeSrcRect,
  createFramePacingState,
  createIdleLobbyTransition,
  LOBBY_TRANSITION_WALL_TIMEOUT_MS,
  LOBBY_TRANSITION_WATCHDOG_SEC,
  MAX_FRAME_DT_SEC,
  safeDrawImage,
  safeDrawImageSliced,
  safeFinite,
  stepFramePacing,
  stepLobbyTransition,
  TARGET_RENDER_FPS,
} from './canvasSafety';

test('gacha hard pity guarantees SSR across unified 6-hero pool and resets pity to 0', () => {
  const base = createInitialSaveData();
  const nearPity = { ...base, gems: 1000, pityCount: HARD_PITY_LIMIT - 1 };
  assert.equal(calculateSsrRate(HARD_PITY_LIMIT - 1), 1);
  assert.equal(ALL_SSR_HERO_POOL.length, 6);

  // First roll triggers pity (0.999 < 1), second roll 0.01 selects index 0 (Velvera)
  let seq = 0;
  const rolls = [0.999, 0.01];
  const { nextSave, record } = performSinglePull(nearPity, {
    rng: () => rolls[seq++] ?? 0.01,
    now: 1000,
  });
  assert.equal(record.rarity, 'SSR');
  assert.equal(record.itemId, 'char_velvera_ssr');
  assert.equal(nextSave.pityCount, 0);
  assert.equal(nextSave.gems, 1000 - GACHA_COST_SINGLE);
  assert.equal(nextSave.velveraAwakening, 1);
  assert.equal(nextSave.pullHistory.length, 1);
});

test('gacha 10-pull deducts 1600 gems, logs 10 pull history entries, and guarantees at least one SR/SSR', () => {
  const base = { ...createInitialSaveData(), gems: 2000 };
  const { nextSave, records } = performTenPull(base, { rng: () => 0.99, now: 5000 });
  assert.equal(records.length, 10);
  assert.equal(nextSave.gems, 2000 - GACHA_COST_TEN);
  assert.equal(nextSave.pullHistory.length, 10);
  assert.ok(records.some((r) => r.rarity === 'SR' || r.rarity === 'SSR'));
});

test('daily login awards modest premium gems (<=160/day) and prevents double claiming same day', () => {
  for (const reward of DAILY_LOGIN_REWARDS) {
    assert.ok(reward.gems <= 160);
  }
  const base = createInitialSaveData();
  const { nextSave, claimed } = claimDailyReward(base, '2026-11-19');
  assert.equal(claimed.day, 1);
  assert.equal(nextSave.gems, base.gems + claimed.gems);
  assert.deepEqual(nextSave.dailyLogin.claimedDays, [1]);

  assert.throws(() => claimDailyReward(nextSave, '2026-11-19'));

  const day2 = claimDailyReward(nextSave, '2026-11-20');
  assert.equal(day2.claimed.day, 2);
  assert.deepEqual(day2.nextSave.dailyLogin.claimedDays, [1, 2]);
});

test('event banner reward grants gems once and marks event as seen', () => {
  const base = createInitialSaveData();
  const banner = EVENT_BANNERS[0];
  const updated = claimEventBannerReward(base, banner.id);
  assert.equal(updated.gems, base.gems + banner.rewardGems);
  assert.ok(updated.seenEventIds.includes(banner.id));

  const secondClaim = claimEventBannerReward(updated, banner.id);
  assert.equal(secondClaim.gems, updated.gems);
});

test('10-stage dungeon progression advances 1-1..1-5 -> 2-1..10-5 -> completion', () => {
  assert.deepEqual(advanceSubStage(1, 1), { nextStage: 1, nextSubStage: 2, dungeonCompleted: false });
  assert.deepEqual(advanceSubStage(1, 5), { nextStage: 2, nextSubStage: 1, dungeonCompleted: false });
  assert.deepEqual(advanceSubStage(9, 5), { nextStage: 10, nextSubStage: 1, dungeonCompleted: false });
  assert.deepEqual(advanceSubStage(10, 5), { nextStage: 10, nextSubStage: 5, dungeonCompleted: true });
});

test('portal side, random player spawn, and 20-35 monster pool behave properly', () => {
  assert.equal(rollPortalSide(() => 0.1), 'left');
  assert.equal(rollPortalSide(() => 0.9), 'right');

  const spawnLeft = rollPlayerSpawnX(3600, () => 0);
  const spawnRight = rollPlayerSpawnX(3600, () => 0.999);
  assert.ok(spawnLeft >= 160 && spawnRight <= 3440);

  const stage1Monsters = generateRoomMonsters(1, 1, () => 0.5);
  const stage10Monsters = generateRoomMonsters(10, 4, () => 0.5);
  assert.ok(stage1Monsters.length >= 20 && stage1Monsters.length <= 35);
  assert.ok(stage10Monsters.length >= 20 && stage10Monsters.length <= 35);
  for (const m of stage1Monsters) {
    assert.ok(ALL_MONSTER_TYPES.includes(m));
  }
});

test('initial HP is 100 and character level upgrade increases Max HP and ATK', () => {
  const base = createInitialSaveData();
  const initialStats = computePlayerStats(base);
  assert.equal(initialStats.maxHp, 100);

  const rich = { ...base, gold: 1000, skillEssence: 100 };
  const upgraded = upgradeCharacterLevel(rich);
  assert.equal(upgraded.characterLevel, 2);
  const upgradedStats = computePlayerStats(upgraded);
  assert.equal(upgradedStats.maxHp, 118);
  assert.ok(upgradedStats.attack > initialStats.attack);
});

test('stage-only sub-skills from tombs/chests and post-stage draft never grant character active skills', () => {
  assert.equal(formatPctValue(rollSupplyChestHealPct(() => 0)), '0.4');
  assert.equal(formatPctValue(rollSupplyChestHealPct(() => 1)), '18');

  const base = createInitialSaveData();
  const draft = rollPostStageSkillDraft(base, [], () => 0.5);
  assert.equal(draft.length, 3);
  assert.ok(draft.some((d) => d.kind === 'sub'));
  assert.ok(draft.some((d) => d.kind === 'temp_buff'));
  assert.equal(draft.some((d) => d.kind === 'passive'), false);
  assert.equal(draft.some((d) => (d.kind as string) === 'active'), false);

  const tomb = rollTombActiveSkill([], () => 0.3);
  assert.ok(ALL_SUB_SKILL_IDS.includes(tomb.skillId));
  assert.equal(tomb.isSubSkill, true);
  assert.equal(tomb.autoEquipped, true);
  assert.equal(tomb.newLevel, 1);

  const tombUpgrade = rollTombActiveSkill([{ id: tomb.skillId, level: 2 }], () => 0.0);
  assert.ok(tombUpgrade.newLevel >= 1 && tombUpgrade.newLevel <= 5);
});

test('character active skills upgrade strictly via Sanctum up to Lv.10 and throw past Lv.10', () => {
  let save = { ...createInitialSaveData(), gold: 50000, skillEssence: 5000 };
  assert.equal(MAX_ACTIVE_SKILL_LEVEL, 10);
  for (let lv = 1; lv < 10; lv++) {
    save = upgradeCharacterActiveSkill(save, 'void_tempest');
    assert.equal(save.skillLevels.void_tempest, lv + 1);
  }
  assert.throws(() => upgradeCharacterActiveSkill(save, 'void_tempest'));
});

test('weapon shop NPC purchases Dual Blade for Velvera and Gauntlet & Greaves for Lyra', () => {
  const base = { ...createInitialSaveData(), gold: 10000 };
  const withVelveraBlade = purchaseWeaponSkin(base, 'velvera', 'amethyst_crescent');
  assert.equal(withVelveraBlade.weapon.style, 'amethyst_crescent');
  assert.ok(withVelveraBlade.unlockedBladeStyles.includes('amethyst_crescent'));
  assert.ok(withVelveraBlade.gold < base.gold);

  const withLyraWeapon = purchaseWeaponSkin(withVelveraBlade, 'lyra', 'crimson_wraps');
  assert.equal(withLyraWeapon.lyraWeapon.style, 'crimson_wraps');
  assert.ok(withLyraWeapon.unlockedLyraWeapons.includes('crimson_wraps'));

  const lyraStats = computePlayerStats({ ...withLyraWeapon, selectedCharacter: 'lyra' });
  const defaultLyraStats = computePlayerStats({ ...base, selectedCharacter: 'lyra' });
  assert.ok(lyraStats.attack > defaultLyraStats.attack);
});

test('Orange Chest stage inventory holds max 5 distinct items, levels duplicates up to Lv.3 even at 5/5 full, and supports discard', () => {
  const save = createInitialSaveData();
  const fiveDistinct = [
    'boots_swift',
    'ring_crimson',
    'charm_crit',
    'cloak_vitality',
    'orb_frost_heart',
  ] as const;
  let inv = [] as ReturnType<typeof addRunInventoryItem>['next'];
  for (let i = 0; i < MAX_RUN_INVENTORY; i++) {
    const res = addRunInventoryItem(inv, fiveDistinct[i], `u_${i}`);
    assert.equal(res.added, true);
    assert.equal(res.newLevel, 1);
    inv = res.next;
  }
  assert.equal(inv.length, 5);

  // Adding a 6th DIFFERENT item fails bag capacity
  const overflow = addRunInventoryItem(inv, 'boots_double_jump', 'u_over');
  assert.equal(overflow.added, false);

  // Adding a DUPLICATE item already in the full 5/5 bag upgrades in-place (Lv.1 -> Lv.2 -> Lv.3 MAX)
  const upLv2 = addRunInventoryItem(inv, 'boots_swift', 'u_dup_2');
  assert.equal(upLv2.added, true);
  assert.equal(upLv2.upgraded, true);
  assert.equal(upLv2.newLevel, 2);
  assert.equal(upLv2.next.length, 5);

  const upLv3 = addRunInventoryItem(upLv2.next, 'boots_swift', 'u_dup_3');
  assert.equal(upLv3.added, true);
  assert.equal(upLv3.upgraded, true);
  assert.equal(upLv3.newLevel, MAX_RUN_ITEM_LEVEL);

  const capped = addRunInventoryItem(upLv3.next, 'boots_swift', 'u_dup_4');
  assert.equal(capped.added, false);
  assert.equal(capped.maxed, true);

  // Verify scaled bonuses reflect Lv.3 upgrades
  const lv1Swift = getRunItemScaledBonuses('boots_swift', 1);
  const lv3Swift = getRunItemScaledBonuses('boots_swift', 3);
  assert.ok(lv3Swift.moveSpeedBonus > lv1Swift.moveSpeedBonus * 2);

  // Discarding a slot allows picking up Double Jump Boots
  const trimmed = removeRunInventoryItem(upLv3.next, 'u_4');
  const withDoubleJump = addRunInventoryItem(trimmed, 'boots_double_jump', 'u_dj');
  assert.equal(withDoubleJump.added, true);
  assert.equal(withDoubleJump.next.length, 5);

  const bonuses = computeRunItemBonuses(withDoubleJump.next);
  assert.equal(bonuses.hasDoubleJump, true);
  assert.ok(bonuses.moveSpeedBonus > 0.2);

  const derived = computePlayerStats(save, withDoubleJump.next);
  assert.equal(derived.hasDoubleJump, true);
  assert.ok(derived.moveSpeedMult > computePlayerStats(save).moveSpeedMult);

  const rolled = rollOrangeChestItem([], () => 0.1);
  assert.equal(rolled.id, RUN_ITEMS.boots_double_jump.id);
});

test('bestiary completion reward requires target kills and prevents double claim', () => {
  const base = createInitialSaveData();
  const target = BESTIARY_ENTRIES[0].targetKills;
  assert.throws(() => claimBestiaryReward(base, 'goblin'));

  const completed = {
    ...base,
    bestiaryKills: { ...base.bestiaryKills, goblin: target },
  };
  const rewarded = claimBestiaryReward(completed, 'goblin');
  assert.equal(rewarded.gems, base.gems + BESTIARY_ENTRIES[0].rewardGems);
  assert.throws(() => claimBestiaryReward(rewarded, 'goblin'));
});

test('all 10 stage themes & weather vary by stage', () => {
  const motifs = new Set<string>();
  for (let s = 1; s <= 10; s++) {
    motifs.add(getStageTheme(s).motif);
  }
  assert.equal(motifs.size, 10);

  assert.equal(getStageWeather(1).type, 'violet_embers');
  assert.equal(getStageWeather(4).type, 'ash_mist');
  assert.equal(getStageWeather(6).type, 'spectral_fog');
  assert.equal(getStageWeather(8).type, 'amethyst_rain');
  assert.equal(getStageWeather(10).type, 'abyssal_storm');
});

test('weapon forging, passive skill tree, boss chest sub-skill, and combat math work accurately', () => {
  let save: SaveData = {
    ...createInitialSaveData(),
    selectedCharacter: 'velvera',
    gold: 5000,
    forgeShards: 200,
    skillEssence: 100,
  };
  save = forgeWeapon(save);
  save = forgeWeapon(save);
  assert.equal(save.weapon.forgeLevel, 2);
  assert.ok(save.unlockedBladeStyles.includes('amethyst_crescent'));

  assert.throws(() => upgradePassiveNode(save, 'twin_precision'));
  const stats = computePlayerStats(save);
  assert.ok(stats.attack > 30);

  const nonCritSlash = calculateSlashDamage(stats, 1.2, () => 0.99);
  const slash = calculateSlashDamage(stats, 1.2, () => 0.01);
  assert.equal(nonCritSlash.isCrit, false);
  assert.equal(slash.isCrit, true);
  assert.ok(slash.damage > nonCritSlash.damage);
  assert.ok(slash.damage < 1000);

  const chest = rollBossChestSkill([], () => 0.8);
  assert.ok(ALL_SUB_SKILL_IDS.includes(chest.skillId));
  assert.equal(chest.newLevel, 1);

  assert.equal(aabbOverlap({ x: 0, y: 0, w: 20, h: 20 }, { x: 10, y: 10, w: 20, h: 20 }), true);
  assert.equal(aabbOverlap({ x: 0, y: 0, w: 20, h: 20 }, { x: 25, y: 0, w: 20, h: 20 }), false);
});

test('Lv.1 character active skills and chest sub-skills deal modest damage and scale up to Lv.10', () => {
  const base = createInitialSaveData();
  const stats = computePlayerStats(base);

  const lv1Active = calculateSkillDamage(stats, 'void_tempest', 1, () => 0.99);
  const lv10Active = calculateSkillDamage(stats, 'void_tempest', 10, () => 0.99);
  assert.ok(lv1Active.damage <= Math.round(stats.attack * 1.15));
  assert.ok(lv10Active.damage >= Math.round(lv1Active.damage * 1.8));

  for (const subId of ALL_SUB_SKILL_IDS) {
    assert.ok(SUB_SKILLS[subId].basePower < 0.85);
    const lv1Sub = calculateSkillDamage(stats, subId, 1, () => 0.99);
    const lv5Sub = calculateSkillDamage(stats, subId, 5, () => 0.99);
    assert.ok(lv1Sub.damage <= stats.attack);
    assert.ok(lv5Sub.damage > lv1Sub.damage);
  }
});

test('Combo Chain system tracks consecutive skills, triggers buffs, and expires outside window', () => {
  const chain = createInitialComboChainState();

  const step1 = recordSkillChain(chain, 'blink', 10.0);
  assert.equal(step1.triggeredBuff, null);
  assert.deepEqual(step1.nextState.sequence, ['blink']);

  const step2 = recordSkillChain(step1.nextState, 'aoe', 11.2);
  assert.ok(step2.triggeredBuff);
  assert.equal(step2.triggeredBuff.name, 'Serbuan Kilat');
  assert.equal(step2.triggeredBuff.atkSpeedBonus, 0.112);

  const step3 = recordSkillChain(step2.nextState, 'fire', 12.5);
  assert.ok(step3.triggeredBuff);
  assert.equal(step3.triggeredBuff.name, 'Resonansi Tri-Skill');
  assert.equal(step3.triggeredBuff.damageBonus, 0.1);

  const thermal1 = recordSkillChain(createInitialComboChainState(), 'fire', 20.0);
  const thermal2 = recordSkillChain(thermal1.nextState, 'ice', 21.0);
  assert.equal(thermal2.triggeredBuff?.name, 'Kejutan Termal');

  const ticked = tickComboChain(thermal2.nextState, 2.0, 23.0);
  assert.equal(ticked.activeBuffName, 'Kejutan Termal');
  assert.ok(ticked.buffRemainingSec > 2.5);

  const expired = tickComboChain(ticked, 4.0, 20.0 + COMBO_CHAIN_WINDOW_SEC + 5.0);
  assert.equal(expired.activeBuffName, null);
  assert.equal(expired.sequence.length, 0);
  assert.equal(toComboChainHud(expired, 30.0).activeBuffName, null);
});

test('Lyra character has faster martial stats, dedicated active skill pool, and Lyra gacha banner works', () => {
  const base = createInitialSaveData();
  const velveraStats = computePlayerStats(base);
  const lyraSave = { ...base, selectedCharacter: 'lyra' as const };
  const lyraStats = computePlayerStats(lyraSave);

  // Lyra Iron Body permanent passive grants +20% Max HP (100 -> 120)
  assert.equal(lyraStats.maxHp, 120);
  assert.ok(lyraStats.attackSpeedMult > velveraStats.attackSpeedMult);
  assert.ok(lyraStats.moveSpeedMult > velveraStats.moveSpeedMult);
  assert.ok(lyraStats.critChance > velveraStats.critChance);

  const lyraSkills = getCharacterActiveSkills('lyra');
  assert.deepEqual(lyraSkills, [
    'lyra_fist_rush',
    'lyra_cyclone_kick',
    'lyra_aura_overdrive',
    'lyra_earthshaker_slam',
    'lyra_phoenix_uppercut',
  ]);

  // Roll index 2 (2.5 / 6 = 0.416) selects Lyra from unified ALL_SSR_HERO_POOL
  const nearPity = { ...lyraSave, gems: 1000, pityCount: HARD_PITY_LIMIT - 1 };
  const firstPull = performSinglePull(nearPity, {
    rng: () => 2.5 / 6,
    now: 2000,
  });
  assert.equal(firstPull.record.rarity, 'SSR');
  assert.equal(firstPull.record.itemId, 'char_lyra_ssr');
  assert.equal(firstPull.record.isDuplicate, false);
  assert.equal(firstPull.nextSave.lyraUnlocked, true);
  assert.equal(firstPull.nextSave.lyraAwakening, 0);
  assert.equal(firstPull.nextSave.pityCount, 0);

  const dupPull = performSinglePull(
    { ...firstPull.nextSave, pityCount: HARD_PITY_LIMIT - 1 },
    { rng: () => 2.5 / 6, now: 2100 }
  );
  assert.equal(dupPull.record.isDuplicate, true);
  assert.equal(dupPull.nextSave.lyraAwakening, 1);
});

test('all 10 stage bosses, per-stage BGM labels, keybindings, and non-persistent sub-skills match specification', () => {
  assert.deepEqual(STAGE_BOSS_NAMES, [
    'Slime King',
    'Goblin King',
    'Black Knight',
    'Laba-Laba & Kelelawar Mata Satu',
    'Mermaid Queen',
    'Manusia Ular',
    'Lizar',
    'Golem',
    'Naga',
    'GOD',
  ]);
  assert.equal(STAGE_BGM_NAMES.length, 10);
  assert.equal(new Set(STAGE_BGM_NAMES).size, 10);

  const initial = createInitialSaveData();
  assert.equal(initial.selectedCharacter, 'velvera');
  assert.equal(initial.velveraUnlocked, true);
  assert.equal(initial.lunaUnlocked, false);
  assert.equal(initial.lyraUnlocked, false);
  assert.equal(initial.witchUnlocked, false);
  assert.deepEqual(initial.audioSettings, {
    masterVolume: 80,
    bgmVolume: 70,
    sfxVolume: 85,
    muted: false,
  });
  assert.deepEqual(initial.keybindings, DEFAULT_KEYBINDINGS);
  assert.equal('subSkill1' in initial.keybindings, false);
  assert.equal('subSkill2' in initial.keybindings, false);
  assert.equal('equippedSubSkills' in initial, false);
  assert.equal('subSkillLevels' in initial, false);
  persistSaveData(initial);
  assert.equal(hasExistingSaveData(), false);
});

test('Luna (hooded scythe) and Seraphina (witch) have 5 dedicated skills, weapons, forge unlocks, and gacha unlock banners', () => {
  const base = createInitialSaveData();
  assert.deepEqual(getCharacterActiveSkills('luna'), [
    'luna_soul_harvest',
    'luna_umbral_rush',
    'luna_lunar_eclipse',
    'luna_phantom_scythe',
    'luna_abyssal_execution',
  ]);
  assert.deepEqual(getCharacterActiveSkills('witch'), [
    'witch_raven_arcana',
    'witch_starfall_meteor',
    'witch_void_vortex',
    'witch_arcane_lightning',
    'witch_chrono_nova',
  ]);

  const rich = {
    ...base,
    gems: 5000,
    gold: 20000,
    forgeShards: 120,
    skillEssence: 200,
  };

  // Luna scythe shop purchase & forge unlock
  const lunaBought = purchaseWeaponSkin(rich, 'luna', 'astral_eclipse_scythe');
  assert.equal(lunaBought.lunaWeapon.style, 'astral_eclipse_scythe');
  assert.ok(lunaBought.unlockedLunaWeapons.includes('astral_eclipse_scythe'));

  let lunaForged: SaveData = { ...rich, selectedCharacter: 'luna' };
  lunaForged = forgeWeapon(lunaForged);
  lunaForged = forgeWeapon(lunaForged);
  assert.equal(lunaForged.lunaWeapon.forgeLevel, 2);
  assert.ok(lunaForged.unlockedLunaWeapons.includes('crimson_reaper_scythe'));

  // Witch staff shop purchase & forge unlock
  const witchBought = purchaseWeaponSkin(rich, 'witch', 'amethyst_lantern_rod');
  assert.equal(witchBought.witchWeapon.style, 'amethyst_lantern_rod');
  assert.ok(witchBought.unlockedWitchWeapons.includes('amethyst_lantern_rod'));

  let witchForged: SaveData = { ...rich, selectedCharacter: 'witch' };
  witchForged = forgeWeapon(witchForged);
  witchForged = forgeWeapon(witchForged);
  assert.equal(witchForged.witchWeapon.forgeLevel, 2);
  assert.ok(witchForged.unlockedWitchWeapons.includes('amethyst_lantern_rod'));

  // Unified gacha SSR pool unlocks Luna (idx 1) and Witch/Seraphina (idx 3), then increments Awakening on duplicates
  const nearPityLuna = { ...rich, pityCount: HARD_PITY_LIMIT - 1 };
  const lunaPull = performSinglePull(nearPityLuna, {
    rng: () => 1.5 / 6,
    now: 3000,
  });
  assert.equal(lunaPull.record.rarity, 'SSR');
  assert.equal(lunaPull.record.itemId, 'char_luna_ssr');
  assert.equal(lunaPull.record.isDuplicate, false);
  assert.equal(lunaPull.nextSave.lunaUnlocked, true);
  assert.equal(lunaPull.nextSave.lunaAwakening, 0);

  const lunaDup = performSinglePull(
    { ...lunaPull.nextSave, pityCount: HARD_PITY_LIMIT - 1 },
    { rng: () => 1.5 / 6, now: 3100 }
  );
  assert.equal(lunaDup.record.isDuplicate, true);
  assert.equal(lunaDup.nextSave.lunaAwakening, 1);

  const nearPityWitch = { ...rich, pityCount: HARD_PITY_LIMIT - 1 };
  const witchPull = performSinglePull(nearPityWitch, {
    rng: () => 3.5 / 6,
    now: 4000,
  });
  assert.equal(witchPull.record.rarity, 'SSR');
  assert.equal(witchPull.record.itemId, 'char_witch_ssr');
  assert.equal(witchPull.record.isDuplicate, false);
  assert.equal(witchPull.nextSave.witchUnlocked, true);
  assert.equal(witchPull.nextSave.witchAwakening, 0);
});

test('supply chest offer returns 4 choices (1 heal 1%-45% + 3 distinct items), boss bar has 5 layers, sub-skill cap is 4, and dummy resets at 8s', () => {
  const offer = rollDungeonChestOffer([], 200, () => 0.5);
  assert.equal(offer.length, 4);
  const heals = offer.filter((o) => o.kind === 'heal');
  const items = offer.filter((o) => o.kind === 'item');
  assert.equal(heals.length, 1);
  assert.equal(items.length, 3);
  assert.ok((heals[0].healPct ?? 0) >= 0.004 && (heals[0].healPct ?? 0) <= 0.18);
  assert.equal(new Set(items.map((i) => i.itemDef?.id)).size, 3);

  // Strictly 5-layer Boss HP bar calculations
  assert.deepEqual(computeBossBarState(500, 500, 5), {
    hp: 500,
    maxHp: 500,
    barHp: 100,
    barMaxHp: 100,
    barsRemaining: 5,
    totalBars: 5,
  });
  assert.deepEqual(computeBossBarState(401, 500, 5), {
    hp: 401,
    maxHp: 500,
    barHp: 1,
    barMaxHp: 100,
    barsRemaining: 5,
    totalBars: 5,
  });
  assert.deepEqual(computeBossBarState(400, 500, 5), {
    hp: 400,
    maxHp: 500,
    barHp: 100,
    barMaxHp: 100,
    barsRemaining: 4,
    totalBars: 5,
  });
  assert.deepEqual(computeBossBarState(50, 500, 5), {
    hp: 50,
    maxHp: 500,
    barHp: 50,
    barMaxHp: 100,
    barsRemaining: 1,
    totalBars: 5,
  });
  assert.deepEqual(computeBossBarState(0, 500, 5), {
    hp: 0,
    maxHp: 500,
    barHp: 0,
    barMaxHp: 100,
    barsRemaining: 0,
    totalBars: 5,
  });

  // Sub-skill cap of 4 slots (max Lv.3): duplicate sub-skills upgrade in-place even when 4/4 full, unequipped triggers swap
  assert.equal(MAX_RUN_SUB_SKILLS, 4);
  assert.equal(MAX_SUB_SKILL_LEVEL, 3);
  const fullFourSubs = [
    { id: 'sub_fireball' as const, level: 1 },
    { id: 'sub_icearrow' as const, level: 1 },
    { id: 'sub_poison' as const, level: 1 },
    { id: 'sub_lightning' as const, level: 1 },
  ];
  const rolledFromFull = rollBossChestSkill(fullFourSubs, () => 0.25);
  assert.ok(fullFourSubs.some((s) => s.id === rolledFromFull.skillId));
  assert.equal(rolledFromFull.autoEquipped, false);
  assert.equal(rolledFromFull.newLevel, 2);

  // Rolling a duplicate (index 0: sub_fireball) upgrades in-place without needing swap
  const tombDupFromFull = rollTombActiveSkill(fullFourSubs, () => 0.0);
  assert.equal(tombDupFromFull.needsSwap, false);
  assert.equal(tombDupFromFull.skillId, 'sub_fireball');
  assert.equal(tombDupFromFull.newLevel, 2);

  // Rolling an unequipped sub-skill when 4/4 full still triggers swap
  const tombNewFromFull = rollTombActiveSkill(fullFourSubs, () => 0.95);
  assert.equal(tombNewFromFull.needsSwap, true);
  assert.equal(tombNewFromFull.autoEquipped, false);
  assert.equal(fullFourSubs.some((s) => s.id === tombNewFromFull.skillId), false);
  const swappedSubs = replaceRunSubSkill(fullFourSubs, 2, tombNewFromFull.skillId, tombNewFromFull.newLevel);
  assert.equal(swappedSubs.length, 4);
  assert.equal(swappedSubs[2].id, tombNewFromFull.skillId);

  // 8-second Orang Sawah idle reset
  assert.equal(shouldResetDummyMetrics(-1, 20), false);
  assert.equal(shouldResetDummyMetrics(10, 17.9), false);
  assert.equal(shouldResetDummyMetrics(10, 18), true);

  // Default language & 9-button mobile layout config (no manual attack button)
  const save = createInitialSaveData();
  assert.equal(save.language, 'id');
  assert.deepEqual(save.mobileControls, DEFAULT_MOBILE_CONTROLS);
  assert.equal(DEFAULT_MOBILE_CONTROLS.skillsOffsetX, 0);
  assert.equal(DEFAULT_MOBILE_CONTROLS.dpadOffsetX, 0);
  assert.equal(DEFAULT_MOBILE_CONTROLS.actionOffsetX, 0);
  assert.equal(ALL_MOBILE_BUTTON_IDS.length, 9);
  assert.equal((ALL_MOBILE_BUTTON_IDS as string[]).includes('attack'), false);
  assert.deepEqual(Object.keys(DEFAULT_MOBILE_CONTROLS.buttons).sort(), [...ALL_MOBILE_BUTTON_IDS].sort());
});

test('SkillVfxPool tracks player sustain/drain endpoints, wraps ring buffer, and expires cleanly', () => {
  const vfx = new SkillVfxPool(3);
  vfx.spawn({
    kind: 'drain_tendril',
    x: 400,
    y: 300,
    tx: 100,
    ty: 300,
    facing: 1,
    radius: 40,
    angle: 0,
    maxLife: 0.5,
    color: '#C026D3',
    coreColor: '#E9D5FF',
    accentColor: '#4ADE80',
    orbitCount: 3,
    followPlayer: false,
    trackTargetToPlayer: true,
  });
  vfx.spawn({
    kind: 'sustain_pulse',
    x: 100,
    y: 300,
    tx: 100,
    ty: 300,
    facing: 1,
    radius: 56,
    angle: 0,
    maxLife: 0.8,
    color: '#A855F7',
    coreColor: '#F0FDF4',
    accentColor: '#4ADE80',
    orbitCount: 4,
    followPlayer: true,
    trackTargetToPlayer: false,
  });

  vfx.update(0.2, 220, 280);
  assert.equal(vfx.items[0].active, true);
  assert.equal(vfx.items[0].x, 400); // source stays at enemy
  assert.equal(vfx.items[0].tx, 220); // drain target tracks moving player
  assert.equal(vfx.items[0].ty, 280);

  assert.equal(vfx.items[1].active, true);
  assert.equal(vfx.items[1].x, 220); // sustain pulse follows player
  assert.equal(vfx.items[1].y, 280);

  // Advance past drain expiry
  vfx.update(0.35, 260, 280);
  assert.equal(vfx.items[0].active, false);
  assert.equal(vfx.items[1].active, true);

  // Ring buffer wraps cleanly without allocating
  for (let i = 0; i < 4; i++) {
    vfx.spawn({
      kind: 'eclipse_dome',
      x: 500 + i * 10,
      y: 300,
      tx: 500,
      ty: 300,
      facing: 1,
      radius: 170,
      angle: 0,
      maxLife: 0.6,
      color: '#818CF8',
      coreColor: '#E0F2FE',
      accentColor: '#38BDF8',
      orbitCount: 8,
      followPlayer: false,
      trackTargetToPlayer: false,
    });
  }
  assert.equal(vfx.items.length, 3);
  vfx.clear();
  assert.equal(vfx.items.some((item) => item.active), false);
});

test('Sanctum menu scopes strictly separate Character, Gacha, Events, Daily, and Enchant Weapon flows', () => {
  const charNav = getSanctumNavForScope('character');
  assert.deepEqual(charNav.primaryTabs, ['skills', 'weapon']);
  assert.equal(charNav.sideTab, null);
  assert.equal(charNav.primaryTabs.includes('gacha'), false);
  assert.equal(charNav.primaryTabs.includes('daily'), false);
  assert.equal(charNav.primaryTabs.includes('events'), false);
  assert.equal(charNav.primaryTabs.includes('bestiary'), false);

  const gachaNav = getSanctumNavForScope('gacha');
  assert.deepEqual(gachaNav.primaryTabs, ['gacha']);
  assert.equal(gachaNav.sideTab, null);
  assert.equal(gachaNav.primaryTabs.includes('skills'), false);
  assert.equal(gachaNav.primaryTabs.includes('weapon'), false);
  assert.equal(gachaNav.primaryTabs.includes('daily'), false);
  assert.equal(gachaNav.primaryTabs.includes('bestiary'), false);

  const eventsNav = getSanctumNavForScope('events');
  assert.deepEqual(eventsNav.primaryTabs, ['events']);
  assert.equal(eventsNav.sideTab, null);

  const dailyNav = getSanctumNavForScope('daily');
  assert.deepEqual(dailyNav.primaryTabs, ['daily']);
  assert.equal(dailyNav.sideTab, null);

  const weaponNav = getSanctumNavForScope('weapon');
  assert.deepEqual(weaponNav.primaryTabs, ['weapon']);
  assert.equal(weaponNav.sideTab, null);

  assert.equal(getScopeForSanctumTab('skills'), 'character');
  assert.equal(getScopeForSanctumTab('events'), 'events');
  assert.equal(getScopeForSanctumTab('gacha'), 'gacha');
  assert.equal(getScopeForSanctumTab('daily'), 'daily');
  assert.equal(getScopeForSanctumTab('weapon'), 'weapon');
});

test('SkillVfxPool updates Luna cast activation effects (inward_motes, launch_flash, cast_eclipse_ring)', () => {
  const vfx = new SkillVfxPool(6);
  vfx.spawn({
    kind: 'inward_motes',
    x: 100,
    y: 200,
    tx: 100,
    ty: 200,
    facing: 1,
    radius: 74,
    angle: 0,
    maxLife: 0.32,
    color: '#9333EA',
    coreColor: '#F5D0FE',
    accentColor: '#4ADE80',
    orbitCount: 8,
    followPlayer: true,
    trackTargetToPlayer: false,
  });
  vfx.spawn({
    kind: 'launch_flash',
    x: 100,
    y: 200,
    tx: 100,
    ty: 200,
    facing: 1,
    radius: 52,
    angle: 0,
    maxLife: 0.22,
    color: '#38BDF8',
    coreColor: '#E0F2FE',
    accentColor: '#A855F7',
    orbitCount: 4,
    followPlayer: false,
    trackTargetToPlayer: false,
  });
  vfx.spawn({
    kind: 'cast_eclipse_ring',
    x: 134,
    y: 192,
    tx: 134,
    ty: 192,
    facing: 1,
    radius: 86,
    angle: 0,
    maxLife: 0.22,
    color: '#818CF8',
    coreColor: '#E0F2FE',
    accentColor: '#38BDF8',
    orbitCount: 8,
    followPlayer: false,
    trackTargetToPlayer: false,
  });

  vfx.update(0.1, 150, 200);
  assert.equal(vfx.items[0].active, true);
  assert.equal(vfx.items[0].x, 150); // inward_motes follows caster
  assert.equal(vfx.items[1].active, true);
  assert.equal(vfx.items[1].x, 100); // launch_flash stays at dash origin
  assert.equal(vfx.items[2].active, true);

  vfx.update(0.25, 180, 200);
  assert.equal(vfx.items[0].active, false);
  assert.equal(vfx.items[1].active, false);
  assert.equal(vfx.items[2].active, false);
});

test('all 50 dungeon stage layouts have distinct multi-tier architecture, valid jump reachability, and scaled Lv.3 sub-skills', () => {
  const templates = new Set<string>();
  for (let stage = 1; stage <= 10; stage++) {
    for (let subStage = 1; subStage <= 5; subStage++) {
      const layout = getStageLayout(stage, subStage);
      const check = validateStageLayout(layout);
      assert.equal(check.valid, true, `Layout ${stage}-${subStage} invalid: ${check.errors.join(', ')}`);
      templates.add(layout.templateId);

      // Verify terrain lookup matches segments across edges
      const midY = getTerrainYFromSegments(layout.floorSegments, layout.worldW * 0.5);
      assert.ok(midY >= 600 && midY <= 860);
    }
  }
  // Distinct non-boss and boss templates exist across consecutive stages
  assert.ok(templates.size >= 8);
  assert.notEqual(getStageLayout(1, 1).templateId, getStageLayout(1, 2).templateId);
  assert.notEqual(getStageLayout(1, 2).templateId, getStageLayout(1, 3).templateId);
  assert.notEqual(getStageLayout(1, 1).templateId, getStageLayout(2, 1).templateId);

  // Scaled sub-skills strengthen cooldown, range, and damage from Lv.1 to Lv.3 MAX
  const lv1 = getSubSkillScaledStats('sub_fireball', 1);
  const lv2 = getSubSkillScaledStats('sub_fireball', 2);
  const lv3 = getSubSkillScaledStats('sub_fireball', 3);
  assert.ok(lv2.cooldown < lv1.cooldown && lv3.cooldown < lv2.cooldown);
  assert.ok(lv2.range > lv1.range && lv3.range > lv2.range);
  assert.ok(lv2.damageMult > lv1.damageMult && lv3.damageMult > lv2.damageMult);

  // Supply chest offer marks held < Lv.3 items as upgrades and hides Lv.3 MAX items
  const maxedAndOwned = [
    { uid: 'a', id: 'boots_swift' as const, level: 3 },
    { uid: 'b', id: 'ring_crimson' as const, level: 1 },
  ];
  const offer = rollDungeonChestOffer(maxedAndOwned, 120, () => 0.4);
  assert.equal(offer.length, 4);
  assert.equal(offer.some((o) => o.itemId === 'boots_swift'), false);
});

test('combo timer percentage depletes proportionally and lobby/enchant rooms expand with merchant relocated left-facing in enchant', () => {
  assert.equal(computeComboTimerPct(0, 2.0), 0);
  assert.equal(computeComboTimerPct(5, 0), 0);
  assert.equal(computeComboTimerPct(5, COMBO_DECAY_WINDOW_SEC), 1);
  assert.equal(computeComboTimerPct(5, COMBO_DECAY_WINDOW_SEC * 0.5), 0.5);
  assert.equal(computeComboTimerPct(12, COMBO_DECAY_WINDOW_SEC + 1), 1);

  assert.equal(getLobbyRoomWidth('main'), LOBBY_MAIN_W);
  assert.equal(getLobbyRoomWidth('exterior'), LOBBY_EXTERIOR_W);
  assert.equal(getLobbyRoomWidth('enchant'), LOBBY_ENCHANT_W);
  assert.ok(LOBBY_MAIN_W >= 2400);
  assert.ok(LOBBY_EXTERIOR_W >= 2000);
  assert.ok(LOBBY_ENCHANT_W >= 2200);

  const mainProps = getLobbyRoomProps('main', 'id');
  assert.equal(mainProps.some((p) => p.kind === 'weapon_shop'), false);
  assert.equal(mainProps.some((p) => p.kind === 'temple_exit'), false);
  assert.equal(mainProps.some((p) => p.kind === 'gacha_statue'), true);
  assert.equal(mainProps.some((p) => p.kind === 'training_dummy'), true);
  assert.equal(mainProps.some((p) => p.kind === 'stage_portal'), true);
  assert.equal(mainProps.some((p) => p.kind === 'enchant_portal'), true);
  assert.deepEqual(getLobbyRoomProps('exterior', 'id'), []);

  const gacha = mainProps.find((p) => p.kind === 'gacha_statue')!;
  const enchantPortal = mainProps.find((p) => p.kind === 'enchant_portal')!;
  assert.ok(enchantPortal.x > 1400);
  assert.ok(gacha.x > enchantPortal.x);
  assert.ok(gacha.x - enchantPortal.x >= 250);

  // Seamless Interior <-> Exterior 1 <-> Exterior 2 <-> Exterior 3 <-> Exterior 4 boundary transitions
  assert.equal(resolveLobbyBoundaryTransition('main', 120, 48, -1), null);
  assert.equal(resolveLobbyBoundaryTransition('main', 20, 48, 1), null);
  assert.deepEqual(resolveLobbyBoundaryTransition('main', 24, 48, -1), {
    targetRoom: 'exterior',
    spawnSide: 'right',
  });
  assert.equal(getLobbyRoomSpawnX('exterior', 'right', 48), LOBBY_EXTERIOR_W - 48 - 110);
  assert.equal(getLobbyRoomSpawnFacing('exterior', 'right'), -1);

  assert.equal(resolveLobbyBoundaryTransition('exterior', LOBBY_EXTERIOR_W - 140, 48, 1), null);
  assert.deepEqual(resolveLobbyBoundaryTransition('exterior', LOBBY_EXTERIOR_W - 70, 48, 1), {
    targetRoom: 'main',
    spawnSide: 'left',
  });
  assert.equal(getLobbyRoomSpawnX('main', 'left', 48), 110);
  assert.equal(getLobbyRoomSpawnFacing('main', 'left'), 1);

  const chain: Array<['exterior' | 'exterior2' | 'exterior3', 'exterior2' | 'exterior3' | 'exterior4']> = [
    ['exterior', 'exterior2'],
    ['exterior2', 'exterior3'],
    ['exterior3', 'exterior4'],
  ];
  for (const [eastRoom, westRoom] of chain) {
    assert.equal(getLobbyRoomWidth(westRoom), LOBBY_EXTERIOR_W);
    if (westRoom === 'exterior4') {
      assert.equal(getLobbyRoomProps(westRoom, 'id')[0]?.kind, 'kingdom_portal');
    } else {
      assert.deepEqual(getLobbyRoomProps(westRoom, 'id'), []);
    }
    assert.deepEqual(resolveLobbyBoundaryTransition(eastRoom, 24, 48, -1), {
      targetRoom: westRoom,
      spawnSide: 'right',
    });
    const westSpawnX = getLobbyRoomSpawnX(westRoom, 'right', 48);
    // Spawning inside westRoom must never immediately trigger returning right
    assert.equal(resolveLobbyBoundaryTransition(westRoom, westSpawnX, 48, 1), null);
    assert.deepEqual(resolveLobbyBoundaryTransition(westRoom, LOBBY_EXTERIOR_W - 70, 48, 1), {
      targetRoom: eastRoom,
      spawnSide: 'left',
    });
    const eastSpawnX = getLobbyRoomSpawnX(eastRoom, 'left', 48);
    assert.equal(resolveLobbyBoundaryTransition(eastRoom, eastSpawnX, 48, -1), null);
  }
  // Outermost room ('exterior4') stops safely at far-left edge
  assert.equal(resolveLobbyBoundaryTransition('exterior4', 10, 48, -1), null);

  const enchantProps = getLobbyRoomProps('enchant', 'id');
  const merchant = enchantProps.find((p) => p.kind === 'weapon_shop');
  const altar = enchantProps.find((p) => p.kind === 'enchant_altar');
  assert.ok(merchant);
  assert.ok(altar);
  assert.equal(merchant.facing, -1); // Faces left toward room center & altar
  assert.ok(merchant.x > altar.x);
  assert.equal(enchantProps.length, 4);
  assert.deepEqual(
    enchantProps.map((p) => p.kind),
    ['return_portal', 'enchant_altar', 'weapon_shop', 'training_dummy']
  );
  assert.equal(enchantProps.every((p) => p.y === LOBBY_GROUND_Y), true);
});

test('critical combo milestone triggers strictly on multiples of 50 and sub-skill VFX scales across Lv.1-Lv.3', () => {
  assert.equal(CRITICAL_COMBO_INTERVAL, 50);
  assert.equal(isCriticalComboMilestone(0, 1), false);
  assert.equal(isCriticalComboMilestone(48, 49), false);
  assert.equal(isCriticalComboMilestone(49, 50), true);
  assert.equal(isCriticalComboMilestone(50, 50), false);
  assert.equal(isCriticalComboMilestone(50, 51), false);
  assert.equal(isCriticalComboMilestone(98, 100), true);
  assert.equal(isCriticalComboMilestone(149, 150), true);
  assert.equal(isCriticalComboMilestone(200, 199), false);

  const lv1 = getSubSkillVfxScale(1);
  const lv2 = getSubSkillVfxScale(2);
  const lv3 = getSubSkillVfxScale(3);
  assert.equal(lv1.radiusMult, 1);
  assert.ok(lv2.radiusMult > lv1.radiusMult);
  assert.ok(lv3.radiusMult > lv2.radiusMult);
  assert.ok(lv2.streakCount >= lv1.streakCount);
  assert.ok(lv3.streakCount > lv1.streakCount);
  assert.ok(lv3.auraAlpha > lv1.auraAlpha);
  assert.deepEqual(getSubSkillVfxScale(99), lv3);
});

test('Lv.1 basic attack deals tens-to-hundreds damage across all characters while 10,000 mob HP and 99,999 boss HP stay balanced', () => {
  assert.equal(NORMAL_MONSTER_BASE_HP, 10000);
  assert.equal(BOSS_MAX_HP, 99999);
  assert.equal(FIVE_CHEST_PROBABILITY, 0.3);
  assert.ok(COMBAT_DAMAGE_SCALE >= 40);
  assert.ok(BASIC_ATTACK_DAMAGE_RATIO > 0 && BASIC_ATTACK_DAMAGE_RATIO < 0.2);

  const base = createInitialSaveData();
  const heroes = ['velvera', 'luna', 'lyra', 'witch'] as const;
  const step1NormByHero: Record<(typeof heroes)[number], number> = {
    velvera: 0,
    luna: 0,
    lyra: 0,
    witch: 0,
  };

  for (const hero of heroes) {
    const heroSave = {
      ...base,
      selectedCharacter: hero,
    };
    const stats = computePlayerStats(heroSave);
    assert.equal(stats.maxHp, hero === 'lyra' ? 120 : 100);

    for (const step of [1, 2, 3]) {
      const mult = getBasicAttackComboMultiplier(hero, step);
      const norm = calculateSlashDamage(stats, mult, () => 0.5, 1, hero);
      const crit = calculateSlashDamage(stats, mult, () => 0.0, 1, hero);
      assert.equal(norm.isCrit, false);
      assert.equal(crit.isCrit, true);
      assert.ok(
        norm.damage >= 35 && norm.damage < 1000,
        `${hero} Lv.1 step ${step} normal damage ${norm.damage} must stay in tens-hundreds`
      );
      assert.ok(
        crit.damage >= 50 && crit.damage < 1000,
        `${hero} Lv.1 step ${step} crit damage ${crit.damage} must stay in tens-hundreds (<1000)`
      );
      assert.ok(crit.damage > norm.damage);
      if (step === 1) step1NormByHero[hero] = norm.damage;
    }
  }

  // Character identity inside tens-hundreds range: fast Lyra < Velvera < heavy Luna
  assert.ok(step1NormByHero.lyra < 100, `Lyra step 1 (${step1NormByHero.lyra}) should start in tens`);
  assert.ok(step1NormByHero.lyra < step1NormByHero.velvera);
  assert.ok(step1NormByHero.velvera < step1NormByHero.luna);

  // Gradual Lv.1 -> Lv.50 curve without abrupt spikes
  let prevDamage = step1NormByHero.velvera;
  for (let lv = 2; lv <= 50; lv++) {
    const lvStats = computePlayerStats({ ...base, characterLevel: lv });
    const lvDamage = calculateSlashDamage(
      lvStats,
      getBasicAttackComboMultiplier('velvera', 1),
      () => 0.5,
      1,
      'velvera'
    ).damage;
    assert.ok(lvDamage >= prevDamage, `Lv.${lv} basic damage must not decrease`);
    assert.ok(lvDamage - prevDamage <= 15, `Lv.${lv} step growth (${lvDamage - prevDamage}) must remain gradual`);
    prevDamage = lvDamage;
  }

  // White Cat Merchant spawns every 3 rooms (1-3, 2-1, 2-4, 3-2, ...) instead of locked to Stage 3
  assert.equal(shouldSpawnCatMerchant(1, 1), false);
  assert.equal(shouldSpawnCatMerchant(1, 2), false);
  assert.equal(shouldSpawnCatMerchant(1, 3), true);
  assert.equal(shouldSpawnCatMerchant(2, 1), true);
  assert.equal(shouldSpawnCatMerchant(2, 4), true);
  assert.equal(shouldSpawnCatMerchant(3, 1), false);
  assert.equal(shouldSpawnCatMerchant(3, 2), true);

  const bossBars = computeBossBarState(99999, BOSS_MAX_HP, 5);
  assert.equal(bossBars.barsRemaining, 5);
  assert.equal(bossBars.hp, 99999);

  // Verify 30% probability of 5 chests
  assert.equal(rollSupplyChestCount(5, () => 0.1), 5);
  assert.equal(rollSupplyChestCount(5, () => 0.29), 5);
  const nonFive = rollSupplyChestCount(5, () => 0.5);
  assert.ok(nonFive === 3 || nonFive === 4);

  // Verify grounded lower portal spots and cat merchant spot across all layouts
  for (let stage = 1; stage <= 10; stage++) {
    for (let sub = 1; sub <= 5; sub++) {
      const layout = getStageLayout(stage, sub);
      assert.ok(layout.lowerPortalSpots.length >= 2);
      assert.ok(layout.catMerchantSpot.x > 100 && layout.catMerchantSpot.y > 500);
    }
  }
});

test('23 sub-skills, 17 run items, 8 Item + Sub-Skill combos, Silver drops, and White Cat shop offers work coherently', () => {
  assert.equal(ALL_SUB_SKILL_IDS.length, 23);
  assert.equal(ALL_RUN_ITEM_IDS.length, 17);
  assert.equal(ITEM_SUBSKILL_COMBOS.length, 8);

  for (const id of ALL_SUB_SKILL_IDS) {
    assert.ok(SUB_SKILLS[id], `Missing sub-skill definition: ${id}`);
    assert.ok(SUB_SKILLS[id].basePower < 0.85);
  }
  for (const id of ALL_RUN_ITEM_IDS) {
    assert.ok(RUN_ITEMS[id], `Missing run item definition: ${id}`);
  }

  const inv = [{ uid: 'i1', id: 'amulet_arcane' as const, level: 1 }];
  const subs = [{ id: 'sub_violet_thunder' as const, level: 2 }];
  const combos = computeItemSubSkillCombos(inv, subs);
  const active = combos.filter((c) => c.active);
  assert.equal(active.length, 1);
  assert.equal(active[0].def.id, 'combo_arcane_thunder');

  const bonus = computeItemSubSkillComboBonuses(inv, subs);
  assert.ok(bonus.skillDmgPct > 0.08);

  const save = createInitialSaveData();
  const baseStats = computePlayerStats(save, inv, undefined, []);
  const comboStats = computePlayerStats(save, inv, undefined, subs);
  assert.ok(comboStats.attack > baseStats.attack);
  assert.ok(comboStats.skillDamageMult > baseStats.skillDamageMult);

  assert.ok(computeMonsterSilverDrop('goblin', 1) > 0);
  assert.ok(computeMonsterSilverDrop('boss', 3) > computeMonsterSilverDrop('goblin', 3));

  const offers = generateCatMerchantOffers(3, inv, subs, () => 0.37);
  assert.equal(offers.length, 4);
  assert.equal(offers.filter((o) => o.kind === 'item').length, 2);
  assert.equal(offers.filter((o) => o.kind === 'sub_skill').length, 2);
  assert.ok(offers.every((o) => o.priceSilver > 0));
});

test('ATK_PER_CHAR_LEVEL scales attack by +1 per level, Daily Quests track & reset cleanly, and locked heroes fall back to Velvera', () => {
  assert.equal(ATK_PER_CHAR_LEVEL, 1);
  const base = createInitialSaveData();
  const baseStats = computePlayerStats(base);
  const lv2 = upgradeCharacterLevel({ ...base, gold: 1000, skillEssence: 100 });
  const lv2Stats = computePlayerStats(lv2);
  const deltaAtk = lv2Stats.attack - baseStats.attack;
  // Velvera has permanent +15% Base ATK passive (Vengeful Spirit), while Luna has 0% Base ATK passive
  assert.ok(Math.abs(deltaAtk - ATK_PER_CHAR_LEVEL * 1.15 * COMBAT_DAMAGE_SCALE) <= 1.5);
  const lunaBase = computePlayerStats({ ...base, selectedCharacter: 'luna', lunaUnlocked: true });
  const lunaLv2 = upgradeCharacterLevel({ ...base, selectedCharacter: 'luna', lunaUnlocked: true, gold: 1000, skillEssence: 100 });
  const lunaDelta = computePlayerStats(lunaLv2).attack - lunaBase.attack;
  assert.ok(Math.abs(lunaDelta - ATK_PER_CHAR_LEVEL * COMBAT_DAMAGE_SCALE) <= 1);

  // Hero unlock gating check
  assert.equal(isCharacterUnlocked(base, 'velvera'), true);
  assert.equal(isCharacterUnlocked(base, 'luna'), false);
  assert.equal(isCharacterUnlocked(base, 'lyra'), false);
  assert.equal(isCharacterUnlocked(base, 'witch'), false);
  const loaded = loadSaveData();
  assert.equal(loaded.selectedCharacter, 'velvera');

  // 5 active skills per hero across all 4 heroes
  for (const hero of ['velvera', 'luna', 'lyra', 'witch'] as const) {
    assert.equal(getCharacterActiveSkills(hero).length, 5);
  }

  // Daily quests tracking, claim, double-claim protection & daily date reset
  const day1 = '2026-11-26';
  let progressed = trackDailyQuestProgress(base, 'kills', 20, day1);
  progressed = trackDailyQuestProgress(progressed, 'pulls', 1, day1);
  assert.equal(getClaimableDailyQuestCount(progressed, day1), 2);

  const killQuest = DAILY_QUESTS.find((q) => q.metric === 'kills')!;
  const claimed = claimDailyQuestReward(progressed, killQuest.id, day1);
  assert.equal(claimed.nextSave.gems, progressed.gems + killQuest.rewardGems);
  assert.equal(getClaimableDailyQuestCount(claimed.nextSave, day1), 1);
  assert.throws(() => claimDailyQuestReward(claimed.nextSave, killQuest.id, day1));

  // New date resets daily quest progress and claimed IDs
  const day2 = '2026-11-27';
  const resetDay2 = syncDailyQuestDate(claimed.nextSave, day2);
  assert.equal(resetDay2.dailyQuests.dateKey, day2);
  assert.equal(resetDay2.dailyQuests.progress.kills, 0);
  assert.deepEqual(resetDay2.dailyQuests.claimedIds, []);
  assert.equal(getClaimableDailyQuestCount(resetDay2, day2), 0);
});

test('damped screen shake caps multi-hit trauma, snaps to integers <= 9px, and zeroes out at rest', () => {
  // Multi-hit stacking diminishes instead of pinning immediately to 1.0
  let trauma = 0;
  for (let i = 0; i < 6; i++) {
    trauma = addDampedTrauma(trauma, 0.25);
  }
  assert.ok(trauma > 0.25 && trauma <= 0.78, `Expected capped damped trauma, got ${trauma}`);

  // Resting or tiny trauma must produce exact zero offset (no idle micro-jitter)
  assert.deepEqual(computePixelScreenShake(0, 1.25), { x: 0, y: 0 });
  assert.deepEqual(computePixelScreenShake(0.03, 2.5), { x: 0, y: 0 });

  // Active shake produces exact integer offsets within [-9, 9]
  for (let i = 0; i < 25; i++) {
    const offset = computePixelScreenShake(0.95, i * 0.13);
    assert.ok(Number.isInteger(offset.x) && Number.isInteger(offset.y));
    assert.ok(Math.abs(offset.x) <= 9 && Math.abs(offset.y) <= 9);
  }
});

test('new 5 sub-skills, 5 run items, 2 combos, weapon skin VFX palettes, and mobile v1->v2 interact migration work', () => {
  const newSubs = [
    'sub_void_orb',
    'sub_crimson_lance',
    'sub_glacial_hail',
    'sub_inferno_ring',
    'sub_tempest_arc',
  ] as const;
  const newItems = [
    'ring_void_echo',
    'amulet_storm_core',
    'charm_phoenix_feather',
    'boots_gale_stride',
    'tome_blood_pact',
  ] as const;

  for (const subId of newSubs) {
    assert.ok(ALL_SUB_SKILL_IDS.includes(subId));
    const lv1 = getSubSkillScaledStats(subId, 1);
    const lv3 = getSubSkillScaledStats(subId, 3);
    assert.ok(lv3.damageMult > lv1.damageMult && lv3.cooldown < lv1.cooldown);
  }
  for (const itemId of newItems) {
    assert.ok(ALL_RUN_ITEM_IDS.includes(itemId));
    const b1 = getRunItemScaledBonuses(itemId, 1);
    const b3 = getRunItemScaledBonuses(itemId, 3);
    assert.ok(
      b3.atkBonus > b1.atkBonus ||
        b3.skillDmgBonus > b1.skillDmgBonus ||
        b3.maxHpBonus > b1.maxHpBonus ||
        b3.moveSpeedBonus > b1.moveSpeedBonus
    );
  }

  // New combos: combo_blood_lance & combo_storm_tempest
  const newComboBonuses = computeItemSubSkillComboBonuses(
    [
      { uid: 'c1', id: 'tome_blood_pact', level: 1 },
      { uid: 'c2', id: 'amulet_storm_core', level: 1 },
    ],
    [
      { id: 'sub_crimson_lance', level: 1 },
      { id: 'sub_tempest_arc', level: 1 },
    ]
  );
  assert.equal(newComboBonuses.activeCombos.length, 2);
  assert.ok(newComboBonuses.atkPct > 0 && newComboBonuses.skillDmgPct > 0);

  // Differentiated VFX palettes across weapon skins for every character
  const base = createInitialSaveData();
  const vel1 = getWeaponSkillVfxPalette({
    ...base,
    selectedCharacter: 'velvera',
    weapon: { ...base.weapon, style: 'abyss_fang' },
  });
  const vel2 = getWeaponSkillVfxPalette({
    ...base,
    selectedCharacter: 'velvera',
    weapon: { ...base.weapon, style: 'obsidian_claw' },
  });
  assert.notEqual(vel1.primary, vel2.primary);

  const luna1 = getWeaponSkillVfxPalette({
    ...base,
    selectedCharacter: 'luna',
    lunaWeapon: { style: 'umbral_crescent_scythe', forgeLevel: 0 },
  });
  const luna2 = getWeaponSkillVfxPalette({
    ...base,
    selectedCharacter: 'luna',
    lunaWeapon: { style: 'crimson_reaper_scythe', forgeLevel: 0 },
  });
  assert.notEqual(luna1.primary, luna2.primary);

  const lyra1 = getWeaponSkillVfxPalette({
    ...base,
    selectedCharacter: 'lyra',
    lyraWeapon: { style: 'iron_knuckle', forgeLevel: 0 },
  });
  const lyra2 = getWeaponSkillVfxPalette({
    ...base,
    selectedCharacter: 'lyra',
    lyraWeapon: { style: 'abyss_greaves', forgeLevel: 0 },
  });
  assert.notEqual(lyra1.primary, lyra2.primary);

  const witch1 = getWeaponSkillVfxPalette({
    ...base,
    selectedCharacter: 'witch',
    witchWeapon: { style: 'raven_gnarled_staff', forgeLevel: 0 },
  });
  const witch2 = getWeaponSkillVfxPalette({
    ...base,
    selectedCharacter: 'witch',
    witchWeapon: { style: 'eclipse_grimoire_staff', forgeLevel: 0 },
  });
  assert.notEqual(witch1.primary, witch2.primary);

  // Legacy v1->v2 mobile controls migration resets stale interact offset to right-side default
  const migrated = normalizeMobileControls({
    opacity: 85,
    buttons: {
      ...DEFAULT_MOBILE_CONTROLS.buttons,
      interact: { offsetX: -240, offsetY: -40, scale: 1.1, opacity: 80 },
      jump: { offsetX: 18, offsetY: -12, scale: 1.2, opacity: 90 },
    },
  });
  assert.equal(migrated.layoutVersion, MOBILE_CONTROLS_LAYOUT_VERSION);
  assert.equal(migrated.buttons.interact.offsetX, 0);
  assert.equal(migrated.buttons.interact.offsetY, 0);
  assert.equal(migrated.buttons.jump.offsetX, 18);

  // Explicit v2 interact offsets are preserved
  const preservedV2 = normalizeMobileControls({
    layoutVersion: MOBILE_CONTROLS_LAYOUT_VERSION,
    buttons: {
      ...DEFAULT_MOBILE_CONTROLS.buttons,
      interact: { offsetX: -32, offsetY: 14, scale: 1, opacity: 88 },
    },
  });
  assert.equal(preservedV2.buttons.interact.offsetX, -32);
  assert.equal(preservedV2.buttons.interact.offsetY, 14);
});

test('Velvera pixel-art reference assets, pose mapping, 5 skill icons, and Abyssal Shield mitigation work accurately', () => {
  assert.equal(VELVERA_PORTRAIT_PATH, './assets/velvera/portrait.png');
  assert.equal(VELVERA_DUAL_BLADES_ART_PATH, './assets/velvera/dual_blades_angled.png');
  assert.equal(Object.keys(VELVERA_POSE_PATHS).length, 5);
  assert.equal(Object.keys(VELVERA_SKILL_ICON_PATHS).length, 5);

  assert.equal(getVelveraPoseKey('idle0'), 'idle');
  assert.equal(getVelveraPoseKey('idle1'), 'idle');
  assert.equal(getVelveraPoseKey('run0'), 'run');
  assert.equal(getVelveraPoseKey('dash'), 'run');
  assert.equal(getVelveraPoseKey('jump'), 'jump');
  assert.equal(getVelveraPoseKey('fall'), 'jump');
  assert.equal(getVelveraPoseKey('slash1'), 'lunge');
  assert.equal(getVelveraPoseKey('slash_seq_2'), 'lunge');
  assert.equal(getVelveraPoseKey('slash2'), 'sweep');
  assert.equal(getVelveraPoseKey('slash_seq_7'), 'sweep');
  assert.equal(getVelveraPoseKey('cast'), 'sweep');

  const velSkills = getCharacterActiveSkills('velvera');
  assert.deepEqual(velSkills, [
    'void_tempest',
    'phantom_blink',
    'abyssal_crescent',
    'demon_eclipse',
    'soul_rend',
  ]);
  for (const sId of velSkills) {
    assert.ok(VELVERA_SKILL_ICON_PATHS[sId]?.endsWith('.png'));
  }

  assert.equal(ABYSSAL_SHIELD_DAMAGE_REDUCTION, 0.4);
  assert.equal(applyAbyssalShieldMitigation(100, false), 100);
  assert.equal(applyAbyssalShieldMitigation(100, true), 60);
  assert.equal(applyAbyssalShieldMitigation(1, true), 1);
  assert.equal(applyAbyssalShieldMitigation(0, true), 0);
});

test('Luna pixel-art assets, 5 gameplay poses, 5 skill icons/labels, cameraView floor framing, and Bestiary drop statistics work accurately', () => {
  assert.equal(LUNA_PORTRAIT_PATH, './assets/luna/portrait.png');
  assert.equal(LUNA_SCYTHE_ART_PATH, './assets/luna/scythe.png');
  assert.equal(LUNA_SCYTHE_SLASH_ART_PATH, './assets/luna/scythe_slash.png');
  assert.equal(Object.keys(LUNA_POSE_PATHS).length, 5);
  assert.equal(Object.keys(LUNA_SKILL_ICON_PATHS).length, 5);

  assert.equal(getLunaPoseKey('idle0'), 'idle');
  assert.equal(getLunaPoseKey('run2'), 'run');
  assert.equal(getLunaPoseKey('dash'), 'run');
  assert.equal(getLunaPoseKey('jump'), 'jump');
  assert.equal(getLunaPoseKey('fall'), 'jump');
  assert.equal(getLunaPoseKey('slash1'), 'slash');
  assert.equal(getLunaPoseKey('slash_seq_2'), 'slash');
  assert.equal(getLunaPoseKey('slash2'), 'special');
  assert.equal(getLunaPoseKey('slash_seq_7'), 'special');
  assert.equal(getLunaPoseKey('cast'), 'special');

  const lunaSkills = getCharacterActiveSkills('luna');
  assert.deepEqual(lunaSkills, [
    'luna_soul_harvest',
    'luna_umbral_rush',
    'luna_lunar_eclipse',
    'luna_phantom_scythe',
    'luna_abyssal_execution',
  ]);
  for (const sId of lunaSkills) {
    assert.ok(LUNA_SKILL_ICON_PATHS[sId]?.endsWith('.png'));
  }
  assert.equal(getLocalizedActiveSkill('luna_soul_harvest', 'id').roleLabel, 'Lifesteal');
  assert.equal(getLocalizedActiveSkill('luna_umbral_rush', 'id').roleLabel, 'Dash Tebas');
  assert.equal(getLocalizedActiveSkill('luna_lunar_eclipse', 'id').roleLabel, 'Gerhana');
  assert.equal(getLocalizedActiveSkill('luna_phantom_scythe', 'en').roleLabel, 'Shadow Strike');
  assert.equal(getLocalizedActiveSkill('luna_abyssal_execution', 'en').roleLabel, 'Dark Cloak');

  // Mobile landscape camera fit keeps hero sprites readable (>= 80px CSS height) and floors visible above controls
  const mobile844 = computeViewportCameraFit(844, 390, LOBBY_MAIN_W, 720);
  assert.equal(mobile844.isCompactMobile, true);
  assert.ok(mobile844.scale >= 0.72);
  assert.ok(120 * mobile844.scale >= 84);
  const lobbyCamY = computeTargetCameraY({
    mode: 'lobby',
    playerY: LOBBY_GROUND_Y - 76,
    playerH: 76,
    visibleWorldH: mobile844.visibleWorldH,
    worldH: 720,
    lobbyGroundY: LOBBY_GROUND_Y,
  });
  const lobbyGroundScreenY = (LOBBY_GROUND_Y - lobbyCamY) * mobile844.scale + mobile844.offsetY;
  assert.ok(lobbyGroundScreenY >= 240 && lobbyGroundScreenY <= 330);

  const mobile667 = computeViewportCameraFit(667, 375, 3600, 920);
  assert.equal(mobile667.isCompactMobile, true);
  assert.ok(mobile667.scale >= 0.56);

  const desktop1280 = computeViewportCameraFit(1280, 720, 3600, 920);
  assert.equal(desktop1280.isCompactMobile, false);
  assert.equal(desktop1280.scale, 1);
  const dungeonCamY = computeTargetCameraY({
    mode: 'playing',
    playerY: 714,
    playerH: 76,
    visibleWorldH: desktop1280.visibleWorldH,
    worldH: 920,
  });
  const floorScreenY = (790 - dungeonCamY) * desktop1280.scale;
  assert.ok(floorScreenY <= 700 && floorScreenY >= 400);

  // Bestiary drop statistics cover all monster types in both ID and EN
  for (const entry of BESTIARY_ENTRIES) {
    const idStats = getBestiaryDropStats(entry.id, 'id');
    const enStats = getBestiaryDropStats(entry.id, 'en');
    assert.equal(idStats.baseHp, NORMAL_MONSTER_BASE_HP);
    assert.ok(idStats.silverStage1 > 0 && idStats.silverStage10 > idStats.silverStage1);
    assert.ok(idStats.goldNote.includes('Gold') && idStats.materialNote.length > 5);
    assert.ok(enStats.goldNote.includes('Score') && enStats.materialNote.length > 5);
  }
});

test('global <=100% cap holds for all ACTIVE_SKILLS and Lv.1..Lv.3 SUB_SKILLS, and character level upgrades are strictly per-hero', () => {
  // 1. Every Active Skill basePower <= 1.0 (100%)
  for (const [skillId, def] of Object.entries(ACTIVE_SKILLS)) {
    assert.ok(def.basePower > 0 && def.basePower <= 1.0, `${skillId} exceeds 100% cap: ${def.basePower}`);
  }

  // 2. Every Sub-Skill at Lv.1, Lv.2, and Lv.3 stays <= 0.50 (50% hard cap) and scales monotonically
  for (const subId of ALL_SUB_SKILL_IDS) {
    const def = SUB_SKILLS[subId];
    const lv1 = getSubSkillScaledStats(subId, 1);
    const lv2 = getSubSkillScaledStats(subId, 2);
    const lv3 = getSubSkillScaledStats(subId, 3);
    assert.ok(lv2.damageMult > lv1.damageMult && lv3.damageMult > lv2.damageMult, `${subId} should scale monotonically`);
    for (const [lv, stats] of [
      [1, lv1],
      [2, lv2],
      [3, lv3],
    ] as const) {
      const effectivePct = def.basePower * stats.damageMult;
      assert.ok(
        effectivePct <= 0.5 + 1e-9,
        `${subId} Lv.${lv} exceeds 50% hard cap: ${effectivePct}`
      );
    }
  }

  // 3. Upgrading selected character level ONLY increments that hero's level
  const base: SaveData = {
    ...createInitialSaveData(),
    gold: 50000,
    skillEssence: 5000,
    lunaUnlocked: true,
    lyraUnlocked: true,
    witchUnlocked: true,
    lyriaUnlocked: true,
    renUnlocked: true,
    selectedCharacter: 'velvera',
  };
  let upgraded = upgradeCharacterLevel(base);
  upgraded = upgradeCharacterLevel(upgraded);
  assert.equal(getCharacterLevel(upgraded, 'velvera'), 3);
  assert.equal(upgraded.characterLevel, 3);
  for (const other of ['luna', 'lyra', 'witch', 'lyria', 'ren'] as const) {
    assert.equal(getCharacterLevel(upgraded, other), 1, `${other} must stay at Lv.1 when upgrading velvera`);
  }

  // Switching to Lyria and upgrading only increments Lyria (Velvera stays at Lv.3)
  const asLyria: SaveData = {
    ...upgraded,
    selectedCharacter: 'lyria',
    characterLevel: getCharacterLevel(upgraded, 'lyria'),
  };
  const lyriaUpgraded = upgradeCharacterLevel(asLyria);
  assert.equal(getCharacterLevel(lyriaUpgraded, 'lyria'), 2);
  assert.equal(lyriaUpgraded.characterLevel, 2);
  assert.equal(getCharacterLevel(lyriaUpgraded, 'velvera'), 3);
  for (const other of ['luna', 'lyra', 'witch', 'ren'] as const) {
    assert.equal(getCharacterLevel(lyriaUpgraded, other), 1);
  }
});

test('Seraphina, Lyra, Lyria, and Ren definitions, skills, gacha unlocks, weapons, and Ren 1/1 HP + Endless MP + Weakness Sight work properly', () => {
  // Hero names (explicit Lyria override check)
  assert.equal(CHARACTER_ROSTER.witch.name, 'Seraphina');
  assert.equal(CHARACTER_ROSTER.lyra.name, 'Lyra');
  assert.equal(CHARACTER_ROSTER.lyria.name, 'Lyria');
  assert.notEqual(CHARACTER_ROSTER.lyria.name, 'Lyra');
  assert.equal(CHARACTER_ROSTER.ren.name, 'Ren');

  // Locked by default in fresh save
  const fresh = createInitialSaveData();
  assert.equal(isCharacterUnlocked(fresh, 'lyria'), false);
  assert.equal(isCharacterUnlocked(fresh, 'ren'), false);

  // Seraphina (witch) 5 skills & names
  const seraphinaSkills = getCharacterActiveSkills('witch');
  assert.equal(seraphinaSkills.length, 5);
  assert.deepEqual(
    seraphinaSkills.map((id) => ACTIVE_SKILLS[id].name),
    ['Stardust Blast', 'Meteor Call', 'Blink', 'Arcane Shield', 'Celestial Nova']
  );

  // Lyra 5 skills & names
  const lyraSkills = getCharacterActiveSkills('lyra');
  assert.equal(lyraSkills.length, 5);
  assert.deepEqual(
    lyraSkills.map((id) => ACTIVE_SKILLS[id].name),
    ['Phoenix Fist', 'Dragon Kick', 'Iron Will', 'Impact Wave', 'Chi Dash']
  );

  // Lyria 5 skills & names
  const lyriaSkills = getCharacterActiveSkills('lyria');
  assert.equal(lyriaSkills.length, 5);
  assert.deepEqual(lyriaSkills, [
    'lyria_abyssal_light',
    'lyria_dash_spell',
    'lyria_astral_vortex',
    'lyria_dark_tome',
    'lyria_divine_shield',
  ]);
  assert.deepEqual(
    lyriaSkills.map((id) => ACTIVE_SKILLS[id].name),
    ['Abyssal Light', 'Dash Spell', 'Astral Vortex', 'Dark Tome', 'Divine Shield']
  );

  // Ren strictly 1 active skill (Blink) and 3 passive trait infos
  const renSkills = getCharacterActiveSkills('ren');
  assert.deepEqual(renSkills, ['ren_blink']);
  assert.equal(ACTIVE_SKILLS.ren_blink.name, 'Blink');
  assert.equal(REN_PASSIVE_SKILLS.length, 3);
  assert.deepEqual(
    REN_PASSIVE_SKILLS.map((p) => p.id),
    ['weakness_sight', 'endless_mp', 'one_hp']
  );

  // Gacha unlocks + awakenings for Lyria (idx 4 -> 4.5/6) and Ren (idx 5 -> 5.5/6) via hard pity
  const lyriaPityPull = performSinglePull(
    { ...fresh, gems: 500, pityCount: HARD_PITY_LIMIT - 1 },
    { rng: () => 4.5 / 6, now: 10000 }
  );
  assert.equal(lyriaPityPull.record.itemId, 'char_lyria_ssr');
  assert.equal(lyriaPityPull.nextSave.lyriaUnlocked, true);
  assert.equal(lyriaPityPull.nextSave.lyriaAwakening, 0);
  const lyriaDupPull = performSinglePull(
    { ...lyriaPityPull.nextSave, pityCount: HARD_PITY_LIMIT - 1 },
    { rng: () => 4.5 / 6, now: 11000 }
  );
  assert.equal(lyriaDupPull.nextSave.lyriaAwakening, 1);

  const renPityPull = performSinglePull(
    { ...fresh, gems: 500, pityCount: HARD_PITY_LIMIT - 1 },
    { rng: () => 5.5 / 6, now: 20000 }
  );
  assert.equal(renPityPull.record.itemId, 'char_ren_ssr');
  assert.equal(renPityPull.nextSave.renUnlocked, true);
  assert.equal(renPityPull.nextSave.renAwakening, 0);
  const renDupPull = performSinglePull(
    { ...renPityPull.nextSave, pityCount: HARD_PITY_LIMIT - 1 },
    { rng: () => 5.5 / 6, now: 21000 }
  );
  assert.equal(renDupPull.nextSave.renAwakening, 1);

  // Weapon shop skins for Lyria (Spell Books) and Ren (Katanas)
  const richSave: SaveData = {
    ...fresh,
    gold: 50000,
    lyriaUnlocked: true,
    renUnlocked: true,
  };
  assert.equal(Object.keys(LYRIA_WEAPON_STYLES).length, 4);
  assert.equal(Object.keys(REN_WEAPON_STYLES).length, 4);
  const boughtBook = purchaseWeaponSkin(richSave, 'lyria', 'starlight_grimoire');
  assert.ok(boughtBook.unlockedLyriaWeapons.includes('starlight_grimoire'));
  assert.equal(boughtBook.lyriaWeapon.style, 'starlight_grimoire');
  const boughtKatana = purchaseWeaponSkin(boughtBook, 'ren', 'golden_flame_blade');
  assert.ok(boughtKatana.unlockedRenWeapons.includes('golden_flame_blade'));
  assert.equal(boughtKatana.renWeapon.style, 'golden_flame_blade');

  // Ren strict 1/1 HP + Endless MP (999) + zero sustain + Weakness Sight (+18% Crit Rate & +0.25 Crit Mult)
  const maxedStatsBaseline = computePlayerStats({
    ...richSave,
    selectedCharacter: 'velvera',
    characterLevels: { ...richSave.characterLevels, velvera: 50, ren: 50 },
    velveraAwakening: 6,
    renAwakening: 6,
    passiveLevels: {
      demon_vigor: 10,
      horn_resonance: 10,
      twin_precision: 10,
      abyss_haste: 10,
      shadow_leech: 10,
      fatal_surge: 10,
    },
    weapon: { ...richSave.weapon, enchant: 'blood_pact', forgeLevel: 10 },
  });
  const renMaxedStats = computePlayerStats(
    {
      ...richSave,
      selectedCharacter: 'ren',
      renUnlocked: true,
      characterLevels: { ...richSave.characterLevels, ren: 50 },
      renAwakening: 6,
      passiveLevels: {
        demon_vigor: 10,
        horn_resonance: 10,
        twin_precision: 10,
        abyss_haste: 10,
        shadow_leech: 10,
        fatal_surge: 10,
      },
      weapon: { ...richSave.weapon, enchant: 'blood_pact', forgeLevel: 10 },
    },
    [
      { uid: 'i1', id: 'cloak_vitality', level: 3 },
      { uid: 'i2', id: 'orb_frost_heart', level: 3 },
    ],
    { atkPct: 0.25, speedPct: 0.1, critPct: 0.1, maxHpFlat: 250 }
  );
  assert.ok(maxedStatsBaseline.maxHp > 1000);
  assert.equal(renMaxedStats.maxHp, 1, 'Ren Max HP MUST always be strictly 1 regardless of level/items/buffs');
  assert.equal(renMaxedStats.maxMp, 999);
  assert.equal(renMaxedStats.mpRegenPerSec, 999);
  assert.equal(renMaxedStats.lifestealPct, 0);
  assert.equal(renMaxedStats.killHeal, 0);

  // Compare Ren Weakness Sight vs Velvera at identical level/awakening/enchant without extra run items
  const velBaseline = computePlayerStats({
    ...fresh,
    selectedCharacter: 'velvera',
    passiveLevels: { ...fresh.passiveLevels },
  });
  const lunaBaseline = computePlayerStats({
    ...fresh,
    selectedCharacter: 'luna',
    lunaUnlocked: true,
    passiveLevels: { ...fresh.passiveLevels },
  });
  const renBaseline = computePlayerStats({
    ...fresh,
    selectedCharacter: 'ren',
    renUnlocked: true,
    passiveLevels: { ...fresh.passiveLevels },
  });
  assert.ok(
    renBaseline.critChance - velBaseline.critChance >= 0.175,
    'Weakness Sight should grant +18% Crit Chance plus weapon crit delta'
  );
  assert.ok(
    Math.abs(renBaseline.critMultiplier - (lunaBaseline.critMultiplier + 0.25)) < 1e-6,
    'Weakness Sight should grant +0.25 Crit Multiplier'
  );

  // Asset paths & pose mapper verification for Seraphina, Lyria, Lyra, Ren
  assert.equal(SERAPHINA_PORTRAIT_PATH, './assets/seraphina/portrait.png');
  assert.equal(SERAPHINA_STAFF_ART_PATH, './assets/seraphina/staff.png');
  assert.equal(SERAPHINA_MAGIC_WAVE_PATH, './assets/seraphina/magic_wave.png');
  assert.equal(Object.keys(SERAPHINA_POSE_PATHS).length, 5);
  assert.equal(Object.keys(SERAPHINA_SKILL_ICON_PATHS).length, 5);

  assert.equal(LYRIA_PORTRAIT_PATH, './assets/lyria/portrait.png');
  assert.equal(LYRIA_BOOK_ART_PATH, './assets/lyria/spell_book.png');
  assert.equal(LYRIA_MAGIC_WAVE_PATH, './assets/lyria/magic_wave.png');
  assert.equal(Object.keys(LYRIA_POSE_PATHS).length, 5);
  assert.equal(Object.keys(LYRIA_SKILL_ICON_PATHS).length, 5);

  assert.equal(LYRA_PORTRAIT_PATH, './assets/lyra/portrait.png');
  assert.equal(LYRA_CHI_AURA_PATH, './assets/lyra/chi_aura.png');
  assert.equal(LYRA_CHI_WAVE_PATH, './assets/lyra/chi_wave.png');
  assert.equal(Object.keys(LYRA_POSE_PATHS).length, 5);
  assert.equal(Object.keys(LYRA_SKILL_ICON_PATHS).length, 5);

  assert.equal(REN_PORTRAIT_PATH, './assets/ren/portrait.png');
  assert.equal(REN_KATANA_ART_PATH, './assets/ren/katana.png');
  assert.equal(REN_EMBERS_SLASH_PATH, './assets/ren/embers_slash.png');
  assert.equal(Object.keys(REN_POSE_PATHS).length, 5);
  assert.equal(Object.keys(REN_SKILL_ICON_PATHS).length, 1);
  assert.equal(Object.keys(REN_PASSIVE_ICON_PATHS).length, 2);

  assert.equal(getSheetPoseKey('idle0'), 'idle');
  assert.equal(getSheetPoseKey('run1'), 'run');
  assert.equal(getSheetPoseKey('dash'), 'run');
  assert.equal(getSheetPoseKey('jump'), 'jump');
  assert.equal(getSheetPoseKey('slash1'), 'slash');
  assert.equal(getSheetPoseKey('slash2'), 'special');
  assert.equal(getSheetPoseKey('cast'), 'special');

  // Exact 1.5s Ren Blink cooldown across timer & ID/EN text
  assert.equal(ACTIVE_SKILLS.ren_blink.cooldown, 1.5);
  assert.ok(getLocalizedActiveSkill('ren_blink', 'id').description.includes('1.5'));
  assert.ok(getLocalizedActiveSkill('ren_blink', 'en').description.includes('1.5'));

  // 8-frame articulated walk/run cycle resolves cleanly across all hero sheet mappers
  for (let i = 0; i < 8; i++) {
    const rf = `run${i}` as `run${0 | 1 | 2 | 3 | 4 | 5 | 6 | 7}`;
    assert.equal(getSheetPoseKey(rf), 'run');
    assert.equal(getVelveraPoseKey(rf), 'run');
    assert.equal(getLunaPoseKey(rf), 'run');
  }

  // Demon Passive Skill Tree ("Pohon Skill Pasif Demon") is completely removed for ALL heroes
  assert.equal(PASSIVE_TREE.length, 0);
  const demonPassiveBoosted: SaveData = {
    ...richSave,
    selectedCharacter: 'velvera',
    passiveLevels: {
      demon_vigor: 10,
      horn_resonance: 10,
      twin_precision: 10,
      abyss_haste: 10,
      shadow_leech: 10,
      fatal_surge: 10,
    },
  };
  const velWithLegacyPassives = computePlayerStats(demonPassiveBoosted);
  const velClean = computePlayerStats({
    ...demonPassiveBoosted,
    passiveLevels: {
      demon_vigor: 0,
      horn_resonance: 0,
      twin_precision: 0,
      abyss_haste: 0,
      shadow_leech: 0,
      fatal_surge: 0,
    },
  });
  assert.deepEqual(
    velWithLegacyPassives,
    velClean,
    'Legacy Demon passiveLevels must not grant any bonus even for Velvera'
  );

  for (const hero of ['velvera', 'luna', 'lyra', 'witch', 'lyria', 'ren'] as const) {
    assert.throws(() =>
      upgradePassiveNode({ ...richSave, selectedCharacter: hero }, 'demon_vigor')
    );

    const draftForHero = rollPostStageSkillDraft(
      { ...richSave, selectedCharacter: hero },
      [],
      () => 0.5
    );
    assert.equal(
      draftForHero.some((opt) => opt.kind === 'passive'),
      false,
      `${hero} must not receive Demon passive cards in post-stage draft`
    );

    const withLeveledDemonPassives = computePlayerStats({
      ...demonPassiveBoosted,
      selectedCharacter: hero,
    });
    const withoutDemonPassives = computePlayerStats({
      ...demonPassiveBoosted,
      selectedCharacter: hero,
      passiveLevels: {
        demon_vigor: 0,
        horn_resonance: 0,
        twin_precision: 0,
        abyss_haste: 0,
        shadow_leech: 0,
        fatal_surge: 0,
      },
    });
    assert.deepEqual(
      withLeveledDemonPassives,
      withoutDemonPassives,
      `Demon passive tree bonuses must NOT apply to ${hero}`
    );
  }
});

test('combat display toggles default cleanly, persist, and sub-skill Lv.1..Lv.3 percentages scale realistically <= 100% without forcing Lv.3 to 100%', () => {
  const fresh = createInitialSaveData();
  assert.equal(fresh.showDamageNumbers, true);
  assert.equal(fresh.showCombatText, true);

  // Verify persistence round-trip when toggled off
  const store = new Map<string, string>();
  const mockStorage = {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (k: string) => store.get(k) ?? null,
    key: (idx: number) => Array.from(store.keys())[idx] ?? null,
    removeItem: (k: string) => {
      store.delete(k);
    },
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
  } as Storage;
  const g = globalThis as { localStorage?: Storage; window?: { localStorage?: Storage } };
  const prevStorage = g.localStorage;
  const prevWindow = g.window;
  g.localStorage = mockStorage;
  g.window = prevWindow ? { ...prevWindow, localStorage: mockStorage } : { localStorage: mockStorage };

  try {
    persistSaveData({
      ...fresh,
      showDamageNumbers: false,
      showCombatText: false,
    });
    const loadedToggled = loadSaveData();
    assert.equal(loadedToggled.showDamageNumbers, false);
    assert.equal(loadedToggled.showCombatText, false);

    // Missing keys in older saves migrate cleanly to true
    for (const [k, raw] of store.entries()) {
      const parsed = JSON.parse(raw);
      delete parsed.showDamageNumbers;
      delete parsed.showCombatText;
      store.set(k, JSON.stringify(parsed));
    }
    const migrated = loadSaveData();
    assert.equal(migrated.showDamageNumbers, true);
    assert.equal(migrated.showCombatText, true);
  } finally {
    if (prevStorage) g.localStorage = prevStorage;
    else delete g.localStorage;
    if (prevWindow) g.window = prevWindow;
    else delete g.window;
  }

  // Rebalanced sub-skills: strict 50% hard cap (Lv.1 < Lv.2 < Lv.3 <= 50%)
  const lv3Pcts = new Set<number>();
  const stats = computePlayerStats(fresh);
  for (const subId of ALL_SUB_SKILL_IDS) {
    const p1 = getSubSkillDisplayPct(subId, 1);
    const p2 = getSubSkillDisplayPct(subId, 2);
    const p3 = getSubSkillDisplayPct(subId, 3);
    assert.ok(p1 >= 15 && p1 < p2 && p2 < p3, `${subId} percentages must scale strictly upward (${p1}, ${p2}, ${p3})`);
    assert.ok(p3 <= 50, `${subId} Lv.3 (${p3}%) must obey 50% hard cap`);
    lv3Pcts.add(p3);

    // Verify calculateSkillDamage scales linearly with Lv.1 -> Lv.3 ratio (no double-scaling)
    const d1 = calculateSkillDamage(stats, subId, 1, () => 0.5, 1).damage;
    const d3 = calculateSkillDamage(stats, subId, 3, () => 0.5, 1).damage;
    const dmgRatio = d3 / Math.max(1, d1);
    const pctRatio = p3 / Math.max(1, p1);
    assert.ok(
      Math.abs(dmgRatio - pctRatio) < 0.08,
      `${subId} combat damage ratio (${dmgRatio.toFixed(2)}) must match display ratio (${pctRatio.toFixed(2)}) without double scaling`
    );
  }
  assert.ok(lv3Pcts.size >= 5, 'Lv.3 sub-skill percentages should vary naturally by weight across sub-skills');
});

test('custom mobile button layout persists permanently across reloads and Main Baru until explicit reset', () => {
  const store = new Map<string, string>();
  const mockStorage = {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (k: string) => store.get(k) ?? null,
    key: (idx: number) => Array.from(store.keys())[idx] ?? null,
    removeItem: (k: string) => {
      store.delete(k);
    },
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
  } as Storage;
  const g = globalThis as { localStorage?: Storage; window?: { localStorage?: Storage } };
  const prevStorage = g.localStorage;
  const prevWindow = g.window;
  g.localStorage = mockStorage;
  g.window = prevWindow ? { ...prevWindow, localStorage: mockStorage } : { localStorage: mockStorage };

  try {
    const baseSave = createInitialSaveData();
    const customControls = normalizeMobileControls({
      ...baseSave.mobileControls,
      opacity: 68,
      buttons: {
        ...baseSave.mobileControls.buttons,
        jump: { offsetX: -360, offsetY: -280, scale: 1.45, opacity: 65 },
        interact: { offsetX: 310, offsetY: -120, scale: 1.3, opacity: 75 },
      },
    });

    persistMobileControls(customControls);
    assert.ok(store.has(MOBILE_CONTROLS_STORAGE_KEY));

    const loadedInitial = loadSaveData();
    assert.equal(loadedInitial.mobileControls.buttons.jump.offsetX, -360);
    assert.equal(loadedInitial.mobileControls.buttons.jump.offsetY, -280);
    assert.equal(loadedInitial.mobileControls.buttons.jump.scale, 1.45);
    assert.equal(loadedInitial.mobileControls.buttons.jump.opacity, 65);
    assert.equal(loadedInitial.mobileControls.buttons.interact.offsetX, 310);

    // Clicking "Main Baru" (resetSaveData) resets game progress while keeping custom button layout
    const afterNewGame = resetSaveData();
    assert.equal(afterNewGame.gems, baseSave.gems);
    assert.equal(afterNewGame.mobileControls.buttons.jump.offsetX, -360);
    assert.equal(afterNewGame.mobileControls.buttons.jump.offsetY, -280);
    assert.equal(afterNewGame.mobileControls.buttons.interact.offsetX, 310);

    const reloadedAfterNewGame = loadSaveData();
    assert.equal(reloadedAfterNewGame.mobileControls.buttons.jump.offsetX, -360);
    assert.equal(reloadedAfterNewGame.mobileControls.buttons.jump.scale, 1.45);

    // Explicit Reset restores defaults cleanly
    const afterReset = resetMobileControlsStorage();
    assert.equal(afterReset.buttons.jump.offsetX, 0);
    assert.equal(afterReset.buttons.jump.offsetY, 0);
    assert.equal(afterReset.buttons.jump.scale, 1);
    assert.equal(loadSaveData().mobileControls.buttons.jump.offsetX, 0);
  } finally {
    if (prevStorage) g.localStorage = prevStorage;
    else delete g.localStorage;
    if (prevWindow) g.window = prevWindow;
    else delete g.window;
  }
});

test('all non-Ren heroes have strictly 2 isolated permanent innate passives matching canonical order and Lyra vs Lyria remain distinct', () => {
  assert.deepEqual([...PASSIVE_CHARACTER_ORDER], ['velvera', 'luna', 'witch', 'lyria', 'lyra']);
  const seenPassiveIds = new Set<string>();

  for (const heroId of PASSIVE_CHARACTER_ORDER) {
    const passivesId = getLocalizedHeroInnatePassives(heroId, 'id');
    const passivesEn = getLocalizedHeroInnatePassives(heroId, 'en');
    assert.equal(passivesId.length, 2, `${heroId} must have strictly 2 innate passives`);
    assert.equal(HERO_INNATE_PASSIVES[heroId].length, 2);

    passivesId.forEach((p, idx) => {
      const pEn = passivesEn[idx];
      assert.equal(p.owner, heroId);
      assert.ok(p.name.trim().length > 0);
      assert.ok(p.description.trim().length > 0);
      assert.ok(p.badgeText.startsWith('PASIF • '));
      assert.ok(pEn.badgeText.startsWith('PASSIVE • '));
      assert.equal(seenPassiveIds.has(p.id), false, `Duplicate passive id ${p.id}`);
      seenPassiveIds.add(p.id);
    });
  }

  assert.equal(getHeroInnatePassives('ren').length, 0);
  assert.equal(REN_PASSIVE_SKILLS.length, 3);

  assert.deepEqual(
    getHeroInnatePassives('velvera').map((p) => p.nameId),
    ['Vengeful Spirit', 'Bloodthirst']
  );
  assert.deepEqual(
    getHeroInnatePassives('luna').map((p) => p.nameId),
    ['Soul Collector', "Reaper's Grace"]
  );
  assert.deepEqual(
    getHeroInnatePassives('witch').map((p) => p.nameId),
    ['Arcane Affinity', 'Elemental Mastery']
  );
  assert.deepEqual(
    getHeroInnatePassives('lyria').map((p) => p.nameId),
    ['Ancient Wisdom', 'Runic Shielding']
  );
  assert.deepEqual(
    getHeroInnatePassives('lyra').map((p) => p.nameId),
    ['Iron Body', 'Flurry']
  );
});

test('isNewerBuildAvailable detects server version updates without false positives', () => {
  assert.equal(isNewerBuildAvailable('2026112901', '2026112901'), false);
  assert.equal(isNewerBuildAvailable('2026112901', ' 2026112901 '), false);
  assert.equal(isNewerBuildAvailable('2026112901', ''), false);
  assert.equal(isNewerBuildAvailable('2026112901', null), false);
  assert.equal(isNewerBuildAvailable('2026112901', undefined), false);
  assert.equal(isNewerBuildAvailable('', '2026112902'), false);
  assert.equal(isNewerBuildAvailable('2026112901', '2026112902'), true);
});

test('16 monsters exist in Bestiary and dungeon rooms always sample strictly 6 distinct random types', () => {
  assert.equal(ALL_MONSTER_TYPES.length, 16);
  assert.equal(BESTIARY_ENTRIES.length, 16);

  const entryIds = new Set(BESTIARY_ENTRIES.map((e) => e.id));
  for (const mType of ALL_MONSTER_TYPES) {
    assert.equal(entryIds.has(mType), true, `${mType} missing from BESTIARY_ENTRIES`);
    assert.ok(computeMonsterSilverDrop(mType, 1) > 0);
  }

  for (let stage = 1; stage <= 10; stage++) {
    let seed = stage * 97;
    const seededRng = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };
    const roomMonsters = generateRoomMonsters(stage, 1, seededRng);
    const distinctTypes = new Set(roomMonsters);
    assert.equal(distinctTypes.size, 6, `Stage ${stage}-1 must sample exactly 6 distinct monster types`);
  }
});

test('strict 50% hard cap applies to run items, combos, and accumulated player stat percentages', () => {
  const maxItems = ALL_RUN_ITEM_IDS.slice(0, 5).map((id, idx) => ({
    uid: `max_${idx}`,
    id,
    level: MAX_RUN_ITEM_LEVEL,
  }));
  const itemBonuses = computeRunItemBonuses(maxItems);
  assert.ok(itemBonuses.critBonus <= 0.5 + 1e-9);
  assert.ok(itemBonuses.moveSpeedBonus <= 0.5 + 1e-9);
  assert.ok(itemBonuses.skillDmgBonus <= 0.5 + 1e-9);
  assert.ok(itemBonuses.lifestealBonus <= 0.5 + 1e-9);

  const comboBonuses = computeItemSubSkillComboBonuses(
    ALL_RUN_ITEM_IDS.map((id, idx) => ({ uid: `all_${idx}`, id, level: 3 })),
    ALL_SUB_SKILL_IDS.map((id) => ({ id, level: 3 }))
  );
  assert.ok(comboBonuses.atkPct <= 0.5 + 1e-9);
  assert.ok(comboBonuses.critPct <= 0.5 + 1e-9);
  assert.ok(comboBonuses.moveSpeedPct <= 0.5 + 1e-9);
  assert.ok(comboBonuses.skillDmgPct <= 0.5 + 1e-9);
  assert.ok(comboBonuses.lifestealPct <= 0.5 + 1e-9);

  const stackedSave: SaveData = {
    ...createInitialSaveData(),
    selectedCharacter: 'velvera',
    velveraAwakening: 6,
    characterLevel: 50,
    characterLevels: {
      velvera: 50,
      luna: 50,
      lyra: 50,
      witch: 50,
      lyria: 50,
      ren: 50,
    },
  };
  const stackedStats = computePlayerStats(
    stackedSave,
    maxItems,
    { atkPct: 0.9, speedPct: 0.9, critPct: 0.9, maxHpFlat: 0 },
    ALL_SUB_SKILL_IDS.slice(0, 4).map((id) => ({ id, level: 3 }))
  );
  assert.ok(stackedStats.critChance <= 0.5 + 1e-9);
  assert.ok(stackedStats.attackSpeedMult <= 1.5 + 1e-9);
  assert.ok(stackedStats.moveSpeedMult <= 1.5 + 1e-9);
  assert.ok(stackedStats.cooldownReduction <= 0.5 + 1e-9);
  assert.ok(stackedStats.skillDamageMult <= 1.5 + 1e-9);
  assert.ok(stackedStats.lifestealPct <= 0.5 + 1e-9);
  assert.ok(stackedStats.damageReductionPct <= 0.5 + 1e-9);
});

test('permanent character passives (PASIF KARAKTER) apply real gameplay stat bonuses', () => {
  const base = createInitialSaveData();

  // Seraphina: Arcane Affinity (+2% Max MP/s) & Elemental Mastery (+30% Skill DMG)
  const witchStats = computePlayerStats({ ...base, selectedCharacter: 'witch' });
  assert.ok(witchStats.mpRegenPerSec >= witchStats.maxMp * 0.02);
  assert.ok(witchStats.skillDamageMult >= 1.3 - 1e-9);

  // Lyria: Ancient Wisdom (+1000 Max MP)
  const lyriaStats = computePlayerStats({ ...base, selectedCharacter: 'lyria' });
  assert.ok(lyriaStats.maxMp >= 1000);

  // Lyra: Iron Body (+20% Max HP, +10% DEF reduction) & Flurry (+25% Attack Speed)
  const lyraStats = computePlayerStats({ ...base, selectedCharacter: 'lyra' });
  assert.ok(lyraStats.damageReductionPct >= 0.1 - 1e-9);
  assert.ok(lyraStats.attackSpeedMult >= 1.25 - 1e-9);

  // Velvera: Vengeful Spirit (+15% Base ATK, +25% Crit DMG)
  const velStats = computePlayerStats({ ...base, selectedCharacter: 'velvera' });
  assert.ok(velStats.critMultiplier >= 1.85 - 1e-9);
});

test('dynamic BGM playlist starts dense with zero empty slots, compacts on delete, and loops/shuffles cleanly', () => {
  const initial = compactBgmPlaylist(DEFAULT_BUILTIN_BGM_TRACKS);
  assert.equal(initial.length, 4);
  assert.deepEqual(
    initial.map((t) => ({ id: t.id, num: t.numberLabel, title: t.title })),
    [
      { id: 'track_02', num: '01', title: 'In Limine Tenebrarum' },
      { id: 'track_03', num: '02', title: 'Labyrinthum Noctis' },
      { id: 'track_04', num: '03', title: 'Janua Mortis' },
      { id: 'track_06', num: '04', title: 'Sanguis Antiquus' },
    ]
  );

  // Removing track_03 immediately closes the gap and re-numbers #01..#03
  const afterDelete = removeTrackFromPlaylist(initial, 'track_03');
  assert.equal(afterDelete.length, 3);
  assert.deepEqual(
    afterDelete.map((t) => ({ id: t.id, num: t.numberLabel })),
    [
      { id: 'track_02', num: '01' },
      { id: 'track_04', num: '02' },
      { id: 'track_06', num: '03' },
    ]
  );

  // Appending custom MP3 gets sequential #04
  const afterUpload = addTrackToPlaylist(afterDelete, {
    id: 'custom_1',
    title: 'Abyssal Custom',
    subtitleId: 'Kustom',
    subtitleEn: 'Custom',
    durationSec: 90,
    source: 'mp3',
    mp3Url: 'blob:custom-1',
  });
  assert.equal(afterUpload.length, 4);
  assert.equal(afterUpload[3]?.numberLabel, '04');

  // Sequential Next/Prev wrap-around and shuffle across compacted list
  assert.equal(getNextBgmTrackId('track_02', false, Math.random, afterDelete), 'track_04');
  assert.equal(getNextBgmTrackId('track_06', false, Math.random, afterDelete), 'track_02');
  assert.equal(getPrevBgmTrackId('track_02', afterDelete), 'track_06');

  // Context BGM stays silent (null) in lobby/title/enchant and maps stages when track exists
  assert.equal(mapContextBgmToPlaylistId('lobby', afterDelete), null);
  assert.equal(mapContextBgmToPlaylistId('enchant', afterDelete), null);
  assert.equal(mapContextBgmToPlaylistId('stage_1', afterDelete), 'track_02');
  assert.equal(mapContextBgmToPlaylistId('stage_2', afterDelete), null);
  assert.equal(mapContextBgmToPlaylistId('stage_5', afterDelete), 'track_04');
  assert.equal(mapContextBgmToPlaylistId('stage_6', afterDelete), 'track_06');

  for (let i = 0; i < 8; i++) {
    const picked = getNextBgmTrackId('track_02', true, () => (i + 0.5) / 8, afterDelete);
    assert.notEqual(picked, 'track_02');
    assert.ok(afterDelete.some((t) => t.id === picked));
  }
});

test('savedDungeonRun persists alive run across reloads, rejects dead runs, and clears on defeat', () => {
  const store = new Map<string, string>();
  const mockLocalStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
  };
  (globalThis as unknown as { window?: unknown }).window = {
    localStorage: mockLocalStorage,
  };

  try {
    const base = createInitialSaveData();
    assert.equal(base.savedDungeonRun, null);

    // Dead snapshots (hp <= 0) or invalid stage ranges must be ignored
    assert.equal(
      sanitizeSavedDungeonRun({
        stage: 3,
        subStage: 2,
        characterId: 'velvera',
        hp: 0,
        mp: 50,
      }),
      null
    );
    assert.equal(
      sanitizeSavedDungeonRun({
        stage: 99,
        subStage: 2,
        characterId: 'velvera',
        hp: 100,
        mp: 50,
      }),
      null
    );

    const aliveSnapshot = {
      stage: 3,
      subStage: 4,
      characterId: 'velvera' as const,
      hp: 420,
      mp: 95,
      score: 1850,
      kills: 24,
      elapsedSec: 112.4,
      silver: 140,
      gemsEarned: 160,
      goldEarned: 450,
      shardsEarned: 6,
      essenceEarned: 12,
      runSubSkills: [{ id: 'sub_fireball' as const, level: 2 }],
      runInventory: [{ uid: 'item-1', id: 'boots_swift' as const, level: 2 }],
      runTempBuffs: { atkPct: 0.08, speedPct: 0.04, critPct: 0, maxHpFlat: 20 },
      savedAt: 1700000000000,
    };

    const withSaved = saveActiveRunToSaveData(base, aliveSnapshot);
    assert.equal(withSaved.savedDungeonRun?.stage, 3);
    assert.equal(withSaved.savedDungeonRun?.subStage, 4);
    assert.equal(withSaved.savedDungeonRun?.hp, 420);

    persistSaveData(withSaved);
    const reloaded = loadSaveData();
    assert.equal(reloaded.savedDungeonRun?.stage, 3);
    assert.equal(reloaded.savedDungeonRun?.subStage, 4);
    assert.equal(reloaded.savedDungeonRun?.hp, 420);
    assert.equal(reloaded.savedDungeonRun?.runSubSkills[0]?.id, 'sub_fireball');
    assert.equal(reloaded.savedDungeonRun?.runInventory[0]?.id, 'boots_swift');

    // Defeat clears saved run and persists null across reload
    const afterDefeat = clearSavedDungeonRun(reloaded);
    assert.equal(afterDefeat.savedDungeonRun, null);
    persistSaveData(afterDefeat);
    const reloadedAfterDefeat = loadSaveData();
    assert.equal(reloadedAfterDefeat.savedDungeonRun, null);
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
  }
});

test('corrupt localStorage SaveData recovers cleanly without throwing or producing undefined fields', () => {
  const store = new Map<string, string>();
  const mockLocalStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
  };
  (globalThis as unknown as { window?: unknown }).window = {
    localStorage: mockLocalStorage,
  };

  try {
    // 1. Broken JSON string
    store.set('velvera_abyssal_save_v1', '{broken-json');
    const fromBroken = loadSaveData();
    assert.equal(fromBroken.selectedCharacter, 'velvera');
    assert.ok(Number.isFinite(fromBroken.gems));
    assert.ok(Array.isArray(fromBroken.pullHistory));

    // 2. Malformed partial object with null weapon / invalid numbers / non-array fields
    store.set(
      'velvera_abyssal_save_v1',
      JSON.stringify({
        gems: null,
        gold: 'NaN',
        weapon: null,
        pullHistory: 'bad',
        ownedGachaRunes: null,
        gachaRuneCounts: 'invalid',
        selectedCharacter: 'nonexistent_hero',
      })
    );
    const sanitized = loadSaveData();
    assert.equal(sanitized.selectedCharacter, 'velvera');
    assert.ok(Number.isFinite(sanitized.gems));
    assert.ok(
      sanitized.weapon &&
        typeof sanitized.weapon.forgeLevel === 'number' &&
        typeof sanitized.weapon.style === 'string'
    );
    assert.ok(Array.isArray(sanitized.pullHistory));
    assert.ok(Array.isArray(sanitized.ownedGachaRunes));
    assert.deepEqual(sanitized.gachaRuneCounts, {});
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
  }
});

test('gacha pulls accumulate hero unlocks, skins, and demon runes cumulatively across reloads without resetting', () => {
  const store = new Map<string, string>();
  const mockLocalStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
  };
  (globalThis as unknown as { window?: unknown }).window = {
    localStorage: mockLocalStorage,
  };

  try {
    let state = createInitialSaveData();
    state = { ...state, gems: 100000 };

    // Perform 9x 10-pulls (90 pulls -> guaranteed hard pity SSR at 80 + SR skins + R demon runes)
    for (let i = 0; i < 9; i++) {
      const res = performTenPull(state);
      state = res.nextSave;
      persistSaveData(state);
    }

    const reloaded = loadSaveData();
    assert.equal(reloaded.totalPulls, 90);
    assert.ok(reloaded.pullHistory.length > 0);
    assert.ok((reloaded.ownedGachaRunes?.length ?? 0) > 0);

    // Unlock status must never regress on subsequent pulls
    const unlockedBefore = {
      luna: reloaded.lunaUnlocked,
      lyra: reloaded.lyraUnlocked,
      witch: reloaded.witchUnlocked,
      lyria: reloaded.lyriaUnlocked,
      ren: reloaded.renUnlocked,
    };
    const nextSingle = performSinglePull(reloaded);
    persistSaveData(nextSingle.nextSave);
    const reloaded2 = loadSaveData();
    assert.equal(reloaded2.totalPulls, 91);
    if (unlockedBefore.luna) assert.equal(reloaded2.lunaUnlocked, true);
    if (unlockedBefore.lyra) assert.equal(reloaded2.lyraUnlocked, true);
    if (unlockedBefore.witch) assert.equal(reloaded2.witchUnlocked, true);
    if (unlockedBefore.lyria) assert.equal(reloaded2.lyriaUnlocked, true);
    if (unlockedBefore.ren) assert.equal(reloaded2.renUnlocked, true);
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
  }
});

test('Ren Weakness Sight scales Crit at 50 hits (capped at 50%), ignores items/subskills, and locks chests/drafts/saved runs', () => {
  const base = createInitialSaveData();
  const renSave: SaveData = {
    ...base,
    selectedCharacter: 'ren',
    renUnlocked: true,
    characterLevels: { ...base.characterLevels, ren: 1 },
  };
  const dummyItems = [{ uid: 'i1', id: 'charm_crit' as const, level: 3 }, { uid: 'i2', id: 'cloak_vitality' as const, level: 3 }];
  const dummySubs = [{ id: 'sub_fireball' as const, level: 3 }];

  // < 50 hits -> base Weakness Sight (+18% crit + 12% base + 4% katana = 34%), items & subskills ignored
  const stats0 = computePlayerStats(renSave, dummyItems, undefined, dummySubs, 0);
  const stats49 = computePlayerStats(renSave, dummyItems, undefined, dummySubs, 49);
  assert.equal(stats0.maxHp, 1);
  assert.equal(stats0.maxMp, 999);
  assert.ok(stats0.critChance >= 0.3 && stats0.critChance < 0.45);
  assert.equal(stats49.critChance, stats0.critChance);

  // Also matches empty items/subskills (total prohibition)
  const statsClean = computePlayerStats(renSave, [], undefined, [], 0);
  assert.equal(stats0.attack, statsClean.attack);
  assert.equal(stats0.moveSpeedMult, statsClean.moveSpeedMult);
  assert.equal(stats0.critChance, statsClean.critChance);

  // >= 50 hits -> +50% Crit activated, strictly hard-capped at 0.50 (50%)
  const stats50 = computePlayerStats(renSave, [], undefined, [], 50);
  const stats120 = computePlayerStats(renSave, dummyItems, undefined, dummySubs, 120);
  assert.equal(stats50.critChance, 0.5);
  assert.equal(stats120.critChance, 0.5);

  // Supply chest offer for Ren must have 0 'item' choices, 1 'heal' + 3 'buff' choices
  const chestOpts = rollDungeonChestOffer([], 1, () => 0.42, 'id', 'ren');
  assert.equal(chestOpts.length, 4);
  assert.equal(chestOpts.filter((o) => o.kind === 'item').length, 0);
  assert.equal(chestOpts.filter((o) => o.kind === 'heal').length, 1);
  assert.equal(chestOpts.filter((o) => o.kind === 'buff').length, 3);

  // Post-stage draft for Ren must skip all sub-skills and run_hp_surge
  for (let i = 0; i < 6; i++) {
    const draft = rollPostStageSkillDraft(renSave, [], () => (i * 0.17) % 1, 'en');
    assert.equal(draft.length, 3);
    assert.equal(draft.some((d) => d.kind === 'sub'), false);
    assert.equal(draft.some((d) => d.id === 'run_hp_surge'), false);
  }

  // Saved run sanitizer strips any items & subskills when characterId is 'ren'
  const sanitizedRenRun = sanitizeSavedDungeonRun({
    stage: 2,
    subStage: 3,
    characterId: 'ren',
    hp: 1,
    mp: 999,
    runSubSkills: [{ id: 'sub_fireball', level: 2 }],
    runInventory: [{ uid: 'bad', id: 'boots_swift', level: 1 }],
  });
  assert.ok(sanitizedRenRun);
  assert.deepEqual(sanitizedRenRun.runSubSkills, []);
  assert.deepEqual(sanitizedRenRun.runInventory, []);
});

test('Permanent Achievements evaluate progress, prevent double-claims, and persist across localStorage reloads', () => {
  const store = new Map<string, string>();
  (globalThis as unknown as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
      setItem: (k: string, v: string) => store.set(k, String(v)),
      removeItem: (k: string) => store.delete(k),
      clear: () => store.clear(),
    },
  };

  try {
    assert.equal(ACHIEVEMENTS.length, 8);
    const base = createInitialSaveData();
    assert.equal(getClaimableAchievementCount(base), 0);

    // Reach thresholds for ach_first_blood (15 kills) & ach_dungeon_explorer (Stage 3)
    const progressed: SaveData = {
      ...base,
      highestStage: 3,
      bestiaryKills: { ...base.bestiaryKills, goblin: 10, skeleton: 7 },
    };
    assert.equal(getAchievementProgress(progressed, ACHIEVEMENTS.find((a) => a.id === 'ach_first_blood')!), 15);
    assert.equal(getClaimableAchievementCount(progressed), 2);

    // Incomplete achievement throws
    assert.throws(() => claimAchievementReward(progressed, 'ach_abyss_conqueror'));

    // Claim ach_first_blood grants full rewards once
    const firstAch = ACHIEVEMENTS.find((a) => a.id === 'ach_first_blood')!;
    const claimed = claimAchievementReward(progressed, 'ach_first_blood');
    assert.equal(claimed.nextSave.gems, progressed.gems + firstAch.rewardGems);
    assert.equal(claimed.nextSave.gold, progressed.gold + firstAch.rewardGold);
    assert.equal(claimed.nextSave.forgeShards, progressed.forgeShards + firstAch.rewardShards);
    assert.equal(claimed.nextSave.skillEssence, progressed.skillEssence + firstAch.rewardEssence);
    assert.ok(claimed.nextSave.claimedAchievementIds.includes('ach_first_blood'));
    assert.equal(getClaimableAchievementCount(claimed.nextSave), 1);

    // Duplicate claim throws
    assert.throws(() => claimAchievementReward(claimed.nextSave, 'ach_first_blood'));

    // Persist + reload preserves claimedAchievementIds and filters bogus IDs
    persistSaveData({
      ...claimed.nextSave,
      claimedAchievementIds: [...claimed.nextSave.claimedAchievementIds, 'nonexistent_ach'],
    });
    const reloaded = loadSaveData();
    assert.deepEqual(reloaded.claimedAchievementIds, ['ach_first_blood']);
    assert.equal(getClaimableAchievementCount(reloaded), 1);
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
  }
});

test('9 Run Buffs & 10 Run Debuffs catalogs localize cleanly and roll without duplicates per stage advance', () => {
  assert.equal(ALL_RUN_BUFF_IDS.length, 9);
  assert.equal(ALL_RUN_DEBUFF_IDS.length, 10);

  for (const id of ALL_RUN_BUFF_IDS) {
    assert.ok(RUN_BUFFS[id]);
    const idLoc = getLocalizedRunBuff(id, 'id');
    const enLoc = getLocalizedRunBuff(id, 'en');
    assert.ok(idLoc.name.length > 0 && idLoc.description.length > 0);
    assert.ok(enLoc.name.length > 0 && enLoc.description.length > 0);
  }
  for (const id of ALL_RUN_DEBUFF_IDS) {
    assert.ok(RUN_DEBUFFS[id]);
    const idLoc = getLocalizedRunDebuff(id, 'id');
    const enLoc = getLocalizedRunDebuff(id, 'en');
    assert.ok(idLoc.name.length > 0 && idLoc.description.length > 0);
    assert.ok(enLoc.name.length > 0 && enLoc.description.length > 0);
  }

  // Random rolls return unique Run Buff & Run Debuff IDs
  const baseSave = createInitialSaveData();
  for (let i = 0; i < 10; i++) {
    let seed = i * 13 + 7;
    const rng = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x80000000;
    };
    const buffs = rollRunBuffDraftChoices(3, [], false, rng);
    assert.equal(buffs.length, 3);
    assert.equal(new Set(buffs).size, 3);

    const debuffs = rollRunDebuffModifiers(3, [], rng);
    assert.equal(debuffs.length, 3);
    assert.equal(new Set(debuffs).size, 3);

    const stageDraft = rollStageRunDraft(baseSave, [], [], [], 2, rng, 'en');
    assert.equal(stageDraft.options.length, 3);
    assert.equal(stageDraft.debuffs.length, 2);
    assert.equal(new Set(stageDraft.debuffs.map((d) => d.id)).size, 2);
    assert.ok(stageDraft.options.some((o) => o.kind === 'run_buff'));
  }

  // Ren never rolls vital_ward or soul_siphon (1/1 HP invariant) and rolls all 3 choices
  const renSave: SaveData = { ...baseSave, selectedCharacter: 'ren' };
  for (let i = 0; i < 8; i++) {
    let seed = i * 31 + 3;
    const rng = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0x100000000;
    };
    const renBuffs = rollRunBuffDraftChoices(9, [], true, rng);
    assert.equal(renBuffs.includes('vital_ward'), false);
    assert.equal(renBuffs.includes('soul_siphon'), false);

    const renStageDraft = rollStageRunDraft(renSave, [], [], [], 1, rng, 'id');
    assert.equal(renStageDraft.options.length, 3);
    assert.equal(renStageDraft.options.some((o) => o.kind === 'sub'), false);
    assert.equal(
      renStageDraft.options.some((o) => o.id === 'vital_ward' || o.id === 'soul_siphon'),
      false
    );
  }
});

test('computeRunModifierEffects & computePlayerStats respect 50% cap, enemy scaling, and Ren immunities', () => {
  const baseSave = createInitialSaveData();
  const baseStats = computePlayerStats(baseSave);

  // Stack atk buffs past 50% cap -> clamped cleanly to +50%
  const cappedFx = computeRunModifierEffects(
    Array(8).fill('attack_surge'),
    [],
    false
  );
  assert.equal(cappedFx.atkPctDelta, 0.5);

  // Debuffs lower stats and scale foe parameters
  const cursedFx = computeRunModifierEffects(
    [],
    ['heavy_air', 'dulled_blade', 'fragile_guard', 'mana_drain', 'cursed_greed', 'frenzy_foes', 'ironclad_foes'],
    false
  );
  assert.ok(cursedFx.moveSpeedDelta < 0);
  assert.ok(cursedFx.atkPctDelta < 0);
  assert.ok(cursedFx.incomingDmgMult > 1);
  assert.ok(cursedFx.maxMpPenaltyPct > 0);
  assert.ok(cursedFx.rewardMult < 1);
  assert.ok(cursedFx.enemySpeedMult > 1);
  assert.ok(cursedFx.enemyCdMult < 1);
  assert.ok(cursedFx.enemyHpMult > 1);
  assert.ok(cursedFx.enemyDmgMitigationPct > 0);

  const buffedStats = computePlayerStats(
    baseSave,
    [],
    { atkPct: 0, speedPct: 0, critPct: 0, maxHpFlat: 0 },
    [],
    0,
    ['attack_surge', 'crit_edge', 'vital_ward', 'arcane_conduit'],
    []
  );
  assert.ok(buffedStats.attack > baseStats.attack);
  assert.ok(buffedStats.critChance > baseStats.critChance);
  assert.ok(buffedStats.maxHp > baseStats.maxHp);
  assert.ok(buffedStats.mpRegenPerSec > baseStats.mpRegenPerSec);

  // Ren keeps 1/1 HP and is immune to mana_drain & vital_ward/soul_siphon
  const renSave: SaveData = { ...baseSave, selectedCharacter: 'ren' };
  const renCursedFx = computeRunModifierEffects(
    ['vital_ward', 'soul_siphon', 'attack_surge'],
    ['mana_drain'],
    true
  );
  assert.equal(renCursedFx.maxHpBonusPct, 0);
  assert.equal(renCursedFx.lifestealBonus, 0);
  assert.equal(renCursedFx.maxMpPenaltyPct, 0);
  assert.equal(renCursedFx.mpRegenPenaltyPct, 0);
  const renStats = computePlayerStats(
    renSave,
    [],
    { atkPct: 0, speedPct: 0, critPct: 0, maxHpFlat: 0 },
    [],
    0,
    ['vital_ward', 'attack_surge'],
    ['mana_drain']
  );
  assert.equal(renStats.maxHp, 1);

  // Saved run sanitization preserves valid runBuffIds & runDebuffIds while stripping bogus entries
  const sanitized = sanitizeSavedDungeonRun({
    stage: 3,
    subStage: 2,
    characterId: 'velvera',
    hp: 150,
    mp: 100,
    runBuffIds: ['attack_surge', 'bogus_buff', 'crit_edge'],
    runDebuffIds: ['heavy_air', 'invalid_debuff', 'ironclad_foes'],
  });
  assert.ok(sanitized);
  assert.deepEqual(sanitized.runBuffIds, ['attack_surge', 'crit_edge']);
  assert.deepEqual(sanitized.runDebuffIds, ['heavy_air', 'ironclad_foes']);
});

test('Straight enemy projectile origin & velocity vector align identically with warning aim line', () => {
  const origin = computeEnemyProjectileOrigin(400, 300, 72, 1);
  assert.equal(origin.x, 418);
  assert.equal(origin.y, 328);

  const vel = computeStraightProjectileVelocity(origin.x, origin.y, 718, 428, 420);
  const crossProduct = vel.vx * (428 - origin.y) - vel.vy * (718 - origin.x);
  assert.ok(Math.abs(crossProduct) < 1e-6);
  const speed = Math.hypot(vel.vx, vel.vy);
  assert.ok(Math.abs(speed - 420) < 1e-6);
});

test('exterior4 white cloud portal connects to Kingdom City and Gems Ads grants +1999 Gems up to 3x/day persistently', () => {
  const exterior4Props = getLobbyRoomProps('exterior4', 'id');
  assert.equal(exterior4Props.length, 1);
  assert.equal(exterior4Props[0].kind, 'kingdom_portal');
  assert.equal(exterior4Props[0].x, 672);

  assert.equal(getLobbyRoomWidth('kingdom_city'), LOBBY_KINGDOM_W);
  assert.equal(getLobbyRoomSpawnX('kingdom_city'), 330);
  assert.equal(getLobbyRoomSpawnFacing('kingdom_city'), 1);
  assert.equal(getLobbyRoomSpawnX('exterior4', 'monolith'), 610);

  const kingdomProps = getLobbyRoomProps('kingdom_city', 'en');
  assert.equal(kingdomProps.length, 1);
  assert.equal(kingdomProps[0].kind, 'return_cliff_portal');
  assert.equal(kingdomProps[0].x, 220);

  // Gems Ads +1999 reward, max 3x/day, persistence, and daily reset
  const store = new Map<string, string>();
  const prevWindow = (globalThis as unknown as { window?: unknown }).window;
  (globalThis as unknown as { window: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    },
  };
  try {
    const day1 = getTodayDateKey();
    const day2 = getTodayDateKey(new Date(Date.now() + 86_400_000));
    let save = createInitialSaveData();
    const startGems = save.gems;
    assert.equal(getRemainingGemsAdsCount(save, day1), GEMS_ADS_DAILY_LIMIT);

    const w1 = claimGemsAdReward(save, day1);
    assert.equal(w1.rewardGems, GEMS_ADS_REWARD_GEMS);
    assert.equal(GEMS_ADS_REWARD_GEMS, 1999);
    assert.equal(w1.nextSave.gems, startGems + 1999);
    assert.equal(w1.remaining, 2);

    const w2 = claimGemsAdReward(w1.nextSave, day1);
    assert.equal(w2.nextSave.gems, startGems + 3998);
    assert.equal(w2.remaining, 1);

    const w3 = claimGemsAdReward(w2.nextSave, day1);
    assert.equal(w3.nextSave.gems, startGems + 5997);
    assert.equal(w3.remaining, 0);

    assert.throws(() => claimGemsAdReward(w3.nextSave, day1));

    // Persist & reload keeps 0/3 used count & Gems balance for day1
    persistSaveData(w3.nextSave);
    const reloaded = loadSaveData();
    assert.equal(reloaded.gems, startGems + 5997);
    assert.equal(reloaded.gemsAds?.dateKey, day1);
    assert.equal(reloaded.gemsAds?.watchedToday, 3);
    assert.equal(getRemainingGemsAdsCount(reloaded, day1), 0);

    // Calendar date rollover resets remaining count back to 3/3
    const nextDaySynced = syncGemsAdsDate(reloaded, day2);
    assert.equal(getRemainingGemsAdsCount(nextDaySynced, day2), 3);
    const wNextDay = claimGemsAdReward(nextDaySynced, day2);
    assert.equal(wNextDay.nextSave.gems, startGems + 5997 + 1999);
    assert.equal(wNextDay.remaining, 2);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as unknown as { window?: unknown }).window;
    } else {
      (globalThis as unknown as { window: unknown }).window = prevWindow;
    }
  }
});

test('all 16 monster types map to valid non-overlapping grid cells on image_88fb6407.png', () => {
  assert.equal(MONSTER_SHEET_PATH, './assets/aistudio/image_88fb6407.png');
  assert.equal(MONSTER_CELL_TYPES.length, 16);
  assert.equal(ALL_MONSTER_TYPES.length, 16);

  for (const monsterType of ALL_MONSTER_TYPES) {
    const cell = MONSTER_SHEET_CELLS[monsterType];
    assert.ok(cell, `Missing cell spec for ${monsterType}`);
    assert.ok(cell.x >= 0 && cell.y >= 0);
    assert.ok(cell.w > 100 && cell.h > 100);
    assert.ok(cell.x + cell.w <= MONSTER_SHEET_WIDTH);
    assert.ok(cell.y + cell.h <= MONSTER_SHEET_HEIGHT);
  }

  for (let i = 0; i < MONSTER_CELL_TYPES.length; i++) {
    for (let j = i + 1; j < MONSTER_CELL_TYPES.length; j++) {
      const a = MONSTER_SHEET_CELLS[MONSTER_CELL_TYPES[i]];
      const b = MONSTER_SHEET_CELLS[MONSTER_CELL_TYPES[j]];
      const overlapX = a.x < b.x + b.w && a.x + a.w > b.x;
      const overlapY = a.y < b.y + b.h && a.y + a.h > b.y;
      assert.equal(
        overlapX && overlapY,
        false,
        `Monster cells ${MONSTER_CELL_TYPES[i]} and ${MONSTER_CELL_TYPES[j]} must not overlap`
      );
    }
  }
});

test('Gacha Pull Record & History rarity filter and sort prioritize SSR > SR > R accurately', () => {
  const records: PullRecord[] = [
    {
      id: 'p1',
      itemId: 'rune_cathedral_ash',
      name: 'Rune R1',
      rarity: 'R',
      category: 'Demon Rune',
      isDuplicate: false,
      gemsSpent: 160,
      timestamp: 1000,
      pullIndex: 1,
    },
    {
      id: 'p2',
      itemId: 'char_luna_ssr',
      name: 'Luna',
      rarity: 'SSR',
      category: 'Character',
      isDuplicate: false,
      gemsSpent: 160,
      timestamp: 2000,
      pullIndex: 2,
    },
    {
      id: 'p3',
      itemId: 'skin_eclipse_edge',
      name: 'Eclipse Edge',
      rarity: 'SR',
      category: 'Weapon Skin',
      isDuplicate: false,
      gemsSpent: 160,
      timestamp: 3000,
      pullIndex: 3,
    },
    {
      id: 'p4',
      itemId: 'rune_violet_claw',
      name: 'Rune R2',
      rarity: 'R',
      category: 'Demon Rune',
      isDuplicate: true,
      gemsSpent: 160,
      timestamp: 4000,
      pullIndex: 4,
    },
    {
      id: 'p5',
      itemId: 'char_ren_ssr',
      name: 'Ren',
      rarity: 'SSR',
      category: 'Character',
      isDuplicate: false,
      gemsSpent: 160,
      timestamp: 5000,
      pullIndex: 5,
    },
  ];

  const counts = getPullRecordRarityCounts(records);
  assert.deepEqual(counts, { ALL: 5, SSR: 2, SR: 1, R: 2 });

  const newestAll = filterAndSortPullRecords(records, 'ALL', 'newest');
  assert.deepEqual(
    newestAll.map((r) => r.pullIndex),
    [5, 4, 3, 2, 1]
  );

  const raritySorted = filterAndSortPullRecords(records, 'ALL', 'rarity');
  assert.deepEqual(
    raritySorted.map((r) => `${r.rarity}:${r.pullIndex}`),
    ['SSR:5', 'SSR:2', 'SR:3', 'R:4', 'R:1']
  );

  const onlySsr = filterAndSortPullRecords(records, 'SSR', 'newest');
  assert.deepEqual(
    onlySsr.map((r) => r.name),
    ['Ren', 'Luna']
  );

  const onlySr = filterAndSortPullRecords(records, 'SR', 'rarity');
  assert.deepEqual(
    onlySr.map((r) => r.name),
    ['Eclipse Edge']
  );

  const onlyR = filterAndSortPullRecords(records, 'R', 'newest');
  assert.deepEqual(
    onlyR.map((r) => r.pullIndex),
    [4, 1]
  );
});

test('VisualPool, SkillVfxPool, and acquirePooledSlot enforce fixed caps, immediate expiry, and zero array growth under heavy stress', () => {
  // 1. acquirePooledSlot prefers inactive slots before overwriting active slots
  const slots = [
    { id: 0, active: true },
    { id: 1, active: false },
    { id: 2, active: true },
  ];
  const cursor = { value: 0 };
  const acquiredIdle = acquirePooledSlot(slots, cursor);
  assert.equal(acquiredIdle.id, 1);
  acquiredIdle.active = true;

  // When saturated, overwrites oldest slot at cursor cleanly without growing array
  const acquiredOverwrite = acquirePooledSlot(slots, cursor);
  assert.equal(acquiredOverwrite.id, 2);
  assert.equal(slots.length, 3);

  // 2. VisualPool maintains fixed capacity under 1,000 bursts/arcs/texts/afterimages
  const pool = new VisualPool(240, 22, 44, 14);
  for (let i = 0; i < 1000; i++) {
    pool.spawnBurst(100 + i, 200, 30, ['#A855F7', '#FACC15'], 50, 220, 3, true);
    pool.spawnSlashArc(100, 200, 1, 70, -1.1, 1.1, '#F8FAFC', '#A855F7', 6, 0.14, 'skill');
    pool.spawnText(100, 150, String(i), '#FACC15', 1, 'crit');
    pool.spawnAfterimage(100, 200, 1, '#C084FC');
  }
  assert.equal(pool.particles.length, 240);
  assert.equal(pool.arcs.length, 22);
  assert.equal(pool.texts.length, 44);
  assert.equal(pool.afterimages.length, 14);

  const midStats = pool.getActiveStats();
  assert.equal(midStats.activeParticles, 240);
  assert.equal(midStats.activeArcs, 22);
  assert.equal(midStats.activeTexts, 44);
  assert.equal(midStats.activeAfterimages, 14);

  // Deactivate finished items immediately on update
  pool.update(1.5);
  const expiredStats = pool.getActiveStats();
  assert.deepEqual(expiredStats, {
    activeParticles: 0,
    activeArcs: 0,
    activeTexts: 0,
    activeAfterimages: 0,
  });

  // 3. SkillVfxPool maintains fixed capacity (44) and recycles cleanly
  const vfxPool = new SkillVfxPool(44);
  for (let i = 0; i < 200; i++) {
    vfxPool.spawn({
      kind: 'eclipse_dome',
      x: 300 + i,
      y: 400,
      tx: 320,
      ty: 400,
      facing: 1,
      radius: 90,
      angle: 0,
      maxLife: 0.45,
      color: '#A855F7',
      coreColor: '#F3E8FF',
      accentColor: '#38BDF8',
      orbitCount: 6,
      followPlayer: false,
      trackTargetToPlayer: false,
    });
  }
  assert.equal(vfxPool.items.length, 44);
  assert.equal(vfxPool.getActiveCount(), 44);

  vfxPool.update(0.6, 300, 400);
  assert.equal(vfxPool.getActiveCount(), 0);

  // Re-spawning after expiry reuses slots
  vfxPool.spawn({
    kind: 'scythe_eclipse',
    x: 100,
    y: 200,
    tx: 120,
    ty: 200,
    facing: -1,
    radius: 75,
    angle: 0.4,
    maxLife: 0.3,
    color: '#A855F7',
    coreColor: '#F3E8FF',
    accentColor: '#38BDF8',
    orbitCount: 4,
    followPlayer: false,
    trackTargetToPlayer: false,
  });
  assert.equal(vfxPool.getActiveCount(), 1);
  vfxPool.clear();
  assert.equal(vfxPool.getActiveCount(), 0);
});

test('per-character Story Mode campaigns cover Velvera, Ren, Lyra, Lyria, and Luna with ID/EN arcs, distinct Lyra vs Lyria lore, and persistent progression', () => {
  const requiredHeroes = ['velvera', 'ren', 'lyra', 'lyria', 'luna'] as const;
  for (const charId of requiredHeroes) {
    assert.ok(STORY_CHARACTER_ORDER.includes(charId), `Missing ${charId} in STORY_CHARACTER_ORDER`);
    const campaign = getCharacterStoryCampaign(charId);
    assert.ok(campaign.backstoryId.length > 20);
    assert.ok(campaign.backstoryEn.length > 20);
    assert.ok(campaign.epilogueTitleId.length > 3);
    assert.ok(campaign.epilogueTitleEn.length > 3);
    assert.ok(campaign.epilogueLines.length >= 1);
    assert.equal(campaign.chapters.length, STORY_CHAPTER_COUNT);

    const hasOuter = campaign.chapters.some((c) => c.locationTag === 'luar_kuil');
    const hasInner = campaign.chapters.some((c) => c.locationTag === 'dalam_kuil');
    assert.equal(hasOuter, true, `${charId} story must include Luar Kuil chapters`);
    assert.equal(hasInner, true, `${charId} story must include Dalam Kuil chapters`);

    for (let idx = 0; idx < campaign.chapters.length; idx++) {
      const ch = campaign.chapters[idx];
      assert.equal(ch.chapterNumber, idx + 1);
      assert.ok(ch.titleId.length > 3 && ch.titleEn.length > 3);
      assert.ok(ch.summaryId.length > 10 && ch.summaryEn.length > 10);
      assert.ok(ch.prologue.length >= 1);
      assert.ok(ch.outro.length >= 1);
      assert.ok(ch.startSubStage <= ch.endSubStage);
    }
  }

  // Distinct Lyra (Martial Chi) vs Lyria (Astral Spell Book) identity
  const lyraStory = getCharacterStoryCampaign('lyra');
  const lyriaStory = getCharacterStoryCampaign('lyria');
  assert.match(lyraStory.backstoryId, /Chi|Iron Knuckle|bela diri/i);
  assert.doesNotMatch(lyraStory.backstoryId, /Abyssal Codex|Spell Book/i);
  assert.match(lyriaStory.backstoryId, /Abyssal Codex|Spell Book/i);
  assert.doesNotMatch(lyriaStory.backstoryId, /Iron Knuckle/i);
  assert.equal(getStoryLocationBadge('luar_kuil', 'id'), 'Luar Kuil');
  assert.equal(getStoryLocationBadge('dalam_kuil', 'en'), 'Inner Temple');

  // Ren special rule notice & gameplay compatibility
  const renStory = getCharacterStoryCampaign('ren');
  assert.match(renStory.specialRuleNoteId ?? '', /1\/1 HP/);
  assert.match(renStory.specialRuleNoteEn ?? '', /1\/1 HP/);

  // Sequential per-character unlocking & non-duplicate first-clear rewards without mutating Gacha unlocks
  let save = createInitialSaveData();
  assert.equal(save.renUnlocked, false);
  assert.equal(isStoryChapterUnlocked(save.storyProgress, 'ren', 1), true);
  assert.equal(isStoryChapterUnlocked(save.storyProgress, 'ren', 2), false);

  const gemsBefore = save.gems;
  const ch1 = completeStoryChapter(save, 'ren', 1, 1000);
  save = ch1.nextSave;
  assert.equal(ch1.isFirstClear, true);
  assert.equal(ch1.storyJustCompleted, false);
  assert.ok(ch1.rewardGems > 0 && save.gems === gemsBefore + ch1.rewardGems);
  assert.equal(isStoryChapterUnlocked(save.storyProgress, 'ren', 2), true);
  assert.equal(isStoryChapterUnlocked(save.storyProgress, 'velvera', 2), false);
  assert.equal(save.renUnlocked, false); // Gacha lock stays intact

  // Replaying chapter 1 grants no duplicate first-clear reward
  const replayCh1 = completeStoryChapter(save, 'ren', 1, 2000);
  assert.equal(replayCh1.isFirstClear, false);
  assert.equal(replayCh1.rewardGems, 0);
  assert.equal(replayCh1.nextSave.gems, save.gems);

  // Completing chapters 2..4 finishes Ren's story and triggers storyJustCompleted
  save = completeStoryChapter(save, 'ren', 2, 3000).nextSave;
  save = completeStoryChapter(save, 'ren', 3, 4000).nextSave;
  const ch4 = completeStoryChapter(save, 'ren', 4, 5000);
  save = ch4.nextSave;
  assert.equal(ch4.storyJustCompleted, true);
  assert.equal(save.storyProgress?.ren.storyCompleted, true);
  assert.deepEqual(save.storyProgress?.ren.completedChapters, [1, 2, 3, 4]);

  // Persistence round-trip & malformed payload sanitization
  const restoredProgress = sanitizeStoryProgress(JSON.parse(JSON.stringify(save.storyProgress)));
  assert.equal(restoredProgress.ren.storyCompleted, true);
  assert.deepEqual(restoredProgress.ren.completedChapters, [1, 2, 3, 4]);
  assert.equal(restoredProgress.velvera.unlockedChapter, 1);

  const malformed = sanitizeStoryProgress({
    ren: { unlockedChapter: 99, completedChapters: [1, 99, -2, 1], storyCompleted: false },
    lyria: 'corrupt',
  });
  assert.deepEqual(malformed.ren.completedChapters, [1]);
  assert.equal(malformed.ren.unlockedChapter, STORY_CHAPTER_COUNT);
  assert.deepEqual(malformed.lyria, createInitialStoryProgress().lyria);

  // Resetting one hero story leaves other heroes untouched
  const afterReset = resetCharacterStoryProgress(save, 'ren');
  assert.equal(afterReset.storyProgress?.ren.storyCompleted, false);
  assert.deepEqual(afterReset.storyProgress?.ren.completedChapters, []);
});

test('57. Velvera 24-frame running sheet mapping, stride sync & total removal of walking state', () => {
  assert.equal(VELVERA_RUN_SHEET_24_PATH, './assets/aistudio/image_62d66113.png');
  assert.equal(VELVERA_RUN_FRAME_COUNT, 24);
  assert.equal(VELVERA_RUN_24_PHASES.length, 24);
  assert.ok(VELVERA_RUN_STRIDE_PX > 0 && HERO_RUN_STRIDE_PX > 0);

  // Exact phase order across the 4x6 24-frame cycle:
  // 1 Contact, 2-3 Support, 4-11 Thrust, 12-16 Flight, 17 Landing/Contact 2, 18-19 & 21 Support 2, 20 & 22 Thrust 2, 23-24 Flight 2
  assert.equal(VELVERA_RUN_24_PHASES[0], 'contact');
  assert.equal(VELVERA_RUN_24_PHASES[1], 'support');
  assert.equal(VELVERA_RUN_24_PHASES[2], 'support');
  for (let i = 3; i <= 10; i++) assert.equal(VELVERA_RUN_24_PHASES[i], 'thrust');
  for (let i = 11; i <= 15; i++) assert.equal(VELVERA_RUN_24_PHASES[i], 'flight');
  assert.equal(VELVERA_RUN_24_PHASES[16], 'landing_contact_2');
  assert.equal(VELVERA_RUN_24_PHASES[17], 'support_2');
  assert.equal(VELVERA_RUN_24_PHASES[18], 'support_2');
  assert.equal(VELVERA_RUN_24_PHASES[19], 'thrust_2');
  assert.equal(VELVERA_RUN_24_PHASES[20], 'support_2');
  assert.equal(VELVERA_RUN_24_PHASES[21], 'thrust_2');
  assert.equal(VELVERA_RUN_24_PHASES[22], 'flight_2');
  assert.equal(VELVERA_RUN_24_PHASES[23], 'flight_2');

  // Walking frames have zero special mapping anywhere in pose mappers
  assert.equal(getVelveraRun24GridPos('walk0'), null);
  assert.equal(getVelveraPoseKey('walk0'), 'idle');
  assert.equal(getSheetPoseKey('walk0'), 'idle');
  assert.equal(getLunaPoseKey('walk0'), 'idle');

  // All 24 running frames map to 4x6 grid cells (row 0..3, col 0..5) and pose 'run'
  for (let i = 0; i < VELVERA_RUN_FRAME_COUNT; i++) {
    const f = `run${i}`;
    assert.deepEqual(getVelveraRun24GridPos(f), {
      index: i,
      row: Math.floor(i / 6),
      col: i % 6,
      phase: VELVERA_RUN_24_PHASES[i],
    });
    assert.equal(getVelveraPoseKey(f), 'run');
    assert.equal(getSheetPoseKey(f), 'run');
    assert.equal(getLunaPoseKey(f), 'run');
  }
  assert.equal(getVelveraRun24GridPos('dash')?.index, 11);
  assert.equal(getVelveraRun24GridPos('idle0'), null);

  // Horizontal movement immediately targets full running speed (zero walk phase)
  assert.equal(getVelveraTargetMoveSpeed(1, 1.0, 1.0), VELVERA_RUN_SPEED);
  assert.equal(getVelveraTargetMoveSpeed(-1, 1.0, 1.0), -VELVERA_RUN_SPEED);
  assert.equal(getVelveraTargetMoveSpeed(0, 1.0, 1.0), 0);

  // 24-frame running cycle advances deterministically synced with VELVERA_RUN_STRIDE_PX and loops back to run0
  const runFrames: string[] = [];
  for (let s = 0; s < VELVERA_RUN_FRAME_COUNT; s++) {
    runFrames.push(resolveVelveraMoveFrame(s * VELVERA_RUN_STRIDE_PX + 1));
  }
  assert.equal(runFrames.length, 24);
  assert.equal(runFrames[0], 'run0');
  assert.equal(runFrames[23], 'run23');
  assert.equal(resolveVelveraMoveFrame(VELVERA_RUN_FRAME_COUNT * VELVERA_RUN_STRIDE_PX), 'run0');
});

test('58. Stage debuffs replace previous stage debuffs cleanly and restore impacted stats', () => {
  const save = createInitialSaveData();
  const baseStats = computePlayerStats(save, [], undefined, [], 0, [], []);
  const stage1Stats = computePlayerStats(save, [], undefined, [], 0, [], ['dulled_blade', 'heavy_air']);
  assert.ok(stage1Stats.attack < baseStats.attack);
  assert.ok(stage1Stats.moveSpeedMult < baseStats.moveSpeedMult);

  // Rolling next stage draft prefers a different debuff and replacing clears old debuff penalties
  const draft2 = rollStageRunDraft(save, [], [], ['dulled_blade'], 1, () => 0.25);
  assert.equal(draft2.debuffs.length, 1);
  const replacedIds = draft2.debuffs.map((d) => d.id);
  const replacedEffects = computeRunModifierEffects([], replacedIds, false);
  assert.equal(replacedIds.length, 1);
  // Replacing with a single non-dulled_blade debuff restores attack back to baseline (instead of stacking)
  if (!replacedIds.includes('dulled_blade')) {
    const stage2Stats = computePlayerStats(save, [], undefined, [], 0, [], replacedIds);
    assert.equal(stage2Stats.attack, baseStats.attack);
    assert.equal(replacedEffects.atkPctDelta, 0);
  }
});

test('59. Velvera 5 weapon skins emit distinct elemental palettes and all 6 heroes use unique movement profiles', () => {
  const base = createInitialSaveData();
  const styles = Object.keys(BLADE_STYLES) as BladeStyleId[];
  assert.equal(styles.length, 5);
  assert.equal(BLADE_STYLES.starfall_reaver.shopPrice, 6800);
  const forgedTo7 = forgeWeapon({
    ...base,
    gold: 99999,
    forgeShards: 999,
    weapon: { ...base.weapon, forgeLevel: 6 },
  });
  assert.equal(forgedTo7.weapon.forgeLevel, 7);
  assert.ok(forgedTo7.unlockedBladeStyles.includes('starfall_reaver'));

  const themes = new Set(styles.map((s) => getVelveraSkinTheme(s)));
  assert.deepEqual(themes, new Set(['abyss', 'soulfire', 'thundersoul', 'crimson_thorn', 'starfall']));

  // Non-abyss Velvera skins never leak default violet hexes into skill VFX palettes
  for (const style of styles) {
    const skinSave: SaveData = {
      ...base,
      selectedCharacter: 'velvera',
      weapon: { ...base.weapon, style },
    };
    const pal = getWeaponSkillVfxPalette(skinSave);
    const vis = getVelveraSkinVisualColors(style, base.weapon.aura);
    if (style !== 'abyss_fang') {
      assert.notEqual(pal.primary.toUpperCase(), '#A855F7');
      assert.notEqual(pal.primary.toUpperCase(), '#C084FC');
      assert.notEqual(vis.mid.toUpperCase(), '#7E22CE');
    }
  }

  // Hero-specific movement profiles prevent generic dash-slide poses across all 6 heroes
  const heroes = ['velvera', 'ren', 'luna', 'lyra', 'witch', 'lyria'] as const;
  const kinds = new Set<string>();
  for (const hero of heroes) {
    const prof = getCharacterMovementProfile(hero);
    kinds.add(prof.movementKind);
    assert.equal(prof.usesDashSlideFrame, false, `${hero} should never use static dash slide frame`);
  }
  assert.equal(kinds.size, 6);
  assert.equal(getCharacterMovementProfile('velvera').usesRunningFramesDuringSkill, true);
  assert.equal(getCharacterMovementProfile('ren').usesRunningFramesDuringSkill, false);
  assert.equal(getCharacterMovementProfile('ren').movementKind, 'instant_blink');
});

test('60. Lyra Dragon Kick VFX pool, Ren preservation, straight monster projectiles, and non-stacking debuffs', () => {
  // SkillVfxPool supports dragon_manifest_breath cleanly with ring-buffer reuse
  const vfxPool = new SkillVfxPool(12);
  vfxPool.spawn({
    kind: 'dragon_manifest_breath',
    x: 420,
    y: 440,
    tx: 760,
    ty: 440,
    facing: 1,
    radius: 345,
    angle: 0,
    maxLife: 0.42,
    color: '#DC2626',
    coreColor: '#FEF08A',
    accentColor: '#F59E0B',
    orbitCount: 14,
    followPlayer: false,
    trackTargetToPlayer: false,
  });
  assert.equal(vfxPool.getActiveCount(), 1);
  assert.equal(vfxPool.items[0].kind, 'dragon_manifest_breath');
  assert.equal(ACTIVE_SKILLS.lyra_cyclone_kick.name, 'Dragon Kick');

  // Ren remains locked to 1/1 HP, single-slot Blink 1.5s CD, and non-running Blink
  const baseSave = createInitialSaveData();
  const renSave: SaveData = {
    ...baseSave,
    selectedCharacter: 'ren',
  };
  const renStats = computePlayerStats(renSave, [], undefined, [], 50);
  assert.equal(renStats.maxHp, 1);
  assert.equal(renStats.critChance >= 0.5, true);
  assert.deepEqual(getCharacterActiveSkills('ren'), ['ren_blink']);
  assert.equal(ACTIVE_SKILLS.ren_blink.cooldown, 1.5);
  assert.equal(getCharacterMovementProfile('ren').usesRunningFramesDuringSkill, false);

  // Straight monster projectiles (arrows/bolts/spores/hex) maintain exact straight line direction
  const origin = computeEnemyProjectileOrigin(332, 400, 72, -1);
  assert.ok(origin.x < 332);
  const straightVel = computeStraightProjectileVelocity(origin.x, origin.y, 120, 400, 390);
  assert.ok(straightVel.vx < 0);
  assert.ok(Math.abs(Math.hypot(straightVel.vx, straightVel.vy) - 390) < 0.5);

  // Every monster in ALL_MONSTER_TYPES has a corresponding sheet cell and bestiary entry
  assert.equal(ALL_MONSTER_TYPES.length, 16);
  for (const m of ALL_MONSTER_TYPES) {
    assert.ok(MONSTER_CELL_TYPES.includes(m));
  }
});

test('61. Ren 24-frame running sheet mapping, stride synchronization, and non-walking ground movement', () => {
  assert.equal(REN_RUN_SHEET_24_PATH, './assets/aistudio/image_45d1fb5c.png');
  assert.equal(REN_RUN_FRAME_COUNT, 24);
  assert.ok(REN_RUN_STRIDE_PX > 0);

  // Walking pose & dash slide never route to Ren's 24-frame running grid
  assert.equal(getRenRun24GridPos('walk0'), null);
  assert.equal(getRenRun24GridPos('idle0'), null);
  assert.equal(getRenRun24GridPos('dash'), null);

  // All 24 frames resolve cleanly across the 4x6 grid
  for (let i = 0; i < REN_RUN_FRAME_COUNT; i++) {
    const f = `run${i}`;
    assert.deepEqual(getRenRun24GridPos(f), {
      index: i,
      row: Math.floor(i / 6),
      col: i % 6,
    });
    assert.equal(getSheetPoseKey(f), 'run');
  }

  // Distance-synced stride progression cycles smoothly from run0..run23 and wraps back to run0
  const frames: string[] = [];
  for (let s = 0; s < REN_RUN_FRAME_COUNT; s++) {
    frames.push(resolveRenMoveFrame(s * REN_RUN_STRIDE_PX + 1));
  }
  assert.equal(frames[0], 'run0');
  assert.equal(frames[23], 'run23');
  assert.equal(resolveRenMoveFrame(REN_RUN_FRAME_COUNT * REN_RUN_STRIDE_PX), 'run0');
  assert.equal(resolveRenMoveFrame(Number.NaN), 'run0');
});

test('62. Anti-white-screen canvas/transition guards and 30 FPS mobile frame pacing', () => {
  // Invalid / NaN / extreme mobile DPR values always clamp into safe GPU bounds
  const mobileHighDpr = clampCanvasBackingSize(844, 390, 4, 2_200_000, 2048);
  assert.ok(mobileHighDpr.backingW > 0 && mobileHighDpr.backingW <= 2048);
  assert.ok(mobileHighDpr.backingH > 0 && mobileHighDpr.backingH <= 2048);
  assert.ok(mobileHighDpr.backingW * mobileHighDpr.backingH <= 2_200_000);
  assert.ok(mobileHighDpr.dpr <= 1.25);

  const invalidSize = clampCanvasBackingSize(Number.NaN, -50, Number.POSITIVE_INFINITY);
  assert.ok(invalidSize.cssW >= 320 && invalidSize.cssH >= 240);
  assert.ok(Number.isFinite(invalidSize.effectiveDprX) && invalidSize.effectiveDprX > 0);

  const nanCam = computeViewportCameraFit(0, Number.NaN, 1200, 720);
  assert.ok(Number.isFinite(nanCam.scale) && nanCam.scale > 0);
  assert.ok(Number.isFinite(nanCam.visibleWorldW) && nanCam.visibleWorldW > 0);

  // Source rect clipping rejects zero/NaN rects and clamps overhanging source rects safely
  assert.equal(computeSafeSrcRect(0, 100, 0, 0, 10, 10), null);
  assert.equal(computeSafeSrcRect(100, 100, Number.NaN, 0, 10, 10), null);
  assert.deepEqual(computeSafeSrcRect(100, 100, -5, 10, 50, 120), {
    sx: 0,
    sy: 10,
    sw: 45,
    sh: 90,
  });

  // Transition watchdog clears stuck overlays cleanly back to alpha 0
  assert.equal(computeLobbyTransitionAlpha('fade_out', 0, true), 0);
  assert.equal(computeLobbyTransitionAlpha('hold', 0.6, true), 1);
  assert.equal(computeLobbyTransitionAlpha('hold', LOBBY_TRANSITION_WATCHDOG_SEC + 0.1, true), 0);

  let tr = {
    ...createIdleLobbyTransition(),
    active: true,
    phase: 'fade_out' as const,
    targetRoom: 'exterior' as const,
  };
  const stepHold = stepLobbyTransition({ ...tr, timer: 0.45 }, 0.05);
  assert.equal(stepHold.shouldSwapRoom, true);
  assert.equal(stepHold.next.phase, 'hold');
  let cur = stepHold.next;
  let finished = false;
  for (let i = 0; i < 20 && !finished; i++) {
    const res = stepLobbyTransition(cur, 0.05);
    cur = res.next;
    finished = res.finished;
  }
  assert.equal(finished, true);
  assert.equal(cur.active, false);
  assert.equal(cur.phase, 'none');

  const watchdogReset = stepLobbyTransition({ ...stepHold.next, timer: LOBBY_TRANSITION_WATCHDOG_SEC }, 0.016);
  assert.equal(watchdogReset.finished, true);
  assert.equal(watchdogReset.next.active, false);

  // 30 FPS frame pacing renders frame 1 immediately, skips 60Hz intermediate 16ms tick, renders at ~33ms, and clamps dt
  assert.equal(TARGET_RENDER_FPS, 30);
  let pacing = createFramePacingState();
  const f1 = stepFramePacing(pacing, 1000, 30);
  assert.equal(f1.shouldRender, true);
  assert.ok(Math.abs(f1.dt - 1 / 30) < 1e-4);
  pacing = f1.next;

  const skipped16ms = stepFramePacing(pacing, 1016.6, 30);
  assert.equal(skipped16ms.shouldRender, false);

  const rendered33ms = stepFramePacing(pacing, 1033.3, 30);
  assert.equal(rendered33ms.shouldRender, true);
  assert.ok(rendered33ms.dt > 0.025 && rendered33ms.dt <= MAX_FRAME_DT_SEC);
  pacing = rendered33ms.next;

  // Tab switch 5000ms gap clamps dt safely without spiral-of-death
  const afterTabSwitch = stepFramePacing(pacing, 6033.3, 30);
  assert.equal(afterTabSwitch.shouldRender, true);
  assert.equal(afterTabSwitch.dt, MAX_FRAME_DT_SEC);
});

test('63. Ren 24-frame Blink & Basic Attack character + pure VFX sheets, interpolation, and pooled tracking work accurately', () => {
  assert.equal(REN_BLINK_SHEET_24_PATH, './assets/aistudio/image_5fde8bc7.png');
  assert.equal(REN_BASIC_ATK_SHEET_24_PATH, './assets/aistudio/image_07ad29ca.png');
  assert.equal(REN_BLINK_VFX_SHEET_24_PATH, './assets/aistudio/image_af25221f.png');
  assert.equal(REN_BASIC_ATK_VFX_SHEET_24_PATH, './assets/aistudio/image_52ca6a64.png');
  assert.equal(REN_SHEET24_FRAME_COUNT, 24);

  // Grid resolution across all 24 Blink & Basic Attack frames (4x6 layout)
  for (let i = 0; i < REN_SHEET24_FRAME_COUNT; i++) {
    const bf = `blink_seq_${i}`;
    const af = `ren_atk_${i}`;
    assert.deepEqual(getRenBlink24GridPos(bf), {
      index: i,
      row: Math.floor(i / 6),
      col: i % 6,
    });
    assert.deepEqual(getRenBasicAtk24GridPos(af), {
      index: i,
      row: Math.floor(i / 6),
      col: i % 6,
    });
    assert.equal(getSheetPoseKey(bf), 'special');
    assert.equal(getSheetPoseKey(af), 'slash');
  }

  // Clamped progress resolves cleanly across 0..23
  assert.equal(resolveRenSheet24FrameIndex(-0.5), 0);
  assert.equal(resolveRenSheet24FrameIndex(Number.NaN), 0);
  assert.equal(resolveRenSheet24FrameIndex(0.9999), 23);
  assert.equal(resolveRenBlinkFrame(0), 'blink_seq_0');
  assert.equal(resolveRenBlinkFrame(0.5), 'blink_seq_12');
  assert.equal(resolveRenBlinkFrame(1.2), 'blink_seq_23');
  assert.equal(resolveRenBasicAtkFrame(0), 'ren_atk_0');
  assert.equal(resolveRenBasicAtkFrame(0.35), 'ren_atk_8');
  assert.equal(resolveRenBasicAtkFrame(1.0), 'ren_atk_23');

  // Shared Blink X interpolation holds origin during prep (frames 1..4), sweeps across 5..10, and locks destination at 11..24
  assert.equal(computeRenBlinkVisualX(200, 465, 0.1), 200);
  const midX = computeRenBlinkVisualX(200, 465, 0.292);
  assert.ok(midX > 200 && midX < 465);
  assert.equal(computeRenBlinkVisualX(200, 465, 0.45), 465);
  assert.equal(computeRenBlinkVisualX(200, 465, 1), 465);

  // SkillVfxPool keeps ren_basic_atk_sheet_vfx foot-locked and ren_blink_sheet_vfx target-foot-locked within fixed capacity
  const pool = new SkillVfxPool(2);
  pool.spawn({
    kind: 'ren_basic_atk_sheet_vfx',
    x: 100,
    y: 500,
    tx: 100,
    ty: 500,
    facing: 1,
    radius: 88,
    angle: 0,
    maxLife: 0.38,
    color: '#F59E0B',
    coreColor: '#FEF9C3',
    accentColor: '#DC2626',
    orbitCount: 1,
    followPlayer: true,
    trackTargetToPlayer: false,
  });
  pool.spawn({
    kind: 'ren_blink_sheet_vfx',
    x: 100,
    y: 500,
    tx: 365,
    ty: 500,
    facing: 1,
    radius: 96,
    angle: 0,
    maxLife: 0.42,
    color: '#F59E0B',
    coreColor: '#FEF08A',
    accentColor: '#DC2626',
    orbitCount: 4,
    followPlayer: false,
    trackTargetToPlayer: true,
  });
  pool.update(0.1, 390, 460, 500);
  assert.equal(pool.items[0].x, 390);
  assert.equal(pool.items[0].y, 500); // foot Y preserved, not center Y 460
  assert.equal(pool.items[1].x, 100); // origin stays anchored
  assert.equal(pool.items[1].tx, 390);
  assert.equal(pool.items[1].ty, 500);
  assert.equal(pool.items.length, 2);

  // Ren balance & identity remain preserved
  assert.equal(ACTIVE_SKILLS.ren_blink.cooldown, 1.5);
  const renSave: SaveData = {
    ...createInitialSaveData(),
    selectedCharacter: 'ren',
    renUnlocked: true,
  };
  const renStats = computePlayerStats(renSave);
  assert.equal(renStats.maxHp, 1);
  assert.equal(renStats.maxMp, 999);
});

test('64. New Game starter selection unlocks strictly 1 hero, persists across reload, and leaves others in Gacha pool', () => {
  // Choosing any starter hero unlocks only that 1 character and keeps all other 5 locked
  for (const starter of ALL_CHARACTER_IDS) {
    const initSave = createInitialSaveData(starter);
    assert.equal(initSave.selectedCharacter, starter);
    assert.equal(isCharacterUnlocked(initSave, starter), true);
    const unlockedList = ALL_CHARACTER_IDS.filter((id) => isCharacterUnlocked(initSave, id));
    assert.deepEqual(unlockedList, [starter]);
    if (starter !== 'velvera') {
      assert.equal(initSave.velveraUnlocked, false);
    }
  }

  // Distinct Lyria vs Lyra roster metadata
  assert.equal(CHARACTER_ROSTER.lyria.name, 'Lyria');
  assert.equal(CHARACTER_ROSTER.lyra.name, 'Lyra');

  // Mock localStorage reload preserves a non-Velvera starter (e.g. Lyria) without resetting to Velvera
  const store = new Map<string, string>();
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  };

  try {
    const starterSave = resetSaveData('lyria');
    assert.equal(starterSave.selectedCharacter, 'lyria');
    assert.equal(starterSave.lyriaUnlocked, true);
    assert.equal(starterSave.velveraUnlocked, false);
    assert.ok(store.has(SAVE_STORAGE_KEY));

    const reloaded = loadSaveData();
    assert.equal(reloaded.selectedCharacter, 'lyria');
    assert.equal(reloaded.lyriaUnlocked, true);
    assert.equal(reloaded.velveraUnlocked, false);

    // Gacha pool contains all 6 SSR heroes; hard pity index 0 unlocks Velvera while keeping Lyria unlocked
    assert.equal(ALL_SSR_HERO_POOL[0].id, FEATURED_CHARACTER.id);
    const pulledVelvera = performSinglePull(
      { ...reloaded, gems: 1600, pityCount: HARD_PITY_LIMIT - 1 },
      { rng: () => 0.01, now: 50000 }
    );
    assert.equal(pulledVelvera.record.itemId, FEATURED_CHARACTER.id);
    assert.equal(pulledVelvera.record.isDuplicate, false);
    assert.equal(pulledVelvera.nextSave.velveraUnlocked, true);
    assert.equal(pulledVelvera.nextSave.velveraAwakening, 0);
    assert.equal(pulledVelvera.nextSave.lyriaUnlocked, true);

    // Subsequent duplicate starter SSR pull grants Awakening +1 without resetting unlocked status
    const pulledLyriaDup = performSinglePull(
      { ...pulledVelvera.nextSave, pityCount: HARD_PITY_LIMIT - 1 },
      { rng: () => 4.5 / 6, now: 51000 }
    );
    assert.equal(pulledLyriaDup.record.isDuplicate, true);
    assert.equal(pulledLyriaDup.nextSave.lyriaUnlocked, true);
    assert.equal(pulledLyriaDup.nextSave.lyriaAwakening, 1);
    assert.equal(pulledLyriaDup.nextSave.velveraUnlocked, true);

    // Even non-SSR pulls preserve chosen starter and Gacha unlocks cumulatively
    const nonSsrPull = performSinglePull(
      { ...pulledLyriaDup.nextSave, pityCount: 0 },
      { rng: () => 0.99, now: 52000 }
    );
    assert.equal(nonSsrPull.nextSave.lyriaUnlocked, true);
    assert.equal(nonSsrPull.nextSave.velveraUnlocked, true);
    assert.equal(nonSsrPull.nextSave.lunaUnlocked, false);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }
});

test('65. Background audio lifecycle suspends playback on hidden/blur/freeze/unload and never resumes while backgrounded, muted, or user-paused', () => {
  let state = createInitialAudioBackgroundState(false);
  assert.equal(isAudioBackgrounded(state, false), false);
  assert.equal(
    shouldAllowAudioPlayback(state, false, {
      userUnlocked: true,
      muted: false,
      pausedByUser: false,
      gainScale: 0.56,
    }),
    true
  );

  // Suspending via hidden + blur marks audio backgrounded and queues resumeBgmPending
  state = reduceAudioSuspend(state, 'hidden', true);
  state = reduceAudioSuspend(state, 'blur', false);
  assert.equal(isAudioBackgrounded(state, true), true);
  assert.equal(state.resumeBgmPending, true);
  assert.equal(
    shouldAllowAudioPlayback(state, true, {
      userUnlocked: true,
      muted: false,
      pausedByUser: false,
      gainScale: 0.56,
    }),
    false
  );

  // Focus alone while still hidden keeps audio suspended
  const focusWhileHidden = reduceAudioForeground(state, 'focus', true);
  assert.equal(focusWhileHidden.canResumeNow, false);
  assert.equal(focusWhileHidden.shouldResumeBgm, false);
  state = focusWhileHidden.nextState;

  // Visible + foreground clears remaining background state and triggers single-shot resumeBgmPending
  const visibleReturn = reduceAudioForeground(state, 'visible', false);
  assert.equal(visibleReturn.canResumeNow, true);
  assert.equal(visibleReturn.shouldResumeBgm, true);
  assert.equal(visibleReturn.nextState.resumeBgmPending, false);

  // Freeze blocks playback until resume/pageshow; unload clears pending resume permanently
  const frozen = reduceAudioSuspend(visibleReturn.nextState, 'freeze', true);
  assert.equal(isAudioBackgrounded(frozen, false), true);
  assert.equal(
    shouldAllowAudioPlayback(frozen, false, {
      userUnlocked: true,
      muted: false,
      pausedByUser: false,
      gainScale: 0.56,
    }),
    false
  );
  const unloading = reduceAudioSuspend(frozen, 'unload', true);
  assert.equal(unloading.unloading, true);
  assert.equal(unloading.resumeBgmPending, false);

  // Even in foreground, muted / user-paused / zero-gain prevents playback
  const active = createInitialAudioBackgroundState(false);
  assert.equal(
    shouldAllowAudioPlayback(active, false, {
      userUnlocked: true,
      muted: true,
      pausedByUser: false,
      gainScale: 0.5,
    }),
    false
  );
  assert.equal(
    shouldAllowAudioPlayback(active, false, {
      userUnlocked: true,
      muted: false,
      pausedByUser: true,
      gainScale: 0.5,
    }),
    false
  );
  assert.equal(
    shouldAllowAudioPlayback(active, false, {
      userUnlocked: true,
      muted: false,
      pausedByUser: false,
      gainScale: 0,
    }),
    false
  );
});

test('66. Ren 24-frame Blink/Basic Attack sync, collision guards, SkillVfxPool lock, and custom mobile button persistence hold', () => {
  // Blink interruption guard prevents basic attack/dash mid-flight overlap while allowing late-frame cancel
  assert.equal(canInterruptRenBlink('instant_blink', 0.35), false);
  assert.equal(canInterruptRenBlink('instant_blink', 0.08), false);
  assert.equal(canInterruptRenBlink('instant_blink', 0.05), true);
  assert.equal(canInterruptRenBlink('sweep', 0.3), true);
  assert.equal(canInterruptRenBlink(null, 0.2), true);

  // Basic attack timings complete before next swing and strike near fiery frames 8..9 (index 7..8)
  for (const cd of [0.22, 0.26, 0.34, 0.4]) {
    const t = computeRenBasicAtkTimings(cd);
    assert.ok(t.maxTimer < cd, `maxTimer (${t.maxTimer}) must stay < cooldown (${cd})`);
    const hitProgress = t.strikeDelay / t.maxTimer;
    const frameIdx = resolveRenSheet24FrameIndex(hitProgress);
    assert.ok(frameIdx >= 6 && frameIdx <= 9, `strike frame ${frameIdx} should align with slash impact`);
  }

  // SkillVfxPool syncedProgress locks VFX during hitstop & clearByKind isolates targeted kind
  const vfx = new SkillVfxPool(4);
  vfx.spawn({
    kind: 'ren_basic_atk_sheet_vfx',
    x: 200,
    y: 400,
    tx: 200,
    ty: 400,
    facing: 1,
    radius: 88,
    angle: 0,
    maxLife: 0.25,
    color: '#F59E0B',
    coreColor: '#FEF9C3',
    accentColor: '#EF4444',
    orbitCount: 1,
    followPlayer: true,
    trackTargetToPlayer: false,
    syncedProgress: 0,
  });
  vfx.spawn({
    kind: 'eclipse_dome',
    x: 300,
    y: 350,
    tx: 300,
    ty: 350,
    facing: 1,
    radius: 90,
    angle: 0,
    maxLife: 0.5,
    color: '#38BDF8',
    coreColor: '#E0F2FE',
    accentColor: '#818CF8',
    orbitCount: 4,
    followPlayer: false,
    trackTargetToPlayer: false,
  });

  vfx.syncKindProgress('ren_basic_atk_sheet_vfx', 0.35, -1);
  // Simulate several hitstop ticks without changing syncedProgress -> synced VFX stays alive & pinned
  vfx.update(0.3, 210, 360, 400);
  assert.equal(vfx.items[0].active, true);
  assert.equal(vfx.items[0].syncedProgress, 0.35);
  assert.equal(vfx.items[0].facing, -1);
  assert.equal(vfx.items[1].active, true);

  vfx.clearByKind('ren_basic_atk_sheet_vfx');
  assert.equal(vfx.items[0].active, false);
  assert.equal(vfx.items[1].active, true);

  // Custom mobile control positions & sizes persist without auto-resetting
  const customControls = normalizeMobileControls({
    layoutVersion: MOBILE_CONTROLS_LAYOUT_VERSION,
    opacity: 75,
    buttons: {
      ...DEFAULT_MOBILE_CONTROLS.buttons,
      skill1: { offsetX: -14, offsetY: -8, scale: 1.15, opacity: 90 },
      jump: { offsetX: 10, offsetY: -6, scale: 1.25, opacity: 95 },
      interact: { offsetX: -22, offsetY: -18, scale: 1.05, opacity: 85 },
    },
  });
  assert.equal(customControls.buttons.skill1.offsetX, -14);
  assert.equal(customControls.buttons.skill1.scale, 1.15);
  assert.equal(customControls.buttons.jump.offsetX, 10);
  assert.equal(customControls.buttons.jump.scale, 1.25);
  assert.equal(customControls.buttons.interact.offsetX, -22);

  // Explicit reset restores defaults cleanly
  const store = new Map<string, string>();
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    },
  };
  try {
    persistMobileControls(customControls);
    assert.ok(store.has(MOBILE_CONTROLS_STORAGE_KEY));
    const resetResult = resetMobileControlsStorage();
    assert.deepEqual(resetResult, DEFAULT_MOBILE_CONTROLS);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }
});

test('67. Ren 3 skins (Crimson Ronin, Astral, Wraith), Blink icons, persistence, and snappy 30 FPS keyframe tempo hold cleanly', () => {
  // 4 skin entries (default + 3 skins) with distinct Blink names, weapon art, and Blink icon assets
  assert.deepEqual(REN_SKIN_ORDER, ['default', 'crimson_ronin', 'astral', 'wraith']);
  assert.equal(getRenBlinkDisplayName('default', 'id'), 'Blink');
  assert.equal(getRenBlinkDisplayName('crimson_ronin', 'id'), 'Crimson Blink');
  assert.equal(getRenBlinkDisplayName('astral', 'id'), 'Astral Blink');
  assert.equal(getRenBlinkDisplayName('wraith', 'id'), 'Wraith Blink');

  const blinkIcons = new Set(REN_SKIN_ORDER.map((id) => REN_SKIN_BLINK_ICON_PATHS[id]));
  const katanaArts = new Set(REN_SKIN_ORDER.map((id) => REN_SKIN_KATANA_PATHS[id]));
  const idlePoses = new Set(REN_SKIN_ORDER.map((id) => REN_SKIN_POSE_PATHS[id].idle));
  const jumpPoses = new Set(REN_SKIN_ORDER.map((id) => REN_SKIN_POSE_PATHS[id].jump));
  assert.equal(blinkIcons.size, 4);
  assert.equal(katanaArts.size, 4);
  assert.equal(idlePoses.size, 4);
  assert.equal(jumpPoses.size, 4);

  // Storage normalization & roundtrip persistence
  assert.equal(normalizeRenSkinId('crimson_ronin'), 'crimson_ronin');
  assert.equal(normalizeRenSkinId('astral'), 'astral');
  assert.equal(normalizeRenSkinId('wraith'), 'wraith');
  assert.equal(normalizeRenSkinId('unknown_skin'), 'default');
  assert.equal(normalizeRenSkinId(undefined), 'default');

  const store = new Map<string, string>();
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    },
  };
  try {
    const renSave = createInitialSaveData('ren');
    assert.equal(renSave.renSkin, 'default');
    renSave.renSkin = 'astral';
    persistSaveData(renSave);
    const reloaded = loadSaveData();
    assert.equal(reloaded.selectedCharacter, 'ren');
    assert.equal(reloaded.renSkin, 'astral');

    // Skin palettes override VFX colors cleanly while keeping Ren mechanics intact
    const crimsonPal = getWeaponSkillVfxPalette({ ...renSave, renSkin: 'crimson_ronin' });
    const astralPal = getWeaponSkillVfxPalette({ ...renSave, renSkin: 'astral' });
    const wraithPal = getWeaponSkillVfxPalette({ ...renSave, renSkin: 'wraith' });
    assert.notEqual(crimsonPal.primary, astralPal.primary);
    assert.notEqual(astralPal.primary, wraithPal.primary);
    assert.equal(getRenSkinDef('wraith').weaponNameEn, 'Ceremonial Blade');
    assert.equal(getRenBlinkAccentHex('crimson_ronin'), '#EF4444');
    assert.equal(getRenBlinkAccentHex('astral'), '#38BDF8');
    assert.equal(getRenBlinkAccentHex('wraith'), '#FACC15');

    // Ren gameplay invariants untouched (1/1 HP, endless MP, 1 active skill 1.5s CD)
    const stats = computePlayerStats({ ...renSave, renSkin: 'wraith' });
    assert.equal(stats.maxHp, 1);
    assert.equal(ACTIVE_SKILLS.ren_blink.cooldown, 1.5);
    assert.equal(Object.keys(REN_WEAPON_STYLES).length, 4);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }

  // Snappy 30 FPS compact keyframes stay ordered, in 0..23 bounds, and loop seamlessly
  assert.equal(VELVERA_RUN_KEYFRAMES_30FPS.length, 10);
  assert.equal(REN_RUN_KEYFRAMES_30FPS.length, 10);
  assert.equal(REN_BASIC_ATK_KEYFRAMES_30FPS.length, 8);
  assert.equal(REN_BLINK_KEYFRAMES_30FPS.length, 9);

  for (let i = 0; i < 10; i++) {
    assert.equal(
      resolveVelveraCompactRunFrame(i * VELVERA_COMPACT_RUN_STRIDE_PX),
      `run${VELVERA_RUN_KEYFRAMES_30FPS[i]}`
    );
    assert.equal(
      resolveRenCompactRunFrame(i * REN_COMPACT_RUN_STRIDE_PX),
      `run${REN_RUN_KEYFRAMES_30FPS[i]}`
    );
  }
  assert.equal(
    resolveRenCompactRunFrame(10 * REN_COMPACT_RUN_STRIDE_PX),
    `run${REN_RUN_KEYFRAMES_30FPS[0]}`
  );

  // Basic Attack & Blink compact frames advance strictly forward across 0..1 progress
  let prevAtkIdx = -1;
  for (let s = 0; s < REN_BASIC_ATK_KEYFRAMES_30FPS.length; s++) {
    const p = (s + 0.5) / REN_BASIC_ATK_KEYFRAMES_30FPS.length;
    const idx = resolveRenBasicAtkKeyframeIndex(p);
    assert.ok(idx > prevAtkIdx && idx < REN_SHEET24_FRAME_COUNT);
    assert.equal(resolveRenBasicAtkCompactFrame(p), `ren_atk_${idx}`);
    prevAtkIdx = idx;
  }

  let prevBlinkIdx = -1;
  for (let s = 0; s < REN_BLINK_KEYFRAMES_30FPS.length; s++) {
    const p = (s + 0.5) / REN_BLINK_KEYFRAMES_30FPS.length;
    const idx = resolveRenBlinkKeyframeIndex(p);
    assert.ok(idx > prevBlinkIdx && idx < REN_SHEET24_FRAME_COUNT);
    assert.equal(resolveRenBlinkCompactFrame(p), `blink_seq_${idx}`);
    prevBlinkIdx = idx;
  }
});

test('68. Ren 8-frame Basic Attack (image_2b8b142c.png) and 8-frame Blink (image_a2c3f53a.png) sequences, hitbox/dash sync, and 30 FPS tempo hold', () => {
  assert.equal(REN_BASIC_ATK_SHEET_8_PATH, './assets/aistudio/image_2b8b142c.png');
  assert.equal(REN_BLINK_SHEET_8_PATH, './assets/aistudio/image_a2c3f53a.png');
  assert.equal(REN_SHEET8_FRAME_COUNT, 8);

  // 4x2 grid resolution across frames 0..7 for both 8-frame sheets
  for (let i = 0; i < REN_SHEET8_FRAME_COUNT; i++) {
    const atkFrame = `ren_atk8_${i}`;
    const blinkFrame = `ren_blink8_${i}`;
    assert.deepEqual(getRenBasicAtk8GridPos(atkFrame), {
      index: i,
      row: Math.floor(i / 4),
      col: i % 4,
    });
    assert.deepEqual(getRenBlink8GridPos(blinkFrame), {
      index: i,
      row: Math.floor(i / 4),
      col: i % 4,
    });
    assert.equal(getSheetPoseKey(atkFrame), 'slash');
    assert.equal(getSheetPoseKey(blinkFrame), 'special');

    const midProgress = (i + 0.5) / REN_SHEET8_FRAME_COUNT;
    assert.equal(resolveRenSheet8FrameIndex(midProgress), i);
    assert.equal(resolveRenBasicAtk8Frame(midProgress), atkFrame);
    assert.equal(resolveRenBlink8Frame(midProgress), blinkFrame);
  }

  // Clamp guards for NaN / out-of-range progress
  assert.equal(resolveRenSheet8FrameIndex(Number.NaN), 0);
  assert.equal(resolveRenSheet8FrameIndex(-1), 0);
  assert.equal(resolveRenSheet8FrameIndex(2), 7);

  // Basic Attack hitbox strikes strictly on fiery slash arc Frame 4 (index 3, p ~ 0.43)
  for (const cd of [0.22, 0.26, 0.34, 0.42]) {
    const timings = computeRenBasicAtk8Timings(cd);
    assert.ok(timings.maxTimer < cd + 0.02);
    assert.ok(timings.maxTimer >= 0.21 && timings.maxTimer <= 0.28);
    const hitIdx = resolveRenSheet8FrameIndex(timings.strikeDelay / timings.maxTimer);
    assert.ok(hitIdx === 3 || hitIdx === 4, `Expected active slash frame 4/5 (index 3..4), got ${hitIdx}`);
  }

  // 8-frame Blink holds origin on Frame 1 (prep), sweeps rapidly across Frames 2..4, and settles on Frames 5..8
  assert.equal(computeRenBlink8VisualX(180, 445, 0.05), 180);
  const dashMidX = computeRenBlink8VisualX(180, 445, 0.29);
  assert.ok(dashMidX > 180 && dashMidX < 445);
  assert.equal(computeRenBlink8VisualX(180, 445, 0.52), 445);
  assert.equal(computeRenBlink8VisualX(180, 445, 1.0), 445);

  // Ren skins, Blink cooldown (1.5s), 1/1 HP, and Endless MP remain completely intact
  const renSave: SaveData = {
    ...createInitialSaveData('ren'),
    renSkin: 'crimson_ronin',
  };
  const stats = computePlayerStats(renSave);
  assert.equal(stats.maxHp, 1);
  assert.equal(stats.maxMp, 999);
  assert.equal(ACTIVE_SKILLS.ren_blink.cooldown, 1.5);
  assert.equal(REN_SKIN_ORDER.length, 4);
});

test('69. Anti-black-screen wall-clock fade watchdog, frame clamping, finite sanitization, and drawImage guards', () => {
  // clampFrameIndex strictly bounds any out-of-range / NaN / Infinity index to valid frame slots
  assert.equal(clampFrameIndex(Number.NaN, 8), 0);
  assert.equal(clampFrameIndex(-12, 8), 0);
  assert.equal(clampFrameIndex(99, 8), 7);
  assert.equal(clampFrameIndex(Infinity, 24), 0);
  assert.equal(clampFrameIndex(3.8, 8), 3);
  assert.equal(clampFrameIndex(2, 0), 0);

  // safeFinite recovers non-finite player/camera state safely
  assert.equal(safeFinite(Number.NaN, 240), 240);
  assert.equal(safeFinite(Infinity, 0), 0);
  assert.equal(safeFinite(128.5, 0), 128.5);

  // Wall-clock lobby transition watchdog guarantees black fade overlay never stays stuck at alpha 1.0
  const stuckHold = {
    active: true,
    phase: 'hold' as const,
    timer: 0.6,
    startedAtMs: 10_000,
    targetRoom: 'exterior' as const,
    spawnSide: 'right' as const,
    swapped: false,
  };
  assert.equal(computeLobbyTransitionAlpha('hold', 0.6, true, 10_000, 10_500), 1);
  assert.equal(
    computeLobbyTransitionAlpha('hold', 0.6, true, 10_000, 10_000 + LOBBY_TRANSITION_WALL_TIMEOUT_MS),
    0
  );
  const recovered = stepLobbyTransition(stuckHold, 0, 10_000 + LOBBY_TRANSITION_WALL_TIMEOUT_MS);
  assert.equal(recovered.finished, true);
  assert.equal(recovered.shouldSwapRoom, true);
  assert.equal(recovered.next.active, false);
  assert.equal(recovered.next.phase, 'none');

  // safeDrawImage / safeDrawImageSliced gracefully return false without throwing on unloaded, 0x0, or NaN draws
  let drawnCount = 0;
  const fakeCtx = {
    drawImage: () => {
      drawnCount++;
    },
  } as unknown as CanvasRenderingContext2D;
  const unloadedImg = { complete: false, naturalWidth: 0, naturalHeight: 0 } as unknown as HTMLImageElement;
  const zeroCanvas = { width: 0, height: 0 } as unknown as HTMLCanvasElement;
  const validCanvas = { width: 64, height: 64 } as unknown as HTMLCanvasElement;

  assert.equal(safeDrawImage(fakeCtx, null, 0, 0, 64, 64), false);
  assert.equal(safeDrawImage(fakeCtx, unloadedImg, 0, 0, 64, 64), false);
  assert.equal(safeDrawImage(fakeCtx, zeroCanvas, 0, 0, 64, 64), false);
  assert.equal(safeDrawImage(fakeCtx, validCanvas, Number.NaN, 0, 64, 64), false);
  assert.equal(safeDrawImageSliced(fakeCtx, unloadedImg, 0, 0, 32, 32, 0, 0, 32, 32), false);
  assert.equal(safeDrawImageSliced(fakeCtx, zeroCanvas, 0, 0, 32, 32, 0, 0, 32, 32), false);
  assert.equal(drawnCount, 0);

  assert.equal(safeDrawImage(fakeCtx, validCanvas, 10, 20, 64, 64), true);
  assert.equal(safeDrawImageSliced(fakeCtx, validCanvas, 0, 0, 32, 32, 10, 20, 32, 32), true);
  assert.equal(drawnCount, 2);
});



