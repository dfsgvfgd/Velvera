import {
  LYRA_CHI_AURA_PATH,
  LYRA_PORTRAIT_PATH,
  LYRIA_BOOK_ART_PATH,
  LYRIA_PORTRAIT_PATH,
  REN_KATANA_ART_PATH,
  REN_PORTRAIT_PATH,
  SERAPHINA_PORTRAIT_PATH,
  SERAPHINA_STAFF_ART_PATH,
} from '../engine/heroSheetAssets';
import {
  LUNA_PORTRAIT_PATH,
  LUNA_SCYTHE_ART_PATH,
} from '../engine/lunaAssets';
import {
  VELVERA_DUAL_BLADES_ART_PATH,
  VELVERA_PORTRAIT_PATH,
} from '../engine/velveraAssets';
import { getCharacterLevel } from './storage';
import type {
  ActiveItemSubSkillCombo,
  ActiveSkillDef,
  ActiveSkillId,
  AnySkillId,
  BestiaryEntryDef,
  BladeAuraId,
  BladeStyleId,
  CatMerchantOffer,
  CharacterId,
  ChestChoiceOption,
  ItemSubSkillComboDef,
  ItemSynergyDef,
  LanguageCode,
  LyraWeaponId,
  LyriaWeaponId,
  MonsterType,
  PassiveNodeDef,
  PassiveNodeId,
  RenSkinId,
  RenWeaponId,
  RunBuffId,
  RunDebuffId,
  RunInventoryEntry,
  RunItemDef,
  RunItemId,
  RunModifierDef,
  RunSubSkillEntry,
  RunTempBuffId,
  SaveData,
  ScytheWeaponId,
  SkillDraftOption,
  StageDebuffNotice,
  StageWeatherType,
  SubSkillDef,
  SubSkillId,
  VelveraSkinTheme,
  WeaponEnchantId,
  WitchWeaponId,
} from './types';

export const MAX_ACTIVE_SKILL_LEVEL = 10;
export const MAX_SUB_SKILL_LEVEL = 3;
export const MAX_RUN_ITEM_LEVEL = 3;
export const MAX_RUN_SUB_SKILLS = 4;
export const MAX_RUN_INVENTORY = 5;

export const NORMAL_MONSTER_BASE_HP = 10000;
export const BOSS_MAX_HP = 99999;
export const FIVE_CHEST_PROBABILITY = 0.3;

export function formatPctValue(decimal: number): string {
  return String(Number((decimal * 100).toFixed(1)));
}

export interface WeaponSkillVfxPalette {
  primary: string;
  core: string;
  accent: string;
  trail: string;
}

export function rollSupplyChestCount(
  maxSpots = 5,
  rng: () => number = Math.random
): number {
  const safeMax = Math.max(1, maxSpots);
  if (safeMax >= 5 && rng() < FIVE_CHEST_PROBABILITY) {
    return 5;
  }
  return Math.min(safeMax, 3 + Math.floor(rng() * 2));
}

export const ALL_MONSTER_TYPES: MonsterType[] = [
  'goblin',
  'skeleton',
  'kelalawar',
  'zombie_knight',
  'crypt_stalker',
  'rift_hound',
  'cinder_marksman',
  'nightshade_archer',
  'spore_spitter',
  'hex_weaver',
  'pyre_channeler',
  'abyssal_bomber',
  'goblin_sapper',
  'blight_grenadier',
  'crimson_cultist',
  'mana_leech',
];

export function computeMonsterSilverDrop(
  kind: MonsterType | 'boss' | 'boss_bat',
  stage: number
): number {
  if (kind === 'boss') return 180 + stage * 45;
  if (kind === 'boss_bat') return 65 + stage * 18;
  if (
    kind === 'zombie_knight' ||
    kind === 'abyssal_bomber' ||
    kind === 'blight_grenadier' ||
    kind === 'crimson_cultist' ||
    kind === 'pyre_channeler'
  ) {
    return 24 + stage * 6;
  }
  return 16 + stage * 4;
}

export const CHARACTER_ROSTER: Record<
  CharacterId,
  {
    id: CharacterId;
    name: string;
    title: string;
    weaponStyle: string;
    description: string;
    portraitPath: string;
    accentHex: string;
  }
> = {
  luna: {
    id: 'luna',
    name: 'Luna',
    title: 'Umbral Scythe Reaper',
    weaponStyle: 'Pembantai Berkerudung · Sabit Ungu',
    description: 'Kesatria berkerudung gelap & jubah merah gelap bersenjata sabit energi ungu-kebiruan.',
    portraitPath: LUNA_PORTRAIT_PATH,
    accentHex: '#818CF8',
  },
  velvera: {
    id: 'velvera',
    name: 'Velvera',
    title: 'Abyssal Dual Blade',
    weaponStyle: 'Ras Demon · Dual Blade Ungu',
    description: 'Prajurit iblis bertanduk dengan tebasan ganda berkecepatan tinggi dan energi ungu.',
    portraitPath: VELVERA_PORTRAIT_PATH,
    accentHex: '#C084FC',
  },
  lyra: {
    id: 'lyra',
    name: 'Lyra',
    title: 'Crimson Martial Striker',
    weaponStyle: 'Petarung Martial · Chi Aura & Tinju Api',
    description: 'Petarung lincah ber-qipao gelap beraksen emas yang bertarung memakai pukulan Chi, tendangan naga, dan Iron Will.',
    portraitPath: LYRA_PORTRAIT_PATH,
    accentHex: '#F97316',
  },
  witch: {
    id: 'witch',
    name: 'Seraphina',
    title: 'Celestial Starlight Witch',
    weaponStyle: 'Penyihir Sihir · Celestial Staff',
    description: 'Penyihir berambut merah bertopi bintang dengan Celestial Staff permata ungu yang memanggil Stardust Blast, Meteor, dan Arcane Shield.',
    portraitPath: SERAPHINA_PORTRAIT_PATH,
    accentHex: '#D946EF',
  },
  lyria: {
    id: 'lyria',
    name: 'Lyria',
    title: 'Astral Grimoire Sage',
    weaponStyle: 'Penyihir Kitab · Spell Book Astral',
    description: 'Penyihir berambut perak-biru pemegang Spell Book berpermata pirus dengan sihir Abyssal Light, Astral Vortex, dan Divine Shield.',
    portraitPath: LYRIA_PORTRAIT_PATH,
    accentHex: '#38BDF8',
  },
  ren: {
    id: 'ren',
    name: 'Ren',
    title: 'Ember Blade Duelist',
    weaponStyle: '1/1 HP · Katana Bara & Endless MP',
    description: 'Pendekar katana bermata emas dengan 1/1 HP mutlak, Endless MP (∞), Weakness Sight penanda titik lemah musuh, dan tebasan Blink.',
    portraitPath: REN_PORTRAIT_PATH,
    accentHex: '#F59E0B',
  },
};

export interface LunaScytheDef {
  id: ScytheWeaponId;
  name: string;
  subtitle: string;
  atkBonus: number;
  critBonus: number;
  speedBonus: number;
  shopPrice: number;
  bladeDark: string;
  bladeMid: string;
  bladeGlow: string;
  bladeCore: string;
  shaftHex: string;
}

export {
  LUNA_SCYTHE_ART_PATH,
  LYRA_CHI_AURA_PATH,
  LYRIA_BOOK_ART_PATH,
  REN_KATANA_ART_PATH,
  SERAPHINA_STAFF_ART_PATH,
  VELVERA_DUAL_BLADES_ART_PATH,
};

export const LUNA_SCYTHE_STYLES: Record<ScytheWeaponId, LunaScytheDef> = {
  umbral_crescent_scythe: {
    id: 'umbral_crescent_scythe',
    name: 'Umbral Crescent Scythe',
    subtitle: 'Sabit energi kosmik ungu-kebiruan bawaan Luna',
    atkBonus: 13,
    critBonus: 0.02,
    speedBonus: 0.004,
    shopPrice: 0,
    bladeDark: '#1E1B4B',
    bladeMid: '#4338CA',
    bladeGlow: '#A855F7',
    bladeCore: '#38BDF8',
    shaftHex: '#2E2A44',
  },
  crimson_reaper_scythe: {
    id: 'crimson_reaper_scythe',
    name: 'Crimson Nightfall Scythe',
    subtitle: 'Sabit penuai malam bermata crimson-violet dengan tarikan jiwa',
    atkBonus: 21,
    critBonus: 0.036,
    speedBonus: 0.02,
    shopPrice: 1950,
    bladeDark: '#3B0764',
    bladeMid: '#9D174D',
    bladeGlow: '#EC4899',
    bladeCore: '#C084FC',
    shaftHex: '#331A2D',
  },
  astral_eclipse_scythe: {
    id: 'astral_eclipse_scythe',
    name: 'Astral Nebula Scythe',
    subtitle: 'Sabit bintang galaksi berkecepatan tinggi dengan crit tajam',
    atkBonus: 26,
    critBonus: 0.052,
    speedBonus: 0.036,
    shopPrice: 3600,
    bladeDark: '#1E1B4B',
    bladeMid: '#0284C7',
    bladeGlow: '#818CF8',
    bladeCore: '#7DD3FC',
    shaftHex: '#1F2937',
  },
  void_cosmos_scythe: {
    id: 'void_cosmos_scythe',
    name: 'Void Cosmos Greatscythe',
    subtitle: 'Sabit agung gerhana berinti supernova ungu-biru',
    atkBonus: 32,
    critBonus: 0.06,
    speedBonus: 0.044,
    shopPrice: 5900,
    bladeDark: '#0F172A',
    bladeMid: '#5B21B6',
    bladeGlow: '#C084FC',
    bladeCore: '#38BDF8',
    shaftHex: '#18181B',
  },
};

export interface DualBladeWeaponDef {
  id: BladeStyleId;
  name: string;
  subtitle: string;
  atkBonus: number;
  critBonus: number;
  speedBonus: number;
  shopPrice: number;
  unlockNote: string;
}

export const BLADE_STYLES: Record<BladeStyleId, DualBladeWeaponDef> = {
  abyss_fang: {
    id: 'abyss_fang',
    name: 'Abyssal Blades',
    subtitle: 'Dwi-belati ungu abyssal klasik bawaan Velvera',
    atkBonus: 12,
    critBonus: 0.02,
    speedBonus: 0,
    shopPrice: 0,
    unlockNote: 'Bawaan Awal (Base)',
  },
  amethyst_crescent: {
    id: 'amethyst_crescent',
    name: 'Soulfire Daggers',
    subtitle: 'Dwi-belati api biru dingin pengubah seluruh VFX menjadi Soulfire es',
    atkBonus: 20,
    critBonus: 0.032,
    speedBonus: 0.02,
    shopPrice: 1850,
    unlockNote: 'Beli di Toko NPC Portal Kanan (1.850G) atau Forge Lv.2',
  },
  obsidian_claw: {
    id: 'obsidian_claw',
    name: 'Thundersoul Edge',
    subtitle: 'Dwi-bilah petir kuning keemasan berkecepatan & crit tinggi',
    atkBonus: 23,
    critBonus: 0.056,
    speedBonus: 0.048,
    shopPrice: 3200,
    unlockNote: 'Beli di Toko NPC Portal Kanan (3.200G) atau Forge Lv.3',
  },
  eclipse_edge: {
    id: 'eclipse_edge',
    name: 'Crimson Thorn',
    subtitle: 'Dwi-bilah duri merah darah pengubah Vortex & tebasan berduri',
    atkBonus: 28,
    critBonus: 0.044,
    speedBonus: 0.036,
    shopPrice: 5400,
    unlockNote: 'Beli di Toko NPC Portal Kanan (5.400G) atau Forge Lv.5',
  },
  starfall_reaver: {
    id: 'starfall_reaver',
    name: 'Starfall Reaver',
    subtitle: 'Dwi-belati kristal bintang cyan dengan pusaran galaksi Starfall',
    atkBonus: 32,
    critBonus: 0.06,
    speedBonus: 0.044,
    shopPrice: 6800,
    unlockNote: 'Beli di Toko NPC Portal Kanan (6.800G) atau Forge Lv.7',
  },
};

export interface LyraWeaponDef {
  id: LyraWeaponId;
  name: string;
  subtitle: string;
  atkBonus: number;
  critBonus: number;
  speedBonus: number;
  shopPrice: number;
  gauntletLight: string;
  gauntletDark: string;
  bootLight: string;
  bootTrim: string;
  auraHex: string;
}

export const LYRA_WEAPON_STYLES: Record<LyraWeaponId, LyraWeaponDef> = {
  iron_knuckle: {
    id: 'iron_knuckle',
    name: 'Iron Martial Knuckle',
    subtitle: 'Gauntlet besi & sepatu kulit petarung bawaan Lyra',
    atkBonus: 12,
    critBonus: 0.02,
    speedBonus: 0.016,
    shopPrice: 0,
    gauntletLight: '#8E7D6B',
    gauntletDark: '#4F4238',
    bootLight: '#5A483D',
    bootTrim: '#C8A66C',
    auraHex: '#F97316',
  },
  crimson_wraps: {
    id: 'crimson_wraps',
    name: 'Crimson Wyrm Wraps',
    subtitle: 'Balutan tangan merah & pelindung kaki gesit penuh bara',
    atkBonus: 20,
    critBonus: 0.036,
    speedBonus: 0.04,
    shopPrice: 1850,
    gauntletLight: '#DC2626',
    gauntletDark: '#7F1D1D',
    bootLight: '#991B1B',
    bootTrim: '#FACC15',
    auraHex: '#EF4444',
  },
  golden_cestus: {
    id: 'golden_cestus',
    name: 'Solar Bronze Cestus',
    subtitle: 'Cestus perunggu surya & greaves bersayap penambah daya hantam',
    atkBonus: 25,
    critBonus: 0.048,
    speedBonus: 0.036,
    shopPrice: 3400,
    gauntletLight: '#FACC15',
    gauntletDark: '#92400E',
    bootLight: '#B45309',
    bootTrim: '#FEF08A',
    auraHex: '#F59E0B',
  },
  abyss_greaves: {
    id: 'abyss_greaves',
    name: 'Abyssal Fang Greaves',
    subtitle: 'Sarung tangan naga obsidian & sepatu tendangan badai',
    atkBonus: 30,
    critBonus: 0.06,
    speedBonus: 0.056,
    shopPrice: 5600,
    gauntletLight: '#A855F7',
    gauntletDark: '#2E1065',
    bootLight: '#3B0764',
    bootTrim: '#E9D5FF',
    auraHex: '#C084FC',
  },
};

export interface WitchWeaponDef {
  id: WitchWeaponId;
  name: string;
  subtitle: string;
  atkBonus: number;
  critBonus: number;
  speedBonus: number;
  skillDmgBonus: number;
  shopPrice: number;
  staffWood: string;
  lanternGlow: string;
  ribbonHex: string;
}

export const WITCH_WEAPON_STYLES: Record<WitchWeaponId, WitchWeaponDef> = {
  raven_gnarled_staff: {
    id: 'raven_gnarled_staff',
    name: 'Gnarled Raven Lantern Staff',
    subtitle: 'Tongkat akar purba bertengger gagak & lentera ungu bawaan Seraphina',
    atkBonus: 11,
    critBonus: 0.024,
    speedBonus: 0.008,
    skillDmgBonus: 0.032,
    shopPrice: 0,
    staffWood: '#5C4332',
    lanternGlow: '#C084FC',
    ribbonHex: '#9333EA',
  },
  amethyst_lantern_rod: {
    id: 'amethyst_lantern_rod',
    name: 'Amethyst Censer Rod',
    subtitle: 'Tongkat pendupaan kristal amethyst peningkat daya ledak sihir',
    atkBonus: 19,
    critBonus: 0.036,
    speedBonus: 0.024,
    skillDmgBonus: 0.072,
    shopPrice: 2100,
    staffWood: '#4C1D95',
    lanternGlow: '#E879F9',
    ribbonHex: '#D946EF',
  },
  astral_crow_scepter: {
    id: 'astral_crow_scepter',
    name: 'Astral Starlight Scepter',
    subtitle: 'Tongkat bintang langit ungu dengan rantai mantra berkecepatan tinggi',
    atkBonus: 24,
    critBonus: 0.052,
    speedBonus: 0.04,
    skillDmgBonus: 0.1,
    shopPrice: 3800,
    staffWood: '#312E81',
    lanternGlow: '#FACC15',
    ribbonHex: '#A78BFA',
  },
  eclipse_grimoire_staff: {
    id: 'eclipse_grimoire_staff',
    name: 'Eclipse Grimoire Greatstaff',
    subtitle: 'Tongkat agung gerhana abyss dengan inti bintang kekal',
    atkBonus: 31,
    critBonus: 0.06,
    speedBonus: 0.044,
    skillDmgBonus: 0.136,
    shopPrice: 6200,
    staffWood: '#1E1B4B',
    lanternGlow: '#F472B6',
    ribbonHex: '#C084FC',
  },
};

export interface LyriaWeaponDef {
  id: LyriaWeaponId;
  name: string;
  subtitle: string;
  atkBonus: number;
  critBonus: number;
  speedBonus: number;
  skillDmgBonus: number;
  shopPrice: number;
  tomePrimary: string;
  tomeGlow: string;
  trimGold: string;
}

export const LYRIA_WEAPON_STYLES: Record<LyriaWeaponId, LyriaWeaponDef> = {
  abyssal_codex: {
    id: 'abyssal_codex',
    name: 'Turquoise Astral Spell Book',
    subtitle: 'Kitab mantra gelap berpermata pirus & ukiran emas bawaan Lyria',
    atkBonus: 12,
    critBonus: 0.024,
    speedBonus: 0.012,
    skillDmgBonus: 0.04,
    shopPrice: 0,
    tomePrimary: '#1E293B',
    tomeGlow: '#38BDF8',
    trimGold: '#FACC15',
  },
  starlight_grimoire: {
    id: 'starlight_grimoire',
    name: 'Starlight Sapphire Tome',
    subtitle: 'Kitab sihir safir bersinar yang memperluas ledakan Abyssal Light',
    atkBonus: 20,
    critBonus: 0.036,
    speedBonus: 0.024,
    skillDmgBonus: 0.08,
    shopPrice: 2100,
    tomePrimary: '#0F172A',
    tomeGlow: '#60A5FA',
    trimGold: '#FDE047',
  },
  celestial_tome: {
    id: 'celestial_tome',
    name: 'Celestial Horizon Grimoire',
    subtitle: 'Grimoire cakrawala biru-emas untuk mantra Astral Vortex cepat',
    atkBonus: 25,
    critBonus: 0.048,
    speedBonus: 0.036,
    skillDmgBonus: 0.11,
    shopPrice: 3900,
    tomePrimary: '#172554',
    tomeGlow: '#2DD4BF',
    trimGold: '#FBBF24',
  },
  astral_sovereign_book: {
    id: 'astral_sovereign_book',
    name: 'Astral Sovereign Codex',
    subtitle: 'Kitab agung cahaya bintang biru-emas pemegang Divine Shield abadi',
    atkBonus: 31,
    critBonus: 0.06,
    speedBonus: 0.044,
    skillDmgBonus: 0.14,
    shopPrice: 6300,
    tomePrimary: '#0C4A6E',
    tomeGlow: '#7DD3FC',
    trimGold: '#FEF08A',
  },
};

export interface RenWeaponDef {
  id: RenWeaponId;
  name: string;
  subtitle: string;
  atkBonus: number;
  critBonus: number;
  speedBonus: number;
  shopPrice: number;
  bladeDark: string;
  emberGold: string;
  crimsonArc: string;
}

export const REN_WEAPON_STYLES: Record<RenWeaponId, RenWeaponDef> = {
  ember_obsidian_katana: {
    id: 'ember_obsidian_katana',
    name: 'Obsidian Ember Katana',
    subtitle: 'Katana hitam bertatahkan emas dan aura tebasan bara merah bawaan Ren',
    atkBonus: 16,
    critBonus: 0.04,
    speedBonus: 0.024,
    shopPrice: 0,
    bladeDark: '#18181B',
    emberGold: '#F59E0B',
    crimsonArc: '#DC2626',
  },
  golden_flame_blade: {
    id: 'golden_flame_blade',
    name: 'Gilded Flame Uchigatana',
    subtitle: 'Bilah emas bara tajam yang memicu tebasan kritis mematikan',
    atkBonus: 24,
    critBonus: 0.06,
    speedBonus: 0.036,
    shopPrice: 2200,
    bladeDark: '#27272A',
    emberGold: '#FBBF24',
    crimsonArc: '#EA580C',
  },
  crimson_ash_odachi: {
    id: 'crimson_ash_odachi',
    name: 'Crimson Ash Odachi',
    subtitle: 'Katana panjang merah-abu untuk jangkauan tebasan Blink lebih luas',
    atkBonus: 29,
    critBonus: 0.072,
    speedBonus: 0.044,
    shopPrice: 4100,
    bladeDark: '#1C1917',
    emberGold: '#FDE047',
    crimsonArc: '#EF4444',
  },
  eclipse_shadow_katana: {
    id: 'eclipse_shadow_katana',
    name: 'Kagero Eclipse Katana',
    subtitle: 'Pedang bayangan puncak bara emas-crimson milik pendekar tercepat',
    atkBonus: 36,
    critBonus: 0.088,
    speedBonus: 0.056,
    shopPrice: 6500,
    bladeDark: '#09090B',
    emberGold: '#FACC15',
    crimsonArc: '#E11D48',
  },
};

export interface RenSkinDef {
  id: RenSkinId;
  nameId: string;
  nameEn: string;
  subtitleId: string;
  subtitleEn: string;
  weaponNameId: string;
  weaponNameEn: string;
  blinkNameId: string;
  blinkNameEn: string;
  accentHex: string;
  badgeText: string;
  coatHex: string;
  trimHex: string;
  bladeHex: string;
  vfxPalette: {
    primary: string;
    core: string;
    accent: string;
    trail: string;
  };
}

export const REN_SKIN_ORDER: readonly RenSkinId[] = [
  'default',
  'crimson_ronin',
  'astral',
  'wraith',
] as const;

