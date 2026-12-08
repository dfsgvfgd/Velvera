import { createInitialStoryProgress, sanitizeStoryProgress } from './story';
import type {
  CharacterId,
  DailyQuestState,
  Keybindings,
  MobileButtonConfig,
  MobileControlButtonId,
  MobileControlsSettings,
  RenSkinId,
  RunBuffId,
  RunDebuffId,
  RunInventoryEntry,
  RunItemId,
  RunSubSkillEntry,
  SaveData,
  SavedDungeonRun,
  SubSkillId,
} from './types';

export function normalizeRenSkinId(raw: unknown): RenSkinId {
  if (raw === 'crimson_ronin' || raw === 'astral' || raw === 'wraith') {
    return raw;
  }
  return 'default';
}

const VALID_RUN_BUFF_IDS = new Set<string>([
  'attack_surge',
  'crit_edge',
  'crit_severance',
  'swift_tempo',
  'haste_stride',
  'arcane_conduit',
  'vital_ward',
  'soul_siphon',
  'bounty_pact',
]);

const VALID_RUN_DEBUFF_IDS = new Set<string>([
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
]);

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

function safeFiniteInt(val: unknown, fallback: number, min: number, max: number): number {
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function safeFiniteFloat(val: unknown, fallback: number, min: number, max: number): number {
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export function normalizeMobileControls(
  raw?: Partial<MobileControlsSettings> | null
): MobileControlsSettings {
  const globalOpacity = safeFiniteInt(raw?.opacity, 88, 30, 100);
  const defaults = createDefaultMobileButtons(globalOpacity);
  const rawButtons =
    raw?.buttons && typeof raw.buttons === 'object'
      ? (raw.buttons as Partial<Record<MobileControlButtonId, Partial<MobileButtonConfig>>>)
      : undefined;
  const rawVersion = typeof raw?.layoutVersion === 'number' && Number.isFinite(raw.layoutVersion) ? raw.layoutVersion : 1;
  const shouldMigrateInteract = raw != null && rawVersion < MOBILE_CONTROLS_LAYOUT_VERSION;
  const buttons = { ...defaults };
  for (const id of ALL_MOBILE_BUTTON_IDS) {
    const entry = rawButtons?.[id];
    const resetInteractOffsets = id === 'interact' && shouldMigrateInteract;
    buttons[id] = {
      offsetX: resetInteractOffsets
        ? 0
        : safeFiniteInt(entry?.offsetX, 0, -440, 440),
      offsetY: resetInteractOffsets
        ? 0
        : safeFiniteInt(entry?.offsetY, 0, -360, 240),
      scale: Number(safeFiniteFloat(entry?.scale, 1, 0.5, 2.0).toFixed(2)),
      opacity: safeFiniteInt(entry?.opacity, globalOpacity, 30, 100),
    };
  }
  return {
    layoutVersion: MOBILE_CONTROLS_LAYOUT_VERSION,
    opacity: globalOpacity,
    dpadOffsetX: safeFiniteInt(raw?.dpadOffsetX, 0, -260, 260),
    dpadOffsetY: safeFiniteInt(raw?.dpadOffsetY, 0, -260, 260),
    actionOffsetX: safeFiniteInt(raw?.actionOffsetX, 0, -260, 260),
    actionOffsetY: safeFiniteInt(raw?.actionOffsetY, 0, -260, 260),
    skillsOffsetX: safeFiniteInt(raw?.skillsOffsetX, 0, -260, 260),
    skillsOffsetY: safeFiniteInt(raw?.skillsOffsetY, 0, -260, 260),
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

export function createInitialGemsAdsState(
  todayKey: string = getTodayDateKey()
): NonNullable<SaveData['gemsAds']> {
  return {
    dateKey: todayKey,
    watchedToday: 0,
  };
}

export const ALL_CHARACTER_IDS: readonly CharacterId[] = [
  'velvera',
  'luna',
  'lyra',
  'witch',
  'lyria',
  'ren',
];

export function normalizeCharacterId(id: unknown, fallback: CharacterId = 'velvera'): CharacterId {
  if (
    id === 'velvera' ||
    id === 'luna' ||
    id === 'lyra' ||
    id === 'witch' ||
    id === 'lyria' ||
    id === 'ren'
  ) {
    return id;
  }
  return fallback;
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
  return Boolean(save.velveraUnlocked ?? true);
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

  const isRen = characterId === 'ren';

  const runSubSkills: RunSubSkillEntry[] =
    !isRen && Array.isArray(r.runSubSkills)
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

  const runInventory: RunInventoryEntry[] =
    !isRen && Array.isArray(r.runInventory)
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

  const runBuffIds: RunBuffId[] = Array.isArray(r.runBuffIds)
    ? r.runBuffIds.filter((id): id is RunBuffId => typeof id === 'string' && VALID_RUN_BUFF_IDS.has(id)).slice(0, 40)
    : [];
  const runDebuffIds: RunDebuffId[] = Array.isArray(r.runDebuffIds)
    ? r.runDebuffIds.filter((id): id is RunDebuffId => typeof id === 'string' && VALID_RUN_DEBUFF_IDS.has(id)).slice(0, 40)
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
    runBuffIds,
    runDebuffIds,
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

export function createInitialSaveData(starterCharacter: CharacterId = 'velvera'): SaveData {
  const starter = normalizeCharacterId(starterCharacter, 'velvera');
  const todayKey = getTodayDateKey();
  return {
    gems: 2400,
    gold: 600,
    forgeShards: 18,
    skillEssence: 35,
    selectedCharacter: starter,
    lunaUnlocked: starter === 'luna',
    lunaAwakening: 0,
    velveraUnlocked: starter === 'velvera',
    velveraAwakening: 0,
    lyraUnlocked: starter === 'lyra',
    lyraAwakening: 0,
    witchUnlocked: starter === 'witch',
    witchAwakening: 0,
    lyriaUnlocked: starter === 'lyria',
    lyriaAwakening: 0,
    renUnlocked: starter === 'ren',
    renAwakening: 0,
    pityCount: 0,
    totalPulls: 0,
    pullHistory: [],
    ownedGachaRunes: [],
    gachaRuneCounts: {},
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
    renSkin: 'default',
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
    gemsAds: createInitialGemsAdsState(todayKey),
    claimedAchievementIds: [],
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
    storyProgress: createInitialStoryProgress(),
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

export function resetSaveData(starterCharacter: CharacterId = 'velvera'): SaveData {
  const preservedMobileControls = loadSavedMobileControls();
  const fresh = createInitialSaveData(starterCharacter);
  if (preservedMobileControls) {
    fresh.mobileControls = preservedMobileControls;
  }
  persistSaveData(fresh);
  return fresh;
}

function safeRecordObject<T extends object>(raw: unknown, fallback: T): T {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...fallback };
  }
  const out: Record<string, unknown> = { ...(fallback as unknown as Record<string, unknown>) };
  for (const [k, defVal] of Object.entries(fallback as Record<string, unknown>)) {
    const candidate = (raw as Record<string, unknown>)[k];
    if (typeof defVal === 'number') {
      const n = typeof candidate === 'number' ? candidate : Number(candidate);
      out[k] = Number.isFinite(n) ? n : defVal;
    } else if (typeof defVal === 'boolean') {
      out[k] = typeof candidate === 'boolean' ? candidate : defVal;
    } else if (typeof defVal === 'string') {
      out[k] = typeof candidate === 'string' && candidate.length > 0 ? candidate : defVal;
    } else if (Array.isArray(defVal)) {
      out[k] = Array.isArray(candidate) ? candidate : defVal;
    } else if (candidate !== undefined && candidate !== null) {
      out[k] = candidate;
    }
  }
  return out as T;
}

function safeStringList<T extends string>(raw: unknown, fallback: T[]): T[] {
  if (!Array.isArray(raw)) return [...fallback];
  const valid = raw.filter((v): v is T => typeof v === 'string' && v.length > 0);
  return valid;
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
    const rawParsed: unknown = JSON.parse(raw);
    if (!rawParsed || typeof rawParsed !== 'object' || Array.isArray(rawParsed)) {
      console.error('[storage] Invalid save payload shape; restoring safe defaults.');
      return savedControls ? { ...fallback, mobileControls: savedControls } : fallback;
    }
    const parsed = rawParsed as Partial<SaveData>;

    const unlocks = {
      lunaUnlocked: Boolean(parsed.lunaUnlocked),
      velveraUnlocked: typeof parsed.velveraUnlocked === 'boolean' ? parsed.velveraUnlocked : true,
      lyraUnlocked: Boolean(parsed.lyraUnlocked),
      witchUnlocked: Boolean(parsed.witchUnlocked),
      lyriaUnlocked: Boolean(parsed.lyriaUnlocked),
      renUnlocked: Boolean(parsed.renUnlocked),
    };
    const firstUnlocked = ALL_CHARACTER_IDS.find((id) => isCharacterUnlocked(unlocks, id));
    if (!firstUnlocked) {
      unlocks.velveraUnlocked = true;
    }

    const candidateChar: CharacterId = normalizeCharacterId(parsed.selectedCharacter, firstUnlocked ?? 'velvera');
    const selectedCharacter: CharacterId = isCharacterUnlocked(unlocks, candidateChar)
      ? candidateChar
      : (firstUnlocked ?? 'velvera');

    const legacyLv = safeFiniteInt(parsed.characterLevel, 1, 1, 50);
    const rawPerChar =
      parsed.characterLevels && typeof parsed.characterLevels === 'object'
        ? (parsed.characterLevels as Partial<Record<CharacterId, number>>)
        : undefined;
    const characterLevels: Record<CharacterId, number> = {
      luna: safeFiniteInt(rawPerChar?.luna, selectedCharacter === 'luna' ? legacyLv : 1, 1, 50),
      velvera: safeFiniteInt(rawPerChar?.velvera, selectedCharacter === 'velvera' ? legacyLv : 1, 1, 50),
      lyra: safeFiniteInt(rawPerChar?.lyra, selectedCharacter === 'lyra' ? legacyLv : 1, 1, 50),
      witch: safeFiniteInt(rawPerChar?.witch, selectedCharacter === 'witch' ? legacyLv : 1, 1, 50),
      lyria: safeFiniteInt(rawPerChar?.lyria, selectedCharacter === 'lyria' ? legacyLv : 1, 1, 50),
      ren: safeFiniteInt(rawPerChar?.ren, selectedCharacter === 'ren' ? legacyLv : 1, 1, 50),
    };

    const todayKey = getTodayDateKey();
    const parsedQuests = parsed.dailyQuests;
    const dailyQuests: DailyQuestState =
      parsedQuests && typeof parsedQuests === 'object' && parsedQuests.dateKey === todayKey
        ? {
            dateKey: todayKey,
            progress: {
              kills: safeFiniteInt(parsedQuests.progress?.kills, 0, 0, 1_000_000),
              stagesCleared: safeFiniteInt(parsedQuests.progress?.stagesCleared, 0, 0, 1_000_000),
              pulls: safeFiniteInt(parsedQuests.progress?.pulls, 0, 0, 1_000_000),
              chestsOpened: safeFiniteInt(parsedQuests.progress?.chestsOpened, 0, 0, 1_000_000),
            },
            claimedIds: Array.isArray(parsedQuests.claimedIds)
              ? parsedQuests.claimedIds.filter((id): id is DailyQuestState['claimedIds'][number] => typeof id === 'string')
              : [],
          }
        : createInitialDailyQuestsState(todayKey);

    const parsedGemsAds = parsed.gemsAds;
    const gemsAds: NonNullable<SaveData['gemsAds']> =
      parsedGemsAds && typeof parsedGemsAds === 'object' && parsedGemsAds.dateKey === todayKey
        ? {
            dateKey: todayKey,
            watchedToday: safeFiniteInt(parsedGemsAds.watchedToday, 0, 0, 3),
          }
        : createInitialGemsAdsState(todayKey);

    const parsedAudio = safeRecordObject(parsed.audioSettings, fallback.audioSettings);
    const audioSettings = {
      masterVolume: safeFiniteInt(parsedAudio.masterVolume, fallback.audioSettings.masterVolume, 0, 100),
      bgmVolume: safeFiniteInt(parsedAudio.bgmVolume, fallback.audioSettings.bgmVolume, 0, 100),
      sfxVolume: safeFiniteInt(parsedAudio.sfxVolume, fallback.audioSettings.sfxVolume, 0, 100),
      muted: Boolean(parsedAudio.muted),
    };

    const rawRuneCounts =
      parsed.gachaRuneCounts && typeof parsed.gachaRuneCounts === 'object' && !Array.isArray(parsed.gachaRuneCounts)
        ? (parsed.gachaRuneCounts as Record<string, unknown>)
        : {};
    const gachaRuneCounts: Record<string, number> = {};
    for (const [k, v] of Object.entries(rawRuneCounts)) {
      const count = safeFiniteInt(v, 0, 0, 999999);
      if (count > 0) gachaRuneCounts[k] = count;
    }

    const ownedGachaRunes = Array.from(
      new Set([
        ...safeStringList(parsed.ownedGachaRunes, []),
        ...Object.keys(gachaRuneCounts),
      ])
    );

    const sanitizedPullHistory = Array.isArray(parsed.pullHistory)
      ? parsed.pullHistory.filter(
          (rec) =>
            rec &&
            typeof rec === 'object' &&
            typeof rec.id === 'string' &&
            typeof rec.name === 'string' &&
            (rec.rarity === 'SSR' || rec.rarity === 'SR' || rec.rarity === 'R')
        )
      : [];

    const ensureWeaponList = <T extends string>(rawArr: unknown, fallbackArr: T[]): T[] => {
      const list = safeStringList<T>(rawArr, fallbackArr);
      return list.length > 0 ? list : [...fallbackArr];
    };

    const ensureEquippedTriple = (
      rawArr: unknown,
      fallbackTriple: SaveData['equippedSkills']
    ): SaveData['equippedSkills'] => {
      if (
        Array.isArray(rawArr) &&
        rawArr.length === 3 &&
        rawArr.every((s) => typeof s === 'string' && s.length > 0)
      ) {
        return rawArr as SaveData['equippedSkills'];
      }
      return [...fallbackTriple] as SaveData['equippedSkills'];
    };

    const rawDailyLogin =
      parsed.dailyLogin && typeof parsed.dailyLogin === 'object' ? parsed.dailyLogin : null;

    return {
      ...fallback,
      gems: safeFiniteInt(parsed.gems, fallback.gems, 0, 999_999_999),
      gold: safeFiniteInt(parsed.gold, fallback.gold, 0, 999_999_999),
      forgeShards: safeFiniteInt(parsed.forgeShards, fallback.forgeShards, 0, 999_999_999),
      skillEssence: safeFiniteInt(parsed.skillEssence, fallback.skillEssence, 0, 999_999_999),
      pityCount: safeFiniteInt(parsed.pityCount, 0, 0, 80),
      totalPulls: safeFiniteInt(parsed.totalPulls, 0, 0, 999_999_999),
      lunaAwakening: safeFiniteInt(parsed.lunaAwakening, 0, 0, 6),
      velveraAwakening: safeFiniteInt(parsed.velveraAwakening, 0, 0, 6),
      lyraAwakening: safeFiniteInt(parsed.lyraAwakening, 0, 0, 6),
      witchAwakening: safeFiniteInt(parsed.witchAwakening, 0, 0, 6),
      lyriaAwakening: safeFiniteInt(parsed.lyriaAwakening, 0, 0, 6),
      renAwakening: safeFiniteInt(parsed.renAwakening, 0, 0, 6),
      highestStage: safeFiniteInt(parsed.highestStage, 1, 1, 10),
      bestScore: safeFiniteInt(parsed.bestScore, 0, 0, 999_999_999),
      ...unlocks,
      selectedCharacter,
      characterLevels,
      characterLevel: characterLevels[selectedCharacter],
      language: parsed.language === 'en' ? 'en' : 'id',
      showDamageNumbers: typeof parsed.showDamageNumbers === 'boolean' ? parsed.showDamageNumbers : true,
      showCombatText: typeof parsed.showCombatText === 'boolean' ? parsed.showCombatText : true,
      lunaWeapon: safeRecordObject(parsed.lunaWeapon, fallback.lunaWeapon),
      weapon: safeRecordObject(parsed.weapon, fallback.weapon),
      lyraWeapon: safeRecordObject(parsed.lyraWeapon, fallback.lyraWeapon),
      witchWeapon: safeRecordObject(parsed.witchWeapon, fallback.witchWeapon),
      lyriaWeapon: safeRecordObject(parsed.lyriaWeapon, fallback.lyriaWeapon),
      renWeapon: safeRecordObject(parsed.renWeapon, fallback.renWeapon),
      skillLevels: safeRecordObject(parsed.skillLevels, fallback.skillLevels),
      passiveLevels: safeRecordObject(parsed.passiveLevels, fallback.passiveLevels),
      dailyLogin: {
        claimedDays: Array.isArray(rawDailyLogin?.claimedDays)
          ? rawDailyLogin.claimedDays.filter((d): d is number => typeof d === 'number' && Number.isFinite(d))
          : [],
        lastClaimDate:
          typeof rawDailyLogin?.lastClaimDate === 'string' ? rawDailyLogin.lastClaimDate : null,
      },
      dailyQuests,
      gemsAds,
      claimedAchievementIds: Array.from(
        new Set(
          safeStringList(parsed.claimedAchievementIds, []).filter((id) =>
            [
              'ach_first_blood',
              'ach_abyss_slayer',
              'ach_dungeon_explorer',
              'ach_abyss_conqueror',
              'ach_high_score',
              'ach_astral_summoner',
              'ach_hero_collector',
              'ach_master_forger',
            ].includes(id)
          )
        )
      ),
      bestiaryKills: safeRecordObject(parsed.bestiaryKills, fallback.bestiaryKills),
      audioSettings,
      mobileControls: normalizeMobileControls(parsed.mobileControls ?? savedControls),
      keybindings: safeRecordObject(parsed.keybindings, DEFAULT_KEYBINDINGS),
      claimedBestiaryIds: safeStringList(parsed.claimedBestiaryIds, []),
      pullHistory: sanitizedPullHistory,
      ownedGachaRunes,
      gachaRuneCounts,
      unlockedLunaWeapons: ensureWeaponList(parsed.unlockedLunaWeapons, fallback.unlockedLunaWeapons),
      unlockedBladeStyles: ensureWeaponList(parsed.unlockedBladeStyles, fallback.unlockedBladeStyles),
      unlockedLyraWeapons: ensureWeaponList(parsed.unlockedLyraWeapons, fallback.unlockedLyraWeapons),
      unlockedWitchWeapons: ensureWeaponList(parsed.unlockedWitchWeapons, fallback.unlockedWitchWeapons),
      unlockedLyriaWeapons: ensureWeaponList(parsed.unlockedLyriaWeapons, fallback.unlockedLyriaWeapons),
      unlockedRenWeapons: ensureWeaponList(parsed.unlockedRenWeapons, fallback.unlockedRenWeapons),
      renSkin: normalizeRenSkinId(parsed.renSkin),
      lunaEquippedSkills: ensureEquippedTriple(parsed.lunaEquippedSkills, fallback.lunaEquippedSkills),
      equippedSkills: ensureEquippedTriple(parsed.equippedSkills, fallback.equippedSkills),
      lyraEquippedSkills: ensureEquippedTriple(parsed.lyraEquippedSkills, fallback.lyraEquippedSkills),
      witchEquippedSkills: ensureEquippedTriple(parsed.witchEquippedSkills, fallback.witchEquippedSkills),
      lyriaEquippedSkills: ensureEquippedTriple(parsed.lyriaEquippedSkills, fallback.lyriaEquippedSkills),
      renEquippedSkills: ['ren_blink', 'ren_blink', 'ren_blink'],
      seenEventIds: safeStringList(parsed.seenEventIds, []),
      claimedEventRewardIds: safeStringList(parsed.claimedEventRewardIds, []),
      savedDungeonRun: sanitizeSavedDungeonRun(parsed.savedDungeonRun),
      storyProgress: sanitizeStoryProgress(parsed.storyProgress),
    };
  } catch (err) {
    console.error('[storage] Failed to load SaveData cleanly; falling back to defaults:', err);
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
