import type {
  CharacterId,
  DailyQuestState,
  Keybindings,
  MobileButtonConfig,
  MobileControlButtonId,
  MobileControlsSettings,
  RunInventoryEntry,
  RunItemId,
  RunSubSkillEntry,
  SaveData,
  SavedDungeonRun,
  SubSkillId,
} from './types';

export const SAVE_STORAGE_KEY = 'velvera_abyssal_slasher_save_v1';
export const MOBILE_CONTROLS_STORAGE_KEY = 'velvera_mobile_controls_v1';

export const DEFAULT_KEYBINDINGS: Keybindings = {
  left: 'KeyA',
  right: 'KeyD',
  jump: 'KeyW',
  down: 'KeyS',
  attack: 'KeyJ',
  dash: 'KeyK',
  skill1: 'Digit1',
  skill2: 'Digit2',
  skill3: 'Digit3',
  interact: 'KeyF',
  inventory: 'KeyI',
};

export const ALL_MOBILE_BUTTON_IDS: MobileControlButtonId[] = [
  'left',
  'down',
  'right',
  'jump',
  'dash',
  'skill1',
  'skill2',
  'skill3',
  'interact',
];

export const DEFAULT_MOBILE_BUTTON_CONFIG: MobileButtonConfig = {
  offsetX: 0,
  offsetY: 0,
  scale: 1,
  opacity: 88,
};

export function createDefaultMobileButtons(
  baseOpacity = 88
): Record<MobileControlButtonId, MobileButtonConfig> {
  const op = Math.max(30, Math.min(100, Math.round(baseOpacity)));
  return {
    left: { offsetX: 0, offsetY: 0, scale: 1, opacity: op },
    down: { offsetX: 0, offsetY: 0, scale: 1, opacity: op },
    right: { offsetX: 0, offsetY: 0, scale: 1, opacity: op },
    jump: { offsetX: 0, offsetY: 0, scale: 1, opacity: op },
    dash: { offsetX: 0, offsetY: 0, scale: 1, opacity: op },
    skill1: { offsetX: 0, offsetY: 0, scale: 1, opacity: op },
    skill2: { offsetX: 0, offsetY: 0, scale: 1, opacity: op },
    skill3: { offsetX: 0, offsetY: 0, scale: 1, opacity: op },
    interact: { offsetX: 0, offsetY: 0, scale: 1, opacity: op },
  };
}

export const MOBILE_CONTROLS_LAYOUT_VERSION = 2;

export const DEFAULT_MOBILE_CONTROLS: MobileControlsSettings = {
  layoutVersion: MOBILE_CONTROLS_LAYOUT_VERSION,
  opacity: 88,
  dpadOffsetX: 0,
  dpadOffsetY: 0,
  actionOffsetX: 0,
  actionOffsetY: 0,
  skillsOffsetX: 0,
  skillsOffsetY: 0,
  buttons: createDefaultMobileButtons(88),
};

export function normalizeMobileControls(
  raw?: Partial<MobileControlsSettings> | null
): MobileControlsSettings {
  const globalOpacity = Math.max(30, Math.min(100, Math.round(raw?.opacity ?? 88)));
  const defaults = createDefaultMobileButtons(globalOpacity);
  const rawButtons = raw?.buttons as Partial<Record<MobileControlButtonId, Partial<MobileButtonConfig>>> | undefined;
  const rawVersion = typeof raw?.layoutVersion === 'number' ? raw.layoutVersion : 1;
  const shouldMigrateInteract = raw != null && rawVersion < MOBILE_CONTROLS_LAYOUT_VERSION;
  const buttons = { ...defaults };
  for (const id of ALL_MOBILE_BUTTON_IDS) {
    const entry = rawButtons?.[id];
    const resetInteractOffsets = id === 'interact' && shouldMigrateInteract;
    buttons[id] = {
      offsetX: resetInteractOffsets
        ? 0
        : Math.max(-440, Math.min(440, Math.round(entry?.offsetX ?? 0))),
      offsetY: resetInteractOffsets
        ? 0
        : Math.max(-360, Math.min(240, Math.round(entry?.offsetY ?? 0))),
      scale: Math.max(0.5, Math.min(2.0, Number((entry?.scale ?? 1).toFixed(2)))),
      opacity: Math.max(30, Math.min(100, Math.round(entry?.opacity ?? globalOpacity))),
    };
  }
  return {
    layoutVersion: MOBILE_CONTROLS_LAYOUT_VERSION,
    opacity: globalOpacity,
    dpadOffsetX: Math.max(-260, Math.min(260, Math.round(raw?.dpadOffsetX ?? 0))),
    dpadOffsetY: Math.max(-260, Math.min(260, Math.round(raw?.dpadOffsetY ?? 0))),
    actionOffsetX: Math.max(-260, Math.min(260, Math.round(raw?.actionOffsetX ?? 0))),
    actionOffsetY: Math.max(-260, Math.min(260, Math.round(raw?.actionOffsetY ?? 0))),
    skillsOffsetX: Math.max(-260, Math.min(260, Math.round(raw?.skillsOffsetX ?? 0))),
    skillsOffsetY: Math.max(-260, Math.min(260, Math.round(raw?.skillsOffsetY ?? 0))),
    buttons,
  };
}