export const REN_SKINS: Record<RenSkinId, RenSkinDef> = {
  default: {
    id: 'default',
    nameId: 'Obsidian Ember (Bawaan)',
    nameEn: 'Obsidian Ember (Default)',
    subtitleId: 'Mantel hitam-emas klasik & Obsidian Ember Katana milik Ren.',
    subtitleEn: "Classic black-gold mantle & Ren's Obsidian Ember Katana.",
    weaponNameId: 'Obsidian Ember Katana',
    weaponNameEn: 'Obsidian Ember Katana',
    blinkNameId: 'Blink',
    blinkNameEn: 'Blink',
    accentHex: '#F59E0B',
    badgeText: 'DEFAULT · OBSIDIAN',
    coatHex: '#18181B',
    trimHex: '#F59E0B',
    bladeHex: '#DC2626',
    vfxPalette: {
      primary: '#F59E0B',
      core: '#FEF08A',
      accent: '#DC2626',
      trail: '#18181B',
    },
  },
  crimson_ronin: {
    id: 'crimson_ronin',
    nameId: 'Skin 1: Crimson Ronin',
    nameEn: 'Skin 1: Crimson Ronin',
    subtitleId: 'Haori merah gelap & hitam dengan pelindung bahu, obi merah & Crimson Odachi.',
    subtitleEn: 'Dark crimson & black samurai haori with shoulder plates, red obi sash & Crimson Odachi.',
    weaponNameId: 'Crimson Odachi',
    weaponNameEn: 'Crimson Odachi',
    blinkNameId: 'Crimson Blink',
    blinkNameEn: 'Crimson Blink',
    accentHex: '#EF4444',
    badgeText: 'SKIN 1 · CRIMSON RONIN',
    coatHex: '#7F1D1D',
    trimHex: '#DC2626',
    bladeHex: '#EF4444',
    vfxPalette: {
      primary: '#DC2626',
      core: '#FDE047',
      accent: '#EF4444',
      trail: '#18080A',
    },
  },
  astral: {
    id: 'astral',
    nameId: 'Skin 2: Astral',
    nameEn: 'Skin 2: Astral',
    subtitleId: 'Trench coat biru malam kerah tinggi beraksen perak berbintang & Silver-Blue Ninjato.',
    subtitleEn: 'Midnight-blue high-collar trench coat with silver star trim & Silver-Blue Ninjato.',
    weaponNameId: 'Silver-Blue Ninjato',
    weaponNameEn: 'Silver-Blue Ninjato',
    blinkNameId: 'Astral Blink',
    blinkNameEn: 'Astral Blink',
    accentHex: '#38BDF8',
    badgeText: 'SKIN 2 · ASTRAL',
    coatHex: '#172554',
    trimHex: '#CBD5E1',
    bladeHex: '#38BDF8',
    vfxPalette: {
      primary: '#38BDF8',
      core: '#E0F2FE',
      accent: '#67E8F9',
      trail: '#0C1E3E',
    },
  },
  wraith: {
    id: 'wraith',
    nameId: 'Skin 3: Wraith',
    nameEn: 'Skin 3: Wraith',
    subtitleId: 'Jubah putih tulang beraksen emas dengan pelindung bahu & Ceremonial Blade berukir emas.',
    subtitleEn: 'Bone-white cloak with ornate gold pauldrons & engraved gold Ceremonial Blade.',
    weaponNameId: 'Ceremonial Blade',
    weaponNameEn: 'Ceremonial Blade',
    blinkNameId: 'Wraith Blink',
    blinkNameEn: 'Wraith Blink',
    accentHex: '#FACC15',
    badgeText: 'SKIN 3 · WRAITH',
    coatHex: '#E7E5E4',
    trimHex: '#FACC15',
    bladeHex: '#E11D48',
    vfxPalette: {
      primary: '#FACC15',
      core: '#FFFBEB',
      accent: '#E11D48',
      trail: '#1E1B18',
    },
  },
};

export function getRenSkinDef(skin?: RenSkinId | null): RenSkinDef {
  if (skin && skin in REN_SKINS) {
    return REN_SKINS[skin];
  }
  return REN_SKINS.default;
}

export function getRenBlinkDisplayName(
  skin?: RenSkinId | null,
  language: LanguageCode = 'id'
): string {
  const def = getRenSkinDef(skin);
  return language === 'en' ? def.blinkNameEn : def.blinkNameId;
}

export function getRenBlinkAccentHex(skin?: RenSkinId | null): string {
  return getRenSkinDef(skin).accentHex;
}

export interface RenPassiveInfoDef {
  id: 'weakness_sight' | 'endless_mp' | 'one_hp';
  nameId: string;
  nameEn: string;
  descId: string;
  descEn: string;
  badgeText: string;
}

export const REN_PASSIVE_SKILLS: RenPassiveInfoDef[] = [
  {
    id: 'weakness_sight',
    nameId: 'Weakness Sight',
    nameEn: 'Weakness Sight',
    descId:
      'Menandai titik lemah seluruh monster & boss (+18% Crit dasar, +25% Crit DMG), memicu +50% Critical pada 50 Hit (batas maks 50%) & 5% Drain setiap 3 hit.',
    descEn:
      'Marks weak spots on every monster & boss (+18% base Crit, +25% Crit DMG), triggers +50% Critical at 50 Hits (50% cap) & 5% Drain every 3 hits.',
    badgeText: 'PASSIVE · CRIT & DRAIN',
  },
  {
    id: 'endless_mp',
    nameId: 'Endless MP',
    nameEn: 'Endless MP',
    descId: 'Energi MP Ren tak pernah habis (∞), memungkinkan penggunaan Blink dan kombo bebas biaya mana.',
    descEn: 'Ren possesses boundless MP (∞), never running out of mana during dungeon combat.',
    badgeText: 'PASSIVE · ∞ MP',
  },
  {
    id: 'one_hp',
    nameId: 'Batas 1/1 HP',
    nameEn: 'Strict 1/1 HP',
    descId: 'HP maksimal Ren selalu terkunci di 1/1 & seluruh Item maupun Sub-Skill dinonaktifkan permanen. Hindari setiap serangan!',
    descEn: 'Ren’s Max HP is permanently locked at 1/1 and all Run Items & Sub-Skills are disabled. Evade every blow!',
    badgeText: 'TRAIT · 1/1 HP',
  },
];

export type InnatePassiveIconId =
  | 'velvera_vengeful_spirit'
  | 'velvera_bloodthirst'
  | 'luna_soul_collector'
  | 'luna_reapers_grace'
  | 'witch_arcane_affinity'
  | 'witch_elemental_mastery'
  | 'lyria_ancient_wisdom'
  | 'lyria_runic_shielding'
  | 'lyra_iron_body'
  | 'lyra_flurry';

export interface HeroInnatePassiveDef {
  id: InnatePassiveIconId;
  owner: Exclude<CharacterId, 'ren'>;
  nameId: string;
  nameEn: string;
  descId: string;
  descEn: string;
  badgeId: string;
  badgeEn: string;
  accentHex: string;
}

export const PASSIVE_CHARACTER_ORDER = [
  'velvera',
  'luna',
  'witch',
  'lyria',
  'lyra',
] as const satisfies readonly Exclude<CharacterId, 'ren'>[];

export const HERO_INNATE_PASSIVES: Record<Exclude<CharacterId, 'ren'>, HeroInnatePassiveDef[]> = {
  velvera: [
    {
      id: 'velvera_vengeful_spirit',
      owner: 'velvera',
      nameId: 'Vengeful Spirit',
      nameEn: 'Vengeful Spirit',
      descId: 'Base ATK +15%, Crit DMG +25%. Aktif permanen.',
      descEn: 'Base ATK +15%, Crit DMG +25%. Permanently active.',
      badgeId: 'PASIF • VELVERA',
      badgeEn: 'PASSIVE • VELVERA',
      accentHex: '#C084FC',
    },
    {
      id: 'velvera_bloodthirst',
      owner: 'velvera',
      nameId: 'Bloodthirst',
      nameEn: 'Bloodthirst',
      descId: 'Serangan ke Boss memulihkan 1% HP. Aktif permanen.',
      descEn: 'Attacks against Bosses restore 1% HP. Permanently active.',
      badgeId: 'PASIF • VELVERA',
      badgeEn: 'PASSIVE • VELVERA',
      accentHex: '#EF4444',
    },
  ],
  luna: [
    {
      id: 'luna_soul_collector',
      owner: 'luna',
      nameId: 'Soul Collector',
      nameEn: 'Soul Collector',
      descId: 'Max Soul Essence stack +10. Aktif permanen.',
      descEn: 'Max Soul Essence stack +10. Permanently active.',
      badgeId: 'PASIF • LUNA',
      badgeEn: 'PASSIVE • LUNA',
      accentHex: '#A855F7',
    },
    {
      id: 'luna_reapers_grace',
      owner: 'luna',
      nameId: "Reaper's Grace",
      nameEn: "Reaper's Grace",
      descId: "Durasi Reaper's Frenzy +2 detik. Aktif permanen.",
      descEn: "Reaper's Frenzy duration +2s. Permanently active.",
      badgeId: 'PASIF • LUNA',
      badgeEn: 'PASSIVE • LUNA',
      accentHex: '#818CF8',
    },
  ],
  witch: [
    {
      id: 'witch_arcane_affinity',
      owner: 'witch',
      nameId: 'Arcane Affinity',
      nameEn: 'Arcane Affinity',
      descId: 'Regen MP pasif +2% per detik. Aktif permanen.',
      descEn: 'Passive MP regen +2% per second. Permanently active.',
      badgeId: 'PASIF • SERAPHINA',
      badgeEn: 'PASSIVE • SERAPHINA',
      accentHex: '#FACC15',
    },
    {
      id: 'witch_elemental_mastery',
      owner: 'witch',
      nameId: 'Elemental Mastery',
      nameEn: 'Elemental Mastery',
      descId: 'Magic Skill DMG +30%. Aktif permanen.',
      descEn: 'Magic Skill DMG +30%. Permanently active.',
      badgeId: 'PASIF • SERAPHINA',
      badgeEn: 'PASSIVE • SERAPHINA',
      accentHex: '#D946EF',
    },
  ],
  lyria: [
    {
      id: 'lyria_ancient_wisdom',
      owner: 'lyria',
      nameId: 'Ancient Wisdom',
      nameEn: 'Ancient Wisdom',
      descId: 'Max MP +1000. Aktif permanen.',
      descEn: 'Max MP +1000. Permanently active.',
      badgeId: 'PASIF • LYRIA',
      badgeEn: 'PASSIVE • LYRIA',
      accentHex: '#38BDF8',
    },
    {
      id: 'lyria_runic_shielding',
      owner: 'lyria',
      nameId: 'Runic Shielding',
      nameEn: 'Runic Shielding',
      descId: 'Shield 15% Max HP setiap 15 detik. Aktif permanen.',
      descEn: '15% Max HP Shield every 15 seconds. Permanently active.',
      badgeId: 'PASIF • LYRIA',
      badgeEn: 'PASSIVE • LYRIA',
      accentHex: '#A78BFA',
    },
  ],
  lyra: [
    {
      id: 'lyra_iron_body',
      owner: 'lyra',
      nameId: 'Iron Body',
      nameEn: 'Iron Body',
      descId: 'Max HP +20%, DEF +10%. Aktif permanen.',
      descEn: 'Max HP +20%, DEF +10%. Permanently active.',
      badgeId: 'PASIF • LYRA',
      badgeEn: 'PASSIVE • LYRA',
      accentHex: '#F97316',
    },
    {
      id: 'lyra_flurry',
      owner: 'lyra',
      nameId: 'Flurry',
      nameEn: 'Flurry',
      descId: 'Attack Speed +25%. Aktif permanen.',
      descEn: 'Attack Speed +25%. Permanently active.',
      badgeId: 'PASIF • LYRA',
      badgeEn: 'PASSIVE • LYRA',
      accentHex: '#FACC15',
    },
  ],
};

export function getHeroInnatePassives(
  characterId: CharacterId
): HeroInnatePassiveDef[] {
  if (characterId === 'ren') return [];
  return HERO_INNATE_PASSIVES[characterId] ?? [];
}

export function getLocalizedHeroInnatePassives(
  characterId: CharacterId,
  language: LanguageCode = 'id'
): Array<
  HeroInnatePassiveDef & {
    name: string;
    description: string;
    badgeText: string;
  }
> {
  return getHeroInnatePassives(characterId).map((p) => ({
    ...p,
    name: language === 'en' ? p.nameEn : p.nameId,
    description: language === 'en' ? p.descEn : p.descId,
    badgeText: language === 'en' ? p.badgeEn : p.badgeId,
  }));
}

export const BLADE_AURAS: Record<
  BladeAuraId,
  {
    id: BladeAuraId;
    name: string;
    coreHex: string;
    glowHex: string;
    trailHex: string;
  }
> = {
  violet_abyss: {
    id: 'violet_abyss',
    name: 'Violet Abyss',
    coreHex: '#E9D5FF',
    glowHex: '#A855F7',
    trailHex: '#7E22CE',
  },
  astral_amethyst: {
    id: 'astral_amethyst',
    name: 'Astral Amethyst',
    coreHex: '#F5D0FE',
    glowHex: '#C084FC',
    trailHex: '#9333EA',
  },
  void_orchid: {
    id: 'void_orchid',
    name: 'Void Orchid',
    coreHex: '#FCE7F3',
    glowHex: '#D946EF',
    trailHex: '#86198F',
  },
  eclipse_silver: {
    id: 'eclipse_silver',
    name: 'Silver Eclipse',
    coreHex: '#F8FAFC',
    glowHex: '#A78BFA',
    trailHex: '#5B21B6',
  },
};

export const WEAPON_ENCHANTS: Record<
  WeaponEnchantId,
  {
    id: WeaponEnchantId;
    name: string;
    effectText: string;
    critBonus: number;
    speedBonus: number;
    lifestealPct: number;
    voidBurnDps: number;
  }
> = {
  crit_edge: {
    id: 'crit_edge',
    name: 'Rune Ketajaman Fatal',
    effectText: '+5.6% Peluang Crit Senjata',
    critBonus: 0.056,
    speedBonus: 0,
    lifestealPct: 0,
    voidBurnDps: 0,
  },
  swift_wind: {
    id: 'swift_wind',
    name: 'Rune Kecepatan Bayangan',
    effectText: '+7.2% Kecepatan Serangan & Gerak',
    critBonus: 0.012,
    speedBonus: 0.072,
    lifestealPct: 0,
    voidBurnDps: 0,
  },
  blood_pact: {
    id: 'blood_pact',
    name: 'Rune Pakta Darah Iblis',
    effectText: 'Serap 2.4% HP dari setiap serangan',
    critBonus: 0.016,
    speedBonus: 0.016,
    lifestealPct: 0.024,
    voidBurnDps: 0,
  },
  void_burn: {
    id: 'void_burn',
    name: 'Rune Nyala Api Ungu',
    effectText: 'Membakar musuh dengan Void Flame',
    critBonus: 0.024,
    speedBonus: 0.02,
    lifestealPct: 0,
    voidBurnDps: 10,
  },
};

// Character Active Skills (Player-triggered or Auto ON; Lv.1..10 upgraded in Sanctum only!)
export const ACTIVE_SKILLS: Record<ActiveSkillId, ActiveSkillDef> = {
  luna_soul_harvest: {
    id: 'luna_soul_harvest',
    name: 'Lifesteal',
    roleLabel: 'Lifesteal',
    chainTag: 'aoe',
    description: 'Ayunan sabit dua lapis yang menghisap energi jiwa musuh merah-ungu serta memulihkan HP Luna.',
    cooldown: 4.8,
    mpCost: 16,
    basePower: 0.92,
    accentHex: '#F43F5E',
    owner: 'luna',
  },
  luna_umbral_rush: {
    id: 'luna_umbral_rush',
    name: 'Dash Tebas',
    roleLabel: 'Dash Tebas',
    chainTag: 'blink',
    description: 'Melesat menembus barisan musuh sambil meninggalkan bayangan berkerudung dan busur tebasan ungu.',
    cooldown: 4.2,
    mpCost: 14,
    basePower: 0.88,
    accentHex: '#A855F7',
    owner: 'luna',
  },
  luna_lunar_eclipse: {
    id: 'luna_lunar_eclipse',
    name: 'Gerhana',
    roleLabel: 'Gerhana',
    chainTag: 'wave',
    description: 'Memanggil segel gerhana hitam-ungu yang menghujankan bilah bulan sabit dan gelombang kejut.',
    cooldown: 7.4,
    mpCost: 24,
    basePower: 0.98,
    accentHex: '#818CF8',
    owner: 'luna',
  },
  luna_phantom_scythe: {
    id: 'luna_phantom_scythe',
    name: 'Shadow Strike',
    roleLabel: 'Shadow Strike',
    chainTag: 'wave',
    description: 'Melepaskan tebasan silang bayangan ungu dan sabit phantom berputar yang memotong lalu kembali ke Luna.',
    cooldown: 5.2,
    mpCost: 18,
    basePower: 0.94,
    accentHex: '#C084FC',
    owner: 'luna',
  },
  luna_abyssal_execution: {
    id: 'luna_abyssal_execution',
    name: 'Dark Cloak',
    roleLabel: 'Dark Cloak',
    chainTag: 'aoe',
    description: 'Menyelimuti Luna dengan jubah bayangan merah-gelap 5 detik (-40% damage masuk) dan ledakan sabit AoE.',
    cooldown: 8.6,
    mpCost: 26,
    basePower: 1.0,
    accentHex: '#E11D48',
    owner: 'luna',
  },
  void_tempest: {
    id: 'void_tempest',
    name: 'Vortex',
    roleLabel: 'Vortex',
    chainTag: 'aoe',
    description: 'Menciptakan pusaran energi ungu yang menarik monster sekitar ke tengah lalu mencabiknya.',
    cooldown: 5.5,
    mpCost: 18,
    basePower: 0.85,
    accentHex: '#A855F7',
    owner: 'velvera',
  },
  phantom_blink: {
    id: 'phantom_blink',
    name: 'Demon Step',
    roleLabel: 'Demon Step',
    chainTag: 'blink',
    description: 'Meluncur menembus musuh dalam wujud bayangan ungu lalu meledakkan tebasan berantai.',
    cooldown: 4.5,
    mpCost: 15,
    basePower: 0.92,
    accentHex: '#C084FC',
    owner: 'velvera',
  },
  abyssal_crescent: {
    id: 'abyssal_crescent',
    name: 'Twin Slash',
    roleLabel: 'Twin Slash',
    chainTag: 'wave',
    description: 'Menebas silang X dengan Dual Blade ungu dan melepaskan dua gelombang sabit penembus.',
    cooldown: 5.0,
    mpCost: 16,
    basePower: 0.82,
    accentHex: '#9333EA',
    owner: 'velvera',
  },
  demon_eclipse: {
    id: 'demon_eclipse',
    name: 'Dark Surge',
    roleLabel: 'Dark Surge',
    chainTag: 'aoe',
    description: 'Meledakkan lonjakan energi kegelapan bertanduk dari lantai dan menghujankan tombak ungu.',
    cooldown: 9.0,
    mpCost: 28,
    basePower: 1.0,
    accentHex: '#D946EF',
    owner: 'velvera',
  },
  soul_rend: {
    id: 'soul_rend',
    name: 'Abyssal Shield',
    roleLabel: 'Perisai',
    chainTag: 'wave',
    description: 'Mengaktifkan perisai energi abyss ungu selama 5 dtk (-40% DMG masuk) sambil menebas & memulihkan HP.',
    cooldown: 7.0,
    mpCost: 22,
    basePower: 0.96,
    accentHex: '#E879F9',
    owner: 'velvera',
  },
  lyra_fist_rush: {
    id: 'lyra_fist_rush',
    name: 'Phoenix Fist',
    roleLabel: 'Phoenix Fist',
    chainTag: 'blink',
    description: 'Menghujamkan rentetan pukulan cepat berlapis aura Chi emas-api ke depan.',
    cooldown: 4.5,
    mpCost: 15,
    basePower: 0.88,
    accentHex: '#F97316',
    owner: 'lyra',
  },
  lyra_cyclone_kick: {
    id: 'lyra_cyclone_kick',
    name: 'Dragon Kick',
    roleLabel: 'Dragon Kick',
    chainTag: 'aoe',
    description: 'Tendangan naga putar melambung dengan aura api kaki yang menghempas musuh sekitar.',
    cooldown: 5.2,
    mpCost: 18,
    basePower: 0.96,
    accentHex: '#FACC15',
    owner: 'lyra',
  },
  lyra_aura_overdrive: {
    id: 'lyra_aura_overdrive',
    name: 'Iron Will',
    roleLabel: 'Iron Will',
    chainTag: 'aoe',
    description: 'Menyalakan perisai tekad baja Chi emas 5 detik (-40% DMG masuk & +12% Speed) serta gelombang kejut aura.',
    cooldown: 9.2,
    mpCost: 24,
    basePower: 0.98,
    accentHex: '#EF4444',
    owner: 'lyra',
  },
  lyra_earthshaker_slam: {
    id: 'lyra_earthshaker_slam',
    name: 'Impact Wave',
    roleLabel: 'Impact Wave',
    chainTag: 'aoe',
    description: 'Menghantam arena dengan gelombang Chi Impact Wave berlapis emas-oranye luas.',
    cooldown: 6.2,
    mpCost: 20,
    basePower: 0.98,
    accentHex: '#FB923C',
    owner: 'lyra',
  },
  lyra_phoenix_uppercut: {
    id: 'lyra_phoenix_uppercut',
    name: 'Chi Dash',
    roleLabel: 'Chi Dash',
    chainTag: 'blink',
    description: 'Melesat menerobos musuh berbalut aura Chi emas lalu menutup dengan hantaman atas.',
    cooldown: 5.4,
    mpCost: 17,
    basePower: 0.94,
    accentHex: '#FBBF24',
    owner: 'lyra',
  },
  witch_raven_arcana: {
    id: 'witch_raven_arcana',
    name: 'Stardust Blast',
    roleLabel: 'Stardust Blast',
    chainTag: 'wave',
    description: 'Melepaskan ledakan bintang ungu-merah muda bercabang dan gelombang sihir Celestial Staff yang menembus musuh.',
    cooldown: 4.4,
    mpCost: 16,
    basePower: 0.9,
    accentHex: '#E879F9',
    owner: 'witch',
  },
  witch_starfall_meteor: {
    id: 'witch_starfall_meteor',
    name: 'Meteor Call',
    roleLabel: 'Meteor Call',
    chainTag: 'aoe',
    description: 'Memanggil hujan meteor pijar & pilar cahaya astral dari langit ke area target.',
    cooldown: 6.2,
    mpCost: 22,
    basePower: 0.98,
    accentHex: '#FACC15',
    owner: 'witch',
  },
  witch_void_vortex: {
    id: 'witch_void_vortex',
    name: 'Blink',
    roleLabel: 'Blink',
    chainTag: 'blink',
    description: 'Berkedip cepat dalam kilatan bintang sambil membuka pusaran abyss ungu yang menarik monster sekitar.',
    cooldown: 5.4,
    mpCost: 18,
    basePower: 0.92,
    accentHex: '#D946EF',
    owner: 'witch',
  },
  witch_arcane_lightning: {
    id: 'witch_arcane_lightning',
    name: 'Arcane Shield',
    roleLabel: 'Arcane Shield',
    chainTag: 'aoe',
    description: 'Menyalakan perisai sihir ungu-merah muda 5 detik (-40% DMG masuk) sambil menyambar petir astral ke sekitar.',
    cooldown: 7.4,
    mpCost: 22,
    basePower: 0.94,
    accentHex: '#C084FC',
    owner: 'witch',
  },
  witch_chrono_nova: {
    id: 'witch_chrono_nova',
    name: 'Celestial Nova',
    roleLabel: 'Celestial Nova',
    chainTag: 'aoe',
    description: 'Ayunan memutar besar Celestial Staff yang meledakkan cincin nova ungu-merah muda dan memulihkan 4% HP.',
    cooldown: 8.2,
    mpCost: 24,
    basePower: 1.0,
    accentHex: '#F472B6',
    owner: 'witch',
  },
  lyria_abyssal_light: {
    id: 'lyria_abyssal_light',
    name: 'Abyssal Light',
    roleLabel: 'Abyssal Light',
    chainTag: 'wave',
    description: 'Menembakkan sinar salib bintang biru-emas berlapis dari Spell Book yang menembus barisan monster.',
    cooldown: 4.6,
    mpCost: 16,
    basePower: 0.92,
    accentHex: '#38BDF8',
    owner: 'lyria',
  },
  lyria_dash_spell: {
    id: 'lyria_dash_spell',
    name: 'Dash Spell',
    roleLabel: 'Dash Spell',
    chainTag: 'blink',
    description: 'Meluncur dengan jejak sihir cakrawala biru-emas sambil melepaskan gelombang Magic Wave berantai.',
    cooldown: 4.3,
    mpCost: 15,
    basePower: 0.9,
    accentHex: '#60A5FA',
    owner: 'lyria',
  },
  lyria_astral_vortex: {
    id: 'lyria_astral_vortex',
    name: 'Astral Vortex',
    roleLabel: 'Astral Vortex',
    chainTag: 'aoe',
    description: 'Membuka pusaran galaksi biru-emas berputar yang menyedot monster sekitar lalu meledakkannya.',
    cooldown: 6.0,
    mpCost: 20,
    basePower: 0.96,
    accentHex: '#FACC15',
    owner: 'lyria',
  },
  lyria_dark_tome: {
    id: 'lyria_dark_tome',
    name: 'Dark Tome',
    roleLabel: 'Dark Tome',
    chainTag: 'wave',
    description: 'Memanggil segel kitab kelam berpermata pirus yang memancarkan gelombang astral ke musuh sekitar.',
    cooldown: 5.4,
    mpCost: 18,
    basePower: 0.95,
    accentHex: '#2DD4BF',
    owner: 'lyria',
  },
  lyria_divine_shield: {
    id: 'lyria_divine_shield',
    name: 'Divine Shield',
    roleLabel: 'Divine Shield',
    chainTag: 'aoe',
    description: 'Mengaktifkan perisai suci empat orb emas-biru selama 5 detik (-40% DMG masuk) serta denyut cahaya penyembuh.',
    cooldown: 8.4,
    mpCost: 24,
    basePower: 0.94,
    accentHex: '#FDE047',
    owner: 'lyria',
  },
  ren_blink: {
    id: 'ren_blink',
    name: 'Blink',
    roleLabel: 'Blink',
    chainTag: 'blink',
    description: 'Skill aktif tunggal Ren (CD 1.5 detik): berpindah seketika menembus musuh dan menebaskan tiga sabit bara hitam-emas-merah.',
    cooldown: 1.5,
    mpCost: 0,
    basePower: 1.0,
    accentHex: '#F59E0B',
    owner: 'ren',
  },
};

