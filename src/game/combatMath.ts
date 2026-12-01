import {
  BLADE_STYLES,
  computeItemSubSkillComboBonuses,
  computeRunItemBonuses,
  getSkillDef,
  getSubSkillScaledStats,
  LUNA_SCYTHE_STYLES,
  LYRA_WEAPON_STYLES,
  LYRIA_WEAPON_STYLES,
  REN_WEAPON_STYLES,
  SUB_SKILLS,
  WEAPON_ENCHANTS,
  WITCH_WEAPON_STYLES,
} from './progression';
import { getCharacterLevel } from './storage';
import type { AnySkillId, CharacterId, RunInventoryEntry, RunSubSkillEntry, SaveData, SubSkillId } from './types';

/**
 * Re-calibrated damage multiplier so Lv.1 skills remain effective against
 * 10,000 HP regular monsters and 99,999 HP bosses without changing Lv.1 maxHp = 100.
 */
export const COMBAT_DAMAGE_SCALE = 58;
export const ATK_PER_CHAR_LEVEL = 1;

/**
 * Basic attack ratio scales Lv.1 basic slashes/strikes/bolts into the tens-to-hundreds
 * range (~45-430 dmg, never thousands at Lv.1) while growing smoothly from Lv.1 to Lv.50.
 */
export const BASIC_ATTACK_DAMAGE_RATIO = 0.085;

export function getCharacterBasicAttackFactor(characterId?: CharacterId): number {
  switch (characterId) {
    case 'lyra':
      return 0.62;
    case 'witch':
      return 0.66;
    case 'lyria':
      return 0.7;
    case 'ren':
      return 0.98;
    case 'velvera':
      return 0.84;
    case 'luna':
      return 1.04;
    default:
      return 0.84;
  }
}

export function getBasicAttackComboMultiplier(
  characterId: CharacterId | undefined,
  comboStep: number
): number {
  const step = Math.max(1, Math.min(3, Math.floor(comboStep || 1)));
  if (characterId === 'lyra') {
    return step === 3 ? 1.38 : step === 2 ? 0.92 : 0.72;
  }
  if (characterId === 'witch' || characterId === 'lyria') {
    return step === 3 ? 1.28 : step === 2 ? 0.96 : 0.78;
  }
  if (characterId === 'ren') {
    return step === 3 ? 1.54 : step === 2 ? 1.12 : 0.86;
  }
  if (characterId === 'luna') {
    return step === 3 ? 1.52 : step === 2 ? 1.1 : 0.84;
  }
  return step === 3 ? 1.45 : step === 2 ? 1.04 : 0.8;
}

export const ABYSSAL_SHIELD_DAMAGE_REDUCTION = 0.4;

export function applyAbyssalShieldMitigation(amount: number, shieldActive: boolean): number {
  const clean = Math.max(0, Math.round(amount));
  if (!shieldActive || clean <= 0) return clean;
  return Math.max(1, Math.round(clean * (1 - ABYSSAL_SHIELD_DAMAGE_REDUCTION)));
}

export interface DerivedPlayerStats {
  maxHp: number;
  maxMp: number;
  mpRegenPerSec: number;
  attack: number;
  critChance: number;
  critMultiplier: number;
  attackSpeedMult: number;
  moveSpeedMult: number;
  cooldownReduction: number;
  skillDamageMult: number;
  lifestealPct: number;
  killHeal: number;
  voidBurnDps: number;
  damageReductionPct: number;
  hasDoubleJump: boolean;
}

export interface RunTempBuffState {
  atkPct: number;
  speedPct: number;
  critPct: number;
  maxHpFlat: number;
}