export function formatKeyCodeLabel(code: string): string {
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code === 'Space') return 'SPACE';
  if (code === 'ArrowLeft') return '◀';
  if (code === 'ArrowRight') return '▶';
  if (code === 'ArrowUp') return '▲';
  if (code === 'ArrowDown') return '▼';
  if (code === 'ShiftLeft' || code === 'ShiftRight') return 'SHIFT';
  return code.toUpperCase();
}

export function getTodayDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createInitialDailyQuestsState(todayKey: string = getTodayDateKey()): DailyQuestState {
  return {
    dateKey: todayKey,
    progress: {
      kills: 0,
      stagesCleared: 0,
      pulls: 0,
      chestsOpened: 0,
    },
    claimedIds: [],
  };
}

export function isCharacterUnlocked(
  save: Pick<
    SaveData,
    'lunaUnlocked' | 'velveraUnlocked' | 'lyraUnlocked' | 'witchUnlocked' | 'lyriaUnlocked' | 'renUnlocked'
  >,
  id: CharacterId
): boolean {
  if (id === 'luna') return Boolean(save.lunaUnlocked);
  if (id === 'lyra') return Boolean(save.lyraUnlocked);
  if (id === 'witch') return Boolean(save.witchUnlocked);
  if (id === 'lyria') return Boolean(save.lyriaUnlocked);
  if (id === 'ren') return Boolean(save.renUnlocked);
  return save.velveraUnlocked ?? true;
}

export function getCharacterLevel(
  save: Pick<SaveData, 'selectedCharacter' | 'characterLevel' | 'characterLevels'>,
  id: CharacterId = save.selectedCharacter
): number {
  const perChar = save.characterLevels?.[id];
  if (typeof perChar === 'number' && Number.isFinite(perChar) && perChar >= 1) {
    return Math.floor(perChar);
  }
  if (id === save.selectedCharacter) {
    return Math.max(1, Math.floor(save.characterLevel ?? 1));
  }
  return 1;
}