// Stage-only Sub-Skills from Boss Chests & Ancient Tombs (never saved persistently, Max Lv.3, 50% Hard Cap)
export const SUB_SKILLS: Record<SubSkillId, SubSkillDef> = {
  sub_fireball: {
    id: 'sub_fireball',
    name: 'Fire Ball',
    roleLabel: 'Api · Burn',
    chainTag: 'fire',
    element: 'burn',
    description: 'Otomatis menembakkan bola api ke musuh dalam jangkauan dan memicu Burn.',
    cooldown: 4.8,
    mpCost: 0,
    basePower: 0.31,
    accentHex: '#F97316',
    range: 460,
  },
  sub_firetrap: {
    id: 'sub_firetrap',
    name: 'Trap Api',
    roleLabel: 'Trap · Burn',
    chainTag: 'fire',
    element: 'burn',
    description: 'Otomatis memasang perangkap api di bawah musuh terdekat yang meledak memicu Burn.',
    cooldown: 5.5,
    mpCost: 0,
    basePower: 0.34,
    accentHex: '#EF4444',
    range: 360,
  },
  sub_icearrow: {
    id: 'sub_icearrow',
    name: 'Panah Es',
    roleLabel: 'Es · Freeze',
    chainTag: 'ice',
    element: 'freeze',
    description: 'Otomatis meluncurkan panah es menembus musuh dan membekukan gerak mereka (Freeze).',
    cooldown: 4.4,
    mpCost: 0,
    basePower: 0.29,
    accentHex: '#38BDF8',
    range: 480,
  },
  sub_poison: {
    id: 'sub_poison',
    name: 'Kabut Racun',
    roleLabel: 'Racun · DoT',
    chainTag: 'poison',
    element: 'poison',
    description: 'Otomatis menyebarkan kabut racun di sekitar musuh untuk mengikis HP terus-menerus.',
    cooldown: 6.0,
    mpCost: 0,
    basePower: 0.26,
    accentHex: '#4ADE80',
    range: 380,
  },
  sub_lightning: {
    id: 'sub_lightning',
    name: 'Chain Lightning',
    roleLabel: 'Petir · Rantai',
    chainTag: 'lightning',
    element: 'burn',
    description: 'Otomatis menyambar petir berantai hingga ke 4 musuh sekaligus di dalam jangkauan.',
    cooldown: 4.6,
    mpCost: 0,
    basePower: 0.32,
    accentHex: '#FACC15',
    range: 440,
  },
  sub_shadow_kunai: {
    id: 'sub_shadow_kunai',
    name: 'Belati Bayangan',
    roleLabel: 'Tembus · Crit',
    chainTag: 'wave',
    element: 'poison',
    description: 'Otomatis melemparkan 3 belati bayangan beruntun ke arah musuh terdekat.',
    cooldown: 3.8,
    mpCost: 0,
    basePower: 0.24,
    accentHex: '#C084FC',
    range: 450,
  },
  sub_meteor: {
    id: 'sub_meteor',
    name: 'Hujan Meteor',
    roleLabel: 'AoE · Bakar',
    chainTag: 'fire',
    element: 'burn',
    description: 'Otomatis menjatuhkan meteor pijar dari langit tepat di posisi monster dalam jarak serang.',
    cooldown: 6.4,
    mpCost: 0,
    basePower: 0.36,
    accentHex: '#FB923C',
    range: 430,
  },
  sub_frost_nova: {
    id: 'sub_frost_nova',
    name: 'Ledakan Nova Es',
    roleLabel: 'AoE · Beku',
    chainTag: 'ice',
    element: 'freeze',
    description: 'Otomatis melepaskan cincin kristal es di sekitar karakter saat monster mendekat.',
    cooldown: 5.4,
    mpCost: 0,
    basePower: 0.31,
    accentHex: '#67E8F9',
    range: 290,
  },
  sub_shadow_blades: {
    id: 'sub_shadow_blades',
    name: 'Bilah Bayangan Berputar',
    roleLabel: 'Putar · Iris',
    chainTag: 'aoe',
    element: 'poison',
    description: 'Memanggil bilah sabit bayangan berputar mengelilingi karakter dan menebas musuh sekitar.',
    cooldown: 4.5,
    mpCost: 0,
    basePower: 0.28,
    accentHex: '#A855F7',
    range: 250,
  },
  sub_dark_chains: {
    id: 'sub_dark_chains',
    name: 'Rantai Pengikat Gelap',
    roleLabel: 'Ikat · Tarik',
    chainTag: 'blink',
    element: 'freeze',
    description: 'Meluncurkan rantai bayangan yang menjerat musuh, memperlambat gerak, dan menarik ke jarak tebas.',
    cooldown: 5.2,
    mpCost: 0,
    basePower: 0.29,
    accentHex: '#818CF8',
    range: 420,
  },
  sub_abyss_spear: {
    id: 'sub_abyss_spear',
    name: 'Tombak Kristal Jurang',
    roleLabel: 'Tembus · Jauh',
    chainTag: 'wave',
    element: 'freeze',
    description: 'Menembakkan tombak kristal jurang berkecepatan tinggi yang menembus barisan monster.',
    cooldown: 4.1,
    mpCost: 0,
    basePower: 0.34,
    accentHex: '#38BDF8',
    range: 520,
  },
  sub_blood_scythe: {
    id: 'sub_blood_scythe',
    name: 'Ledakan Sabit Darah',
    roleLabel: 'Darah · Drain',
    chainTag: 'aoe',
    element: 'burn',
    description: 'Memicu ledakan sabit crimson pada musuh terdekat dan menyerap sebagian HP kembali.',
    cooldown: 5.6,
    mpCost: 0,
    basePower: 0.35,
    accentHex: '#F43F5E',
    range: 340,
  },
  sub_violet_thunder: {
    id: 'sub_violet_thunder',
    name: 'Sambaran Petir Ungu',
    roleLabel: 'Petir · Langit',
    chainTag: 'lightning',
    element: 'burn',
    description: 'Menurunkan pilar petir ungu vertikal langsung dari langit ke kepala target.',
    cooldown: 4.9,
    mpCost: 0,
    basePower: 0.36,
    accentHex: '#D946EF',
    range: 450,
  },
  sub_shadow_spikes: {
    id: 'sub_shadow_spikes',
    name: 'Duri Bayangan Lantai',
    roleLabel: 'Duri · Tanah',
    chainTag: 'poison',
    element: 'poison',
    description: 'Menumbuhkan deretan duri bayangan runcing dari lantai batu tepat di bawah kaki musuh.',
    cooldown: 4.7,
    mpCost: 0,
    basePower: 0.31,
    accentHex: '#9333EA',
    range: 380,
  },
  sub_razor_aura: {
    id: 'sub_razor_aura',
    name: 'Aura Pemotong',
    roleLabel: 'Aura · Iris',
    chainTag: 'aoe',
    element: 'burn',
    description: 'Mengaktifkan cincin aura silet energi ungu-emas yang mengiris musuh di jarak dekat.',
    cooldown: 4.3,
    mpCost: 0,
    basePower: 0.3,
    accentHex: '#F59E0B',
    range: 240,
  },
  sub_crescent_boomerang: {
    id: 'sub_crescent_boomerang',
    name: 'Bumerang Sabit',
    roleLabel: 'Lempar · Balik',
    chainTag: 'wave',
    element: 'poison',
    description: 'Melempar sabit bulan sabit berputar yang menebas maju lalu berbalik kembali ke arah karakter.',
    cooldown: 4.4,
    mpCost: 0,
    basePower: 0.29,
    accentHex: '#E879F9',
    range: 470,
  },
  sub_vertical_shockwave: {
    id: 'sub_vertical_shockwave',
    name: 'Gelombang Kejut Vertikal',
    roleLabel: 'Kejut · Tinggi',
    chainTag: 'wave',
    element: 'burn',
    description: 'Mengirim pilar gelombang kejut energi vertikal tinggi yang menyapu monster darat & udara.',
    cooldown: 5.0,
    mpCost: 0,
    basePower: 0.33,
    accentHex: '#FB923C',
    range: 460,
  },
  sub_cosmic_needles: {
    id: 'sub_cosmic_needles',
    name: 'Hujan Jarum Kosmik',
    roleLabel: 'Hujan · Jarum',
    chainTag: 'lightning',
    element: 'freeze',
    description: 'Menghujani arena dengan jarum energi kosmik tajam dari berbagai sudut ke arah musuh.',
    cooldown: 4.2,
    mpCost: 0,
    basePower: 0.25,
    accentHex: '#C084FC',
    range: 480,
  },
  sub_void_orb: {
    id: 'sub_void_orb',
    name: 'Orb Kehampaan',
    roleLabel: 'Void · Ledak',
    chainTag: 'aoe',
    element: 'burn',
    description: 'Menembakkan orb energi void berdenyut yang meledak dalam radius luas saat mengenai musuh.',
    cooldown: 5.0,
    mpCost: 0,
    basePower: 0.32,
    accentHex: '#A855F7',
    range: 430,
  },
  sub_crimson_lance: {
    id: 'sub_crimson_lance',
    name: 'Tombak Crimson',
    roleLabel: 'Tembus · Darah',
    chainTag: 'wave',
    element: 'burn',
    description: 'Meluncurkan tombak energi merah menembus banyak monster dan menyerap sedikit HP saat menghantam.',
    cooldown: 4.0,
    mpCost: 0,
    basePower: 0.33,
    accentHex: '#F43F5E',
    range: 500,
  },
  sub_glacial_hail: {
    id: 'sub_glacial_hail',
    name: 'Hujan Es Glasial',
    roleLabel: 'Hujan · Beku',
    chainTag: 'ice',
    element: 'freeze',
    description: 'Menjatuhkan pecahan pilar es dari langit di atas musuh untuk memicu ledakan area dan efek Freeze.',
    cooldown: 5.8,
    mpCost: 0,
    basePower: 0.28,
    accentHex: '#38BDF8',
    range: 440,
  },
  sub_inferno_ring: {
    id: 'sub_inferno_ring',
    name: 'Cincin Api Neraka',
    roleLabel: 'Cincin · Bakar',
    chainTag: 'fire',
    element: 'burn',
    description: 'Melepaskan cincin api berputar di sekitar karakter yang membakar musuh jarak dekat.',
    cooldown: 4.8,
    mpCost: 0,
    basePower: 0.3,
    accentHex: '#F97316',
    range: 275,
  },
  sub_tempest_arc: {
    id: 'sub_tempest_arc',
    name: 'Busur Halilintar',
    roleLabel: 'Petir · Rantai',
    chainTag: 'lightning',
    element: 'poison',
    description: 'Melepaskan busur petir cepat ke depan yang memantul antar musuh di sekitar target.',
    cooldown: 4.2,
    mpCost: 0,
    basePower: 0.32,
    accentHex: '#FACC15',
    range: 460,
  },
};

export const ALL_SUB_SKILL_IDS: SubSkillId[] = [
  'sub_fireball',
  'sub_firetrap',
  'sub_icearrow',
  'sub_poison',
  'sub_lightning',
  'sub_shadow_kunai',
  'sub_meteor',
  'sub_frost_nova',
  'sub_shadow_blades',
  'sub_dark_chains',
  'sub_abyss_spear',
  'sub_blood_scythe',
  'sub_violet_thunder',
  'sub_shadow_spikes',
  'sub_razor_aura',
  'sub_crescent_boomerang',
  'sub_vertical_shockwave',
  'sub_cosmic_needles',
  'sub_void_orb',
  'sub_crimson_lance',
  'sub_glacial_hail',
  'sub_inferno_ring',
  'sub_tempest_arc',
];

export const RUN_ITEMS: Record<RunItemId, RunItemDef> = {
  boots_double_jump: {
    id: 'boots_double_jump',
    name: 'Sepatu Sayap Ganda',
    category: 'Sepatu',
    description: 'Memberikan kemampuan Double Jump di udara & +3.2% Kecepatan Gerak.',
    accentHex: '#38BDF8',
    grantsDoubleJump: true,
    moveSpeedBonus: 0.032,
  },
  boots_swift: {
    id: 'boots_swift',
    name: 'Sepatu Kilat Angin',
    category: 'Sepatu',
    description: 'Mempercepat lari dan kelincahan melompat sebesar +8.8% Move Speed.',
    accentHex: '#FACC15',
    moveSpeedBonus: 0.088,
  },
  boots_shadow_step: {
    id: 'boots_shadow_step',
    name: 'Sepatu Langkah Bayangan',
    category: 'Sepatu',
    description: 'Menambah +5.6% Move Speed dan +2.4% Peluang Critical Hit.',
    accentHex: '#A78BFA',
    moveSpeedBonus: 0.056,
    critBonus: 0.024,
  },
  ring_crimson: {
    id: 'ring_crimson',
    name: 'Cincin Amukan Merah',
    category: 'Aksesoris',
    description: 'Menambah +12 Attack dasar selama berada di dalam stage.',
    accentHex: '#EF4444',
    atkBonus: 12,
  },
  ring_storm_spark: {
    id: 'ring_storm_spark',
    name: 'Cincin Percikan Badai',
    category: 'Aksesoris',
    description: 'Menambah +8 Attack dan +6.4% Damage Skill selama run.',
    accentHex: '#38BDF8',
    atkBonus: 8,
    skillDmgBonus: 0.064,
  },
  charm_crit: {
    id: 'charm_crit',
    name: 'Jimat Mata Elang',
    category: 'Aksesoris',
    description: 'Meningkatkan Peluang Critical Hit sebesar +4.8% selama run.',
    accentHex: '#F97316',
    critBonus: 0.048,
  },
  amulet_arcane: {
    id: 'amulet_arcane',
    name: 'Kalung Mana Suci',
    category: 'Aksesoris',
    description: 'Meningkatkan Damage Skill +7.2% selama pertarungan stage.',
    accentHex: '#C084FC',
    skillDmgBonus: 0.072,
  },
  tome_starlight: {
    id: 'tome_starlight',
    name: 'Grimoire Bintang Jatuh',
    category: 'Aksesoris',
    description: 'Memperkuat Damage Skill +8.8% dan +2% Peluang Critical.',
    accentHex: '#E879F9',
    skillDmgBonus: 0.088,
    critBonus: 0.02,
  },
  fang_vampire: {
    id: 'fang_vampire',
    name: 'Taring Penghisap Darah',
    category: 'Aksesoris',
    description: 'Menyerap +1.6% HP dari setiap serangan dan +8 Attack.',
    accentHex: '#F43F5E',
    atkBonus: 8,
    lifestealBonus: 0.016,
  },
  orb_frost_heart: {
    id: 'orb_frost_heart',
    name: 'Kristal Jantung Es',
    category: 'Aksesoris',
    description: 'Menambah +50 Max HP dan +4% Damage Skill.',
    accentHex: '#67E8F9',
    maxHpBonus: 50,
    skillDmgBonus: 0.04,
  },
  crest_berserker: {
    id: 'crest_berserker',
    name: 'Lencana Amukan Titan',
    category: 'Aksesoris',
    description: 'Menambah +15 Attack & +3.2% Peluang Critical Hit.',
    accentHex: '#FB923C',
    atkBonus: 15,
    critBonus: 0.032,
  },
  cloak_vitality: {
    id: 'cloak_vitality',
    name: 'Jubah Darah Besi',
    category: 'Aksesoris',
    description: 'Menambah +45 Max HP dan ketahanan bertahan di stage tinggi.',
    accentHex: '#4ADE80',
    maxHpBonus: 45,
  },
  ring_void_echo: {
    id: 'ring_void_echo',
    name: 'Cincin Gema Void',
    category: 'Aksesoris',
    description: 'Menambah +10 Attack dan +5.6% Damage Skill dengan gema energi gelap.',
    accentHex: '#A855F7',
    atkBonus: 10,
    skillDmgBonus: 0.056,
  },
  amulet_storm_core: {
    id: 'amulet_storm_core',
    name: 'Jimat Inti Badai',
    category: 'Aksesoris',
    description: 'Menambah +6.4% Damage Skill dan +2.8% Peluang Critical Hit.',
    accentHex: '#FACC15',
    skillDmgBonus: 0.064,
    critBonus: 0.028,
  },
  charm_phoenix_feather: {
    id: 'charm_phoenix_feather',
    name: 'Bulu Phoenix Suci',
    category: 'Aksesoris',
    description: 'Menambah +40 Max HP dan +1.6% Lifesteal dari setiap hantaman.',
    accentHex: '#FB923C',
    maxHpBonus: 40,
    lifestealBonus: 0.016,
  },
  boots_gale_stride: {
    id: 'boots_gale_stride',
    name: 'Sepatu Langkah Topan',
    category: 'Sepatu',
    description: 'Menambah +7.2% Move Speed dan +6 Attack untuk serangan agresif.',
    accentHex: '#2DD4BF',
    moveSpeedBonus: 0.072,
    atkBonus: 6,
  },
  tome_blood_pact: {
    id: 'tome_blood_pact',
    name: 'Kitab Pakta Darah',
    category: 'Aksesoris',
    description: 'Menambah +12 Attack dan +2% Lifesteal HP selama pertarungan.',
    accentHex: '#E11D48',
    atkBonus: 12,
    lifestealBonus: 0.02,
  },
};

export const ALL_RUN_ITEM_IDS: RunItemId[] = [
  'boots_double_jump',
  'boots_swift',
  'boots_shadow_step',
  'ring_crimson',
  'ring_storm_spark',
  'charm_crit',
  'amulet_arcane',
  'tome_starlight',
  'fang_vampire',
  'orb_frost_heart',
  'crest_berserker',
  'cloak_vitality',
  'ring_void_echo',
  'amulet_storm_core',
  'charm_phoenix_feather',
  'boots_gale_stride',
  'tome_blood_pact',
];

export const ITEM_SYNERGIES: ItemSynergyDef[] = [
  {
    id: 'synergy_wind_dancer',
    name: 'Set Penari Angin',
    requiredItems: ['boots_double_jump', 'boots_swift'],
    bonusText: '+6% Move Speed · +14 ATK',
    accentHex: '#38BDF8',
    moveSpeedBonus: 0.06,
    atkBonus: 14,
  },
  {
    id: 'synergy_crimson_predator',
    name: 'Set Pemangsa Darah',
    requiredItems: ['ring_crimson', 'fang_vampire'],
    bonusText: '+2% Lifesteal · +20 ATK',
    accentHex: '#F43F5E',
    lifestealBonus: 0.02,
    atkBonus: 20,
  },
  {
    id: 'synergy_astral_witch',
    name: 'Set Resonansi Bintang',
    requiredItems: ['amulet_arcane', 'tome_starlight'],
    bonusText: '+11.2% Skill DMG · +3.2% Crit',
    accentHex: '#E879F9',
    skillDmgBonus: 0.112,
    critBonus: 0.032,
  },
  {
    id: 'synergy_frost_titan',
    name: 'Set Benteng Abadi',
    requiredItems: ['cloak_vitality', 'orb_frost_heart'],
    bonusText: '+95 Max HP · +14 ATK',
    accentHex: '#4ADE80',
    maxHpBonus: 95,
    atkBonus: 14,
  },
  {
    id: 'synergy_thunder_assassin',
    name: 'Set Bayangan Halilintar',
    requiredItems: ['charm_crit', 'crest_berserker'],
    bonusText: '+5.6% Crit · +6% Move Speed · +12 ATK',
    accentHex: '#FACC15',
    critBonus: 0.056,
    moveSpeedBonus: 0.06,
    atkBonus: 12,
  },
];

export function computeActiveSynergies(inventory: RunInventoryEntry[]): ItemSynergyDef[] {
  const held = new Set(inventory.map((e) => e.id));
  return ITEM_SYNERGIES.filter(
    (syn) => held.has(syn.requiredItems[0]) && held.has(syn.requiredItems[1])
  );
}

export const ITEM_SUBSKILL_COMBOS: ItemSubSkillComboDef[] = [
  {
    id: 'combo_blood_reap',
    name: 'Sumpah Sabit Darah',
    itemId: 'fang_vampire',
    subSkillId: 'sub_blood_scythe',
    bonusAtkPct: 0.056,
    bonusSkillDmgPct: 0.064,
    bonusCritPct: 0,
    bonusMoveSpeedPct: 0,
    bonusLifestealPct: 0.016,
    shortBonus: '+5.6% ATK · +6.4% Skill · +1.6% Drain',
    accentHex: '#F43F5E',
  },
  {
    id: 'combo_arcane_thunder',
    name: 'Kalung Petir Astral',
    itemId: 'amulet_arcane',
    subSkillId: 'sub_violet_thunder',
    bonusAtkPct: 0.032,
    bonusSkillDmgPct: 0.096,
    bonusCritPct: 0.02,
    bonusMoveSpeedPct: 0,
    bonusLifestealPct: 0,
    shortBonus: '+9.6% Skill · +3.2% ATK · +2% Crit',
    accentHex: '#D946EF',
  },
  {
    id: 'combo_frost_spear',
    name: 'Tombak Jantung Beku',
    itemId: 'orb_frost_heart',
    subSkillId: 'sub_abyss_spear',
    bonusAtkPct: 0.048,
    bonusSkillDmgPct: 0.072,
    bonusCritPct: 0.024,
    bonusMoveSpeedPct: 0,
    bonusLifestealPct: 0,
    shortBonus: '+4.8% ATK · +7.2% Skill · +2.4% Crit',
    accentHex: '#38BDF8',
  },
  {
    id: 'combo_shadow_blade_step',
    name: 'Tarian Bilah Bayangan',
    itemId: 'boots_shadow_step',
    subSkillId: 'sub_shadow_blades',
    bonusAtkPct: 0.04,
    bonusSkillDmgPct: 0.056,
    bonusCritPct: 0.032,
    bonusMoveSpeedPct: 0.048,
    bonusLifestealPct: 0,
    shortBonus: '+4.8% SPD · +3.2% Crit · +4% ATK',
    accentHex: '#A855F7',
  },
  {
    id: 'combo_titan_shockwave',
    name: 'Hantaman Titan Api',
    itemId: 'crest_berserker',
    subSkillId: 'sub_vertical_shockwave',
    bonusAtkPct: 0.072,
    bonusSkillDmgPct: 0.06,
    bonusCritPct: 0.024,
    bonusMoveSpeedPct: 0,
    bonusLifestealPct: 0,
    shortBonus: '+7.2% ATK · +6% Skill · +2.4% Crit',
    accentHex: '#FB923C',
  },
  {
    id: 'combo_starlight_needles',
    name: 'Tome Jarum Kosmik',
    itemId: 'tome_starlight',
    subSkillId: 'sub_cosmic_needles',
    bonusAtkPct: 0.032,
    bonusSkillDmgPct: 0.088,
    bonusCritPct: 0.032,
    bonusMoveSpeedPct: 0,
    bonusLifestealPct: 0,
    shortBonus: '+8.8% Skill · +3.2% Crit · +3.2% ATK',
    accentHex: '#E879F9',
  },
  {
    id: 'combo_blood_lance',
    name: 'Sumpah Tombak Darah',
    itemId: 'tome_blood_pact',
    subSkillId: 'sub_crimson_lance',
    bonusAtkPct: 0.064,
    bonusSkillDmgPct: 0.072,
    bonusCritPct: 0.02,
    bonusMoveSpeedPct: 0,
    bonusLifestealPct: 0.016,
    shortBonus: '+6.4% ATK · +7.2% Skill · +1.6% Drain',
    accentHex: '#F43F5E',
  },
  {
    id: 'combo_storm_tempest',
    name: 'Gema Busur Badai',
    itemId: 'amulet_storm_core',
    subSkillId: 'sub_tempest_arc',
    bonusAtkPct: 0.04,
    bonusSkillDmgPct: 0.096,
    bonusCritPct: 0.028,
    bonusMoveSpeedPct: 0.032,
    bonusLifestealPct: 0,
    shortBonus: '+9.6% Skill · +2.8% Crit · +3.2% SPD',
    accentHex: '#FACC15',
  },
];