export function computePlayerStats(
  save: SaveData,
  runInventory: RunInventoryEntry[] = [],
  runBuffs: RunTempBuffState = { atkPct: 0, speedPct: 0, critPct: 0, maxHpFlat: 0 },
  runSubSkills: RunSubSkillEntry[] = [],
  renHits = 0
): DerivedPlayerStats {
  const isLuna = save.selectedCharacter === 'luna';
  const isLyra = save.selectedCharacter === 'lyra';
  const isWitch = save.selectedCharacter === 'witch';
  const isLyria = save.selectedCharacter === 'lyria';
  const isRen = save.selectedCharacter === 'ren';
  const isVelvera = save.selectedCharacter === 'velvera';
  const lunaStyle =
    LUNA_SCYTHE_STYLES[save.lunaWeapon?.style ?? 'umbral_crescent_scythe'] ??
    LUNA_SCYTHE_STYLES.umbral_crescent_scythe;
  const velveraStyle = BLADE_STYLES[save.weapon.style] ?? BLADE_STYLES.abyss_fang;
  const lyraStyle =
    LYRA_WEAPON_STYLES[save.lyraWeapon?.style ?? 'iron_knuckle'] ?? LYRA_WEAPON_STYLES.iron_knuckle;
  const witchStyle =
    WITCH_WEAPON_STYLES[save.witchWeapon?.style ?? 'raven_gnarled_staff'] ??
    WITCH_WEAPON_STYLES.raven_gnarled_staff;
  const lyriaStyle =
    LYRIA_WEAPON_STYLES[save.lyriaWeapon?.style ?? 'abyssal_codex'] ??
    LYRIA_WEAPON_STYLES.abyssal_codex;
  const renStyle =
    REN_WEAPON_STYLES[save.renWeapon?.style ?? 'ember_obsidian_katana'] ??
    REN_WEAPON_STYLES.ember_obsidian_katana;
  const activeWeapon = isLuna
    ? lunaStyle
    : isWitch
      ? witchStyle
      : isLyria
        ? lyriaStyle
        : isLyra
          ? lyraStyle
          : isRen
            ? renStyle
            : velveraStyle;

  const enchant = WEAPON_ENCHANTS[save.weapon.enchant] ?? WEAPON_ENCHANTS.crit_edge;
  const activeForgeLv = isLuna
    ? (save.lunaWeapon?.forgeLevel ?? 0)
    : isWitch
      ? (save.witchWeapon?.forgeLevel ?? 0)
      : isLyria
        ? (save.lyriaWeapon?.forgeLevel ?? 0)
        : isLyra
          ? (save.lyraWeapon?.forgeLevel ?? 0)
          : isRen
            ? (save.renWeapon?.forgeLevel ?? 0)
            : save.weapon.forgeLevel;
  const forgeBonusAtk = activeForgeLv * 6;
  const activeAwakening = isLuna
    ? (save.lunaAwakening ?? 0)
    : isWitch
      ? (save.witchAwakening ?? 0)
      : isLyria
        ? (save.lyriaAwakening ?? 0)
        : isLyra
          ? (save.lyraAwakening ?? 0)
          : isRen
            ? (save.renAwakening ?? 0)
            : save.velveraAwakening;
  const awakeningMult = 1 + activeAwakening * 0.048;

  // Note: Velvera Demon Passive Tree (save.passiveLevels) has been permanently removed.
  // Ren cannot use Run Items or Sub-Skills; force empty bonuses as defense-in-depth.
  const effectiveInventory = isRen ? [] : runInventory;
  const effectiveSubSkills = isRen ? [] : runSubSkills;
  const itemBonuses = computeRunItemBonuses(effectiveInventory);
  const comboBonuses = computeItemSubSkillComboBonuses(effectiveInventory, effectiveSubSkills);

  const charLv = getCharacterLevel(save, save.selectedCharacter);
  const baseMaxHp =
    100 +
    (charLv - 1) * 18 +
    activeAwakening * 25 +
    itemBonuses.maxHpBonus +
    runBuffs.maxHpFlat;
  // Lyra Innate Passive 1: Iron Body (+20% Max HP, +10% DEF)
  const hpBonusPct = isLyra ? 0.2 : 0;
  // Ren trait: strictly locked at 1/1 HP regardless of level, passives, items, or buffs!
  const maxHp = isRen ? 1 : Math.round(baseMaxHp * (1 + Math.min(0.5, hpBonusPct)));

  // Lyria Innate Passive 1: Ancient Wisdom (+1000 Max MP)
  const maxMp = isRen
    ? 999
    : (isLyria ? 135 + 1000 : isWitch ? 130 : isLuna ? 115 : 100);
  // Seraphina Innate Passive 1: Arcane Affinity (+2% Max MP/sec passive regen)
  const mpRegenPerSec = isRen
    ? 999
    : (isLyria ? 8.2 : isWitch ? 7.8 + maxMp * 0.02 : isLuna ? 6.4 : 5.5);

  const baseAtk =
    20 +
    (charLv - 1) * ATK_PER_CHAR_LEVEL +
    activeWeapon.atkBonus +
    forgeBonusAtk +
    itemBonuses.atkBonus;
  // Velvera Innate Passive 1: Vengeful Spirit (+15% Base ATK, +25% Crit DMG)
  const atkPctBonus = Math.min(
    0.5,
    (isVelvera ? 0.15 : 0) + runBuffs.atkPct + comboBonuses.atkPct
  );
  const attack = Math.round(
    baseAtk * awakeningMult * (1 + atkPctBonus) * COMBAT_DAMAGE_SCALE
  );

  // Ren Passive 1: Weakness Sight grants +18% base Crit Chance, +25% Crit DMG,
  // and +50% Critical Chance once 50 hits are reached (strictly capped at 50% total).
  const weaknessSight50Bonus = isRen && renHits >= 50 ? 0.5 : 0;
  const weaknessSightCritBonus = isRen ? 0.18 + weaknessSight50Bonus : 0;
  // Strict 50% hard cap on accumulated crit percentage
  const critChance = Math.min(
    0.5,
    0.12 +
      activeWeapon.critBonus +
      enchant.critBonus +
      (isLyra ? 0.016 : isLuna ? 0.012 : isWitch || isLyria ? 0.012 : 0) +
      weaknessSightCritBonus +
      itemBonuses.critBonus +
      runBuffs.critPct +
      comboBonuses.critPct
  );
  // Velvera Vengeful Spirit & Ren Weakness Sight both grant +0.25 Crit DMG (+25%)
  const critDmgBonusPct = Math.min(
    0.5,
    activeAwakening * 0.032 + (isRen || isVelvera ? 0.25 : 0)
  );
  const critMultiplier = 1.6 + critDmgBonusPct;

  // Lyra Innate Passive 2: Flurry (+25% Attack Speed) — capped at +50% bonus total
  const attackSpeedBonusPct = Math.min(
    0.5,
    activeWeapon.speedBonus +
      enchant.speedBonus +
      (isRen ? 0.06 : isLyra ? 0.25 + 0.048 : isLuna || isLyria ? 0.012 : 0) +
      runBuffs.speedPct
  );
  const attackSpeedMult = 1 + attackSpeedBonusPct;

  const moveSpeedBonusPct = Math.min(
    0.5,
    enchant.speedBonus * 0.5 +
      (isRen ? 0.05 : isLyra ? 0.032 : isLuna || isLyria ? 0.016 : isWitch ? 0.012 : 0) +
      itemBonuses.moveSpeedBonus +
      runBuffs.speedPct +
      comboBonuses.moveSpeedPct
  );
  const moveSpeedMult = 1 + moveSpeedBonusPct;

  const cooldownReduction = Math.min(
    0.5,
    isWitch || isLyria ? 0.024 : isLuna ? 0.016 : isRen ? 0.04 : 0
  );
  const witchStaffSkillBonus = isWitch ? witchStyle.skillDmgBonus + 0.048 + 0.3 : 0; // Seraphina Elemental Mastery +30% Magic Skill DMG
  const lyriaBookSkillBonus = isLyria ? lyriaStyle.skillDmgBonus + 0.056 : 0;
  const lunaScytheSkillBonus = isLuna ? 0.032 : 0;
  const skillDamageBonusPct = Math.min(
    0.5,
    witchStaffSkillBonus +
      lyriaBookSkillBonus +
      lunaScytheSkillBonus +
      itemBonuses.skillDmgBonus +
      comboBonuses.skillDmgPct
  );
  const skillDamageMult = 1 + skillDamageBonusPct;

  const lifestealPct = isRen
    ? 0
    : Math.min(
        0.5,
        enchant.lifestealPct + itemBonuses.lifestealBonus + comboBonuses.lifestealPct
      );

  return {
    maxHp,
    maxMp,
    mpRegenPerSec,
    attack,
    critChance,
    critMultiplier,
    attackSpeedMult,
    moveSpeedMult,
    cooldownReduction,
    skillDamageMult,
    lifestealPct,
    killHeal: 0,
    voidBurnDps: enchant.voidBurnDps * COMBAT_DAMAGE_SCALE,
    damageReductionPct: isLyra ? 0.1 : 0, // Lyra Iron Body (+10% DEF mitigation)
    hasDoubleJump: itemBonuses.hasDoubleJump,
  };
}