export function sanitizeSavedDungeonRun(raw: unknown): SavedDungeonRun | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<SavedDungeonRun>;
  const stage = Math.floor(Number(r.stage));
  const subStage = Math.floor(Number(r.subStage));
  const hp = Number(r.hp);
  if (!Number.isFinite(stage) || stage < 1 || stage > 10) return null;
  if (!Number.isFinite(subStage) || subStage < 1 || subStage > 5) return null;
  if (!Number.isFinite(hp) || hp <= 0) return null;

  const mp = Math.max(0, Number(r.mp ?? 0) || 0);
  const characterId: CharacterId =
    r.characterId === 'luna' ||
    r.characterId === 'velvera' ||
    r.characterId === 'lyra' ||
    r.characterId === 'witch' ||
    r.characterId === 'lyria' ||
    r.characterId === 'ren'
      ? r.characterId
      : 'velvera';

  const runSubSkills: RunSubSkillEntry[] = Array.isArray(r.runSubSkills)
    ? r.runSubSkills
        .filter(
          (entry): entry is RunSubSkillEntry =>
            Boolean(entry && typeof entry.id === 'string' && Number(entry.level) >= 1)
        )
        .slice(0, 4)
        .map((entry) => ({
          id: entry.id as SubSkillId,
          level: Math.max(1, Math.min(3, Math.floor(Number(entry.level) || 1))),
        }))
    : [];

  const runInventory: RunInventoryEntry[] = Array.isArray(r.runInventory)
    ? r.runInventory
        .filter(
          (entry): entry is RunInventoryEntry =>
            Boolean(entry && typeof entry.id === 'string' && typeof entry.uid === 'string')
        )
        .slice(0, 5)
        .map((entry) => ({
          uid: entry.uid,
          id: entry.id as RunItemId,
          level: Math.max(1, Math.min(3, Math.floor(Number(entry.level) || 1))),
        }))
    : [];

  const tb = r.runTempBuffs;
  return {
    stage,
    subStage,
    characterId,
    hp: Math.round(hp),
    mp: Math.round(mp),
    score: Math.max(0, Math.round(Number(r.score ?? 0) || 0)),
    kills: Math.max(0, Math.floor(Number(r.kills ?? 0) || 0)),
    elapsedSec: Math.max(0, Number(r.elapsedSec ?? 0) || 0),
    silver: Math.max(0, Math.round(Number(r.silver ?? 0) || 0)),
    gemsEarned: Math.max(0, Math.round(Number(r.gemsEarned ?? 0) || 0)),
    goldEarned: Math.max(0, Math.round(Number(r.goldEarned ?? 0) || 0)),
    shardsEarned: Math.max(0, Math.round(Number(r.shardsEarned ?? 0) || 0)),
    essenceEarned: Math.max(0, Math.round(Number(r.essenceEarned ?? 0) || 0)),
    runSubSkills,
    runInventory,
    runTempBuffs: {
      atkPct: Math.max(0, Number(tb?.atkPct ?? 0) || 0),
      speedPct: Math.max(0, Number(tb?.speedPct ?? 0) || 0),
      critPct: Math.max(0, Number(tb?.critPct ?? 0) || 0),
      maxHpFlat: Math.max(0, Number(tb?.maxHpFlat ?? 0) || 0),
    },
    savedAt: Math.max(0, Math.round(Number(r.savedAt ?? Date.now()) || Date.now())),
  };
}

export function saveActiveRunToSaveData(
  save: SaveData,
  snapshot: SavedDungeonRun | null
): SaveData {
  const sanitized = sanitizeSavedDungeonRun(snapshot);
  if (!sanitized) return save;
  return {
    ...save,
    savedDungeonRun: sanitized,
  };
}

export function clearSavedDungeonRun(save: SaveData): SaveData {
  if (!save.savedDungeonRun) return save;
  return {
    ...save,
    savedDungeonRun: null,
  };
}