export function computeItemSubSkillCombos(
  inventory: RunInventoryEntry[],
  runSubSkills: RunSubSkillEntry[]
): ActiveItemSubSkillCombo[] {
  const heldItems = new Set(inventory.map((i) => i.id));
  const heldSubs = new Set(runSubSkills.map((s) => s.id));
  return ITEM_SUBSKILL_COMBOS.map((def) => {
    const hasItem = heldItems.has(def.itemId);
    const hasSubSkill = heldSubs.has(def.subSkillId);
    return {
      def,
      hasItem,
      hasSubSkill,
      active: hasItem && hasSubSkill,
    };
  });
}

export function computeItemSubSkillComboBonuses(
  inventory: RunInventoryEntry[],
  runSubSkills: RunSubSkillEntry[]
): {
  atkPct: number;
  skillDmgPct: number;
  critPct: number;
  moveSpeedPct: number;
  lifestealPct: number;
  activeCombos: ActiveItemSubSkillCombo[];
} {
  const combos = computeItemSubSkillCombos(inventory, runSubSkills);
  const res = {
    atkPct: 0,
    skillDmgPct: 0,
    critPct: 0,
    moveSpeedPct: 0,
    lifestealPct: 0,
    activeCombos: combos.filter((c) => c.active),
  };
  for (const c of res.activeCombos) {
    res.atkPct += c.def.bonusAtkPct;
    res.skillDmgPct += c.def.bonusSkillDmgPct;
    res.critPct += c.def.bonusCritPct;
    res.moveSpeedPct += c.def.bonusMoveSpeedPct;
    res.lifestealPct += c.def.bonusLifestealPct;
  }
  res.atkPct = Math.min(0.5, Number(res.atkPct.toFixed(4)));
  res.skillDmgPct = Math.min(0.5, Number(res.skillDmgPct.toFixed(4)));
  res.critPct = Math.min(0.5, Number(res.critPct.toFixed(4)));
  res.moveSpeedPct = Math.min(0.5, Number(res.moveSpeedPct.toFixed(4)));
  res.lifestealPct = Math.min(0.5, Number(res.lifestealPct.toFixed(4)));
  return res;
}

export function generateCatMerchantOffers(
  stage: number,
  inventory: RunInventoryEntry[],
  runSubSkills: RunSubSkillEntry[],
  rng: () => number = Math.random
): CatMerchantOffer[] {
  const offers: CatMerchantOffer[] = [];
  const itemLevels: Partial<Record<RunItemId, number>> = {};
  for (const entry of inventory) {
    itemLevels[entry.id] = Math.max(itemLevels[entry.id] ?? 0, entry.level ?? 1);
  }
  const subLevels: Partial<Record<SubSkillId, number>> = {};
  for (const s of runSubSkills) {
    subLevels[s.id] = Math.max(subLevels[s.id] ?? 0, s.level);
  }

  const itemCandidates = ALL_RUN_ITEM_IDS.filter((id) => (itemLevels[id] ?? 0) < MAX_RUN_ITEM_LEVEL)
    .sort(() => rng() - 0.5)
    .slice(0, 2);
  const finalItems = itemCandidates.length >= 2
    ? itemCandidates
    : [...ALL_RUN_ITEM_IDS].sort(() => rng() - 0.5).slice(0, 2);

  for (const itemId of finalItems) {
    const def = RUN_ITEMS[itemId];
    const curLv = itemLevels[itemId] ?? 0;
    const isMaxed = curLv >= MAX_RUN_ITEM_LEVEL;
    const nextLv = isMaxed ? MAX_RUN_ITEM_LEVEL : curLv + 1;
    const priceSilver = 80 + stage * 18 + curLv * 45;
    offers.push({
      uid: `cat_item_${itemId}_${Math.floor(rng() * 1e6)}`,
      kind: 'item',
      priceSilver,
      itemDef: def,
      currentLevel: curLv,
      nextLevel: nextLv,
      isMaxed,
      purchased: false,
    });
  }

  const subCandidates = ALL_SUB_SKILL_IDS.filter((id) => (subLevels[id] ?? 0) < MAX_SUB_SKILL_LEVEL)
    .sort(() => rng() - 0.5)
    .slice(0, 2);
  const finalSubs = subCandidates.length >= 2
    ? subCandidates
    : [...ALL_SUB_SKILL_IDS].sort(() => rng() - 0.5).slice(0, 2);

  for (const subId of finalSubs) {
    const def = SUB_SKILLS[subId];
    const curLv = subLevels[subId] ?? 0;
    const isMaxed = curLv >= MAX_SUB_SKILL_LEVEL;
    const nextLv = isMaxed ? MAX_SUB_SKILL_LEVEL : curLv + 1;
    const priceSilver = 95 + stage * 22 + curLv * 55;
    offers.push({
      uid: `cat_sub_${subId}_${Math.floor(rng() * 1e6)}`,
      kind: 'sub_skill',
      priceSilver,
      subSkillDef: def,
      currentLevel: curLv,
      nextLevel: nextLv,
      isMaxed,
      purchased: false,
    });
  }

  return offers;
}

export interface RunItemBonuses {
  hasDoubleJump: boolean;
  moveSpeedBonus: number;
  atkBonus: number;
  critBonus: number;
  skillDmgBonus: number;
  maxHpBonus: number;
  lifestealBonus: number;
  activeSynergies: ItemSynergyDef[];
}

const RUN_ITEM_LEVEL_MULT: Record<number, number> = {
  1: 1,
  2: 1.65,
  3: 2.35,
};

export function getRunItemScaledBonuses(
  itemId: RunItemId,
  level = 1
): {
  grantsDoubleJump: boolean;
  moveSpeedBonus: number;
  atkBonus: number;
  critBonus: number;
  skillDmgBonus: number;
  maxHpBonus: number;
  lifestealBonus: number;
} {
  const def = RUN_ITEMS[itemId];
  if (!def) {
    return {
      grantsDoubleJump: false,
      moveSpeedBonus: 0,
      atkBonus: 0,
      critBonus: 0,
      skillDmgBonus: 0,
      maxHpBonus: 0,
      lifestealBonus: 0,
    };
  }
  const lv = Math.max(1, Math.min(MAX_RUN_ITEM_LEVEL, Math.round(level)));
  const mult = RUN_ITEM_LEVEL_MULT[lv] ?? 1;
  return {
    grantsDoubleJump: Boolean(def.grantsDoubleJump),
    moveSpeedBonus: def.moveSpeedBonus ? Number((def.moveSpeedBonus * mult).toFixed(4)) : 0,
    atkBonus: def.atkBonus ? Math.round(def.atkBonus * mult) : 0,
    critBonus: def.critBonus ? Number((def.critBonus * mult).toFixed(4)) : 0,
    skillDmgBonus: def.skillDmgBonus ? Number((def.skillDmgBonus * mult).toFixed(4)) : 0,
    maxHpBonus: def.maxHpBonus ? Math.round(def.maxHpBonus * mult) : 0,
    lifestealBonus: def.lifestealBonus ? Number((def.lifestealBonus * mult).toFixed(4)) : 0,
  };
}

export function formatRunItemStatSummary(
  itemId: RunItemId,
  level = 1,
  language: LanguageCode = 'id'
): string {
  const scaled = getRunItemScaledBonuses(itemId, level);
  const parts: string[] = [];
  if (scaled.grantsDoubleJump) parts.push('Double Jump');
  if (scaled.atkBonus > 0) parts.push(`+${scaled.atkBonus} ATK`);
  if (scaled.maxHpBonus > 0) parts.push(`+${scaled.maxHpBonus} HP`);
  if (scaled.moveSpeedBonus > 0) {
    parts.push(`+${formatPctValue(scaled.moveSpeedBonus)}% ${language === 'en' ? 'SPD' : 'SPD'}`);
  }
  if (scaled.critBonus > 0) parts.push(`+${formatPctValue(scaled.critBonus)}% Crit`);
  if (scaled.skillDmgBonus > 0) parts.push(`+${formatPctValue(scaled.skillDmgBonus)}% Skill`);
  if (scaled.lifestealBonus > 0) parts.push(`+${formatPctValue(scaled.lifestealBonus)}% Drain`);
  return parts.join(' · ');
}

export function getSubSkillScaledStats(
  skillId: SubSkillId,
  level = 1
): { cooldown: number; range: number; damageMult: number } {
  const def = SUB_SKILLS[skillId];
  const lv = Math.max(1, Math.min(MAX_SUB_SKILL_LEVEL, Math.round(level)));
  const cdMult = lv === 1 ? 1 : lv === 2 ? 0.88 : 0.76;
  const rawDmgMult = lv === 1 ? 1 : lv === 2 ? 1.18 : 1.38;
  // Strict 50% hard cap on Sub-Skill power ratio at Lv.3
  const maxAllowedMult = def.basePower > 0 ? 0.5 / def.basePower : 1.0;
  const damageMult = Number(Math.min(maxAllowedMult, rawDmgMult).toFixed(4));
  const rangeAdd = lv === 1 ? 0 : lv === 2 ? 32 : 68;
  return {
    cooldown: Number((def.cooldown * cdMult).toFixed(1)),
    range: def.range + rangeAdd,
    damageMult,
  };
}

export function getSubSkillDisplayPct(skillId: SubSkillId, level = 1): number {
  const def = SUB_SKILLS[skillId];
  const stats = getSubSkillScaledStats(skillId, level);
  return Math.min(50, Math.round(def.basePower * stats.damageMult * 100));
}

export function formatSubSkillStatSummary(
  skillId: SubSkillId,
  level = 1,
  language: LanguageCode = 'id'
): string {
  const def = SUB_SKILLS[skillId];
  const stats = getSubSkillScaledStats(skillId, level);
  const dmgPct = getSubSkillDisplayPct(skillId, level);
  const elMap: Record<SubSkillDef['element'], [string, string]> = {
    burn: ['Api', 'Burn'],
    freeze: ['Beku', 'Freeze'],
    poison: ['Racun', 'Poison'],
  };
  const pair = elMap[def.element] ?? ['Racun', 'Poison'];
  const el = language === 'en' ? pair[1] : pair[0];
  return `${el} · ${dmgPct}% ATK · CD ${stats.cooldown}s`;
}

export function computeRunItemBonuses(inventory: RunInventoryEntry[]): RunItemBonuses {
  const activeSynergies = computeActiveSynergies(inventory);
  const result: RunItemBonuses = {
    hasDoubleJump: false,
    moveSpeedBonus: 0,
    atkBonus: 0,
    critBonus: 0,
    skillDmgBonus: 0,
    maxHpBonus: 0,
    lifestealBonus: 0,
    activeSynergies,
  };
  for (const entry of inventory) {
    const scaled = getRunItemScaledBonuses(entry.id, entry.level ?? 1);
    if (scaled.grantsDoubleJump) result.hasDoubleJump = true;
    result.moveSpeedBonus += scaled.moveSpeedBonus;
    result.atkBonus += scaled.atkBonus;
    result.critBonus += scaled.critBonus;
    result.skillDmgBonus += scaled.skillDmgBonus;
    result.maxHpBonus += scaled.maxHpBonus;
    result.lifestealBonus += scaled.lifestealBonus;
  }
  for (const syn of activeSynergies) {
    result.moveSpeedBonus += syn.moveSpeedBonus ?? 0;
    result.atkBonus += syn.atkBonus ?? 0;
    result.critBonus += syn.critBonus ?? 0;
    result.skillDmgBonus += syn.skillDmgBonus ?? 0;
    result.maxHpBonus += syn.maxHpBonus ?? 0;
    result.lifestealBonus += syn.lifestealBonus ?? 0;
  }
  // Strict 50% hard cap on all accumulated percentage item bonuses
  result.moveSpeedBonus = Math.min(0.5, Number(result.moveSpeedBonus.toFixed(4)));
  result.critBonus = Math.min(0.5, Number(result.critBonus.toFixed(4)));
  result.skillDmgBonus = Math.min(0.5, Number(result.skillDmgBonus.toFixed(4)));
  result.lifestealBonus = Math.min(0.5, Number(result.lifestealBonus.toFixed(4)));
  return result;
}

export function rollOrangeChestItem(
  currentInventory: RunInventoryEntry[],
  rng: () => number = Math.random
): RunItemDef {
  const hasDoubleJump = currentInventory.some((i) => i.id === 'boots_double_jump');
  if (!hasDoubleJump && rng() < 0.36) {
    return RUN_ITEMS.boots_double_jump;
  }
  const pickedId = ALL_RUN_ITEM_IDS[Math.floor(rng() * ALL_RUN_ITEM_IDS.length) % ALL_RUN_ITEM_IDS.length];
  return RUN_ITEMS[pickedId];
}

// Opens an Orange Supply Chest -> presents strictly 4 choices (1 random Heal 0.4%-18% Max HP + 3 distinct Accessories/Boots), pick 1!
export function rollDungeonChestOffer(
  currentInventory: RunInventoryEntry[],
  maxHp: number,
  rng: () => number = Math.random,
  language: LanguageCode = 'id',
  characterId?: CharacterId
): ChestChoiceOption[] {
  const options: ChestChoiceOption[] = [];

  if (characterId === 'ren') {
    const renBuffs: RunTempBuffId[] = ['run_atk_boost', 'run_speed_boost', 'run_crit_boost'];
    const healPct = rollSupplyChestHealPct(rng);
    const pctLabel = formatPctValue(healPct);
    options.push({
      uid: `chest_heal_ren_${Math.floor(rng() * 1e6)}`,
      kind: 'heal',
      title: language === 'en' ? `Recovery Elixir (${pctLabel}%)` : `Ramuan Pemulihan (${pctLabel}%)`,
      subtitle:
        language === 'en'
          ? 'Restores 1/1 HP & grants +90 Gold (Items locked for Ren).'
          : 'Pulihkan 1/1 HP & +90 Gold (Item Peti terkunci untuk Ren).',
      statSummary: '+1/1 HP · +90 Gold',
      accentHex: '#4ADE80',
      healPct,
      healAmount: 1,
      buffGold: 90,
    });
    for (const buffId of renBuffs) {
      const b = getLocalizedTempBuff(buffId, language);
      options.push({
        uid: `chest_ren_buff_${buffId}_${Math.floor(rng() * 1e6)}`,
        kind: 'buff',
        title: b.name,
        subtitle: b.description,
        statSummary:
          buffId === 'run_atk_boost'
            ? '+4% ATK · +60 Gold'
            : buffId === 'run_speed_boost'
              ? '+4% SPD · +60 Gold'
              : '+3.2% Crit · +60 Gold',
        accentHex: '#FACC15',
        buffId,
        buffGold: 60,
      });
    }
    return options.slice(0, 4);
  }

  const levelMap: Partial<Record<RunItemId, number>> = {};
  for (const entry of currentInventory) {
    levelMap[entry.id] = Math.max(levelMap[entry.id] ?? 0, entry.level ?? 1);
  }

  // Strictly 1 Heal choice (0.4% to 18% of Max HP)
  const healPct = rollSupplyChestHealPct(rng);
  const healAmount = Math.max(1, Math.round(maxHp * healPct));
  const pctLabel = formatPctValue(healPct);
  options.push({
    uid: `chest_heal_0_${Math.floor(rng() * 1e6)}`,
    kind: 'heal',
    title: language === 'en' ? `Recovery Elixir (${pctLabel}%)` : `Ramuan Pemulihan (${pctLabel}%)`,
    subtitle:
      language === 'en'
        ? `Instantly restores +${healAmount} HP (${pctLabel}% Max HP).`
        : `Pulihkan +${healAmount} HP (${pctLabel}% Max HP) seketika.`,
    statSummary: `+${healAmount} HP (${pctLabel}% Max)`,
    accentHex: '#4ADE80',
    healPct,
    healAmount,
  });

  // Strictly 3 distinct Accessory/Boots choices (skipping MAX Lv.3 items unless pool < 3)
  const usedItemIds = new Set<RunItemId>();
  const nonMaxedPool = ALL_RUN_ITEM_IDS.filter((id) => (levelMap[id] ?? 0) < MAX_RUN_ITEM_LEVEL);
  const candidatePool = nonMaxedPool.length >= 3 ? nonMaxedPool : ALL_RUN_ITEM_IDS;
  const hasDoubleJump = (levelMap.boots_double_jump ?? 0) > 0;
  const shuffledPool = [...candidatePool].sort(() => rng() - 0.5);

  const pushItemOption = (itemId: RunItemId, suffix: string) => {
    const def = getLocalizedItem(itemId, language);
    const currentLevel = levelMap[itemId] ?? 0;
    const isMaxed = currentLevel >= MAX_RUN_ITEM_LEVEL;
    const nextLevel = Math.min(MAX_RUN_ITEM_LEVEL, currentLevel + 1);
    const isUpgrade = currentLevel > 0 && !isMaxed;
    usedItemIds.add(itemId);
    options.push({
      uid: `chest_item_${suffix}_${Math.floor(rng() * 1e6)}`,
      kind: 'item',
      title: def.name,
      subtitle: def.description,
      statSummary: formatRunItemStatSummary(
        itemId,
        isUpgrade ? nextLevel : Math.max(1, currentLevel),
        language
      ),
      accentHex: def.accentHex,
      itemId,
      currentLevel,
      nextLevel,
      isUpgrade,
      isMaxed,
      itemDef: def,
    });
  };

  if (!hasDoubleJump && rng() < 0.45 && options.length < 4 && !usedItemIds.has('boots_double_jump')) {
    pushItemOption('boots_double_jump', 'dj');
  }

  for (const itemId of shuffledPool) {
    if (options.length >= 4) break;
    if (usedItemIds.has(itemId)) continue;
    pushItemOption(itemId, itemId);
  }

  return options.slice(0, 4);
}

export function addRunInventoryItem(
  inventory: RunInventoryEntry[],
  itemId: RunItemId,
  uid: string
): {
  next: RunInventoryEntry[];
  added: boolean;
  upgraded: boolean;
  maxed: boolean;
  newLevel: number;
} {
  const existingIdx = inventory.findIndex((item) => item.id === itemId);
  if (existingIdx >= 0) {
    const currentLv = Math.max(1, inventory[existingIdx].level ?? 1);
    if (currentLv >= MAX_RUN_ITEM_LEVEL) {
      return {
        next: inventory,
        added: false,
        upgraded: false,
        maxed: true,
        newLevel: MAX_RUN_ITEM_LEVEL,
      };
    }
    const nextLv = currentLv + 1;
    const next = inventory.map((entry, idx) =>
      idx === existingIdx ? { ...entry, level: nextLv } : entry
    );
    return {
      next,
      added: true,
      upgraded: true,
      maxed: false,
      newLevel: nextLv,
    };
  }

  if (inventory.length >= MAX_RUN_INVENTORY) {
    return { next: inventory, added: false, upgraded: false, maxed: false, newLevel: 1 };
  }
  return {
    next: [...inventory, { uid, id: itemId, level: 1 }],
    added: true,
    upgraded: false,
    maxed: false,
    newLevel: 1,
  };
}

export function removeRunInventoryItem(
  inventory: RunInventoryEntry[],
  uid: string
): RunInventoryEntry[] {
  return inventory.filter((item) => item.uid !== uid);
}

export function isSubSkillId(id: string): id is SubSkillId {
  return id in SUB_SKILLS;
}

export function getSkillDef(id: AnySkillId): ActiveSkillDef | SubSkillDef {
  if (isSubSkillId(id)) {
    return SUB_SKILLS[id];
  }
  return ACTIVE_SKILLS[id];
}

// Demon Passive Tree has been permanently removed and replaced by Hero Permanent Innate Passives (PASIF KARAKTER).
export const PASSIVE_TREE: PassiveNodeDef[] = [];

export const STAGE_TITLES: string[] = [
  'Reruntuhan Lumut Slime',
  'Perkemahan Perang Goblin',
  'Katedral Besi Hitam',
  'Kripta Jaring & Kelelawar',
  'Palung Laut Siren',
  'Kuil Giok Manusia Ular',
  'Kawah Magma Lizar',
  'Balairung Titan Granit',
  'Kaldera Api Naga',
  'Takhta Langit Sang GOD',
];

export const STAGE_BOSS_NAMES: string[] = [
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
];

export const STAGE_BGM_NAMES: string[] = [
  'Reruntuhan Lumut Slime (Stage 1)',
  'Genderang Perkemahan Goblin (Stage 2)',
  'Orgel Katedral Besi (Stage 3)',
  'Kripta Jaring Kelam (Stage 4)',
  'Nyanyian Palung Siren (Stage 5)',
  'Seruling Kuil Ular (Stage 6)',
  'Dentuman Kawah Lizar (Stage 7)',
  'Gema Monolit Golem (Stage 8)',
  'Amukan Kaldera Naga (Stage 9)',
  'Simfoni Takhta GOD (Stage 10)',
];

export interface StageThemePalette {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  pillarDark: string;
  pillarMid: string;
  pillarHighlight: string;
  windowOuter: string;
  windowGlow: string;
  floorDeep: string;
  floorMid: string;
  floorTop: string;
  platformBase: string;
  platformTop: string;
  upperPlatformTop: string;
  accentHex: string;
  torchOuter: string;
  torchInner: string;
  motif:
    | 'slime_ruins'
    | 'goblin_camp'
    | 'iron_cathedral'
    | 'spider_crypt'
    | 'siren_ocean'
    | 'serpent_temple'
    | 'magma_cavern'
    | 'granite_hall'
    | 'dragon_caldera'
    | 'celestial_god';
}