export function calculateSlashDamage(
  stats: DerivedPlayerStats,
  comboMultiplier: number,
  rng: () => number = Math.random,
  extraDamageMult = 1,
  characterId?: CharacterId
): { damage: number; isCrit: boolean } {
  const isCrit = rng() < stats.critChance;
  const variance = 0.94 + rng() * 0.12;
  const charFactor = getCharacterBasicAttackFactor(characterId);
  const raw =
    stats.attack *
    BASIC_ATTACK_DAMAGE_RATIO *
    charFactor *
    comboMultiplier *
    extraDamageMult *
    variance *
    (isCrit ? stats.critMultiplier : 1);
  return { damage: Math.max(1, Math.round(raw)), isCrit };
}

export function calculateSkillDamage(
  stats: DerivedPlayerStats,
  skillId: AnySkillId,
  skillLevel: number,
  rng: () => number = Math.random,
  extraDamageMult = 1
): { damage: number; isCrit: boolean } {
  const def = getSkillDef(skillId);
  const isSub = skillId in SUB_SKILLS;
  const clampedLv = isSub
    ? Math.max(1, Math.min(3, Math.round(skillLevel)))
    : Math.max(1, Math.min(10, skillLevel));
  const powerRatio = isSub
    ? Math.min(0.5, def.basePower * getSubSkillScaledStats(skillId as SubSkillId, clampedLv).damageMult)
    : Math.min(1.0, def.basePower) * (1 + (clampedLv - 1) * 0.096);
  const isCrit = rng() < Math.min(0.5, stats.critChance + 0.024);
  const raw =
    stats.attack *
    powerRatio *
    stats.skillDamageMult *
    extraDamageMult *
    (isCrit ? stats.critMultiplier : 1);
  return { damage: Math.max(1, Math.round(raw)), isCrit };
}

export interface AABB {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function aabbOverlap(a: AABB, b: AABB): boolean {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}