export function createInitialSaveData(): SaveData {
  const todayKey = getTodayDateKey();
  return {
    gems: 2400,
    gold: 600,
    forgeShards: 18,
    skillEssence: 35,
    selectedCharacter: 'velvera',
    lunaUnlocked: false,
    lunaAwakening: 0,
    velveraUnlocked: true,
    velveraAwakening: 0,
    lyraUnlocked: false,
    lyraAwakening: 0,
    witchUnlocked: false,
    witchAwakening: 0,
    lyriaUnlocked: false,
    lyriaAwakening: 0,
    renUnlocked: false,
    renAwakening: 0,
    pityCount: 0,
    totalPulls: 0,
    pullHistory: [],
    lunaWeapon: {
      style: 'umbral_crescent_scythe',
      forgeLevel: 0,
    },
    unlockedLunaWeapons: ['umbral_crescent_scythe'],
    weapon: {
      style: 'abyss_fang',
      aura: 'violet_abyss',
      enchant: 'crit_edge',
      forgeLevel: 0,
    },
    unlockedBladeStyles: ['abyss_fang'],
    lyraWeapon: {
      style: 'iron_knuckle',
      forgeLevel: 0,
    },
    unlockedLyraWeapons: ['iron_knuckle'],
    witchWeapon: {
      style: 'raven_gnarled_staff',
      forgeLevel: 0,
    },
    unlockedWitchWeapons: ['raven_gnarled_staff'],
    lyriaWeapon: {
      style: 'abyssal_codex',
      forgeLevel: 0,
    },
    unlockedLyriaWeapons: ['abyssal_codex'],
    renWeapon: {
      style: 'ember_obsidian_katana',
      forgeLevel: 0,
    },
    unlockedRenWeapons: ['ember_obsidian_katana'],
    lunaEquippedSkills: ['luna_soul_harvest', 'luna_umbral_rush', 'luna_lunar_eclipse'],
    equippedSkills: ['void_tempest', 'phantom_blink', 'abyssal_crescent'],
    lyraEquippedSkills: ['lyra_fist_rush', 'lyra_cyclone_kick', 'lyra_aura_overdrive'],
    witchEquippedSkills: ['witch_raven_arcana', 'witch_starfall_meteor', 'witch_void_vortex'],
    lyriaEquippedSkills: ['lyria_abyssal_light', 'lyria_dash_spell', 'lyria_astral_vortex'],
    renEquippedSkills: ['ren_blink', 'ren_blink', 'ren_blink'],
    skillLevels: {
      luna_soul_harvest: 1,
      luna_umbral_rush: 1,
      luna_lunar_eclipse: 1,
      luna_phantom_scythe: 0,
      luna_abyssal_execution: 0,
      void_tempest: 1,
      phantom_blink: 1,
      abyssal_crescent: 1,
      demon_eclipse: 0,
      soul_rend: 0,
      lyra_fist_rush: 1,
      lyra_cyclone_kick: 1,
      lyra_aura_overdrive: 1,
      lyra_earthshaker_slam: 0,
      lyra_phoenix_uppercut: 0,
      witch_raven_arcana: 1,
      witch_starfall_meteor: 1,
      witch_void_vortex: 1,
      witch_arcane_lightning: 0,
      witch_chrono_nova: 0,
      lyria_abyssal_light: 1,
      lyria_dash_spell: 1,
      lyria_astral_vortex: 1,
      lyria_dark_tome: 0,
      lyria_divine_shield: 0,
      ren_blink: 1,
    },
    passiveLevels: {
      demon_vigor: 0,
      twin_precision: 0,
      abyss_haste: 0,
      shadow_leech: 0,
      horn_resonance: 0,
      fatal_surge: 0,
    },
    dailyLogin: {
      claimedDays: [],
      lastClaimDate: null,
    },
    dailyQuests: createInitialDailyQuestsState(todayKey),
    seenEventIds: [],
    claimedEventRewardIds: [],
    characterLevel: 1,
    characterLevels: {
      luna: 1,
      velvera: 1,
      lyra: 1,
      witch: 1,
      lyria: 1,
      ren: 1,
    },
    bestiaryKills: {
      goblin: 0,
      skeleton: 0,
      kelalawar: 0,
      zombie_knight: 0,
      crypt_stalker: 0,
      rift_hound: 0,
      cinder_marksman: 0,
      nightshade_archer: 0,
      spore_spitter: 0,
      hex_weaver: 0,
      pyre_channeler: 0,
      abyssal_bomber: 0,
      goblin_sapper: 0,
      blight_grenadier: 0,
      crimson_cultist: 0,
      mana_leech: 0,
    },
    claimedBestiaryIds: [],
    highestStage: 1,
    bestScore: 0,
    language: 'id',
    showDamageNumbers: true,
    showCombatText: true,
    audioSettings: {
      masterVolume: 80,
      bgmVolume: 70,
      sfxVolume: 85,
      muted: false,
    },
    mobileControls: normalizeMobileControls(DEFAULT_MOBILE_CONTROLS),
    keybindings: { ...DEFAULT_KEYBINDINGS },
    savedDungeonRun: null,
  };
}

export function hasExistingSaveData(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }
  try {
    return window.localStorage.getItem(SAVE_STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

export function loadSavedMobileControls(): MobileControlsSettings | null {
  if (typeof window === 'undefined' || !window.localStorage) {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(MOBILE_CONTROLS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<MobileControlsSettings>;
    return normalizeMobileControls(parsed);
  } catch {
    return null;
  }
}

export function persistMobileControls(controls: MobileControlsSettings): MobileControlsSettings {
  const normalized = normalizeMobileControls(controls);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(MOBILE_CONTROLS_STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // Ignore storage quota errors
    }
  }
  return normalized;
}

export function resetMobileControlsStorage(): MobileControlsSettings {
  const defaults = normalizeMobileControls(DEFAULT_MOBILE_CONTROLS);
  persistMobileControls(defaults);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const rawSave = window.localStorage.getItem(SAVE_STORAGE_KEY);
      if (rawSave) {
        const parsed = JSON.parse(rawSave) as Partial<SaveData>;
        parsed.mobileControls = defaults;
        window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(parsed));
      }
    } catch {
      // Ignore storage parse/quota errors
    }
  }
  return defaults;
}

export function resetSaveData(): SaveData {
  const preservedMobileControls = loadSavedMobileControls();
  const fresh = createInitialSaveData();
  if (preservedMobileControls) {
    fresh.mobileControls = preservedMobileControls;
  }
  persistSaveData(fresh);
  return fresh;
}