export const STAGE_THEMES: StageThemePalette[] = [
  {
    skyTop: '#081510',
    skyMid: '#12291F',
    skyBottom: '#0A1611',
    pillarDark: '#13261C',
    pillarMid: '#1F3A2B',
    pillarHighlight: '#2D523E',
    windowOuter: '#14291E',
    windowGlow: '#22C55E',
    floorDeep: '#0B1710',
    floorMid: '#1C3526',
    floorTop: '#4ADE80',
    platformBase: '#16281E',
    platformTop: '#3B6E4E',
    upperPlatformTop: '#4ADE80',
    accentHex: '#4ADE80',
    torchOuter: '#16A34A',
    torchInner: '#BBF7D0',
    motif: 'slime_ruins',
  },
  {
    skyTop: '#160E09',
    skyMid: '#291911',
    skyBottom: '#140C08',
    pillarDark: '#2A1810',
    pillarMid: '#422618',
    pillarHighlight: '#6B3E26',
    windowOuter: '#29170F',
    windowGlow: '#F97316',
    floorDeep: '#180F0A',
    floorMid: '#362115',
    floorTop: '#9A6B47',
    platformBase: '#2A1A11',
    platformTop: '#7C4D2B',
    upperPlatformTop: '#F59E0B',
    accentHex: '#F59E0B',
    torchOuter: '#EA580C',
    torchInner: '#FEF08A',
    motif: 'goblin_camp',
  },
  {
    skyTop: '#0B0D16',
    skyMid: '#171C2B',
    skyBottom: '#0F111A',
    pillarDark: '#151824',
    pillarMid: '#23283A',
    pillarHighlight: '#3B425E',
    windowOuter: '#171B2A',
    windowGlow: '#DC2626',
    floorDeep: '#0F111A',
    floorMid: '#262B3D',
    floorTop: '#64748B',
    platformBase: '#191C28',
    platformTop: '#475569',
    upperPlatformTop: '#94A3B8',
    accentHex: '#EF4444',
    torchOuter: '#B91C1C',
    torchInner: '#FCA5A5',
    motif: 'iron_cathedral',
  },
  {
    skyTop: '#11081C',
    skyMid: '#221036',
    skyBottom: '#0F0917',
    pillarDark: '#1B0E2A',
    pillarMid: '#2D1847',
    pillarHighlight: '#4C2875',
    windowOuter: '#1D102E',
    windowGlow: '#A855F7',
    floorDeep: '#120A1D',
    floorMid: '#281640',
    floorTop: '#9333EA',
    platformBase: '#1C102E',
    platformTop: '#581C87',
    upperPlatformTop: '#C084FC',
    accentHex: '#C084FC',
    torchOuter: '#9333EA',
    torchInner: '#F3E8FF',
    motif: 'spider_crypt',
  },
  {
    skyTop: '#05141F',
    skyMid: '#0A2B3D',
    skyBottom: '#071B27',
    pillarDark: '#0A2533',
    pillarMid: '#124057',
    pillarHighlight: '#1E6685',
    windowOuter: '#0A2A3B',
    windowGlow: '#2DD4BF',
    floorDeep: '#071B26',
    floorMid: '#113A4E',
    floorTop: '#2DD4BF',
    platformBase: '#0C2C3D',
    platformTop: '#14B8A6',
    upperPlatformTop: '#5EEAD4',
    accentHex: '#2DD4BF',
    torchOuter: '#0EA5E9',
    torchInner: '#E0F2FE',
    motif: 'siren_ocean',
  },
  {
    skyTop: '#0A170E',
    skyMid: '#142E1D',
    skyBottom: '#0A150D',
    pillarDark: '#152B1B',
    pillarMid: '#21452B',
    pillarHighlight: '#366E44',
    windowOuter: '#162C1C',
    windowGlow: '#10B981',
    floorDeep: '#0D1B11',
    floorMid: '#1F3D27',
    floorTop: '#EAB308',
    platformBase: '#162D1D',
    platformTop: '#2E613C',
    upperPlatformTop: '#FACC15',
    accentHex: '#34D399',
    torchOuter: '#059669',
    torchInner: '#A7F3D0',
    motif: 'serpent_temple',
  },
  {
    skyTop: '#1A0805',
    skyMid: '#36130A',
    skyBottom: '#1C0906',
    pillarDark: '#26100C',
    pillarMid: '#3D1A12',
    pillarHighlight: '#6B2C1B',
    windowOuter: '#2B110B',
    windowGlow: '#F97316',
    floorDeep: '#1B0A07',
    floorMid: '#3B1810',
    floorTop: '#F97316',
    platformBase: '#29120D',
    platformTop: '#9A3412',
    upperPlatformTop: '#FB923C',
    accentHex: '#FB923C',
    torchOuter: '#EA580C',
    torchInner: '#FEF08A',
    motif: 'magma_cavern',
  },
  {
    skyTop: '#0F111A',
    skyMid: '#1E2233',
    skyBottom: '#121520',
    pillarDark: '#1D2130',
    pillarMid: '#31374F',
    pillarHighlight: '#4E577A',
    windowOuter: '#202536',
    windowGlow: '#A855F7',
    floorDeep: '#151824',
    floorMid: '#2E344A',
    floorTop: '#94A3B8',
    platformBase: '#1E2232',
    platformTop: '#475569',
    upperPlatformTop: '#C084FC',
    accentHex: '#A78BFA',
    torchOuter: '#7C3AED',
    torchInner: '#DDD6FE',
    motif: 'granite_hall',
  },
  {
    skyTop: '#1E0406',
    skyMid: '#3F0A0F',
    skyBottom: '#1B0507',
    pillarDark: '#2B090C',
    pillarMid: '#4A1016',
    pillarHighlight: '#7F1D1D',
    windowOuter: '#2E0A0E',
    windowGlow: '#EF4444',
    floorDeep: '#1A0608',
    floorMid: '#450A0A',
    floorTop: '#EF4444',
    platformBase: '#2E0B0E',
    platformTop: '#B91C1C',
    upperPlatformTop: '#FACC15',
    accentHex: '#F87171',
    torchOuter: '#DC2626',
    torchInner: '#FEF08A',
    motif: 'dragon_caldera',
  },
  {
    skyTop: '#120F29',
    skyMid: '#241F52',
    skyBottom: '#13102B',
    pillarDark: '#1E1A40',
    pillarMid: '#37306B',
    pillarHighlight: '#6359A8',
    windowOuter: '#25204D',
    windowGlow: '#FACC15',
    floorDeep: '#161233',
    floorMid: '#2E2861',
    floorTop: '#FACC15',
    platformBase: '#221E4A',
    platformTop: '#B09567',
    upperPlatformTop: '#FDE047',
    accentHex: '#FDE047',
    torchOuter: '#EAB308',
    torchInner: '#FFFFFF',
    motif: 'celestial_god',
  },
];

export function getStageTheme(stage: number): StageThemePalette {
  const idx = Math.max(0, Math.min(STAGE_THEMES.length - 1, Math.floor(stage) - 1));
  return STAGE_THEMES[idx];
}

export function getForgeCost(currentLevel: number): { gold: number; shards: number } {
  return {
    gold: 250 + currentLevel * 180,
    shards: 8 + currentLevel * 6,
  };
}

export function forgeWeapon(save: SaveData): SaveData {
  if (save.selectedCharacter === 'luna') {
    const lv = save.lunaWeapon?.forgeLevel ?? 0;
    if (lv >= 10) {
      throw new Error('Sabit Luna sudah mencapai level maksimal (+10).');
    }
    const cost = getForgeCost(lv);
    if (save.gold < cost.gold || save.forgeShards < cost.shards) {
      throw new Error('Gold atau Forge Shards tidak mencukupi.');
    }
    const nextLevel = lv + 1;
    const nextLunaUnlocked = [...(save.unlockedLunaWeapons ?? ['umbral_crescent_scythe'])];
    if (nextLevel >= 2 && !nextLunaUnlocked.includes('crimson_reaper_scythe')) {
      nextLunaUnlocked.push('crimson_reaper_scythe');
    }
    if (nextLevel >= 3 && !nextLunaUnlocked.includes('astral_eclipse_scythe')) {
      nextLunaUnlocked.push('astral_eclipse_scythe');
    }
    if (nextLevel >= 5 && !nextLunaUnlocked.includes('void_cosmos_scythe')) {
      nextLunaUnlocked.push('void_cosmos_scythe');
    }
    return {
      ...save,
      gold: save.gold - cost.gold,
      forgeShards: save.forgeShards - cost.shards,
      unlockedLunaWeapons: nextLunaUnlocked,
      lunaWeapon: {
        ...(save.lunaWeapon ?? { style: 'umbral_crescent_scythe', forgeLevel: 0 }),
        forgeLevel: nextLevel,
      },
    };
  }

  if (save.selectedCharacter === 'witch') {
    const lv = save.witchWeapon?.forgeLevel ?? 0;
    if (lv >= 10) {
      throw new Error('Tongkat Seraphina sudah mencapai level maksimal (+10).');
    }
    const cost = getForgeCost(lv);
    if (save.gold < cost.gold || save.forgeShards < cost.shards) {
      throw new Error('Gold atau Forge Shards tidak mencukupi.');
    }
    const nextLevel = lv + 1;
    const nextWitchUnlocked = [...(save.unlockedWitchWeapons ?? ['raven_gnarled_staff'])];
    if (nextLevel >= 2 && !nextWitchUnlocked.includes('amethyst_lantern_rod')) {
      nextWitchUnlocked.push('amethyst_lantern_rod');
    }
    if (nextLevel >= 3 && !nextWitchUnlocked.includes('astral_crow_scepter')) {
      nextWitchUnlocked.push('astral_crow_scepter');
    }
    if (nextLevel >= 5 && !nextWitchUnlocked.includes('eclipse_grimoire_staff')) {
      nextWitchUnlocked.push('eclipse_grimoire_staff');
    }
    return {
      ...save,
      gold: save.gold - cost.gold,
      forgeShards: save.forgeShards - cost.shards,
      unlockedWitchWeapons: nextWitchUnlocked,
      witchWeapon: {
        ...(save.witchWeapon ?? { style: 'raven_gnarled_staff', forgeLevel: 0 }),
        forgeLevel: nextLevel,
      },
    };
  }

  if (save.selectedCharacter === 'lyra') {
    const lv = save.lyraWeapon?.forgeLevel ?? 0;
    if (lv >= 10) {
      throw new Error('Senjata Lyra sudah mencapai level maksimal (+10).');
    }
    const cost = getForgeCost(lv);
    if (save.gold < cost.gold || save.forgeShards < cost.shards) {
      throw new Error('Gold atau Forge Shards tidak mencukupi.');
    }
    const nextLevel = lv + 1;
    const nextLyraUnlocked = [...(save.unlockedLyraWeapons ?? ['iron_knuckle'])];
    if (nextLevel >= 2 && !nextLyraUnlocked.includes('crimson_wraps')) {
      nextLyraUnlocked.push('crimson_wraps');
    }
    if (nextLevel >= 3 && !nextLyraUnlocked.includes('golden_cestus')) {
      nextLyraUnlocked.push('golden_cestus');
    }
    if (nextLevel >= 5 && !nextLyraUnlocked.includes('abyss_greaves')) {
      nextLyraUnlocked.push('abyss_greaves');
    }
    return {
      ...save,
      gold: save.gold - cost.gold,
      forgeShards: save.forgeShards - cost.shards,
      unlockedLyraWeapons: nextLyraUnlocked,
      lyraWeapon: {
        ...(save.lyraWeapon ?? { style: 'iron_knuckle', forgeLevel: 0 }),
        forgeLevel: nextLevel,
      },
    };
  }

  if (save.selectedCharacter === 'lyria') {
    const lv = save.lyriaWeapon?.forgeLevel ?? 0;
    if (lv >= 10) {
      throw new Error('Spell Book Lyria sudah mencapai level maksimal (+10).');
    }
    const cost = getForgeCost(lv);
    if (save.gold < cost.gold || save.forgeShards < cost.shards) {
      throw new Error('Gold atau Forge Shards tidak mencukupi.');
    }
    const nextLevel = lv + 1;
    const nextLyriaUnlocked = [...(save.unlockedLyriaWeapons ?? ['abyssal_codex'])];
    if (nextLevel >= 2 && !nextLyriaUnlocked.includes('starlight_grimoire')) {
      nextLyriaUnlocked.push('starlight_grimoire');
    }
    if (nextLevel >= 3 && !nextLyriaUnlocked.includes('celestial_tome')) {
      nextLyriaUnlocked.push('celestial_tome');
    }
    if (nextLevel >= 5 && !nextLyriaUnlocked.includes('astral_sovereign_book')) {
      nextLyriaUnlocked.push('astral_sovereign_book');
    }
    return {
      ...save,
      gold: save.gold - cost.gold,
      forgeShards: save.forgeShards - cost.shards,
      unlockedLyriaWeapons: nextLyriaUnlocked,
      lyriaWeapon: {
        ...(save.lyriaWeapon ?? { style: 'abyssal_codex', forgeLevel: 0 }),
        forgeLevel: nextLevel,
      },
    };
  }

  if (save.selectedCharacter === 'ren') {
    const lv = save.renWeapon?.forgeLevel ?? 0;
    if (lv >= 10) {
      throw new Error('Katana Ren sudah mencapai level maksimal (+10).');
    }
    const cost = getForgeCost(lv);
    if (save.gold < cost.gold || save.forgeShards < cost.shards) {
      throw new Error('Gold atau Forge Shards tidak mencukupi.');
    }
    const nextLevel = lv + 1;
    const nextRenUnlocked = [...(save.unlockedRenWeapons ?? ['ember_obsidian_katana'])];
    if (nextLevel >= 2 && !nextRenUnlocked.includes('golden_flame_blade')) {
      nextRenUnlocked.push('golden_flame_blade');
    }
    if (nextLevel >= 3 && !nextRenUnlocked.includes('crimson_ash_odachi')) {
      nextRenUnlocked.push('crimson_ash_odachi');
    }
    if (nextLevel >= 5 && !nextRenUnlocked.includes('eclipse_shadow_katana')) {
      nextRenUnlocked.push('eclipse_shadow_katana');
    }
    return {
      ...save,
      gold: save.gold - cost.gold,
      forgeShards: save.forgeShards - cost.shards,
      unlockedRenWeapons: nextRenUnlocked,
      renWeapon: {
        ...(save.renWeapon ?? { style: 'ember_obsidian_katana', forgeLevel: 0 }),
        forgeLevel: nextLevel,
      },
    };
  }

  if (save.weapon.forgeLevel >= 10) {
    throw new Error('Senjata sudah mencapai level maksimal (+10).');
  }
  const cost = getForgeCost(save.weapon.forgeLevel);
  if (save.gold < cost.gold || save.forgeShards < cost.shards) {
    throw new Error('Gold atau Forge Shards tidak mencukupi.');
  }

  const nextLevel = save.weapon.forgeLevel + 1;
  const nextStyles = [...save.unlockedBladeStyles];
  if (nextLevel >= 2 && !nextStyles.includes('amethyst_crescent')) {
    nextStyles.push('amethyst_crescent');
  }
  if (nextLevel >= 3 && !nextStyles.includes('obsidian_claw')) {
    nextStyles.push('obsidian_claw');
  }
  if (nextLevel >= 5 && !nextStyles.includes('eclipse_edge')) {
    nextStyles.push('eclipse_edge');
  }
  if (nextLevel >= 7 && !nextStyles.includes('starfall_reaver')) {
    nextStyles.push('starfall_reaver');
  }

  return {
    ...save,
    gold: save.gold - cost.gold,
    forgeShards: save.forgeShards - cost.shards,
    unlockedBladeStyles: nextStyles,
    weapon: {
      ...save.weapon,
      forgeLevel: nextLevel,
    },
  };
}

export function purchaseWeaponSkin(
  save: SaveData,
  charId: CharacterId,
  weaponId: ScytheWeaponId | BladeStyleId | LyraWeaponId | WitchWeaponId | LyriaWeaponId | RenWeaponId
): SaveData {
  if (charId === 'luna') {
    const id = weaponId as ScytheWeaponId;
    const def = LUNA_SCYTHE_STYLES[id];
    if (!def) throw new Error('Sabit Luna tidak ditemukan.');
    const unlocked = save.unlockedLunaWeapons ?? ['umbral_crescent_scythe'];
    if (unlocked.includes(id)) {
      return {
        ...save,
        lunaWeapon: { ...(save.lunaWeapon ?? { style: 'umbral_crescent_scythe', forgeLevel: 0 }), style: id },
      };
    }
    if (save.gold < def.shopPrice) {
      throw new Error('Gold tidak mencukupi untuk membeli Sabit ini.');
    }
    return {
      ...save,
      gold: save.gold - def.shopPrice,
      unlockedLunaWeapons: [...unlocked, id],
      lunaWeapon: { ...(save.lunaWeapon ?? { style: 'umbral_crescent_scythe', forgeLevel: 0 }), style: id },
    };
  }

  if (charId === 'velvera') {
    const id = weaponId as BladeStyleId;
    const def = BLADE_STYLES[id];
    if (!def) throw new Error('Skin Dual Blade tidak ditemukan.');
    if (save.unlockedBladeStyles.includes(id)) {
      return { ...save, weapon: { ...save.weapon, style: id } };
    }
    if (save.gold < def.shopPrice) {
      throw new Error('Gold tidak mencukupi untuk membeli Dual Blade ini.');
    }
    return {
      ...save,
      gold: save.gold - def.shopPrice,
      unlockedBladeStyles: [...save.unlockedBladeStyles, id],
      weapon: { ...save.weapon, style: id },
    };
  }

  if (charId === 'witch') {
    const id = weaponId as WitchWeaponId;
    const def = WITCH_WEAPON_STYLES[id];
    if (!def) throw new Error('Tongkat Sihir tidak ditemukan.');
    const unlocked = save.unlockedWitchWeapons ?? ['raven_gnarled_staff'];
    if (unlocked.includes(id)) {
      return {
        ...save,
        witchWeapon: { ...(save.witchWeapon ?? { style: 'raven_gnarled_staff', forgeLevel: 0 }), style: id },
      };
    }
    if (save.gold < def.shopPrice) {
      throw new Error('Gold tidak mencukupi untuk membeli Tongkat Sihir ini.');
    }
    return {
      ...save,
      gold: save.gold - def.shopPrice,
      unlockedWitchWeapons: [...unlocked, id],
      witchWeapon: { ...(save.witchWeapon ?? { style: 'raven_gnarled_staff', forgeLevel: 0 }), style: id },
    };
  }

  if (charId === 'lyria') {
    const id = weaponId as LyriaWeaponId;
    const def = LYRIA_WEAPON_STYLES[id];
    if (!def) throw new Error('Spell Book Lyria tidak ditemukan.');
    const unlocked = save.unlockedLyriaWeapons ?? ['abyssal_codex'];
    if (unlocked.includes(id)) {
      return {
        ...save,
        lyriaWeapon: { ...(save.lyriaWeapon ?? { style: 'abyssal_codex', forgeLevel: 0 }), style: id },
      };
    }
    if (save.gold < def.shopPrice) {
      throw new Error('Gold tidak mencukupi untuk membeli Spell Book ini.');
    }
    return {
      ...save,
      gold: save.gold - def.shopPrice,
      unlockedLyriaWeapons: [...unlocked, id],
      lyriaWeapon: { ...(save.lyriaWeapon ?? { style: 'abyssal_codex', forgeLevel: 0 }), style: id },
    };
  }

  if (charId === 'ren') {
    const id = weaponId as RenWeaponId;
    const def = REN_WEAPON_STYLES[id];
    if (!def) throw new Error('Katana Ren tidak ditemukan.');
    const unlocked = save.unlockedRenWeapons ?? ['ember_obsidian_katana'];
    if (unlocked.includes(id)) {
      return {
        ...save,
        renWeapon: { ...(save.renWeapon ?? { style: 'ember_obsidian_katana', forgeLevel: 0 }), style: id },
      };
    }
    if (save.gold < def.shopPrice) {
      throw new Error('Gold tidak mencukupi untuk membeli Katana ini.');
    }
    return {
      ...save,
      gold: save.gold - def.shopPrice,
      unlockedRenWeapons: [...unlocked, id],
      renWeapon: { ...(save.renWeapon ?? { style: 'ember_obsidian_katana', forgeLevel: 0 }), style: id },
    };
  }

  const id = weaponId as LyraWeaponId;
  const def = LYRA_WEAPON_STYLES[id];
  if (!def) throw new Error('Skin Senjata Tangan & Kaki tidak ditemukan.');
  const unlocked = save.unlockedLyraWeapons ?? ['iron_knuckle'];
  if (unlocked.includes(id)) {
    return {
      ...save,
      lyraWeapon: { ...(save.lyraWeapon ?? { style: 'iron_knuckle', forgeLevel: 0 }), style: id },
    };
  }
  if (save.gold < def.shopPrice) {
    throw new Error('Gold tidak mencukupi untuk membeli Gauntlet & Greaves ini.');
  }
  return {
    ...save,
    gold: save.gold - def.shopPrice,
    unlockedLyraWeapons: [...unlocked, id],
    lyraWeapon: { ...(save.lyraWeapon ?? { style: 'iron_knuckle', forgeLevel: 0 }), style: id },
  };
}

export function getActiveSkillUpgradeCost(currentLevel: number): { gold: number; essence: number } {
  const lv = Math.max(0, currentLevel);
  return {
    gold: 160 + lv * 130,
    essence: 10 + lv * 7,
  };
}

export function upgradeCharacterActiveSkill(save: SaveData, skillId: ActiveSkillId): SaveData {
  const def = ACTIVE_SKILLS[skillId];
  if (!def) throw new Error('Skill karakter tidak ditemukan.');
  const currentLv = save.skillLevels[skillId] ?? 0;
  if (currentLv >= MAX_ACTIVE_SKILL_LEVEL) {
    throw new Error(`Skill sudah mencapai level maksimal (Lv.${MAX_ACTIVE_SKILL_LEVEL}).`);
  }
  const cost = getActiveSkillUpgradeCost(currentLv);
  if (save.gold < cost.gold || save.skillEssence < cost.essence) {
    throw new Error('Gold atau Skill Essence tidak mencukupi.');
  }
  return {
    ...save,
    gold: save.gold - cost.gold,
    skillEssence: save.skillEssence - cost.essence,
    skillLevels: {
      ...save.skillLevels,
      [skillId]: currentLv + 1,
    },
  };
}

export function upgradePassiveNode(_save: SaveData, _nodeId: PassiveNodeId): SaveData {
  throw new Error('Pohon Skill Pasif Demon telah dihapus dan digantikan oleh Pasif Karakter permanen.');
}

export const BESTIARY_ENTRIES: BestiaryEntryDef[] = [
  {
    id: 'goblin',
    name: 'Goblin Penjarah',
    spawnRateLabel: 'Jarak Dekat · Pool 6/16',
    targetKills: 15,
    lore: 'Makhluk licik penghuni lorong bawah tanah katedral. Bergerak cepat dan menerkam mangsa dengan belati berkarat.',
    rewardGems: 80,
    rewardGold: 500,
  },
  {
    id: 'skeleton',
    name: 'Skeleton Pemanah Tulang',
    spawnRateLabel: 'Jarak Jauh · Pool 6/16',
    targetKills: 15,
    lore: 'Prajurit tulang belulang yang dibangkitkan kabut Abyssal. Menjaga jarak dan melempar tulang berputar ke arah penyusup.',
    rewardGems: 80,
    rewardGold: 500,
  },
  {
    id: 'kelalawar',
    name: 'Kelalawar Abyssal',
    spawnRateLabel: 'Jarak Jauh · Pool 6/16',
    targetKills: 15,
    lore: 'Kelelawar raksasa bermata merah yang berpatroli di langit-langit menara dan menembakkan laser energi merah.',
    rewardGems: 80,
    rewardGold: 500,
  },
  {
    id: 'zombie_knight',
    name: 'Zombie Knight Terkutuk',
    spawnRateLabel: 'Jarak Dekat · Pool 6/16',
    targetKills: 15,
    lore: 'Bekas penjaga katedral berzirah besi berat dan perisai menara yang melancarkan hantaman tanah berdaya rusak tinggi.',
    rewardGems: 110,
    rewardGold: 800,
  },
  {
    id: 'crypt_stalker',
    name: 'Crypt Stalker',
    spawnRateLabel: 'Jarak Dekat · Pool 6/16',
    targetKills: 15,
    lore: 'Pemburu kripta bertudung gelap bercakar kembar yang merunduk senyap lalu menerjang cepat ke arah sasaran.',
    rewardGems: 90,
    rewardGold: 560,
  },
  {
    id: 'rift_hound',
    name: 'Rift Hound',
    spawnRateLabel: 'Jarak Dekat · Pool 6/16',
    targetKills: 15,
    lore: 'Anjing iblis celah dimensi bermata menyala violet yang menerkam mangsanya dalam loncatan buas jarak dekat.',
    rewardGems: 90,
    rewardGold: 560,
  },
  {
    id: 'cinder_marksman',
    name: 'Cinder Marksman',
    spawnRateLabel: 'Jarak Jauh · Pool 6/16',
    targetKills: 15,
    lore: 'Penembak busur silang bara yang mengunci target dari kejauhan dengan baut api berpijar.',
    rewardGems: 95,
    rewardGold: 600,
  },
  {
    id: 'nightshade_archer',
    name: 'Nightshade Archer',
    spawnRateLabel: 'Jarak Jauh · Pool 6/16',
    targetKills: 15,
    lore: 'Pemanah bayangan berjubah indigo yang melesatkan anak panah beracun ungu-hijau dari posisi tinggi.',
    rewardGems: 95,
    rewardGold: 600,
  },
  {
    id: 'spore_spitter',
    name: 'Spore Spitter',
    spawnRateLabel: 'Jarak Jauh · Pool 6/16',
    targetKills: 15,
    lore: 'Makhluk jamur mutan yang menyemburkan spora toksik bercahaya ke arah petualang yang mendekat.',
    rewardGems: 90,
    rewardGold: 580,
  },
  {
    id: 'hex_weaver',
    name: 'Hex Weaver',
    spawnRateLabel: 'Sihir · Pool 6/16',
    targetKills: 15,
    lore: 'Penyihir kutukan bertongkat rune yang merangkai bola-bola sihir ungu penjejak dari kejauhan.',
    rewardGems: 100,
    rewardGold: 660,
  },
  {
    id: 'pyre_channeler',
    name: 'Pyre Channeler',
    spawnRateLabel: 'Sihir · Pool 6/16',
    targetKills: 15,
    lore: 'Pengendali api neraka bertopi ritual yang memanggil pilar letupan api berpendar merah-emas di posisi pemain.',
    rewardGems: 105,
    rewardGold: 720,
  },
  {
    id: 'abyssal_bomber',
    name: 'Abyssal Bomber',
    spawnRateLabel: 'Pelempar Bom · Pool 6/16',
    targetKills: 15,
    lore: 'Iblis pembawa meriam tangan yang melempar bom jurang melengkung lengkap dengan zona ledakan berbahaya.',
    rewardGems: 110,
    rewardGold: 760,
  },
  {
    id: 'goblin_sapper',
    name: 'Goblin Sapper',
    spawnRateLabel: 'Pelempar Bom · Pool 6/16',
    targetKills: 15,
    lore: 'Goblin ahli peledak berkeranjang granat sumbu yang melempar bom cepat berdaya ledak area.',
    rewardGems: 95,
    rewardGold: 620,
  },
  {
    id: 'blight_grenadier',
    name: 'Blight Grenadier',
    spawnRateLabel: 'Pelempar Bom · Pool 6/16',
    targetKills: 15,
    lore: 'Tentara wabah berlapis zirah hijau-asam yang melontarkan tabung granat beracun beradius luas.',
    rewardGems: 105,
    rewardGold: 740,
  },
  {
    id: 'crimson_cultist',
    name: 'Crimson Cultist',
    spawnRateLabel: 'Support · Pool 6/16',
    targetKills: 15,
    lore: 'Pendeta sekte darah merah yang memancarkan gelombang penyembuhan untuk memulihkan HP monster sekutu di sekitarnya.',
    rewardGems: 115,
    rewardGold: 820,
  },
  {
    id: 'mana_leech',
    name: 'Mana Leech',
    spawnRateLabel: 'Mana Leech · Pool 6/16',
    targetKills: 15,
    lore: 'Parasit kristal melayang yang menembakkan tautan siphon ungu-biru untuk menguras MP petualang (tidak mempan pada Endless MP Ren).',
    rewardGems: 105,
    rewardGold: 750,
  },
];

export interface BestiaryDropStats {
  silverStage1: number;
  silverStage10: number;
  baseHp: number;
  goldNote: string;
  materialNote: string;
}

export function getBestiaryDropStats(
  monsterId: MonsterType,
  language: LanguageCode = 'id'
): BestiaryDropStats {
  const silverStage1 = computeMonsterSilverDrop(monsterId, 1);
  const silverStage10 = computeMonsterSilverDrop(monsterId, 10);
  const isElite =
    monsterId === 'zombie_knight' ||
    monsterId === 'abyssal_bomber' ||
    monsterId === 'blight_grenadier' ||
    monsterId === 'crimson_cultist' ||
    monsterId === 'pyre_channeler';
  if (language === 'en') {
    return {
      silverStage1,
      silverStage10,
      baseHp: NORMAL_MONSTER_BASE_HP,
      goldNote: isElite ? '34–80 Gold · +450 Score' : '22–56 Gold · +280 Score',
      materialNote: isElite
        ? '35% Skill Essence (+1–2) · 20% Forge Shard (+1) · High Tomb synergy'
        : '24% Skill Essence (+1) · 12% Forge Shard (+1)',
    };
  }
  return {
    silverStage1,
    silverStage10,
    baseHp: NORMAL_MONSTER_BASE_HP,
    goldNote: isElite ? '34–80 Gold · +450 Skor' : '22–56 Gold · +280 Skor',
    materialNote: isElite
      ? '35% Skill Essence (+1–2) · 20% Forge Shard (+1) · Prioritas Makam'
      : '24% Skill Essence (+1) · 12% Forge Shard (+1)',
  };
}

export function getStageWeather(stage: number): {
  type: StageWeatherType;
  label: string;
} {
  if (stage <= 2) return { type: 'violet_embers', label: 'Bara Jatuh Katedral' };
  if (stage <= 4) return { type: 'ash_mist', label: 'Kabut Abu Obsidian' };
  if (stage <= 6) return { type: 'spectral_fog', label: 'Kabut Arwah Perak' };
  if (stage <= 8) return { type: 'amethyst_rain', label: 'Hujan Kristal Amethyst' };
  return { type: 'abyssal_storm', label: 'Badai Bara Abyssal' };
}

export function getCharacterUpgradeCost(level: number): { gold: number; essence: number } {
  return {
    gold: 180 + (level - 1) * 140,
    essence: 8 + (level - 1) * 5,
  };
}

export function upgradeCharacterLevel(save: SaveData): SaveData {
  const charId = save.selectedCharacter;
  const currentLv = getCharacterLevel(save, charId);
  if (currentLv >= 50) {
    throw new Error('Level karakter sudah maksimal (Lv.50).');
  }
  const cost = getCharacterUpgradeCost(currentLv);
  if (save.gold < cost.gold || save.skillEssence < cost.essence) {
    throw new Error('Gold atau Skill Essence tidak mencukupi.');
  }
  const nextLv = currentLv + 1;
  return {
    ...save,
    gold: save.gold - cost.gold,
    skillEssence: save.skillEssence - cost.essence,
    characterLevel: nextLv,
    characterLevels: {
      ...(save.characterLevels ?? {
        velvera: 1,
        luna: 1,
        lyra: 1,
        witch: 1,
        lyria: 1,
        ren: 1,
      }),
      [charId]: nextLv,
    },
  };
}

export function claimBestiaryReward(save: SaveData, monsterId: MonsterType): SaveData {
  const entry = BESTIARY_ENTRIES.find((e) => e.id === monsterId);
  if (!entry) throw new Error('Entri Bestiary tidak ditemukan.');
  if (save.claimedBestiaryIds.includes(monsterId)) {
    throw new Error('Hadiah Bestiary untuk monster ini sudah diklaim.');
  }
  const kills = save.bestiaryKills[monsterId] ?? 0;
  if (kills < entry.targetKills) {
    throw new Error(`Kalahkan ${entry.targetKills} ${entry.name} terlebih dahulu.`);
  }
  return {
    ...save,
    gems: save.gems + entry.rewardGems,
    gold: save.gold + entry.rewardGold,
    claimedBestiaryIds: [...save.claimedBestiaryIds, monsterId],
  };
}

export function advanceSubStage(
  stage: number,
  subStage: number
): { nextStage: number; nextSubStage: number; dungeonCompleted: boolean } {
  if (subStage < 5) {
    return { nextStage: stage, nextSubStage: subStage + 1, dungeonCompleted: false };
  }
  if (stage < 10) {
    return { nextStage: stage + 1, nextSubStage: 1, dungeonCompleted: false };
  }
  return { nextStage: 10, nextSubStage: 5, dungeonCompleted: true };
}

export function getGlobalStageRoomNumber(stage: number, subStage: number): number {
  const safeStage = Math.max(1, Math.floor(stage));
  const safeSub = Math.max(1, Math.min(5, Math.floor(subStage)));
  return (safeStage - 1) * 5 + safeSub;
}

export function shouldSpawnCatMerchant(stage: number, subStage: number): boolean {
  return getGlobalStageRoomNumber(stage, subStage) % 3 === 0;
}

export function rollPortalSide(rng: () => number = Math.random): 'left' | 'right' {
  return rng() < 0.5 ? 'left' : 'right';
}

export function rollPlayerSpawnX(arenaWidth: number, rng: () => number = Math.random): number {
  const safeMargin = 160;
  const usable = Math.max(200, arenaWidth - safeMargin * 2);
  return Math.round(safeMargin + rng() * usable);
}

export function pickDistinctStageMonsterPool(
  poolSize = 6,
  rng: () => number = Math.random
): MonsterType[] {
  const copy = [...ALL_MONSTER_TYPES];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1)) % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy.slice(0, Math.min(copy.length, Math.max(1, poolSize)));
}

export function generateRoomMonsters(
  stage: number,
  subStage: number,
  rng: () => number = Math.random
): MonsterType[] {
  // Sample strictly 6 distinct random monster types per stage room from the 16-monster roster
  const stagePool = pickDistinctStageMonsterPool(6, rng);
  const count =
    subStage === 5
      ? 6
      : Math.min(35, 22 + Math.floor((stage - 1) * 1.2) + Math.floor(subStage * 1.1));
  const result: MonsterType[] = [];
  for (let i = 0; i < count; i++) {
    const pick =
      i < stagePool.length
        ? stagePool[i]
        : stagePool[Math.floor(rng() * stagePool.length) % stagePool.length];
    result.push(pick);
  }
  return result;
}

export function rollSupplyChestHealPct(rng: () => number = Math.random): number {
  return 0.004 + rng() * 0.176;
}

export interface BossBarState {
  hp: number;
  maxHp: number;
  barHp: number;
  barMaxHp: number;
  barsRemaining: number;
  totalBars: number;
}

export function computeBossBarState(
  hp: number,
  maxHp: number,
  totalBars = 5
): BossBarState {
  const safeMax = Math.max(1, maxHp);
  const safeTotal = Math.max(1, Math.round(totalBars));
  const perBar = safeMax / safeTotal;
  if (hp <= 0) {
    return {
      hp: 0,
      maxHp: safeMax,
      barHp: 0,
      barMaxHp: perBar,
      barsRemaining: 0,
      totalBars: safeTotal,
    };
  }
  const clampedHp = Math.min(safeMax, hp);
  const barsRemaining = Math.min(safeTotal, Math.max(1, Math.ceil(clampedHp / perBar)));
  const floorHp = (barsRemaining - 1) * perBar;
  const barHp = Math.max(0, Math.min(perBar, clampedHp - floorHp));
  return {
    hp: clampedHp,
    maxHp: safeMax,
    barHp,
    barMaxHp: perBar,
    barsRemaining,
    totalBars: safeTotal,
  };
}

export function shouldResetDummyMetrics(
  lastHitSec: number,
  nowSec: number,
  timeoutSec = 8
): boolean {
  return lastHitSec >= 0 && nowSec - lastHitSec >= timeoutSec;
}

export function replaceRunSubSkill(
  list: RunSubSkillEntry[],
  replaceIndex: number,
  newSkillId: SubSkillId,
  newLevel = 1
): RunSubSkillEntry[] {
  const clampedLv = Math.max(1, Math.min(MAX_SUB_SKILL_LEVEL, newLevel));
  if (replaceIndex < 0 || replaceIndex >= list.length) {
    if (list.length >= MAX_RUN_SUB_SKILLS) return list;
    return [...list, { id: newSkillId, level: clampedLv }];
  }
  return list.map((entry, idx) =>
    idx === replaceIndex ? { id: newSkillId, level: clampedLv } : entry
  );
}

export function getCharacterActiveSkills(characterId: CharacterId): ActiveSkillId[] {
  return (Object.keys(ACTIVE_SKILLS) as ActiveSkillId[]).filter(
    (id) => ACTIVE_SKILLS[id].owner === characterId
  );
}

export function addOrUpgradeRunSubSkill(
  list: RunSubSkillEntry[],
  skillId: SubSkillId,
  targetLevel?: number
): {
  next: RunSubSkillEntry[];
  added: boolean;
  upgraded: boolean;
  maxed: boolean;
  newLevel: number;
} {
  const idx = list.findIndex((s) => s.id === skillId);
  if (idx >= 0) {
    const cur = Math.max(1, list[idx].level);
    if (cur >= MAX_SUB_SKILL_LEVEL) {
      return {
        next: list,
        added: false,
        upgraded: false,
        maxed: true,
        newLevel: MAX_SUB_SKILL_LEVEL,
      };
    }
    const nextLv = Math.min(
      MAX_SUB_SKILL_LEVEL,
      Math.max(cur + 1, targetLevel ?? cur + 1)
    );
    return {
      next: list.map((s, i) => (i === idx ? { ...s, level: nextLv } : s)),
      added: true,
      upgraded: true,
      maxed: false,
      newLevel: nextLv,
    };
  }
  if (list.length >= MAX_RUN_SUB_SKILLS) {
    return { next: list, added: false, upgraded: false, maxed: false, newLevel: 1 };
  }
  const initLv = Math.max(1, Math.min(MAX_SUB_SKILL_LEVEL, targetLevel ?? 1));
  return {
    next: [...list, { id: skillId, level: initLv }],
    added: true,
    upgraded: false,
    maxed: false,
    newLevel: initLv,
  };
}

// Boss Chests & Ancient Tombs drop random stage-only Sub-Skills (Max 4 slots, Max Lv.3; duplicate levels up existing!).
export function rollBossChestSkill(
  runSubSkills: RunSubSkillEntry[],
  rng: () => number = Math.random
): { skillId: SubSkillId; newLevel: number; autoEquipped: boolean; needsSwap?: boolean; isSubSkill: true } {
  const levelMap: Partial<Record<SubSkillId, number>> = {};
  for (const s of runSubSkills) {
    levelMap[s.id] = s.level;
  }
  const hasFullSlots = runSubSkills.length >= MAX_RUN_SUB_SKILLS;
  const pool = hasFullSlots ? runSubSkills.map((s) => s.id) : ALL_SUB_SKILL_IDS;
  const upgradeable = pool.filter((id) => (levelMap[id] ?? 0) < MAX_SUB_SKILL_LEVEL);
  const candidates = upgradeable.length > 0 ? upgradeable : pool;
  const skillId = candidates[Math.floor(rng() * candidates.length) % candidates.length];
  const prevLv = levelMap[skillId] ?? 0;
  const newLevel = Math.min(MAX_SUB_SKILL_LEVEL, prevLv + 1);
  const autoEquipped = !runSubSkills.some((s) => s.id === skillId);
  return { skillId, newLevel, autoEquipped, needsSwap: false, isSubSkill: true };
}

export function rollTombActiveSkill(
  runSubSkills: RunSubSkillEntry[],
  rng: () => number = Math.random
): { skillId: SubSkillId; newLevel: number; autoEquipped: boolean; needsSwap: boolean; isSubSkill: true } {
  const levelMap: Partial<Record<SubSkillId, number>> = {};
  for (const s of runSubSkills) {
    levelMap[s.id] = s.level;
  }
  const hasFullSlots = runSubSkills.length >= MAX_RUN_SUB_SKILLS;
  const upgradeable = ALL_SUB_SKILL_IDS.filter((id) => (levelMap[id] ?? 0) < MAX_SUB_SKILL_LEVEL);
  const candidates = upgradeable.length > 0 ? upgradeable : ALL_SUB_SKILL_IDS;
  const skillId = candidates[Math.floor(rng() * candidates.length) % candidates.length];
  const prevLv = levelMap[skillId] ?? 0;
  const alreadyEquipped = skillId in levelMap;

  // Duplicate pickup ALWAYS levels up existing slot (Lv.1->2->3) even when 4/4 full!
  if (alreadyEquipped) {
    const newLevel = Math.min(MAX_SUB_SKILL_LEVEL, prevLv + 1);
    return {
      skillId,
      newLevel,
      autoEquipped: false,
      needsSwap: false,
      isSubSkill: true,
    };
  }

  if (hasFullSlots) {
    return {
      skillId,
      newLevel: 1,
      autoEquipped: false,
      needsSwap: true,
      isSubSkill: true,
    };
  }

  return {
    skillId,
    newLevel: 1,
    autoEquipped: true,
    needsSwap: false,
    isSubSkill: true,
  };
}

export const RUN_TEMP_BUFFS: Record<
  RunTempBuffId,
  { id: RunTempBuffId; name: string; roleLabel: string; description: string }
> = {
  run_atk_boost: {
    id: 'run_atk_boost',
    name: 'Berkah Amukan Darah',
    roleLabel: 'Buff Stage',
    description: 'Menambah +4% Attack selama sisa perjalanan dungeon ini.',
  },
  run_speed_boost: {
    id: 'run_speed_boost',
    name: 'Berkah Angin Bayangan',
    roleLabel: 'Buff Stage',
    description: 'Menambah +4% Kecepatan Serang & Gerak selama run ini.',
  },
  run_crit_boost: {
    id: 'run_crit_boost',
    name: 'Berkah Mata Iblis',
    roleLabel: 'Buff Stage',
    description: 'Menambah +3.2% Peluang Critical Hit selama run ini.',
  },
  run_hp_surge: {
    id: 'run_hp_surge',
    name: 'Berkah Pemulihan Suci',
    roleLabel: 'Heal + HP',
    description: 'Memulihkan 14% HP seketika dan menambah +20 Max HP selama run.',
  },
};

export function rollPostStageSkillDraft(
  save: SaveData,
  runSubSkills: RunSubSkillEntry[] = [],
  rng: () => number = Math.random,
  language: LanguageCode = save.language ?? 'id'
): SkillDraftOption[] {
  const isRen = save.selectedCharacter === 'ren';
  const options: SkillDraftOption[] = [];
  const usedKeys = new Set<string>();
  const subLevelMap: Partial<Record<SubSkillId, number>> = {};
  for (const s of runSubSkills) subLevelMap[s.id] = s.level;

  // 1. Sub-Skill option (stage-only, max 4 slots, up to Lv.3) — strictly excluded for Ren
  if (!isRen) {
    const hasFullSlots = runSubSkills.length >= MAX_RUN_SUB_SKILLS;
    const subPool = hasFullSlots ? runSubSkills.map((s) => s.id) : ALL_SUB_SKILL_IDS;
    const shuffledSubs = [...subPool].sort(() => rng() - 0.5);
    for (const subId of shuffledSubs) {
      const prevLv = subLevelMap[subId] ?? 0;
      if (prevLv < MAX_SUB_SKILL_LEVEL) {
        const def = getLocalizedSubSkill(subId, language);
        usedKeys.add(`sub:${subId}`);
        options.push({
          kind: 'sub',
          id: subId,
          name: def.name,
          roleLabel: def.roleLabel,
          description:
            language === 'en'
              ? `${def.description} (Auto-attacks enemies in range)`
              : `${def.description} (Otomatis menyerang musuh di jangkauan)`,
          nextLevel: prevLv + 1,
        });
        break;
      }
    }
  }

  // 2. Temporary Run Buff options (exclude HP surge for Ren)
  const rawBuffIds = (Object.keys(RUN_TEMP_BUFFS) as RunTempBuffId[]).filter(
    (id) => !isRen || id !== 'run_hp_surge'
  );
  const tempBuffIds = rawBuffIds.sort(() => rng() - 0.5);
  const pickedBuff = getLocalizedTempBuff(tempBuffIds[0], language);
  usedKeys.add(`temp_buff:${pickedBuff.id}`);
  options.push({
    kind: 'temp_buff',
    id: pickedBuff.id,
    name: pickedBuff.name,
    roleLabel: pickedBuff.roleLabel,
    description: pickedBuff.description,
    nextLevel: 1,
  });

  // 3. No Demon Passive Skill Tree in post-stage drafts (replaced by hero permanent innate passives)
  for (const buffId of tempBuffIds) {
    if (options.length >= 3) break;
    if (usedKeys.has(`temp_buff:${buffId}`)) continue;
    const b = getLocalizedTempBuff(buffId, language);
    usedKeys.add(`temp_buff:${buffId}`);
    options.push({
      kind: 'temp_buff',
      id: buffId,
      name: b.name,
      roleLabel: b.roleLabel,
      description: b.description,
      nextLevel: 1,
    });
  }

  return options.slice(0, 3);
}

export const ALL_RUN_BUFF_IDS: RunBuffId[] = [
  'attack_surge',
  'crit_edge',
  'crit_severance',
  'swift_tempo',
  'haste_stride',
  'arcane_conduit',
  'vital_ward',
  'soul_siphon',
  'bounty_pact',
];

export const ALL_RUN_DEBUFF_IDS: RunDebuffId[] = [
  'heavy_air',
  'dulled_blade',
  'fragile_guard',
  'coarse_timing',
  'mana_drain',
  'cursed_greed',
  'blind_spot',
  'brittle_edge',
  'frenzy_foes',
  'ironclad_foes',
];