export function loadSaveData(): SaveData {
  const fallback = createInitialSaveData();
  const savedControls = loadSavedMobileControls();
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) {
      return savedControls ? { ...fallback, mobileControls: savedControls } : fallback;
    }
    const parsed = JSON.parse(raw) as Partial<SaveData>;

    const unlocks = {
      lunaUnlocked: Boolean(parsed.lunaUnlocked),
      velveraUnlocked: parsed.velveraUnlocked ?? true,
      lyraUnlocked: Boolean(parsed.lyraUnlocked),
      witchUnlocked: Boolean(parsed.witchUnlocked),
      lyriaUnlocked: Boolean(parsed.lyriaUnlocked),
      renUnlocked: Boolean(parsed.renUnlocked),
    };

    const candidateChar: CharacterId =
      parsed.selectedCharacter === 'luna'
        ? 'luna'
        : parsed.selectedCharacter === 'witch'
          ? 'witch'
          : parsed.selectedCharacter === 'lyra'
            ? 'lyra'
            : parsed.selectedCharacter === 'lyria'
              ? 'lyria'
              : parsed.selectedCharacter === 'ren'
                ? 'ren'
                : 'velvera';
    const selectedCharacter: CharacterId = isCharacterUnlocked(unlocks, candidateChar)
      ? candidateChar
      : 'velvera';

    const legacyLv = Math.max(1, Math.min(50, Math.floor(Number(parsed.characterLevel ?? 1) || 1)));
    const rawPerChar = parsed.characterLevels as Partial<Record<CharacterId, number>> | undefined;
    const characterLevels: Record<CharacterId, number> = {
      luna: Math.max(1, Math.min(50, Math.floor(Number(rawPerChar?.luna ?? (selectedCharacter === 'luna' ? legacyLv : 1)) || 1))),
      velvera: Math.max(1, Math.min(50, Math.floor(Number(rawPerChar?.velvera ?? (selectedCharacter === 'velvera' ? legacyLv : 1)) || 1))),
      lyra: Math.max(1, Math.min(50, Math.floor(Number(rawPerChar?.lyra ?? (selectedCharacter === 'lyra' ? legacyLv : 1)) || 1))),
      witch: Math.max(1, Math.min(50, Math.floor(Number(rawPerChar?.witch ?? (selectedCharacter === 'witch' ? legacyLv : 1)) || 1))),
      lyria: Math.max(1, Math.min(50, Math.floor(Number(rawPerChar?.lyria ?? (selectedCharacter === 'lyria' ? legacyLv : 1)) || 1))),
      ren: Math.max(1, Math.min(50, Math.floor(Number(rawPerChar?.ren ?? (selectedCharacter === 'ren' ? legacyLv : 1)) || 1))),
    };

    const todayKey = getTodayDateKey();
    const parsedQuests = parsed.dailyQuests;
    const dailyQuests: DailyQuestState =
      parsedQuests && parsedQuests.dateKey === todayKey
        ? {
            dateKey: todayKey,
            progress: {
              kills: Math.max(0, Number(parsedQuests.progress?.kills ?? 0)),
              stagesCleared: Math.max(0, Number(parsedQuests.progress?.stagesCleared ?? 0)),
              pulls: Math.max(0, Number(parsedQuests.progress?.pulls ?? 0)),
              chestsOpened: Math.max(0, Number(parsedQuests.progress?.chestsOpened ?? 0)),
            },
            claimedIds: Array.isArray(parsedQuests.claimedIds) ? parsedQuests.claimedIds : [],
          }
        : createInitialDailyQuestsState(todayKey);

    return {
      ...fallback,
      ...parsed,
      ...unlocks,
      selectedCharacter,
      characterLevels,
      characterLevel: characterLevels[selectedCharacter],
      language: parsed.language === 'en' ? 'en' : 'id',
      showDamageNumbers: parsed.showDamageNumbers ?? true,
      showCombatText: parsed.showCombatText ?? true,
      lunaWeapon: { ...fallback.lunaWeapon, ...(parsed.lunaWeapon ?? {}) },
      weapon: { ...fallback.weapon, ...(parsed.weapon ?? {}) },
      lyraWeapon: { ...fallback.lyraWeapon, ...(parsed.lyraWeapon ?? {}) },
      witchWeapon: { ...fallback.witchWeapon, ...(parsed.witchWeapon ?? {}) },
      lyriaWeapon: { ...fallback.lyriaWeapon, ...(parsed.lyriaWeapon ?? {}) },
      renWeapon: { ...fallback.renWeapon, ...(parsed.renWeapon ?? {}) },
      skillLevels: { ...fallback.skillLevels, ...(parsed.skillLevels ?? {}) },
      passiveLevels: { ...fallback.passiveLevels, ...(parsed.passiveLevels ?? {}) },
      dailyLogin: { ...fallback.dailyLogin, ...(parsed.dailyLogin ?? {}) },
      dailyQuests,
      bestiaryKills: { ...fallback.bestiaryKills, ...(parsed.bestiaryKills ?? {}) },
      audioSettings: { ...fallback.audioSettings, ...(parsed.audioSettings ?? {}) },
      mobileControls: normalizeMobileControls(parsed.mobileControls ?? savedControls),
      keybindings: { ...DEFAULT_KEYBINDINGS, ...(parsed.keybindings ?? {}) },
      claimedBestiaryIds: Array.isArray(parsed.claimedBestiaryIds)
        ? parsed.claimedBestiaryIds
        : [],
      pullHistory: Array.isArray(parsed.pullHistory) ? parsed.pullHistory : [],
      unlockedLunaWeapons: Array.isArray(parsed.unlockedLunaWeapons)
        ? parsed.unlockedLunaWeapons
        : fallback.unlockedLunaWeapons,
      unlockedBladeStyles: Array.isArray(parsed.unlockedBladeStyles)
        ? parsed.unlockedBladeStyles
        : fallback.unlockedBladeStyles,
      unlockedLyraWeapons: Array.isArray(parsed.unlockedLyraWeapons)
        ? parsed.unlockedLyraWeapons
        : fallback.unlockedLyraWeapons,
      unlockedWitchWeapons: Array.isArray(parsed.unlockedWitchWeapons)
        ? parsed.unlockedWitchWeapons
        : fallback.unlockedWitchWeapons,
      unlockedLyriaWeapons: Array.isArray(parsed.unlockedLyriaWeapons)
        ? parsed.unlockedLyriaWeapons
        : fallback.unlockedLyriaWeapons,
      unlockedRenWeapons: Array.isArray(parsed.unlockedRenWeapons)
        ? parsed.unlockedRenWeapons
        : fallback.unlockedRenWeapons,
      lunaEquippedSkills:
        Array.isArray(parsed.lunaEquippedSkills) && parsed.lunaEquippedSkills.length === 3
          ? (parsed.lunaEquippedSkills as SaveData['lunaEquippedSkills'])
          : fallback.lunaEquippedSkills,
      equippedSkills:
        Array.isArray(parsed.equippedSkills) && parsed.equippedSkills.length === 3
          ? (parsed.equippedSkills as SaveData['equippedSkills'])
          : fallback.equippedSkills,
      lyraEquippedSkills:
        Array.isArray(parsed.lyraEquippedSkills) && parsed.lyraEquippedSkills.length === 3
          ? (parsed.lyraEquippedSkills as SaveData['lyraEquippedSkills'])
          : fallback.lyraEquippedSkills,
      witchEquippedSkills:
        Array.isArray(parsed.witchEquippedSkills) && parsed.witchEquippedSkills.length === 3
          ? (parsed.witchEquippedSkills as SaveData['witchEquippedSkills'])
          : fallback.witchEquippedSkills,
      lyriaEquippedSkills:
        Array.isArray(parsed.lyriaEquippedSkills) && parsed.lyriaEquippedSkills.length === 3
          ? (parsed.lyriaEquippedSkills as SaveData['lyriaEquippedSkills'])
          : fallback.lyriaEquippedSkills,
      renEquippedSkills: ['ren_blink', 'ren_blink', 'ren_blink'],
      seenEventIds: Array.isArray(parsed.seenEventIds) ? parsed.seenEventIds : [],
      claimedEventRewardIds: Array.isArray(parsed.claimedEventRewardIds)
        ? parsed.claimedEventRewardIds
        : [],
      savedDungeonRun: sanitizeSavedDungeonRun(parsed.savedDungeonRun),
    };
  } catch {
    return savedControls ? { ...fallback, mobileControls: savedControls } : fallback;
  }
}

export function persistSaveData(save: SaveData): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    // Ensure stage-only sub-skills are never accidentally saved
    const cleanSave = { ...save } as Record<string, unknown>;
    delete cleanSave.equippedSubSkills;
    delete cleanSave.subSkillLevels;
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(cleanSave));
    persistMobileControls(save.mobileControls);
  } catch {
    // Ignore storage quota errors
  }
}