export const RUN_BUFFS: Record<RunBuffId, RunModifierDef<RunBuffId>> = {
  attack_surge: {
    id: 'attack_surge',
    nameId: 'Attack Surge',
    nameEn: 'Attack Surge',
    descId: 'Menambah +10% Attack selama sisa run stage ini.',
    descEn: 'Increases Attack by +10% for the remainder of this run.',
    accentHex: '#F97316',
    kind: 'buff',
  },
  crit_edge: {
    id: 'crit_edge',
    nameId: 'Crit Edge',
    nameEn: 'Crit Edge',
    descId: 'Menambah +6% Crit Chance (maksimal tetap terbatasi cap 50%).',
    descEn: 'Increases Crit Chance by +6% (respecting the 50% hard cap).',
    accentHex: '#FACC15',
    kind: 'buff',
  },
  crit_severance: {
    id: 'crit_severance',
    nameId: 'Crit Severance',
    nameEn: 'Crit Severance',
    descId: 'Menambah +16% Crit Damage setiap serangan kritikal.',
    descEn: 'Increases Critical Damage by +16% for the rest of the run.',
    accentHex: '#FB7185',
    kind: 'buff',
  },
  swift_tempo: {
    id: 'swift_tempo',
    nameId: 'Swift Tempo',
    nameEn: 'Swift Tempo',
    descId: 'Menambah +8% Attack Speed (mengikuti batas maksimal 50%).',
    descEn: 'Increases Attack Speed by +8% (capped at +50% total bonus).',
    accentHex: '#38BDF8',
    kind: 'buff',
  },
  haste_stride: {
    id: 'haste_stride',
    nameId: 'Haste Stride',
    nameEn: 'Haste Stride',
    descId: 'Menambah +8% Move Speed (mengikuti batas maksimal 50%).',
    descEn: 'Increases Move Speed by +8% (capped at +50% total bonus).',
    accentHex: '#22D3EE',
    kind: 'buff',
  },
  arcane_conduit: {
    id: 'arcane_conduit',
    nameId: 'Arcane Conduit',
    nameEn: 'Arcane Conduit',
    descId: 'Menambah +20% Regenerasi MP & +4% Cooldown Reduction skill.',
    descEn: 'Grants +20% MP Regen and +4% Skill Cooldown Reduction.',
    accentHex: '#C084FC',
    kind: 'buff',
  },
  vital_ward: {
    id: 'vital_ward',
    nameId: 'Vital Ward',
    nameEn: 'Vital Ward',
    descId: 'Menambah +12% Max HP & mengurangi 6% damage diterima (pulihkan HP instan).',
    descEn: 'Grants +12% Max HP and -6% Incoming Damage (heals gained HP).',
    accentHex: '#4ADE80',
    kind: 'buff',
  },
  soul_siphon: {
    id: 'soul_siphon',
    nameId: 'Soul Siphon',
    nameEn: 'Soul Siphon',
    descId: 'Menambah +2.5% Lifesteal dari setiap serangan ke musuh.',
    descEn: 'Grants +2.5% Lifesteal on all hits dealt to enemies.',
    accentHex: '#F43F5E',
    kind: 'buff',
  },
  bounty_pact: {
    id: 'bounty_pact',
    nameId: 'Bounty Pact',
    nameEn: 'Bounty Pact',
    descId: 'Menambah +18% perolehan Gold, Silver & Loot selama run.',
    descEn: 'Increases Gold, Silver, and Loot earned during this run by +18%.',
    accentHex: '#EAB308',
    kind: 'buff',
  },
};

export const RUN_DEBUFFS: Record<RunDebuffId, RunModifierDef<RunDebuffId>> = {
  heavy_air: {
    id: 'heavy_air',
    nameId: 'Heavy Air',
    nameEn: 'Heavy Air',
    descId: 'Mengurangi -7% Move Speed karakter selama run.',
    descEn: 'Reduces Move Speed by -7% for this run.',
    accentHex: '#94A3B8',
    kind: 'debuff',
  },
  dulled_blade: {
    id: 'dulled_blade',
    nameId: 'Dulled Blade',
    nameEn: 'Dulled Blade',
    descId: 'Mengurangi -7% Attack karakter selama run.',
    descEn: 'Reduces Attack by -7% for this run.',
    accentHex: '#F87171',
    kind: 'debuff',
  },
  fragile_guard: {
    id: 'fragile_guard',
    nameId: 'Fragile Guard',
    nameEn: 'Fragile Guard',
    descId: 'Menambah +14% damage yang diterima dari musuh & jebakan.',
    descEn: 'Increases incoming damage taken from foes and traps by +14%.',
    accentHex: '#EF4444',
    kind: 'debuff',
  },
  coarse_timing: {
    id: 'coarse_timing',
    nameId: 'Coarse Timing',
    nameEn: 'Coarse Timing',
    descId: 'Mengurangi -7% Attack Speed karakter selama run.',
    descEn: 'Reduces Attack Speed by -7% for this run.',
    accentHex: '#FB923C',
    kind: 'debuff',
  },
  mana_drain: {
    id: 'mana_drain',
    nameId: 'Mana Drain',
    nameEn: 'Mana Drain',
    descId: 'Mengurangi -14% Max MP & -12% Regenerasi MP (Ren Kebal ∞ MP).',
    descEn: 'Reduces Max MP by -14% & MP Regen by -12% (Ren Immune ∞ MP).',
    accentHex: '#60A5FA',
    kind: 'debuff',
  },
  cursed_greed: {
    id: 'cursed_greed',
    nameId: 'Cursed Greed',
    nameEn: 'Cursed Greed',
    descId: 'Mengurangi -14% perolehan Gold & Silver dari stage.',
    descEn: 'Reduces Gold & Silver acquired in the dungeon by -14%.',
    accentHex: '#D97706',
    kind: 'debuff',
  },
  blind_spot: {
    id: 'blind_spot',
    nameId: 'Blind Spot',
    nameEn: 'Blind Spot',
    descId: 'Mengurangi -5% Crit Chance selama run.',
    descEn: 'Reduces Crit Chance by -5% for this run.',
    accentHex: '#A78BFA',
    kind: 'debuff',
  },
  brittle_edge: {
    id: 'brittle_edge',
    nameId: 'Brittle Edge',
    nameEn: 'Brittle Edge',
    descId: 'Mengurangi -12% Crit Damage karakter selama run.',
    descEn: 'Reduces Critical Damage by -12% for this run.',
    accentHex: '#F472B6',
    kind: 'debuff',
  },
  frenzy_foes: {
    id: 'frenzy_foes',
    nameId: 'Frenzy Foes',
    nameEn: 'Frenzy Foes',
    descId: 'Monster bergerak +16% lebih cepat & jeda serangan -12% lebih singkat.',
    descEn: 'Monsters move +16% faster and attack 12% more frequently.',
    accentHex: '#DC2626',
    kind: 'debuff',
  },
  ironclad_foes: {
    id: 'ironclad_foes',
    nameId: 'Ironclad Foes',
    nameEn: 'Ironclad Foes',
    descId: 'Max HP monster +18% & menahan 8% damage serangan pemain.',
    descEn: 'Monsters gain +18% Max HP and mitigate 8% incoming player damage.',
    accentHex: '#64748B',
    kind: 'debuff',
  },
};

export function getLocalizedRunBuff(
  id: RunBuffId,
  lang: LanguageCode = 'id'
): { id: RunBuffId; name: string; description: string; accentHex: string } {
  const def = RUN_BUFFS[id];
  return {
    id,
    name: lang === 'en' ? def.nameEn : def.nameId,
    description: lang === 'en' ? def.descEn : def.descId,
    accentHex: def.accentHex,
  };
}

export function getLocalizedRunDebuff(
  id: RunDebuffId,
  lang: LanguageCode = 'id'
): StageDebuffNotice {
  const def = RUN_DEBUFFS[id];
  return {
    id,
    name: lang === 'en' ? def.nameEn : def.nameId,
    description: lang === 'en' ? def.descEn : def.descId,
    accentHex: def.accentHex,
  };
}

function shuffleWithRng<T>(items: readonly T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function rollRunBuffDraftChoices(
  count: number,
  activeBuffIds: readonly RunBuffId[] = [],
  isRen = false,
  rng: () => number = Math.random
): RunBuffId[] {
  const eligible = ALL_RUN_BUFF_IDS.filter(
    (id) => !isRen || (id !== 'vital_ward' && id !== 'soul_siphon')
  );
  const owned = new Set(activeBuffIds);
  const unowned = shuffleWithRng(eligible.filter((id) => !owned.has(id)), rng);
  const alreadyOwned = shuffleWithRng(eligible.filter((id) => owned.has(id)), rng);
  const ordered = [...unowned, ...alreadyOwned];
  const picked: RunBuffId[] = [];
  const seen = new Set<RunBuffId>();
  for (const id of ordered) {
    if (seen.has(id)) continue;
    seen.add(id);
    picked.push(id);
    if (picked.length >= count) break;
  }
  return picked;
}

export function rollRunDebuffModifiers(
  count: number,
  activeDebuffIds: readonly RunDebuffId[] = [],
  rng: () => number = Math.random
): RunDebuffId[] {
  const owned = new Set(activeDebuffIds);
  const unowned = shuffleWithRng(ALL_RUN_DEBUFF_IDS.filter((id) => !owned.has(id)), rng);
  const alreadyOwned = shuffleWithRng(ALL_RUN_DEBUFF_IDS.filter((id) => owned.has(id)), rng);
  const ordered = [...unowned, ...alreadyOwned];
  const picked: RunDebuffId[] = [];
  const seen = new Set<RunDebuffId>();
  for (const id of ordered) {
    if (seen.has(id)) continue;
    seen.add(id);
    picked.push(id);
    if (picked.length >= count) break;
  }
  return picked;
}

export function rollStageRunDraft(
  save: SaveData,
  runSubSkills: RunSubSkillEntry[] = [],
  activeBuffIds: readonly RunBuffId[] = [],
  activeDebuffIds: readonly RunDebuffId[] = [],
  debuffCount = 1,
  rng: () => number = Math.random,
  language: LanguageCode = save.language ?? 'id'
): { options: SkillDraftOption[]; debuffs: StageDebuffNotice[] } {
  const isRen = save.selectedCharacter === 'ren';
  const options: SkillDraftOption[] = [];
  const subLevelMap: Partial<Record<SubSkillId, number>> = {};
  for (const s of runSubSkills) subLevelMap[s.id] = s.level;

  if (!isRen) {
    const hasFullSlots = runSubSkills.length >= MAX_RUN_SUB_SKILLS;
    const subPool = hasFullSlots ? runSubSkills.map((s) => s.id) : ALL_SUB_SKILL_IDS;
    const shuffledSubs = shuffleWithRng(subPool, rng);
    for (const subId of shuffledSubs) {
      const prevLv = subLevelMap[subId] ?? 0;
      if (prevLv < MAX_SUB_SKILL_LEVEL) {
        const def = getLocalizedSubSkill(subId, language);
        options.push({
          kind: 'sub',
          id: subId,
          name: def.name,
          roleLabel: def.roleLabel,
          description:
            language === 'en'
              ? `${def.description} (Auto-attacks enemies in range)`
              : `${def.description} (Otomatis menyerang musuh di jangkauan)`,
          nextLevel: prevLv + 1,
        });
        break;
      }
    }
  }

  const neededBuffs = Math.max(0, 3 - options.length);
  const buffPicks = rollRunBuffDraftChoices(neededBuffs, activeBuffIds, isRen, rng);
  for (const buffId of buffPicks) {
    const b = getLocalizedRunBuff(buffId, language);
    const stacks = activeBuffIds.filter((id) => id === buffId).length;
    options.push({
      kind: 'run_buff',
      id: buffId,
      name: b.name,
      roleLabel: language === 'en' ? '9-Pool Run Buff' : 'Buff Run (9 Pool)',
      description: b.description,
      accentHex: b.accentHex,
      nextLevel: stacks + 1,
    });
  }

  const debuffPicks = rollRunDebuffModifiers(Math.max(1, debuffCount), activeDebuffIds, rng);
  const debuffs = debuffPicks.map((id) => getLocalizedRunDebuff(id, language));

  return { options: options.slice(0, 3), debuffs };
}

export function getWeaponSkillVfxPalette(save: SaveData): WeaponSkillVfxPalette {
  if (save.selectedCharacter === 'luna') {
    const id = save.lunaWeapon?.style ?? 'umbral_crescent_scythe';
    const def = LUNA_SCYTHE_STYLES[id] ?? LUNA_SCYTHE_STYLES.umbral_crescent_scythe;
    return {
      primary: def.bladeGlow,
      core: def.bladeCore,
      accent: def.bladeMid,
      trail: def.bladeDark,
    };
  }
  if (save.selectedCharacter === 'lyra') {
    const id = save.lyraWeapon?.style ?? 'iron_knuckle';
    const def = LYRA_WEAPON_STYLES[id] ?? LYRA_WEAPON_STYLES.iron_knuckle;
    return {
      primary: def.auraHex,
      core: def.bootTrim,
      accent: def.gauntletLight,
      trail: def.gauntletDark,
    };
  }
  if (save.selectedCharacter === 'witch') {
    const id = save.witchWeapon?.style ?? 'raven_gnarled_staff';
    const def = WITCH_WEAPON_STYLES[id] ?? WITCH_WEAPON_STYLES.raven_gnarled_staff;
    return {
      primary: def.lanternGlow,
      core: '#F5D0FE',
      accent: '#F472B6',
      trail: '#701A75',
    };
  }
  if (save.selectedCharacter === 'lyria') {
    const id = save.lyriaWeapon?.style ?? 'abyssal_codex';
    const def = LYRIA_WEAPON_STYLES[id] ?? LYRIA_WEAPON_STYLES.abyssal_codex;
    return {
      primary: def.tomeGlow,
      core: '#FEF9C3',
      accent: def.trimGold,
      trail: def.tomePrimary,
    };
  }
  if (save.selectedCharacter === 'ren') {
    const renSkin = save.renSkin ?? 'default';
    if (renSkin !== 'default') {
      return { ...getRenSkinDef(renSkin).vfxPalette };
    }
    const id = save.renWeapon?.style ?? 'ember_obsidian_katana';
    const def = REN_WEAPON_STYLES[id] ?? REN_WEAPON_STYLES.ember_obsidian_katana;
    return {
      primary: def.emberGold,
      core: '#FEF08A',
      accent: def.crimsonArc,
      trail: def.bladeDark,
    };
  }
  const styleId = save.weapon?.style ?? 'abyss_fang';
  const auraId = save.weapon?.aura ?? 'violet_abyss';
  const aura = BLADE_AURAS[auraId] ?? BLADE_AURAS.violet_abyss;
  switch (styleId) {
    case 'amethyst_crescent':
      return {
        primary: '#0EA5E9',
        core: '#E0F2FE',
        accent: '#38BDF8',
        trail: '#0C4A6E',
      };
    case 'obsidian_claw':
      return {
        primary: '#FACC15',
        core: '#FEF9C3',
        accent: '#F59E0B',
        trail: '#713F12',
      };
    case 'eclipse_edge':
      return {
        primary: '#E11D48',
        core: '#FFE4E6',
        accent: '#FB7185',
        trail: '#4C0519',
      };
    case 'starfall_reaver':
      return {
        primary: '#22D3EE',
        core: '#FFFFFF',
        accent: '#67E8F9',
        trail: '#164E63',
      };
    case 'abyss_fang':
    default:
      return {
        primary: aura.glowHex,
        core: aura.coreHex,
        accent: aura.glowHex,
        trail: aura.trailHex,
      };
  }
}

export function getVelveraSkinTheme(style: BladeStyleId | undefined): VelveraSkinTheme {
  switch (style) {
    case 'amethyst_crescent':
      return 'soulfire';
    case 'obsidian_claw':
      return 'thundersoul';
    case 'eclipse_edge':
      return 'crimson_thorn';
    case 'starfall_reaver':
      return 'starfall';
    case 'abyss_fang':
    default:
      return 'abyss';
  }
}

export interface VelveraSkinVisualColors {
  theme: VelveraSkinTheme;
  dark: string;
  mid: string;
  bright: string;
  core: string;
  vfxBgDark: string;
}

export function getVelveraSkinVisualColors(
  style: BladeStyleId | undefined,
  aura: BladeAuraId = 'violet_abyss'
): VelveraSkinVisualColors {
  const theme = getVelveraSkinTheme(style);
  if (theme === 'soulfire') {
    return {
      theme,
      dark: '#0C4A6E',
      mid: '#0EA5E9',
      bright: '#38BDF8',
      core: '#E0F2FE',
      vfxBgDark: '#061A2B',
    };
  }
  if (theme === 'thundersoul') {
    return {
      theme,
      dark: '#713F12',
      mid: '#EAB308',
      bright: '#FACC15',
      core: '#FEF9C3',
      vfxBgDark: '#1F1605',
    };
  }
  if (theme === 'crimson_thorn') {
    return {
      theme,
      dark: '#4C0519',
      mid: '#BE123C',
      bright: '#F43F5E',
      core: '#FFE4E6',
      vfxBgDark: '#1C050D',
    };
  }
  if (theme === 'starfall') {
    return {
      theme,
      dark: '#164E63',
      mid: '#06B6D4',
      bright: '#67E8F9',
      core: '#FFFFFF',
      vfxBgDark: '#061529',
    };
  }
  const auraDef = BLADE_AURAS[aura] ?? BLADE_AURAS.violet_abyss;
  return {
    theme: 'abyss',
    dark: auraDef.trailHex,
    mid: '#7E22CE',
    bright: auraDef.glowHex,
    core: auraDef.coreHex,
    vfxBgDark: '#11061E',
  };
}

export interface CharacterMovementProfile {
  characterId: CharacterId;
  movementKind:
    | 'demon_sprint'
    | 'instant_blink'
    | 'reaper_rush'
    | 'chi_dash'
    | 'mage_blink'
    | 'astral_glide';
  usesRunningFramesDuringSkill: boolean;
  usesDashSlideFrame: boolean;
  dashPose: 'run_stride' | 'instant_slash' | 'reaper_sweep' | 'martial_lunge' | 'mage_hover' | 'grimoire_glide';
  dashDistancePx: number;
  vfxKind:
    | 'demon_step_wake'
    | 'ren_blink_tear'
    | 'reaper_shadow_wake'
    | 'chi_flame_surge'
    | 'starlight_blink_sigil'
    | 'astral_sigil_glide';
}

export function getCharacterMovementProfile(charId: CharacterId): CharacterMovementProfile {
  switch (charId) {
    case 'ren':
      return {
        characterId: 'ren',
        movementKind: 'instant_blink',
        usesRunningFramesDuringSkill: false,
        usesDashSlideFrame: false,
        dashPose: 'instant_slash',
        dashDistancePx: 265,
        vfxKind: 'ren_blink_tear',
      };
    case 'velvera':
      return {
        characterId: 'velvera',
        movementKind: 'demon_sprint',
        usesRunningFramesDuringSkill: true,
        usesDashSlideFrame: false,
        dashPose: 'run_stride',
        dashDistancePx: 215,
        vfxKind: 'demon_step_wake',
      };
    case 'luna':
      return {
        characterId: 'luna',
        movementKind: 'reaper_rush',
        usesRunningFramesDuringSkill: false,
        usesDashSlideFrame: false,
        dashPose: 'reaper_sweep',
        dashDistancePx: 245,
        vfxKind: 'reaper_shadow_wake',
      };
    case 'lyra':
      return {
        characterId: 'lyra',
        movementKind: 'chi_dash',
        usesRunningFramesDuringSkill: true,
        usesDashSlideFrame: false,
        dashPose: 'martial_lunge',
        dashDistancePx: 190,
        vfxKind: 'chi_flame_surge',
      };
    case 'witch':
      return {
        characterId: 'witch',
        movementKind: 'mage_blink',
        usesRunningFramesDuringSkill: false,
        usesDashSlideFrame: false,
        dashPose: 'mage_hover',
        dashDistancePx: 145,
        vfxKind: 'starlight_blink_sigil',
      };
    case 'lyria':
      return {
        characterId: 'lyria',
        movementKind: 'astral_glide',
        usesRunningFramesDuringSkill: false,
        usesDashSlideFrame: false,
        dashPose: 'grimoire_glide',
        dashDistancePx: 230,
        vfxKind: 'astral_sigil_glide',
      };
  }
}

const CHAR_META_EN: Record<
  CharacterId,
  { title: string; weaponStyle: string; description: string }
> = {
  luna: {
    title: 'Umbral Scythe Reaper',
    weaponStyle: 'Hooded Reaper · Violet-Blue Cosmic Scythe',
    description: 'Dark-hooded knight wielding a cosmic violet-blue scythe with sweeping wide arcs.',
  },
  velvera: {
    title: 'Abyssal Dual Blade',
    weaponStyle: 'Demon Race · Violet Dual Blades',
    description: 'Horned demon warrior unleashing high-speed twin slashes infused with violet energy.',
  },
  lyra: {
    title: 'Crimson Martial Striker',
    weaponStyle: 'Martial Striker · Chi Aura & Flame Fists',
    description: 'Agile dark-qipao martial artist fighting with blazing Chi punches, dragon kicks, and Iron Will.',
  },
  witch: {
    title: 'Celestial Starlight Witch',
    weaponStyle: 'Archmage · Celestial Staff',
    description: 'Red-haired witch in a pointed star hat wielding the Celestial Staff to unleash Stardust Blast, Meteors, and Arcane Shield.',
  },
  lyria: {
    title: 'Astral Grimoire Sage',
    weaponStyle: 'Spell Book · Blue-Gold Astral Magic',
    description: 'Silver-blue haired sorceress wielding a turquoise-gemmed Spell Book with Abyssal Light and Divine Shield.',
  },
  ren: {
    title: 'Ember Blade Duelist',
    weaponStyle: '1/1 HP · Ember Katana & Endless MP',
    description: 'Golden-eyed swordsman locked at 1/1 HP with Endless MP (∞), Weakness Sight target reticles, and Blink slashes.',
  },
};

export function getLocalizedCharacterMeta(id: CharacterId, language: LanguageCode = 'id') {
  const base = CHARACTER_ROSTER[id] ?? CHARACTER_ROSTER.velvera;
  if (language !== 'en') return base;
  return { ...base, ...(CHAR_META_EN[id] ?? {}) };
}

const WEAPON_SUBTITLE_EN: Record<string, string> = {
  umbral_crescent_scythe: 'Luna’s signature violet-blue cosmic energy scythe',
  crimson_reaper_scythe: 'Crimson-violet nightfall scythe with soul-draining edge',
  astral_eclipse_scythe: 'High-velocity galaxy starlight scythe with lethal crit',
  void_cosmos_scythe: 'Grand eclipse greatscythe with cosmic supernova core',
  abyss_fang: 'Velvera’s classic violet abyssal dual blades',
  amethyst_crescent: 'Cold-blue Soulfire dual daggers transforming all skill VFX into icy flames',
  obsidian_claw: 'Jagged golden Thundersoul twin edges crackling with high-speed yellow lightning',
  eclipse_edge: 'Blood-crimson thorny dual blades unleashing dark crimson thorn storms',
  starfall_reaver: 'Cyan crystalline Starfall twin blades summoning starlight & galaxy vortices',
  iron_knuckle: 'Lyra’s signature martial hand wraps & golden-orange Chi aura',
  crimson_wraps: 'Blazing crimson hand wraps & agile combat greaves',
  golden_cestus: 'Solar bronze cestus & winged greaves for heavy impacts',
  abyss_greaves: 'Obsidian dragon gauntlets & storm-kicking greaves',
  raven_gnarled_staff: 'Seraphina’s signature Celestial Staff crowned with a large violet gem',
  amethyst_lantern_rod: 'Amethyst censer rod boosting magical burst damage',
  astral_crow_scepter: 'Starlight amethyst scepter with rapid spellweaving',
  eclipse_grimoire_staff: 'Grand abyssal eclipse staff with eternal star core',
  abyssal_codex: 'Lyria’s signature dark Spell Book inlaid with a turquoise gem',
  starlight_grimoire: 'Sapphire starlight grimoire amplifying Abyssal Light bursts',
  celestial_tome: 'Blue-gold horizon grimoire built for rapid Astral Vortex casts',
  astral_sovereign_book: 'Sovereign starlight codex radiating an eternal Divine Shield',
  ember_obsidian_katana: 'Ren’s signature gold-trimmed obsidian katana wreathed in crimson embers',
  golden_flame_blade: 'Gilded ember blade forged for lethal critical slashes',
  crimson_ash_odachi: 'Long crimson-ash blade expanding Blink slash reach',
  eclipse_shadow_katana: 'Apex gold-crimson shadow katana of the fastest duelist',
};

const BLADE_UNLOCK_EN: Record<BladeStyleId, string> = {
  abyss_fang: 'Starter Weapon (Base)',
  amethyst_crescent: 'Buy at Right Portal NPC Shop (1,850G) or Forge Lv.2',
  obsidian_claw: 'Buy at Right Portal NPC Shop (3,200G) or Forge Lv.3',
  eclipse_edge: 'Buy at Right Portal NPC Shop (5,400G) or Forge Lv.5',
  starfall_reaver: 'Buy at Right Portal NPC Shop (6,800G) or Forge Lv.7',
};

export function getLocalizedWeaponSubtitle(id: string, fallback: string, language: LanguageCode = 'id'): string {
  if (language !== 'en') return fallback;
  return WEAPON_SUBTITLE_EN[id] ?? fallback;
}

export function getLocalizedBladeUnlockNote(id: BladeStyleId, language: LanguageCode = 'id'): string {
  if (language !== 'en') return BLADE_STYLES[id].unlockNote;
  return BLADE_UNLOCK_EN[id] ?? BLADE_STYLES[id].unlockNote;
}

const ENCHANT_EN: Record<WeaponEnchantId, { name: string; effectText: string }> = {
  crit_edge: { name: 'Rune of Fatal Edge', effectText: '+5.6% Weapon Crit Chance' },
  swift_wind: { name: 'Rune of Shadow Swiftness', effectText: '+7.2% Attack & Move Speed' },
  blood_pact: { name: 'Rune of Demon Blood Pact', effectText: 'Drain 2.4% HP on every hit' },
  void_burn: { name: 'Rune of Violet Flame', effectText: 'Ignites enemies with Void Flame' },
};

export function getLocalizedWeaponEnchant(id: WeaponEnchantId, language: LanguageCode = 'id') {
  const base = WEAPON_ENCHANTS[id];
  if (language !== 'en') return base;
  return { ...base, ...(ENCHANT_EN[id] ?? {}) };
}

const ACTIVE_SKILL_EN: Record<ActiveSkillId, { roleLabel: string; description: string }> = {
  luna_soul_harvest: { roleLabel: 'Lifesteal', description: 'Two-step crimson-violet scythe sweep that reaps souls and restores Luna’s HP.' },
  luna_umbral_rush: { roleLabel: 'Dash Slash', description: 'Dashes through enemy ranks leaving hooded shadow trails and violet scythe arcs.' },
  luna_lunar_eclipse: { roleLabel: 'Eclipse', description: 'Summons a black-violet eclipse seal raining crescent blades and shockwaves.' },
  luna_phantom_scythe: { roleLabel: 'Shadow Strike', description: 'Unleashes crossed violet shadow slashes and a boomerang phantom scythe.' },
  luna_abyssal_execution: { roleLabel: 'Dark Cloak', description: 'Shrouds Luna in a crimson dark cloak for 5s (-40% incoming DMG) while cleaving foes.' },
  void_tempest: { roleLabel: 'Vortex', description: 'Conjures a swirling violet abyss vortex that pulls nearby monsters inward and shreds them.' },
  phantom_blink: { roleLabel: 'Demon Step', description: 'Dashes forward as an abyssal shadow through foes, triggering a chain of violet slashes.' },
  abyssal_crescent: { roleLabel: 'Twin Slash', description: 'Executes an X-crossed violet Dual Blade cleave and fires two piercing crescent waves.' },
  demon_eclipse: { roleLabel: 'Dark Surge', description: 'Erupts dark horned abyssal surges from the ground and rains violet crystal lances.' },
  soul_rend: { roleLabel: 'Shield', description: 'Raises a jagged violet Abyssal Shield for 5s (-40% incoming DMG) while cleaving foes to drain HP.' },
  lyra_fist_rush: { roleLabel: 'Phoenix Fist', description: 'Unleashes rapid blazing Chi-infused punches surging forward.' },
  lyra_cyclone_kick: { roleLabel: 'Dragon Kick', description: 'Rising spinning dragon heel kick with fiery Chi flames knocking enemies back.' },
  lyra_aura_overdrive: { roleLabel: 'Iron Will', description: 'Raises an Iron Will Chi barrier for 5s (-40% incoming DMG & +12% Speed) with fiery shockwaves.' },
  lyra_earthshaker_slam: { roleLabel: 'Impact Wave', description: 'Unleashes layered gold-orange Chi Impact Waves sweeping enemies across the floor.' },
  lyra_phoenix_uppercut: { roleLabel: 'Chi Dash', description: 'Dashes swiftly through enemies wreathed in golden Chi aura followed by a rising strike.' },
  witch_raven_arcana: { roleLabel: 'Stardust Blast', description: 'Fires branching violet-pink stardust rays and sweeping Celestial Magic Waves through foes.' },
  witch_starfall_meteor: { roleLabel: 'Meteor Call', description: 'Calls molten meteors and astral pillars of light raining over a wide area.' },
  witch_void_vortex: { roleLabel: 'Blink', description: 'Blinks away in a burst of starlight while opening a violet gravity vortex that pulls foes.' },
  witch_arcane_lightning: { roleLabel: 'Arcane Shield', description: 'Raises a violet-pink Arcane Shield for 5s (-40% incoming DMG) while blasting nearby foes.' },
  witch_chrono_nova: { roleLabel: 'Celestial Nova', description: 'Performs a grand spinning Celestial Staff sweep unleashing a nova ring and restoring 4% HP.' },
  lyria_abyssal_light: { roleLabel: 'Abyssal Light', description: 'Casts a multi-layered blue-gold starlight cross beam from the Spell Book piercing foes.' },
  lyria_dash_spell: { roleLabel: 'Dash Spell', description: 'Glides forward on a blue-gold spell trail while launching cascading Magic Waves.' },
  lyria_astral_vortex: { roleLabel: 'Astral Vortex', description: 'Opens a swirling blue-gold galaxy spiral that draws monsters in before detonating.' },
  lyria_dark_tome: { roleLabel: 'Dark Tome', description: 'Summons an open turquoise Spell Book seal pulsing with wide astral shockwaves.' },
  lyria_divine_shield: { roleLabel: 'Divine Shield', description: 'Activates a 4-orb golden-blue Divine Shield for 5s (-40% incoming DMG) with a healing pulse.' },
  ren_blink: { roleLabel: 'Blink', description: 'Ren’s sole active skill (1.5s CD): dashes instantaneously through foes with tri-color black, gold & crimson slashes.' },
};

export function getLocalizedActiveSkill(id: ActiveSkillId, language: LanguageCode = 'id'): ActiveSkillDef {
  const base = ACTIVE_SKILLS[id];
  if (language !== 'en') return base;
  const tr = ACTIVE_SKILL_EN[id];
  return tr ? { ...base, ...tr } : base;
}

const SUB_SKILL_EN: Record<SubSkillId, { name: string; roleLabel: string; description: string }> = {
  sub_fireball: { name: 'Fire Ball', roleLabel: 'Fire · Burn', description: 'Auto-fires a blazing fireball at enemies in range, applying Burn.' },
  sub_firetrap: { name: 'Fire Trap', roleLabel: 'Trap · Burn', description: 'Auto-places a fiery trap beneath the nearest foe that erupts with Burn.' },
  sub_icearrow: { name: 'Frost Arrow', roleLabel: 'Ice · Freeze', description: 'Auto-launches piercing frost arrows that Freeze enemy movement.' },
  sub_poison: { name: 'Venom Mist', roleLabel: 'Poison · DoT', description: 'Auto-spreads toxic mist around foes for continuous Poison damage.' },
  sub_lightning: { name: 'Chain Lightning', roleLabel: 'Bolt · Chain', description: 'Auto-strikes up to 4 enemies in range with chaining lightning.' },
  sub_shadow_kunai: { name: 'Shadow Kunai', roleLabel: 'Pierce · Crit', description: 'Auto-throws 3 rapid shadow kunai toward nearby enemies.' },
  sub_meteor: { name: 'Meteor Rain', roleLabel: 'AoE · Burn', description: 'Auto-drops a molten meteor from above directly onto targeted foes.' },
  sub_frost_nova: { name: 'Frost Nova', roleLabel: 'AoE · Freeze', description: 'Auto-emits an icy crystal ring around you when monsters draw near.' },
  sub_shadow_blades: { name: 'Orbiting Shadow Blades', roleLabel: 'Orbit · Slash', description: 'Summons spinning crescent blades orbiting you to slice nearby foes.' },
  sub_dark_chains: { name: 'Dark Binding Chains', roleLabel: 'Bind · Pull', description: 'Fires shadow chains that ensnare foes, slow them, and pull them closer.' },
  sub_abyss_spear: { name: 'Abyss Crystal Spear', roleLabel: 'Pierce · Long', description: 'Launches a high-velocity crystal spear piercing through monster ranks.' },
  sub_blood_scythe: { name: 'Blood Scythe Burst', roleLabel: 'Blood · Drain', description: 'Triggers a crimson scythe burst on the nearest enemy and drains HP.' },
  sub_violet_thunder: { name: 'Violet Sky Thunder', roleLabel: 'Bolt · Sky', description: 'Calls down a vertical violet lightning pillar directly onto the target.' },
  sub_shadow_spikes: { name: 'Floor Shadow Spikes', roleLabel: 'Spike · Ground', description: 'Erupts jagged shadow spikes from the stone floor beneath enemy feet.' },
  sub_razor_aura: { name: 'Razor Aura Ring', roleLabel: 'Aura · Slash', description: 'Activates a violet-gold razor aura ring slicing close-range monsters.' },
  sub_crescent_boomerang: { name: 'Crescent Boomerang', roleLabel: 'Throw · Return', description: 'Hurls a spinning crescent blade that slashes forward and returns.' },
  sub_vertical_shockwave: { name: 'Vertical Shockwave', roleLabel: 'Wave · High', description: 'Sends a tall vertical energy shockwave sweeping ground and aerial foes.' },
  sub_cosmic_needles: { name: 'Cosmic Needle Rain', roleLabel: 'Rain · Needle', description: 'Showers the arena with razor-sharp cosmic needles from multiple angles.' },
  sub_void_orb: { name: 'Void Sphere', roleLabel: 'Void · Blast', description: 'Launches a pulsing void orb that detonates in a wide radius on impact.' },
  sub_crimson_lance: { name: 'Crimson Lance', roleLabel: 'Pierce · Blood', description: 'Fires a piercing crimson lance through foes while draining a bit of HP.' },
  sub_glacial_hail: { name: 'Glacial Hail', roleLabel: 'Rain · Freeze', description: 'Drops glacial ice shards from above causing Freeze bursts on impact.' },
  sub_inferno_ring: { name: 'Inferno Ring', roleLabel: 'Ring · Burn', description: 'Unleashes a spinning ring of hellfire scorching nearby monsters.' },
  sub_tempest_arc: { name: 'Tempest Arc', roleLabel: 'Bolt · Chain', description: 'Fires a high-speed storm arc forward that chains between nearby foes.' },
};

export function getLocalizedSubSkill(id: SubSkillId, language: LanguageCode = 'id'): SubSkillDef {
  const base = SUB_SKILLS[id];
  if (language !== 'en') return base;
  const tr = SUB_SKILL_EN[id];
  return tr ? { ...base, ...tr } : base;
}

const ITEM_EN: Record<RunItemId, { name: string; description: string }> = {
  boots_double_jump: { name: 'Twin-Wing Boots', description: 'Grants mid-air Double Jump & +3.2% Move Speed.' },
  boots_swift: { name: 'Gale Flash Boots', description: 'Boosts sprint and jump agility by +8.8% Move Speed.' },
  boots_shadow_step: { name: 'Shadow Step Boots', description: 'Grants +5.6% Move Speed and +2.4% Critical Hit Chance.' },
  ring_crimson: { name: 'Crimson Fury Ring', description: 'Grants +12 base Attack during the current dungeon run.' },
  ring_storm_spark: { name: 'Storm Spark Ring', description: 'Grants +8 Attack and +6.4% Skill Damage during the run.' },
  charm_crit: { name: 'Hawkeye Crit Charm', description: 'Increases Critical Hit Chance by +4.8% during the run.' },
  amulet_arcane: { name: 'Sacred Mana Necklace', description: 'Boosts Skill Damage by +7.2% throughout stage combat.' },
  tome_starlight: { name: 'Starfall Grimoire', description: 'Empowers Skill Damage by +8.8% and +2% Critical Chance.' },
  fang_vampire: { name: 'Blood Leech Fang', description: 'Drains +1.6% HP per hit and grants +8 Attack.' },
  orb_frost_heart: { name: 'Frost Heart Crystal', description: 'Grants +50 Max HP and +4% Skill Damage.' },
  crest_berserker: { name: 'Titan Fury Crest', description: 'Grants +15 Attack & +3.2% Critical Hit Chance.' },
  cloak_vitality: { name: 'Ironblood Cloak', description: 'Grants +45 Max HP for tougher survivability in high stages.' },
  ring_void_echo: { name: 'Void Echo Ring', description: 'Grants +10 Attack and +5.6% Skill Damage with dark resonance.' },
  amulet_storm_core: { name: 'Storm Core Amulet', description: 'Grants +6.4% Skill Damage and +2.8% Critical Hit Chance.' },
  charm_phoenix_feather: { name: 'Sacred Phoenix Feather', description: 'Grants +40 Max HP and +1.6% Lifesteal on every strike.' },
  boots_gale_stride: { name: 'Gale Stride Boots', description: 'Grants +7.2% Move Speed and +6 Attack for aggressive rushes.' },
  tome_blood_pact: { name: 'Tome of Blood Pact', description: 'Grants +12 Attack and +2% HP Lifesteal during combat.' },
};

export function getLocalizedItem(id: RunItemId, language: LanguageCode = 'id'): RunItemDef {
  const base = RUN_ITEMS[id];
  if (language !== 'en') return base;
  const tr = ITEM_EN[id];
  return tr ? { ...base, ...tr } : base;
}

const SYNERGY_EN: Record<string, string> = {
  synergy_wind_dancer: 'Wind Dancer Set',
  synergy_crimson_predator: 'Blood Predator Set',
  synergy_astral_witch: 'Star Resonance Set',
  synergy_frost_titan: 'Eternal Bastion Set',
  synergy_thunder_assassin: 'Thunder Shadow Set',
};

export function getLocalizedSynergy(syn: ItemSynergyDef, language: LanguageCode = 'id'): ItemSynergyDef {
  if (language !== 'en') return syn;
  return { ...syn, name: SYNERGY_EN[syn.id] ?? syn.name };
}

const COMBO_EN: Record<string, string> = {
  combo_blood_reap: 'Blood Scythe Oath',
  combo_arcane_thunder: 'Astral Lightning Pendant',
  combo_frost_spear: 'Frost Heart Lance',
  combo_shadow_blade_step: 'Shadow Blade Dance',
  combo_titan_shockwave: 'Titan Flame Slam',
  combo_starlight_needles: 'Cosmic Needle Tome',
  combo_blood_lance: 'Crimson Lance Pact',
  combo_storm_tempest: 'Tempest Arc Resonance',
};

export function getLocalizedCombo(combo: ItemSubSkillComboDef, language: LanguageCode = 'id'): ItemSubSkillComboDef {
  if (language !== 'en') return combo;
  return { ...combo, name: COMBO_EN[combo.id] ?? combo.name };
}

const TEMP_BUFF_EN: Record<RunTempBuffId, { name: string; roleLabel: string; description: string }> = {
  run_atk_boost: { name: 'Blood Fury Blessing', roleLabel: 'Stage Buff', description: 'Grants +4% Attack for the rest of this dungeon run.' },
  run_speed_boost: { name: 'Shadow Wind Blessing', roleLabel: 'Stage Buff', description: 'Grants +4% Attack & Move Speed for this run.' },
  run_crit_boost: { name: 'Demon Eye Blessing', roleLabel: 'Stage Buff', description: 'Grants +3.2% Critical Hit Chance for this run.' },
  run_hp_surge: { name: 'Sacred Recovery Blessing', roleLabel: 'Heal + HP', description: 'Instantly restores 14% HP and adds +20 Max HP for this run.' },
};

export function getLocalizedTempBuff(id: RunTempBuffId, language: LanguageCode = 'id') {
  const base = RUN_TEMP_BUFFS[id];
  if (language !== 'en') return base;
  return { ...base, ...(TEMP_BUFF_EN[id] ?? {}) };
}

const PASSIVE_EN: Record<PassiveNodeId, { name: string; description: string }> = {
  demon_vigor: { name: 'Eternal Demon Blood', description: 'Increases Max HP and resilience against boss strikes.' },
  horn_resonance: { name: 'Horn Crystal Resonance', description: 'Accelerates MP regeneration and boosts Active Skill Damage.' },
  twin_precision: { name: 'Dual Blade Keenness', description: 'Increases Base Attack and slash Critical Hit Chance.' },
  abyss_haste: { name: 'Dark Wing Stride', description: 'Accelerates movement, attack speed, and reduces skill cooldowns.' },
  shadow_leech: { name: 'Cathedral Soul Leech', description: 'Restores HP whenever you defeat a monster in the dungeon.' },
  fatal_surge: { name: 'Amethyst Crit Surge', description: 'Increases Critical Damage multiplier.' },
};

export function getLocalizedPassiveNode(node: PassiveNodeDef, language: LanguageCode = 'id'): PassiveNodeDef {
  if (language !== 'en') return node;
  const tr = PASSIVE_EN[node.id];
  if (!tr) return node;
  return {
    ...node,
    name: tr.name,
    description: tr.description,
    effectLabel: (lv) => {
      if (node.id === 'shadow_leech') return `+${lv * 6} HP on Kill`;
      return node.effectLabel(lv);
    },
  };
}

const BESTIARY_EN: Record<MonsterType, { name: string; lore: string; spawnRateLabel: string }> = {
  goblin: {
    name: 'Goblin Raider',
    spawnRateLabel: 'Melee · 6/16 Pool',
    lore: 'Cunning dweller of the cathedral lower halls. Moves swiftly and lunges with rusted daggers.',
  },
  skeleton: {
    name: 'Bone Archer Skeleton',
    spawnRateLabel: 'Ranged · 6/16 Pool',
    lore: 'Undead skeletal warrior raised by the Abyssal mist. Keeps distance and hurls spinning bones.',
  },
  kelalawar: {
    name: 'Abyssal Bat',
    spawnRateLabel: 'Ranged · 6/16 Pool',
    lore: 'Giant red-eyed bat patrolling the belfry ceiling and firing crimson energy beams at prey.',
  },
  zombie_knight: {
    name: 'Cursed Zombie Knight',
    spawnRateLabel: 'Melee · 6/16 Pool',
    lore: 'Former cathedral sentinel clad in heavy iron armor and tower shield, unleashing devastating slams.',
  },
  crypt_stalker: {
    name: 'Crypt Stalker',
    spawnRateLabel: 'Melee · 6/16 Pool',
    lore: 'Cloaked crypt assassin with twin obsidian claws that lunges swiftly from shadow range.',
  },
  rift_hound: {
    name: 'Rift Hound',
    spawnRateLabel: 'Melee · 6/16 Pool',
    lore: 'Feral abyssal hound glowing with rift-violet eyes that pounces viciously at close quarters.',
  },
  cinder_marksman: {
    name: 'Cinder Marksman',
    spawnRateLabel: 'Ranged · 6/16 Pool',
    lore: 'Ember-clad crossbow marksman locking onto intruders from afar with blazing cinder bolts.',
  },
  nightshade_archer: {
    name: 'Nightshade Archer',
    spawnRateLabel: 'Ranged · 6/16 Pool',
    lore: 'Shadow-hooded marksman firing venom-tipped violet arrows across dungeon chambers.',
  },
  spore_spitter: {
    name: 'Spore Spitter',
    spawnRateLabel: 'Ranged · 6/16 Pool',
    lore: 'Mutated fungal horror ejecting glowing toxic spore globs from a safe distance.',
  },
  hex_weaver: {
    name: 'Hex Weaver',
    spawnRateLabel: 'Magic · 6/16 Pool',
    lore: 'Cursed runic caster channeling homing violet hex orbs from behind the frontline.',
  },
  pyre_channeler: {
    name: 'Pyre Channeler',
    spawnRateLabel: 'Magic · 6/16 Pool',
    lore: 'Ritual flame warlock summoning scorching ember pillars and molten bolts onto the arena.',
  },
  abyssal_bomber: {
    name: 'Abyssal Bomber',
    spawnRateLabel: 'Bomber · 6/16 Pool',
    lore: 'Fiendish bombardier lobbing heavy void bombs in high arcs with glowing danger zones.',
  },
  goblin_sapper: {
    name: 'Goblin Sapper',
    spawnRateLabel: 'Bomber · 6/16 Pool',
    lore: 'Reckless goblin demolisher tossing fast fuse grenades across mid-range corridors.',
  },
  blight_grenadier: {
    name: 'Blight Grenadier',
    spawnRateLabel: 'Bomber · 6/16 Pool',
    lore: 'Plague-armored grenadier launching wide-radius toxic canisters that erupt on impact.',
  },
  crimson_cultist: {
    name: 'Crimson Cultist',
    spawnRateLabel: 'Support · 6/16 Pool',
    lore: 'Blood-sect acolyte pulsing restorative crimson waves onto wounded allies nearby.',
  },
  mana_leech: {
    name: 'Mana Leech',
    spawnRateLabel: 'Mana Leech · 6/16 Pool',
    lore: 'Floating arcane parasite projecting an energy tether that drains hero MP (harmless to Ren).',
  },
};

export function getLocalizedBestiaryEntry(entry: BestiaryEntryDef, language: LanguageCode = 'id'): BestiaryEntryDef {
  if (language !== 'en') return entry;
  const tr = BESTIARY_EN[entry.id];
  return tr ? { ...entry, ...tr } : entry;
}

const STAGE_TITLES_EN = [
  'Slime Moss Ruins',
  'Goblin War Encampment',
  'Black Iron Cathedral',
  'Web & Bat Crypt',
  'Siren Abyssal Trench',
  'Jade Serpent Temple',
  'Lizar Magma Crater',
  'Granite Titan Hall',
  'Dragon Fire Caldera',
  'Celestial Throne of GOD',
];

const STAGE_BGM_EN = [
  'Slime Moss Ruins (Stage 1)',
  'Goblin War Drums (Stage 2)',
  'Iron Cathedral Organ (Stage 3)',
  'Dark Web Crypt (Stage 4)',
  'Siren Trench Chant (Stage 5)',
  'Serpent Temple Flute (Stage 6)',
  'Lizar Crater Rumble (Stage 7)',
  'Golem Monolith Echo (Stage 8)',
  'Dragon Caldera Fury (Stage 9)',
  'Throne of GOD Symphony (Stage 10)',
];

const WEATHER_EN: Record<StageWeatherType, string> = {
  violet_embers: 'Cathedral Falling Embers',
  ash_mist: 'Obsidian Ash Mist',
  spectral_fog: 'Silver Spectral Fog',
  amethyst_rain: 'Amethyst Crystal Rain',
  abyssal_storm: 'Abyssal Ember Storm',
};

export function getLocalizedStageTitle(stage: number, language: LanguageCode = 'id'): string {
  const idx = Math.max(0, Math.min(STAGE_TITLES.length - 1, Math.floor(stage) - 1));
  return language === 'en' ? STAGE_TITLES_EN[idx] : STAGE_TITLES[idx];
}

export function getLocalizedStageBgm(stage: number, language: LanguageCode = 'id'): string {
  const idx = Math.max(0, Math.min(STAGE_BGM_NAMES.length - 1, Math.floor(stage) - 1));
  return language === 'en' ? STAGE_BGM_EN[idx] : STAGE_BGM_NAMES[idx];
}

export function getLocalizedStageWeather(stage: number, language: LanguageCode = 'id'): {
  type: StageWeatherType;
  label: string;
} {
  const base = getStageWeather(stage);
  if (language !== 'en') return base;
  return { ...base, label: WEATHER_EN[base.type] ?? base.label };
}

