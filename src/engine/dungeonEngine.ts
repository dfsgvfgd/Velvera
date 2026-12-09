import {
  aabbOverlap,
  applyAbyssalShieldMitigation,
  calculateSkillDamage,
  calculateSlashDamage,
  COMBAT_DAMAGE_SCALE,
  computeEnemyProjectileOrigin,
  computePlayerStats,
  computeRunModifierEffects,
  computeStraightProjectileVelocity,
  getBasicAttackComboMultiplier,
  type AggregatedRunModifierEffects,
  type DerivedPlayerStats,
} from '../game/combatMath';
import {
  COMBO_DECAY_WINDOW_SEC,
  computeComboTimerPct,
  createInitialComboChainState,
  getSubSkillVfxScale,
  isCriticalComboMilestone,
  recordSkillChain,
  tickComboChain,
  toComboChainHud,
  type ComboChainState,
} from '../game/comboChain';
import {
  getLobbyRoomProps,
  getLobbyRoomSpawnFacing,
  getLobbyRoomSpawnX,
  getLobbyRoomWidth,
  isExteriorLobbyRoom,
  LOBBY_EXTERIOR_W,
  LOBBY_GROUND_Y,
  LOBBY_H,
  LOBBY_MAIN_W,
  resolveLobbyBoundaryTransition,
  type LobbyPropConfig,
  type LobbyRoomEntryOptions,
} from '../game/lobbyLayout';
import {
  buildExteriorRoomAsset,
  buildKingdomCityAsset,
  type ExteriorBackdropAsset,
} from './exteriorBackdrop';
import {
  ACTIVE_SKILLS,
  addRunInventoryItem,
  advanceSubStage,
  BLADE_AURAS,
  BOSS_MAX_HP,
  computeBossBarState,
  computeItemSubSkillCombos,
  computeMonsterSilverDrop,
  computeRunItemBonuses,
  formatPctValue,
  generateCatMerchantOffers,
  generateRoomMonsters,
  getLocalizedStageWeather,
  getStageTheme,
  getStageWeather,
  getSubSkillScaledStats,
  getCharacterMovementProfile,
  getVelveraSkinTheme,
  getWeaponSkillVfxPalette,
  MAX_RUN_INVENTORY,
  MAX_RUN_SUB_SKILLS,
  MAX_SUB_SKILL_LEVEL,
  NORMAL_MONSTER_BASE_HP,
  removeRunInventoryItem,
  replaceRunSubSkill,
  rollDungeonChestOffer,
  rollSupplyChestCount,
  RUN_ITEMS,
  RUN_TEMP_BUFFS,
  shouldResetDummyMetrics,
  shouldSpawnCatMerchant,
  STAGE_BOSS_NAMES,
  SUB_SKILLS,
  LUNA_SCYTHE_STYLES,
  LYRA_WEAPON_STYLES,
  LYRIA_WEAPON_STYLES,
  REN_WEAPON_STYLES,
  WITCH_WEAPON_STYLES,
} from '../game/progression';
import {
  getStageLayout,
  getTerrainYFromSegments,
  type StageLayout,
  type StagePlatform,
} from '../game/stageLayouts';
import { formatKeyCodeLabel, getCharacterLevel } from '../game/storage';
import type {
  ActiveRunModifierEntry,
  ActiveSkillId,
  CatMerchantOffer,
  CharacterId,
  ChestChoiceOption,
  GameScreenState,
  HudSnapshot,
  ItemSynergyDef,
  LobbyInteractableKind,
  LobbyRoomId,
  MonsterType,
  RunBuffId,
  RunDebuffId,
  RunInventoryEntry,
  RunItemDef,
  RunItemId,
  RunSubSkillEntry,
  RunSummary,
  RunTempBuffId,
  SaveData,
  SavedDungeonRun,
  SubSkillId,
  VelveraSkinTheme,
} from '../game/types';
import {
  addDampedTrauma,
  computePixelScreenShake,
  computeTargetCameraY,
  computeViewportCameraFit,
} from '../game/cameraView';
import {
  clampCanvasBackingSize,
  computeLobbyTransitionAlpha,
  createFramePacingState,
  createIdleLobbyTransition,
  getDrawSourceSize,
  safeCreateOffscreenCanvas,
  safeDrawImage,
  safeDrawImageSliced,
  safeFinite,
  stepFramePacing,
  stepLobbyTransition,
  TARGET_RENDER_FPS,
  type FramePacingState,
  type LobbyTransitionState,
} from '../game/canvasSafety';
import { gameAudio, type BgmTrackId } from './audio';
import {
  preloadAllHeroSheetImages,
  REN_COMPACT_RUN_STRIDE_PX,
  REN_RUN_FRAME_COUNT,
  REN_RUN_KEYFRAMES_30FPS,
  REN_RUN_STRIDE_PX,
  resolveRenCompactRunFrame,
  resolveRenMoveFrame,
  subscribeHeroSheetAssetsReady,
} from './heroSheetAssets';
import {
  canInterruptRenBlink,
  computeRenBasicAtk8Timings,
  computeRenBasicAtkTimings,
  computeRenBlink8VisualX,
  computeRenBlinkVisualX,
  resolveRenBasicAtk8Frame,
  resolveRenBasicAtkCompactFrame,
  resolveRenBasicAtkFrame,
  resolveRenBlink8Frame,
  resolveRenBlinkCompactFrame,
  resolveRenBlinkFrame,
  subscribeRen24Ready,
} from './ren24Assets';
import { preloadLunaImages, subscribeLunaAssetsReady } from './lunaAssets';
import { subscribeMonsterAssetsReady } from './monsterAssets';
import {
  getVelveraTargetMoveSpeed,
  HERO_RUN_STRIDE_PX,
  preloadVelveraImages,
  resolveVelveraCompactRunFrame,
  resolveVelveraMoveFrame,
  subscribeVelveraAssetsReady,
  VELVERA_COMPACT_RUN_STRIDE_PX,
  VELVERA_RUN_FRAME_COUNT,
  VELVERA_RUN_KEYFRAMES_30FPS,
  VELVERA_RUN_STRIDE_PX,
} from './velveraAssets';
import { acquirePooledSlot, VisualPool, type PooledSlotCursor } from './particlePool';
import { drawWeaknessSightReticle, SkillVfxPool } from './skillVfx';
import {
  getChestSprite,
  getEnchantAltarSprite,
  getEnchantPortalSprite,
  getGachaStatueSprite,
  getLunaSprite,
  getLyraSprite,
  getLyriaSprite,
  getMonsterSprite,
  getOneEyedBatSprite,
  getOrangeChestSprite,
  getPortalSprite,
  getRenSprite,
  getTombSprite,
  getTrainingDummySprite,
  getVelveraSprite,
  getWeaponNpcSprite,
  getWhiteCatNpcSprite,
  getWhiteCloudPortalSprite,
  getWitchSprite,
  subscribeGachaStatueReady,
  type EnemyAnimPose,
  type VelveraAnimFrame,
} from './pixelSprites';

const VIEW_WORLD_W = 1280;
const VIEW_WORLD_H = 680;
const DEFAULT_WORLD_W = 3600;
const DEFAULT_WORLD_H = 920;
const GRAVITY = 1520;

function segmentIntersectsRect(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number
): boolean {
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const sx = x1 + (x2 - x1) * t;
    const sy = y1 + (y2 - y1) * t;
    if (sx >= rx && sx <= rx + rw && sy >= ry && sy <= ry + rh) {
      return true;
    }
  }
  return false;
}

interface EnemyEntity {
  id: number;
  kind: MonsterType | 'boss' | 'boss_bat';
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  atk: number;
  facing: 1 | -1;
  state: 'seek' | 'windup' | 'attack' | 'recover' | 'ko';
  stateTimer: number;
  attackCooldown: number;
  hitFlash: number;
  koTimer: number;
  // Elemental Status Effects
  burnTimer: number;
  burnDps: number;
  burnTickAcc: number;
  freezeTimer: number;
  freezeLockTimer: number;
  poisonTimer: number;
  poisonDps: number;
  poisonTickAcc: number;
  hoverPhase: number;
  hasToken: boolean;
  bossPattern: number;
  aimX: number;
  aimY: number;
  laserEndX: number;
  laserEndY: number;
  laserHitApplied: boolean;
  homePlatform: StagePlatform | null;
  bossTotalBars?: number;
}

interface BossDangerZone {
  active: boolean;
  id: number;
  x: number;
  y: number;
  radius: number;
  timer: number;
  duration: number;
  damage: number;
  color: string;
}

interface PlayerHazardZone {
  active: boolean;
  id: number;
  kind: 'fire_trap' | 'poison_cloud';
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  damage: number;
  isCrit: boolean;
  tickAcc: number;
  skillLevel?: number;
}

interface DelayedSkillEvent {
  active: boolean;
  delay: number;
  run: (() => void) | null;
}

interface ActiveVortexZone {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  life: number;
  tickAcc: number;
  damage: number;
  isCrit: boolean;
}

type LobbyProp = LobbyPropConfig;

interface ProjectileEntity {
  active: boolean;
  fromPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  isCrit: boolean;
  pierce: number;
  life: number;
  color: string;
  coreColor: string;
  kind:
    | 'crescent'
    | 'spear'
    | 'bone'
    | 'orb'
    | 'aura_fist'
    | 'fireball'
    | 'ice_arrow'
    | 'witch_bolt'
    | 'magic_wave'
    | 'kunai'
    | 'meteor'
    | 'bomb'
    | 'bolt'
    | 'spore'
    | 'hex';
  element?: 'burn' | 'freeze' | 'poison';
  skillLevel?: number;
  gravityScale?: number;
  blastRadius?: number;
  blastColor?: string;
  skinTheme?: VelveraSkinTheme;
  enemyKind?: MonsterType | 'boss';
}

interface ActiveBoomerang {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: 'out' | 'back';
  dist: number;
  maxDist: number;
  damage: number;
  isCrit: boolean;
  hitIds: Set<number>;
  color: string;
  coreColor: string;
  spin: number;
  skillLevel: number;
}

interface ActiveOrbitBlade {
  active: boolean;
  kind: 'shadow_blades' | 'razor_aura';
  life: number;
  maxLife: number;
  radius: number;
  damage: number;
  isCrit: boolean;
  tickAcc: number;
}

export interface EngineCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onChestReward: (stage: number) => void;
  onTombReward: (stage: number) => void;
  onStageDraftRequest: (nextStage: number, nextSubStage: number) => void;
  onMonsterKilled: (kind: MonsterType) => void;
  onSupplyChestLoot: (loot: { gold: number; shards: number; essence: number }) => void;
  onChestChoiceOffer?: (chestIndex: number, options: ChestChoiceOption[]) => void;
  onInventoryFullDrop?: (item: RunItemDef) => void;
  onOpenInventory?: () => void;
  onCatMerchantOpen?: () => void;
  onLobbyInteract: (kind: LobbyInteractableKind) => void;
  onRunEnd: (summary: RunSummary) => void;
  onPauseRequest: () => void;
}

interface WeatherParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  len: number;
  alpha: number;
  phase: number;
}

export class DungeonEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private baseSave: SaveData;
  private save: SaveData;
  private storyOverrideCharacter: CharacterId | null = null;
  private storyTargetEndSubStage: number | null = null;
  private stats: DerivedPlayerStats;
  private callbacks: EngineCallbacks;

  private mode: GameScreenState = 'title';
  private lobbyRoom: LobbyRoomId = 'main';
  private rafId = 0;
  private lastTime = 0;
  private framePacing: FramePacingState = createFramePacingState();
  private resizeObserver: ResizeObserver | null = null;
  private viewW = 1280;
  private viewH = 680;
  private activeDprX = 1;
  private activeDprY = 1;
  private visibleWorldW = VIEW_WORLD_W;
  private visibleWorldH = VIEW_WORLD_H;
  private scale = 1;
  private offsetX = 0;
  private offsetY = 0;
  private camX = 0;
  private camY = 0;

  private pool = new VisualPool(240, 22, 44, 14);
  private skillVfx = new SkillVfxPool(44);
  private delayedSkillEvents: DelayedSkillEvent[] = [];
  private activeVortexes: ActiveVortexZone[] = [];
  private activeBoomerangs: ActiveBoomerang[] = [];
  private activeOrbitBlades: ActiveOrbitBlade[] = [];
  private delayedCursor: PooledSlotCursor = { value: 0 };
  private vortexCursor: PooledSlotCursor = { value: 0 };
  private boomerangCursor: PooledSlotCursor = { value: 0 };
  private orbitCursor: PooledSlotCursor = { value: 0 };
  private hazardCursor: PooledSlotCursor = { value: 0 };
  private dangerZoneCursor: PooledSlotCursor = { value: 0 };
  private projectileCursor: PooledSlotCursor = { value: 0 };

  // Input state
  private keysHeld = new Set<string>();
  private touchMoveDir: -1 | 0 | 1 = 0;
  private touchDown = false;
  private jumpBuffer = 0;
  private slashBuffer = 0;
  private dashBuffer = 0;
  private jumpHeld = false;

  // Player state
  private px = 360;
  private py = 704;
  private pw = 48;
  private ph = 86;
  private pvx = 0;
  private pvy = 0;
  private facing: 1 | -1 = 1;
  private grounded = true;
  private coyoteTimer = 0;
  private airJumpsRemaining = 0;
  private hp = 100;
  private mp = 100;
  private invulnTimer = 0;
  private playerHitFlash = 0;
  private hurtBlinkTimer = 0;
  private squashX = 1;
  private squashY = 1;
  private heroRunDist = 0;
  private velveraRunDist = 0;
  private lastRunFootstepPhase = -1;

  // Stage-only Run Progression (Sub-Skills, Inventory max 5, Temp Buffs, 9 Buffs & 10 Debuffs)
  private runSubSkills: RunSubSkillEntry[] = [];
  private runInventory: RunInventoryEntry[] = [];
  private nextItemUid = 1;
  private runTempBuffs = {
    atkPct: 0,
    speedPct: 0,
    critPct: 0,
    maxHpFlat: 0,
  };
  private runBuffIds: RunBuffId[] = [];
  private runDebuffIds: RunDebuffId[] = [];
  private cachedModifierEffects: AggregatedRunModifierEffects = computeRunModifierEffects();
  private cachedActiveSynergies: ItemSynergyDef[] = [];
  private cachedActiveItemSubCombos: ReturnType<typeof computeItemSubSkillCombos> = [];
  private cachedActiveRunBuffs: ActiveRunModifierEntry<RunBuffId>[] = [];
  private cachedActiveRunDebuffs: ActiveRunModifierEntry<RunDebuffId>[] = [];

  // Combat, Skills, Sub-Skills & Combo Chain
  private autoCombat = true;
  private autoSubSkillDelay = 0;
  private auraOverdriveTimer = 0;
  private abyssalShieldTimer = 0;
  private darkCloakTimer = 0;
  private lunaSoulStacks = 0;
  private lunaFrenzyTimer = 0;
  private runicShieldCooldown = 0;
  private runicShieldHp = 0;
  private comboStep = 0;
  private comboResetTimer = 0;
  private slashTimer = 0;
  private slashMaxTimer = 0.24;
  private slashCooldown = 0;
  private dashTimer = 0;
  private dashCooldown = 0;
  private skillCooldowns: [number, number, number] = [0, 0, 0];
  private subSkillCooldowns: number[] = [0, 0, 0, 0, 0, 0, 0, 0];
  private skillAnim: {
    skillId: ActiveSkillId;
    timer: number;
    duration: number;
    style:
      | 'sweep'
      | 'dash'
      | 'channel'
      | 'leap'
      | 'demon_sprint'
      | 'instant_blink'
      | 'reaper_rush'
      | 'chi_dash'
      | 'mage_blink'
      | 'astral_glide';
  } | null = null;
  private demonStepTimer = 0;
  private demonStepSkillLevel = 1;
  private demonStepChainMult = 1;
  private demonStepAfterimageAcc = 0;
  private demonStepHitIds = new Set<number>();
  private renBlinkHitIds = new Set<number>();
  private renBlinkStartX = 0;
  private renBlinkEndX = 0;
  private renBlinkFacing: 1 | -1 = 1;
  private renActionGen = 0;
  private enemyScratch: EnemyEntity[] = [];
  private cachedLobbyRoomKey: LobbyRoomId | null = null;
  private cachedLobbyLang: string | null = null;
  private cachedLobbyProps: LobbyProp[] = [];
  private cachedDummyBox: { x: number; y: number; w: number; h: number } | null = null;
  private measuredTextWidths = new Map<string, number>();
  private scratchPlayerBox = { x: 0, y: 0, w: 0, h: 0 };
  private scratchProjBox = { x: 0, y: 0, w: 0, h: 0 };
  private scratchHitBox = { x: 0, y: 0, w: 0, h: 0 };
  private renderBodyTilt = 0;
  private renderFloatY = 0;
  private lunaCastFx: { kind: 'lifesteal' | 'dash' | 'eclipse'; timer: number; maxTimer: number } | null = null;
  private comboChain: ComboChainState = createInitialComboChainState();

  // Dungeon Room state
  private stage = 1;
  private subStage = 1;
  private currentLayout: StageLayout = getStageLayout(1, 1);
  private enemies: EnemyEntity[] = [];
  private nextEnemyId = 1;
  private projectiles: ProjectileEntity[] = [];
  private playerHazards: PlayerHazardZone[] = [];
  private nextHazardId = 1;
  private portalReady = false;
  private portalSide: 'left' | 'right' | null = null;
  private portalX = 3340;
  private portalY = 305;
  private portalScale = 1;
  private portalSpawnProgress = 1;
  private bossDeathSpot: { x: number; y: number } | null = null;
  private catMerchant: { x: number; y: number; active: boolean } | null = null;
  private catMerchantOffers: CatMerchantOffer[] = [];
  private chestReady = false;
  private chestOpened = false;
  private chestX = 1800;
  private chestY = 810;
  private supplyChests: Array<{ x: number; y: number; opened: boolean }> = [];
  private tomb: { x: number; y: number; opened: boolean } = { x: 1795, y: 328, opened: false };
  private roomBannerTimer = 0;
  private roomBannerText = '';

  // Boss Red Danger Zones & Lobby Training Dummy
  private dangerZones: BossDangerZone[] = [];
  private nextDangerZoneId = 1;
  private lobbyTransition: LobbyTransitionState = createIdleLobbyTransition();
  private loopErrorLoggedAt = 0;
  private dummyHitTimer = 0;
  private dummyLastHitAt = -999;
  private dummyIdleSec = 0;
  private dummyLastHit = 0;
  private dummyMaxHit = 0;
  private dummyHitsLog: Array<{ t: number; dmg: number }> = [];
  private dummyDps = 0;

  // Run telemetry
  private score = 0;
  private kills = 0;
  private comboHits = 0;
  private renHitCount = 0;
  private comboDecayTimer = 0;
  private elapsedSec = 0;
  private runSilver = 0;
  private gemsEarned = 0;
  private goldEarned = 0;
  private shardsEarned = 0;
  private essenceEarned = 0;

  // Juice & Atmosphere
  private hitstopTimer = 0;
  private trauma = 0;
  private ambientTime = 0;
  private hudSyncTimer = 0;
  private weatherParticles: WeatherParticle[] = [];
  private stageBackdrops = new Map<string, HTMLCanvasElement>();
  private lobbyBackdropCanvas: HTMLCanvasElement;
  private lobbyExteriorBackdrops = new Map<LobbyRoomId, ExteriorBackdropAsset>();
  private lobbyBakedImageCanvas: HTMLCanvasElement | null = null;
  private warmGlowCanvas: HTMLCanvasElement;
  private arcaneGlowCanvas: HTMLCanvasElement;
  private divineGlowCanvas: HTMLCanvasElement;
  private crimsonGlowCanvas: HTMLCanvasElement;
  private venomGlowCanvas: HTMLCanvasElement;
  private frostGlowCanvas: HTMLCanvasElement;
  private violetGlowCanvas: HTMLCanvasElement;
  private whiteGlowCanvas: HTMLCanvasElement;
  private lobbyTileW = 1220;
  private lobbyTorchY = 245;
  private pausedFrameRendered = false;
  private modalPaused = false;
  private loopActive = false;
  private cachedMinimapLayoutRef: StageLayout | null = null;
  private cachedMinimapPlatforms: Array<{ x: number; y: number; w: number }> = [];
  private cachedMinimapFloorSegments: StageLayout['floorSegments'] = [];
  private unsubscribeStatueReady: (() => void) | null = null;
  private unsubscribeMonsterReady: (() => void) | null = null;
  private unsubscribeRen24Ready: (() => void) | null = null;
  private unsubscribeHeroSheetsReady: (() => void) | null = null;
  private unsubscribeVelveraReady: (() => void) | null = null;
  private unsubscribeLunaReady: (() => void) | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    initialSave: SaveData,
    callbacks: EngineCallbacks
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    this.ctx = ctx;
    this.baseSave = initialSave;
    this.save = initialSave;
    this.stats = computePlayerStats(initialSave);
    this.callbacks = callbacks;
    this.pool.showDamageNumbers = initialSave.showDamageNumbers ?? true;
    this.pool.showCombatText = initialSave.showCombatText ?? true;

    for (let i = 0; i < 110; i++) {
      this.weatherParticles.push({
        x: Math.random() * DEFAULT_WORLD_W,
        y: Math.random() * DEFAULT_WORLD_H,
        vx: (Math.random() - 0.5) * 32,
        vy: 28 + Math.random() * 44,
        size: i % 3 === 0 ? 4 : 3,
        len: 12 + (i % 4) * 5,
        alpha: 0.25 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
      });
    }

    for (let i = 0; i < 64; i++) {
      this.projectiles.push({
        active: false,
        fromPlayer: true,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        radius: 10,
        damage: 10,
        isCrit: false,
        pierce: 1,
        life: 0,
        color: '#A855F7',
        coreColor: '#F3E8FF',
        kind: 'crescent',
      });
    }
    for (let i = 0; i < 28; i++) {
      this.delayedSkillEvents.push({ active: false, delay: 0, run: null });
    }
    for (let i = 0; i < 6; i++) {
      this.activeVortexes.push({
        active: false,
        x: 0,
        y: 0,
        radius: 180,
        life: 0,
        tickAcc: 0,
        damage: 0,
        isCrit: false,
      });
    }
    for (let i = 0; i < 8; i++) {
      this.activeBoomerangs.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        phase: 'out',
        dist: 0,
        maxDist: 360,
        damage: 0,
        isCrit: false,
        hitIds: new Set<number>(),
        color: '#E879F9',
        coreColor: '#FAF5FF',
        spin: 0,
        skillLevel: 1,
      });
    }
    for (let i = 0; i < 8; i++) {
      this.activeOrbitBlades.push({
        active: false,
        kind: 'shadow_blades',
        life: 0,
        maxLife: 2.5,
        radius: 86,
        damage: 0,
        isCrit: false,
        tickAcc: 0,
      });
    }
    for (let i = 0; i < 10; i++) {
      this.playerHazards.push({
        active: false,
        id: 0,
        kind: 'fire_trap',
        x: 0,
        y: 0,
        radius: 48,
        life: 0,
        maxLife: 1,
        damage: 0,
        isCrit: false,
        tickAcc: 0,
        skillLevel: 1,
      });
    }
    for (let i = 0; i < 12; i++) {
      this.dangerZones.push({
        active: false,
        id: 0,
        x: 0,
        y: 0,
        radius: 60,
        timer: 0,
        duration: 1,
        damage: 0,
        color: '#EF4444',
      });
    }

    preloadVelveraImages();
    this.getStageBackdrop(1, this.currentLayout);
    this.lobbyBackdropCanvas = this.buildLobbyBackdrop();
    this.getExteriorAsset('exterior');
    this.warmGlowCanvas = this.buildGlowSprite('rgba(251, 146, 60, 0.34)', 'rgba(234, 88, 12, 0.14)');
    this.arcaneGlowCanvas = this.buildGlowSprite('rgba(56, 189, 248, 0.24)', 'rgba(168, 85, 247, 0.12)');
    this.divineGlowCanvas = this.buildGlowSprite('rgba(250, 204, 21, 0.18)', 'rgba(168, 85, 247, 0.11)');
    this.crimsonGlowCanvas = this.buildGlowSprite('rgba(244, 63, 94, 0.34)', 'rgba(147, 51, 234, 0.14)');
    this.venomGlowCanvas = this.buildGlowSprite('rgba(74, 222, 128, 0.32)', 'rgba(168, 85, 247, 0.14)');
    this.frostGlowCanvas = this.buildGlowSprite('rgba(186, 230, 253, 0.38)', 'rgba(56, 189, 248, 0.16)');
    this.violetGlowCanvas = this.buildGlowSprite('rgba(232, 121, 249, 0.34)', 'rgba(124, 58, 237, 0.14)');
    this.whiteGlowCanvas = this.buildGlowSprite('rgba(255, 255, 255, 0.38)', 'rgba(224, 242, 254, 0.16)');
    const lobbyImg = new Image();
    lobbyImg.onload = () => {
      try {
        if (lobbyImg.complete && lobbyImg.naturalWidth > 0 && lobbyImg.naturalHeight > 0) {
          this.lobbyBakedImageCanvas = this.buildBakedLobbyImageBackdrop(lobbyImg);
          this.pausedFrameRendered = false;
        }
      } catch {
        this.lobbyBakedImageCanvas = null;
      }
    };
    lobbyImg.onerror = () => {
      // Fall back cleanly to procedural lobbyBackdropCanvas if image fails to load
      this.lobbyBakedImageCanvas = null;
    };
    lobbyImg.src = './assets/aistudio/image_ab0f9618.png';
    const invalidatePausedFrame = () => {
      this.pausedFrameRendered = false;
    };
    this.unsubscribeStatueReady = subscribeGachaStatueReady(invalidatePausedFrame);
    this.unsubscribeMonsterReady = subscribeMonsterAssetsReady(invalidatePausedFrame);
    this.unsubscribeRen24Ready = subscribeRen24Ready(invalidatePausedFrame);
    this.unsubscribeHeroSheetsReady = subscribeHeroSheetAssetsReady(invalidatePausedFrame);
    this.unsubscribeVelveraReady = subscribeVelveraAssetsReady(invalidatePausedFrame);
    this.unsubscribeLunaReady = subscribeLunaAssetsReady(invalidatePausedFrame);
    this.setupListeners();
    this.handleResize();
    this.startLoop();
  }

  private addShakeTrauma(impulse: number, maxCap = 0.78): void {
    this.trauma = addDampedTrauma(this.trauma, impulse, maxCap);
  }

  private getActiveSkillBar(): [ActiveSkillId, ActiveSkillId, ActiveSkillId] {
    if (this.save.selectedCharacter === 'luna') {
      return this.save.lunaEquippedSkills;
    }
    if (this.save.selectedCharacter === 'witch') {
      return this.save.witchEquippedSkills;
    }
    if (this.save.selectedCharacter === 'lyra') {
      return this.save.lyraEquippedSkills;
    }
    if (this.save.selectedCharacter === 'lyria') {
      return this.save.lyriaEquippedSkills;
    }
    if (this.save.selectedCharacter === 'ren') {
      return this.save.renEquippedSkills ?? ['ren_blink', 'ren_blink', 'ren_blink'];
    }
    return this.save.equippedSkills;
  }

  private getEquippedSubSkills(): RunSubSkillEntry[] {
    return this.runSubSkills;
  }

  getRunSubSkills(): RunSubSkillEntry[] {
    return this.runSubSkills;
  }

  getRunInventory(): RunInventoryEntry[] {
    return this.runInventory;
  }

  getRunSilver(): number {
    return this.runSilver;
  }

  getCatMerchantOffers(): CatMerchantOffer[] {
    return this.catMerchantOffers;
  }

  getRunBuffIds(): RunBuffId[] {
    return this.runBuffIds;
  }

  getRunDebuffIds(): RunDebuffId[] {
    return this.runDebuffIds;
  }

  private clearCombatEffectPools(): void {
    for (let i = 0; i < this.projectiles.length; i++) {
      this.projectiles[i].active = false;
    }
    for (let i = 0; i < this.dangerZones.length; i++) {
      this.dangerZones[i].active = false;
    }
    for (let i = 0; i < this.playerHazards.length; i++) {
      this.playerHazards[i].active = false;
    }
    for (let i = 0; i < this.delayedSkillEvents.length; i++) {
      this.delayedSkillEvents[i].active = false;
      this.delayedSkillEvents[i].run = null;
    }
    for (let i = 0; i < this.activeVortexes.length; i++) {
      this.activeVortexes[i].active = false;
    }
    for (let i = 0; i < this.activeBoomerangs.length; i++) {
      this.activeBoomerangs[i].active = false;
      this.activeBoomerangs[i].hitIds.clear();
    }
    for (let i = 0; i < this.activeOrbitBlades.length; i++) {
      this.activeOrbitBlades[i].active = false;
    }
    this.clearRenCombatVfxAndActions();
  }

  private clearRenCombatVfxAndActions(): void {
    this.renActionGen++;
    this.renBlinkHitIds.clear();
    this.skillVfx.clearByKind('ren_basic_atk_sheet_vfx');
    this.skillVfx.clearByKind('ren_blink_sheet_vfx');
  }

  private syncRen24VfxState(): void {
    if (this.save.selectedCharacter !== 'ren') {
      this.skillVfx.clearByKind('ren_basic_atk_sheet_vfx');
      this.skillVfx.clearByKind('ren_blink_sheet_vfx');
      return;
    }
    if (this.slashTimer > 0) {
      const p = Math.max(
        0,
        Math.min(0.9999, 1 - this.slashTimer / Math.max(0.01, this.slashMaxTimer))
      );
      this.skillVfx.syncKindProgress('ren_basic_atk_sheet_vfx', p);
    } else {
      this.skillVfx.clearByKind('ren_basic_atk_sheet_vfx');
    }

    if (this.skillAnim && this.skillAnim.style === 'instant_blink') {
      const p = Math.max(
        0,
        Math.min(0.9999, 1 - this.skillAnim.timer / Math.max(0.01, this.skillAnim.duration))
      );
      this.skillVfx.syncKindProgress('ren_blink_sheet_vfx', p, this.renBlinkFacing);
    } else {
      this.skillVfx.clearByKind('ren_blink_sheet_vfx');
    }
  }

  private queueDelayedSkillEvent(ev: { delay: number; run: () => void }): void {
    const slot = acquirePooledSlot(this.delayedSkillEvents, this.delayedCursor);
    slot.active = true;
    slot.delay = ev.delay;
    slot.run = ev.run;
  }

  private spawnActiveVortex(cfg: Omit<ActiveVortexZone, 'active'>): void {
    const slot = acquirePooledSlot(this.activeVortexes, this.vortexCursor);
    slot.active = true;
    slot.x = cfg.x;
    slot.y = cfg.y;
    slot.radius = cfg.radius;
    slot.life = cfg.life;
    slot.tickAcc = cfg.tickAcc;
    slot.damage = cfg.damage;
    slot.isCrit = cfg.isCrit;
  }

  private spawnActiveBoomerang(cfg: Omit<ActiveBoomerang, 'active' | 'hitIds'>): void {
    const slot = acquirePooledSlot(this.activeBoomerangs, this.boomerangCursor);
    slot.active = true;
    slot.x = cfg.x;
    slot.y = cfg.y;
    slot.vx = cfg.vx;
    slot.vy = cfg.vy;
    slot.phase = cfg.phase;
    slot.dist = cfg.dist;
    slot.maxDist = cfg.maxDist;
    slot.damage = cfg.damage;
    slot.isCrit = cfg.isCrit;
    slot.hitIds.clear();
    slot.color = cfg.color;
    slot.coreColor = cfg.coreColor;
    slot.spin = cfg.spin;
    slot.skillLevel = cfg.skillLevel;
  }

  private spawnActiveOrbitBlade(cfg: Omit<ActiveOrbitBlade, 'active'>): void {
    const slot = acquirePooledSlot(this.activeOrbitBlades, this.orbitCursor);
    slot.active = true;
    slot.kind = cfg.kind;
    slot.life = cfg.life;
    slot.maxLife = cfg.maxLife;
    slot.radius = cfg.radius;
    slot.damage = cfg.damage;
    slot.isCrit = cfg.isCrit;
    slot.tickAcc = cfg.tickAcc;
  }

  private spawnPlayerHazard(cfg: Omit<PlayerHazardZone, 'active' | 'id'>): void {
    const slot = acquirePooledSlot(this.playerHazards, this.hazardCursor);
    slot.active = true;
    slot.id = this.nextHazardId++;
    slot.kind = cfg.kind;
    slot.x = cfg.x;
    slot.y = cfg.y;
    slot.radius = cfg.radius;
    slot.life = cfg.life;
    slot.maxLife = cfg.maxLife;
    slot.damage = cfg.damage;
    slot.isCrit = cfg.isCrit;
    slot.tickAcc = cfg.tickAcc;
    slot.skillLevel = cfg.skillLevel;
  }

  private rebuildModifierCaches(): void {
    const isRen = this.save.selectedCharacter === 'ren';
    const effInv = isRen ? [] : this.runInventory;
    const effSubs = isRen ? [] : this.runSubSkills;
    this.cachedModifierEffects = computeRunModifierEffects(this.runBuffIds, this.runDebuffIds, isRen);
    this.cachedActiveSynergies = computeRunItemBonuses(effInv).activeSynergies;
    this.cachedActiveItemSubCombos = computeItemSubSkillCombos(effInv, effSubs);

    const buffCounts = new Map<RunBuffId, number>();
    for (let i = 0; i < this.runBuffIds.length; i++) {
      const id = this.runBuffIds[i];
      buffCounts.set(id, (buffCounts.get(id) ?? 0) + 1);
    }
    this.cachedActiveRunBuffs = Array.from(buffCounts.entries()).map(([id, stacks]) => ({ id, stacks }));

    const debuffCounts = new Map<RunDebuffId, number>();
    for (let i = 0; i < this.runDebuffIds.length; i++) {
      const id = this.runDebuffIds[i];
      debuffCounts.set(id, (debuffCounts.get(id) ?? 0) + 1);
    }
    this.cachedActiveRunDebuffs = Array.from(debuffCounts.entries()).map(([id, stacks]) => ({ id, stacks }));
  }

  applyRunBuff(id: RunBuffId): void {
    this.runBuffIds.push(id);
    const prevMaxHp = this.stats.maxHp;
    this.recomputeStats(true);
    if (id === 'vital_ward' && this.save.selectedCharacter !== 'ren') {
      const gainedHp = Math.max(0, this.stats.maxHp - prevMaxHp);
      this.hp = Math.min(this.stats.maxHp, this.hp + Math.max(gainedHp, Math.round(this.stats.maxHp * 0.06)));
    }
    this.emitHud(true);
  }

  applyRunDebuff(id: RunDebuffId): void {
    this.runDebuffIds.push(id);
    this.recomputeStats(false);
    this.emitHud(true);
  }

  clearRunDebuffs(recompute = true): void {
    if (this.runDebuffIds.length === 0) return;
    this.runDebuffIds = [];
    if (recompute) {
      this.recomputeStats(false);
      this.emitHud(true);
    }
  }

  replaceRunDebuffs(ids: readonly RunDebuffId[]): void {
    // Clear previous stage debuffs and restore baseline stats before applying new stage debuffs
    this.runDebuffIds = [];
    this.recomputeStats(false);
    for (let i = 0; i < ids.length; i++) {
      this.runDebuffIds.push(ids[i]);
    }
    this.recomputeStats(false);
    this.emitHud(true);
  }

  private recomputeStats(adjustHp = true): void {
    const prevMaxHp = this.stats.maxHp;
    this.rebuildModifierCaches();
    this.stats = computePlayerStats(
      this.save,
      this.runInventory,
      this.runTempBuffs,
      this.runSubSkills,
      this.renHitCount,
      this.runBuffIds,
      this.runDebuffIds
    );
    if (this.save.selectedCharacter === 'ren') {
      this.stats.maxHp = 1;
      this.hp = Math.min(1, Math.max(0, this.hp));
      this.mp = this.stats.maxMp;
      return;
    }
    if (adjustHp && this.stats.maxHp > prevMaxHp) {
      this.hp += this.stats.maxHp - prevMaxHp;
    }
    this.hp = Math.min(this.hp, this.stats.maxHp);
    this.mp = Math.min(this.mp, this.stats.maxMp);
  }

  applyChestSubSkill(skillId: SubSkillId, newLevel: number): void {
    if (this.save.selectedCharacter === 'ren') return;
    const clamped = Math.max(1, Math.min(MAX_SUB_SKILL_LEVEL, newLevel));
    const existing = this.runSubSkills.find((s) => s.id === skillId);
    if (existing) {
      existing.level = Math.max(existing.level, clamped);
    } else if (this.runSubSkills.length < MAX_RUN_SUB_SKILLS) {
      this.runSubSkills.push({ id: skillId, level: clamped });
    } else {
      const upgradeable = this.runSubSkills.find((s) => s.level < MAX_SUB_SKILL_LEVEL);
      if (upgradeable) {
        upgradeable.level = Math.min(MAX_SUB_SKILL_LEVEL, upgradeable.level + 1);
      }
    }
    this.recomputeStats(false);
    this.emitHud(true);
  }

  applyTempBuff(buffId: RunTempBuffId): void {
    if (buffId === 'run_atk_boost') this.runTempBuffs.atkPct += 0.04;
    else if (buffId === 'run_speed_boost') this.runTempBuffs.speedPct += 0.04;
    else if (buffId === 'run_crit_boost') this.runTempBuffs.critPct += 0.032;
    else if (buffId === 'run_hp_surge') {
      if (this.save.selectedCharacter !== 'ren') {
        this.runTempBuffs.maxHpFlat += 20;
        this.recomputeStats(true);
        this.hp = Math.min(this.stats.maxHp, this.hp + Math.round(this.stats.maxHp * 0.14));
      } else {
        this.recomputeStats(false);
      }
      this.emitHud(true);
      return;
    }
    this.recomputeStats(true);
    this.emitHud(true);
  }

  addRunItem(itemId: RunItemId): boolean {
    if (this.save.selectedCharacter === 'ren') return false;
    return this.addRunItemDetailed(itemId).added;
  }

  private addRunItemDetailed(itemId: RunItemId): {
    added: boolean;
    upgraded: boolean;
    maxed: boolean;
    newLevel: number;
  } {
    if (this.save.selectedCharacter === 'ren') {
      return { added: false, upgraded: false, maxed: false, newLevel: 0 };
    }
    const uid = `item_${this.nextItemUid++}`;
    const res = addRunInventoryItem(this.runInventory, itemId, uid);
    if (!res.added) {
      return { added: false, upgraded: false, maxed: res.maxed, newLevel: res.newLevel };
    }
    this.runInventory = res.next;
    this.recomputeStats(true);
    if (this.stats.hasDoubleJump && this.grounded) {
      this.airJumpsRemaining = 1;
    }
    this.emitHud(true);
    return { added: true, upgraded: res.upgraded, maxed: res.maxed, newLevel: res.newLevel };
  }

  removeRunItem(uid: string): void {
    this.runInventory = removeRunInventoryItem(this.runInventory, uid);
    this.recomputeStats(false);
    this.emitHud(true);
  }

  replaceRunItem(uidToRemove: string, newItemId: RunItemId): void {
    if (this.save.selectedCharacter === 'ren') return;
    const filtered = removeRunInventoryItem(this.runInventory, uidToRemove);
    const uid = `item_${this.nextItemUid++}`;
    this.runInventory = addRunInventoryItem(filtered, newItemId, uid).next;
    this.recomputeStats(true);
    this.emitHud(true);
  }

  replaceRunSubSkillSlot(slotIndex: number, newSkillId: SubSkillId, newLevel = 1): void {
    if (this.save.selectedCharacter === 'ren') return;
    this.runSubSkills = replaceRunSubSkill(this.runSubSkills, slotIndex, newSkillId, newLevel);
    if (slotIndex >= 0 && slotIndex < this.subSkillCooldowns.length) {
      this.subSkillCooldowns[slotIndex] = 0;
    }
    this.recomputeStats(false);
    this.emitHud(true);
  }

  buyCatMerchantOffer(offerUid: string): {
    status: 'bought' | 'insufficient_silver' | 'bag_full' | 'skills_full' | 'invalid';
    offer?: CatMerchantOffer;
  } {
    if (this.save.selectedCharacter === 'ren') return { status: 'invalid' };
    const offer = this.catMerchantOffers.find((o) => o.uid === offerUid);
    if (!offer || offer.purchased) return { status: 'invalid' };
    if (this.runSilver < offer.priceSilver) {
      return { status: 'insufficient_silver', offer };
    }

    const cx = this.px + this.pw * 0.5;
    if (offer.kind === 'item' && offer.itemDef) {
      const res = this.addRunItemDetailed(offer.itemDef.id);
      if (!res.added && !res.maxed) {
        return { status: 'bag_full', offer };
      }
      this.runSilver -= offer.priceSilver;
      offer.purchased = true;
      gameAudio.playChestOrGacha(true);
      this.pool.spawnBurst(cx, this.py + 28, 16, [offer.itemDef.accentHex, '#E2E8F0'], 55, 190, 4, true);
      this.pool.spawnText(cx, this.py - 28, `+${offer.itemDef.name}`, '#E2E8F0', 1.08, 'chain');
      this.emitHud(true);
      return { status: 'bought', offer };
    }

    if (offer.kind === 'sub_skill' && offer.subSkillDef) {
      const existing = this.runSubSkills.find((s) => s.id === offer.subSkillDef!.id);
      if (!existing && this.runSubSkills.length >= MAX_RUN_SUB_SKILLS) {
        return { status: 'skills_full', offer };
      }
      this.runSilver -= offer.priceSilver;
      offer.purchased = true;
      this.applyChestSubSkill(offer.subSkillDef.id, offer.nextLevel);
      gameAudio.playChestOrGacha(true);
      this.pool.spawnBurst(cx, this.py + 28, 16, [offer.subSkillDef.accentHex, '#E2E8F0'], 55, 190, 4, true);
      this.pool.spawnText(cx, this.py - 28, `+${offer.subSkillDef.name}`, '#C084FC', 1.08, 'chain');
      this.emitHud(true);
      return { status: 'bought', offer };
    }

    return { status: 'invalid' };
  }

  completeCatItemSwap(uidToRemove: string, offerUid: string): boolean {
    if (this.save.selectedCharacter === 'ren') return false;
    const offer = this.catMerchantOffers.find((o) => o.uid === offerUid);
    if (!offer || offer.purchased || offer.kind !== 'item' || !offer.itemDef) return false;
    if (this.runSilver < offer.priceSilver) return false;
    this.runSilver -= offer.priceSilver;
    offer.purchased = true;
    this.replaceRunItem(uidToRemove, offer.itemDef.id);
    gameAudio.playChestOrGacha(true);
    this.emitHud(true);
    return true;
  }

  completeCatSubSkillSwap(slotIndex: number, offerUid: string): boolean {
    if (this.save.selectedCharacter === 'ren') return false;
    const offer = this.catMerchantOffers.find((o) => o.uid === offerUid);
    if (!offer || offer.purchased || offer.kind !== 'sub_skill' || !offer.subSkillDef) return false;
    if (this.runSilver < offer.priceSilver) return false;
    this.runSilver -= offer.priceSilver;
    offer.purchased = true;
    this.replaceRunSubSkillSlot(slotIndex, offer.subSkillDef.id, 1);
    gameAudio.playChestOrGacha(true);
    this.emitHud(true);
    return true;
  }

  reopenTomb(): void {
    this.tomb.opened = false;
    this.emitHud(true);
  }

  private getTerrainYAt(centerX: number): number {
    return getTerrainYFromSegments(this.currentLayout.floorSegments, centerX);
  }

  private getActiveWorldW(): number {
    if (this.mode === 'lobby') {
      return getLobbyRoomWidth(this.lobbyRoom);
    }
    return this.currentLayout.worldW;
  }

  private getActiveWorldH(): number {
    return this.mode === 'lobby' ? LOBBY_H : this.currentLayout.worldH;
  }

  private getLobbyProps(): LobbyProp[] {
    const lang = this.save.language ?? 'id';
    if (this.cachedLobbyRoomKey !== this.lobbyRoom || this.cachedLobbyLang !== lang) {
      this.cachedLobbyRoomKey = this.lobbyRoom;
      this.cachedLobbyLang = lang;
      this.cachedLobbyProps = getLobbyRoomProps(this.lobbyRoom, lang);
      const dummy = this.cachedLobbyProps.find((p) => p.kind === 'training_dummy');
      this.cachedDummyBox = dummy
        ? { x: dummy.x - 32, y: dummy.y - 96, w: 64, h: 96 }
        : null;
    }
    return this.cachedLobbyProps;
  }

  private getMeasuredTextWidth(ctx: CanvasRenderingContext2D, key: string, text: string): number {
    let width = this.measuredTextWidths.get(key);
    if (width === undefined) {
      width = ctx.measureText(text).width;
      if (this.measuredTextWidths.size > 128) {
        this.measuredTextWidths.clear();
      }
      this.measuredTextWidths.set(key, width);
    }
    return width;
  }

  private resolveEffectiveSave(base: SaveData): SaveData {
    if (!this.storyOverrideCharacter) return base;
    return {
      ...base,
      selectedCharacter: this.storyOverrideCharacter,
      characterLevel: getCharacterLevel(base, this.storyOverrideCharacter),
    };
  }

  updateSaveData(nextSave: SaveData): void {
    this.baseSave = nextSave;
    this.save = this.resolveEffectiveSave(nextSave);
    this.pool.showDamageNumbers = nextSave.showDamageNumbers ?? true;
    this.pool.showCombatText = nextSave.showCombatText ?? true;
    this.recomputeStats(true);
  }

  setMode(mode: GameScreenState): void {
    this.mode = mode;
    this.pausedFrameRendered = false;
    if (mode !== 'lobby') {
      this.lobbyTransition = createIdleLobbyTransition();
    }
    if (mode === 'title') {
      gameAudio.setBgmTrack('title');
    } else if (mode === 'lobby') {
      gameAudio.setBgmTrack(this.lobbyRoom === 'enchant' ? 'enchant' : 'lobby');
    }
    if (mode !== 'playing' && mode !== 'lobby') {
      this.clearHeldInputs();
    }
    this.ensureLoopRunning();
  }

  setModalPaused(paused: boolean): void {
    if (this.modalPaused === paused) return;
    this.modalPaused = paused;
    if (paused) {
      this.clearHeldInputs();
      if (this.lobbyTransition.active) {
        const pendingRoom = this.lobbyTransition.targetRoom;
        const pendingSide = this.lobbyTransition.spawnSide;
        const needSwap = !this.lobbyTransition.swapped && Boolean(pendingRoom);
        this.lobbyTransition = createIdleLobbyTransition();
        if (needSwap && pendingRoom) {
          this.enterLobby(pendingRoom, { spawnSide: pendingSide });
        }
        this.pausedFrameRendered = false;
      }
    } else if (this.mode === 'playing' || this.mode === 'lobby') {
      this.lastTime = performance.now();
      this.framePacing = createFramePacingState();
      this.ensureLoopRunning();
    }
  }

  enterLobby(room: LobbyRoomId = 'main', options: LobbyRoomEntryOptions = {}): void {
    this.storyOverrideCharacter = null;
    this.storyTargetEndSubStage = null;
    this.save = this.baseSave;
    this.recomputeStats(true);
    this.runSubSkills = [];
    this.runInventory = [];
    this.runTempBuffs = { atkPct: 0, speedPct: 0, critPct: 0, maxHpFlat: 0 };
    this.runBuffIds = [];
    this.runDebuffIds = [];
    this.runSilver = 0;
    this.catMerchant = null;
    this.catMerchantOffers = [];
    this.bossDeathSpot = null;
    this.portalScale = 1;
    this.portalSpawnProgress = 1;
    this.renHitCount = 0;
    this.rebuildModifierCaches();
    this.stats = computePlayerStats(this.save);
    this.hp = this.stats.maxHp;
    this.mp = this.stats.maxMp;
    this.lobbyRoom = room;
    if (!options.preserveTransition || !this.lobbyTransition.active) {
      this.lobbyTransition = createIdleLobbyTransition();
    }
    this.mode = 'lobby';
    this.enemies = [];
    this.clearCombatEffectPools();
    this.pool.clear();
    this.skillVfx.clear();
    this.lunaCastFx = null;
    this.clearHeldInputs();
    this.playerHitFlash = 0;
    this.hurtBlinkTimer = 0;
    this.invulnTimer = 0;
    this.skillCooldowns = [0, 0, 0];
    this.subSkillCooldowns = [0, 0, 0, 0, 0, 0, 0, 0];
    this.dashCooldown = 0;
    this.demonStepTimer = 0;
    this.demonStepHitIds.clear();
    this.renBlinkHitIds.clear();
    this.auraOverdriveTimer = 0;
    this.abyssalShieldTimer = 0;
    this.darkCloakTimer = 0;
    this.lunaSoulStacks = 0;
    this.lunaFrenzyTimer = 0;
    this.runicShieldCooldown = 0;
    this.runicShieldHp = this.save.selectedCharacter === 'lyria' ? Math.round(this.stats.maxHp * 0.15) : 0;
    this.comboChain = createInitialComboChainState();
    this.dummyHitTimer = 0;
    this.dummyLastHitAt = -999;
    this.dummyIdleSec = 0;
    this.dummyLastHit = 0;
    this.dummyMaxHit = 0;
    this.dummyDps = 0;
    this.dummyHitsLog = [];
    const spawnSide = options.spawnSide ?? 'default';
    this.px = getLobbyRoomSpawnX(room, spawnSide, this.pw);
    this.py = LOBBY_GROUND_Y - this.ph;
    this.pvx = 0;
    this.pvy = 0;
    this.grounded = true;
    this.airJumpsRemaining = 0;
    this.heroRunDist = 0;
    this.velveraRunDist = 0;
    this.lastRunFootstepPhase = -1;
    this.facing = getLobbyRoomSpawnFacing(room, spawnSide);
    const w = this.getActiveWorldW();
    this.camX = Math.max(
      0,
      Math.min(w - this.visibleWorldW, this.px + this.pw * 0.5 - this.visibleWorldW * 0.5)
    );
    this.camY = computeTargetCameraY({
      mode: 'lobby',
      playerY: this.py,
      playerH: this.ph,
      visibleWorldH: this.visibleWorldH,
      worldH: LOBBY_H,
      lobbyGroundY: LOBBY_GROUND_Y,
    });
    const isEn = this.save.language === 'en';
    this.roomBannerText =
      room === 'enchant'
        ? isEn
          ? 'ENCHANT & FORGE CHAMBER'
          : 'RUANG ENCHANT & PENEMPAAN'
        : room === 'exterior'
          ? isEn
            ? 'TEMPLE EXTERIOR · ANCIENT GATE'
            : 'LUAR KUIL · GERBANG KUNO'
          : room === 'exterior2'
            ? isEn
              ? 'OUTER GROUNDS · RUINED COLONNADE'
              : 'LUAR KUIL 2 · RERUNTUHAN PILAR'
            : room === 'exterior3'
              ? isEn
                ? 'OUTER GROUNDS · MISTY WOODS'
                : 'LUAR KUIL 3 · HUTAN KABUT'
              : room === 'exterior4'
                ? isEn
                  ? 'OUTER GROUNDS · CRESCENT CLIFF'
                  : 'LUAR KUIL 4 · TEBING BULAN SABIT'
                : room === 'kingdom_city'
                  ? isEn
                    ? 'ROYAL CITADEL · FANTASY KINGDOM CITY'
                    : 'KOTA KERAJAAN FANTASI'
                  : isEn
                    ? 'SANCTUARY · ADVENTURER LOBBY'
                    : 'KUIL SUCI · LOBI PETUALANG';
    this.roomBannerTimer = 2.0;
    gameAudio.setBgmTrack(room === 'enchant' ? 'enchant' : 'lobby');
    this.emitHud(true);
    this.ensureLoopRunning();
  }

  exportSavedRunSnapshot(): SavedDungeonRun | null {
    if (this.storyOverrideCharacter || (this.mode !== 'playing' && this.mode !== 'paused') || this.hp <= 0) {
      return null;
    }
    return {
      stage: Math.max(1, Math.min(10, this.stage)),
      subStage: Math.max(1, Math.min(5, this.subStage)),
      characterId: this.save.selectedCharacter,
      hp: Math.max(1, Math.round(this.hp)),
      mp: Math.max(0, Math.round(this.mp)),
      score: Math.max(0, Math.round(this.score)),
      kills: Math.max(0, Math.floor(this.kills)),
      elapsedSec: Math.max(0, Number(this.elapsedSec.toFixed(1))),
      silver: Math.max(0, Math.round(this.runSilver)),
      gemsEarned: Math.max(0, Math.round(this.gemsEarned)),
      goldEarned: Math.max(0, Math.round(this.goldEarned)),
      shardsEarned: Math.max(0, Math.round(this.shardsEarned)),
      essenceEarned: Math.max(0, Math.round(this.essenceEarned)),
      runSubSkills: this.runSubSkills.map((s) => ({ id: s.id, level: s.level })),
      runInventory: this.runInventory.map((item) => ({ uid: item.uid, id: item.id, level: item.level })),
      runTempBuffs: { ...this.runTempBuffs },
      runBuffIds: [...this.runBuffIds],
      runDebuffIds: [...this.runDebuffIds],
      savedAt: Date.now(),
    };
  }

  resumeSavedRun(saved: SavedDungeonRun): void {
    const isRen = this.save.selectedCharacter === 'ren';
    this.runSubSkills = isRen ? [] : saved.runSubSkills.map((s) => ({ id: s.id, level: s.level }));
    this.runInventory = isRen ? [] : saved.runInventory.map((item) => ({ uid: item.uid, id: item.id, level: item.level }));
    this.runTempBuffs = { ...saved.runTempBuffs };
    this.runBuffIds = [...(saved.runBuffIds ?? [])];
    this.runDebuffIds = [...(saved.runDebuffIds ?? [])];
    this.runSilver = Math.max(0, saved.silver);
    this.catMerchant = null;
    this.catMerchantOffers = [];
    this.bossDeathSpot = null;
    this.portalScale = 1;
    this.portalSpawnProgress = 1;
    this.renHitCount = 0;
    this.rebuildModifierCaches();
    this.stats = computePlayerStats(
      this.save,
      this.runInventory,
      this.runTempBuffs,
      this.runSubSkills,
      this.renHitCount,
      this.runBuffIds,
      this.runDebuffIds
    );
    if (isRen) {
      this.stats.maxHp = 1;
      this.hp = 1;
      this.mp = this.stats.maxMp;
    } else {
      this.hp = Math.max(1, Math.min(this.stats.maxHp, saved.hp));
      this.mp = Math.max(0, Math.min(this.stats.maxMp, saved.mp));
    }
    this.stage = Math.max(1, Math.min(10, saved.stage));
    this.subStage = Math.max(1, Math.min(5, saved.subStage));
    this.ensureLoopRunning();
    this.score = Math.max(0, saved.score);
    this.kills = Math.max(0, saved.kills);
    this.comboHits = 0;
    this.elapsedSec = Math.max(0, saved.elapsedSec);
    this.gemsEarned = Math.max(0, saved.gemsEarned);
    this.goldEarned = Math.max(0, saved.goldEarned);
    this.shardsEarned = Math.max(0, saved.shardsEarned);
    this.essenceEarned = Math.max(0, saved.essenceEarned);
    this.auraOverdriveTimer = 0;
    this.abyssalShieldTimer = 0;
    this.darkCloakTimer = 0;
    this.lunaSoulStacks = 0;
    this.lunaFrenzyTimer = 0;
    this.runicShieldCooldown = this.save.selectedCharacter === 'lyria' ? 15.0 : 0;
    this.runicShieldHp = this.save.selectedCharacter === 'lyria' ? Math.round(this.stats.maxHp * 0.15) : 0;
    this.playerHitFlash = 0;
    this.hurtBlinkTimer = 0;
    this.invulnTimer = 0;
    this.skillCooldowns = [0, 0, 0];
    this.subSkillCooldowns = [0, 0, 0, 0, 0, 0, 0, 0];
    this.dashCooldown = 0;
    this.demonStepTimer = 0;
    this.demonStepHitIds.clear();
    this.renBlinkHitIds.clear();
    this.comboChain = createInitialComboChainState();
    this.clearCombatEffectPools();
    this.pool.clear();
    this.skillVfx.clear();
    this.lunaCastFx = null;
    this.clearHeldInputs();
    this.lobbyTransition = createIdleLobbyTransition();
    this.mode = 'playing';
    this.setupRoom(this.stage, this.subStage);
    this.emitHud(true);
  }

  startNewRun(
    startStage = 1,
    startSubStage = 1,
    options?: { storyCharacterId?: CharacterId | null; targetEndSubStage?: number | null }
  ): void {
    if (options?.storyCharacterId) {
      this.storyOverrideCharacter = options.storyCharacterId;
      this.storyTargetEndSubStage = options.targetEndSubStage ?? 5;
      this.save = this.resolveEffectiveSave(this.baseSave);
    } else {
      this.storyOverrideCharacter = null;
      this.storyTargetEndSubStage = null;
      this.save = this.baseSave;
    }
    this.runSubSkills = [];
    this.runInventory = [];
    this.runTempBuffs = { atkPct: 0, speedPct: 0, critPct: 0, maxHpFlat: 0 };
    this.runBuffIds = [];
    this.runDebuffIds = [];
    this.runSilver = 0;
    this.catMerchant = null;
    this.catMerchantOffers = [];
    this.bossDeathSpot = null;
    this.portalScale = 1;
    this.portalSpawnProgress = 1;
    this.rebuildModifierCaches();
    this.stats = computePlayerStats(this.save);
    this.hp = this.stats.maxHp;
    this.mp = this.stats.maxMp;
    this.stage = Math.max(1, Math.min(10, startStage));
    this.subStage = Math.max(1, Math.min(5, startSubStage));
    this.ensureLoopRunning();
    this.score = 0;
    this.kills = 0;
    this.comboHits = 0;
    this.renHitCount = 0;
    this.elapsedSec = 0;
    this.gemsEarned = 0;
    this.goldEarned = 0;
    this.shardsEarned = 0;
    this.essenceEarned = 0;
    this.auraOverdriveTimer = 0;
    this.abyssalShieldTimer = 0;
    this.darkCloakTimer = 0;
    this.lunaSoulStacks = 0;
    this.lunaFrenzyTimer = 0;
    this.runicShieldCooldown = this.save.selectedCharacter === 'lyria' ? 15.0 : 0;
    this.runicShieldHp = this.save.selectedCharacter === 'lyria' ? Math.round(this.stats.maxHp * 0.15) : 0;
    this.playerHitFlash = 0;
    this.hurtBlinkTimer = 0;
    this.invulnTimer = 0;
    this.skillCooldowns = [0, 0, 0];
    this.subSkillCooldowns = [0, 0, 0, 0, 0, 0, 0, 0];
    this.dashCooldown = 0;
    this.demonStepTimer = 0;
    this.demonStepHitIds.clear();
    this.renBlinkHitIds.clear();
    this.comboChain = createInitialComboChainState();
    this.clearCombatEffectPools();
    this.pool.clear();
    this.skillVfx.clear();
    this.lunaCastFx = null;
    this.clearHeldInputs();
    this.lobbyTransition = createIdleLobbyTransition();
    this.mode = 'playing';
    this.setupRoom(this.stage, this.subStage);
    this.emitHud(true);
  }

  toggleAutoCombat(): boolean {
    this.autoCombat = !this.autoCombat;
    this.emitHud(true);
    return this.autoCombat;
  }

  advanceToRoom(nextStage: number, nextSubStage: number): void {
    this.stage = nextStage;
    this.subStage = nextSubStage;
    if (this.save.selectedCharacter === 'ren') {
      this.hp = Math.min(1, Math.max(0, this.hp));
      this.mp = this.stats.maxMp;
    } else {
      this.hp = Math.min(this.stats.maxHp, this.hp + Math.round(this.stats.maxHp * 0.072));
      this.mp = Math.min(this.stats.maxMp, this.mp + 30);
    }
    this.pausedFrameRendered = false;
    this.hitstopTimer = 0;
    this.dashTimer = 0;
    this.demonStepTimer = 0;
    this.demonStepHitIds.clear();
    this.slashTimer = 0;
    this.slashCooldown = 0;
    this.skillAnim = null;
    this.clearRenCombatVfxAndActions();
    this.lunaCastFx = null;
    this.renderBodyTilt = 0;
    this.renderFloatY = 0;
    this.bossDeathSpot = null;
    this.portalScale = 1;
    this.portalSpawnProgress = 1;
    this.mode = 'playing';
    this.clearHeldInputs();
    this.jumpBuffer = 0;
    this.slashBuffer = 0;
    this.dashBuffer = 0;
    this.setupRoom(this.stage, this.subStage);
    this.emitHud(true);
    this.ensureLoopRunning();
  }

  private setupRoom(stage: number, subStage: number): void {
    this.enemies = [];
    this.clearCombatEffectPools();
    this.skillVfx.clear();
    this.skillAnim = null;
    this.renderBodyTilt = 0;
    this.renderFloatY = 0;
    this.lunaCastFx = null;
    this.bossDeathSpot = null;
    this.portalScale = 1;
    this.portalSpawnProgress = 1;

    const layout = getStageLayout(stage, subStage);
    this.currentLayout = layout;
    const worldW = layout.worldW;
    const worldH = layout.worldH;
    this.getStageBackdrop(stage, layout);
    gameAudio.setBgmTrack(`stage_${stage}` as BgmTrackId);

    // Pick stage-specific spawn spot from active layout
    const spawnSpots = layout.playerSpawnSpots;
    const spawnIdx = (stage * 3 + subStage + Math.floor(Math.random() * spawnSpots.length)) % spawnSpots.length;
    const pickedSpawn = spawnSpots[spawnIdx] ?? { x: 360, y: this.getTerrainYAt(360) };
    this.px = Math.max(96, Math.min(worldW - this.pw - 96, pickedSpawn.x - this.pw * 0.5));
    this.py = this.getTerrainYAt(this.px + this.pw * 0.5) - this.ph;
    this.pvx = 0;
    this.pvy = 0;
    this.grounded = true;
    this.airJumpsRemaining = this.stats.hasDoubleJump ? 1 : 0;
    this.heroRunDist = 0;
    this.velveraRunDist = 0;
    this.lastRunFootstepPhase = -1;
    this.facing = this.px > worldW * 0.5 ? -1 : 1;
    this.invulnTimer = this.save.selectedCharacter === 'ren' ? 1.4 : 0.7;
    this.playerHitFlash = 0;
    this.hurtBlinkTimer = 0;
    this.camX = Math.max(
      0,
      Math.min(worldW - this.visibleWorldW, this.px + this.pw * 0.5 - this.visibleWorldW * 0.5)
    );
    this.camY = computeTargetCameraY({
      mode: 'playing',
      playerY: this.py,
      playerH: this.ph,
      visibleWorldH: this.visibleWorldH,
      worldH,
      lobbyGroundY: LOBBY_GROUND_Y,
    });

    this.portalReady = false;
    this.portalSide = null;
    this.chestReady = false;
    this.chestOpened = false;

    // 3-5 Orange Supply Chests (strictly 30% chance for 5 chests)
    const candidateSpots = layout.supplyChestSpots;
    const spawnCenterX = this.px + this.pw * 0.5;
    const spawnFootY = this.py + this.ph;
    const safeChestSpots = candidateSpots.filter(
      (spot) => Math.abs(spot.x - spawnCenterX) >= 180 || Math.abs(spot.y - spawnFootY) >= 95
    );
    const chestPool = safeChestSpots.length >= 3 ? safeChestSpots : candidateSpots;
    const chestCount = rollSupplyChestCount(chestPool.length);
    const shuffledChests = [...chestPool].sort(() => Math.random() - 0.5);
    this.supplyChests = shuffledChests.slice(0, chestCount).map((spot) => ({
      x: spot.x,
      y: spot.y,
      opened: false,
    }));

    // 1 Ancient Tomb placed on active layout's tomb shrine spot
    this.tomb = {
      x: layout.tombSpot.x,
      y: layout.tombSpot.y,
      opened: false,
    };

    // Spawn the White Cat Merchant NPC every 3 rooms starting at 1-3 (1-3, 2-1, 2-4, 3-2, ...)
    if (shouldSpawnCatMerchant(stage, subStage)) {
      this.catMerchant = {
        x: layout.catMerchantSpot.x,
        y: layout.catMerchantSpot.y,
        active: true,
      };
      this.catMerchantOffers = generateCatMerchantOffers(stage, this.runInventory, this.runSubSkills);
    } else {
      this.catMerchant = null;
      this.catMerchantOffers = [];
    }

    const isBoss = subStage === 5;
    const weather = getLocalizedStageWeather(stage, this.save.language ?? 'id');
    this.roomBannerText = isBoss
      ? `STAGE ${stage}-${subStage} · BOSS: ${STAGE_BOSS_NAMES[stage - 1]}`
      : `STAGE ${stage}-${subStage} · ${weather.label}`;
    this.roomBannerTimer = 2.6;

    // Spread monsters across BOTH lower floor terraces and mid/upper platforms
    const upperPlatforms = layout.platforms.filter(
      (p) => p.isUpperFloor || p.tier === 'mid' || p.tier === 'high'
    );
    const types = generateRoomMonsters(stage, subStage);
    for (let i = 0; i < types.length; i++) {
      const mType = types[i];
      const placeOnUpper =
        i % 3 !== 1 && mType !== 'kelalawar' && mType !== 'mana_leech' && upperPlatforms.length > 0;
      let ex = 130 + ((worldW - 260) * (i + 0.25 + Math.random() * 0.5)) / types.length;
      let ey: number | undefined;
      let homePlat: StagePlatform | null = null;

      if (placeOnUpper) {
        const plat = upperPlatforms[i % upperPlatforms.length];
        ex = plat.x + 32 + Math.random() * Math.max(20, plat.w - 88);
        ey = plat.y;
        homePlat = plat;
      }

      if (!homePlat && Math.abs(ex - this.px) < 210) {
        ex = this.px < worldW * 0.5 ? this.px + 250 : this.px - 250;
      }
      ex = Math.max(80, Math.min(worldW - 120, ex));
      this.spawnMonster(mType, ex, stage, ey, homePlat);
    }

    if (isBoss) {
      let bossX = layout.bossSpawnSpot?.x ?? (this.px < worldW * 0.5 ? worldW - 340 : 260);
      if (Math.abs(bossX - this.px) < 320) {
        bossX = this.px < worldW * 0.5 ? worldW - 340 : 260;
      }
      this.spawnMonster('boss', bossX, stage);
      if (stage === 4) {
        const batX = bossX > worldW * 0.5 ? bossX - 200 : bossX + 200;
        this.spawnMonster('boss_bat', batX, stage);
      }
    }
  }

  private spawnMonster(
    kind: MonsterType | 'boss' | 'boss_bat',
    x: number,
    stage: number,
    surfaceY?: number,
    homePlatform: StagePlatform | null = null
  ): void {
    let w = 44;
    let h = 52;
    let hp = NORMAL_MONSTER_BASE_HP;
    let baseAtk = 15;
    const floorHere = surfaceY ?? this.getTerrainYAt(x + 24);
    let y = floorHere - h;

    if (kind === 'goblin') {
      w = 42;
      h = 48;
      hp = NORMAL_MONSTER_BASE_HP;
      baseAtk = 15;
      y = floorHere - h;
    } else if (kind === 'skeleton') {
      w = 42;
      h = 58;
      hp = NORMAL_MONSTER_BASE_HP;
      baseAtk = 18;
      y = floorHere - h;
    } else if (kind === 'kelalawar' || kind === 'mana_leech') {
      w = 48;
      h = 36;
      hp = NORMAL_MONSTER_BASE_HP;
      baseAtk = kind === 'mana_leech' ? 16 : 17;
      y = 220 + Math.random() * 340;
    } else if (kind === 'zombie_knight') {
      w = 56;
      h = 68;
      hp = NORMAL_MONSTER_BASE_HP;
      baseAtk = 26;
      y = floorHere - h;
    } else if (kind === 'crypt_stalker') {
      w = 46;
      h = 56;
      hp = NORMAL_MONSTER_BASE_HP;
      baseAtk = 19;
      y = floorHere - h;
    } else if (kind === 'rift_hound') {
      w = 54;
      h = 46;
      hp = NORMAL_MONSTER_BASE_HP;
      baseAtk = 20;
      y = floorHere - h;
    } else if (
      kind === 'cinder_marksman' ||
      kind === 'nightshade_archer' ||
      kind === 'spore_spitter'
    ) {
      w = 44;
      h = 56;
      hp = NORMAL_MONSTER_BASE_HP;
      baseAtk = kind === 'cinder_marksman' ? 19 : 18;
      y = floorHere - h;
    } else if (kind === 'hex_weaver' || kind === 'pyre_channeler') {
      w = 46;
      h = 58;
      hp = NORMAL_MONSTER_BASE_HP;
      baseAtk = 21;
      y = floorHere - h;
    } else if (
      kind === 'abyssal_bomber' ||
      kind === 'goblin_sapper' ||
      kind === 'blight_grenadier'
    ) {
      w = kind === 'goblin_sapper' ? 44 : 50;
      h = kind === 'goblin_sapper' ? 52 : 62;
      hp = NORMAL_MONSTER_BASE_HP;
      baseAtk = kind === 'goblin_sapper' ? 20 : 23;
      y = floorHere - h;
    } else if (kind === 'crimson_cultist') {
      w = 48;
      h = 62;
      hp = NORMAL_MONSTER_BASE_HP;
      baseAtk = 16;
      y = floorHere - h;
    } else if (kind === 'boss_bat') {
      w = 72;
      h = 56;
      hp = 24000;
      baseAtk = 28;
      y = 320;
    } else if (kind === 'boss') {
      // 2x larger than standard monsters + 99,999 HP + 5-layer HP bar (x5 -> x1)
      w = 136;
      h = 160;
      const totalBars = 5;
      hp = Math.round(BOSS_MAX_HP * this.cachedModifierEffects.enemyHpMult);
      baseAtk = 34;
      y = floorHere - h;
      this.enemies.push({
        id: this.nextEnemyId++,
        kind,
        x,
        y,
        w,
        h,
        vx: 0,
        vy: 0,
        hp,
        maxHp: hp,
        atk: Math.round(baseAtk * (1 + (stage - 1) * 0.14)),
        facing: x > this.px ? -1 : 1,
        state: 'seek',
        stateTimer: 0,
        attackCooldown: 0.7 + Math.random() * 0.9,
        hitFlash: 0,
        koTimer: 0,
        burnTimer: 0,
        burnDps: 0,
        burnTickAcc: 0,
        freezeTimer: 0,
        freezeLockTimer: 0,
        poisonTimer: 0,
        poisonDps: 0,
        poisonTickAcc: 0,
        hoverPhase: Math.random() * Math.PI * 2,
        hasToken: false,
        bossPattern: 0,
        aimX: this.px + this.pw * 0.5,
        aimY: this.py + this.ph * 0.5,
        laserEndX: this.px + this.pw * 0.5,
        laserEndY: this.py + this.ph * 0.5,
        laserHitApplied: false,
        homePlatform,
        bossTotalBars: totalBars,
      });
      return;
    }

    hp = Math.round(hp * this.cachedModifierEffects.enemyHpMult);
    this.enemies.push({
      id: this.nextEnemyId++,
      kind,
      x,
      y,
      w,
      h,
      vx: 0,
      vy: 0,
      hp,
      maxHp: hp,
      atk: Math.round(baseAtk * (1 + (stage - 1) * 0.14)),
      facing: x > this.px ? -1 : 1,
      state: 'seek',
      stateTimer: 0,
      attackCooldown: 0.7 + Math.random() * 0.9,
      hitFlash: 0,
      koTimer: 0,
      burnTimer: 0,
      burnDps: 0,
      burnTickAcc: 0,
      freezeTimer: 0,
      freezeLockTimer: 0,
      poisonTimer: 0,
      poisonDps: 0,
      poisonTickAcc: 0,
      hoverPhase: Math.random() * Math.PI * 2,
      hasToken: false,
      bossPattern: 0,
      aimX: this.px + this.pw * 0.5,
      aimY: this.py + this.ph * 0.5,
      laserEndX: this.px + this.pw * 0.5,
      laserEndY: this.py + this.ph * 0.5,
      laserHitApplied: false,
      homePlatform,
    });
  }

  private setupListeners(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    window.addEventListener('pagehide', this.onPageHideOrFreeze);
    window.addEventListener('pageshow', this.onVisibilityChange);
    window.addEventListener('dungeon:screen-shake', this.onExternalScreenShake);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    document.addEventListener('freeze', this.onPageHideOrFreeze);
    this.canvas.addEventListener('mousedown', this.onMouseDown);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.canvas.parentElement ?? this.canvas);
  }

  destroy(): void {
    this.loopActive = false;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    window.removeEventListener('pagehide', this.onPageHideOrFreeze);
    window.removeEventListener('pageshow', this.onVisibilityChange);
    window.removeEventListener('dungeon:screen-shake', this.onExternalScreenShake);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    document.removeEventListener('freeze', this.onPageHideOrFreeze);
    this.canvas.removeEventListener('mousedown', this.onMouseDown);
    this.resizeObserver?.disconnect();
    this.unsubscribeStatueReady?.();
    this.unsubscribeStatueReady = null;
    this.unsubscribeMonsterReady?.();
    this.unsubscribeMonsterReady = null;
    this.unsubscribeRen24Ready?.();
    this.unsubscribeRen24Ready = null;
    this.unsubscribeHeroSheetsReady?.();
    this.unsubscribeHeroSheetsReady = null;
    this.unsubscribeVelveraReady?.();
    this.unsubscribeVelveraReady = null;
    this.unsubscribeLunaReady?.();
    this.unsubscribeLunaReady = null;
  }

  clearHeldInputs(): void {
    this.keysHeld.clear();
    this.touchMoveDir = 0;
    this.touchDown = false;
    this.jumpHeld = false;
  }

  private onWindowBlur = (): void => {
    this.clearHeldInputs();
  };

  private onPageHideOrFreeze = (): void => {
    this.clearHeldInputs();
    if (this.lobbyTransition.active) {
      const pendingRoom = this.lobbyTransition.targetRoom;
      const pendingSide = this.lobbyTransition.spawnSide;
      const needSwap = !this.lobbyTransition.swapped && Boolean(pendingRoom);
      this.lobbyTransition = createIdleLobbyTransition();
      if (needSwap && pendingRoom) {
        this.enterLobby(pendingRoom, { spawnSide: pendingSide });
      }
      this.pausedFrameRendered = false;
    }
    this.loopActive = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  };

  private onExternalScreenShake = (ev: Event): void => {
    const customEv = ev as CustomEvent<{ intensity?: number }>;
    const intensity =
      typeof customEv.detail?.intensity === 'number'
        ? Math.max(0.12, Math.min(0.75, customEv.detail.intensity))
        : 0.42;
    this.addShakeTrauma(intensity, 0.78);
  };

  private onVisibilityChange = (): void => {
    if (document.hidden) {
      this.onPageHideOrFreeze();
    } else if (!this.modalPaused && (this.mode === 'playing' || this.mode === 'lobby')) {
      this.lastTime = performance.now();
      this.framePacing = createFramePacingState();
      this.ensureLoopRunning();
    }
  };

  private handleResize(): void {
    const parent = this.canvas.parentElement;
    const rect = (parent ?? this.canvas).getBoundingClientRect();
    const rawW =
      Number.isFinite(rect.width) && rect.width > 0
        ? rect.width
        : typeof window !== 'undefined' && Number.isFinite(window.innerWidth) && window.innerWidth > 0
          ? window.innerWidth
          : 1280;
    const rawH =
      Number.isFinite(rect.height) && rect.height > 0
        ? rect.height
        : typeof window !== 'undefined' && Number.isFinite(window.innerHeight) && window.innerHeight > 0
          ? window.innerHeight
          : 720;
    const rawDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const sized = clampCanvasBackingSize(rawW, rawH, rawDpr, 2_200_000, 2048);

    this.viewW = sized.cssW;
    this.viewH = sized.cssH;
    this.activeDprX = sized.effectiveDprX;
    this.activeDprY = sized.effectiveDprY;
    this.pausedFrameRendered = false;
    this.canvas.width = sized.backingW;
    this.canvas.height = sized.backingH;
    this.ctx.setTransform(this.activeDprX, 0, 0, this.activeDprY, 0, 0);
    this.ctx.imageSmoothingEnabled = false;

    preloadLunaImages();
    preloadAllHeroSheetImages();
    const fit = computeViewportCameraFit(
      sized.cssW,
      sized.cssH,
      this.getActiveWorldW(),
      this.getActiveWorldH()
    );
    this.scale = Number.isFinite(fit.scale) && fit.scale > 0 ? fit.scale : 1;
    this.visibleWorldW = Number.isFinite(fit.visibleWorldW) && fit.visibleWorldW > 0 ? fit.visibleWorldW : VIEW_WORLD_W;
    this.visibleWorldH = Number.isFinite(fit.visibleWorldH) && fit.visibleWorldH > 0 ? fit.visibleWorldH : VIEW_WORLD_H;
    this.offsetX = Number.isFinite(fit.offsetX) ? fit.offsetX : 0;
    this.offsetY = Number.isFinite(fit.offsetY) ? fit.offsetY : 0;
    this.camY = computeTargetCameraY({
      mode: this.mode,
      playerY: this.py,
      playerH: this.ph,
      visibleWorldH: this.visibleWorldH,
      worldH: this.getActiveWorldH(),
      lobbyGroundY: LOBBY_GROUND_Y,
    });
    this.ensureLoopRunning();
  }

  private onMouseDown = (e: MouseEvent): void => {
    if (this.mode !== 'playing' && this.mode !== 'lobby') return;
    if (e.button === 0) {
      this.slashBuffer = 0.14;
    }
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.mode !== 'playing' && this.mode !== 'lobby') return;
    const code = e.code;
    const kb = this.save.keybindings;

    if (!e.repeat) {
      if (code === kb.jump || code === 'ArrowUp' || code === 'Space') {
        e.preventDefault();
        this.jumpBuffer = 0.14;
        this.jumpHeld = true;
      } else if (code === kb.attack || code === 'KeyZ') {
        this.slashBuffer = 0.14;
      } else if (code === kb.dash || code === 'KeyX' || code === 'ShiftLeft' || code === 'ShiftRight') {
        this.dashBuffer = 0.12;
      } else if (code === kb.skill1 || code === 'KeyQ') {
        this.tryCastSkill(0);
      } else if (code === kb.skill2 || code === 'KeyE') {
        this.tryCastSkill(1);
      } else if (code === kb.skill3 || code === 'KeyR') {
        this.tryCastSkill(2);
      } else if (code === kb.interact || code === 'Enter') {
        this.tryInteract();
      } else if (code === kb.inventory && this.mode === 'playing') {
        e.preventDefault();
        this.callbacks.onOpenInventory?.();
      }
    }
    this.keysHeld.add(code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    const code = e.code;
    const kb = this.save.keybindings;
    this.keysHeld.delete(code);
    if (code === kb.jump || code === 'ArrowUp' || code === 'Space') {
      this.jumpHeld = false;
      if (this.pvy < -180) {
        this.pvy *= 0.48;
      }
    }
  };

  setTouchMove(dir: -1 | 0 | 1): void {
    this.touchMoveDir = dir;
  }
  setTouchDown(active: boolean): void {
    this.touchDown = active;
  }
  triggerTouchJump(): void {
    if (this.mode === 'playing' || this.mode === 'lobby') {
      this.jumpBuffer = 0.14;
      this.jumpHeld = true;
    }
  }
  releaseTouchJump(): void {
    this.jumpHeld = false;
    if (this.pvy < -180) this.pvy *= 0.48;
  }
  triggerTouchSlash(): void {
    if (this.mode === 'playing' || this.mode === 'lobby') this.slashBuffer = 0.14;
  }
  triggerTouchDash(): void {
    if (this.mode === 'playing' || this.mode === 'lobby') this.dashBuffer = 0.12;
  }
  triggerTouchSkill(slot: 0 | 1 | 2): void {
    if (this.mode === 'playing' || this.mode === 'lobby') this.tryCastSkill(slot);
  }
  triggerTouchInteract(): void {
    if (this.mode === 'playing' || this.mode === 'lobby') this.tryInteract();
  }

  private getNearLobbyObject(): LobbyInteractableKind | null {
    if (this.mode !== 'lobby') return null;
    const pcx = this.px + this.pw * 0.5;
    const props = this.getLobbyProps();
    let bestKind: LobbyInteractableKind | null = null;
    let bestDist = Infinity;
    for (let i = 0; i < props.length; i++) {
      if (props[i].kind === 'training_dummy') continue;
      const d = Math.abs(pcx - props[i].x);
      const maxRange =
        props[i].kind === 'gacha_statue' ||
        props[i].kind === 'kingdom_portal' ||
        props[i].kind === 'return_cliff_portal'
          ? 106
          : 92;
      if (d < maxRange && d < bestDist) {
        bestDist = d;
        bestKind = props[i].kind;
      }
    }
    return bestKind;
  }

  private getNearInteractable(): 'portal' | 'chest' | 'tomb' | 'supply' | 'cat_merchant' | null {
    const pcx = this.px + this.pw * 0.5;
    const pby = this.py + this.ph;
    if (
      this.catMerchant &&
      this.catMerchant.active &&
      Math.abs(pcx - this.catMerchant.x) < 84 &&
      Math.abs(pby - this.catMerchant.y) < 62
    ) {
      return 'cat_merchant';
    }
    if (
      this.chestReady &&
      !this.chestOpened &&
      Math.abs(pcx - this.chestX) < 88 &&
      Math.abs(pby - this.chestY) < 60
    ) {
      return 'chest';
    }
    if (!this.tomb.opened && Math.abs(pcx - this.tomb.x) < 76 && Math.abs(pby - this.tomb.y) < 60) {
      return 'tomb';
    }
    for (let i = 0; i < this.supplyChests.length; i++) {
      const sc = this.supplyChests[i];
      if (!sc.opened && Math.abs(pcx - sc.x) < 70 && Math.abs(pby - sc.y) < 55) {
        return 'supply';
      }
    }
    if (
      this.portalReady &&
      this.portalSpawnProgress >= 0.65 &&
      Math.abs(pcx - this.portalX) < 92 * this.portalScale &&
      Math.abs(pby - this.portalY) < 68
    ) {
      return 'portal';
    }
    return null;
  }

  private openSupplyChest(index: number): void {
    const sc = this.supplyChests[index];
    if (!sc || sc.opened) return;
    sc.opened = true;

    const gold = Math.max(
      1,
      Math.round((85 + Math.floor(Math.random() * 75) + this.stage * 24) * this.cachedModifierEffects.rewardMult)
    );
    const shards = 2 + Math.floor(Math.random() * 4);
    const essence = 4 + Math.floor(Math.random() * 6);
    this.callbacks.onSupplyChestLoot({ gold, shards, essence });

    gameAudio.playChestOrGacha(true);
    this.pool.spawnBurst(sc.x, sc.y - 22, 22, ['#FB923C', '#FACC15', '#FEF08A'], 65, 220, 4, true);

    const options = rollDungeonChestOffer(
      this.runInventory,
      this.stats.maxHp,
      undefined,
      this.save.language ?? 'id',
      this.save.selectedCharacter
    );
    if (this.callbacks.onChestChoiceOffer) {
      // Freeze monsters & action while picking 1 of 4 choices (1 heal + 3 accessories/buffs)
      this.setMode('paused');
      this.callbacks.onChestChoiceOffer(index, options);
      this.emitHud(true);
      return;
    }

    // Headless fallback if no chest offer UI callback is attached
    for (const opt of options.slice(0, 1)) {
      this.claimChestChoiceOption(opt);
    }
    this.emitHud(true);
  }

  claimChestChoiceOption(opt: ChestChoiceOption): { status: 'claimed' | 'bag_full'; itemDef?: RunItemDef } {
    const cx = this.px + this.pw * 0.5;
    if (opt.kind === 'heal') {
      const healAmt = Math.max(
        1,
        opt.healAmount ?? Math.round(this.stats.maxHp * (opt.healPct ?? 0.25))
      );
      this.hp = Math.min(this.stats.maxHp, this.hp + healAmt);
      if (opt.buffGold && opt.buffGold > 0) {
        this.goldEarned += opt.buffGold;
        this.callbacks.onSupplyChestLoot({ gold: opt.buffGold, shards: 0, essence: 0 });
      }
      gameAudio.playChestOrGacha(false);
      this.pool.spawnBurst(cx, this.py + 28, 14, ['#4ADE80', '#BBF7D0'], 45, 160, 4, true);
      this.pool.spawnText(cx, this.py - 24, `+${healAmt} HP`, '#4ADE80', 1.1, 'heal');
      this.emitHud(true);
      return { status: 'claimed' };
    }

    if (opt.kind === 'buff') {
      if (opt.buffId) {
        this.applyTempBuff(opt.buffId);
      }
      if (opt.buffGold && opt.buffGold > 0) {
        this.goldEarned += opt.buffGold;
        this.callbacks.onSupplyChestLoot({ gold: opt.buffGold, shards: 0, essence: 0 });
      }
      gameAudio.playChestOrGacha(true);
      this.pool.spawnBurst(cx, this.py + 28, 16, ['#F59E0B', '#FACC15', '#FEF08A'], 55, 180, 4, true);
      this.pool.spawnText(cx, this.py - 30, `+${opt.title}`, '#FACC15', 1.08, 'chain');
      this.emitHud(true);
      return { status: 'claimed' };
    }

    if (opt.kind === 'item' && opt.itemDef) {
      if (this.save.selectedCharacter === 'ren') {
        return { status: 'claimed' };
      }
      const res = this.addRunItemDetailed(opt.itemDef.id);
      if (!res.added) {
        return { status: 'bag_full', itemDef: opt.itemDef };
      }
      gameAudio.playChestOrGacha(true);
      this.pool.spawnBurst(cx, this.py + 28, 16, [opt.itemDef.accentHex, '#FACC15'], 55, 180, 4, true);
      const lvLabel = res.upgraded
        ? res.newLevel >= 3
          ? `+${opt.itemDef.name} Lv.3 MAX!`
          : `+${opt.itemDef.name} Lv.${res.newLevel}!`
        : `+${opt.itemDef.name}`;
      this.pool.spawnText(cx, this.py - 30, lvLabel, res.upgraded ? '#FACC15' : '#FB923C', 1.08, 'chain');
      this.emitHud(true);
      return { status: 'claimed' };
    }

    return { status: 'claimed' };
  }

  tryInteract(): void {
    if (this.mode === 'lobby') {
      const target = this.getNearLobbyObject();
      if (!target) return;
      if (target === 'enchant_portal') {
        gameAudio.playPortal();
        this.enterLobby('enchant');
        return;
      }
      if (target === 'return_portal') {
        gameAudio.playPortal();
        this.enterLobby('main');
        return;
      }
      if (target === 'kingdom_portal' || target === 'return_cliff_portal') {
        this.clearHeldInputs();
        this.pvx = 0;
        this.lobbyTransition = {
          active: true,
          phase: 'fade_out',
          timer: 0,
          startedAtMs: Date.now(),
          targetRoom: target === 'kingdom_portal' ? 'kingdom_city' : 'exterior4',
          spawnSide: target === 'kingdom_portal' ? 'left' : 'monolith',
          swapped: false,
        };
        gameAudio.playPortal();
        this.emitHud(true);
        return;
      }
      gameAudio.playClick();
      this.callbacks.onLobbyInteract(target);
      return;
    }

    if (this.mode !== 'playing') return;
    const target = this.getNearInteractable();
    if (target === 'chest') {
      this.chestOpened = true;
      gameAudio.playChestOrGacha(true);
      this.pool.spawnBurst(this.chestX, this.chestY - 26, 26, ['#FACC15', '#A855F7', '#F3E8FF'], 80, 280, 5, true);
      this.gemsEarned += 160;
      this.goldEarned += 350 + this.stage * 90;
      this.shardsEarned += 8 + this.stage * 2;
      this.essenceEarned += 18 + this.stage * 4;
      this.callbacks.onChestReward(this.stage);
      this.emitHud(true);
      return;
    }
    if (target === 'tomb') {
      this.tomb.opened = true;
      gameAudio.playChestOrGacha(true);
      this.pool.spawnBurst(this.tomb.x, this.tomb.y - 46, 26, ['#A855F7', '#F3E8FF', '#8A7656'], 70, 250, 5, true);
      this.callbacks.onTombReward(this.stage);
      this.emitHud(true);
      return;
    }
    if (target === 'supply') {
      const pcx = this.px + this.pw * 0.5;
      const pby = this.py + this.ph;
      const idx = this.supplyChests.findIndex(
        (sc) => !sc.opened && Math.abs(pcx - sc.x) < 72 && Math.abs(pby - sc.y) < 55
      );
      if (idx >= 0) this.openSupplyChest(idx);
      return;
    }
    if (target === 'cat_merchant') {
      gameAudio.playClick();
      this.clearHeldInputs();
      this.setMode('paused');
      this.callbacks.onCatMerchantOpen?.();
      this.emitHud(true);
      return;
    }
    if (target === 'portal') {
      gameAudio.playPortal();
      this.pool.spawnBurst(this.portalX, this.portalY - 52, 24, ['#C084FC', '#9333EA', '#F3E8FF'], 70, 220, 4, true);
      if (
        this.storyOverrideCharacter &&
        this.storyTargetEndSubStage !== null &&
        this.subStage >= this.storyTargetEndSubStage
      ) {
        this.finishRun('victory');
        return;
      }
      const next = advanceSubStage(this.stage, this.subStage);
      if (next.dungeonCompleted) {
        this.finishRun('victory');
        return;
      }
      this.clearHeldInputs();
      this.setMode('paused');
      this.callbacks.onStageDraftRequest(next.nextStage, next.nextSubStage);
    }
  }

  private ensureLoopRunning(): void {
    if (!this.loopActive) {
      this.startLoop();
    }
  }

  private getLobbyTransitionAlpha(): number {
    return computeLobbyTransitionAlpha(
      this.lobbyTransition.phase,
      this.lobbyTransition.timer,
      this.lobbyTransition.active,
      this.lobbyTransition.startedAtMs,
      Date.now()
    );
  }

  private startLoop(): void {
    this.loopActive = true;
    this.lastTime = performance.now();
    this.framePacing = createFramePacingState();
    const tick = (now: number) => {
      if (!this.loopActive) return;
      try {
        if (this.modalPaused) {
          if (!this.pausedFrameRendered) {
            this.render();
            this.pausedFrameRendered = true;
          }
          this.loopActive = false;
          return;
        }

        if (this.mode !== 'playing' && this.mode !== 'lobby') {
          if (!this.pausedFrameRendered) {
            this.render();
            this.pausedFrameRendered = true;
          }
          this.loopActive = false;
          return;
        }

        const pacing = stepFramePacing(this.framePacing, now, TARGET_RENDER_FPS);
        if (!pacing.shouldRender) {
          this.rafId = requestAnimationFrame(tick);
          return;
        }

        this.framePacing = pacing.next;
        this.lastTime = now;
        const dt = pacing.dt;
        const rawDt = pacing.rawDt;
        this.pausedFrameRendered = false;
        this.ambientTime += dt;

        try {
          if (this.mode === 'playing') {
            this.updateWeather(dt);
            this.updatePlaying(dt);
          } else {
            if (this.dummyLastHitAt >= 0) {
              this.dummyIdleSec += Math.min(rawDt, 0.5);
            }
            this.updateWeather(dt);
            this.updateLobby(dt);
          }
        } catch (updateErr) {
          if (now - this.loopErrorLoggedAt > 2000) {
            this.loopErrorLoggedAt = now;
            console.error('[DungeonEngine.update] Frame update error recovered:', updateErr);
          }
        }

        try {
          this.render();
        } catch (renderErr) {
          if (now - this.loopErrorLoggedAt > 2000) {
            this.loopErrorLoggedAt = now;
            console.error('[DungeonEngine.render] Frame render error recovered:', renderErr);
          }
        }
      } catch (err) {
        if (now - this.loopErrorLoggedAt > 2000) {
          this.loopErrorLoggedAt = now;
          console.error('[DungeonEngine.loop] Frame error recovered:', err);
        }
      }

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private updateWeather(dt: number): void {
    const weather = getStageWeather(this.stage).type;
    const activeW = this.currentLayout.worldW;
    const activeH = this.currentLayout.worldH;
    for (let i = 0; i < this.weatherParticles.length; i++) {
      const p = this.weatherParticles[i];
      if (weather === 'violet_embers') {
        // Falling/drifting embers for Stage 1-2
        p.y += (24 + (i % 5) * 8) * dt;
        p.x += Math.sin(this.ambientTime * 1.6 + p.phase) * 22 * dt;
        if (p.y > activeH + 12) {
          p.y = -14;
          p.x = Math.random() * activeW;
        }
      } else if (weather === 'ash_mist' || weather === 'spectral_fog') {
        p.x += (weather === 'ash_mist' ? 30 : -26) * dt;
        p.y += (12 + Math.sin(this.ambientTime * 1.1 + p.phase) * 8) * dt;
        if (p.x > activeW + 20) p.x = -20;
        if (p.x < -20) p.x = activeW + 20;
        if (p.y > activeH + 12) p.y = -12;
      } else if (weather === 'amethyst_rain' || weather === 'abyssal_storm') {
        const speedMult = weather === 'abyssal_storm' ? 1.45 : 1.0;
        p.x -= 95 * speedMult * dt;
        p.y += 420 * speedMult * dt;
        if (p.y > activeH - 90) {
          p.y = -20 - Math.random() * 80;
          p.x = Math.random() * (activeW + 180);
        }
      }
    }
  }

  private updateSmoothCharacterPose(dt: number): void {
    if (this.skillAnim) {
      this.skillAnim.timer = Math.max(0, this.skillAnim.timer - dt);
      if (this.skillAnim.timer <= 0) {
        this.skillAnim = null;
      }
    }

    let targetTilt = (this.pvx / 365) * 0.055 * this.facing;
    let targetFloatY = 0;

    if (this.demonStepTimer > 0) {
      targetTilt = 0.08;
      targetFloatY = 0;
    } else if (this.dashTimer > 0) {
      targetTilt = this.save.selectedCharacter === 'ren' ? 0.05 : 0.12;
      targetFloatY = this.save.selectedCharacter === 'witch' || this.save.selectedCharacter === 'lyria' ? -4 : -1.5;
    } else if (this.slashTimer > 0) {
      if (this.save.selectedCharacter === 'ren') {
        targetTilt = 0;
        targetFloatY = 0;
      } else {
        const progress = 1 - this.slashTimer / Math.max(0.01, this.slashMaxTimer);
        const arc = Math.sin(progress * Math.PI);
        targetTilt = (this.comboStep === 2 ? -0.08 : this.comboStep === 3 ? 0.12 : 0.08) * arc;
        targetFloatY = -2.5 * arc;
      }
    } else if (this.skillAnim) {
      const p = 1 - this.skillAnim.timer / Math.max(0.01, this.skillAnim.duration);
      const bell = Math.sin(p * Math.PI);
      if (this.skillAnim.style === 'demon_sprint') {
        targetTilt = 0.08 * bell;
        targetFloatY = 0;
      } else if (this.skillAnim.style === 'instant_blink') {
        targetTilt = 0;
        targetFloatY = 0;
      } else if (this.skillAnim.style === 'dash' || this.skillAnim.style === 'reaper_rush' || this.skillAnim.style === 'chi_dash') {
        targetTilt = 0.15 * bell;
        targetFloatY = -3 * bell;
      } else if (this.skillAnim.style === 'mage_blink' || this.skillAnim.style === 'astral_glide') {
        targetTilt = -0.05 * bell;
        targetFloatY = -6 * bell;
      } else if (this.skillAnim.style === 'sweep') {
        targetTilt = (p < 0.28 ? -0.1 : 0.14) * bell;
        targetFloatY = -3 * bell;
      } else if (this.skillAnim.style === 'leap') {
        targetTilt = -0.09 * bell;
        targetFloatY = -7 * bell;
      } else {
        targetTilt = -0.06 * Math.sin(p * Math.PI * 1.2);
        targetFloatY = -5 * bell;
      }
    } else if (!this.grounded) {
      targetTilt = Math.max(-0.08, Math.min(0.1, (this.pvy / 690) * 0.09));
    } else if (Math.abs(this.pvx) > 20) {
      if (this.save.selectedCharacter === 'velvera' || this.save.selectedCharacter === 'ren') {
        targetTilt = 0.02;
        targetFloatY = 0;
      } else {
        // Smooth 8-phase running stride bounce synchronized to running cadence
        targetFloatY = Math.sin((this.heroRunDist / HERO_RUN_STRIDE_PX) * (Math.PI / 2)) * 2.1;
        targetTilt = 0.028;
      }
    }

    const damp = Math.min(1, dt * 18);
    this.renderBodyTilt += (targetTilt - this.renderBodyTilt) * damp;
    this.renderFloatY += (targetFloatY - this.renderFloatY) * damp;
  }

  private updateLobby(dt: number): void {
    this.trauma = Math.max(0, this.trauma - dt * 3.0);
    this.roomBannerTimer = Math.max(0, this.roomBannerTimer - dt);
    this.dummyHitTimer = Math.max(0, this.dummyHitTimer - dt);
    this.auraOverdriveTimer = Math.max(0, this.auraOverdriveTimer - dt);
    this.abyssalShieldTimer = Math.max(0, this.abyssalShieldTimer - dt);
    this.darkCloakTimer = Math.max(0, this.darkCloakTimer - dt);
    this.lunaFrenzyTimer = Math.max(0, this.lunaFrenzyTimer - dt);
    this.comboChain = tickComboChain(this.comboChain, dt, this.ambientTime);
    if (this.auraOverdriveTimer > 0 && Math.random() < 0.35) {
      const wVfx = getWeaponSkillVfxPalette(this.save);
      this.pool.spawnParticle(
        this.px + this.pw * 0.5 + (Math.random() - 0.5) * 32,
        this.py + 38 + Math.random() * 44,
        (Math.random() - 0.5) * 40,
        -60 - Math.random() * 50,
        4,
        0.35,
        Math.random() < 0.5 ? wVfx.primary : wVfx.core,
        0,
        true
      );
    }
    this.pool.update(dt);
    this.skillVfx.update(dt, this.px + this.pw * 0.5, this.py + this.ph * 0.5, this.py + this.ph);

    const nowSec = this.ambientTime;
    if (this.dummyLastHitAt >= 0 && shouldResetDummyMetrics(0, this.dummyIdleSec, 8)) {
      this.dummyLastHitAt = -999;
      this.dummyIdleSec = 0;
      this.dummyLastHit = 0;
      this.dummyMaxHit = 0;
      this.dummyDps = 0;
      this.dummyHitsLog.length = 0;
      this.emitHud(true);
    } else if (this.dummyHitsLog.length > 0) {
      let pruneCount = 0;
      while (pruneCount < this.dummyHitsLog.length && nowSec - this.dummyHitsLog[pruneCount].t > 4.0) {
        pruneCount++;
      }
      if (pruneCount > 0) {
        this.dummyHitsLog.splice(0, pruneCount);
      }
      if (this.dummyHitsLog.length === 0) {
        this.dummyDps = 0;
      } else {
        let total = 0;
        for (let i = 0; i < this.dummyHitsLog.length; i++) {
          total += this.dummyHitsLog[i].dmg;
        }
        const span = Math.max(1.0, nowSec - this.dummyHitsLog[0].t);
        this.dummyDps = Math.round(total / span);
      }
    } else {
      this.dummyDps = 0;
    }

    this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
    this.slashBuffer = Math.max(0, this.slashBuffer - dt);
    this.dashBuffer = Math.max(0, this.dashBuffer - dt);
    this.slashTimer = Math.max(0, this.slashTimer - dt);
    this.slashCooldown = Math.max(0, this.slashCooldown - dt);
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    this.comboResetTimer = Math.max(0, this.comboResetTimer - dt);
    if (this.lunaCastFx) {
      this.lunaCastFx.timer -= dt;
      if (this.lunaCastFx.timer <= 0) this.lunaCastFx = null;
    }
    for (let s = 0; s < 3; s++) {
      this.skillCooldowns[s] = Math.max(0, this.skillCooldowns[s] - dt);
    }
    for (let s = 0; s < this.subSkillCooldowns.length; s++) {
      this.subSkillCooldowns[s] = Math.max(0, this.subSkillCooldowns[s] - dt);
    }
    this.mp =
      this.save.selectedCharacter === 'ren'
        ? this.stats.maxMp
        : Math.min(this.stats.maxMp, this.mp + this.stats.mpRegenPerSec * 2 * dt);

    this.squashX += (1 - this.squashX) * Math.min(1, dt * 14);
    this.squashY += (1 - this.squashY) * Math.min(1, dt * 14);

    if (this.lobbyTransition.active) {
      const pendingTargetRoom = this.lobbyTransition.targetRoom;
      const pendingSpawnSide = this.lobbyTransition.spawnSide;
      const step = stepLobbyTransition(this.lobbyTransition, dt, Date.now());
      this.lobbyTransition = step.next;
      if (step.shouldSwapRoom && pendingTargetRoom) {
        try {
          this.enterLobby(pendingTargetRoom, {
            spawnSide: pendingSpawnSide,
            preserveTransition: !step.finished,
          });
        } catch (err) {
          console.error('[DungeonEngine] Failed room transition swap:', err);
          this.lobbyTransition = createIdleLobbyTransition();
        }
      }
      if (step.finished) {
        this.emitHud(true);
        return;
      }

      if (this.lobbyTransition.phase !== 'fade_in') {
        this.pvx = 0;
        this.emitHud(false);
        return;
      }
    }

    this.updatePlayerMovement(dt);
    this.updateSmoothCharacterPose(dt);

    // Boundary transition between Temple Interior ('main') left edge and Temple Exterior ('exterior') right edge
    if (!this.lobbyTransition.active) {
      const kb = this.save.keybindings;
      const leftPressed =
        this.keysHeld.has(kb.left) || this.keysHeld.has('ArrowLeft') || this.touchMoveDir === -1;
      const rightPressed =
        this.keysHeld.has(kb.right) || this.keysHeld.has('ArrowRight') || this.touchMoveDir === 1;
      const movingDir: -1 | 0 | 1 =
        leftPressed && !rightPressed ? -1 : rightPressed && !leftPressed ? 1 : 0;
      const boundary = resolveLobbyBoundaryTransition(
        this.lobbyRoom,
        this.px,
        this.pw,
        movingDir
      );
      if (boundary) {
        this.clearHeldInputs();
        this.pvx = 0;
        this.lobbyTransition = {
          active: true,
          phase: 'fade_out',
          timer: 0,
          startedAtMs: Date.now(),
          targetRoom: boundary.targetRoom,
          spawnSide: boundary.spawnSide,
          swapped: false,
        };
        gameAudio.playPortal();
        this.emitHud(true);
        return;
      }
    }

    const activeWorldW = this.getActiveWorldW();
    const targetCamX = Math.max(
      0,
      Math.min(activeWorldW - this.visibleWorldW, this.px + this.pw * 0.5 - this.visibleWorldW * 0.5)
    );
    const targetLobbyCamY = computeTargetCameraY({
      mode: 'lobby',
      playerY: this.py,
      playerH: this.ph,
      visibleWorldH: this.visibleWorldH,
      worldH: LOBBY_H,
      lobbyGroundY: LOBBY_GROUND_Y,
    });
    this.camX += (targetCamX - this.camX) * Math.min(1, dt * 8);
    this.camY += (targetLobbyCamY - this.camY) * Math.min(1, dt * 8);

    this.updateLobbyAutoDummyAttack();
    this.handlePlayerActions();
    this.syncRen24VfxState();
    this.updateProjectiles(dt);
    this.updatePlayerHazards(dt);
    this.updateDelayedSkillEvents(dt);
    this.updateActiveVortexes(dt);
    this.updateBoomerangsAndOrbits(dt);

    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.16) {
      this.hudSyncTimer = 0;
      this.emitHud(false);
    }
  }

  private updatePlaying(dt: number): void {
    this.elapsedSec += dt;
    this.trauma = Math.max(0, this.trauma - dt * 3.0);
    this.playerHitFlash = Math.max(0, this.playerHitFlash - dt);
    this.hurtBlinkTimer = Math.max(0, this.hurtBlinkTimer - dt);
    this.roomBannerTimer = Math.max(0, this.roomBannerTimer - dt);
    this.autoSubSkillDelay = Math.max(0, this.autoSubSkillDelay - dt);
    this.auraOverdriveTimer = Math.max(0, this.auraOverdriveTimer - dt);
    this.abyssalShieldTimer = Math.max(0, this.abyssalShieldTimer - dt);
    this.darkCloakTimer = Math.max(0, this.darkCloakTimer - dt);
    this.lunaFrenzyTimer = Math.max(0, this.lunaFrenzyTimer - dt);
    if (this.save.selectedCharacter === 'lyria') {
      this.runicShieldCooldown -= dt;
      if (this.runicShieldCooldown <= 0) {
        this.runicShieldCooldown = 15.0;
        const shieldGrant = Math.max(10, Math.round(this.stats.maxHp * 0.15));
        this.runicShieldHp = Math.max(this.runicShieldHp, shieldGrant);
        const cx = this.px + this.pw * 0.5;
        const cy = this.py + this.ph * 0.5;
        this.pool.spawnBurst(cx, cy, 12, ['#A78BFA', '#38BDF8', '#E0F2FE'], 50, 150, 3, true);
        this.pool.spawnText(cx, this.py - 18, `RUNIC SHIELD +${shieldGrant}`, '#A78BFA', 0.95, 'chain');
      }
    }
    if (this.portalReady && this.portalSpawnProgress < 1) {
      this.portalSpawnProgress = Math.min(1, this.portalSpawnProgress + dt / 1.4);
    }
    this.comboChain = tickComboChain(this.comboChain, dt, this.ambientTime);

    if (this.auraOverdriveTimer > 0 && Math.random() < 0.35) {
      const wVfx = getWeaponSkillVfxPalette(this.save);
      this.pool.spawnParticle(
        this.px + this.pw * 0.5 + (Math.random() - 0.5) * 32,
        this.py + 38 + Math.random() * 44,
        (Math.random() - 0.5) * 40,
        -60 - Math.random() * 50,
        4,
        0.35,
        Math.random() < 0.5 ? wVfx.primary : wVfx.core,
        0,
        true
      );
    }

    this.pool.update(dt);
    this.skillVfx.update(dt, this.px + this.pw * 0.5, this.py + this.ph * 0.5, this.py + this.ph);

    if (this.hitstopTimer > 0) {
      this.syncRen24VfxState();
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      return;
    }

    this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
    this.slashBuffer = Math.max(0, this.slashBuffer - dt);
    this.dashBuffer = Math.max(0, this.dashBuffer - dt);
    this.slashTimer = Math.max(0, this.slashTimer - dt);
    this.slashCooldown = Math.max(0, this.slashCooldown - dt);
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    this.comboResetTimer = Math.max(0, this.comboResetTimer - dt);
    if (this.lunaCastFx) {
      this.lunaCastFx.timer -= dt;
      if (this.lunaCastFx.timer <= 0) this.lunaCastFx = null;
    }

    if (this.comboDecayTimer > 0) {
      this.comboDecayTimer -= dt;
      if (this.comboDecayTimer <= 0) this.comboHits = 0;
    }

    for (let s = 0; s < 3; s++) {
      this.skillCooldowns[s] = Math.max(0, this.skillCooldowns[s] - dt);
    }
    for (let s = 0; s < this.subSkillCooldowns.length; s++) {
      this.subSkillCooldowns[s] = Math.max(0, this.subSkillCooldowns[s] - dt);
    }

    this.mp =
      this.save.selectedCharacter === 'ren'
        ? this.stats.maxMp
        : Math.min(this.stats.maxMp, this.mp + this.stats.mpRegenPerSec * dt);

    this.squashX += (1 - this.squashX) * Math.min(1, dt * 14);
    this.squashY += (1 - this.squashY) * Math.min(1, dt * 14);

    this.updatePlayerMovement(dt);
    this.updateSmoothCharacterPose(dt);

    // Smooth camera horizontal & vertical tracking across the active multi-tier dungeon
    const activeW = this.currentLayout.worldW;
    const activeH = this.currentLayout.worldH;
    const targetCamX = Math.max(
      0,
      Math.min(activeW - this.visibleWorldW, this.px + this.pw * 0.5 - this.visibleWorldW * 0.5)
    );
    const targetCamY = computeTargetCameraY({
      mode: 'playing',
      playerY: this.py,
      playerH: this.ph,
      visibleWorldH: this.visibleWorldH,
      worldH: activeH,
      lobbyGroundY: LOBBY_GROUND_Y,
    });
    this.camX += (targetCamX - this.camX) * Math.min(1, dt * 8);
    this.camY += (targetCamY - this.camY) * Math.min(1, dt * 7);

    // Auto-open Supply Chests when standing on same platform/elevation
    const pcx = this.px + this.pw * 0.5;
    const pby = this.py + this.ph;
    for (let i = 0; i < this.supplyChests.length; i++) {
      const sc = this.supplyChests[i];
      if (!sc.opened && Math.abs(pcx - sc.x) < 46 && Math.abs(pby - sc.y) < 42) {
        this.openSupplyChest(i);
        if (this.mode !== 'playing') return;
      }
    }

    this.updateAutoCombat();
    this.updateSubSkillAutoFire();
    this.handlePlayerActions();
    this.syncRen24VfxState();
    this.updateProjectiles(dt);
    this.updatePlayerHazards(dt);
    this.updateDelayedSkillEvents(dt);
    this.updateActiveVortexes(dt);
    this.updateBoomerangsAndOrbits(dt);
    this.updateDangerZones(dt);
    this.updateEnemies(dt);
    this.checkRoomClear();

    this.hudSyncTimer += dt;
    const hudInterval = this.comboDecayTimer > 0 ? 0.06 : 0.16;
    if (this.hudSyncTimer >= hudInterval) {
      this.hudSyncTimer = 0;
      this.emitHud(false);
    }
  }

  private spawnBossDangerZone(
    x: number,
    y: number,
    radius: number,
    duration: number,
    damage: number,
    color = '#EF4444'
  ): void {
    const slot = acquirePooledSlot(this.dangerZones, this.dangerZoneCursor);
    slot.active = true;
    slot.id = this.nextDangerZoneId++;
    slot.x = Math.max(radius, Math.min(this.currentLayout.worldW - radius, x));
    slot.y = y;
    slot.radius = radius;
    slot.timer = duration;
    slot.duration = duration;
    slot.damage = damage;
    slot.color = color;
  }

  private updateDangerZones(dt: number): void {
    const pcx = this.px + this.pw * 0.5;
    const pcy = this.py + this.ph * 0.5;
    for (let i = 0; i < this.dangerZones.length; i++) {
      const z = this.dangerZones[i];
      if (!z.active) continue;
      z.timer -= dt;
      if (z.timer <= 0) {
        z.active = false;
        this.addShakeTrauma(0.24);
        this.pool.spawnBurst(z.x, z.y, 18, [z.color, '#FACC15', '#FCA5A5'], 80, 260, 5, true);
        const dx = pcx - z.x;
        const dy = pcy - z.y;
        const hitR = z.radius + 18;
        if (dx * dx + dy * dy <= hitR * hitR) {
          this.damagePlayer(z.damage);
        }
      }
    }
  }

  private updatePlayerHazards(dt: number): void {
    const dummyBox = this.getTrainingDummyBox();
    const viewMinX = this.camX - 80;
    const viewMaxX = this.camX + this.visibleWorldW + 80;

    for (let i = 0; i < this.playerHazards.length; i++) {
      const h = this.playerHazards[i];
      if (!h.active) continue;
      h.life -= dt;
      h.tickAcc += dt;
      const inView = h.x >= viewMinX && h.x <= viewMaxX;

      if (h.kind === 'fire_trap') {
        if (inView && Math.random() < 0.16) {
          this.pool.spawnParticle(
            h.x + (Math.random() - 0.5) * h.radius,
            h.y - 4,
            (Math.random() - 0.5) * 16,
            -35 - Math.random() * 25,
            3,
            0.3,
            '#F97316',
            0,
            true
          );
        }

        // Trigger when any enemy steps near the trap
        let triggered = false;
        const trigSq = (h.radius + 16) * (h.radius + 16);
        for (let ei = 0; ei < this.enemies.length; ei++) {
          const enemy = this.enemies[ei];
          if (enemy.state === 'ko') continue;
          const dx = enemy.x + enemy.w * 0.5 - h.x;
          const dy = enemy.y + enemy.h - h.y;
          if (dx * dx + dy * dy <= trigSq) {
            triggered = true;
            break;
          }
        }
        if (triggered) {
          h.active = false;
          this.addShakeTrauma(0.18);
          gameAudio.playHit(true);
          this.skillVfx.spawn({
            kind: 'star_pillar',
            x: h.x,
            y: h.y,
            tx: h.x,
            ty: h.y,
            facing: 1,
            radius: 75,
            angle: 0,
            maxLife: 0.44,
            color: '#F97316',
            coreColor: '#FEF08A',
            accentColor: '#EF4444',
            orbitCount: 4,
            followPlayer: false,
            trackTargetToPlayer: false,
          });
          this.pool.spawnBurst(h.x, h.y - 16, 20, ['#F97316', '#FACC15', '#EF4444'], 90, 280, 5, true);
          const blastSq = 125 * 125;
          for (let ei = 0; ei < this.enemies.length; ei++) {
            const enemy = this.enemies[ei];
            if (enemy.state === 'ko') continue;
            const dx = enemy.x + enemy.w * 0.5 - h.x;
            const dy = enemy.y + enemy.h * 0.5 - h.y;
            if (dx * dx + dy * dy <= blastSq) {
              this.damageEnemy(enemy, h.damage, h.isCrit, 160, 'burn');
            }
          }
          continue;
        }
      } else if (h.kind === 'poison_cloud') {
        if (inView && Math.random() < 0.3) {
          this.pool.spawnParticle(
            h.x + (Math.random() - 0.5) * h.radius * 1.4,
            h.y - 8 - Math.random() * 40,
            (Math.random() - 0.5) * 24,
            -28 - Math.random() * 24,
            4,
            0.42,
            Math.random() < 0.6 ? '#4ADE80' : '#A855F7',
            -10,
            true
          );
        }
        if (h.tickAcc >= 0.65) {
          h.tickAcc = 0;
          const hitSq = (h.radius + 20) * (h.radius + 20);
          const tickDmg = Math.max(4, Math.round(h.damage * 0.45));
          for (let ei = 0; ei < this.enemies.length; ei++) {
            const enemy = this.enemies[ei];
            if (enemy.state === 'ko') continue;
            const dx = enemy.x + enemy.w * 0.5 - h.x;
            const dy = enemy.y + enemy.h * 0.5 - h.y;
            if (dx * dx + dy * dy <= hitSq) {
              this.damageEnemy(enemy, tickDmg, false, 20, 'poison');
            }
          }
          if (dummyBox) {
            const dx = dummyBox.x + dummyBox.w * 0.5 - h.x;
            const dy = dummyBox.y + dummyBox.h - h.y;
            if (dx * dx + dy * dy <= hitSq) {
              this.damageTrainingDummy(tickDmg, false);
            }
          }
        }
      }

      if (h.life <= 0) {
        h.active = false;
      }
    }
  }

  private updateDelayedSkillEvents(dt: number): void {
    for (let i = 0; i < this.delayedSkillEvents.length; i++) {
      const ev = this.delayedSkillEvents[i];
      if (!ev.active) continue;
      ev.delay -= dt;
      if (ev.delay <= 0) {
        const fn = ev.run;
        ev.active = false;
        ev.run = null;
        if (fn) fn();
      }
    }
  }

  private updateActiveVortexes(dt: number): void {
    const dummyBox = this.getTrainingDummyBox();
    for (let i = 0; i < this.activeVortexes.length; i++) {
      const v = this.activeVortexes[i];
      if (!v.active) continue;
      v.life -= dt;
      v.tickAcc += dt;
      const radSq = v.radius * v.radius;

      // Smoothly pull nearby non-boss enemies inward toward singularity core
      const pull = Math.min(1, dt * 3.8);
      for (let ei = 0; ei < this.enemies.length; ei++) {
        const enemy = this.enemies[ei];
        if (enemy.state === 'ko' || enemy.kind === 'boss') continue;
        const ex = enemy.x + enemy.w * 0.5;
        const ey = enemy.y + enemy.h * 0.5;
        const dx = v.x - ex;
        const dy = v.y - ey;
        const distSq = dx * dx + dy * dy;
        if (distSq <= radSq && distSq > 196) {
          enemy.x += dx * pull;
          if (enemy.kind === 'kelalawar' || enemy.kind === 'boss_bat') {
            enemy.y += dy * pull * 0.65;
          }
        }
      }

      if (v.tickAcc >= 0.34) {
        v.tickAcc = 0;
        const tickDmg = Math.max(4, Math.round(v.damage * 0.42));
        for (let ei = 0; ei < this.enemies.length; ei++) {
          const enemy = this.enemies[ei];
          if (enemy.state === 'ko') continue;
          const dx = enemy.x + enemy.w * 0.5 - v.x;
          const dy = enemy.y + enemy.h * 0.5 - v.y;
          if (dx * dx + dy * dy <= radSq) {
            this.damageEnemy(enemy, tickDmg, false, 20);
          }
        }
        if (dummyBox) {
          const dx = dummyBox.x + dummyBox.w * 0.5 - v.x;
          const dy = dummyBox.y + dummyBox.h * 0.5 - v.y;
          if (dx * dx + dy * dy <= radSq) {
            this.damageTrainingDummy(tickDmg, false);
          }
        }
      }

      if (v.life <= 0) {
        v.active = false;
        this.addShakeTrauma(0.22);
        this.skillVfx.spawn({
          kind: 'curse_sigil',
          x: v.x,
          y: v.y,
          tx: v.x,
          ty: v.y,
          facing: 1,
          radius: v.radius * 0.62,
          angle: 0,
          maxLife: 0.38,
          color: '#E879F9',
          coreColor: '#FEF08A',
          accentColor: '#9333EA',
          orbitCount: 6,
          followPlayer: false,
          trackTargetToPlayer: false,
        });
        this.pool.spawnBurst(v.x, v.y, 20, ['#E879F9', '#9333EA', '#FACC15'], 90, 290, 5, true);
        const popDmg = Math.max(6, Math.round(v.damage * 0.72));
        const popRad = v.radius * 0.92;
        const popRadSq = popRad * popRad;
        for (let ei = 0; ei < this.enemies.length; ei++) {
          const enemy = this.enemies[ei];
          if (enemy.state === 'ko') continue;
          const dx = enemy.x + enemy.w * 0.5 - v.x;
          const dy = enemy.y + enemy.h * 0.5 - v.y;
          if (dx * dx + dy * dy <= popRadSq) {
            this.damageEnemy(enemy, popDmg, v.isCrit, 180);
          }
        }
        if (dummyBox) {
          const dx = dummyBox.x + dummyBox.w * 0.5 - v.x;
          const dy = dummyBox.y + dummyBox.h * 0.5 - v.y;
          if (dx * dx + dy * dy <= popRadSq) {
            this.damageTrainingDummy(popDmg, v.isCrit);
          }
        }
      }
    }
  }

  private updateBoomerangsAndOrbits(dt: number): void {
    const pcx = this.px + this.pw * 0.5;
    const pcy = this.py + this.ph * 0.5;
    const dummyBox = this.getTrainingDummyBox();

    for (let i = 0; i < this.activeBoomerangs.length; i++) {
      const b = this.activeBoomerangs[i];
      if (!b.active) continue;
      b.spin += dt * 16;
      if (b.phase === 'out') {
        const dxStep = b.vx * dt;
        const dyStep = b.vy * dt;
        b.x += dxStep;
        b.y += dyStep;
        b.dist += Math.hypot(dxStep, dyStep);
        if (b.dist >= b.maxDist) {
          b.phase = 'back';
          b.hitIds.clear();
        }
      } else {
        const dx = pcx - b.x;
        const dy = pcy - b.y;
        const distSq = dx * dx + dy * dy;
        if (distSq <= 784) {
          b.active = false;
          b.hitIds.clear();
          continue;
        }
        const invDist = 1 / Math.sqrt(distSq);
        const speed = 720;
        b.x += dx * invDist * speed * dt;
        b.y += dy * invDist * speed * dt;
      }

      for (let ei = 0; ei < this.enemies.length; ei++) {
        const enemy = this.enemies[ei];
        if (enemy.state === 'ko' || b.hitIds.has(enemy.id)) continue;
        const dx = enemy.x + enemy.w * 0.5 - b.x;
        const dy = enemy.y + enemy.h * 0.5 - b.y;
        if (dx * dx + dy * dy <= 1936) {
          b.hitIds.add(enemy.id);
          this.damageEnemy(enemy, b.damage, b.isCrit, 120, 'poison', b.skillLevel);
        }
      }
      if (dummyBox && !b.hitIds.has(-99)) {
        const dx = dummyBox.x + dummyBox.w * 0.5 - b.x;
        const dy = dummyBox.y + dummyBox.h * 0.5 - b.y;
        if (dx * dx + dy * dy <= 2116) {
          b.hitIds.add(-99);
          this.damageTrainingDummy(b.damage, b.isCrit);
        }
      }
    }

    for (let i = 0; i < this.activeOrbitBlades.length; i++) {
      const ob = this.activeOrbitBlades[i];
      if (!ob.active) continue;
      ob.life -= dt;
      ob.tickAcc += dt;
      if (ob.tickAcc >= (ob.kind === 'razor_aura' ? 0.36 : 0.42)) {
        ob.tickAcc = 0;
        const hitR = ob.radius + 26;
        const hitRSq = hitR * hitR;
        const tickDmg = Math.max(4, Math.round(ob.damage * 0.48));
        const elem = ob.kind === 'razor_aura' ? 'burn' : 'poison';
        for (let ei = 0; ei < this.enemies.length; ei++) {
          const enemy = this.enemies[ei];
          if (enemy.state === 'ko') continue;
          const dx = enemy.x + enemy.w * 0.5 - pcx;
          const dy = enemy.y + enemy.h * 0.5 - pcy;
          if (dx * dx + dy * dy <= hitRSq) {
            this.damageEnemy(enemy, tickDmg, ob.isCrit, 80, elem);
          }
        }
        if (dummyBox) {
          const dR = ob.radius + 32;
          const dx = dummyBox.x + dummyBox.w * 0.5 - pcx;
          const dy = dummyBox.y + dummyBox.h * 0.5 - pcy;
          if (dx * dx + dy * dy <= dR * dR) {
            this.damageTrainingDummy(tickDmg, ob.isCrit);
          }
        }
      }
      if (ob.life <= 0) {
        ob.active = false;
      }
    }
  }

  private getTrainingDummyBox(): { x: number; y: number; w: number; h: number } | null {
    if (this.mode !== 'lobby') return null;
    this.getLobbyProps();
    return this.cachedDummyBox;
  }

  private damageTrainingDummy(damage: number, isCrit: boolean): void {
    const box = this.getTrainingDummyBox();
    if (!box) return;
    this.dummyHitTimer = 0.16;
    this.dummyLastHitAt = this.ambientTime;
    this.dummyIdleSec = 0;
    this.dummyLastHit = damage;
    this.dummyMaxHit = Math.max(this.dummyMaxHit, damage);
    this.dummyHitsLog.push({ t: this.ambientTime, dmg: damage });
    gameAudio.playHit(isCrit);
    this.pool.spawnBurst(
      box.x + box.w * 0.5,
      box.y + 44,
      isCrit ? 14 : 7,
      isCrit ? ['#FACC15', '#F97316', '#FFFFFF'] : ['#C084FC', '#F3E8FF'],
      65,
      200,
      4,
      isCrit
    );
    this.pool.spawnText(
      box.x + box.w * 0.5,
      box.y - 24,
      `${damage}`,
      isCrit ? '#FACC15' : '#F3E8FF',
      isCrit ? 1.35 : 1.05,
      isCrit ? 'crit' : 'normal',
      isCrit ? 'CRIT!' : '',
      true
    );
    this.emitHud(true);
  }

  private updateLobbyAutoDummyAttack(): void {
    if (this.dashTimer > 0 || this.slashCooldown > 0) return;
    const dBox = this.getTrainingDummyBox();
    if (!dBox) return;
    const pcx = this.px + this.pw * 0.5;
    const pcy = this.py + this.ph * 0.5;
    const dcx = dBox.x + dBox.w * 0.5;
    const dcy = dBox.y + dBox.h * 0.5;
    const edx = dcx - pcx;
    const edy = Math.abs(dcy - pcy);
    const basicRange = this.save.selectedCharacter === 'witch' ? 190 : 108;
    if (Math.abs(edx) <= basicRange && edy <= 115) {
      const kb = this.save.keybindings;
      const moveLeft = this.keysHeld.has(kb.left) || this.keysHeld.has('ArrowLeft') || this.touchMoveDir === -1;
      const moveRight = this.keysHeld.has(kb.right) || this.keysHeld.has('ArrowRight') || this.touchMoveDir === 1;
      if (!moveLeft && !moveRight && edx !== 0) {
        this.facing = edx >= 0 ? 1 : -1;
      }
      this.slashBuffer = 0.12;
    }
  }

  private updateAutoCombat(): void {
    if (this.dashTimer > 0) return;
    const pcx = this.px + this.pw * 0.5;
    const pcy = this.py + this.ph * 0.5;

    let nearestEnemy: EnemyEntity | null = null;
    let nearestDistSq = Infinity;

    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e.state === 'ko') continue;
      const dxE = e.x + e.w * 0.5 - pcx;
      const dyE = e.y + e.h * 0.5 - pcy;
      const dSq = dxE * dxE + dyE * dyE;
      if (dSq < nearestDistSq) {
        nearestDistSq = dSq;
        nearestEnemy = e;
      }
    }

    if (!nearestEnemy) return;
    const edx = nearestEnemy.x + nearestEnemy.w * 0.5 - pcx;
    const edy = Math.abs(nearestEnemy.y + nearestEnemy.h * 0.5 - pcy);

    const kb = this.save.keybindings;
    const moveLeft = this.keysHeld.has(kb.left) || this.keysHeld.has('ArrowLeft') || this.touchMoveDir === -1;
    const moveRight = this.keysHeld.has(kb.right) || this.keysHeld.has('ArrowRight') || this.touchMoveDir === 1;
    const userMoving = moveLeft || moveRight;

    // Auto Basic Attack is always active when enemies enter range (no manual attack button required)
    const basicRange = this.save.selectedCharacter === 'witch' ? 350 : 134;
    if (Math.abs(edx) <= basicRange && edy <= 125 && this.slashCooldown <= 0) {
      if (!userMoving && edx !== 0) {
        this.facing = edx >= 0 ? 1 : -1;
      }
      this.slashBuffer = 0.12;
    }

    // Auto ON -> automatically cast Character Active Skills (1 slot for Ren, 3 slots for others) when enemies are within range!
    // Auto OFF -> manual skill casting.
    if (!this.autoCombat) return;
    if (Math.abs(edx) <= 380 && edy <= 210) {
      const isRen = this.save.selectedCharacter === 'ren';
      const maxSlots = isRen ? 1 : 3;
      const activeBar = this.getActiveSkillBar();
      for (let slot = 0; slot < maxSlots; slot++) {
        const skillId = activeBar[slot];
        const def = ACTIVE_SKILLS[skillId];
        if (def && this.skillCooldowns[slot] <= 0 && (isRen || this.mp >= def.mpCost)) {
          if (!userMoving && edx !== 0) {
            this.facing = edx >= 0 ? 1 : -1;
          }
          this.tryCastSkill(slot as 0 | 1 | 2);
          break;
        }
      }
    }
  }

  // Stage Sub-Skills auto-attack automatically whenever any enemy enters their range (independent of Auto ON/OFF!)
  private updateSubSkillAutoFire(): void {
    if (this.runSubSkills.length === 0 || this.enemies.length === 0) return;
    if (this.autoSubSkillDelay > 0) return;

    const isRen = this.save.selectedCharacter === 'ren';
    const pcx = this.px + this.pw * 0.5;
    const pcy = this.py + this.ph * 0.5;

    for (let s = 0; s < this.runSubSkills.length; s++) {
      const sub = this.runSubSkills[s];
      const def = SUB_SKILLS[sub.id];
      if (!def || this.subSkillCooldowns[s] > 0 || (!isRen && this.mp < def.mpCost)) continue;
      const scaledStats = getSubSkillScaledStats(sub.id, sub.level);
      const maxRangeSq = scaledStats.range * scaledStats.range;

      let targetEnemy: EnemyEntity | null = null;
      let bestDistSq = Infinity;
      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        if (e.state === 'ko') continue;
        const dxE = e.x + e.w * 0.5 - pcx;
        const dyE = e.y + e.h * 0.5 - pcy;
        const dSq = dxE * dxE + dyE * dyE;
        if (dSq <= maxRangeSq && dSq < bestDistSq) {
          bestDistSq = dSq;
          targetEnemy = e;
        }
      }

      if (targetEnemy) {
        this.tryCastSubSkill(s);
        this.autoSubSkillDelay = 0.35;
        break;
      }
    }
  }

  private updatePlayerMovement(dt: number): void {
    const kb = this.save.keybindings;
    const moveLeft = this.keysHeld.has(kb.left) || this.keysHeld.has('ArrowLeft') || this.touchMoveDir === -1;
    const moveRight = this.keysHeld.has(kb.right) || this.keysHeld.has('ArrowRight') || this.touchMoveDir === 1;
    const dir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
    const overdriveMoveMult = this.auraOverdriveTimer > 0 ? 1.12 : 1.0;

    if (this.demonStepTimer > 0) {
      this.demonStepTimer = Math.max(0, this.demonStepTimer - dt);
      this.pvx = this.facing * 1080;
      this.pvy = 0;
      this.demonStepAfterimageAcc += dt;
      const wVfx = getWeaponSkillVfxPalette(this.save);
      if (this.demonStepAfterimageAcc >= 0.032) {
        this.demonStepAfterimageAcc = 0;
        const stepFrame = resolveVelveraCompactRunFrame(this.velveraRunDist);
        this.pool.spawnAfterimage(this.px, this.py, this.facing, wVfx.primary, stepFrame);
      }
      const pcx = this.px + this.pw * 0.5;
      const pcy = this.py + this.ph * 0.5;
      for (let ei = 0; ei < this.enemies.length; ei++) {
        const enemy = this.enemies[ei];
        if (enemy.state === 'ko' || this.demonStepHitIds.has(enemy.id)) continue;
        const ex = enemy.x + enemy.w * 0.5;
        const ey = enemy.y + enemy.h * 0.5;
        if (Math.abs(ex - pcx) <= 78 && Math.abs(ey - pcy) <= 105) {
          this.demonStepHitIds.add(enemy.id);
          const { damage, isCrit } = calculateSkillDamage(
            this.stats,
            'phantom_blink',
            this.demonStepSkillLevel,
            Math.random,
            this.demonStepChainMult
          );
          this.damageEnemy(enemy, Math.max(4, Math.round(damage * 0.52)), isCrit, 160);
        }
      }
      const dBoxStep = this.getTrainingDummyBox();
      if (dBoxStep && !this.demonStepHitIds.has(-99)) {
        const dex = dBoxStep.x + dBoxStep.w * 0.5;
        if (Math.abs(dex - pcx) <= 84 && Math.abs(dBoxStep.y + dBoxStep.h * 0.5 - pcy) <= 115) {
          this.demonStepHitIds.add(-99);
          const { damage, isCrit } = calculateSkillDamage(
            this.stats,
            'phantom_blink',
            this.demonStepSkillLevel,
            Math.random,
            this.demonStepChainMult
          );
          this.damageTrainingDummy(Math.max(4, Math.round(damage * 0.52)), isCrit);
        }
      }
    } else if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      if (Math.random() < 0.65) {
        const wVfx = getWeaponSkillVfxPalette(this.save);
        const charId = this.save.selectedCharacter;
        const dashFrame =
          charId === 'ren'
            ? 'slash1'
            : charId === 'velvera'
              ? (Math.floor(this.ambientTime * 28) % 2 === 0 ? 'run11' : 'run15')
              : charId === 'luna'
                ? 'slash_seq_2'
                : charId === 'lyra'
                  ? 'run4'
                  : 'cast';
        this.pool.spawnAfterimage(this.px, this.py, this.facing, wVfx.primary, dashFrame);
      }
    } else if (
      this.skillAnim &&
      this.skillAnim.style === 'instant_blink' &&
      this.skillAnim.timer > 0.06
    ) {
      this.facing = this.renBlinkFacing;
      this.pvx *= Math.max(0, 1 - dt * 18);
    } else {
      const targetSpeed =
        this.save.selectedCharacter === 'velvera'
          ? getVelveraTargetMoveSpeed(
              dir as -1 | 0 | 1,
              this.stats.moveSpeedMult,
              overdriveMoveMult
            )
          : dir * 365 * this.stats.moveSpeedMult * overdriveMoveMult;
      const accel = this.grounded ? 2600 : 1750;
      if (this.pvx < targetSpeed) {
        this.pvx = Math.min(targetSpeed, this.pvx + accel * dt);
      } else if (this.pvx > targetSpeed) {
        this.pvx = Math.max(targetSpeed, this.pvx - accel * dt);
      }
      if (dir !== 0 && this.slashTimer <= 0) {
        this.facing = dir > 0 ? 1 : -1;
      }
    }

    if (this.grounded) {
      this.coyoteTimer = 0.1;
      this.airJumpsRemaining = this.stats.hasDoubleJump ? 1 : 0;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.jumpBuffer > 0 && this.coyoteTimer > 0) {
      this.pvy = -690;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBuffer = 0;
      this.squashX = 0.84;
      this.squashY = 1.18;
      gameAudio.playJump();
      const dustCol =
        this.save.selectedCharacter === 'lyra'
          ? '#F97316'
          : this.save.selectedCharacter === 'lyria'
            ? '#38BDF8'
            : this.save.selectedCharacter === 'ren'
              ? '#F59E0B'
              : this.save.selectedCharacter === 'witch'
                ? '#E879F9'
                : getWeaponSkillVfxPalette(this.save).primary;
      this.pool.spawnBurst(this.px + this.pw * 0.5, this.py + this.ph, 5, [dustCol, '#475569'], 30, 90, 3);
    } else if (this.jumpBuffer > 0 && !this.grounded && this.airJumpsRemaining > 0) {
      // Double Jump from Boots!
      this.airJumpsRemaining--;
      this.pvy = -650;
      this.jumpBuffer = 0;
      this.squashX = 0.82;
      this.squashY = 1.2;
      gameAudio.playJump();
      this.pool.spawnBurst(this.px + this.pw * 0.5, this.py + this.ph, 10, ['#38BDF8', '#E0F2FE', '#FACC15'], 45, 130, 4, true);
    }

    if (
      this.dashTimer <= 0 &&
      this.demonStepTimer <= 0 &&
      !(this.skillAnim && this.skillAnim.style === 'instant_blink' && this.skillAnim.timer > 0.06)
    ) {
      this.pvy += GRAVITY * dt;
    } else {
      this.pvy = 0;
    }

    const prevBottom = this.py + this.ph;
    this.px += this.pvx * dt;
    this.py += this.pvy * dt;

    if (this.grounded && Math.abs(this.pvx) > 12) {
      const absPvx = Math.abs(this.pvx);
      const stepDelta = absPvx * dt;
      this.heroRunDist += stepDelta;
      this.velveraRunDist += stepDelta;
      const isVelvera = this.save.selectedCharacter === 'velvera';
      const isRenHero = this.save.selectedCharacter === 'ren';
      const runPhase = isVelvera
        ? Math.floor(this.velveraRunDist / VELVERA_COMPACT_RUN_STRIDE_PX) % VELVERA_RUN_KEYFRAMES_30FPS.length
        : isRenHero
          ? Math.floor(this.heroRunDist / REN_COMPACT_RUN_STRIDE_PX) % REN_RUN_KEYFRAMES_30FPS.length
          : Math.floor(this.heroRunDist / HERO_RUN_STRIDE_PX) % 8;
      if (runPhase !== this.lastRunFootstepPhase) {
        this.lastRunFootstepPhase = runPhase;
        const isStepContact =
          isVelvera || isRenHero
            ? runPhase === 0 || runPhase === 5
            : runPhase === 0 || runPhase === 4;
        if (isStepContact && absPvx > 120) {
          this.pool.spawnBurst(
            this.px + this.pw * 0.5 - this.facing * 6,
            this.py + this.ph - 2,
            2,
            ['#94A3B8', '#475569'],
            16,
            46,
            2,
            false
          );
        }
      }
    } else {
      this.lastRunFootstepPhase = -1;
    }

    const activeW = this.getActiveWorldW();
    this.px = Math.max(24, Math.min(activeW - this.pw - 24, this.px));

    const dropDown = this.keysHeld.has(kb.down) || this.keysHeld.has('ArrowDown') || this.touchDown;

    let landed = false;
    if (this.mode !== 'lobby' && this.pvy >= 0 && !dropDown) {
      for (const plat of this.currentLayout.platforms) {
        const horiz = this.px + this.pw > plat.x + 8 && this.px < plat.x + plat.w - 8;
        if (horiz && prevBottom <= plat.y + 14 && this.py + this.ph >= plat.y) {
          this.py = plat.y - this.ph;
          this.pvy = 0;
          landed = true;
          break;
        }
      }
    }

    const floorY = this.mode === 'lobby' ? LOBBY_GROUND_Y : this.getTerrainYAt(this.px + this.pw * 0.5);
    if (this.py + this.ph >= floorY) {
      this.py = floorY - this.ph;
      this.pvy = 0;
      landed = true;
    }

    if (landed && !this.grounded) {
      this.squashX = 1.2;
      this.squashY = 0.8;
      this.airJumpsRemaining = this.stats.hasDoubleJump ? 1 : 0;
    }
    this.grounded = landed;
    this.px = safeFinite(this.px, 240);
    this.py = safeFinite(this.py, floorY - this.ph);
    this.pvx = safeFinite(this.pvx, 0);
    this.pvy = safeFinite(this.pvy, 0);
    this.squashX = safeFinite(this.squashX, 1);
    this.squashY = safeFinite(this.squashY, 1);
  }

  private handlePlayerActions(): void {
    const isLuna = this.save.selectedCharacter === 'luna';
    const isLyra = this.save.selectedCharacter === 'lyra';
    const isWitch = this.save.selectedCharacter === 'witch';
    const isLyria = this.save.selectedCharacter === 'lyria';
    const isRen = this.save.selectedCharacter === 'ren';
    const wVfx = getWeaponSkillVfxPalette(this.save);
    const overdriveAtkMult = this.auraOverdriveTimer > 0 ? 1.12 : this.lunaFrenzyTimer > 0 ? 1.15 : 1.0;
    const chainSpeedMult = 1 + this.comboChain.atkSpeedBonus;
    const lunaSoulMult = isLuna ? 1 + Math.min(0.3, this.lunaSoulStacks * 0.015) : 1;
    const chainDmgMult = (1 + this.comboChain.damageBonus) * lunaSoulMult;

    const canActDuringBlink = canInterruptRenBlink(
      this.skillAnim?.style,
      this.skillAnim?.timer ?? 0
    );
    if (!canActDuringBlink) {
      this.dashBuffer = Math.min(this.dashBuffer, 0.14);
      this.slashBuffer = Math.min(this.slashBuffer, 0.14);
    }

    if (canActDuringBlink && this.dashBuffer > 0 && this.dashCooldown <= 0) {
      this.dashBuffer = 0;
      this.dashTimer = 0.16;
      this.dashCooldown = 0.72;
      this.invulnTimer = Math.max(this.invulnTimer, 0.22);
      const charId = this.save.selectedCharacter;
      const moveProfile = getCharacterMovementProfile(charId);
      const pcx = this.px + this.pw * 0.5;
      const pcy = this.py + this.ph * 0.5;
      if (charId === 'ren') {
        // Ren instantaneous blink dash with spatial tear + katana vanish (never dash slide)
        this.slashTimer = 0;
        this.clearRenCombatVfxAndActions();
        const startX = pcx;
        const activeW = this.getActiveWorldW();
        this.px = Math.max(24, Math.min(activeW - this.pw - 24, this.px + this.facing * 145));
        const endX = this.px + this.pw * 0.5;
        this.pvx = this.facing * 260;
        this.pvy = 0;
        this.dashTimer = 0.11;
        this.pool.spawnAfterimage(startX - this.pw * 0.5, this.py, this.facing, wVfx.primary, 'slash1');
        this.skillVfx.spawn({
          kind: 'ren_vanish_flash',
          x: startX,
          y: pcy,
          tx: startX,
          ty: pcy,
          facing: this.facing,
          radius: 44,
          angle: 0,
          maxLife: 0.2,
          color: wVfx.primary,
          coreColor: wVfx.core,
          accentColor: wVfx.accent,
          orbitCount: 2,
          followPlayer: false,
          trackTargetToPlayer: false,
        });
        this.skillVfx.spawn({
          kind: 'ren_blink_tear',
          x: startX,
          y: pcy,
          tx: endX,
          ty: pcy,
          facing: this.facing,
          radius: 46,
          angle: 0,
          maxLife: 0.26,
          color: wVfx.primary,
          coreColor: wVfx.core,
          accentColor: wVfx.accent,
          orbitCount: 2,
          followPlayer: false,
          trackTargetToPlayer: false,
        });
      } else {
        this.pvx = this.facing * 820;
        this.pvy = 0;
        const skinVariant = charId === 'velvera' ? getVelveraSkinTheme(this.save.weapon.style) : undefined;
        this.skillVfx.spawn({
          kind: moveProfile.vfxKind,
          x: pcx,
          y: pcy,
          tx: pcx + this.facing * 120,
          ty: pcy,
          facing: this.facing,
          radius: 52,
          angle: 0,
          maxLife: 0.26,
          color: wVfx.primary,
          coreColor: wVfx.core,
          accentColor: wVfx.accent,
          orbitCount: 3,
          followPlayer: false,
          trackTargetToPlayer: false,
          variant: skinVariant,
        });
      }
      gameAudio.playDash();
      const cols = [wVfx.core, wVfx.primary, wVfx.accent];
      this.pool.spawnBurst(this.px + this.pw * 0.5, this.py + this.ph * 0.5, 10, cols, 50, 180, 4, true);
    }

    if (canActDuringBlink && this.slashBuffer > 0 && this.slashCooldown <= 0) {
      this.slashBuffer = 0;
      this.comboStep = this.comboResetTimer > 0 ? (this.comboStep % 3) + 1 : 1;
      this.comboResetTimer = 0.65;

      const cdBase = isRen
        ? (this.comboStep === 3 ? 0.34 : 0.26)
        : (this.comboStep === 3 ? 0.34 : 0.22);
      const rawCooldown = cdBase / (this.stats.attackSpeedMult * overdriveAtkMult * chainSpeedMult);
      let renStrikeDelay = 0.08;
      if (isRen) {
        const renTimings = computeRenBasicAtk8Timings(rawCooldown);
        this.slashMaxTimer = renTimings.maxTimer;
        this.slashCooldown = Math.max(rawCooldown, this.slashMaxTimer + 0.015);
        renStrikeDelay = renTimings.strikeDelay;
      } else {
        this.slashCooldown = rawCooldown;
        this.slashMaxTimer = Math.max(0.22, Math.min(0.32, this.slashCooldown * 0.9));
      }
      this.slashTimer = this.slashMaxTimer;
      this.pvx += this.facing * (isWitch || isLyria ? 45 : this.comboStep === 3 ? 195 : isRen ? 120 : 95);

      gameAudio.playSlash(this.comboStep);
      const cx = this.px + this.pw * 0.5 + this.facing * 26;
      const cy = this.py + this.ph * 0.45;
      const reach = isLuna
        ? 76
        : isRen
          ? 78
          : isLyra
            ? 66
            : isWitch || isLyria
              ? 68
              : this.save.weapon.style === 'amethyst_crescent'
                ? 74
                : 62;

      const mult =
        getBasicAttackComboMultiplier(this.save.selectedCharacter, this.comboStep) *
        (this.auraOverdriveTimer > 0 ? 1.08 : 1.0) *
        chainDmgMult;

      if (isLuna) {
        if (this.comboStep === 1) {
          this.pool.spawnSlashArc(cx + this.facing * 12, cy - 4, this.facing, reach, -1.05, 0.85, wVfx.core, wVfx.primary, 7, 0.16, 'basic');
          this.pool.spawnBurst(cx + this.facing * 42, cy, 6, [wVfx.core, wVfx.primary, wVfx.accent], 55, 165, 3, true);
        } else if (this.comboStep === 2) {
          this.pool.spawnSlashArc(cx + this.facing * 10, cy - 8, this.facing, reach + 6, -1.35, 0.72, wVfx.core, wVfx.primary, 8, 0.17, 'basic');
          this.pool.spawnBurst(cx + this.facing * 44, cy - 12, 7, [wVfx.core, wVfx.primary], 65, 190, 3, true);
        } else {
          this.pool.spawnSlashArc(cx + this.facing * 14, cy, this.facing, reach + 18, -1.65, 1.55, wVfx.core, wVfx.primary, 10, 0.21, 'basic');
          this.pool.spawnBurst(cx + this.facing * 48, cy + 4, 11, [wVfx.core, wVfx.primary, wVfx.accent], 85, 240, 4, true);
        }
      } else if (isWitch) {
        // Seraphina casts sharp violet-magenta Magic Wave arcs & Celestial bolts from her Celestial Staff
        this.skillVfx.spawn({
          kind: 'stardust_star_wave',
          x: cx + this.facing * 16,
          y: cy - 6,
          tx: cx + this.facing * 64,
          ty: cy - 6,
          facing: this.facing,
          radius: this.comboStep === 3 ? 68 : 50,
          angle: 0,
          maxLife: 0.26,
          color: wVfx.primary,
          coreColor: '#FDF4FF',
          accentColor: '#F472B6',
          orbitCount: 2,
          followPlayer: false,
          trackTargetToPlayer: false,
        });
        this.pool.spawnBurst(cx + this.facing * 18, cy - 8, 9, [wVfx.primary, '#F472B6', '#FDF4FF'], 55, 175, 4, true);
        const bolts = this.comboStep === 3 ? 2 : 1;
        for (let b = 0; b < bolts; b++) {
          const { damage, isCrit } = calculateSlashDamage(
            this.stats,
            mult * (bolts > 1 ? 0.68 : 1.0),
            Math.random,
            1,
            this.save.selectedCharacter
          );
          this.spawnProjectile({
            fromPlayer: true,
            x: cx + this.facing * 18,
            y: cy - 8 + (b === 1 ? -14 : 0),
            vx: this.facing * 700,
            vy: b === 1 ? -24 : 0,
            radius: this.comboStep === 3 ? 17 : 13,
            damage,
            isCrit,
            pierce: this.comboStep === 3 ? 2 : 1,
            life: 0.92,
            color: wVfx.primary,
            coreColor: '#FDF4FF',
            kind: 'witch_bolt',
          });
        }
      } else if (isLyria) {
        // Lyria casts multi-stop blue->gold->turquoise Spell Book Magic Waves
        this.skillVfx.spawn({
          kind: 'astral_light_cross',
          x: cx + this.facing * 20,
          y: cy - 8,
          tx: cx + this.facing * 20,
          ty: cy - 8,
          facing: this.facing,
          radius: this.comboStep === 3 ? 52 : 36,
          angle: this.comboStep * 0.25,
          maxLife: 0.24,
          color: wVfx.primary,
          coreColor: wVfx.accent,
          accentColor: '#FFFFFF',
          orbitCount: 2,
          followPlayer: false,
          trackTargetToPlayer: false,
        });
        this.pool.spawnBurst(cx + this.facing * 18, cy - 8, 8, [wVfx.primary, wVfx.accent, '#FEF9C3'], 55, 175, 4, true);
        const bolts = this.comboStep === 3 ? 2 : 1;
        for (let b = 0; b < bolts; b++) {
          const { damage, isCrit } = calculateSlashDamage(
            this.stats,
            mult * (bolts > 1 ? 0.68 : 1.0),
            Math.random,
            1,
            this.save.selectedCharacter
          );
          this.spawnProjectile({
            fromPlayer: true,
            x: cx + this.facing * 18,
            y: cy - 8 + (b === 1 ? -14 : 0),
            vx: this.facing * 710,
            vy: b === 1 ? -22 : 0,
            radius: this.comboStep === 3 ? 18 : 14,
            damage,
            isCrit,
            pierce: this.comboStep === 3 ? 3 : 1,
            life: 0.94,
            color: wVfx.primary,
            coreColor: wVfx.accent,
            kind: 'magic_wave',
          });
        }
      } else if (isRen) {
        // 8-frame Basic Attack sheet already integrates Ren's fiery slash arc & dust per frame;
        // clear legacy 24-frame overlay and emit only subtle skin-tinted spark particles on swing
        this.skillVfx.clearByKind('ren_basic_atk_sheet_vfx');
        this.pool.spawnBurst(cx + this.facing * 28, cy - 2, 5, [wVfx.core, wVfx.primary, wVfx.accent], 55, 165, 2.5, true);
      } else if (isLyra) {
        if (this.comboStep === 1) {
          this.pool.spawnSlashArc(cx + this.facing * 12, cy - 6, this.facing, 52, -0.55, 0.55, '#FEF08A', wVfx.primary, 7, 0.15, 'basic');
          this.pool.spawnBurst(cx + this.facing * 24, cy - 6, 8, ['#FEF08A', wVfx.primary, wVfx.accent], 60, 190, 4, true);
        } else if (this.comboStep === 2) {
          this.pool.spawnSlashArc(cx, cy - 8, this.facing, 68, -1.35, 0.65, '#FEF08A', wVfx.primary, 8, 0.17, 'basic');
          this.pool.spawnBurst(cx + this.facing * 20, cy - 12, 10, ['#FEF08A', wVfx.primary], 70, 210, 4, true);
        } else {
          this.pool.spawnSlashArc(cx, cy, this.facing, 82, -1.75, 1.75, '#FEF08A', wVfx.primary, 11, 0.21, 'basic');
          this.pool.spawnBurst(cx + this.facing * 24, cy, 14, ['#FEF08A', wVfx.primary, '#EA580C'], 80, 240, 5, true);
        }
      } else {
        if (this.comboStep === 1) {
          this.pool.spawnSlashArc(cx, cy - 4, this.facing, reach + 4, -1.05, 0.85, wVfx.core, wVfx.primary, 7, 0.16, 'basic');
          this.pool.spawnBurst(cx + this.facing * 26, cy - 4, 8, [wVfx.core, wVfx.primary, wVfx.accent], 60, 180, 3, true);
        } else if (this.comboStep === 2) {
          this.pool.spawnSlashArc(cx, cy - 6, this.facing, reach + 10, -1.35, 1.15, wVfx.core, wVfx.primary, 8, 0.17, 'basic');
          this.pool.spawnSlashArc(cx + this.facing * 8, cy + 4, this.facing, reach - 6, 0.85, -0.95, wVfx.core, wVfx.accent, 5, 0.15, 'basic');
          this.pool.spawnBurst(cx + this.facing * 30, cy - 2, 10, [wVfx.core, wVfx.primary], 70, 200, 4, true);
        } else {
          this.pool.spawnSlashArc(cx, cy, this.facing, reach + 22, -1.75, 1.75, wVfx.core, wVfx.primary, 11, 0.21, 'basic');
          this.pool.spawnSlashArc(cx + this.facing * 6, cy - 4, this.facing, reach + 8, -1.15, 1.25, wVfx.core, wVfx.accent, 7, 0.18, 'basic');
          this.pool.spawnBurst(cx + this.facing * 34, cy, 14, [wVfx.core, wVfx.primary, wVfx.accent], 85, 240, 4, true);
        }
      }

      const applyMeleeSlashImpact = () => {
        const hitBox = this.scratchHitBox;
        hitBox.x = this.facing === 1 ? this.px + 12 : this.px + this.pw - 12 - (reach + 38);
        hitBox.y = this.py - 14;
        hitBox.w = reach + 38;
        hitBox.h = this.ph + 26;

        for (const enemy of this.enemies) {
          if (enemy.state === 'ko') continue;
          if (aabbOverlap(hitBox, enemy)) {
            const { damage, isCrit } = calculateSlashDamage(
              this.stats,
              isWitch || isLyria ? mult * 0.45 : mult,
              Math.random,
              1,
              this.save.selectedCharacter
            );
            this.damageEnemy(enemy, damage, isCrit, this.comboStep === 3 ? 280 : 140);
          }
        }

        const dummyBox = this.getTrainingDummyBox();
        if (dummyBox && aabbOverlap(hitBox, dummyBox)) {
          const { damage, isCrit } = calculateSlashDamage(
            this.stats,
            isWitch || isLyria ? mult * 0.45 : mult,
            Math.random,
            1,
            this.save.selectedCharacter
          );
          this.damageTrainingDummy(damage, isCrit);
        }
      };

      if (isRen) {
        // Align active katana hitbox strictly with fire-slash arc frames (frames 8..9)
        const atkGen = ++this.renActionGen;
        this.queueDelayedSkillEvent({
          delay: renStrikeDelay,
          run: () => {
            if (atkGen === this.renActionGen) {
              applyMeleeSlashImpact();
            }
          },
        });
      } else {
        applyMeleeSlashImpact();
      }
    }
  }

  private applyComboChainTrigger(tag: ActiveSkillId | SubSkillId): void {
    const chainTag = tag in SUB_SKILLS ? SUB_SKILLS[tag as SubSkillId].chainTag : ACTIVE_SKILLS[tag as ActiveSkillId].chainTag;
    const { nextState, triggeredBuff } = recordSkillChain(this.comboChain, chainTag, this.ambientTime);
    this.comboChain = nextState;
    if (triggeredBuff) {
      const cx = this.px + this.pw * 0.5;
      const bonusParts: string[] = [];
      if (triggeredBuff.atkSpeedBonus > 0) bonusParts.push(`+${formatPctValue(triggeredBuff.atkSpeedBonus)} SPD`);
      if (triggeredBuff.damageBonus > 0) bonusParts.push(`+${formatPctValue(triggeredBuff.damageBonus)} DMG`);
      this.pool.spawnText(
        cx,
        this.py - 28,
        `${triggeredBuff.name} (${bonusParts.join(' · ')})`,
        '#FACC15',
        1.05,
        'chain',
        'COMBO CHAIN!'
      );
      this.pool.spawnBurst(cx, this.py + this.ph * 0.4, 16, ['#FACC15', '#C084FC', '#38BDF8'], 70, 230, 4, true);
    }
  }

  private tryCastSkill(slot: 0 | 1 | 2): void {
    const isRen = this.save.selectedCharacter === 'ren';
    if (isRen && slot > 0) return;

    const activeBar = this.getActiveSkillBar();
    const skillId = activeBar[slot];
    const def = ACTIVE_SKILLS[skillId];
    if (!def) return;
    const skillLevel = Math.max(1, this.save.skillLevels[skillId] ?? 1);

    if (this.skillCooldowns[slot] > 0 || (!isRen && this.mp < def.mpCost)) return;

    if (!isRen) {
      this.mp -= def.mpCost;
    } else {
      this.mp = this.stats.maxMp;
    }
    this.skillCooldowns[slot] =
      skillId === 'ren_blink'
        ? def.cooldown
        : def.cooldown * (1 - this.stats.cooldownReduction);
    const animMeta: {
      style:
        | 'sweep'
        | 'dash'
        | 'channel'
        | 'leap'
        | 'demon_sprint'
        | 'instant_blink'
        | 'reaper_rush'
        | 'chi_dash'
        | 'mage_blink'
        | 'astral_glide';
      duration: number;
    } =
      skillId === 'phantom_blink'
        ? { style: 'demon_sprint', duration: 0.34 }
        : skillId === 'ren_blink'
          ? { style: 'instant_blink', duration: 0.28 }
          : skillId === 'luna_umbral_rush'
            ? { style: 'reaper_rush', duration: 0.36 }
            : skillId === 'lyra_fist_rush' || skillId === 'lyra_phoenix_uppercut'
              ? { style: 'chi_dash', duration: 0.36 }
              : skillId === 'witch_void_vortex'
                ? { style: 'mage_blink', duration: 0.38 }
                : skillId === 'lyria_dash_spell'
                  ? { style: 'astral_glide', duration: 0.38 }
                  : skillId === 'luna_soul_harvest' ||
                      skillId === 'lyra_aura_overdrive' ||
                      skillId === 'witch_arcane_lightning' ||
                      skillId === 'witch_chrono_nova' ||
                      skillId === 'lyria_astral_vortex' ||
                      skillId === 'lyria_dark_tome' ||
                      skillId === 'lyria_divine_shield'
                    ? { style: 'channel', duration: 0.42 }
                    : skillId === 'demon_eclipse' ||
                        skillId === 'lyra_cyclone_kick' ||
                        skillId === 'witch_starfall_meteor' ||
                        skillId === 'luna_abyssal_execution' ||
                        skillId === 'lyra_earthshaker_slam'
                      ? { style: 'leap', duration: 0.40 }
                      : { style: 'sweep', duration: 0.38 };
    this.skillAnim = {
      skillId,
      timer: animMeta.duration,
      duration: animMeta.duration,
      style: animMeta.style,
    };
    if (
      animMeta.style === 'dash' ||
      animMeta.style === 'sweep' ||
      animMeta.style === 'demon_sprint' ||
      animMeta.style === 'reaper_rush' ||
      animMeta.style === 'chi_dash'
    ) {
      this.squashX = 1.09;
      this.squashY = 0.92;
    } else {
      this.squashX = 0.93;
      this.squashY = 1.08;
    }
    gameAudio.playSkill();
    this.applyComboChainTrigger(skillId);

    const chainDmgMult = 1 + this.comboChain.damageBonus;
    const wVfx = getWeaponSkillVfxPalette(this.save);
    const cx = this.px + this.pw * 0.5;
    const cy = this.py + this.ph * 0.5;

    const lunaStyle =
      LUNA_SCYTHE_STYLES[this.save.lunaWeapon?.style ?? 'umbral_crescent_scythe'] ??
      LUNA_SCYTHE_STYLES.umbral_crescent_scythe;

    if (skillId === 'luna_soul_harvest') {
      // Lifesteal Cast Activation: crimson-violet reaping scythe crescent + inward shadow blades + blood drain tendrils
      this.comboStep = 3;
      this.addShakeTrauma(0.3);
      this.lunaCastFx = { kind: 'lifesteal', timer: 0.3, maxTimer: 0.3 };
      this.skillVfx.spawn({
        kind: 'inward_motes',
        x: cx,
        y: cy,
        tx: cx,
        ty: cy,
        facing: this.facing,
        radius: 68,
        angle: 0,
        maxLife: 0.3,
        color: '#E11D48',
        coreColor: '#F5D0FE',
        accentColor: '#9333EA',
        orbitCount: 6,
        followPlayer: true,
        trackTargetToPlayer: false,
      });
      const reapX = cx + this.facing * 26;
      this.skillVfx.spawn({
        kind: 'blood_scythe_reap',
        x: reapX,
        y: cy + 2,
        tx: reapX,
        ty: cy + 2,
        facing: this.facing,
        radius: 150,
        angle: 0,
        maxLife: 0.56,
        color: '#F43F5E',
        coreColor: '#FFE4E6',
        accentColor: '#C026D3',
        orbitCount: 4,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.pool.spawnSlashArc(cx + this.facing * 20, cy - 4, this.facing, 132, -1.85, 1.75, '#FFE4E6', '#F43F5E', 13, 0.25, 'skill');
      this.pool.spawnBurst(cx + this.facing * 36, cy, 18, ['#F43F5E', '#C026D3', '#F5D0FE'], 85, 260, 4, true);

      let hits = 0;
      for (const enemy of this.enemies) {
        if (enemy.state === 'ko') continue;
        const ex = enemy.x + enemy.w * 0.5;
        const ey = enemy.y + enemy.h * 0.5;
        if (Math.hypot(ex - reapX, ey - cy) < 175) {
          const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
          this.damageEnemy(enemy, damage, isCrit, 210);
          this.skillVfx.spawn({
            kind: 'drain_tendril',
            x: ex,
            y: ey,
            tx: cx,
            ty: cy,
            facing: this.facing,
            radius: 40,
            angle: 0,
            maxLife: 0.58,
            color: '#E11D48',
            coreColor: '#F5D0FE',
            accentColor: '#4ADE80',
            orbitCount: 3,
            followPlayer: false,
            trackTargetToPlayer: true,
          });
          hits++;
        }
      }
      const dBoxL1 = this.getTrainingDummyBox();
      if (dBoxL1) {
        const dx = dBoxL1.x + dBoxL1.w * 0.5;
        const dy = dBoxL1.y + dBoxL1.h * 0.5;
        if (Math.hypot(dx - cx, dy - cy) < 185) {
          const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
          this.damageTrainingDummy(damage, isCrit);
          this.skillVfx.spawn({
            kind: 'drain_tendril',
            x: dx,
            y: dy,
            tx: cx,
            ty: cy,
            facing: this.facing,
            radius: 40,
            angle: 0,
            maxLife: 0.58,
            color: '#E11D48',
            coreColor: '#F5D0FE',
            accentColor: '#4ADE80',
            orbitCount: 3,
            followPlayer: false,
            trackTargetToPlayer: true,
          });
          hits++;
        }
      }
      if (hits > 0) {
        // Luna Soul Collector passive: max Soul Essence stacks = 10 + 10 = 20
        this.lunaSoulStacks = Math.min(20, this.lunaSoulStacks + hits);
        const heal = Math.max(8, Math.round(this.stats.maxHp * 0.04));
        this.hp = Math.min(this.stats.maxHp, this.hp + heal);
        this.skillVfx.spawn({
          kind: 'sustain_pulse',
          x: cx,
          y: cy,
          tx: cx,
          ty: cy,
          facing: this.facing,
          radius: 54,
          angle: 0,
          maxLife: 0.54,
          color: '#E11D48',
          coreColor: '#F0FDF4',
          accentColor: '#4ADE80',
          orbitCount: 4,
          followPlayer: true,
          trackTargetToPlayer: false,
        });
        this.pool.spawnText(cx, this.py - 16, `+${heal} HP · SOUL ${this.lunaSoulStacks}/20`, '#4ADE80', 1.05, 'heal');
      }
    } else if (skillId === 'luna_umbral_rush') {
      // Shadow Dash-Slash: crisp directional launch flash + bolder origin afterimage before dashing
      this.comboStep = 1;
      this.invulnTimer = Math.max(this.invulnTimer, 0.36);
      this.lunaCastFx = { kind: 'dash', timer: 0.24, maxTimer: 0.24 };
      const startX = cx;
      this.skillVfx.spawn({
        kind: 'launch_flash',
        x: startX,
        y: cy,
        tx: startX,
        ty: cy,
        facing: this.facing,
        radius: 52,
        angle: 0,
        maxLife: 0.22,
        color: lunaStyle.bladeGlow,
        coreColor: '#E0F2FE',
        accentColor: lunaStyle.bladeCore,
        orbitCount: 4,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      // Extra bold afterimage stamped directly at launch origin (scythe sweep pose)
      this.pool.spawnAfterimage(startX - this.pw * 0.5, this.py, this.facing, '#E0F2FE', 'slash_seq_1');
      const rushDist = 250 * this.facing;
      const activeW = this.getActiveWorldW();
      this.px = Math.max(24, Math.min(activeW - this.pw - 24, this.px + rushDist));
      const endX = this.px + this.pw * 0.5;
      for (let i = 0; i < 6; i++) {
        this.pool.spawnAfterimage(
          startX + ((endX - startX) * i) / 6 - this.pw * 0.5,
          this.py,
          this.facing,
          lunaStyle.bladeCore,
          i % 2 === 0 ? 'slash_seq_2' : 'slash_seq_3'
        );
      }
      this.skillVfx.spawn({
        kind: 'reaper_shadow_wake',
        x: startX,
        y: cy,
        tx: endX,
        ty: cy,
        facing: this.facing,
        radius: 60,
        angle: 0,
        maxLife: 0.42,
        color: lunaStyle.bladeGlow,
        coreColor: '#E0F2FE',
        accentColor: lunaStyle.bladeCore,
        orbitCount: 3,
        followPlayer: false,
        trackTargetToPlayer: false,
      });

      const dashFacing = this.facing;
      const slashCy = cy;
      for (let step = 0; step < 3; step++) {
        const sx = startX + ((endX - startX) * (step + 0.5)) / 3;
        const triggerSlash = () => {
          this.skillVfx.spawn({
            kind: 'cross_slash',
            x: sx,
            y: slashCy + (step - 1) * 10,
            tx: sx,
            ty: slashCy,
            facing: dashFacing,
            radius: 76,
            angle: (step % 2 === 0 ? -0.58 : 0.42) * dashFacing,
            maxLife: 0.3,
            color: lunaStyle.bladeGlow,
            coreColor: '#E0F2FE',
            accentColor: '#38BDF8',
            orbitCount: 2,
            followPlayer: false,
            trackTargetToPlayer: false,
          });
          this.pool.spawnBurst(sx, slashCy, 12, [lunaStyle.bladeCore, lunaStyle.bladeGlow, '#E0F2FE'], 70, 230, 4, true);
          for (const enemy of this.enemies) {
            if (enemy.state === 'ko') continue;
            const ex = enemy.x + enemy.w * 0.5;
            const ey = enemy.y + enemy.h * 0.5;
            if (Math.abs(ex - sx) <= 85 && Math.abs(ey - slashCy) <= 115) {
              const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
              this.damageEnemy(enemy, Math.max(4, Math.round(damage * 0.44)), isCrit, 160);
            }
          }
          const dBox = this.getTrainingDummyBox();
          if (dBox) {
            const dex = dBox.x + dBox.w * 0.5;
            const dey = dBox.y + dBox.h * 0.5;
            if (Math.abs(dex - sx) <= 95 && Math.abs(dey - slashCy) <= 125) {
              const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
              this.damageTrainingDummy(Math.max(4, Math.round(damage * 0.44)), isCrit);
            }
          }
        };
        if (step === 0) triggerSlash();
        else this.queueDelayedSkillEvent({ delay: step * 0.085, run: triggerSlash });
      }
    } else if (skillId === 'luna_lunar_eclipse') {
      // Crescent Eclipse Dome AoE: brief lunar corona ring + crescent arc on cast before dome blooms
      this.comboStep = 2;
      this.addShakeTrauma(0.36);
      this.lunaCastFx = { kind: 'eclipse', timer: 0.26, maxTimer: 0.26 };
      const domeX = cx + this.facing * 34;
      const domeY = cy - 8;
      const castFacing = this.facing;
      this.skillVfx.spawn({
        kind: 'cast_eclipse_ring',
        x: domeX,
        y: domeY,
        tx: domeX,
        ty: domeY,
        facing: castFacing,
        radius: 86,
        angle: 0,
        maxLife: 0.22,
        color: '#818CF8',
        coreColor: '#E0F2FE',
        accentColor: lunaStyle.bladeGlow,
        orbitCount: 8,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.queueDelayedSkillEvent({
        delay: 0.06,
        run: () => {
          this.skillVfx.spawn({
            kind: 'scythe_eclipse',
            x: domeX,
            y: domeY,
            tx: domeX,
            ty: domeY,
            facing: castFacing,
            radius: 178,
            angle: 0,
            maxLife: 0.72,
            color: '#9333EA',
            coreColor: '#F5D0FE',
            accentColor: '#F43F5E',
            orbitCount: 8,
            followPlayer: false,
            trackTargetToPlayer: false,
          });
          this.pool.spawnSlashArc(domeX, domeY, castFacing, 156, -0.45, Math.PI * 1.45, '#F5D0FE', '#9333EA', 13, 0.28, 'skill');
          this.pool.spawnBurst(domeX, domeY, 20, [lunaStyle.bladeCore, '#9333EA', '#F43F5E'], 90, 310, 4, true);
        },
      });

      const strikeDome = (mult: number, showCross: boolean) => {
        for (const enemy of this.enemies) {
          if (enemy.state === 'ko') continue;
          const ex = enemy.x + enemy.w * 0.5;
          const ey = enemy.y + enemy.h * 0.5;
          if (Math.hypot(ex - domeX, ey - domeY) <= 192) {
            const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
            this.damageEnemy(enemy, Math.max(5, Math.round(damage * mult)), isCrit, 190);
            if (showCross) {
              this.skillVfx.spawn({
                kind: 'cross_slash',
                x: ex,
                y: ey,
                tx: ex,
                ty: ey,
                facing: castFacing,
                radius: 56,
                angle: -0.7,
                maxLife: 0.26,
                color: '#818CF8',
                coreColor: '#E0F2FE',
                accentColor: lunaStyle.bladeGlow,
                orbitCount: 2,
                followPlayer: false,
                trackTargetToPlayer: false,
              });
            }
          }
        }
        const dBoxL3 = this.getTrainingDummyBox();
        if (dBoxL3) {
          const dx = dBoxL3.x + dBoxL3.w * 0.5;
          const dy = dBoxL3.y + dBoxL3.h * 0.5;
          if (Math.hypot(dx - domeX, dy - domeY) <= 195) {
            const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
            this.damageTrainingDummy(Math.max(5, Math.round(damage * mult)), isCrit);
          }
        }
      };

      strikeDome(0.65, false);
      this.queueDelayedSkillEvent({
        delay: 0.42,
        run: () => {
          this.addShakeTrauma(0.24);
          this.pool.spawnBurst(domeX, domeY, 22, ['#E0F2FE', '#818CF8', lunaStyle.bladeGlow], 100, 320, 5, true);
          strikeDome(0.75, true);
        },
      });
    } else if (skillId === 'lyra_fist_rush') {
      // Flaming Martial Dash Strike + Chi Flame Surge + Flaming Fist Projectiles
      this.comboStep = 1;
      this.pvx = this.facing * 480;
      const startX = cx;
      const dashEndX = cx + this.facing * 135;
      this.pool.spawnAfterimage(this.px, this.py, this.facing, wVfx.primary, 'run3');
      this.skillVfx.spawn({
        kind: 'chi_flame_surge',
        x: startX,
        y: cy,
        tx: dashEndX,
        ty: cy,
        facing: this.facing,
        radius: 58,
        angle: 0,
        maxLife: 0.36,
        color: wVfx.primary,
        coreColor: wVfx.core,
        accentColor: wVfx.accent,
        orbitCount: 2,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.skillVfx.spawn({
        kind: 'sonic_cone',
        x: cx + this.facing * 26,
        y: cy - 4,
        tx: cx + this.facing * 90,
        ty: cy - 4,
        facing: this.facing,
        radius: 82,
        angle: 0,
        maxLife: 0.35,
        color: wVfx.primary,
        coreColor: wVfx.core,
        accentColor: wVfx.accent,
        orbitCount: 2,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      for (let k = 0; k < 3; k++) {
        const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
        this.spawnProjectile({
          fromPlayer: true,
          x: cx + this.facing * (24 + k * 24),
          y: cy - 10 + (k - 1) * 12,
          vx: this.facing * 640,
          vy: 0,
          radius: 19,
          damage: Math.max(4, Math.round(damage * 0.44)),
          isCrit,
          pierce: 3,
          life: 0.68,
          color: wVfx.primary,
          coreColor: wVfx.core,
          kind: 'aura_fist',
        });
      }
    } else if (skillId === 'lyra_cyclone_kick') {
      // Dragon Kick: Summons a 16-bit crimson-gold Dragon Head behind Lyra that blasts a roaring Dragon Energy Breath forward!
      this.comboStep = 2;
      this.pvx = this.facing * 320;
      this.pvy = -175;
      this.grounded = false;
      this.addShakeTrauma(0.32);
      const mouthX = cx + this.facing * 18;
      this.skillVfx.spawn({
        kind: 'dragon_manifest_breath',
        x: cx,
        y: cy - 8,
        tx: mouthX + this.facing * 345,
        ty: cy - 8,
        facing: this.facing,
        radius: 345,
        angle: 0,
        maxLife: 0.58,
        color: '#EA580C',
        coreColor: '#FFFBEB',
        accentColor: '#FACC15',
        orbitCount: 4,
        followPlayer: true,
        trackTargetToPlayer: false,
      });
      this.pool.spawnBurst(mouthX, cy - 10, 24, ['#FEF08A', '#F97316', '#EF4444'], 110, 340, 5, true);
      const kickDir = this.facing;
      for (let ei = 0; ei < this.enemies.length; ei++) {
        const enemy = this.enemies[ei];
        if (enemy.state === 'ko') continue;
        const ex = enemy.x + enemy.w * 0.5;
        const ey = enemy.y + enemy.h * 0.5;
        const fwd = (ex - cx) * kickDir;
        const inMelee = Math.abs(ex - cx) <= 105 && Math.abs(ey - cy) <= 110;
        const inDragonBreath = fwd >= -30 && fwd <= 355 && Math.abs(ey - (cy - 8)) <= 98;
        if (inMelee || inDragonBreath) {
          const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
          this.damageEnemy(enemy, damage, isCrit, 280, 'burn', skillLevel);
          if (enemy.kind !== 'boss') enemy.vy = -210;
        }
      }
      const dBox1 = this.getTrainingDummyBox();
      if (dBox1) {
        const dex = dBox1.x + dBox1.w * 0.5;
        const dey = dBox1.y + dBox1.h * 0.5;
        const fwdD = (dex - cx) * kickDir;
        if ((Math.abs(dex - cx) <= 115 && Math.abs(dey - cy) <= 115) || (fwdD >= -30 && fwdD <= 355 && Math.abs(dey - cy) <= 105)) {
          const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
          this.damageTrainingDummy(damage, isCrit);
        }
      }
    } else if (skillId === 'lyra_aura_overdrive') {
      // Iron Will: 5s -40% DMG shield barrier + +12% Move Speed fiery golden Chi aura + shockwave
      this.comboStep = 3;
      this.auraOverdriveTimer = 5.0;
      this.abyssalShieldTimer = 5.0;
      this.addShakeTrauma(0.32);
      this.skillVfx.spawn({
        kind: 'arcane_rune_shield',
        x: cx,
        y: cy,
        tx: cx,
        ty: cy,
        facing: this.facing,
        radius: 74,
        angle: 0,
        maxLife: 5.0,
        color: '#F97316',
        coreColor: '#FEF08A',
        accentColor: '#EF4444',
        orbitCount: 6,
        followPlayer: true,
        trackTargetToPlayer: false,
      });
      this.skillVfx.spawn({
        kind: 'sustain_pulse',
        x: cx,
        y: cy,
        tx: cx,
        ty: cy,
        facing: this.facing,
        radius: 68,
        angle: 0,
        maxLife: 0.68,
        color: wVfx.primary,
        coreColor: '#FEF08A',
        accentColor: '#EF4444',
        orbitCount: 4,
        followPlayer: true,
        trackTargetToPlayer: false,
      });
      this.pool.spawnBurst(cx, cy, 30, ['#FEF08A', '#F97316', '#EF4444'], 100, 340, 5, true);
      this.pool.spawnText(cx, this.py - 20, 'IRON WILL (-40% DMG)', '#FACC15', 1.12, 'chain');
      for (const enemy of this.enemies) {
        if (enemy.state === 'ko') continue;
        const ex = enemy.x + enemy.w * 0.5;
        const ey = enemy.y + enemy.h * 0.5;
        if (Math.hypot(ex - cx, ey - cy) < 190) {
          const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
          this.damageEnemy(enemy, damage, isCrit, 310);
        }
      }
      const dBox2 = this.getTrainingDummyBox();
      if (dBox2 && Math.hypot(dBox2.x + dBox2.w * 0.5 - cx, dBox2.y + dBox2.h * 0.5 - cy) < 195) {
        const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
        this.damageTrainingDummy(damage, isCrit);
      }
    } else if (skillId === 'void_tempest') {
      // Vortex: skin-themed pixel singularity vortex pulling non-boss targets inward
      const velveraTheme = getVelveraSkinTheme(this.save.weapon.style);
      this.addShakeTrauma(0.3);
      this.skillVfx.spawn({
        kind: 'singularity',
        x: cx,
        y: cy,
        tx: cx,
        ty: cy,
        facing: this.facing,
        radius: 132,
        angle: 0,
        maxLife: 0.56,
        color: wVfx.primary,
        coreColor: wVfx.core,
        accentColor: wVfx.accent,
        orbitCount: 6,
        followPlayer: false,
        trackTargetToPlayer: false,
        variant: velveraTheme,
      });
      this.skillVfx.spawn({
        kind: 'cyclone_vortex',
        x: cx,
        y: cy,
        tx: cx,
        ty: cy,
        facing: this.facing,
        radius: 165,
        angle: 0,
        maxLife: 0.56,
        color: wVfx.primary,
        coreColor: wVfx.core,
        accentColor: wVfx.accent,
        orbitCount: 6,
        followPlayer: false,
        trackTargetToPlayer: false,
        variant: velveraTheme,
      });
      this.pool.spawnBurst(cx, cy, 24, [wVfx.core, wVfx.primary, wVfx.accent], 90, 320, 5, true);
      for (const enemy of this.enemies) {
        if (enemy.state === 'ko') continue;
        const ex = enemy.x + enemy.w * 0.5;
        const ey = enemy.y + enemy.h * 0.5;
        if (Math.hypot(ex - cx, ey - cy) < 175) {
          if (enemy.kind !== 'boss') {
            enemy.x += (cx - ex) * 0.3;
          }
          const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
          this.damageEnemy(enemy, damage, isCrit, 220);
        }
      }
      const dBox3 = this.getTrainingDummyBox();
      if (dBox3 && Math.hypot(dBox3.x + dBox3.w * 0.5 - cx, dBox3.y + dBox3.h * 0.5 - cy) < 175) {
        const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
        this.damageTrainingDummy(damage, isCrit);
      }
    } else if (skillId === 'phantom_blink') {
      // Demon Step: smooth rapid running lunge + skin-themed launch flash, sprint wake, running afterimages & cross slashes
      const velveraTheme = getVelveraSkinTheme(this.save.weapon.style);
      this.invulnTimer = Math.max(this.invulnTimer, 0.36);
      this.demonStepTimer = 0.18;
      this.demonStepSkillLevel = skillLevel;
      this.demonStepChainMult = chainDmgMult;
      this.demonStepAfterimageAcc = 0;
      this.demonStepHitIds.clear();
      this.pvx = this.facing * 1080;
      this.pvy = 0;
      const startX = cx;
      const estEndX = Math.max(24, Math.min(this.getActiveWorldW() - 24, startX + this.facing * 195));
      this.skillVfx.spawn({
        kind: 'launch_flash',
        x: startX,
        y: cy,
        tx: startX,
        ty: cy,
        facing: this.facing,
        radius: 50,
        angle: 0,
        maxLife: 0.24,
        color: wVfx.primary,
        coreColor: wVfx.core,
        accentColor: wVfx.accent,
        orbitCount: 4,
        followPlayer: false,
        trackTargetToPlayer: false,
        variant: velveraTheme,
      });
      this.pool.spawnBurst(startX, cy, 14, [wVfx.core, wVfx.primary, wVfx.accent], 75, 220, 4, true);
      this.pool.spawnAfterimage(this.px, this.py, this.facing, wVfx.primary, 'run1');
      this.skillVfx.spawn({
        kind: 'demon_step_wake',
        x: startX,
        y: cy,
        tx: estEndX,
        ty: cy,
        facing: this.facing,
        radius: 56,
        angle: 0,
        maxLife: 0.38,
        color: wVfx.primary,
        coreColor: wVfx.core,
        accentColor: wVfx.accent,
        orbitCount: 3,
        followPlayer: false,
        trackTargetToPlayer: false,
        variant: velveraTheme,
      });

      const blinkDir = this.facing;
      const blinkY = cy;
      for (let step = 0; step < 2; step++) {
        const sx = startX + ((estEndX - startX) * (step + 0.45)) / 2;
        const doBlinkCut = () => {
          this.skillVfx.spawn({
            kind: 'cross_slash',
            x: sx,
            y: blinkY,
            tx: sx,
            ty: blinkY,
            facing: blinkDir,
            radius: 74,
            angle: (step % 2 === 0 ? 0.52 : -0.52) * blinkDir,
            maxLife: 0.28,
            color: wVfx.primary,
            coreColor: wVfx.core,
            accentColor: wVfx.accent,
            orbitCount: 2,
            followPlayer: false,
            trackTargetToPlayer: false,
            variant: velveraTheme,
          });
          for (const enemy of this.enemies) {
            if (enemy.state === 'ko') continue;
            const ex = enemy.x + enemy.w * 0.5;
            const ey = enemy.y + enemy.h * 0.5;
            if (Math.abs(ex - sx) <= 84 && Math.abs(ey - blinkY) <= 112) {
              const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
              this.damageEnemy(enemy, Math.max(4, Math.round(damage * 0.42)), isCrit, 160);
            }
          }
          const dBox4 = this.getTrainingDummyBox();
          if (dBox4) {
            const dex = dBox4.x + dBox4.w * 0.5;
            if (Math.abs(dex - sx) <= 90 && Math.abs(dBox4.y + dBox4.h * 0.5 - blinkY) <= 120) {
              const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
              this.damageTrainingDummy(Math.max(4, Math.round(damage * 0.42)), isCrit);
            }
          }
        };
        if (step === 0) doBlinkCut();
        else this.queueDelayedSkillEvent({ delay: 0.1, run: doBlinkCut });
      }
    } else if (skillId === 'abyssal_crescent') {
      // Twin Slash: skin-themed X-crossed crescent cleave + twin razor crescent projectiles
      const velveraTheme = getVelveraSkinTheme(this.save.weapon.style);
      this.skillVfx.spawn({
        kind: 'cross_slash',
        x: cx + this.facing * 26,
        y: cy - 2,
        tx: cx + this.facing * 26,
        ty: cy - 2,
        facing: this.facing,
        radius: 96,
        angle: 0.42 * this.facing,
        maxLife: 0.34,
        color: wVfx.primary,
        coreColor: wVfx.core,
        accentColor: wVfx.accent,
        orbitCount: 2,
        followPlayer: false,
        trackTargetToPlayer: false,
        variant: velveraTheme,
      });
      this.skillVfx.spawn({
        kind: 'sonic_cone',
        x: cx + this.facing * 24,
        y: cy,
        tx: cx + this.facing * 95,
        ty: cy,
        facing: this.facing,
        radius: 68,
        angle: 0,
        maxLife: 0.3,
        color: wVfx.primary,
        coreColor: wVfx.core,
        accentColor: wVfx.accent,
        orbitCount: 2,
        followPlayer: false,
        trackTargetToPlayer: false,
        variant: velveraTheme,
      });
      for (let k = 0; k < 2; k++) {
        const launchBlade = () => {
          const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
          this.spawnProjectile({
            fromPlayer: true,
            x: this.px + this.pw * 0.5 + this.facing * (28 + k * 14),
            y: this.py + this.ph * 0.5 + (k === 0 ? -6 : 6),
            vx: this.facing * 680,
            vy: 0,
            radius: 24,
            damage: Math.max(4, Math.round(damage * 0.6)),
            isCrit,
            pierce: 4,
            life: 1.35,
            color: wVfx.primary,
            coreColor: wVfx.core,
            kind: 'crescent',
            skinTheme: velveraTheme,
          });
        };
        if (k === 0) launchBlade();
        else this.queueDelayedSkillEvent({ delay: 0.14, run: launchBlade });
      }
    } else if (skillId === 'demon_eclipse') {
      // Dark Surge: ground eruption shadow spikes + Abyssal Demon Wings + 5 skin-themed demon lances
      const velveraTheme = getVelveraSkinTheme(this.save.weapon.style);
      this.addShakeTrauma(0.38);
      const groundY = this.getTerrainYAt(cx + this.facing * 36);
      this.skillVfx.spawn({
        kind: 'floor_shadow_spikes',
        x: cx + this.facing * 32,
        y: groundY,
        tx: cx + this.facing * 32,
        ty: groundY,
        facing: this.facing,
        radius: 138,
        angle: 0,
        maxLife: 0.56,
        color: wVfx.primary,
        coreColor: wVfx.core,
        accentColor: wVfx.accent,
        orbitCount: 5,
        followPlayer: false,
        trackTargetToPlayer: false,
        variant: velveraTheme,
      });
      this.skillVfx.spawn({
        kind: 'demon_wings',
        x: cx,
        y: cy,
        tx: cx,
        ty: cy,
        facing: this.facing,
        radius: 122,
        angle: 0,
        maxLife: 0.65,
        color: wVfx.primary,
        coreColor: wVfx.core,
        accentColor: wVfx.trail,
        orbitCount: 2,
        followPlayer: true,
        trackTargetToPlayer: false,
        variant: velveraTheme,
      });
      for (let i = 0; i < 5; i++) {
        const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
        const spread = (i - 2) * 0.16;
        this.spawnProjectile({
          fromPlayer: true,
          x: cx + this.facing * 26,
          y: cy - 34 + Math.abs(i - 2) * 10,
          vx: this.facing * Math.cos(spread) * 690,
          vy: (0.28 + spread) * 520,
          radius: 16,
          damage: Math.max(4, Math.round(damage * 0.46)),
          isCrit,
          pierce: 2,
          life: 1.25,
          color: wVfx.primary,
          coreColor: wVfx.core,
          kind: 'spear',
          skinTheme: velveraTheme,
        });
      }
    } else if (skillId === 'soul_rend') {
      // Abyssal Shield: 5s skin-themed jagged barrier (-40% DMG taken) + cross rip + soul drain heal
      const velveraTheme = getVelveraSkinTheme(this.save.weapon.style);
      this.abyssalShieldTimer = 5.0;
      const ripX = cx + this.facing * 62;
      const hitBox = this.scratchHitBox;
      hitBox.x = this.facing === 1 ? this.px : this.px - 140;
      hitBox.y = this.py - 20;
      hitBox.w = 170;
      hitBox.h = this.ph + 40;
      this.skillVfx.spawn({
        kind: 'abyssal_shield_barrier',
        x: cx,
        y: cy,
        tx: cx,
        ty: cy,
        facing: this.facing,
        radius: 74,
        angle: 0,
        maxLife: 5.0,
        color: wVfx.primary,
        coreColor: wVfx.core,
        accentColor: wVfx.accent,
        orbitCount: 6,
        followPlayer: true,
        trackTargetToPlayer: false,
        variant: velveraTheme,
      });
      this.skillVfx.spawn({
        kind: 'cross_slash',
        x: ripX,
        y: cy,
        tx: ripX,
        ty: cy,
        facing: this.facing,
        radius: 92,
        angle: 0.45 * this.facing,
        maxLife: 0.34,
        color: wVfx.primary,
        coreColor: wVfx.core,
        accentColor: wVfx.accent,
        orbitCount: 2,
        followPlayer: false,
        trackTargetToPlayer: false,
        variant: velveraTheme,
      });
      this.pool.spawnBurst(cx, cy, 22, [wVfx.core, wVfx.primary, wVfx.trail], 85, 270, 4, true);
      let hits = 0;
      for (const enemy of this.enemies) {
        if (enemy.state === 'ko') continue;
        if (aabbOverlap(hitBox, enemy)) {
          const ex = enemy.x + enemy.w * 0.5;
          const ey = enemy.y + enemy.h * 0.5;
          const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
          this.damageEnemy(enemy, damage, isCrit, 190);
          this.skillVfx.spawn({
            kind: 'drain_tendril',
            x: ex,
            y: ey,
            tx: cx,
            ty: cy,
            facing: this.facing,
            radius: 36,
            angle: 0,
            maxLife: 0.56,
            color: wVfx.primary,
            coreColor: wVfx.core,
            accentColor: '#4ADE80',
            orbitCount: 3,
            followPlayer: false,
            trackTargetToPlayer: true,
            variant: velveraTheme,
          });
          hits++;
        }
      }
      const dBox5 = this.getTrainingDummyBox();
      if (dBox5 && aabbOverlap(hitBox, dBox5)) {
        const dx = dBox5.x + dBox5.w * 0.5;
        const dy = dBox5.y + dBox5.h * 0.5;
        const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
        this.damageTrainingDummy(damage, isCrit);
        this.skillVfx.spawn({
          kind: 'drain_tendril',
          x: dx,
          y: dy,
          tx: cx,
          ty: cy,
          facing: this.facing,
          radius: 36,
          angle: 0,
          maxLife: 0.56,
          color: wVfx.primary,
          coreColor: wVfx.core,
          accentColor: '#4ADE80',
          orbitCount: 3,
          followPlayer: false,
          trackTargetToPlayer: true,
          variant: velveraTheme,
        });
        hits++;
      }
      if (hits > 0) {
        const heal = Math.round(this.stats.maxHp * 0.056);
        this.hp = Math.min(this.stats.maxHp, this.hp + heal);
        this.skillVfx.spawn({
          kind: 'sustain_pulse',
          x: cx,
          y: cy,
          tx: cx,
          ty: cy,
          facing: this.facing,
          radius: 56,
          angle: 0,
          maxLife: 0.55,
          color: wVfx.primary,
          coreColor: '#F0FDF4',
          accentColor: '#4ADE80',
          orbitCount: 4,
          followPlayer: true,
          trackTargetToPlayer: false,
          variant: velveraTheme,
        });
        this.pool.spawnText(cx, this.py - 14, `+${heal} HP`, '#4ADE80', 1.1, 'heal');
      }
    } else if (skillId === 'witch_raven_arcana') {
      // Seraphina Stardust Blast: Violet-Pink Celestial Star Wave + triple diverging starlight waves
      this.comboStep = 2;
      this.skillVfx.spawn({
        kind: 'stardust_star_wave',
        x: cx + this.facing * 32,
        y: cy - 6,
        tx: cx + this.facing * 95,
        ty: cy - 6,
        facing: this.facing,
        radius: 96,
        angle: 0,
        maxLife: 0.42,
        color: wVfx.primary,
        coreColor: '#FDF4FF',
        accentColor: '#F472B6',
        orbitCount: 4,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.pool.spawnBurst(cx + this.facing * 24, cy - 8, 18, [wVfx.primary, '#F472B6', '#FDF4FF'], 80, 250, 4, true);
      for (let k = -1; k <= 1; k++) {
        const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
        this.spawnProjectile({
          fromPlayer: true,
          x: cx + this.facing * 28,
          y: cy - 8 + k * 14,
          vx: this.facing * 670,
          vy: k * 72,
          radius: 19,
          damage: Math.max(4, Math.round(damage * 0.52)),
          isCrit,
          pierce: 3,
          life: 1.25,
          color: wVfx.primary,
          coreColor: '#FDF4FF',
          kind: 'witch_bolt',
        });
      }
    } else if (skillId === 'witch_starfall_meteor') {
      // Rotating Astral Star Crystals that detonate into Vertical Starlight Pillars on impact
      this.addShakeTrauma(0.34);
      this.skillVfx.spawn({
        kind: 'curse_sigil',
        x: cx + this.facing * 120,
        y: Math.max(40, this.camY + 60),
        tx: cx + this.facing * 120,
        ty: Math.max(40, this.camY + 60),
        facing: this.facing,
        radius: 135,
        angle: 0,
        maxLife: 0.48,
        color: wVfx.accent,
        coreColor: wVfx.core,
        accentColor: wVfx.primary,
        orbitCount: 6,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      for (let i = 0; i < 4; i++) {
        const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
        this.spawnProjectile({
          fromPlayer: true,
          x: cx + this.facing * 110 + (i - 1.5) * 84,
          y: Math.max(20, this.camY + 12 - i * 32),
          vx: this.facing * 50,
          vy: 750,
          radius: 20,
          damage: Math.max(5, Math.round(damage * 0.62)),
          isCrit,
          pierce: 1,
          life: 1.45,
          color: wVfx.primary,
          coreColor: wVfx.core,
          kind: 'meteor',
          element: 'burn',
          skillLevel,
        });
      }
    } else if (skillId === 'witch_void_vortex') {
      // Persistent 1.15s Black-Hole Gravity Singularity pulling enemies inward & ticking + final implosion
      const vortexX = cx + this.facing * 165;
      const vortexY = cy;
      const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
      this.skillVfx.spawn({
        kind: 'singularity',
        x: vortexX,
        y: vortexY,
        tx: vortexX,
        ty: vortexY,
        facing: this.facing,
        radius: 215,
        angle: 0,
        maxLife: 1.15,
        color: wVfx.primary,
        coreColor: wVfx.core,
        accentColor: wVfx.accent,
        orbitCount: 6,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.spawnActiveVortex({
        x: vortexX,
        y: vortexY,
        radius: 230,
        life: 1.15,
        tickAcc: 0.28,
        damage,
        isCrit,
      });
      this.pool.spawnBurst(vortexX, vortexY, 22, [wVfx.primary, wVfx.accent, wVfx.core], 85, 250, 4, true);
      // Graceful backward starlight mage blink away from danger
      this.invulnTimer = Math.max(this.invulnTimer, 0.38);
      const originX = this.px + this.pw * 0.5;
      const activeW = this.getActiveWorldW();
      this.skillVfx.spawn({
        kind: 'starlight_blink_sigil',
        x: originX,
        y: cy,
        tx: originX,
        ty: cy,
        facing: this.facing,
        radius: 52,
        angle: 0,
        maxLife: 0.28,
        color: wVfx.primary,
        coreColor: wVfx.core,
        accentColor: wVfx.accent,
        orbitCount: 4,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.pool.spawnAfterimage(this.px, this.py, this.facing, wVfx.primary, 'cast');
      this.px = Math.max(24, Math.min(activeW - this.pw - 24, this.px - this.facing * 135));
      this.skillVfx.spawn({
        kind: 'starlight_blink_sigil',
        x: this.px + this.pw * 0.5,
        y: cy,
        tx: this.px + this.pw * 0.5,
        ty: cy,
        facing: this.facing,
        radius: 44,
        angle: 0,
        maxLife: 0.24,
        color: wVfx.accent,
        coreColor: '#FDF4FF',
        accentColor: wVfx.primary,
        orbitCount: 4,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
    } else if (skillId === 'luna_phantom_scythe') {
      // Shadow Strike: crossed violet-purple shadow X-slash + two spinning boomerang phantom scythes
      this.comboStep = 2;
      this.lunaCastFx = { kind: 'dash', timer: 0.24, maxTimer: 0.24 };
      const strikeCx = cx + this.facing * 72;
      const strikeCy = cy - 6;
      this.skillVfx.spawn({
        kind: 'cross_slash',
        x: strikeCx,
        y: strikeCy,
        tx: strikeCx,
        ty: strikeCy,
        facing: this.facing,
        radius: 108,
        angle: 0.55 * this.facing,
        maxLife: 0.36,
        color: '#A855F7',
        coreColor: '#F5D0FE',
        accentColor: '#C084FC',
        orbitCount: 4,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.skillVfx.spawn({
        kind: 'crescent_boomerang',
        x: cx + this.facing * 26,
        y: cy - 4,
        tx: cx + this.facing * 240,
        ty: cy - 4,
        facing: this.facing,
        radius: 68,
        angle: 0,
        maxLife: 0.34,
        color: lunaStyle.bladeGlow,
        coreColor: '#E0F2FE',
        accentColor: lunaStyle.bladeCore,
        orbitCount: 4,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.pool.spawnBurst(strikeCx, strikeCy, 16, ['#A855F7', '#C084FC', '#F5D0FE'], 80, 260, 4, true);
      for (let k = 0; k < 2; k++) {
        const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
        this.spawnActiveBoomerang({
          x: cx + this.facing * (24 + k * 14),
          y: cy - 8 + k * 16,
          vx: this.facing * (720 - k * 55),
          vy: (k === 0 ? -1 : 1) * 48,
          phase: 'out',
          dist: 0,
          maxDist: 380 + skillLevel * 20,
          damage: Math.max(4, Math.round(damage * 0.62)),
          isCrit,
          color: lunaStyle.bladeGlow,
          coreColor: '#E0F2FE',
          spin: k * 1.4,
          skillLevel: Math.min(3, Math.ceil(skillLevel / 3)),
        });
      }
    } else if (skillId === 'luna_abyssal_execution') {
      // Dark Cloak & Reaper's Frenzy: Reaper's Grace passive adds +2s duration (5s -> 7s)
      this.comboStep = 3;
      this.addShakeTrauma(0.42);
      this.darkCloakTimer = 7.0;
      this.lunaFrenzyTimer = 7.0;
      this.lunaCastFx = { kind: 'eclipse', timer: 0.3, maxTimer: 0.3 };
      const strikeX = cx + this.facing * 68;
      const strikeY = cy - 6;
      this.pool.spawnText(
        cx,
        this.py - 28,
        this.save.language === 'en' ? "REAPER'S FRENZY 7s (-40% DMG)" : "REAPER'S FRENZY 7s (-40% DMG)",
        '#FDA4AF',
        1.05,
        'crit'
      );
      this.skillVfx.spawn({
        kind: 'blood_scythe_burst',
        x: strikeX,
        y: strikeY,
        tx: strikeX,
        ty: strikeY,
        facing: this.facing,
        radius: 175,
        angle: 0,
        maxLife: 0.52,
        color: '#E11D48',
        coreColor: '#FFE4E6',
        accentColor: '#9333EA',
        orbitCount: 6,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.skillVfx.spawn({
        kind: 'vertical_shockwave',
        x: strikeX,
        y: this.py + this.ph,
        tx: strikeX,
        ty: this.py + this.ph,
        facing: this.facing,
        radius: 140,
        angle: 0,
        maxLife: 0.45,
        color: '#9333EA',
        coreColor: '#F5D0FE',
        accentColor: '#F43F5E',
        orbitCount: 4,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.pool.spawnBurst(strikeX, strikeY, 26, ['#F43F5E', '#A855F7', '#F5D0FE'], 95, 310, 5, true);
      for (const enemy of this.enemies) {
        if (enemy.state === 'ko') continue;
        const ex = enemy.x + enemy.w * 0.5;
        const ey = enemy.y + enemy.h * 0.5;
        if (Math.hypot(ex - strikeX, ey - strikeY) <= 195) {
          const execMult = enemy.hp < enemy.maxHp * 0.5 ? 1.35 : 1;
          const { damage, isCrit } = calculateSkillDamage(
            this.stats,
            skillId,
            skillLevel,
            Math.random,
            chainDmgMult * execMult
          );
          this.damageEnemy(enemy, damage, isCrit, 260);
        }
      }
      const dBoxExec = this.getTrainingDummyBox();
      if (dBoxExec && Math.hypot(dBoxExec.x + dBoxExec.w * 0.5 - strikeX, dBoxExec.y + dBoxExec.h * 0.5 - strikeY) <= 195) {
        const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
        this.damageTrainingDummy(damage, isCrit);
      }
    } else if (skillId === 'lyra_earthshaker_slam') {
      // Heavy gauntlet ground-shatter slam with crimson shockwave ring & volcanic magma spikes
      this.comboStep = 3;
      this.pvy = Math.max(this.pvy, 280);
      this.addShakeTrauma(0.4);
      const slamX = cx + this.facing * 24;
      const groundY = this.mode === 'lobby' ? LOBBY_GROUND_Y : this.getTerrainYAt(slamX);
      this.skillVfx.spawn({
        kind: 'floor_shadow_spikes',
        x: slamX,
        y: groundY,
        tx: slamX,
        ty: groundY,
        facing: this.facing,
        radius: 165,
        angle: 0,
        maxLife: 0.52,
        color: '#EA580C',
        coreColor: '#FEF08A',
        accentColor: '#DC2626',
        orbitCount: 7,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.skillVfx.spawn({
        kind: 'boss_shockwave',
        x: slamX,
        y: groundY - 6,
        tx: slamX,
        ty: groundY - 6,
        facing: this.facing,
        radius: 205,
        angle: 0,
        maxLife: 0.48,
        color: '#F97316',
        coreColor: '#FEF08A',
        accentColor: '#EF4444',
        orbitCount: 6,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.skillVfx.spawn({
        kind: 'vertical_shockwave',
        x: slamX,
        y: groundY,
        tx: slamX,
        ty: groundY,
        facing: this.facing,
        radius: 145,
        angle: 0,
        maxLife: 0.42,
        color: '#FB923C',
        coreColor: '#FEF08A',
        accentColor: '#DC2626',
        orbitCount: 4,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.pool.spawnBurst(slamX, groundY - 12, 28, ['#FEF08A', '#F97316', '#EF4444'], 100, 320, 5, true);
      const slamRadSq = 210 * 210;
      for (let ei = 0; ei < this.enemies.length; ei++) {
        const enemy = this.enemies[ei];
        if (enemy.state === 'ko') continue;
        const dxS = enemy.x + enemy.w * 0.5 - slamX;
        const dyS = enemy.y + enemy.h * 0.5 - cy;
        if (dxS * dxS + dyS * dyS <= slamRadSq) {
          const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
          this.damageEnemy(enemy, damage, isCrit, 280);
          if (enemy.kind !== 'boss') enemy.vy = -190;
        }
      }
      const dBoxSlam = this.getTrainingDummyBox();
      if (dBoxSlam) {
        const dxS = dBoxSlam.x + dBoxSlam.w * 0.5 - slamX;
        const dyS = dBoxSlam.y + dBoxSlam.h * 0.5 - cy;
        if (dxS * dxS + dyS * dyS <= slamRadSq) {
          const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
          this.damageTrainingDummy(damage, isCrit);
        }
      }
    } else if (skillId === 'lyra_phoenix_uppercut') {
      // Rising flaming uppercut launching enemies into the air
      this.comboStep = 2;
      this.pvy = -445;
      this.pvx = this.facing * 240;
      this.grounded = false;
      this.addShakeTrauma(0.28);
      const upperX = cx + this.facing * 32;
      this.pool.spawnAfterimage(this.px, this.py, this.facing, wVfx.primary, 'run3');
      this.skillVfx.spawn({
        kind: 'chi_flame_surge',
        x: cx,
        y: cy + 8,
        tx: upperX + this.facing * 45,
        ty: cy - 88,
        facing: this.facing,
        radius: 64,
        angle: -0.75 * this.facing,
        maxLife: 0.34,
        color: '#FB923C',
        coreColor: '#FEF08A',
        accentColor: '#EF4444',
        orbitCount: 3,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.skillVfx.spawn({
        kind: 'tornado_column',
        x: upperX,
        y: cy + 12,
        tx: upperX,
        ty: cy - 140,
        facing: this.facing,
        radius: 112,
        angle: 0,
        maxLife: 0.52,
        color: '#FB923C',
        coreColor: '#FEF08A',
        accentColor: '#EF4444',
        orbitCount: 4,
        followPlayer: true,
        trackTargetToPlayer: false,
      });
      this.skillVfx.spawn({
        kind: 'sonic_cone',
        x: upperX,
        y: cy - 12,
        tx: upperX + this.facing * 45,
        ty: cy - 90,
        facing: this.facing,
        radius: 86,
        angle: -0.75 * this.facing,
        maxLife: 0.34,
        color: '#F97316',
        coreColor: '#FEF08A',
        accentColor: '#EF4444',
        orbitCount: 2,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.pool.spawnBurst(upperX, cy - 16, 22, ['#FEF08A', '#F97316', '#EF4444'], 90, 290, 5, true);
      for (const enemy of this.enemies) {
        if (enemy.state === 'ko') continue;
        const ex = enemy.x + enemy.w * 0.5;
        const ey = enemy.y + enemy.h * 0.5;
        if (Math.hypot(ex - upperX, ey - cy) <= 175) {
          const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
          this.damageEnemy(enemy, damage, isCrit, 220);
          if (enemy.kind !== 'boss') enemy.vy = -330;
        }
      }
      const dBoxUpper = this.getTrainingDummyBox();
      if (dBoxUpper && Math.hypot(dBoxUpper.x + dBoxUpper.w * 0.5 - upperX, dBoxUpper.y + dBoxUpper.h * 0.5 - cy) <= 185) {
        const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
        this.damageTrainingDummy(damage, isCrit);
      }
    } else if (skillId === 'witch_arcane_lightning') {
      // Seraphina Arcane Shield: 5s violet-pink magic barrier (-40% DMG taken) + starlight thunder strikes
      this.addShakeTrauma(0.3);
      this.abyssalShieldTimer = 5.0;
      this.pool.spawnText(cx, this.py - 24, 'ARCANE SHIELD (-40% DMG)', '#F5D0FE', 1.05, 'chain');
      this.skillVfx.spawn({
        kind: 'arcane_rune_shield',
        x: cx,
        y: cy,
        tx: cx,
        ty: cy,
        facing: this.facing,
        radius: 76,
        angle: 0,
        maxLife: 5.0,
        color: wVfx.primary,
        coreColor: '#FDF4FF',
        accentColor: '#F472B6',
        orbitCount: 6,
        followPlayer: true,
        trackTargetToPlayer: false,
      });
      this.enemyScratch.length = 0;
      for (let ei = 0; ei < this.enemies.length; ei++) {
        const e = this.enemies[ei];
        if (e.state === 'ko') continue;
        if (Math.hypot(e.x + e.w * 0.5 - cx, e.y + e.h * 0.5 - cy) <= 520) {
          this.enemyScratch.push(e);
        }
      }
      if (this.enemyScratch.length > 1) {
        this.enemyScratch.sort(
          (a, b) =>
            Math.hypot(a.x + a.w * 0.5 - cx, a.y + a.h * 0.5 - cy) -
            Math.hypot(b.x + b.w * 0.5 - cx, b.y + b.h * 0.5 - cy)
        );
      }
      const targetCount = Math.min(4, this.enemyScratch.length);
      let prevX = cx;
      let prevY = cy - 18;
      for (let ti = 0; ti < targetCount; ti++) {
        const target = this.enemyScratch[ti];
        const tx = target.x + target.w * 0.5;
        const ty = target.y + target.h * 0.5;
        this.skillVfx.spawn({
          kind: 'lightning_bolt',
          x: prevX,
          y: prevY,
          tx,
          ty,
          facing: tx >= prevX ? 1 : -1,
          radius: 44,
          angle: 0,
          maxLife: 0.34,
          color: '#E879F9',
          coreColor: '#FDF4FF',
          accentColor: '#F472B6',
          orbitCount: 4,
          followPlayer: false,
          trackTargetToPlayer: false,
        });
        this.skillVfx.spawn({
          kind: 'violet_thunder_pillar',
          x: tx,
          y: target.y + target.h,
          tx,
          ty,
          facing: 1,
          radius: 56,
          angle: 0,
          maxLife: 0.42,
          color: '#D946EF',
          coreColor: '#FDF4FF',
          accentColor: '#F472B6',
          orbitCount: 3,
          followPlayer: false,
          trackTargetToPlayer: false,
        });
        prevX = tx;
        prevY = ty;
        const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
        this.damageEnemy(target, damage, isCrit, 120);
        this.pool.spawnBurst(tx, ty, 14, ['#D946EF', '#F472B6', '#FDF4FF'], 75, 240, 4, true);
      }
      const dBoxBolt = this.getTrainingDummyBox();
      if (dBoxBolt && Math.hypot(dBoxBolt.x + dBoxBolt.w * 0.5 - cx, dBoxBolt.y + dBoxBolt.h * 0.5 - cy) <= 520) {
        const tx = dBoxBolt.x + dBoxBolt.w * 0.5;
        const ty = dBoxBolt.y + dBoxBolt.h * 0.5;
        this.skillVfx.spawn({
          kind: 'lightning_bolt',
          x: prevX,
          y: prevY,
          tx,
          ty,
          facing: tx >= prevX ? 1 : -1,
          radius: 44,
          angle: 0,
          maxLife: 0.34,
          color: '#E879F9',
          coreColor: '#FDF4FF',
          accentColor: '#F472B6',
          orbitCount: 4,
          followPlayer: false,
          trackTargetToPlayer: false,
        });
        const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
        this.damageTrainingDummy(damage, isCrit);
      }
    } else if (skillId === 'witch_chrono_nova') {
      // Seraphina Celestial Nova: Grand Celestial Staff dual-sweep sharp violet-pink wave + 4% Max HP heal
      this.comboStep = 3;
      this.addShakeTrauma(0.3);
      this.invulnTimer = Math.max(this.invulnTimer, 0.35);
      for (const dir of [-1, 1] as const) {
        this.skillVfx.spawn({
          kind: 'stardust_star_wave',
          x: cx + dir * 24,
          y: cy - 4,
          tx: cx + dir * 90,
          ty: cy - 4,
          facing: dir,
          radius: 145,
          angle: 0,
          maxLife: 0.46,
          color: '#D946EF',
          coreColor: '#FDF4FF',
          accentColor: '#F472B6',
          orbitCount: 4,
          followPlayer: true,
          trackTargetToPlayer: false,
        });
      }
      this.skillVfx.spawn({
        kind: 'cast_eclipse_ring',
        x: cx,
        y: cy,
        tx: cx,
        ty: cy,
        facing: this.facing,
        radius: 170,
        angle: 0,
        maxLife: 0.48,
        color: '#E879F9',
        coreColor: '#FDF4FF',
        accentColor: '#F472B6',
        orbitCount: 8,
        followPlayer: true,
        trackTargetToPlayer: false,
      });
      this.pool.spawnBurst(cx, cy, 24, ['#D946EF', '#F472B6', '#FDF4FF'], 95, 290, 5, true);
      for (const enemy of this.enemies) {
        if (enemy.state === 'ko') continue;
        const ex = enemy.x + enemy.w * 0.5;
        const ey = enemy.y + enemy.h * 0.5;
        if (Math.hypot(ex - cx, ey - cy) <= 215) {
          const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
          this.damageEnemy(enemy, damage, isCrit, 310);
        }
      }
      const dBoxNova = this.getTrainingDummyBox();
      if (dBoxNova && Math.hypot(dBoxNova.x + dBoxNova.w * 0.5 - cx, dBoxNova.y + dBoxNova.h * 0.5 - cy) <= 215) {
        const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
        this.damageTrainingDummy(damage, isCrit);
      }
      const heal = Math.max(8, Math.round(this.stats.maxHp * 0.04));
      this.hp = Math.min(this.stats.maxHp, this.hp + heal);
      this.skillVfx.spawn({
        kind: 'sustain_pulse',
        x: cx,
        y: cy,
        tx: cx,
        ty: cy,
        facing: this.facing,
        radius: 56,
        angle: 0,
        maxLife: 0.52,
        color: '#D946EF',
        coreColor: '#F0FDF4',
        accentColor: '#4ADE80',
        orbitCount: 4,
        followPlayer: true,
        trackTargetToPlayer: false,
      });
      this.pool.spawnText(cx, this.py - 14, `+${heal} HP`, '#4ADE80', 1.1, 'heal');
    } else if (skillId === 'lyria_abyssal_light') {
      // Lyria Skill 1: Abyssal Light cross flare + piercing multi-stop blue-gold magic waves
      this.comboStep = 2;
      this.skillVfx.spawn({
        kind: 'astral_light_cross',
        x: cx + this.facing * 48,
        y: cy - 6,
        tx: cx + this.facing * 120,
        ty: cy - 6,
        facing: this.facing,
        radius: 105,
        angle: 0,
        maxLife: 0.44,
        color: wVfx.primary,
        coreColor: wVfx.accent,
        accentColor: '#2DD4BF',
        orbitCount: 4,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.pool.spawnBurst(cx + this.facing * 32, cy - 6, 18, [wVfx.primary, wVfx.accent, '#FFFFFF'], 80, 250, 4, true);
      for (let k = -1; k <= 1; k++) {
        const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
        this.spawnProjectile({
          fromPlayer: true,
          x: cx + this.facing * 32,
          y: cy - 6 + k * 14,
          vx: this.facing * 720,
          vy: k * 55,
          radius: 19,
          damage: Math.max(5, Math.round(damage * 0.55)),
          isCrit,
          pierce: 4,
          life: 1.3,
          color: wVfx.primary,
          coreColor: wVfx.accent,
          kind: 'magic_wave',
        });
      }
    } else if (skillId === 'lyria_dash_spell') {
      // Lyria Skill 2: Dash Spell gliding burst + cascading magic wave projectiles
      this.comboStep = 1;
      this.invulnTimer = Math.max(this.invulnTimer, 0.36);
      const startX = cx;
      const dashDist = 230 * this.facing;
      const activeW = this.getActiveWorldW();
      this.px = Math.max(24, Math.min(activeW - this.pw - 24, this.px + dashDist));
      const endX = this.px + this.pw * 0.5;
      for (let i = 0; i < 5; i++) {
        this.pool.spawnAfterimage(
          startX + ((endX - startX) * i) / 5 - this.pw * 0.5,
          this.py,
          this.facing,
          wVfx.primary,
          i % 2 === 0 ? 'cast' : 'jump'
        );
      }
      this.skillVfx.spawn({
        kind: 'astral_sigil_glide',
        x: startX,
        y: cy,
        tx: endX,
        ty: cy,
        facing: this.facing,
        radius: 56,
        angle: 0,
        maxLife: 0.42,
        color: wVfx.primary,
        coreColor: '#FFFFFF',
        accentColor: wVfx.accent,
        orbitCount: 3,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.skillVfx.spawn({
        kind: 'astral_light_cross',
        x: endX + this.facing * 26,
        y: cy,
        tx: endX + this.facing * 26,
        ty: cy,
        facing: this.facing,
        radius: 82,
        angle: 0.4,
        maxLife: 0.36,
        color: wVfx.primary,
        coreColor: wVfx.accent,
        accentColor: '#2DD4BF',
        orbitCount: 2,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      const minX = Math.min(startX, endX) - 70;
      const maxX = Math.max(startX, endX) + 85;
      for (let ei = 0; ei < this.enemies.length; ei++) {
        const enemy = this.enemies[ei];
        if (enemy.state === 'ko') continue;
        const ex = enemy.x + enemy.w * 0.5;
        const ey = enemy.y + enemy.h * 0.5;
        if (ex >= minX && ex <= maxX && Math.abs(ey - cy) <= 115) {
          const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
          this.damageEnemy(enemy, damage, isCrit, 180);
        }
      }
      const dBoxDash = this.getTrainingDummyBox();
      if (dBoxDash && dBoxDash.x + dBoxDash.w * 0.5 >= minX && dBoxDash.x + dBoxDash.w * 0.5 <= maxX) {
        const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
        this.damageTrainingDummy(damage, isCrit);
      }
      // Also fire 2 forward tome magic waves from dash endpoint
      for (let k = 0; k < 2; k++) {
        const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
        this.spawnProjectile({
          fromPlayer: true,
          x: endX + this.facing * 20,
          y: cy - 8 + k * 14,
          vx: this.facing * 700,
          vy: (k === 0 ? -1 : 1) * 28,
          radius: 17,
          damage: Math.max(4, Math.round(damage * 0.45)),
          isCrit,
          pierce: 3,
          life: 1.05,
          color: wVfx.primary,
          coreColor: wVfx.accent,
          kind: 'magic_wave',
        });
      }
    } else if (skillId === 'lyria_astral_vortex') {
      // Lyria Skill 3: Astral Vortex swirling blue-gold galaxy spiral pulling monsters inward
      this.addShakeTrauma(0.28);
      const vortexX = cx + this.facing * 145;
      const vortexY = cy;
      const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
      this.skillVfx.spawn({
        kind: 'singularity',
        x: vortexX,
        y: vortexY,
        tx: vortexX,
        ty: vortexY,
        facing: this.facing,
        radius: 205,
        angle: 0,
        maxLife: 1.15,
        color: wVfx.primary,
        coreColor: '#FEF9C3',
        accentColor: wVfx.accent,
        orbitCount: 6,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.spawnActiveVortex({
        x: vortexX,
        y: vortexY,
        radius: 225,
        life: 1.15,
        tickAcc: 0.28,
        damage,
        isCrit,
      });
      this.pool.spawnBurst(vortexX, vortexY, 24, [wVfx.primary, wVfx.accent, '#FFFFFF'], 90, 260, 4, true);
    } else if (skillId === 'lyria_dark_tome') {
      // Lyria Skill 4: Dark Tome turquoise rune seal pulsing wide AoE starlight shockwaves
      this.comboStep = 3;
      this.addShakeTrauma(0.32);
      const sealX = cx + this.facing * 42;
      this.skillVfx.spawn({
        kind: 'dark_tome_aura',
        x: sealX,
        y: cy - 4,
        tx: sealX,
        ty: cy - 4,
        facing: this.facing,
        radius: 165,
        angle: 0,
        maxLife: 0.62,
        color: '#2DD4BF',
        coreColor: '#FEF9C3',
        accentColor: wVfx.primary,
        orbitCount: 8,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.pool.spawnBurst(sealX, cy, 24, ['#2DD4BF', wVfx.primary, wVfx.accent], 90, 290, 5, true);
      for (const enemy of this.enemies) {
        if (enemy.state === 'ko') continue;
        const ex = enemy.x + enemy.w * 0.5;
        const ey = enemy.y + enemy.h * 0.5;
        if (Math.hypot(ex - sealX, ey - cy) <= 195) {
          const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
          this.damageEnemy(enemy, damage, isCrit, 240);
        }
      }
      const dBoxTome = this.getTrainingDummyBox();
      if (dBoxTome && Math.hypot(dBoxTome.x + dBoxTome.w * 0.5 - sealX, dBoxTome.y + dBoxTome.h * 0.5 - cy) <= 195) {
        const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
        this.damageTrainingDummy(damage, isCrit);
      }
    } else if (skillId === 'lyria_divine_shield') {
      // Lyria Skill 5: Divine Shield 5s golden-turquoise 4-orb halo (-40% DMG) + 5% heal pulse + AoE
      this.abyssalShieldTimer = 5.0;
      this.pool.spawnText(cx, this.py - 24, 'DIVINE SHIELD (-40% DMG)', '#FDE047', 1.08, 'chain');
      this.skillVfx.spawn({
        kind: 'divine_halo_shield',
        x: cx,
        y: cy,
        tx: cx,
        ty: cy,
        facing: this.facing,
        radius: 78,
        angle: 0,
        maxLife: 5.0,
        color: wVfx.primary,
        coreColor: '#FDE047',
        accentColor: '#7DD3FC',
        orbitCount: 4,
        followPlayer: true,
        trackTargetToPlayer: false,
      });
      this.pool.spawnBurst(cx, cy, 20, ['#FDE047', '#38BDF8', '#FFFFFF'], 80, 240, 4, true);
      for (const enemy of this.enemies) {
        if (enemy.state === 'ko') continue;
        const ex = enemy.x + enemy.w * 0.5;
        const ey = enemy.y + enemy.h * 0.5;
        if (Math.hypot(ex - cx, ey - cy) <= 185) {
          const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
          this.damageEnemy(enemy, damage, isCrit, 260);
        }
      }
      const dBoxShield = this.getTrainingDummyBox();
      if (dBoxShield && Math.hypot(dBoxShield.x + dBoxShield.w * 0.5 - cx, dBoxShield.y + dBoxShield.h * 0.5 - cy) <= 185) {
        const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
        this.damageTrainingDummy(damage, isCrit);
      }
      const heal = Math.max(8, Math.round(this.stats.maxHp * 0.05));
      this.hp = Math.min(this.stats.maxHp, this.hp + heal);
      this.pool.spawnText(cx, this.py - 42, `+${heal} HP`, '#4ADE80', 1.05, 'heal');
    } else if (skillId === 'ren_blink') {
      // Ren's ONLY Active Skill: 8-frame Ember Blink (smoke prep -> rapid streak -> shadow vanish -> flame dash -> stomp -> ready)
      const blinkGen = ++this.renActionGen;
      this.comboStep = 3;
      this.slashTimer = 0;
      this.dashTimer = 0;
      this.pvx = 0;
      this.pvy = 0;
      this.renBlinkFacing = this.facing === -1 ? -1 : 1;
      this.invulnTimer = Math.max(this.invulnTimer, 0.32);
      this.skillVfx.clearByKind('ren_basic_atk_sheet_vfx');
      this.skillVfx.clearByKind('ren_blink_sheet_vfx');
      const startX = safeFinite(cx, 240);
      const blinkDist = 265 * this.renBlinkFacing;
      const activeW = safeFinite(this.getActiveWorldW(), 2400);
      const nextPx = safeFinite(this.px, 240) + blinkDist;
      this.px = Math.max(24, Math.min(Math.max(48, activeW - this.pw - 24), nextPx));
      const endX = safeFinite(this.px + this.pw * 0.5, startX);
      this.renBlinkStartX = startX;
      this.renBlinkEndX = endX;

      const blinkY = safeFinite(cy, LOBBY_GROUND_Y - this.ph * 0.5);
      this.pool.spawnBurst(startX, blinkY + 12, 5, [wVfx.primary, wVfx.accent, wVfx.core], 50, 140, 2.5, true);
      this.renBlinkHitIds.clear();
      const hitEnemyIds = this.renBlinkHitIds;
      const hitDelays = [0.05, 0.1, 0.16];
      for (let step = 0; step < 3; step++) {
        const sx = startX + ((endX - startX) * (step + 0.5)) / 3;
        const triggerRenSlash = () => {
          if (blinkGen !== this.renActionGen) return;
          this.pool.spawnBurst(sx, blinkY, 4, [wVfx.primary, wVfx.accent, wVfx.core], 65, 165, 2.5, true);
          for (const enemy of this.enemies) {
            if (enemy.state === 'ko' || hitEnemyIds.has(enemy.id)) continue;
            const ex = enemy.x + enemy.w * 0.5;
            const ey = enemy.y + enemy.h * 0.5;
            if (Math.abs(ex - sx) <= 104 && Math.abs(ey - blinkY) <= 125) {
              hitEnemyIds.add(enemy.id);
              const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
              this.damageEnemy(enemy, damage, isCrit, 220);
            }
          }
          const dBoxRen = this.getTrainingDummyBox();
          if (dBoxRen && Math.abs(dBoxRen.x + dBoxRen.w * 0.5 - sx) <= 104) {
            const { damage, isCrit } = calculateSkillDamage(this.stats, skillId, skillLevel, Math.random, chainDmgMult);
            this.damageTrainingDummy(Math.max(5, Math.round(damage * 0.55)), isCrit);
          }
        };
        this.queueDelayedSkillEvent({ delay: hitDelays[step], run: triggerRenSlash });
      }
    }

    this.emitHud(true);
  }

  private tryCastSubSkill(slot: number): void {
    if (this.save.selectedCharacter === 'ren') return;
    const equippedSubs = this.getEquippedSubSkills();
    const entry = equippedSubs[slot];
    if (!entry) return;
    const subId = entry.id;
    const def = SUB_SKILLS[subId];
    if (!def) return;
    const skillLevel = Math.max(1, entry.level);
    const isRen = false;

    if (this.subSkillCooldowns[slot] > 0 || (!isRen && this.mp < def.mpCost)) return;

    const scaledSub = getSubSkillScaledStats(subId, skillLevel);
    if (!isRen) {
      this.mp -= def.mpCost;
    } else {
      this.mp = this.stats.maxMp;
    }
    this.subSkillCooldowns[slot] = scaledSub.cooldown * (1 - this.stats.cooldownReduction);
    gameAudio.playSkill();
    this.applyComboChainTrigger(subId);

    const chainDmgMult = 1 + this.comboChain.damageBonus;
    const cx = this.px + this.pw * 0.5;
    const cy = this.py + this.ph * 0.5;
    const floorY = this.py + this.ph;
    const baseRoll = calculateSkillDamage(this.stats, subId, skillLevel, Math.random, chainDmgMult);
    const damage = Math.max(4, baseRoll.damage);
    const isCrit = baseRoll.isCrit;

    // Find closest living target within scaled range so sub-skills auto-aim cleanly
    let nearestTarget: EnemyEntity | null = null;
    let nearestDist = Infinity;
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e.state === 'ko') continue;
      const d = Math.hypot(e.x + e.w * 0.5 - cx, e.y + e.h * 0.5 - cy);
      if (d <= scaledSub.range + 40 && d < nearestDist) {
        nearestDist = d;
        nearestTarget = e;
      }
    }
    const aimX = nearestTarget ? nearestTarget.x + nearestTarget.w * 0.5 : cx + this.facing * 180;
    const aimY = nearestTarget ? nearestTarget.y + nearestTarget.h * 0.5 : cy;
    const aimAng = Math.atan2(aimY - cy, aimX - cx);
    const aimDir: 1 | -1 = aimX >= cx ? 1 : -1;

    const vfxScale = getSubSkillVfxScale(skillLevel);

    if (subId === 'sub_fireball') {
      this.pool.spawnBurst(cx + aimDir * 18, cy, 8 + skillLevel * 2, ['#F97316', '#FACC15'], 50, 160, 4, true);
      this.spawnProjectile({
        fromPlayer: true,
        x: cx + aimDir * 22,
        y: cy - 6,
        vx: Math.cos(aimAng) * 540,
        vy: Math.sin(aimAng) * 540,
        radius: Math.round(14 * vfxScale.radiusMult),
        damage,
        isCrit,
        pierce: 1,
        life: 1.5,
        color: '#F97316',
        coreColor: '#FEF08A',
        kind: 'fireball',
        element: 'burn',
        skillLevel,
      });
    } else if (subId === 'sub_firetrap') {
      const trapX = nearestTarget ? aimX : cx + this.facing * 32;
      const trapY = nearestTarget ? nearestTarget.y + nearestTarget.h : floorY;
      this.spawnPlayerHazard({
        kind: 'fire_trap',
        x: trapX,
        y: trapY,
        radius: Math.round(48 * vfxScale.radiusMult),
        life: 10.0,
        maxLife: 10.0,
        damage,
        isCrit,
        tickAcc: 0,
        skillLevel,
      });
      this.pool.spawnBurst(trapX, trapY - 6, 8 + skillLevel * 2, ['#EF4444', '#F97316', '#FACC15'], 40, 120, 4, true);
    } else if (subId === 'sub_icearrow') {
      this.pool.spawnBurst(cx + aimDir * 18, cy, 8 + skillLevel * 2, ['#38BDF8', '#BAE6FD', '#E0F2FE'], 50, 160, 4, true);
      for (let k = 0; k < 2; k++) {
        const ang = aimAng + (k === 0 ? -0.05 : 0.05);
        this.spawnProjectile({
          fromPlayer: true,
          x: cx + aimDir * (20 + k * 14),
          y: cy - 6 + k * 10,
          vx: Math.cos(ang) * 660,
          vy: Math.sin(ang) * 660,
          radius: Math.round(12 * vfxScale.radiusMult),
          damage: Math.max(4, Math.round(damage * 0.72)),
          isCrit,
          pierce: 3,
          life: 1.35,
          color: '#38BDF8',
          coreColor: '#F0F9FF',
          kind: 'ice_arrow',
          element: 'freeze',
          skillLevel,
        });
      }
    } else if (subId === 'sub_poison') {
      const cloudX = nearestTarget ? aimX : cx + this.facing * 95;
      const cloudY = nearestTarget ? nearestTarget.y + nearestTarget.h : floorY;
      this.spawnPlayerHazard({
        kind: 'poison_cloud',
        x: cloudX,
        y: cloudY,
        radius: Math.round(100 * vfxScale.radiusMult),
        life: 4.8,
        maxLife: 4.8,
        damage,
        isCrit,
        tickAcc: 0.55,
        skillLevel,
      });
      this.pool.spawnBurst(cloudX, cloudY - 24, 14 + skillLevel * 3, ['#4ADE80', '#22C55E', '#A855F7'], 60, 190, 5, true);
    } else if (subId === 'sub_lightning') {
      const maxRange = scaledSub.range + 40;
      this.enemyScratch.length = 0;
      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        if (e.state !== 'ko' && Math.hypot(e.x + e.w * 0.5 - cx, e.y + e.h * 0.5 - cy) <= maxRange) {
          this.enemyScratch.push(e);
        }
      }
      if (this.enemyScratch.length > 1) {
        this.enemyScratch.sort(
          (a, b) =>
            Math.hypot(a.x + a.w * 0.5 - cx, a.y + a.h * 0.5 - cy) -
            Math.hypot(b.x + b.w * 0.5 - cx, b.y + b.h * 0.5 - cy)
        );
      }
      let prevX = cx;
      let prevY = cy - 10;
      const chainLimit = Math.min(4, this.enemyScratch.length);
      for (let ti = 0; ti < chainLimit; ti++) {
        const target = this.enemyScratch[ti];
        const tx = target.x + target.w * 0.5;
        const ty = target.y + target.h * 0.5;
        this.skillVfx.spawn({
          kind: 'lightning_bolt',
          x: prevX,
          y: prevY,
          tx,
          ty,
          facing: tx >= prevX ? 1 : -1,
          radius: 40,
          angle: 0,
          maxLife: 0.28,
          color: '#38BDF8',
          coreColor: '#FEF08A',
          accentColor: '#38BDF8',
          orbitCount: vfxScale.streakCount,
          followPlayer: false,
          trackTargetToPlayer: false,
        });
        prevX = tx;
        prevY = ty;
        this.pool.spawnBurst(tx, ty, 10 + skillLevel * 2, ['#FACC15', '#FEF08A', '#38BDF8'], 70, 220, 4, true);
        this.damageEnemy(target, damage, isCrit, 80, 'burn', skillLevel);
      }
      const dBoxBolt = this.getTrainingDummyBox();
      if (dBoxBolt && Math.hypot(dBoxBolt.x + dBoxBolt.w * 0.5 - cx, dBoxBolt.y + dBoxBolt.h * 0.5 - cy) <= scaledSub.range + 40) {
        const tx = dBoxBolt.x + dBoxBolt.w * 0.5;
        const ty = dBoxBolt.y + dBoxBolt.h * 0.5;
        this.skillVfx.spawn({
          kind: 'lightning_bolt',
          x: prevX,
          y: prevY,
          tx,
          ty,
          facing: tx >= prevX ? 1 : -1,
          radius: 40,
          angle: 0,
          maxLife: 0.28,
          color: '#38BDF8',
          coreColor: '#FEF08A',
          accentColor: '#38BDF8',
          orbitCount: vfxScale.streakCount,
          followPlayer: false,
          trackTargetToPlayer: false,
        });
        this.damageTrainingDummy(damage, isCrit);
      }
    } else if (subId === 'sub_shadow_kunai') {
      this.pool.spawnBurst(cx + aimDir * 14, cy, 7 + skillLevel * 2, ['#C084FC', '#E9D5FF'], 45, 140, 3, true);
      for (let k = -1; k <= 1; k++) {
        const ang = aimAng + k * 0.12;
        this.spawnProjectile({
          fromPlayer: true,
          x: cx + aimDir * 16,
          y: cy - 4,
          vx: Math.cos(ang) * 760,
          vy: Math.sin(ang) * 760,
          radius: Math.round(11 * vfxScale.radiusMult),
          damage: Math.max(4, Math.round(damage * 0.56)),
          isCrit,
          pierce: 2,
          life: 1.0,
          color: '#C084FC',
          coreColor: '#FFFFFF',
          kind: 'kunai',
          element: 'poison',
          skillLevel,
        });
      }
    } else if (subId === 'sub_meteor') {
      const targetX = nearestTarget ? aimX : cx + this.facing * 120;
      const startY = Math.max(10, (nearestTarget ? aimY : cy) - 340);
      this.spawnProjectile({
        fromPlayer: true,
        x: targetX - 40,
        y: startY,
        vx: 75,
        vy: 690,
        radius: Math.round(19 * vfxScale.radiusMult),
        damage,
        isCrit,
        pierce: 2,
        life: 1.5,
        color: '#FB923C',
        coreColor: '#FEF08A',
        kind: 'meteor',
        element: 'burn',
        skillLevel,
      });
    } else if (subId === 'sub_frost_nova') {
      this.skillVfx.spawn({
        kind: 'frost_ring',
        x: cx,
        y: cy,
        tx: cx,
        ty: cy,
        facing: 1,
        radius: Math.round(145 * vfxScale.radiusMult),
        angle: 0,
        maxLife: 0.45,
        color: '#67E8F9',
        coreColor: '#F0F9FF',
        accentColor: '#38BDF8',
        orbitCount: 4 + skillLevel * 2,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.pool.spawnBurst(cx, cy, 18 + skillLevel * 4, ['#67E8F9', '#BAE6FD', '#FFFFFF'], 90, 290, 5, true);
      for (const enemy of this.enemies) {
        if (enemy.state === 'ko') continue;
        const ex = enemy.x + enemy.w * 0.5;
        const ey = enemy.y + enemy.h * 0.5;
        if (Math.hypot(ex - cx, ey - cy) <= scaledSub.range) {
          this.damageEnemy(enemy, damage, isCrit, 180, 'freeze', skillLevel);
        }
      }
    } else if (subId === 'sub_shadow_blades') {
      const orbitR = Math.round(86 * vfxScale.radiusMult);
      this.skillVfx.spawn({
        kind: 'shadow_blades_spin',
        x: cx,
        y: cy,
        tx: cx,
        ty: cy,
        facing: 1,
        radius: orbitR,
        angle: 0,
        maxLife: 2.5,
        color: '#A855F7',
        coreColor: '#F3E8FF',
        accentColor: '#38BDF8',
        orbitCount: 3 + skillLevel,
        followPlayer: true,
        trackTargetToPlayer: false,
      });
      this.spawnActiveOrbitBlade({
        kind: 'shadow_blades',
        life: 2.5,
        maxLife: 2.5,
        radius: orbitR,
        damage,
        isCrit,
        tickAcc: 0.35,
      });
    } else if (subId === 'sub_dark_chains') {
      const maxRange = scaledSub.range + 40;
      const limit = 1 + skillLevel;
      this.enemyScratch.length = 0;
      for (let i = 0; i < this.enemies.length && this.enemyScratch.length < limit; i++) {
        const e = this.enemies[i];
        if (e.state !== 'ko' && Math.hypot(e.x + e.w * 0.5 - cx, e.y + e.h * 0.5 - cy) <= maxRange) {
          this.enemyScratch.push(e);
        }
      }
      for (let ti = 0; ti < this.enemyScratch.length; ti++) {
        const t = this.enemyScratch[ti];
        const tx = t.x + t.w * 0.5;
        const ty = t.y + t.h * 0.5;
        this.skillVfx.spawn({
          kind: 'dark_chain_snare',
          x: cx,
          y: cy - 6,
          tx,
          ty,
          facing: tx >= cx ? 1 : -1,
          radius: 40,
          angle: 0,
          maxLife: 0.5,
          color: '#818CF8',
          coreColor: '#E0E7FF',
          accentColor: '#A855F7',
          orbitCount: 4,
          followPlayer: false,
          trackTargetToPlayer: false,
        });
        if (t.kind !== 'boss') {
          t.x = Math.max(40, Math.min(this.currentLayout.worldW - t.w - 40, cx + (tx >= cx ? 72 : -72 - t.w)));
        }
        this.damageEnemy(t, damage, isCrit, 20, 'freeze', skillLevel);
      }
      const dBoxChain = this.getTrainingDummyBox();
      if (dBoxChain && Math.hypot(dBoxChain.x + dBoxChain.w * 0.5 - cx, dBoxChain.y + dBoxChain.h * 0.5 - cy) <= scaledSub.range + 40) {
        this.skillVfx.spawn({
          kind: 'dark_chain_snare',
          x: cx,
          y: cy - 6,
          tx: dBoxChain.x + dBoxChain.w * 0.5,
          ty: dBoxChain.y + dBoxChain.h * 0.5,
          facing: 1,
          radius: 40,
          angle: 0,
          maxLife: 0.5,
          color: '#818CF8',
          coreColor: '#E0E7FF',
          accentColor: '#A855F7',
          orbitCount: 4,
          followPlayer: false,
          trackTargetToPlayer: false,
        });
        this.damageTrainingDummy(damage, isCrit);
      }
    } else if (subId === 'sub_abyss_spear') {
      this.skillVfx.spawn({
        kind: 'abyss_crystal_spear',
        x: cx + aimDir * 24,
        y: cy - 4,
        tx: aimX,
        ty: aimY,
        facing: aimDir,
        radius: Math.round(52 * vfxScale.radiusMult),
        angle: aimAng,
        maxLife: 0.34,
        color: '#38BDF8',
        coreColor: '#F0F9FF',
        accentColor: '#818CF8',
        orbitCount: 3,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.spawnProjectile({
        fromPlayer: true,
        x: cx + aimDir * 24,
        y: cy - 4,
        vx: Math.cos(aimAng) * 820,
        vy: Math.sin(aimAng) * 820,
        radius: Math.round(16 * vfxScale.radiusMult),
        damage,
        isCrit,
        pierce: 4 + skillLevel,
        life: 1.2,
        color: '#38BDF8',
        coreColor: '#F0F9FF',
        kind: 'spear',
        element: 'freeze',
        skillLevel,
      });
    } else if (subId === 'sub_blood_scythe') {
      const targetX = nearestTarget ? aimX : cx + aimDir * 110;
      const targetY = nearestTarget ? aimY : cy;
      this.skillVfx.spawn({
        kind: 'blood_scythe_burst',
        x: targetX,
        y: targetY,
        tx: targetX,
        ty: targetY,
        facing: aimDir,
        radius: Math.round(92 * vfxScale.radiusMult),
        angle: 0,
        maxLife: 0.48,
        color: '#F43F5E',
        coreColor: '#FFE4E6',
        accentColor: '#FB7185',
        orbitCount: 4,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.pool.spawnBurst(targetX, targetY, 16, ['#F43F5E', '#FFE4E6', '#9F1239'], 75, 240, 4, true);
      let hitAny = false;
      for (const enemy of this.enemies) {
        if (enemy.state === 'ko') continue;
        const ex = enemy.x + enemy.w * 0.5;
        const ey = enemy.y + enemy.h * 0.5;
        if (Math.hypot(ex - targetX, ey - targetY) <= 135) {
          this.damageEnemy(enemy, damage, isCrit, 160, 'burn', skillLevel);
          hitAny = true;
        }
      }
      const dBoxBlood = this.getTrainingDummyBox();
      if (dBoxBlood && Math.hypot(dBoxBlood.x + dBoxBlood.w * 0.5 - targetX, dBoxBlood.y + dBoxBlood.h * 0.5 - targetY) <= 135) {
        this.damageTrainingDummy(damage, isCrit);
        hitAny = true;
      }
      if (hitAny) {
        this.skillVfx.spawn({
          kind: 'drain_tendril',
          x: targetX,
          y: targetY,
          tx: cx,
          ty: cy,
          facing: aimDir,
          radius: 32,
          angle: 0,
          maxLife: 0.44,
          color: '#F43F5E',
          coreColor: '#FFE4E6',
          accentColor: '#4ADE80',
          orbitCount: 3,
          followPlayer: false,
          trackTargetToPlayer: true,
        });
        const heal = Math.max(4, Math.round(this.stats.maxHp * (0.012 + skillLevel * 0.006)));
        this.hp = Math.min(this.stats.maxHp, this.hp + heal);
        this.pool.spawnText(cx, this.py - 14, `+${heal} HP`, '#4ADE80', 0.95, 'heal');
      }
    } else if (subId === 'sub_violet_thunder') {
      const maxRange = scaledSub.range + 40;
      const limit = 1 + skillLevel;
      this.enemyScratch.length = 0;
      for (let i = 0; i < this.enemies.length && this.enemyScratch.length < limit; i++) {
        const e = this.enemies[i];
        if (e.state !== 'ko' && Math.hypot(e.x + e.w * 0.5 - cx, e.y + e.h * 0.5 - cy) <= maxRange) {
          this.enemyScratch.push(e);
        }
      }
      for (let ti = 0; ti < this.enemyScratch.length; ti++) {
        const t = this.enemyScratch[ti];
        const tx = t.x + t.w * 0.5;
        const tyFloor = t.y + t.h;
        this.skillVfx.spawn({
          kind: 'violet_thunder_pillar',
          x: tx,
          y: tyFloor,
          tx,
          ty: tyFloor,
          facing: 1,
          radius: Math.round(135 * vfxScale.radiusMult),
          angle: 0,
          maxLife: 0.46,
          color: '#D946EF',
          coreColor: '#FAE8FF',
          accentColor: '#A855F7',
          orbitCount: 5,
          followPlayer: false,
          trackTargetToPlayer: false,
        });
        this.damageEnemy(t, damage, isCrit, 130, 'burn', skillLevel);
      }
      const dBoxVt = this.getTrainingDummyBox();
      if (dBoxVt && Math.hypot(dBoxVt.x + dBoxVt.w * 0.5 - cx, dBoxVt.y + dBoxVt.h * 0.5 - cy) <= scaledSub.range + 40) {
        this.skillVfx.spawn({
          kind: 'violet_thunder_pillar',
          x: dBoxVt.x + dBoxVt.w * 0.5,
          y: dBoxVt.y + dBoxVt.h,
          tx: dBoxVt.x + dBoxVt.w * 0.5,
          ty: dBoxVt.y + dBoxVt.h,
          facing: 1,
          radius: 135,
          angle: 0,
          maxLife: 0.46,
          color: '#D946EF',
          coreColor: '#FAE8FF',
          accentColor: '#A855F7',
          orbitCount: 5,
          followPlayer: false,
          trackTargetToPlayer: false,
        });
        this.damageTrainingDummy(damage, isCrit);
      }
    } else if (subId === 'sub_shadow_spikes') {
      const sx = nearestTarget ? aimX : cx + aimDir * 115;
      const syFloor = nearestTarget ? nearestTarget.y + nearestTarget.h : floorY;
      this.skillVfx.spawn({
        kind: 'floor_shadow_spikes',
        x: sx,
        y: syFloor,
        tx: sx,
        ty: syFloor,
        facing: aimDir,
        radius: Math.round(88 * vfxScale.radiusMult),
        angle: 0,
        maxLife: 0.58,
        color: '#9333EA',
        coreColor: '#F3E8FF',
        accentColor: '#C084FC',
        orbitCount: 6 + skillLevel * 2,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      for (const enemy of this.enemies) {
        if (enemy.state === 'ko') continue;
        const ex = enemy.x + enemy.w * 0.5;
        const ey = enemy.y + enemy.h;
        if (Math.abs(ex - sx) <= 105 && Math.abs(ey - syFloor) <= 85) {
          this.damageEnemy(enemy, damage, isCrit, 140, 'poison', skillLevel);
        }
      }
      const dBoxSpikes = this.getTrainingDummyBox();
      if (dBoxSpikes && Math.abs(dBoxSpikes.x + dBoxSpikes.w * 0.5 - sx) <= 105) {
        this.damageTrainingDummy(damage, isCrit);
      }
    } else if (subId === 'sub_razor_aura') {
      const auraR = Math.round(104 * vfxScale.radiusMult);
      this.skillVfx.spawn({
        kind: 'razor_whirl_aura',
        x: cx,
        y: cy,
        tx: cx,
        ty: cy,
        facing: 1,
        radius: auraR,
        angle: 0,
        maxLife: 2.7,
        color: '#F59E0B',
        coreColor: '#FEF3C7',
        accentColor: '#A855F7',
        orbitCount: 6 + skillLevel * 2,
        followPlayer: true,
        trackTargetToPlayer: false,
      });
      this.spawnActiveOrbitBlade({
        kind: 'razor_aura',
        life: 2.7,
        maxLife: 2.7,
        radius: auraR,
        damage,
        isCrit,
        tickAcc: 0.3,
      });
    } else if (subId === 'sub_crescent_boomerang') {
      this.spawnActiveBoomerang({
        x: cx + aimDir * 24,
        y: cy - 4,
        vx: Math.cos(aimAng) * 690,
        vy: Math.sin(aimAng) * 690,
        phase: 'out',
        dist: 0,
        maxDist: 360 + skillLevel * 35,
        damage: Math.max(4, Math.round(damage * 0.78)),
        isCrit,
        color: '#E879F9',
        coreColor: '#FAF5FF',
        spin: 0,
        skillLevel,
      });
    } else if (subId === 'sub_vertical_shockwave') {
      const dir = aimDir;
      const baseFloor = floorY;
      for (let step = 0; step < 3; step++) {
        const waveX = cx + dir * (78 + step * 96);
        const fireWave = () => {
          const groundY = this.mode === 'lobby' ? LOBBY_GROUND_Y : this.getTerrainYAt(waveX);
          this.skillVfx.spawn({
            kind: 'vertical_shockwave',
            x: waveX,
            y: Math.min(baseFloor, groundY),
            tx: waveX,
            ty: groundY,
            facing: dir,
            radius: Math.round(135 * vfxScale.radiusMult),
            angle: 0,
            maxLife: 0.42,
            color: '#FB923C',
            coreColor: '#FEF08A',
            accentColor: '#EA580C',
            orbitCount: 3,
            followPlayer: false,
            trackTargetToPlayer: false,
          });
          for (const enemy of this.enemies) {
            if (enemy.state === 'ko') continue;
            const ex = enemy.x + enemy.w * 0.5;
            if (Math.abs(ex - waveX) <= 64) {
              this.damageEnemy(enemy, Math.max(4, Math.round(damage * 0.65)), isCrit, 160, 'burn', skillLevel);
            }
          }
          const dBoxSw = this.getTrainingDummyBox();
          if (dBoxSw && Math.abs(dBoxSw.x + dBoxSw.w * 0.5 - waveX) <= 64) {
            this.damageTrainingDummy(Math.max(4, Math.round(damage * 0.65)), isCrit);
          }
        };
        if (step === 0) fireWave();
        else this.queueDelayedSkillEvent({ delay: step * 0.09, run: fireWave });
      }
    } else if (subId === 'sub_cosmic_needles') {
      const needleCount = 4 + skillLevel * 2;
      this.enemyScratch.length = 0;
      for (let i = 0; i < this.enemies.length; i++) {
        if (this.enemies[i].state !== 'ko') {
          this.enemyScratch.push(this.enemies[i]);
        }
      }
      const targetLen = this.enemyScratch.length;
      for (let n = 0; n < needleCount; n++) {
        const pick = targetLen > 0 ? this.enemyScratch[n % targetLen] : null;
        const tx = pick ? pick.x + pick.w * 0.5 : aimX + (n - needleCount * 0.5) * 32;
        const ty = pick ? pick.y + pick.h * 0.5 : aimY;
        const sx = tx + ((n % 2 === 0 ? -1 : 1) * (130 + (n % 3) * 35));
        const sy = Math.max(30, ty - 220 - (n % 3) * 35);
        this.queueDelayedSkillEvent({
          delay: n * 0.045,
          run: () => {
            this.skillVfx.spawn({
              kind: 'cosmic_needle_rain',
              x: sx,
              y: sy,
              tx,
              ty,
              facing: tx >= sx ? 1 : -1,
              radius: 36,
              angle: Math.atan2(ty - sy, tx - sx),
              maxLife: 0.28,
              color: '#C084FC',
              coreColor: '#F5D0FE',
              accentColor: '#38BDF8',
              orbitCount: 2,
              followPlayer: false,
              trackTargetToPlayer: false,
            });
            if (pick && pick.state !== 'ko') {
              this.damageEnemy(pick, Math.max(4, Math.round(damage * 0.42)), isCrit, 60, 'freeze', skillLevel);
            } else {
              const dBoxN = this.getTrainingDummyBox();
              if (dBoxN) {
                this.damageTrainingDummy(Math.max(4, Math.round(damage * 0.42)), isCrit);
              }
            }
          },
        });
      }
    } else if (subId === 'sub_void_orb') {
      this.pool.spawnBurst(cx + aimDir * 16, cy, 10 + skillLevel * 2, ['#C084FC', '#7C3AED', '#F5D0FE'], 50, 170, 4, true);
      this.spawnProjectile({
        fromPlayer: true,
        x: cx + aimDir * 22,
        y: cy - 6,
        vx: Math.cos(aimAng) * 460,
        vy: Math.sin(aimAng) * 460,
        radius: Math.round(16 * vfxScale.radiusMult),
        damage,
        isCrit,
        pierce: 1,
        life: 1.55,
        color: '#9333EA',
        coreColor: '#F5D0FE',
        kind: 'orb',
        element: 'poison',
        skillLevel,
      });
    } else if (subId === 'sub_crimson_lance') {
      this.skillVfx.spawn({
        kind: 'abyss_crystal_spear',
        x: cx + aimDir * 22,
        y: cy - 4,
        tx: aimX,
        ty: aimY,
        facing: aimDir,
        radius: Math.round(56 * vfxScale.radiusMult),
        angle: aimAng,
        maxLife: 0.36,
        color: '#F43F5E',
        coreColor: '#FFE4E6',
        accentColor: '#9F1239',
        orbitCount: 4,
        followPlayer: false,
        trackTargetToPlayer: false,
      });
      this.spawnProjectile({
        fromPlayer: true,
        x: cx + aimDir * 24,
        y: cy - 4,
        vx: Math.cos(aimAng) * 840,
        vy: Math.sin(aimAng) * 840,
        radius: Math.round(16 * vfxScale.radiusMult),
        damage,
        isCrit,
        pierce: 4 + skillLevel,
        life: 1.15,
        color: '#F43F5E',
        coreColor: '#FFE4E6',
        kind: 'spear',
        element: 'burn',
        skillLevel,
      });
      const heal = Math.max(4, Math.round(this.stats.maxHp * (0.008 + skillLevel * 0.004)));
      if (nearestTarget) {
        this.hp = Math.min(this.stats.maxHp, this.hp + heal);
        this.pool.spawnText(cx, this.py - 14, `+${heal} HP`, '#4ADE80', 0.9, 'heal');
      }
    } else if (subId === 'sub_glacial_hail') {
      const shardCount = 3 + skillLevel;
      this.enemyScratch.length = 0;
      for (let i = 0; i < this.enemies.length; i++) {
        if (this.enemies[i].state !== 'ko') {
          this.enemyScratch.push(this.enemies[i]);
        }
      }
      const targetLen = this.enemyScratch.length;
      for (let i = 0; i < shardCount; i++) {
        const pick = targetLen > 0 ? this.enemyScratch[i % targetLen] : null;
        const tx = pick ? pick.x + pick.w * 0.5 : aimX + (i - shardCount * 0.5) * 42;
        const startY = Math.max(20, (pick ? pick.y : aimY) - 290 - (i % 2) * 40);
        this.queueDelayedSkillEvent({
          delay: i * 0.075,
          run: () => {
            this.spawnProjectile({
              fromPlayer: true,
              x: tx,
              y: startY,
              vx: aimDir * 35,
              vy: 760,
              radius: Math.round(13 * vfxScale.radiusMult),
              damage: Math.max(4, Math.round(damage * 0.52)),
              isCrit,
              pierce: 2,
              life: 1.2,
              color: '#38BDF8',
              coreColor: '#F0F9FF',
              kind: 'ice_arrow',
              element: 'freeze',
              skillLevel,
            });
          },
        });
      }
    } else if (subId === 'sub_inferno_ring') {
      const ringRadius = Math.round(scaledSub.range * vfxScale.radiusMult);
      this.skillVfx.spawn({
        kind: 'boss_shockwave',
        x: cx,
        y: cy,
        tx: cx,
        ty: cy,
        facing: 1,
        radius: ringRadius,
        angle: 0,
        maxLife: 0.45,
        color: '#FB923C',
        coreColor: '#FEF08A',
        accentColor: '#EF4444',
        orbitCount: 6 + skillLevel * 2,
        followPlayer: true,
        trackTargetToPlayer: false,
      });
      this.pool.spawnBurst(cx, cy, 20 + skillLevel * 4, ['#FB923C', '#FEF08A', '#EF4444'], 95, 290, 5, true);
      for (const enemy of this.enemies) {
        if (enemy.state === 'ko') continue;
        const ex = enemy.x + enemy.w * 0.5;
        const ey = enemy.y + enemy.h * 0.5;
        if (Math.hypot(ex - cx, ey - cy) <= ringRadius + 24) {
          this.damageEnemy(enemy, damage, isCrit, 190, 'burn', skillLevel);
        }
      }
      const dBoxInf = this.getTrainingDummyBox();
      if (dBoxInf && Math.hypot(dBoxInf.x + dBoxInf.w * 0.5 - cx, dBoxInf.y + dBoxInf.h * 0.5 - cy) <= ringRadius + 24) {
        this.damageTrainingDummy(damage, isCrit);
      }
    } else if (subId === 'sub_tempest_arc') {
      const maxRange = scaledSub.range + 45;
      this.enemyScratch.length = 0;
      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        if (e.state !== 'ko' && Math.hypot(e.x + e.w * 0.5 - cx, e.y + e.h * 0.5 - cy) <= maxRange) {
          this.enemyScratch.push(e);
        }
      }
      if (this.enemyScratch.length > 1) {
        this.enemyScratch.sort(
          (a, b) =>
            Math.hypot(a.x + a.w * 0.5 - cx, a.y + a.h * 0.5 - cy) -
            Math.hypot(b.x + b.w * 0.5 - cx, b.y + b.h * 0.5 - cy)
        );
      }
      let prevX = cx;
      let prevY = cy - 10;
      const chainLimit = Math.min(2 + skillLevel, this.enemyScratch.length);
      for (let ti = 0; ti < chainLimit; ti++) {
        const target = this.enemyScratch[ti];
        const tx = target.x + target.w * 0.5;
        const ty = target.y + target.h * 0.5;
        this.skillVfx.spawn({
          kind: 'lightning_bolt',
          x: prevX,
          y: prevY,
          tx,
          ty,
          facing: tx >= prevX ? 1 : -1,
          radius: 42,
          angle: 0,
          maxLife: 0.3,
          color: '#4ADE80',
          coreColor: '#FEF08A',
          accentColor: '#22D3EE',
          orbitCount: vfxScale.streakCount + 1,
          followPlayer: false,
          trackTargetToPlayer: false,
        });
        prevX = tx;
        prevY = ty;
        this.pool.spawnBurst(tx, ty, 12, ['#4ADE80', '#22D3EE', '#FEF08A'], 70, 220, 4, true);
        this.damageEnemy(target, damage, isCrit, 90, 'poison', skillLevel);
      }
      const dBoxArc = this.getTrainingDummyBox();
      if (dBoxArc && Math.hypot(dBoxArc.x + dBoxArc.w * 0.5 - cx, dBoxArc.y + dBoxArc.h * 0.5 - cy) <= scaledSub.range + 45) {
        const tx = dBoxArc.x + dBoxArc.w * 0.5;
        const ty = dBoxArc.y + dBoxArc.h * 0.5;
        this.skillVfx.spawn({
          kind: 'lightning_bolt',
          x: prevX,
          y: prevY,
          tx,
          ty,
          facing: tx >= prevX ? 1 : -1,
          radius: 42,
          angle: 0,
          maxLife: 0.3,
          color: '#4ADE80',
          coreColor: '#FEF08A',
          accentColor: '#22D3EE',
          orbitCount: vfxScale.streakCount + 1,
          followPlayer: false,
          trackTargetToPlayer: false,
        });
        this.damageTrainingDummy(damage, isCrit);
      }
    }

    this.emitHud(true);
  }

  private spawnProjectile(cfg: Omit<ProjectileEntity, 'active'>): void {
    const p = acquirePooledSlot(this.projectiles, this.projectileCursor);
    p.active = true;
    p.fromPlayer = cfg.fromPlayer;
    p.x = cfg.x;
    p.y = cfg.y;
    p.vx = cfg.vx;
    p.vy = cfg.vy;
    p.radius = cfg.radius;
    p.damage = cfg.damage;
    p.isCrit = cfg.isCrit;
    p.pierce = cfg.pierce;
    p.life = cfg.life;
    p.color = cfg.color;
    p.coreColor = cfg.coreColor;
    p.kind = cfg.kind;
    p.element = cfg.element;
    p.skillLevel = cfg.skillLevel;
    p.gravityScale = cfg.gravityScale;
    p.blastRadius = cfg.blastRadius;
    p.blastColor = cfg.blastColor;
    p.skinTheme = cfg.skinTheme;
    p.enemyKind = cfg.enemyKind;
  }

  private applyElementalStatus(
    enemy: EnemyEntity,
    element: 'burn' | 'freeze' | 'poison',
    skillLevel = 1
  ): void {
    const cx = enemy.x + enemy.w * 0.5;
    if (element === 'burn') {
      enemy.burnTimer = Math.max(enemy.burnTimer, 3.6);
      enemy.burnDps = Math.max(enemy.burnDps, (8 + skillLevel * 4 + this.stage * 2) * COMBAT_DAMAGE_SCALE);
      this.pool.spawnBurst(cx, enemy.y + enemy.h * 0.4, 10, ['#F97316', '#FACC15', '#EF4444'], 50, 150, 4, true);
      this.pool.spawnText(cx + 16, enemy.y - 46, 'BURN!', '#FB923C', 0.88, 'burn');
    } else if (element === 'freeze') {
      enemy.freezeTimer = Math.max(enemy.freezeTimer, 2.8);
      enemy.freezeLockTimer = Math.max(enemy.freezeLockTimer, enemy.kind === 'boss' ? 0.25 : 0.75);
      this.pool.spawnBurst(cx, enemy.y + enemy.h * 0.45, 12, ['#38BDF8', '#BAE6FD', '#FFFFFF'], 50, 170, 4, true);
      this.pool.spawnText(cx + 16, enemy.y - 46, 'FREEZE!', '#38BDF8', 0.92, 'freeze');
    } else if (element === 'poison') {
      enemy.poisonTimer = Math.max(enemy.poisonTimer, 4.2);
      enemy.poisonDps = Math.max(enemy.poisonDps, (7 + skillLevel * 3.5 + this.stage * 2) * COMBAT_DAMAGE_SCALE);
      this.pool.spawnBurst(cx, enemy.y + enemy.h * 0.45, 10, ['#4ADE80', '#22C55E', '#A855F7'], 40, 140, 4, true);
      this.pool.spawnText(cx + 16, enemy.y - 46, 'POISON!', '#4ADE80', 0.88, 'poison');
    }
  }

  private damageEnemy(
    enemy: EnemyEntity,
    damage: number,
    isCrit: boolean,
    knockbackSpeed: number,
    element?: 'burn' | 'freeze' | 'poison',
    skillLevel = 1
  ): void {
    const effDamage = Math.max(
      1,
      Math.round(damage * (1 - this.cachedModifierEffects.enemyDmgMitigationPct))
    );
    enemy.hp -= effDamage;
    enemy.hitFlash = 0.08;
    const kbResist = enemy.kind === 'zombie_knight' ? 0.35 : enemy.kind === 'boss' ? 0.15 : 1;
    const dir = enemy.x + enemy.w * 0.5 >= this.px + this.pw * 0.5 ? 1 : -1;
    enemy.vx = dir * knockbackSpeed * kbResist;

    if (element) {
      this.applyElementalStatus(enemy, element, skillLevel);
    } else if (this.stats.voidBurnDps > 0) {
      enemy.burnTimer = Math.max(enemy.burnTimer, 2.5);
      enemy.burnDps = Math.max(enemy.burnDps, this.stats.voidBurnDps);
    }

    if (this.stats.lifestealPct > 0 && this.save.selectedCharacter !== 'ren') {
      const heal = Math.max(1, Math.round(effDamage * this.stats.lifestealPct));
      this.hp = Math.min(this.stats.maxHp, this.hp + heal);
    }

    // Velvera Innate Passive 2: Bloodthirst — attacks against Boss restore 1% Max HP
    if (enemy.kind === 'boss' && this.save.selectedCharacter === 'velvera') {
      const btHeal = Math.max(1, Math.round(this.stats.maxHp * 0.01));
      this.hp = Math.min(this.stats.maxHp, this.hp + btHeal);
      this.pool.spawnText(this.px + this.pw * 0.5, this.py - 22, `+${btHeal} HP`, '#EF4444', 0.85, 'heal');
    }

    // Ren Passive (Weakness Sight): 5% Drain every 3 hits (Max HP stays 1/1) & +50% Crit at 50 hits (50% cap)
    if (this.save.selectedCharacter === 'ren') {
      this.renHitCount++;
      if (this.renHitCount % 3 === 0) {
        const drainAmt = Math.max(1, Math.round(effDamage * 0.05));
        this.hp = Math.min(this.stats.maxHp, this.hp + drainAmt);
        this.pool.spawnBurst(
          this.px + this.pw * 0.5,
          this.py + this.ph * 0.42,
          10,
          ['#EF4444', '#F59E0B', '#FEF08A'],
          55,
          165,
          4,
          true
        );
        this.pool.spawnText(
          this.px + this.pw * 0.5,
          this.py - 26,
          `DRAIN 5% (+${drainAmt})`,
          '#F87171',
          0.9,
          'heal'
        );
      }
      if (this.renHitCount === 50) {
        this.recomputeStats(false);
        this.pool.spawnBurst(
          this.px + this.pw * 0.5,
          this.py + this.ph * 0.4,
          20,
          ['#FACC15', '#F59E0B', '#EF4444', '#FFFFFF'],
          85,
          260,
          5,
          true
        );
        this.pool.spawnText(
          this.px + this.pw * 0.5,
          this.py - 46,
          'WEAKNESS SIGHT: +50% CRIT!',
          '#FACC15',
          1.18,
          'chain'
        );
      }
    }

    const prevCombo = this.comboHits;
    this.comboHits++;
    this.comboDecayTimer = COMBO_DECAY_WINDOW_SEC;
    this.score += effDamage;

    const hitCriticalCombo = isCriticalComboMilestone(prevCombo, this.comboHits, 50);

    gameAudio.playHit(isCrit);
    const isLuna = this.save.selectedCharacter === 'luna';
    const isLyra = this.save.selectedCharacter === 'lyra';
    const isWitch = this.save.selectedCharacter === 'witch';
    const isLyria = this.save.selectedCharacter === 'lyria';
    const isRen = this.save.selectedCharacter === 'ren';
    const aura = BLADE_AURAS[this.save.weapon.aura];
    const hitCols = isLuna
      ? isCrit
        ? ['#FACC15', '#38BDF8', '#A855F7']
        : ['#38BDF8', '#A855F7', '#E9D5FF']
      : isLyra
        ? isCrit
          ? ['#FEF08A', '#F97316', '#EF4444']
          : ['#FEF08A', '#F97316']
        : isWitch
          ? isCrit
            ? ['#FACC15', '#E879F9', '#F472B6']
            : ['#E879F9', '#F472B6']
          : isLyria
            ? isCrit
              ? ['#FDE047', '#38BDF8', '#2DD4BF']
              : ['#7DD3FC', '#38BDF8']
            : isRen
              ? isCrit
                ? ['#FEF08A', '#F59E0B', '#DC2626']
                : ['#F59E0B', '#DC2626']
              : isCrit
                ? ['#FACC15', aura.coreHex, aura.glowHex]
                : [aura.coreHex, aura.glowHex];

    this.pool.spawnBurst(
      enemy.x + enemy.w * 0.5,
      enemy.y + enemy.h * 0.45,
      isCrit ? 15 : 8,
      hitCols,
      70,
      240,
      isCrit ? 5 : 4,
      isCrit
    );
    this.pool.spawnText(
      enemy.x + enemy.w * 0.5,
      enemy.y - 28,
      `${effDamage}`,
      isCrit
        ? '#FACC15'
        : isLyra
          ? '#FED7AA'
          : isWitch
            ? '#F5D0FE'
            : isLyria
              ? '#BAE6FD'
              : isRen
                ? '#FDE047'
                : '#F3E8FF',
      isCrit ? 1.35 : 1.0,
      isCrit ? 'crit' : 'normal',
      isCrit ? 'CRIT!' : '',
      true
    );

    if (hitCriticalCombo) {
      this.addShakeTrauma(0.45);
      this.hitstopTimer = Math.max(this.hitstopTimer, 0.055);
      this.pool.spawnBurst(
        this.px + this.pw * 0.5,
        this.py + this.ph * 0.4,
        24,
        ['#FACC15', '#F43F5E', '#C084FC', '#FFFFFF'],
        105,
        300,
        5,
        true
      );
      this.pool.spawnText(
        this.px + this.pw * 0.5,
        this.py - 34,
        `CRITICAL COMBO ${this.comboHits}x!`,
        '#FACC15',
        1.25,
        'chain',
        'CRITICAL COMBO!'
      );
      this.emitHud(true);
    } else if (isCrit || this.comboStep === 3) {
      this.hitstopTimer = Math.max(this.hitstopTimer, isCrit ? 0.045 : 0.032);
      this.addShakeTrauma(isCrit ? 0.22 : 0.14);
    }

    if (enemy.hp <= 0) {
      this.handleEnemyKilled(enemy, isLyra);
    }
  }

  private handleEnemyKilled(enemy: EnemyEntity, isLyra: boolean): void {
    if (enemy.state === 'ko') return;
    enemy.hp = 0;
    enemy.state = 'ko';
    enemy.koTimer = 0.34;
    enemy.hasToken = false;
    enemy.vy = -210;
    this.kills++;
    const silverDrop = Math.max(
      1,
      Math.round(computeMonsterSilverDrop(enemy.kind, this.stage) * this.cachedModifierEffects.rewardMult)
    );
    this.runSilver += silverDrop;
    this.score += enemy.kind === 'boss' ? 800 * this.stage : 120 * this.stage;
    const baseGold = enemy.kind === 'boss' ? 180 : 28 + this.stage * 6;
    this.goldEarned += Math.max(1, Math.round(baseGold * this.cachedModifierEffects.rewardMult));
    this.essenceEarned += enemy.kind === 'boss' ? 16 : 3;
    if (this.stats.killHeal > 0 && this.save.selectedCharacter !== 'ren') {
      this.hp = Math.min(this.stats.maxHp, this.hp + this.stats.killHeal);
    }
    if (this.save.selectedCharacter === 'luna') {
      this.lunaSoulStacks = Math.min(20, this.lunaSoulStacks + 1);
    }
    if (enemy.kind !== 'boss' && enemy.kind !== 'boss_bat') {
      this.callbacks.onMonsterKilled(enemy.kind);
    }
    this.hitstopTimer = Math.max(this.hitstopTimer, enemy.kind === 'boss' ? 0.08 : 0.04);
    this.addShakeTrauma(enemy.kind === 'boss' ? 0.58 : 0.2, enemy.kind === 'boss' ? 0.85 : 0.78);
    gameAudio.playKill();
    const cx = enemy.x + enemy.w * 0.5;
    const cy = enemy.y + enemy.h * 0.5;
    this.pool.spawnBurst(
      cx,
      cy,
      enemy.kind === 'boss' ? 32 : 16,
      isLyra ? ['#FACC15', '#F97316', '#E2E8F0'] : ['#C084FC', '#7E22CE', '#E2E8F0'],
      90,
      300,
      5,
      true
    );
    if (enemy.kind === 'boss' || enemy.kind === 'zombie_knight' || enemy.kind === 'boss_bat') {
      this.pool.spawnText(cx, enemy.y - 24, `+${silverDrop} Silver`, '#E2E8F0', 0.92, 'chain');
    }

    // Rule: When Boss dies, automatically KO all remaining non-boss monsters and save grounded Boss death spot
    if (enemy.kind === 'boss') {
      const clampedX = Math.max(130, Math.min(this.currentLayout.worldW - 130, cx));
      this.bossDeathSpot = {
        x: clampedX,
        y: this.getTerrainYAt(clampedX),
      };
      for (let i = 0; i < this.enemies.length; i++) {
        const other = this.enemies[i];
        if (other !== enemy && other.state !== 'ko') {
          this.handleEnemyKilled(other, isLyra);
        }
      }
    }
  }

  private damagePlayer(amount: number): void {
    if (this.invulnTimer > 0 || this.mode !== 'playing') return;
    const shieldUp = this.abyssalShieldTimer > 0 || this.darkCloakTimer > 0;
    let finalDmg = Math.max(
      1,
      Math.round(applyAbyssalShieldMitigation(amount, shieldUp) * this.cachedModifierEffects.incomingDmgMult)
    );
    // Lyra Iron Body DEF +10% permanent damage reduction
    if ((this.stats.damageReductionPct ?? 0) > 0) {
      finalDmg = Math.max(1, Math.round(finalDmg * (1 - (this.stats.damageReductionPct ?? 0))));
    }
    // Lyria Runic Shielding buffer absorbs damage before HP
    let absorbedByRunic = false;
    if (this.runicShieldHp > 0 && this.save.selectedCharacter !== 'ren') {
      absorbedByRunic = true;
      if (this.runicShieldHp >= finalDmg) {
        this.runicShieldHp -= finalDmg;
        finalDmg = 0;
      } else {
        finalDmg -= this.runicShieldHp;
        this.runicShieldHp = 0;
      }
    }
    this.hp = Math.max(0, this.hp - finalDmg);
    this.addShakeTrauma(shieldUp || absorbedByRunic ? 0.18 : 0.34);
    this.hitstopTimer = shieldUp || absorbedByRunic ? 0.02 : 0.04;
    gameAudio.playPlayerHurt();
    this.pool.spawnBurst(
      this.px + this.pw * 0.5,
      this.py + this.ph * 0.5,
      12,
      absorbedByRunic ? ['#A78BFA', '#38BDF8'] : shieldUp ? ['#C084FC', '#F5D0FE'] : ['#EF4444', '#FCA5A5'],
      60,
      210,
      4
    );
    this.pool.spawnText(
      this.px + this.pw * 0.5,
      this.py - 10,
      absorbedByRunic && finalDmg === 0
        ? 'RUNIC BLOCK!'
        : shieldUp
          ? `-${finalDmg} (SHIELD)`
          : `-${finalDmg}`,
      absorbedByRunic ? '#A78BFA' : shieldUp ? '#D8B4FE' : '#F87171',
      1.15,
      'hurt',
      '',
      true
    );

    if (this.hp <= 0) {
      this.finishRun('defeat');
    } else {
      this.invulnTimer = 0.72;
      this.playerHitFlash = 0.12;
      this.hurtBlinkTimer = 0.5;
      this.emitHud(true);
    }
  }

  private updateProjectiles(dt: number): void {
    const playerBox = this.scratchPlayerBox;
    playerBox.x = this.px + 6;
    playerBox.y = this.py + 6;
    playerBox.w = this.pw - 12;
    playerBox.h = this.ph - 12;
    const dummyBox = this.getTrainingDummyBox();

    for (let i = 0; i < this.projectiles.length; i++) {
      const p = this.projectiles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      if (p.gravityScale && p.gravityScale > 0) {
        p.vy += GRAVITY * p.gravityScale * dt;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x < -60 || p.x > this.currentLayout.worldW + 60 || p.y > this.currentLayout.worldH - 40) {
        p.active = false;
        continue;
      }

      const projInView = p.x >= this.camX - 80 && p.x <= this.camX + this.visibleWorldW + 80;
      if (!p.fromPlayer && p.kind === 'bomb') {
        const floorHere = this.getTerrainYAt(p.x);
        if (projInView && Math.random() < 0.3) {
          this.pool.spawnParticle(p.x, p.y - 6, (Math.random() - 0.5) * 35, -35, 3, 0.2, p.color, 0, true);
        }
        if (p.y >= floorHere - 6) {
          const blastR = p.blastRadius ?? 76;
          this.pool.spawnBurst(p.x, floorHere - 10, 14, [p.color, p.coreColor, '#FACC15'], 75, 220, 4, true);
          this.skillVfx.spawn({
            kind: 'boss_shockwave',
            x: p.x,
            y: floorHere,
            tx: p.x,
            ty: floorHere,
            facing: 1,
            radius: blastR,
            angle: 0,
            maxLife: 0.36,
            color: p.blastColor ?? p.color,
            coreColor: p.coreColor,
            accentColor: p.color,
            orbitCount: 3,
            followPlayer: false,
            trackTargetToPlayer: false,
          });
          const pcx = this.px + this.pw * 0.5;
          const pcy = this.py + this.ph * 0.5;
          const dx = pcx - p.x;
          const dy = pcy - (floorHere - 18);
          if (dx * dx + dy * dy <= blastR * blastR) {
            this.damagePlayer(p.damage);
          }
          p.active = false;
          continue;
        }
      }

      if (projInView) {
        if ((p.kind === 'fireball' || p.kind === 'meteor') && Math.random() < 0.34) {
          this.pool.spawnParticle(p.x, p.y, -p.vx * 0.15, (Math.random() - 0.5) * 40, 4, 0.24, '#F97316', 0, true);
        } else if (p.kind === 'ice_arrow' && Math.random() < 0.26) {
          this.pool.spawnParticle(p.x, p.y, -p.vx * 0.1, (Math.random() - 0.5) * 28, 3, 0.2, '#BAE6FD', 0, true);
        } else if (
          (p.kind === 'witch_bolt' || p.kind === 'magic_wave' || p.kind === 'kunai' || p.kind === 'hex' || p.kind === 'spore') &&
          Math.random() < 0.24
        ) {
          this.pool.spawnParticle(p.x, p.y, -p.vx * 0.1, (Math.random() - 0.5) * 24, 3, 0.2, p.color, 0, true);
        }
      }

      if (p.kind === 'meteor' && p.fromPlayer) {
        const floorHere = this.mode === 'lobby' ? LOBBY_GROUND_Y : this.getTerrainYAt(p.x);
        if (p.y >= floorHere - 8) {
          this.addShakeTrauma(0.18);
          this.skillVfx.spawn({
            kind: 'star_pillar',
            x: p.x,
            y: floorHere,
            tx: p.x,
            ty: floorHere,
            facing: 1,
            radius: 105,
            angle: 0,
            maxLife: 0.48,
            color: p.color,
            coreColor: p.coreColor,
            accentColor: '#FACC15',
            orbitCount: 4,
            followPlayer: false,
            trackTargetToPlayer: false,
          });
          this.pool.spawnBurst(p.x, floorHere - 12, 18, ['#FB923C', '#FACC15', p.color], 85, 250, 4, true);
          for (const splashEnemy of this.enemies) {
            if (splashEnemy.state === 'ko') continue;
            const sx = splashEnemy.x + splashEnemy.w * 0.5;
            const sy = splashEnemy.y + splashEnemy.h * 0.5;
            if (Math.hypot(sx - p.x, sy - floorHere) <= 135) {
              this.damageEnemy(splashEnemy, p.damage, p.isCrit, 160, 'burn', p.skillLevel ?? 1);
            }
          }
          if (dummyBox && Math.hypot(dummyBox.x + dummyBox.w * 0.5 - p.x, dummyBox.y + dummyBox.h - floorHere) <= 135) {
            this.damageTrainingDummy(p.damage, p.isCrit);
          }
          p.active = false;
          continue;
        }
      }

      const pBox = this.scratchProjBox;
      pBox.x = p.x - p.radius;
      pBox.y = p.y - p.radius;
      pBox.w = p.radius * 2;
      pBox.h = p.radius * 2;

      if (p.fromPlayer) {
        let hitSomething = false;
        for (const enemy of this.enemies) {
          if (enemy.state === 'ko') continue;
          if (aabbOverlap(pBox, enemy)) {
            if (p.kind === 'fireball' || p.kind === 'meteor' || p.kind === 'orb') {
              // AoE splash explosion + Starlight Pillar for meteor / Curse Sigil for void orb
              if (p.kind === 'meteor') {
                this.skillVfx.spawn({
                  kind: 'star_pillar',
                  x: p.x,
                  y: enemy.y + enemy.h,
                  tx: p.x,
                  ty: enemy.y + enemy.h,
                  facing: 1,
                  radius: 105,
                  angle: 0,
                  maxLife: 0.48,
                  color: p.color,
                  coreColor: p.coreColor,
                  accentColor: '#FACC15',
                  orbitCount: 4,
                  followPlayer: false,
                  trackTargetToPlayer: false,
                });
              } else if (p.kind === 'orb') {
                this.skillVfx.spawn({
                  kind: 'curse_sigil',
                  x: p.x,
                  y: p.y,
                  tx: p.x,
                  ty: p.y,
                  facing: 1,
                  radius: 120,
                  angle: 0,
                  maxLife: 0.44,
                  color: p.color,
                  coreColor: p.coreColor,
                  accentColor: '#C084FC',
                  orbitCount: 6,
                  followPlayer: false,
                  trackTargetToPlayer: false,
                });
              }
              const burstPalette =
                p.kind === 'orb'
                  ? ['#C084FC', '#7C3AED', '#F5D0FE']
                  : ['#F97316', '#FACC15', '#EF4444'];
              this.pool.spawnBurst(p.x, p.y, 18, burstPalette, 80, 250, 5, true);
              const splashRadius = p.kind === 'meteor' ? 130 : p.kind === 'orb' ? 145 : 95;
              const splashElement = p.kind === 'orb' ? (p.element ?? 'poison') : 'burn';
              for (const splashEnemy of this.enemies) {
                if (splashEnemy.state === 'ko') continue;
                const sx = splashEnemy.x + splashEnemy.w * 0.5;
                const sy = splashEnemy.y + splashEnemy.h * 0.5;
                if (Math.hypot(sx - p.x, sy - p.y) <= splashRadius) {
                  this.damageEnemy(splashEnemy, p.damage, p.isCrit, 140, splashElement, p.skillLevel ?? 1);
                }
              }
            } else {
              if (p.kind === 'spear') {
                this.skillVfx.spawn({
                  kind: 'curse_sigil',
                  x: p.x,
                  y: p.y,
                  tx: p.x,
                  ty: p.y,
                  facing: 1,
                  radius: 44,
                  angle: 0,
                  maxLife: 0.34,
                  color: p.color,
                  coreColor: p.coreColor,
                  accentColor: '#7E22CE',
                  orbitCount: 4,
                  followPlayer: false,
                  trackTargetToPlayer: false,
                });
              }
              this.damageEnemy(enemy, p.damage, p.isCrit, 120, p.element, p.skillLevel ?? 1);
            }
            p.pierce--;
            hitSomething = true;
            if (p.pierce <= 0) {
              p.active = false;
              break;
            }
          }
        }
        if (p.active && !hitSomething && dummyBox && aabbOverlap(pBox, dummyBox)) {
          if (p.kind === 'meteor') {
            this.skillVfx.spawn({
              kind: 'star_pillar',
              x: p.x,
              y: dummyBox.y + dummyBox.h,
              tx: p.x,
              ty: dummyBox.y + dummyBox.h,
              facing: 1,
              radius: 105,
              angle: 0,
              maxLife: 0.48,
              color: p.color,
              coreColor: p.coreColor,
              accentColor: '#FACC15',
              orbitCount: 4,
              followPlayer: false,
              trackTargetToPlayer: false,
            });
          } else if (p.kind === 'spear') {
            this.skillVfx.spawn({
              kind: 'curse_sigil',
              x: p.x,
              y: p.y,
              tx: p.x,
              ty: p.y,
              facing: 1,
              radius: 44,
              angle: 0,
              maxLife: 0.34,
              color: p.color,
              coreColor: p.coreColor,
              accentColor: '#7E22CE',
              orbitCount: 4,
              followPlayer: false,
              trackTargetToPlayer: false,
            });
          }
          this.damageTrainingDummy(p.damage, p.isCrit);
          p.active = false;
        }
      } else if (aabbOverlap(pBox, playerBox)) {
        this.damagePlayer(p.damage);
        p.active = false;
      }
    }
  }

  private updateEnemies(dt: number): void {
    const pcx = this.px + this.pw * 0.5;
    const pcy = this.py + this.ph * 0.5;
    const playerBox = this.scratchPlayerBox;
    playerBox.x = this.px + 8;
    playerBox.y = this.py + 8;
    playerBox.w = this.pw - 16;
    playerBox.h = this.ph - 12;
    const isLyra = this.save.selectedCharacter === 'lyra';

    let activeTokens = 0;
    for (const e of this.enemies) {
      if (e.hasToken && e.state !== 'ko') activeTokens++;
    }

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.hitFlash = Math.max(0, e.hitFlash - dt);

      // Update Elemental Status Effects (Burn, Freeze, Poison)
      if (e.state !== 'ko') {
        const enemyInView = e.x + e.w >= this.camX - 80 && e.x <= this.camX + this.visibleWorldW + 80;
        if (e.burnTimer > 0) {
          e.burnTimer = Math.max(0, e.burnTimer - dt);
          e.burnTickAcc += dt;
          if (enemyInView && Math.random() < 0.22) {
            this.pool.spawnParticle(
              e.x + Math.random() * e.w,
              e.y + Math.random() * e.h * 0.7,
              (Math.random() - 0.5) * 24,
              -55 - Math.random() * 35,
              3,
              0.28,
              Math.random() < 0.5 ? '#FB923C' : '#FACC15',
              0,
              true
            );
          }
          if (e.burnTickAcc >= 0.5) {
            e.burnTickAcc = 0;
            const tickDmg = Math.max(2, Math.round(e.burnDps * 0.5));
            e.hp -= tickDmg;
            this.pool.spawnText(e.x + e.w * 0.5, e.y - 24, `${tickDmg}`, '#FB923C', 0.85, 'burn', '', true);
            if (e.hp <= 0) {
              this.handleEnemyKilled(e, isLyra);
              continue;
            }
          }
        }

        if (e.poisonTimer > 0) {
          e.poisonTimer = Math.max(0, e.poisonTimer - dt);
          e.poisonTickAcc += dt;
          if (enemyInView && Math.random() < 0.2) {
            this.pool.spawnParticle(
              e.x + Math.random() * e.w,
              e.y + e.h * 0.3 + Math.random() * e.h * 0.5,
              (Math.random() - 0.5) * 18,
              -35 - Math.random() * 25,
              3,
              0.34,
              Math.random() < 0.6 ? '#4ADE80' : '#A855F7',
              -10,
              true
            );
          }
          if (e.poisonTickAcc >= 0.55) {
            e.poisonTickAcc = 0;
            const tickDmg = Math.max(2, Math.round(e.poisonDps * 0.55));
            e.hp -= tickDmg;
            this.pool.spawnText(e.x + e.w * 0.5, e.y - 24, `${tickDmg}`, '#4ADE80', 0.85, 'poison', '', true);
            if (e.hp <= 0) {
              this.handleEnemyKilled(e, isLyra);
              continue;
            }
          }
        }

        if (e.freezeTimer > 0) {
          e.freezeTimer = Math.max(0, e.freezeTimer - dt);
          e.freezeLockTimer = Math.max(0, e.freezeLockTimer - dt);
          if (enemyInView && Math.random() < 0.14) {
            this.pool.spawnParticle(
              e.x + Math.random() * e.w,
              e.y + Math.random() * e.h * 0.8,
              (Math.random() - 0.5) * 16,
              25 + Math.random() * 25,
              3,
              0.32,
              '#BAE6FD',
              40,
              true
            );
          }
        }
      }

      if (e.state === 'ko') {
        e.koTimer -= dt;
        e.vy += GRAVITY * 0.7 * dt;
        e.x += e.vx * dt;
        const floorY = this.getTerrainYAt(e.x + e.w * 0.5);
        e.y = Math.min(floorY - e.h, e.y + e.vy * dt);
        if (e.koTimer <= 0) {
          this.enemies.splice(i, 1);
        }
        continue;
      }

      const freezeFactor = e.freezeLockTimer > 0 ? 0.08 : e.freezeTimer > 0 ? 0.35 : 1.0;
      const effDt = dt * freezeFactor;

      const ecx = e.x + e.w * 0.5;
      const ecy = e.y + e.h * 0.5;
      const dx = pcx - ecx;
      const dist = Math.abs(dx);
      const totalDist = Math.hypot(dx, pcy - ecy);
      e.attackCooldown = Math.max(
        0,
        e.attackCooldown - effDt / Math.max(0.55, this.cachedModifierEffects.enemyCdMult)
      );

      if (e.state === 'seek') {
        e.facing = dx >= 0 ? 1 : -1;

        if (e.kind === 'goblin') {
          const speed = (175 + this.stage * 8) * freezeFactor;
          e.vx += (e.facing * speed - e.vx) * Math.min(1, dt * 8);
          if (dist < 145 && Math.abs(pcy - ecy) < 95 && e.attackCooldown <= 0 && activeTokens < 3) {
            e.state = 'windup';
            e.stateTimer = 0.28;
            e.hasToken = true;
            activeTokens++;
            e.vx = 0;
          }
        } else if (e.kind === 'skeleton') {
          const desired = (dist < 190 ? -e.facing * 125 : dist > 360 ? e.facing * 120 : 0) * freezeFactor;
          e.vx += (desired - e.vx) * Math.min(1, dt * 6);
          if (totalDist < 520 && e.attackCooldown <= 0 && activeTokens < 3) {
            e.state = 'windup';
            e.stateTimer = 0.62;
            e.aimX = pcx;
            e.aimY = pcy;
            e.hasToken = true;
            activeTokens++;
            e.vx = 0;
          }
        } else if (e.kind === 'kelalawar' || e.kind === 'boss_bat' || e.kind === 'mana_leech') {
          // Hover and keep line-of-sight to fire laser (kelalawar) or MP siphon tether (mana_leech)!
          e.hoverPhase += effDt * (e.kind === 'boss_bat' ? 4.0 : 3.2);
          const preferredY = Math.max(150, Math.min(620, pcy - 110)) + Math.sin(e.hoverPhase) * 38;
          const targetVx =
            (dist > 260 ? e.facing * (e.kind === 'boss_bat' ? 210 : 170) : dist < 130 ? -e.facing * 120 : Math.cos(e.hoverPhase) * 70) *
            freezeFactor;
          e.vx += (targetVx - e.vx) * Math.min(1, dt * 5);
          e.vy += ((preferredY - e.y) * 2.5 - e.vy) * Math.min(1, dt * 6);
          if (totalDist < (e.kind === 'mana_leech' ? 420 : 480) && e.attackCooldown <= 0 && activeTokens < 3) {
            e.state = 'windup';
            e.stateTimer = e.kind === 'mana_leech' ? 0.56 : 0.68;
            e.aimX = pcx;
            e.aimY = pcy;
            e.laserHitApplied = false;
            if (e.kind === 'boss_bat') {
              this.spawnBossDangerZone(pcx, this.getTerrainYAt(pcx) - 24, 72, 0.9, e.atk, '#EF4444');
            }
            e.hasToken = true;
            activeTokens++;
            e.vx = 0;
            e.vy = 0;
          }
        } else if (e.kind === 'crypt_stalker' || e.kind === 'rift_hound') {
          const speed = (e.kind === 'crypt_stalker' ? 215 : 205) + this.stage * 8;
          e.vx += (e.facing * speed * freezeFactor - e.vx) * Math.min(1, dt * 8);
          if (dist < (e.kind === 'rift_hound' ? 185 : 155) && Math.abs(pcy - ecy) < 105 && e.attackCooldown <= 0 && activeTokens < 3) {
            e.state = 'windup';
            e.stateTimer = e.kind === 'crypt_stalker' ? 0.32 : 0.38;
            e.hasToken = true;
            activeTokens++;
            e.vx = 0;
          }
        } else if (
          e.kind === 'cinder_marksman' ||
          e.kind === 'nightshade_archer' ||
          e.kind === 'spore_spitter' ||
          e.kind === 'hex_weaver' ||
          e.kind === 'pyre_channeler'
        ) {
          const minR = e.kind === 'spore_spitter' ? 165 : 205;
          const maxR = e.kind === 'pyre_channeler' ? 460 : 410;
          const desired = (dist < minR ? -e.facing * 130 : dist > maxR ? e.facing * 130 : 0) * freezeFactor;
          e.vx += (desired - e.vx) * Math.min(1, dt * 6);
          if (totalDist < 540 && e.attackCooldown <= 0 && activeTokens < 3) {
            e.state = 'windup';
            e.stateTimer = e.kind === 'pyre_channeler' ? 0.65 : 0.56;
            e.aimX = pcx;
            e.aimY = pcy;
            if (e.kind === 'pyre_channeler') {
              this.spawnBossDangerZone(pcx, this.getTerrainYAt(pcx) - 20, 72, 0.96, e.atk, '#F97316');
            }
            e.hasToken = true;
            activeTokens++;
            e.vx = 0;
          }
        } else if (
          e.kind === 'abyssal_bomber' ||
          e.kind === 'goblin_sapper' ||
          e.kind === 'blight_grenadier'
        ) {
          const speed = e.kind === 'goblin_sapper' ? 145 : 112;
          const desired = (dist < 175 ? -e.facing * speed : dist > 380 ? e.facing * speed : 0) * freezeFactor;
          e.vx += (desired - e.vx) * Math.min(1, dt * 6);
          if (totalDist < 480 && e.attackCooldown <= 0 && activeTokens < 3) {
            e.state = 'windup';
            e.stateTimer = 0.58;
            e.aimX = pcx;
            e.aimY = this.getTerrainYAt(pcx) - 18;
            const zoneCol =
              e.kind === 'blight_grenadier' ? '#22C55E' : e.kind === 'abyssal_bomber' ? '#A855F7' : '#F97316';
            this.spawnBossDangerZone(e.aimX, e.aimY, 68, 0.95, Math.round(e.atk * 0.9), zoneCol);
            e.hasToken = true;
            activeTokens++;
            e.vx = 0;
          }
        } else if (e.kind === 'crimson_cultist') {
          const desired = (dist < 220 ? -e.facing * 120 : dist > 440 ? e.facing * 110 : 0) * freezeFactor;
          e.vx += (desired - e.vx) * Math.min(1, dt * 5);
          if (e.attackCooldown <= 0 && activeTokens < 3) {
            e.state = 'windup';
            e.stateTimer = 0.62;
            e.aimX = pcx;
            e.aimY = pcy;
            e.hasToken = true;
            activeTokens++;
            e.vx = 0;
          }
        } else if (e.kind === 'zombie_knight') {
          const speed = (102 + this.stage * 4) * freezeFactor;
          e.vx += (e.facing * speed - e.vx) * Math.min(1, dt * 5);
          if (dist < 102 && Math.abs(pcy - ecy) < 88 && e.attackCooldown <= 0 && activeTokens < 3) {
            e.state = 'windup';
            e.stateTimer = 0.62;
            e.hasToken = true;
            activeTokens++;
            e.vx = 0;
          }
        } else if (e.kind === 'boss') {
          const speed = (135 + this.stage * 6) * freezeFactor;
          e.vx += (e.facing * speed - e.vx) * Math.min(1, dt * 5);
          if (e.attackCooldown <= 0) {
            e.state = 'windup';
            e.bossPattern = (e.bossPattern + 1) % 3;
            e.stateTimer = e.bossPattern === 2 ? 0.65 : 0.5;
            e.aimX = pcx;
            e.aimY = pcy;
            e.hasToken = true;
            e.vx = 0;

            const targetGroundY = this.getTerrainYAt(pcx) - 20;
            if (e.bossPattern === 2) {
              if (this.stage === 1) {
                this.spawnBossDangerZone(pcx, targetGroundY, 92, 0.95, Math.round(e.atk * 1.2), '#EF4444');
                this.spawnBossDangerZone(ecx + e.facing * 120, this.getTerrainYAt(ecx) - 20, 74, 0.95, e.atk, '#EF4444');
              } else if (this.stage === 2) {
                this.spawnBossDangerZone(ecx, e.y + e.h - 18, 125, 0.9, Math.round(e.atk * 1.25), '#EF4444');
                this.spawnBossDangerZone(pcx, targetGroundY, 72, 1.0, e.atk, '#EF4444');
              } else if (this.stage === 3) {
                for (let z = -1; z <= 1; z++) {
                  const zx = pcx + z * 120;
                  this.spawnBossDangerZone(zx, this.getTerrainYAt(zx) - 20, 68, 0.9 + Math.abs(z) * 0.12, e.atk, '#EF4444');
                }
              } else if (this.stage === 4) {
                this.spawnBossDangerZone(pcx, targetGroundY, 85, 0.88, e.atk, '#EF4444');
                this.spawnBossDangerZone(pcx - 140, this.getTerrainYAt(pcx - 140) - 20, 65, 1.05, e.atk, '#EF4444');
                this.spawnBossDangerZone(pcx + 140, this.getTerrainYAt(pcx + 140) - 20, 65, 1.05, e.atk, '#EF4444');
              } else if (this.stage === 5) {
                for (let z = 0; z < 3; z++) {
                  const zx = pcx + (z - 1) * 105;
                  this.spawnBossDangerZone(zx, this.getTerrainYAt(zx) - 20, 70, 0.85 + z * 0.15, e.atk, '#EF4444');
                }
              } else if (this.stage === 6) {
                this.spawnBossDangerZone(pcx - 55, targetGroundY, 72, 0.85, e.atk, '#EF4444');
                this.spawnBossDangerZone(pcx + 55, targetGroundY, 72, 0.85, e.atk, '#EF4444');
              } else if (this.stage === 7) {
                for (let z = -1; z <= 1; z++) {
                  const zx = pcx + z * 110;
                  this.spawnBossDangerZone(zx, this.getTerrainYAt(zx) - 20, 76, 0.9, Math.round(e.atk * 1.15), '#EF4444');
                }
              } else if (this.stage === 8) {
                this.spawnBossDangerZone(pcx, targetGroundY, 130, 1.05, Math.round(e.atk * 1.35), '#EF4444');
              } else if (this.stage === 9) {
                for (let z = -1; z <= 2; z++) {
                  const zx = pcx + (z - 0.5) * 115;
                  this.spawnBossDangerZone(zx, this.getTerrainYAt(zx) - 20, 74, 0.92 + (z + 1) * 0.1, Math.round(e.atk * 1.2), '#EF4444');
                }
              } else {
                for (let z = -2; z <= 2; z++) {
                  const zx = pcx + z * 110;
                  this.spawnBossDangerZone(zx, this.getTerrainYAt(zx) - 20, 72, 0.95 + Math.abs(z) * 0.08, Math.round(e.atk * 1.3), '#EF4444');
                }
              }
            } else if (e.bossPattern === 0) {
              this.spawnBossDangerZone(pcx, targetGroundY, 74, 0.78, e.atk, '#EF4444');
            }
          }
        }
      } else if (e.state === 'windup') {
        e.stateTimer -= effDt;
        e.vx *= Math.pow(0.85, Math.min(2.5, Math.max(0.1, effDt * 60)));
        if (
          (e.kind === 'skeleton' ||
            e.kind === 'kelalawar' ||
            e.kind === 'boss_bat' ||
            e.kind === 'mana_leech' ||
            e.kind === 'cinder_marksman' ||
            e.kind === 'nightshade_archer' ||
            e.kind === 'hex_weaver') &&
          e.stateTimer > 0.25
        ) {
          e.aimX = pcx;
          e.aimY = pcy;
        }
        if (e.stateTimer <= 0) {
          e.state = 'attack';
          if (e.kind === 'goblin') {
            e.vx = e.facing * 410;
            e.vy = -260;
            e.stateTimer = 0.28;
            this.skillVfx.spawn({
              kind: 'cross_slash',
              x: ecx + e.facing * 24,
              y: ecy,
              tx: ecx + e.facing * 52,
              ty: ecy,
              facing: e.facing,
              radius: 46,
              angle: 0.35 * e.facing,
              maxLife: 0.2,
              color: '#84CC16',
              coreColor: '#FEF08A',
              accentColor: '#EF4444',
              orbitCount: 2,
              followPlayer: false,
              trackTargetToPlayer: false,
            });
            this.pool.spawnBurst(ecx + e.facing * 22, ecy, 6, ['#4ADE80', '#EF4444'], 45, 130, 3, true);
          } else if (e.kind === 'crypt_stalker') {
            e.vx = e.facing * 475;
            e.vy = -170;
            e.stateTimer = 0.26;
            this.skillVfx.spawn({
              kind: 'cross_slash',
              x: ecx + e.facing * 26,
              y: ecy,
              tx: ecx + e.facing * 60,
              ty: ecy,
              facing: e.facing,
              radius: 56,
              angle: 0.42 * e.facing,
              maxLife: 0.24,
              color: '#38BDF8',
              coreColor: '#E0F2FE',
              accentColor: '#9333EA',
              orbitCount: 2,
              followPlayer: false,
              trackTargetToPlayer: false,
            });
          } else if (e.kind === 'rift_hound') {
            e.vx = e.facing * 460;
            e.vy = -310;
            e.stateTimer = 0.32;
            this.skillVfx.spawn({
              kind: 'sonic_cone',
              x: ecx + e.facing * 22,
              y: ecy - 4,
              tx: ecx + e.facing * 78,
              ty: ecy - 4,
              facing: e.facing,
              radius: 58,
              angle: 0,
              maxLife: 0.24,
              color: '#38BDF8',
              coreColor: '#E0F2FE',
              accentColor: '#C084FC',
              orbitCount: 2,
              followPlayer: false,
              trackTargetToPlayer: false,
            });
            this.pool.spawnBurst(ecx, ecy, 8, ['#38BDF8', '#C084FC'], 45, 140, 3, true);
          } else if (e.kind === 'skeleton') {
            const origin = computeEnemyProjectileOrigin(ecx, e.y, e.h, e.facing);
            const vel = computeStraightProjectileVelocity(origin.x, origin.y, e.aimX, e.aimY, 440);
            this.spawnProjectile({
              fromPlayer: false,
              x: origin.x,
              y: origin.y,
              vx: vel.vx,
              vy: vel.vy,
              radius: 10,
              damage: e.atk,
              isCrit: false,
              pierce: 1,
              life: 2.0,
              color: '#EF4444',
              coreColor: '#F8FAFC',
              kind: 'bone',
              gravityScale: 0,
              enemyKind: 'skeleton',
            });
            e.stateTimer = 0.16;
          } else if (e.kind === 'cinder_marksman' || e.kind === 'nightshade_archer') {
            const origin = computeEnemyProjectileOrigin(ecx, e.y, e.h, e.facing);
            const vel = computeStraightProjectileVelocity(origin.x, origin.y, e.aimX, e.aimY, 510);
            const isCinder = e.kind === 'cinder_marksman';
            this.spawnProjectile({
              fromPlayer: false,
              x: origin.x,
              y: origin.y,
              vx: vel.vx,
              vy: vel.vy,
              radius: 10,
              damage: e.atk,
              isCrit: false,
              pierce: 1,
              life: 1.9,
              color: isCinder ? '#F97316' : '#4ADE80',
              coreColor: isCinder ? '#FEF08A' : '#ECFCCB',
              kind: 'bolt',
              gravityScale: 0,
              enemyKind: e.kind,
            });
            e.stateTimer = 0.18;
          } else if (e.kind === 'spore_spitter') {
            const flightT = 0.72;
            const sx = ecx + e.facing * 14;
            const sy = ecy - 6;
            const vx = Math.max(-420, Math.min(420, (e.aimX - sx) / flightT));
            const vy = (e.aimY - sy) / flightT - 0.5 * GRAVITY * 0.32 * flightT;
            this.spawnProjectile({
              fromPlayer: false,
              x: sx,
              y: sy,
              vx,
              vy,
              radius: 11,
              damage: e.atk,
              isCrit: false,
              pierce: 1,
              life: 1.6,
              color: '#A855F7',
              coreColor: '#84CC16',
              kind: 'spore',
              gravityScale: 0.32,
              enemyKind: 'spore_spitter',
            });
            e.stateTimer = 0.22;
          } else if (e.kind === 'hex_weaver') {
            const origin = computeEnemyProjectileOrigin(ecx, e.y, e.h, e.facing);
            const vel = computeStraightProjectileVelocity(origin.x, origin.y, e.aimX, e.aimY, 355);
            this.spawnProjectile({
              fromPlayer: false,
              x: origin.x,
              y: origin.y,
              vx: vel.vx,
              vy: vel.vy,
              radius: 12,
              damage: e.atk,
              isCrit: false,
              pierce: 1,
              life: 2.3,
              color: '#A855F7',
              coreColor: '#F5D0FE',
              kind: 'hex',
              gravityScale: 0,
              enemyKind: 'hex_weaver',
            });
            e.stateTimer = 0.24;
          } else if (e.kind === 'pyre_channeler') {
            this.skillVfx.spawn({
              kind: 'vertical_shockwave',
              x: ecx + e.facing * 22,
              y: e.y + e.h,
              tx: ecx + e.facing * 22,
              ty: ecy - 28,
              facing: e.facing,
              radius: 64,
              angle: 0,
              maxLife: 0.32,
              color: '#F97316',
              coreColor: '#FEF08A',
              accentColor: '#EF4444',
              orbitCount: 4,
              followPlayer: false,
              trackTargetToPlayer: false,
            });
            this.pool.spawnBurst(ecx + e.facing * 18, ecy - 14, 12, ['#F97316', '#FEF08A', '#EF4444'], 50, 170, 4, true);
            e.stateTimer = 0.26;
          } else if (
            e.kind === 'abyssal_bomber' ||
            e.kind === 'goblin_sapper' ||
            e.kind === 'blight_grenadier'
          ) {
            const sx = ecx + e.facing * 14;
            const sy = ecy - 12;
            const flightT = 0.68;
            const vx = Math.max(-460, Math.min(460, (e.aimX - sx) / flightT));
            const vy = (e.aimY - sy) / flightT - 0.5 * GRAVITY * 0.65 * flightT;
            const isBlight = e.kind === 'blight_grenadier';
            const isAbyss = e.kind === 'abyssal_bomber';
            this.spawnProjectile({
              fromPlayer: false,
              x: sx,
              y: sy,
              vx,
              vy,
              radius: 12,
              damage: e.atk,
              isCrit: false,
              pierce: 1,
              life: 1.5,
              color: isBlight ? '#22C55E' : isAbyss ? '#A855F7' : '#F97316',
              coreColor: isBlight ? '#BBF7D0' : isAbyss ? '#F5D0FE' : '#FEF08A',
              kind: 'bomb',
              gravityScale: 0.65,
              blastRadius: isAbyss ? 80 : 68,
              blastColor: isBlight ? '#4ADE80' : isAbyss ? '#C084FC' : '#FB923C',
              enemyKind: e.kind,
            });
            e.stateTimer = 0.24;
          } else if (e.kind === 'crimson_cultist') {
            // Support Healing Wave: heals up to 3 injured nearby allies for 12% Max HP
            let healedCount = 0;
            this.skillVfx.spawn({
              kind: 'sustain_pulse',
              x: ecx,
              y: ecy,
              tx: ecx,
              ty: ecy,
              facing: e.facing,
              radius: 135,
              angle: 0,
              maxLife: 0.45,
              color: '#DC2626',
              coreColor: '#FFE4E6',
              accentColor: '#FACC15',
              orbitCount: 4,
              followPlayer: false,
              trackTargetToPlayer: false,
            });
            for (const ally of this.enemies) {
              if (ally.state === 'ko' || ally === e || ally.hp >= ally.maxHp) continue;
              const ax = ally.x + ally.w * 0.5;
              const ay = ally.y + ally.h * 0.5;
              const dxa = ax - ecx;
              const dya = ay - ecy;
              if (dxa * dxa + dya * dya <= 440 * 440) {
                const healAmt = Math.max(15, Math.round(ally.maxHp * 0.12));
                ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
                this.pool.spawnBurst(ax, ay, 8, ['#F43F5E', '#FACC15'], 40, 120, 3, true);
                this.pool.spawnText(ax, ally.y - 20, `+${healAmt}`, '#4ADE80', 0.9, 'heal');
                healedCount++;
                if (healedCount >= 3) break;
              }
            }
            if (healedCount === 0) {
              const sx = ecx + e.facing * 14;
              const sy = ecy - 8;
              const vel = computeStraightProjectileVelocity(sx, sy, pcx, pcy, 340);
              this.spawnProjectile({
                fromPlayer: false,
                x: sx,
                y: sy,
                vx: vel.vx,
                vy: vel.vy,
                radius: 10,
                damage: e.atk,
                isCrit: false,
                pierce: 1,
                life: 2.0,
                color: '#EF4444',
                coreColor: '#FEF08A',
                kind: 'hex',
                gravityScale: 0,
                enemyKind: 'crimson_cultist',
              });
            }
            e.stateTimer = 0.28;
          } else if (e.kind === 'mana_leech') {
            e.laserEndX = pcx;
            e.laserEndY = pcy;
            e.laserHitApplied = false;
            e.vx = 0;
            e.vy = 0;
            e.stateTimer = 0.36;
            if (totalDist <= 440) {
              if (this.save.selectedCharacter === 'ren') {
                this.pool.spawnText(pcx, this.py - 18, 'IMMUNE ∞ MP', '#38BDF8', 0.92, 'chain');
              } else {
                const drain = Math.min(this.mp, 12);
                this.mp = Math.max(0, this.mp - drain);
                if (drain > 0) {
                  this.pool.spawnText(pcx, this.py - 18, `-${Math.round(drain)} MP`, '#38BDF8', 0.92, 'hurt');
                }
                this.damagePlayer(Math.max(4, Math.round(e.atk * 0.45)));
              }
            }
          } else if (e.kind === 'kelalawar' || e.kind === 'boss_bat') {
            const ang = Math.atan2(e.aimY - ecy, e.aimX - ecx);
            const beamLen = e.kind === 'boss_bat' ? 760 : 620;
            e.laserEndX = ecx + Math.cos(ang) * beamLen;
            e.laserEndY = ecy + Math.sin(ang) * beamLen;
            e.laserHitApplied = false;
            e.vx = 0;
            e.vy = 0;
            e.stateTimer = 0.28;
            this.pool.spawnBurst(ecx, ecy, 10, ['#F43F5E', '#FDA4AF', '#FFFFFF'], 40, 140, 4, true);
          } else if (e.kind === 'zombie_knight') {
            e.vx = e.facing * 145;
            e.stateTimer = 0.24;
            const slamBox = this.scratchProjBox;
            slamBox.x = e.facing === 1 ? e.x + 14 : e.x - 68;
            slamBox.y = e.y - 12;
            slamBox.w = e.w + 58;
            slamBox.h = e.h + 18;
            this.skillVfx.spawn({
              kind: 'boss_cleave_arc',
              x: ecx + e.facing * 24,
              y: ecy,
              tx: ecx + e.facing * 74,
              ty: ecy,
              facing: e.facing,
              radius: 76,
              angle: 0,
              maxLife: 0.28,
              color: '#A855F7',
              coreColor: '#F5D0FE',
              accentColor: '#84CC16',
              orbitCount: 2,
              followPlayer: false,
              trackTargetToPlayer: false,
            });
            this.pool.spawnBurst(ecx + e.facing * 42, e.y + e.h - 6, 12, ['#A855F7', '#84CC16', '#F5D0FE'], 50, 170, 4);
            if (aabbOverlap(slamBox, playerBox)) {
              this.damagePlayer(e.atk);
            }
          } else if (e.kind === 'boss') {
            if (e.bossPattern === 0) {
              e.vx = e.facing * (510 + this.stage * 12);
              e.stateTimer = 0.42;
              this.skillVfx.spawn({
                kind: 'boss_cleave_arc',
                x: ecx + e.facing * 44,
                y: ecy,
                tx: ecx + e.facing * 130,
                ty: ecy,
                facing: e.facing,
                radius: 120,
                angle: 0,
                maxLife: 0.36,
                color: '#EF4444',
                coreColor: '#FEF08A',
                accentColor: '#A855F7',
                orbitCount: 3,
                followPlayer: false,
                trackTargetToPlayer: false,
              });
            } else if (e.bossPattern === 1) {
              const count = this.stage >= 8 ? 5 : 3;
              const half = Math.floor(count / 2);
              for (let k = -half; k <= half; k++) {
                this.spawnProjectile({
                  fromPlayer: false,
                  x: ecx + e.facing * 25,
                  y: ecy - 10,
                  vx: e.facing * (330 + this.stage * 12),
                  vy: k * 85,
                  radius: 14,
                  damage: e.atk,
                  isCrit: false,
                  pierce: 1,
                  life: 2.3,
                  color: '#EF4444',
                  coreColor: '#FECACA',
                  kind: 'orb',
                  enemyKind: 'boss',
                });
              }
              this.skillVfx.spawn({
                kind: 'boss_cleave_arc',
                x: ecx + e.facing * 32,
                y: ecy - 8,
                tx: ecx + e.facing * 95,
                ty: ecy,
                facing: e.facing,
                radius: 95,
                angle: 0,
                maxLife: 0.3,
                color: '#A855F7',
                coreColor: '#F5D0FE',
                accentColor: '#EF4444',
                orbitCount: 2,
                followPlayer: false,
                trackTargetToPlayer: false,
              });
              e.stateTimer = 0.25;
            } else {
              this.addShakeTrauma(0.3);
              this.skillVfx.spawn({
                kind: 'boss_shockwave',
                x: ecx,
                y: e.y + e.h,
                tx: ecx,
                ty: e.y + e.h,
                facing: e.facing,
                radius: 145,
                angle: 0,
                maxLife: 0.44,
                color: '#EF4444',
                coreColor: '#FEF08A',
                accentColor: '#A855F7',
                orbitCount: 4,
                followPlayer: false,
                trackTargetToPlayer: false,
              });
              this.pool.spawnBurst(ecx, e.y + e.h - 6, 22, ['#EF4444', '#A855F7'], 80, 280, 5, true);
              e.stateTimer = 0.3;
            }
          }
        }
      } else if (e.state === 'attack') {
        e.stateTimer -= dt;
        if (e.kind === 'kelalawar' || e.kind === 'boss_bat') {
          if (
            !e.laserHitApplied &&
            segmentIntersectsRect(
              ecx,
              ecy,
              e.laserEndX,
              e.laserEndY,
              playerBox.x,
              playerBox.y,
              playerBox.w,
              playerBox.h
            )
          ) {
            e.laserHitApplied = true;
            this.damagePlayer(e.atk);
          }
        } else if (e.kind === 'mana_leech') {
          e.laserEndX = pcx;
          e.laserEndY = pcy;
        } else if (
          (e.kind === 'goblin' ||
            e.kind === 'crypt_stalker' ||
            e.kind === 'rift_hound' ||
            (e.kind === 'boss' && e.bossPattern === 0)) &&
          aabbOverlap(e, playerBox)
        ) {
          this.damagePlayer(e.atk);
        }

        if (e.stateTimer <= 0) {
          e.state = 'recover';
          e.stateTimer = 0.4;
          e.hasToken = false;
          e.attackCooldown = e.kind === 'boss' ? 1.35 : 1.45 + Math.random() * 0.65;
        }
      } else if (e.state === 'recover') {
        e.stateTimer -= effDt;
        e.vx *= Math.pow(0.86, Math.min(2.5, Math.max(0.1, effDt * 60)));
        if (e.stateTimer <= 0) {
          e.state = 'seek';
        }
      }

      if (e.kind !== 'kelalawar' && e.kind !== 'boss_bat' && e.kind !== 'mana_leech') {
        e.vy += GRAVITY * dt;
      }
      const prevBottom = e.y + e.h;
      const seekSpdMult = e.state === 'seek' ? this.cachedModifierEffects.enemySpeedMult : 1;
      e.x += e.vx * seekSpdMult * dt;
      e.y +=
        e.vy *
        (e.state === 'seek' && (e.kind === 'kelalawar' || e.kind === 'boss_bat' || e.kind === 'mana_leech')
          ? seekSpdMult
          : 1) *
        dt;
      e.x = Math.max(32, Math.min(this.currentLayout.worldW - e.w - 32, e.x));

      // Keep platform-spawned upper-tier monsters patrolling on their elevated balcony unless knocked off
      if (e.homePlatform && e.state === 'seek' && e.vy === 0) {
        const minPx = e.homePlatform.x + 12;
        const maxPx = e.homePlatform.x + e.homePlatform.w - e.w - 12;
        if (e.x <= minPx) {
          e.x = minPx;
          e.vx = Math.max(0, e.vx);
        } else if (e.x >= maxPx) {
          e.x = maxPx;
          e.vx = Math.min(0, e.vx);
        }
      }

      if (e.kind !== 'kelalawar' && e.kind !== 'boss_bat' && e.kind !== 'mana_leech') {
        let onPlat = false;
        if (e.vy >= 0 && e.kind !== 'boss') {
          for (const plat of this.currentLayout.platforms) {
            if (e.x + e.w > plat.x + 8 && e.x < plat.x + plat.w - 8 && prevBottom <= plat.y + 12 && e.y + e.h >= plat.y) {
              e.y = plat.y - e.h;
              e.vy = 0;
              onPlat = true;
              break;
            }
          }
        }
        const floorY = this.getTerrainYAt(e.x + e.w * 0.5);
        if (!onPlat && e.y + e.h >= floorY) {
          e.y = floorY - e.h;
          e.vy = 0;
        }
      } else {
        const floorY = this.getTerrainYAt(e.x + e.w * 0.5);
        e.y = Math.max(120, Math.min(floorY - 60, e.y));
      }
    }
  }

  private checkRoomClear(): void {
    let alive = 0;
    for (let i = 0; i < this.enemies.length; i++) {
      if (this.enemies[i].state !== 'ko') alive++;
    }
    if (alive === 0 && !this.portalReady) {
      this.portalReady = true;
      this.hitstopTimer = 0;

      if (this.subStage === 5 && this.bossDeathSpot) {
        this.portalX = this.bossDeathSpot.x;
        this.portalY = this.bossDeathSpot.y;
        this.portalSide = this.portalX < this.currentLayout.worldW * 0.5 ? 'left' : 'right';
        this.portalScale = 1.38;
        this.portalSpawnProgress = 0;
      } else {
        const candidates = [
          {
            side: 'left' as const,
            spot: this.currentLayout.portalLeftSpot,
          },
          {
            side: 'right' as const,
            spot: this.currentLayout.portalRightSpot,
          },
          ...this.currentLayout.lowerPortalSpots.map((spot) => ({
            side: (spot.x < this.currentLayout.worldW * 0.5 ? 'left' : 'right') as 'left' | 'right',
            spot,
          })),
        ];
        const chosen = candidates[Math.floor(Math.random() * candidates.length) % candidates.length];
        this.portalSide = chosen.side;
        this.portalX = chosen.spot.x;
        this.portalY = chosen.spot.y;
        this.portalScale = 1.0;
        this.portalSpawnProgress = 1;
      }

      gameAudio.playPortal();
      this.pool.spawnBurst(this.portalX, this.portalY - 52, 22, ['#C084FC', '#A855F7', '#F3E8FF'], 60, 210, 4, true);

      if (this.subStage === 5) {
        this.chestReady = true;
        this.chestOpened = false;
        this.chestX = Math.round(this.currentLayout.worldW * 0.5);
        this.chestY = this.getTerrainYAt(this.chestX);
        this.pool.spawnBurst(this.chestX, this.chestY - 24, 24, ['#FACC15', '#A855F7'], 70, 230, 5, true);
      }
      this.emitHud(true);
    }
  }

  private finishRun(outcome: 'victory' | 'defeat'): void {
    this.mode = 'gameover';
    this.playerHitFlash = 0;
    this.hurtBlinkTimer = 0;
    this.invulnTimer = 0;
    this.clearHeldInputs();

    const boss = this.enemies.find((e) => e.kind === 'boss');
    const bossPct = boss ? Math.round((boss.hp / boss.maxHp) * 100) : 0;

    if (outcome === 'victory') {
      this.gemsEarned += 320;
      this.goldEarned += Math.round(1200 * this.cachedModifierEffects.rewardMult);
      this.shardsEarned += 30;
      this.essenceEarned += 45;
      gameAudio.playChestOrGacha(true);
    } else {
      // Non-persistent dungeon Silver resets strictly to 0 upon defeat
      this.runSilver = 0;
      gameAudio.playPlayerHurt();
    }

    this.emitHud(true);
    this.callbacks.onRunEnd({
      outcome,
      stageReached: this.stage,
      subStageReached: this.subStage,
      score: Math.round(this.score),
      kills: this.kills,
      clearTimeSec: Math.round(this.elapsedSec),
      bossHpRemainingPct: bossPct,
      gemsEarned: this.gemsEarned,
      goldEarned: this.goldEarned,
      shardsEarned: this.shardsEarned,
      essenceEarned: this.essenceEarned,
    });
  }

  private emitHud(force: boolean): void {
    if (!force && this.mode !== 'playing' && this.mode !== 'lobby') return;

    let boss: EnemyEntity | null = null;
    let alive = 0;
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e.state !== 'ko') {
        alive++;
        if (e.kind === 'boss') boss = e;
      }
    }
    const activeBar = this.getActiveSkillBar();
    const maxCds: [number, number, number] = [
      activeBar[0] === 'ren_blink'
        ? ACTIVE_SKILLS[activeBar[0]].cooldown
        : ACTIVE_SKILLS[activeBar[0]].cooldown * (1 - this.stats.cooldownReduction),
      ACTIVE_SKILLS[activeBar[1]].cooldown * (1 - this.stats.cooldownReduction),
      ACTIVE_SKILLS[activeBar[2]].cooldown * (1 - this.stats.cooldownReduction),
    ];
    const equippedSubs = this.getEquippedSubSkills();
    const subCooldowns = equippedSubs.map((_, idx) =>
      Number((this.subSkillCooldowns[idx] ?? 0).toFixed(1))
    );
    const subMaxCds = equippedSubs.map((s) =>
      SUB_SKILLS[s.id]
        ? getSubSkillScaledStats(s.id, s.level).cooldown * (1 - this.stats.cooldownReduction)
        : 1
    );

    const bossBar = boss
      ? computeBossBarState(boss.hp, boss.maxHp, boss.bossTotalBars ?? 5)
      : { hp: 0, maxHp: 0, barHp: 0, barMaxHp: 0, barsRemaining: 0, totalBars: 0 };

    if (this.cachedMinimapLayoutRef !== this.currentLayout) {
      this.cachedMinimapLayoutRef = this.currentLayout;
      this.cachedMinimapPlatforms = this.currentLayout.platforms.map((p) => ({
        x: p.x,
        y: p.y,
        w: p.w,
      }));
      this.cachedMinimapFloorSegments = this.currentLayout.floorSegments;
    }

    this.callbacks.onHudUpdate({
      characterId: this.save.selectedCharacter,
      velveraBladeStyle: this.save.weapon.style,
      renSkin: this.save.renSkin ?? 'default',
      lobbyRoom: this.lobbyRoom,
      nearLobbyObject: this.getNearLobbyObject(),
      dummyLastHit: this.dummyLastHit,
      dummyMaxHit: this.dummyMaxHit,
      dummyDps: this.dummyDps,
      hp: Math.round(this.hp),
      maxHp: this.stats.maxHp,
      mp: this.save.selectedCharacter === 'ren' ? this.stats.maxMp : Math.round(this.mp),
      maxMp: this.stats.maxMp,
      isEndlessMp: this.save.selectedCharacter === 'ren',
      activeSkillCount: this.save.selectedCharacter === 'ren' ? 1 : 3,
      weaknessSightActive: this.save.selectedCharacter === 'ren',
      renHitCount: this.save.selectedCharacter === 'ren' ? this.renHitCount : 0,
      weaknessSight50Active: this.save.selectedCharacter === 'ren' && this.renHitCount >= 50,
      itemsSubSkillsLocked: this.save.selectedCharacter === 'ren',
      silver: this.runSilver,
      stage: this.stage,
      subStage: this.subStage,
      isBossRoom: this.subStage === 5,
      bossName: boss ? STAGE_BOSS_NAMES[this.stage - 1] : null,
      bossHp: Math.round(bossBar.hp),
      bossMaxHp: bossBar.maxHp,
      bossBarHp: Math.round(bossBar.barHp),
      bossBarMaxHp: Math.round(bossBar.barMaxHp),
      bossBarsRemaining: bossBar.barsRemaining,
      bossTotalBars: bossBar.totalBars,
      monstersAlive: alive,
      portalReady: this.portalReady,
      portalSpawnProgress: Number(this.portalSpawnProgress.toFixed(2)),
      portalSide: this.portalSide,
      chestReady: this.chestReady,
      chestOpened: this.chestOpened,
      nearInteractable: this.getNearInteractable(),
      autoCombat: this.autoCombat,
      auraOverdriveSec: Number(this.auraOverdriveTimer.toFixed(1)),
      abyssalShieldSec: Number(Math.max(this.abyssalShieldTimer, this.darkCloakTimer).toFixed(1)),
      hasDoubleJump: this.stats.hasDoubleJump,
      combo: this.comboHits,
      comboTimerPct: computeComboTimerPct(this.comboHits, this.comboDecayTimer, COMBO_DECAY_WINDOW_SEC),
      comboChain: toComboChainHud(this.comboChain, this.ambientTime),
      score: Math.round(this.score),
      kills: this.kills,
      elapsedSec: Math.round(this.elapsedSec),
      skillCooldowns: [
        Number(this.skillCooldowns[0].toFixed(1)),
        Number(this.skillCooldowns[1].toFixed(1)),
        Number(this.skillCooldowns[2].toFixed(1)),
      ],
      skillMaxCooldowns: maxCds,
      runSubSkills: equippedSubs.map((s) => ({ ...s })),
      subSkillCooldowns: subCooldowns,
      subSkillMaxCooldowns: subMaxCds,
      runInventory: this.runInventory.map((item) => ({ ...item })),
      activeSynergies: this.cachedActiveSynergies,
      activeItemSubCombos: this.cachedActiveItemSubCombos,
      activeRunBuffs: this.cachedActiveRunBuffs,
      activeRunDebuffs: this.cachedActiveRunDebuffs,
      dashCooldown: Number(this.dashCooldown.toFixed(1)),
      inRunBanner: this.roomBannerTimer > 0 ? this.roomBannerText : null,
      lobbyTransition: {
        phase: this.lobbyTransition.phase,
        alpha: Number(this.getLobbyTransitionAlpha().toFixed(2)),
        targetRoom: this.lobbyTransition.targetRoom,
      },
      minimap: {
        worldW: this.currentLayout.worldW,
        worldH: this.currentLayout.worldH,
        playerX: Math.round(this.px + this.pw * 0.5),
        playerY: Math.round(this.py + this.ph * 0.5),
        portal: this.portalReady ? { x: this.portalX, y: this.portalY } : null,
        bossChest: this.chestReady
          ? { x: this.chestX, y: this.chestY, opened: this.chestOpened }
          : null,
        tomb: { x: this.tomb.x, y: this.tomb.y, opened: this.tomb.opened },
        catMerchant:
          this.catMerchant && this.catMerchant.active
            ? { x: this.catMerchant.x, y: this.catMerchant.y }
            : null,
        supplyChests: this.supplyChests.map((s) => ({ x: s.x, y: s.y, opened: s.opened })),
        platforms: this.cachedMinimapPlatforms,
        floorSegments: this.cachedMinimapFloorSegments,
      },
    });
  }

  private render(): void {
    if (this.canvas.width <= 0 || this.canvas.height <= 0) {
      this.handleResize();
    }
    const ctx = this.ctx;
    const dprX = Number.isFinite(this.activeDprX) && this.activeDprX > 0 ? this.activeDprX : 1;
    const dprY = Number.isFinite(this.activeDprY) && this.activeDprY > 0 ? this.activeDprY : 1;
    const safeViewW = Number.isFinite(this.viewW) && this.viewW > 0 ? this.viewW : 1280;
    const safeViewH = Number.isFinite(this.viewH) && this.viewH > 0 ? this.viewH : 720;
    const safeScale = Number.isFinite(this.scale) && this.scale > 0 ? this.scale : 1;
    const safeOffsetX = Number.isFinite(this.offsetX) ? this.offsetX : 0;
    const safeOffsetY = Number.isFinite(this.offsetY) ? this.offsetY : 0;

    ctx.setTransform(dprX, 0, 0, dprY, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.setLineDash([]);
    ctx.fillStyle = this.mode === 'lobby' ? '#161422' : '#11141D';
    ctx.fillRect(0, 0, safeViewW, safeViewH);

    ctx.save();
    try {
      const shake = computePixelScreenShake(this.trauma, this.ambientTime, 9);
      const shakeX = Number.isFinite(shake.x) ? shake.x : 0;
      const shakeY = Number.isFinite(shake.y) ? shake.y : 0;

      ctx.translate(Math.round(safeOffsetX) + shakeX, Math.round(safeOffsetY) + shakeY);
      ctx.scale(safeScale, safeScale);
      const activeCamX = this.mode === 'title' ? 0 : Math.round(safeFinite(this.camX, 0));
      const activeCamY = this.mode === 'title' ? 0 : Math.round(safeFinite(this.camY, 0));
      const viewLeft = activeCamX - 110;
      const viewRight = activeCamX + this.visibleWorldW + 110;
      ctx.translate(-activeCamX, -activeCamY);

      if (this.mode === 'lobby') {
        try {
          this.renderLobbyBackdrop(ctx, activeCamX);
        } catch {
          ctx.fillStyle = '#1B192B';
          ctx.fillRect(activeCamX, activeCamY, this.visibleWorldW, this.visibleWorldH);
          ctx.fillStyle = '#B09567';
          ctx.fillRect(0, LOBBY_GROUND_Y, this.getActiveWorldW(), 4);
        }
        this.renderLobbyWorld(ctx);
        return;
      }

      try {
        this.renderGothicCathedralBackdrop(ctx, activeCamX, activeCamY);
      } catch {
        ctx.fillStyle = '#151926';
        ctx.fillRect(activeCamX, activeCamY, this.visibleWorldW, this.visibleWorldH);
      }

      if (this.mode === 'title') {
        return;
      }

    // 2. Player Sub-Skill Arena Hazards (Trap Api & Kabut Racun)
    this.renderPlayerHazards(ctx, viewLeft, viewRight);

    // 3. Boss Red Circle Danger Zones (dark outer rim + rotating dashed ritual danger ring + diamond '!')
    for (let i = 0; i < this.dangerZones.length; i++) {
      const z = this.dangerZones[i];
      if (!z.active) continue;
      if (z.x + z.radius < viewLeft || z.x - z.radius > viewRight) continue;
      const progress = Math.max(0, Math.min(1, 1 - z.timer / z.duration));
      const zx = Math.round(z.x);
      const zy = Math.round(z.y);
      ctx.save();
      ctx.beginPath();
      ctx.arc(zx, zy, z.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(153, 27, 27, 0.22)';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#090612';
      ctx.stroke();

      ctx.lineWidth = 2.4;
      ctx.strokeStyle = '#EF4444';
      ctx.stroke();

      ctx.save();
      ctx.translate(zx, zy);
      ctx.rotate(this.ambientTime * 2.2);
      ctx.setLineDash([10, 7]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#FCA5A5';
      ctx.beginPath();
      ctx.arc(0, 0, z.radius * 0.84, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const innerR = Math.max(8, z.radius * progress);
      ctx.beginPath();
      ctx.arc(zx, zy, innerR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.32)';
      ctx.fill();

      // Central warning diamond badge + '!'
      ctx.fillStyle = '#090612';
      ctx.beginPath();
      ctx.moveTo(zx, zy - 14);
      ctx.lineTo(zx + 11, zy);
      ctx.lineTo(zx, zy + 14);
      ctx.lineTo(zx - 11, zy);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = '#FEE2E2';
      ctx.font = '700 15px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', zx, zy + 0.5);
      ctx.restore();
    }

    // 4. Ancient Tomb ("Makam") on Elevated Central Altar
    if (this.tomb.x + 40 >= viewLeft && this.tomb.x - 40 <= viewRight) {
      const tombSpr = getTombSprite(this.tomb.opened);
      safeDrawImage(ctx, tombSpr, Math.round(this.tomb.x - 32), this.tomb.y - 84, 64, 84);
    }

    // 5. 2 Elevated Orange Chests (Peti Oranye)
    for (let i = 0; i < this.supplyChests.length; i++) {
      const sc = this.supplyChests[i];
      if (sc.x + 36 < viewLeft || sc.x - 36 > viewRight) continue;
      const sSpr = getOrangeChestSprite(sc.opened);
      safeDrawImage(ctx, sSpr, Math.round(sc.x - 28), sc.y - 48, 56, 48);
    }

    // 5b. White Cat Merchant NPC every 3rd stage (grounded flush in safe corner)
    if (
      this.catMerchant &&
      this.catMerchant.active &&
      this.catMerchant.x + 90 >= viewLeft &&
      this.catMerchant.x - 90 <= viewRight
    ) {
      const catFrame: 0 | 1 = Math.floor(this.ambientTime * 3) % 2 === 0 ? 0 : 1;
      const catSpr = getWhiteCatNpcSprite(catFrame);
      ctx.save();
      ctx.fillStyle = 'rgba(4, 4, 10, 0.58)';
      ctx.beginPath();
      ctx.ellipse(Math.round(this.catMerchant.x), this.catMerchant.y + 2, 34, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      safeDrawImage(ctx, catSpr, Math.round(this.catMerchant.x - 42), this.catMerchant.y - 96, 84, 96);
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      const catTag = this.save.language === 'en' ? 'White Cat Shop' : 'Kucing Putih';
      const tw = this.getMeasuredTextWidth(ctx, `cat:${catTag}`, catTag) + 18;
      ctx.fillStyle = 'rgba(11, 10, 18, 0.88)';
      ctx.fillRect(Math.round(this.catMerchant.x - tw * 0.5), this.catMerchant.y - 116, Math.round(tw), 20);
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(this.catMerchant.x - tw * 0.5), this.catMerchant.y - 116, Math.round(tw), 20);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#F8FAFC';
      ctx.fillText(catTag, Math.round(this.catMerchant.x), this.catMerchant.y - 106);
      ctx.restore();
    }

    // 6. Enlarged Dark Fantasy Archway Portal (gradual bloom at Boss death spot or standard tier portal)
    if (this.portalReady && this.portalX + 120 >= viewLeft && this.portalX - 120 <= viewRight) {
      const pFrame = Math.floor(this.ambientTime * 6) % 2 === 0 ? 0 : 1;
      const pSpr = getPortalSprite(pFrame);
      const ease = 1 - Math.pow(1 - this.portalSpawnProgress, 3);
      const scaleDraw = this.portalScale * (0.25 + 0.75 * ease);
      const drawW = Math.round(104 * scaleDraw);
      const drawH = Math.round(152 * scaleDraw);
      ctx.save();
      ctx.globalAlpha = Math.max(0.18, ease);
      safeDrawImage(ctx, pSpr, Math.round(this.portalX - drawW * 0.5), this.portalY - drawH, drawW, drawH);
      ctx.restore();
      if (ease > 0.45) {
        this.renderStagePortalAura(ctx, this.portalX, this.portalY - Math.round(70 * scaleDraw), 'stage');
      }
    }

    // 7. Boss Skill Chest
    if (this.chestReady && this.chestX + 40 >= viewLeft && this.chestX - 40 <= viewRight) {
      const cSpr = getChestSprite(this.chestOpened);
      safeDrawImage(ctx, cSpr, Math.round(this.chestX - 28), this.chestY - 48, 56, 48);
    }

    // 8. Dash Afterimages
    this.renderDashAfterimages(ctx);

    // 9. Monsters, Kelalawar Laser Telegraph/Beam, Elemental Particle Shaders & 2x Bosses
    for (const e of this.enemies) {
      if (e.x + e.w < viewLeft || e.x > viewRight) continue;
      const animPose: EnemyAnimPose =
        e.state === 'windup'
          ? 'windup'
          : e.state === 'attack'
            ? 'attack'
            : e.state === 'recover'
              ? 'recover'
              : Math.abs(e.vx) > 22
                ? 'walk'
                : 'idle';
      const animFrame =
        animPose === 'windup'
          ? Math.min(3, Math.max(0, Math.floor((1 - Math.min(1, e.stateTimer / 0.6)) * 4)))
          : animPose === 'attack'
            ? Math.min(3, Math.max(0, Math.floor((1 - Math.min(1, e.stateTimer / 0.35)) * 4)))
            : animPose === 'recover'
              ? Math.min(3, Math.max(0, Math.floor((1 - Math.min(1, e.stateTimer / 0.4)) * 4)))
              : Math.floor(this.ambientTime * (animPose === 'walk' ? 8 : 5) + e.id) % 4;
      const spr =
        e.kind === 'boss_bat'
          ? getOneEyedBatSprite(animFrame, e.hitFlash > 0, animPose)
          : getMonsterSprite(e.kind, animFrame, this.stage, e.hitFlash > 0, animPose);
      ctx.save();
      if (e.state === 'ko') {
        ctx.globalAlpha = Math.max(0, e.koTimer / 0.34);
      }
      const centerX = Math.round(e.x + e.w * 0.5);
      const centerY = Math.round(e.y + e.h * 0.5);
      const bottomY = Math.round(e.y + e.h);
      const walkBob =
        animPose === 'walk'
          ? -Math.abs(Math.sin(this.ambientTime * 11 + e.id)) * (e.kind === 'boss' ? 3 : 2)
          : 0;
      const coilScaleX =
        e.state === 'windup' ? 0.97 : e.state === 'attack' ? 1.04 : 1.0;
      const coilScaleY =
        e.state === 'windup' ? 1.03 : e.state === 'attack' ? 0.97 : 1.0;
      const lungeOffset =
        e.state === 'windup'
          ? -e.facing * (e.kind === 'boss' ? 5 : 3)
          : e.state === 'attack'
            ? e.facing * (e.kind === 'boss' ? 10 : 6)
            : 0;
      const tiltRad =
        e.state === 'windup'
          ? -0.04
          : e.state === 'attack'
            ? 0.05
            : animPose === 'walk'
              ? Math.sin(this.ambientTime * 9 + e.id) * 0.02
              : 0;

      ctx.translate(centerX + lungeOffset, Math.round(bottomY + walkBob));
      ctx.scale(e.facing * coilScaleX, coilScaleY);
      if (Math.abs(tiltRad) > 0.002) {
        ctx.rotate(tiltRad);
      }

      const spriteScale = e.kind === 'boss' || e.kind === 'boss_bat' ? 1 : 0.92;
      const drawW = Math.round(spr.width * spriteScale);
      const drawH = Math.round(spr.height * spriteScale);
      safeDrawImage(ctx, spr, -drawW * 0.5, -drawH, drawW, drawH);
      ctx.restore();

      // Elemental Particle Shaders & Ren Weakness Sight target reticle on living monsters/bosses
      if (e.state !== 'ko') {
        this.renderEnemyElementalShaders(ctx, e, centerX, centerY);
        if (this.save.selectedCharacter === 'ren') {
          drawWeaknessSightReticle(ctx, centerX, centerY, this.ambientTime, e.kind === 'boss');
        }
      }

      // Windup telegraphs (Bow/Crossbow aim line, Kelalawar laser sight, Mana Leech tether lock & Support halo)
      if (e.state === 'windup') {
        if (
          e.kind === 'skeleton' ||
          e.kind === 'cinder_marksman' ||
          e.kind === 'nightshade_archer' ||
          e.kind === 'hex_weaver'
        ) {
          const origin = computeEnemyProjectileOrigin(centerX, e.y, e.h, e.facing);
          const startX = origin.x;
          const startY = origin.y;
          const ang = Math.atan2(e.aimY - startY, e.aimX - startX);
          const endX = Math.round(startX + Math.cos(ang) * 540);
          const endY = Math.round(startY + Math.sin(ang) * 540);
          const aimCol =
            e.kind === 'cinder_marksman'
              ? '#F97316'
              : e.kind === 'nightshade_archer'
                ? '#4ADE80'
                : e.kind === 'hex_weaver'
                  ? '#C084FC'
                  : '#EF4444';

          ctx.save();
          ctx.strokeStyle = aimCol;
          ctx.lineWidth = 2.5;
          ctx.setLineDash([10, 6]);
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.lineTo(endX, endY);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.arc(Math.round(e.aimX), Math.round(e.aimY), 8, 0, Math.PI * 2);
          ctx.globalAlpha = 0.34;
          ctx.fillStyle = aimCol;
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.stroke();
          ctx.restore();
        } else if (e.kind === 'kelalawar' || e.kind === 'boss_bat' || e.kind === 'mana_leech') {
          const isLeech = e.kind === 'mana_leech';
          const ang = Math.atan2(e.aimY - centerY, e.aimX - centerX);
          const len = e.kind === 'boss_bat' ? 760 : isLeech ? 440 : 620;
          const endX = Math.round(centerX + Math.cos(ang) * len);
          const endY = Math.round(centerY + Math.sin(ang) * len);

          ctx.save();
          ctx.strokeStyle = isLeech ? 'rgba(56, 189, 248, 0.85)' : 'rgba(244, 63, 94, 0.85)';
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          ctx.lineTo(endX, endY);
          ctx.stroke();
          ctx.setLineDash([]);

          const pulse = 6 + Math.sin(this.ambientTime * 28) * 3;
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = isLeech ? 'rgba(56, 189, 248, 0.72)' : 'rgba(244, 63, 94, 0.75)';
          ctx.beginPath();
          ctx.arc(centerX, centerY, pulse + 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = isLeech ? '#E0F2FE' : '#FFE4E6';
          ctx.beginPath();
          ctx.arc(centerX, centerY, Math.max(3, pulse - 2), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (e.kind === 'crimson_cultist') {
          ctx.save();
          ctx.strokeStyle = '#FACC15';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(centerX, centerY - 6, 36 + Math.sin(this.ambientTime * 16) * 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#FFE4E6';
          ctx.font = '700 15px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('+', centerX, e.y - 12);
          ctx.restore();
        } else {
          const isThrower =
            e.kind === 'goblin_sapper' ||
            e.kind === 'blight_grenadier' ||
            e.kind === 'abyssal_bomber' ||
            e.kind === 'spore_spitter';
          const warnCol =
            e.kind === 'blight_grenadier' || e.kind === 'spore_spitter'
              ? '#4ADE80'
              : e.kind === 'abyssal_bomber'
                ? '#C084FC'
                : e.kind === 'goblin_sapper'
                  ? '#F97316'
                  : '#EF4444';

          ctx.save();
          // Crisp 16-bit corner target brackets instead of plain solid rectangle
          const bx0 = Math.round(e.x - 4);
          const by0 = Math.round(e.y - 4);
          const bx1 = Math.round(e.x + e.w + 4);
          const by1 = Math.round(e.y + e.h + 4);
          const cLen = e.kind === 'boss' ? 14 : 9;
          ctx.strokeStyle = warnCol;
          ctx.lineWidth = e.kind === 'boss' ? 3.5 : 2.5;
          ctx.globalAlpha = 0.9;
          ctx.beginPath();
          ctx.moveTo(bx0, by0 + cLen); ctx.lineTo(bx0, by0); ctx.lineTo(bx0 + cLen, by0);
          ctx.moveTo(bx1 - cLen, by0); ctx.lineTo(bx1, by0); ctx.lineTo(bx1, by0 + cLen);
          ctx.moveTo(bx0, by1 - cLen); ctx.lineTo(bx0, by1); ctx.lineTo(bx0 + cLen, by1);
          ctx.moveTo(bx1 - cLen, by1); ctx.lineTo(bx1, by1); ctx.lineTo(bx1, by1 - cLen);
          ctx.stroke();

          if (isThrower) {
            // Subtle parabolic lob preview toward aim point
            const sx = centerX + e.facing * 14;
            const sy = centerY - 12;
            const ctrlX = (sx + e.aimX) * 0.5;
            const ctrlY = Math.min(sy, e.aimY) - 82;
            ctx.strokeStyle = warnCol;
            ctx.lineWidth = 2;
            ctx.globalAlpha = 0.72;
            ctx.setLineDash([6, 6]);
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.quadraticCurveTo(ctrlX, ctrlY, e.aimX, e.aimY);
            ctx.stroke();
            ctx.setLineDash([]);
          } else if (e.kind === 'boss' || e.kind === 'zombie_knight') {
            const arcR = e.kind === 'boss' ? 112 : 68;
            ctx.beginPath();
            ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
            ctx.arc(centerX + e.facing * (e.kind === 'boss' ? 42 : 24), centerY, arcR, e.facing === 1 ? -0.95 : Math.PI - 0.95, e.facing === 1 ? 0.95 : Math.PI + 0.95);
            ctx.fill();
            ctx.stroke();
          }

          ctx.fillStyle = '#FACC15';
          ctx.strokeStyle = '#090612';
          ctx.lineWidth = 3;
          ctx.font = '700 18px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.strokeText('!', centerX, e.y - 12);
          ctx.fillText('!', centerX, e.y - 12);
          ctx.restore();
        }
      }

      // Active Kelalawar Sonic Beam / Mana Leech Crackling MP Siphon Tether during attack state
      if (e.state === 'attack' && (e.kind === 'kelalawar' || e.kind === 'boss_bat' || e.kind === 'mana_leech')) {
        const isLeech = e.kind === 'mana_leech';
        const ex = Math.round(e.laserEndX);
        const ey = Math.round(e.laserEndY);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (isLeech) {
          // Jagged crackling cyan energy siphon tether with dark outer sheath & siphon ticks
          const dx = ex - centerX;
          const dy = ey - centerY;
          const len = Math.max(1, Math.hypot(dx, dy));
          const nx = -dy / len;
          const ny = dx / len;
          const segs = 6;
          ctx.globalCompositeOperation = 'source-over';
          ctx.strokeStyle = '#071B2E';
          ctx.lineWidth = 11;
          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          for (let s = 1; s < segs; s++) {
            const t = s / segs;
            const jag = Math.sin(this.ambientTime * 34 + s * 2.4) * 11;
            ctx.lineTo(centerX + dx * t + nx * jag, centerY + dy * t + ny * jag);
          }
          ctx.lineTo(ex, ey);
          ctx.stroke();

          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.62)';
          ctx.lineWidth = 8;
          ctx.stroke();

          ctx.strokeStyle = '#E0F2FE';
          ctx.lineWidth = 2.6;
          ctx.stroke();

          // Moving MP drain motes flowing toward Mana Leech
          for (let m = 0; m < 3; m++) {
            const mt = ((1 - ((this.ambientTime * 2.4 + m * 0.33) % 1)));
            const jagM = Math.sin(this.ambientTime * 34 + mt * segs * 2.4) * 9;
            ctx.fillStyle = '#BAE6FD';
            ctx.fillRect(
              Math.round(centerX + dx * mt + nx * jagM - 2.5),
              Math.round(centerY + dy * mt + ny * jagM - 2.5),
              5,
              5
            );
          }

          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(ex, ey, 16, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.globalCompositeOperation = 'source-over';
          ctx.strokeStyle = '#19050B';
          ctx.lineWidth = e.kind === 'boss_bat' ? 22 : 16;
          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          ctx.lineTo(ex, ey);
          ctx.stroke();

          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.56)';
          ctx.lineWidth = e.kind === 'boss_bat' ? 16 : 11;
          ctx.stroke();

          ctx.strokeStyle = '#F43F5E';
          ctx.lineWidth = e.kind === 'boss_bat' ? 9 : 6;
          ctx.stroke();

          ctx.strokeStyle = '#FFF1F2';
          ctx.lineWidth = e.kind === 'boss_bat' ? 3.5 : 2.4;
          ctx.stroke();
        }

        // Origin 4-point muzzle star flare
        const fSize = e.kind === 'boss_bat' ? 16 : 11;
        ctx.fillStyle = isLeech ? '#E0F2FE' : '#FFF1F2';
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - fSize);
        ctx.lineTo(centerX + 3.5, centerY - 3.5);
        ctx.lineTo(centerX + fSize, centerY);
        ctx.lineTo(centerX + 3.5, centerY + 3.5);
        ctx.lineTo(centerX, centerY + fSize);
        ctx.lineTo(centerX - 3.5, centerY + 3.5);
        ctx.lineTo(centerX - fSize, centerY);
        ctx.lineTo(centerX - 3.5, centerY - 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      if (e.kind !== 'boss' && e.state !== 'ko' && e.hp < e.maxHp) {
        const bw = 42;
        const bx = Math.round(centerX - bw * 0.5);
        const by = Math.round(e.y - 10);
        ctx.fillStyle = '#09090E';
        ctx.fillRect(bx - 1, by - 1, bw + 2, 6);
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(bx, by, Math.round((e.hp / e.maxHp) * bw), 4);
      }
    }

    // 10. Player Sprite
    this.renderPlayerSprite(ctx);

    // 11. Projectiles
    this.renderProjectiles(ctx, viewLeft, viewRight);

    // 11b. Distinct Skill Silhouettes & Active Boomerangs
    this.skillVfx.render(ctx, viewLeft, viewRight);
    this.renderBoomerangs(ctx, viewLeft, viewRight);

    // 12. Pooled Slash Arcs, Pixel Particles & Floating Combat Text
    this.pool.render(ctx, viewLeft, viewRight);

    // 13. World-space Interaction Prompt
    const near = this.getNearInteractable();
    if (near) {
      const iKey = formatKeyCodeLabel(this.save.keybindings.interact);
      const isEn = this.save.language === 'en';
      let targetX = this.portalX;
      let label = `[${iKey}] ${isEn ? 'Enter Portal' : 'Masuk Portal'}`;
      let borderCol = '#C084FC';
      let promptY = this.portalY - Math.round(182 * this.portalScale);

      if (near === 'cat_merchant' && this.catMerchant) {
        targetX = this.catMerchant.x;
        label = `[${iKey}] ${isEn ? 'White Cat Shop' : 'Toko Kucing Putih'}`;
        borderCol = '#E2E8F0';
        promptY = this.catMerchant.y - 144;
      } else if (near === 'chest') {
        targetX = this.chestX;
        label = `[${iKey}] ${isEn ? 'Open Boss Chest' : 'Buka Peti Boss'}`;
        borderCol = '#FACC15';
        promptY = this.chestY - 84;
      } else if (near === 'tomb') {
        targetX = this.tomb.x;
        label = `[${iKey}] ${isEn ? 'Inspect Skill Tomb' : 'Periksa Makam Skill'}`;
        borderCol = '#A855F7';
        promptY = this.tomb.y - 118;
      } else if (near === 'supply') {
        const pcx = this.px + this.pw * 0.5;
        const pby = this.py + this.ph;
        const sc = this.supplyChests.find(
          (item) => !item.opened && Math.abs(pcx - item.x) < 72 && Math.abs(pby - item.y) < 55
        );
        targetX = sc ? sc.x : pcx;
        label = `[${iKey}] ${isEn ? 'Open Supply Chest' : 'Buka Peti Oranye'}`;
        borderCol = '#FB923C';
        promptY = (sc ? sc.y : pby) - 88;
      }

      this.drawWorldPrompt(ctx, targetX, promptY, label, borderCol);
      }
    } catch (err) {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (now - this.loopErrorLoggedAt > 2000) {
        this.loopErrorLoggedAt = now;
        console.error('[DungeonEngine.render] Frame render error recovered:', err);
      }
    } finally {
      ctx.restore();
      ctx.setTransform(dprX, 0, 0, dprY, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.setLineDash([]);
      if (this.mode === 'lobby') {
        const transitionAlpha = this.getLobbyTransitionAlpha();
        if (Number.isFinite(transitionAlpha) && transitionAlpha > 0.005) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, transitionAlpha));
          ctx.fillStyle = '#000000';
          ctx.fillRect(0, 0, safeViewW, safeViewH);
          ctx.restore();
        }
      }
    }
  }

  private renderBoomerangs(
    ctx: CanvasRenderingContext2D,
    viewLeft = -Infinity,
    viewRight = Infinity
  ): void {
    const cullLeft = viewLeft - 48;
    const cullRight = viewRight + 48;
    for (let i = 0; i < this.activeBoomerangs.length; i++) {
      const b = this.activeBoomerangs[i];
      if (!b.active) continue;
      if (b.x < cullLeft || b.x > cullRight) continue;
      ctx.save();
      ctx.translate(Math.round(b.x), Math.round(b.y));
      ctx.rotate(b.spin);
      ctx.fillStyle = '#0D061A';
      ctx.beginPath();
      ctx.arc(0, 0, 24, -1.4, 1.4);
      ctx.arc(-8, 0, 15, 1.4, -1.4, true);
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(2, 0, 22, -1.3, 1.3);
      ctx.arc(-6, 0, 15, 1.3, -1.3, true);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = b.coreColor;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    }
  }

  private renderPlayerHazards(
    ctx: CanvasRenderingContext2D,
    viewLeft = -Infinity,
    viewRight = Infinity
  ): void {
    for (let i = 0; i < this.playerHazards.length; i++) {
      const h = this.playerHazards[i];
      if (!h.active) continue;
      if (h.x + h.radius < viewLeft || h.x - h.radius > viewRight) continue;
      const vfxScale = getSubSkillVfxScale(h.skillLevel ?? 1);
      ctx.save();
      if (h.kind === 'fire_trap') {
        const pulse = 0.78 + Math.sin(this.ambientTime * 10) * 0.22;
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(1, (vfxScale.auraAlpha + 0.52) * pulse);
        safeDrawImage(
          ctx,
          this.warmGlowCanvas,
          Math.round(h.x - h.radius),
          Math.round(h.y - 4 - h.radius),
          h.radius * 2,
          h.radius * 2
        );
        ctx.globalAlpha = 1;

        ctx.strokeStyle = '#F97316';
        ctx.lineWidth = 2 + (h.skillLevel ?? 1) * 0.4;
        ctx.beginPath();
        ctx.ellipse(Math.round(h.x), Math.round(h.y - 3), h.radius * 0.78, 10 + (h.skillLevel ?? 1) * 1.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (h.kind === 'poison_cloud') {
        const alpha = Math.min(1, h.life / 1.0);
        ctx.globalAlpha = alpha * Math.min(1, vfxScale.auraAlpha + 0.45);
        safeDrawImage(
          ctx,
          this.venomGlowCanvas,
          Math.round(h.x - h.radius),
          Math.round(h.y - 26 - h.radius),
          h.radius * 2,
          h.radius * 2
        );
      }
      ctx.restore();
    }
  }

  private renderEnemyElementalShaders(
    ctx: CanvasRenderingContext2D,
    e: EnemyEntity,
    cx: number,
    cy: number
  ): void {
    if (e.burnTimer <= 0 && e.freezeTimer <= 0 && e.poisonTimer <= 0) return;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const maxDim = Math.max(e.w, e.h);

    if (e.burnTimer > 0) {
      ctx.globalAlpha = 0.85;
      const r = maxDim * 0.72;
      safeDrawImage(ctx, this.warmGlowCanvas, Math.round(cx - r), Math.round(cy - r), r * 2, r * 2);
    }

    if (e.poisonTimer > 0) {
      ctx.globalAlpha = 0.82;
      const r = maxDim * 0.68;
      safeDrawImage(ctx, this.venomGlowCanvas, Math.round(cx - r), Math.round(cy - r), r * 2, r * 2);
    }

    if (e.freezeTimer > 0) {
      ctx.globalAlpha = 0.88;
      const r = maxDim * 0.7;
      safeDrawImage(ctx, this.frostGlowCanvas, Math.round(cx - r), Math.round(cy - r), r * 2, r * 2);
      ctx.globalAlpha = 1;

      // Crystalline ice prism overlay around frozen target
      ctx.strokeStyle = '#BAE6FD';
      ctx.lineWidth = 2;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.beginPath();
      ctx.moveTo(cx, Math.round(e.y - 6));
      ctx.lineTo(Math.round(e.x + e.w + 6), cy);
      ctx.lineTo(cx, Math.round(e.y + e.h + 4));
      ctx.lineTo(Math.round(e.x - 6), cy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  private renderLobbyWorld(ctx: CanvasRenderingContext2D): void {
    const props = this.getLobbyProps();
    const pFrame: 0 | 1 = Math.floor(this.ambientTime * 5) % 2 === 0 ? 0 : 1;
    const nearKind = this.getNearLobbyObject();
    const viewLeft = Math.round(this.camX) - 160;
    const viewRight = Math.round(this.camX) + this.visibleWorldW + 160;

    const statueSprite = getGachaStatueSprite(pFrame);
    const statueW = statueSprite.width;
    const statueH = statueSprite.height;

    for (let i = 0; i < props.length; i++) {
      const prop = props[i];
      if (prop.x < viewLeft || prop.x > viewRight) continue;
      // Crisp floor contact shadow right along ground baseline so bases anchor cleanly
      const shadowHalfW =
        prop.kind === 'gacha_statue'
          ? Math.round(statueW * 0.42)
          : prop.kind === 'temple_exit' ||
              prop.kind === 'stage_portal' ||
              prop.kind === 'enchant_portal' ||
              prop.kind === 'return_portal' ||
              prop.kind === 'kingdom_portal' ||
              prop.kind === 'return_cliff_portal'
            ? 46
            : prop.kind === 'weapon_shop'
              ? 40
              : prop.kind === 'enchant_altar'
                ? 42
                : 28;
      ctx.save();
      ctx.fillStyle = 'rgba(4, 4, 10, 0.62)';
      ctx.beginPath();
      ctx.ellipse(Math.round(prop.x), prop.y + 2, shadowHalfW, prop.kind === 'gacha_statue' ? 7 : 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (prop.kind === 'gacha_statue') {
        // Soft divine sanctuary light bloom behind the Lady Justice statue
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const divinePulse = 0.92 + Math.sin(this.ambientTime * 2.4) * 0.08;
        const r = 134 * divinePulse;
        safeDrawImage(ctx, this.divineGlowCanvas, Math.round(prop.x - r), Math.round(prop.y - statueH * 0.62 - r), r * 2, r * 2);
        ctx.restore();

        if (statueW > 0 && statueH > 0) {
          safeDrawImage(
            ctx,
            statueSprite,
            Math.round(prop.x - statueW * 0.5),
            prop.y - statueH,
            statueW,
            statueH
          );
        }
      } else if (prop.kind === 'weapon_shop') {
        const spr = getWeaponNpcSprite(pFrame);
        ctx.save();
        ctx.translate(Math.round(prop.x), prop.y);
        if (prop.facing === -1) {
          ctx.scale(-1, 1);
        }
        safeDrawImage(ctx, spr, -46, -118, 92, 118);
        ctx.restore();
      } else if (prop.kind === 'stage_portal' || prop.kind === 'return_portal') {
        const spr = getPortalSprite(pFrame);
        safeDrawImage(ctx, spr, Math.round(prop.x - 52), prop.y - 152, 104, 152);
        this.renderStagePortalAura(
          ctx,
          prop.x,
          prop.y - 72,
          prop.kind === 'stage_portal' ? 'stage' : 'enchant'
        );
      } else if (prop.kind === 'enchant_portal') {
        const spr = getEnchantPortalSprite(pFrame);
        safeDrawImage(ctx, spr, Math.round(prop.x - 52), prop.y - 152, 104, 152);
        this.renderStagePortalAura(ctx, prop.x, prop.y - 72, 'enchant');
      } else if (prop.kind === 'kingdom_portal' || prop.kind === 'return_cliff_portal') {
        const spr = getWhiteCloudPortalSprite(pFrame);
        this.renderWhiteCloudPortalAura(ctx, prop.x, prop.y - 72);
        safeDrawImage(ctx, spr, Math.round(prop.x - 68), prop.y - 140, 136, 144);
      } else if (prop.kind === 'enchant_altar') {
        const spr = getEnchantAltarSprite(pFrame);
        safeDrawImage(ctx, spr, Math.round(prop.x - 44), prop.y - 96, 88, 96);
      } else if (prop.kind === 'training_dummy') {
        const spr = getTrainingDummySprite(this.dummyHitTimer > 0);
        safeDrawImage(ctx, spr, Math.round(prop.x - 32), prop.y - 96, 64, 96);
        if (this.save.selectedCharacter === 'ren') {
          drawWeaknessSightReticle(ctx, prop.x, prop.y - 52, this.ambientTime, false);
        }
      }

      ctx.save();
      ctx.font = '700 12px system-ui, -apple-system, "Segoe UI", sans-serif';
      const labelY =
        prop.kind === 'gacha_statue'
          ? prop.y - statueH - 12
          : prop.kind === 'temple_exit'
            ? prop.y - 178
            : prop.kind === 'kingdom_portal' || prop.kind === 'return_cliff_portal'
              ? prop.y - 148
              : prop.kind === 'stage_portal' || prop.kind === 'enchant_portal' || prop.kind === 'return_portal'
                ? prop.y - 170
                : prop.kind === 'weapon_shop'
                  ? prop.y - 134
                  : prop.kind === 'enchant_altar'
                    ? prop.y - 114
                    : prop.y - 114;
      const w = this.getMeasuredTextWidth(ctx, `lobby:${prop.label}`, prop.label) + 20;
      ctx.fillStyle = 'rgba(11, 10, 18, 0.86)';
      ctx.fillRect(Math.round(prop.x - w * 0.5), labelY - 12, Math.round(w), 22);
      ctx.strokeStyle = prop.accent;
      ctx.lineWidth = nearKind === prop.kind ? 2 : 1;
      ctx.strokeRect(Math.round(prop.x - w * 0.5), labelY - 12, Math.round(w), 22);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#F8FAFC';
      ctx.fillText(prop.label, Math.round(prop.x), labelY - 1);
      ctx.restore();
    }

    this.renderPlayerHazards(ctx, viewLeft, viewRight);
    this.renderDashAfterimages(ctx);
    this.renderPlayerSprite(ctx);
    this.renderProjectiles(ctx, viewLeft, viewRight);
    this.skillVfx.render(ctx, viewLeft, viewRight);
    this.renderBoomerangs(ctx, viewLeft, viewRight);
    this.pool.render(ctx, viewLeft, viewRight);

    if (nearKind) {
      let prop: LobbyProp | undefined;
      for (let i = 0; i < props.length; i++) {
        if (props[i].kind === nearKind) {
          prop = props[i];
          break;
        }
      }
      if (prop) {
        const iKey = formatKeyCodeLabel(this.save.keybindings.interact);
        const isEn = this.save.language === 'en';
        const actionLabel =
          nearKind === 'temple_exit'
            ? `[${iKey}] ${isEn ? '<- Leave Temple' : '<- Keluar Kuil'}`
            : nearKind === 'gacha_statue'
              ? `[${iKey}] ${isEn ? 'Open Gacha' : 'Buka Gacha'}`
              : nearKind === 'weapon_shop'
                ? `[${iKey}] ${isEn ? 'Weapon Shop' : 'Toko Senjata'}`
                : nearKind === 'stage_portal'
                  ? `[${iKey}] ${isEn ? 'Select Stage' : 'Pilih Stage'}`
                  : nearKind === 'enchant_portal'
                    ? `[${iKey}] ${isEn ? 'Enchant Room ->' : 'Ruang Enchant ->'}`
                    : nearKind === 'return_portal'
                      ? `[${iKey}] ${isEn ? '<- Main Lobby' : '<- Lobi Utama'}`
                      : nearKind === 'kingdom_portal'
                        ? `[${iKey}] ${isEn ? 'Enter Kingdom City' : 'Masuk Kota Kerajaan'}`
                        : nearKind === 'return_cliff_portal'
                          ? `[${iKey}] ${isEn ? '<- Crescent Cliff' : '<- Tebing Bulan Sabit'}`
                          : `[${iKey}] ${isEn ? 'Enchant Altar' : 'Altar Enchant'}`;
        const promptY =
          nearKind === 'gacha_statue'
            ? prop.y - statueH - 52
            : nearKind === 'temple_exit'
              ? prop.y - 220
              : nearKind === 'kingdom_portal' || nearKind === 'return_cliff_portal'
                ? prop.y - 190
                : nearKind === 'stage_portal' || nearKind === 'enchant_portal' || nearKind === 'return_portal'
                  ? prop.y - 212
                  : prop.y - 178;
        this.drawWorldPrompt(ctx, prop.x, promptY, actionLabel, prop.accent);
      }
    }
  }

  private drawWorldPrompt(
    ctx: CanvasRenderingContext2D,
    targetX: number,
    promptY: number,
    label: string,
    borderCol: string
  ): void {
    ctx.save();
    ctx.font = '700 12px system-ui, -apple-system, "Segoe UI", sans-serif';
    const w = this.getMeasuredTextWidth(ctx, `prompt:${label}`, label) + 20;
    ctx.fillStyle = 'rgba(13, 12, 20, 0.92)';
    ctx.fillRect(Math.round(targetX - w * 0.5), promptY, Math.round(w), 26);
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(Math.round(targetX - w * 0.5), promptY, Math.round(w), 26);
    ctx.fillStyle = '#F8FAFC';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, Math.round(targetX), promptY + 13);
    ctx.restore();
  }

  private renderDashAfterimages(ctx: CanvasRenderingContext2D): void {
    const isLuna = this.save.selectedCharacter === 'luna';
    const isLyra = this.save.selectedCharacter === 'lyra';
    const isWitch = this.save.selectedCharacter === 'witch';
    const isLyria = this.save.selectedCharacter === 'lyria';
    const isRen = this.save.selectedCharacter === 'ren';
    const lunaWpn = this.save.lunaWeapon?.style ?? 'umbral_crescent_scythe';
    const lyraWpn = this.save.lyraWeapon?.style ?? 'iron_knuckle';
    const witchWpn = this.save.witchWeapon?.style ?? 'raven_gnarled_staff';
    const lyriaWpn = this.save.lyriaWeapon?.style ?? 'abyssal_codex';
    const renWpn = this.save.renWeapon?.style ?? 'ember_obsidian_katana';
    for (let i = 0; i < this.pool.afterimages.length; i++) {
      const img = this.pool.afterimages[i];
      if (!img.active) continue;
      const imgFrame = (img.frame || 'dash') as VelveraAnimFrame;
      const spr = isLuna
        ? getLunaSprite(imgFrame, lunaWpn, false)
        : isWitch
          ? getWitchSprite(imgFrame, witchWpn, false)
          : isLyra
            ? getLyraSprite(imgFrame, this.auraOverdriveTimer > 0, false, lyraWpn)
            : isLyria
              ? getLyriaSprite(imgFrame, lyriaWpn, false)
              : isRen
                ? getRenSprite(imgFrame, renWpn, false, this.save.renSkin ?? 'default')
                : getVelveraSprite(imgFrame, this.save.weapon.style, this.save.weapon.aura, false);
      ctx.save();
      ctx.globalAlpha = (img.life / img.maxLife) * 0.45;
      ctx.translate(Math.round(img.x + this.pw * 0.5), Math.round(img.y + this.ph));
      ctx.scale(img.facing, 1);
      if (isLuna || isWitch || isLyra || isLyria || isRen) {
        safeDrawImage(ctx, spr, -72, -116, 144, 120);
      } else {
        safeDrawImage(ctx, spr, -68, -110, 136, 113);
      }
      ctx.restore();
    }
  }

  private renderStagePortalAura(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    variant: 'stage' | 'enchant'
  ): void {
    const t = this.ambientTime;
    const isStage = variant === 'stage';
    const primary = isStage ? '#C084FC' : '#38BDF8';
    const secondary = isStage ? '#F43F5E' : '#818CF8';
    const core = isStage ? '#F5D0FE' : '#E0F2FE';

    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));
    ctx.globalCompositeOperation = 'lighter';

    // Subtle pulsing portal core energy halo (cached glow sprite, zero per-frame gradient)
    const pulse = 0.88 + Math.sin(t * 4.2) * 0.12;
    const glowRx = (isStage ? 58 : 48) * pulse;
    const glowRy = (isStage ? 74 : 62) * pulse;
    ctx.globalAlpha = isStage ? 0.56 : 0.48;
    safeDrawImage(
      ctx,
      isStage ? this.violetGlowCanvas : this.arcaneGlowCanvas,
      -glowRx,
      -glowRy,
      glowRx * 2,
      glowRy * 2
    );
    ctx.globalAlpha = 1;

    // Subtle counter-rotating dashed vortex bands
    for (let ring = 0; ring < 2; ring++) {
      const rx = ring === 0 ? (isStage ? 27 : 22) : (isStage ? 18 : 14);
      const ry = ring === 0 ? (isStage ? 50 : 42) : (isStage ? 34 : 28);
      ctx.save();
      ctx.rotate(Math.sin(t * 1.4 + ring) * 0.12);
      ctx.strokeStyle = ring === 0 ? primary : secondary;
      ctx.globalAlpha = isStage ? 0.5 : 0.34;
      ctx.lineWidth = ring === 0 ? 1.8 : 1.4;
      ctx.setLineDash([8, 9]);
      ctx.lineDashOffset = (ring === 0 ? -1 : 1) * t * 34;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.setLineDash([]);

    // Swirling dark-fantasy pixel motes orbiting into the aperture
    const moteCount = isStage ? 12 : 7;
    for (let i = 0; i < moteCount; i++) {
      const phase = ((t * (isStage ? 1.55 : 1.15) + i / moteCount) % 1);
      const spiralR = (1 - phase * 0.78) * (isStage ? 1.15 : 0.95);
      const ang = t * (i % 2 === 0 ? 2.8 : 2.1) + i * ((Math.PI * 2) / moteCount);
      const mx = Math.cos(ang) * 28 * spiralR;
      const my = Math.sin(ang) * 50 * spiralR - phase * 6;
      const alpha = Math.sin(phase * Math.PI) * (isStage ? 0.92 : 0.65);
      const size = i % 3 === 0 ? 3.5 : 2.5;
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = i % 4 === 0 ? secondary : i % 2 === 0 ? core : primary;
      ctx.fillRect(Math.round(mx - size * 0.5), Math.round(my - size * 0.5), size, size);
    }

    ctx.restore();
  }

  private renderWhiteCloudPortalAura(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number
  ): void {
    const t = this.ambientTime;
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));
    ctx.globalCompositeOperation = 'lighter';

    // Luminous white outer halo using cached offscreen white glow
    const pulse = 0.9 + Math.sin(t * 3.1) * 0.1;
    const glowR = 86 * pulse;
    ctx.globalAlpha = 0.72;
    safeDrawImage(ctx, this.whiteGlowCanvas, -glowR, -glowR, glowR * 2, glowR * 2);

    // Subtle circular light ring & orbiting white/ivory cloud wisps
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.62;
    ctx.setLineDash([12, 10]);
    ctx.lineDashOffset = -t * 28;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < 8; i++) {
      const ang = t * (i % 2 === 0 ? 1.15 : -0.85) + i * ((Math.PI * 2) / 8);
      const dist = 42 + Math.sin(t * 2.2 + i) * 6;
      const wx = Math.cos(ang) * dist;
      const wy = Math.sin(ang) * dist;
      ctx.globalAlpha = 0.52 + 0.35 * Math.sin(t * 3.4 + i);
      ctx.fillStyle = i % 3 === 0 ? '#FEF9C3' : '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(wx, wy, 7, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private renderPlayerSprite(ctx: CanvasRenderingContext2D): void {
    const isLuna = this.save.selectedCharacter === 'luna';
    const isLyra = this.save.selectedCharacter === 'lyra';
    const isWitch = this.save.selectedCharacter === 'witch';
    const isLyria = this.save.selectedCharacter === 'lyria';
    const isRen = this.save.selectedCharacter === 'ren';
    const lunaWpn = this.save.lunaWeapon?.style ?? 'umbral_crescent_scythe';
    const lyraWpn = this.save.lyraWeapon?.style ?? 'iron_knuckle';
    const witchWpn = this.save.witchWeapon?.style ?? 'raven_gnarled_staff';
    const lyriaWpn = this.save.lyriaWeapon?.style ?? 'abyssal_codex';
    const renWpn = this.save.renWeapon?.style ?? 'ember_obsidian_katana';
    // Only blink gently while alive & actively playing right after taking non-lethal damage;
    // never flash white on skill cast, dash, or gameover!
    const hurtBlink =
      this.mode === 'playing' &&
      this.hurtBlinkTimer > 0 &&
      Math.floor(this.ambientTime * 16) % 2 !== 0;
    const showHurtTint = this.mode === 'playing' && this.playerHitFlash > 0;

    let frame: VelveraAnimFrame = Math.floor(this.ambientTime * 2) % 2 === 0 ? 'idle0' : 'idle1';
    let vanishAlpha = 1;
    let blinkRenderFootX: number | null = null;
    let hideShadowDuringBlink = false;
    let renderFacing: 1 | -1 = this.facing;
    if (this.demonStepTimer > 0) {
      // Velvera Demon Step: compact 30 FPS stride keyframes
      const strideSeq: readonly VelveraAnimFrame[] = ['run4', 'run9', 'run13', 'run18', 'run22'];
      const strideIdx = Math.floor(this.velveraRunDist / 18) % strideSeq.length;
      frame = strideSeq[strideIdx];
    } else if (this.dashTimer > 0) {
      if (isRen) {
        frame = 'slash1';
        vanishAlpha = this.dashTimer > 0.08 ? 0.14 : 0.92;
      } else if (isLuna) {
        frame = 'slash_seq_2';
      } else if (isLyra) {
        frame = 'run4';
      } else if (isWitch || isLyria) {
        frame = 'cast';
      } else {
        frame = this.dashTimer > 0.08 ? 'run11' : 'run15';
      }
    } else if (this.slashTimer > 0) {
      const p = Math.max(0, Math.min(0.999, 1 - this.slashTimer / Math.max(0.01, this.slashMaxTimer)));
      if (isRen) {
        frame = resolveRenBasicAtk8Frame(p);
      } else {
        const seq = Math.min(9, Math.floor(p * 10));
        frame = `slash_seq_${seq}` as VelveraAnimFrame;
      }
    } else if (this.skillAnim) {
      const p = Math.max(0, Math.min(0.999, 1 - this.skillAnim.timer / Math.max(0.01, this.skillAnim.duration)));
      if (this.skillAnim.style === 'demon_sprint') {
        const strideSeq: readonly VelveraAnimFrame[] = ['run4', 'run9', 'run13', 'run18', 'run22'];
        frame = p < 0.72 ? strideSeq[Math.floor(this.velveraRunDist / 18) % strideSeq.length] : 'slash_seq_5';
      } else if (this.skillAnim.style === 'instant_blink') {
        // Sequential 8-frame Ren Blink cycle aligned across origin -> streak -> smoke vanish -> destination
        frame = resolveRenBlink8Frame(p);
        renderFacing = this.renBlinkFacing;
        const liveFootX = Math.round(this.px + this.pw * 0.5);
        blinkRenderFootX = Math.round(
          computeRenBlink8VisualX(this.renBlinkStartX, liveFootX, p)
        );
        hideShadowDuringBlink = p >= 0.48 && p < 0.63;
      } else if (this.skillAnim.style === 'reaper_rush') {
        frame =
          p < 0.38
            ? 'slash_seq_2'
            : (`slash_seq_${Math.min(9, 3 + Math.floor(((p - 0.38) / 0.62) * 7))}` as VelveraAnimFrame);
      } else if (this.skillAnim.style === 'chi_dash') {
        frame =
          p < 0.45
            ? (Math.floor(p * 12) % 2 === 0 ? 'run4' : 'run6')
            : (`slash_seq_${Math.min(9, 2 + Math.floor(((p - 0.45) / 0.55) * 8))}` as VelveraAnimFrame);
      } else if (this.skillAnim.style === 'mage_blink') {
        if (p < 0.18) vanishAlpha = 0.2;
        frame = p < 0.55 ? 'cast' : (`slash_seq_${Math.min(8, 3 + Math.floor(((p - 0.55) / 0.45) * 6))}` as VelveraAnimFrame);
      } else if (this.skillAnim.style === 'astral_glide') {
        frame = p < 0.48 ? 'cast' : (`slash_seq_${Math.min(8, 2 + Math.floor(((p - 0.48) / 0.52) * 7))}` as VelveraAnimFrame);
      } else if (this.skillAnim.style === 'dash') {
        frame =
          p < 0.42
            ? 'slash1'
            : (`slash_seq_${Math.min(9, 2 + Math.floor(((p - 0.42) / 0.58) * 8))}` as VelveraAnimFrame);
      } else if (this.skillAnim.style === 'channel') {
        frame =
          p < 0.4
            ? 'cast'
            : p < 0.85
              ? (`slash_seq_${Math.min(7, 2 + Math.floor(((p - 0.4) / 0.45) * 6))}` as VelveraAnimFrame)
              : 'idle0';
      } else if (this.skillAnim.style === 'leap') {
        frame = p < 0.2 ? 'cast' : p < 0.55 ? 'jump' : (`slash_seq_${Math.min(9, Math.floor(p * 10))}` as VelveraAnimFrame);
      } else {
        frame = `slash_seq_${Math.min(9, Math.floor(Math.max(0, p) * 10))}` as VelveraAnimFrame;
      }
    } else if (!this.grounded) {
      frame = this.pvy > 40 ? 'fall' : 'jump';
    } else if (Math.abs(this.pvx) > 12) {
      if (this.save.selectedCharacter === 'velvera') {
        frame = resolveVelveraCompactRunFrame(this.velveraRunDist);
      } else if (this.save.selectedCharacter === 'ren') {
        frame = resolveRenCompactRunFrame(this.heroRunDist);
      } else {
        const step = Math.floor(this.heroRunDist / HERO_RUN_STRIDE_PX) % 8;
        frame = `run${step}` as VelveraAnimFrame;
      }
    }

    const pSpr = isLuna
      ? getLunaSprite(frame, lunaWpn, showHurtTint)
      : isWitch
        ? getWitchSprite(frame, witchWpn, showHurtTint)
        : isLyra
          ? getLyraSprite(frame, this.auraOverdriveTimer > 0, showHurtTint, lyraWpn)
          : isLyria
            ? getLyriaSprite(frame, lyriaWpn, showHurtTint)
            : isRen
              ? getRenSprite(frame, renWpn, showHurtTint, this.save.renSkin ?? 'default')
              : getVelveraSprite(
                  frame,
                  this.save.weapon.style,
                  this.save.weapon.aura,
                  showHurtTint
                );
    ctx.save();
    if (hurtBlink || vanishAlpha < 0.99) {
      ctx.globalAlpha = (hurtBlink ? 0.65 : 1) * vanishAlpha;
    }
    const baseFootX = safeFinite(
      blinkRenderFootX ?? Math.round(safeFinite(this.px, 240) + this.pw * 0.5),
      260
    );
    const baseFootY = safeFinite(Math.round(safeFinite(this.py, LOBBY_GROUND_Y - this.ph) + this.ph), LOBBY_GROUND_Y);
    if (this.grounded && !hideShadowDuringBlink) {
      ctx.save();
      ctx.fillStyle = 'rgba(4, 4, 10, 0.58)';
      ctx.beginPath();
      ctx.ellipse(baseFootX, baseFootY + 1, 20, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    const safeFloatY = safeFinite(this.renderFloatY, 0);
    const safeSquashX = safeFinite(this.squashX, 1) || 1;
    const safeSquashY = safeFinite(this.squashY, 1) || 1;
    const safeBodyTilt = safeFinite(this.renderBodyTilt, 0);
    ctx.translate(baseFootX, Math.round(baseFootY + safeFloatY));
    ctx.scale(renderFacing * safeSquashX, safeSquashY);
    if (Math.abs(safeBodyTilt) > 0.002) {
      ctx.rotate(safeBodyTilt);
    }
    if (this.auraOverdriveTimer > 0) {
      // Persistent martial flame aura & orbiting chi sparks tinted by active gauntlet skin
      const wVfx = getWeaponSkillVfxPalette(this.save);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 0.85 + Math.sin(this.ambientTime * 14) * 0.15;
      const r = 56 * pulse;
      ctx.globalAlpha = 0.72;
      safeDrawImage(ctx, this.warmGlowCanvas, -r, -48 - r, r * 2, r * 2);
      ctx.globalAlpha = 1;

      for (let s = 0; s < 2; s++) {
        const ang = this.ambientTime * 7 + s * Math.PI;
        const sx = Math.cos(ang) * 34;
        const sy = -48 + Math.sin(ang) * 18;
        ctx.fillStyle = s === 0 ? wVfx.core : wVfx.primary;
        ctx.beginPath();
        ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    const spriteReady = Boolean(getDrawSourceSize(pSpr));
    if (isLuna) {
      if (this.darkCloakTimer > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const cloakPulse = 0.82 + Math.sin(this.ambientTime * 10) * 0.18;
        const cr = 60 * cloakPulse;
        ctx.globalAlpha = 0.7;
        safeDrawImage(ctx, this.crimsonGlowCanvas, -cr, -48 - cr, cr * 2, cr * 2);
        ctx.strokeStyle = '#F43F5E';
        ctx.globalAlpha = 0.62 * cloakPulse;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -48, 44, -2.5, 0.6);
        ctx.stroke();
        ctx.restore();
      }
      if (!spriteReady || !safeDrawImage(ctx, pSpr, -72, -116, 144, 120)) {
        this.drawHeroFallbackSilhouette(ctx, 'luna', 'default');
      }
      if (this.lunaCastFx) {
        this.renderLunaCastOverlay(ctx);
      }
    } else if (isWitch || isLyra || isLyria || isRen) {
      if (!spriteReady || !safeDrawImage(ctx, pSpr, -72, -116, 144, 120)) {
        this.drawHeroFallbackSilhouette(ctx, this.save.selectedCharacter, this.save.renSkin ?? 'default');
      }
    } else {
      if (!spriteReady || !safeDrawImage(ctx, pSpr, -68, -110, 136, 113)) {
        this.drawHeroFallbackSilhouette(ctx, 'velvera', 'default');
      }
    }
    if (this.abyssalShieldTimer > 0 || this.runicShieldHp > 0) {
      // Shaped multi-layered rune shield halo (Velvera Abyssal Shield, Seraphina Arcane Shield, Lyria Divine/Runic Shielding, Lyra Iron Will)
      const wVfx = getWeaponSkillVfxPalette(this.save);
      const shieldPrimary = this.abyssalShieldTimer > 0 ? wVfx.primary : '#A78BFA';
      const shieldCore = this.abyssalShieldTimer > 0 ? wVfx.core : '#38BDF8';
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 0.84 + Math.sin(this.ambientTime * 11) * 0.16;
      ctx.strokeStyle = shieldPrimary;
      ctx.globalAlpha = 0.62 * pulse;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, -52, 42 * pulse, 54 * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = shieldCore;
      ctx.globalAlpha = 0.42 * pulse;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -104);
      ctx.lineTo(36, -68);
      ctx.lineTo(28, -14);
      ctx.lineTo(0, 2);
      ctx.lineTo(-28, -14);
      ctx.lineTo(-36, -68);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawHeroFallbackSilhouette(
    ctx: CanvasRenderingContext2D,
    charId: CharacterId,
    renSkin: 'default' | 'crimson_ronin' | 'astral' | 'wraith'
  ): void {
    const bodyCol =
      charId === 'ren'
        ? renSkin === 'crimson_ronin'
          ? '#7F1D1D'
          : renSkin === 'astral'
            ? '#1E3A8A'
            : renSkin === 'wraith'
              ? '#E7E5E4'
              : '#18181B'
        : charId === 'luna'
          ? '#1E1B4B'
          : charId === 'witch'
            ? '#4C1D95'
            : charId === 'lyria'
              ? '#1E3A8A'
              : charId === 'lyra'
                ? '#7C2D12'
                : '#2E1065';
    const trimCol =
      charId === 'ren'
        ? renSkin === 'crimson_ronin'
          ? '#EF4444'
          : renSkin === 'astral'
            ? '#38BDF8'
            : renSkin === 'wraith'
              ? '#FACC15'
              : '#F59E0B'
        : charId === 'lyra'
          ? '#F97316'
          : charId === 'lyria'
            ? '#38BDF8'
            : '#C084FC';
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.ellipse(0, -34, 17, 29, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F5DFD7';
    ctx.beginPath();
    ctx.arc(0, -70, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = charId === 'velvera' ? '#E2E8F0' : '#0F172A';
    ctx.beginPath();
    ctx.ellipse(0, -76, 12, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    if (charId === 'ren') {
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(-8, -81, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-10, -42);
    ctx.lineTo(24, -56);
    ctx.stroke();
  }

  private renderLunaCastOverlay(ctx: CanvasRenderingContext2D): void {
    const fx = this.lunaCastFx;
    if (!fx) return;
    const wVfx = getWeaponSkillVfxPalette(this.save);
    const alpha = Math.max(0, Math.min(1, fx.timer / Math.max(0.01, fx.maxTimer)));
    const progress = 1 - alpha;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    if (fx.kind === 'lifesteal') {
      // Crisp scythe slash glint along Luna's blade arc tinted by weapon skin
      ctx.globalAlpha = alpha * 0.9;
      ctx.strokeStyle = '#F43F5E';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(8, -50, 32 + progress * 14, -1.7, 0.9);
      ctx.stroke();

      ctx.strokeStyle = wVfx.core;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(10, -50, 25 + progress * 12, -1.5, 0.7);
      ctx.stroke();
    } else if (fx.kind === 'dash') {
      // Razor linear cleave glint across scythe edge & shoulder cloak
      ctx.globalAlpha = alpha * 0.95;
      ctx.strokeStyle = wVfx.core;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-20, -54);
      ctx.lineTo(32, -40);
      ctx.stroke();

      ctx.strokeStyle = wVfx.primary;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-24, -36);
      ctx.lineTo(24, -26);
      ctx.stroke();
    } else if (fx.kind === 'eclipse') {
      // Sharp crescent blade gleam on Luna's raised scythe edge
      ctx.globalAlpha = alpha * 0.95;
      ctx.strokeStyle = wVfx.core;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(16, -68, 18 + progress * 12, -1.45, 0.95);
      ctx.stroke();

      ctx.strokeStyle = wVfx.primary;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(16, -68, 12 + progress * 10, -1.2, 0.75);
      ctx.stroke();
    }
    ctx.restore();
  }

  private renderProjectiles(
    ctx: CanvasRenderingContext2D,
    viewLeft = -Infinity,
    viewRight = Infinity
  ): void {
    const cullLeft = viewLeft - 60;
    const cullRight = viewRight + 60;
    for (let i = 0; i < this.projectiles.length; i++) {
      const p = this.projectiles[i];
      if (!p.active) continue;
      if (p.x + p.radius < cullLeft || p.x - p.radius > cullRight) continue;
      ctx.save();
      ctx.translate(Math.round(p.x), Math.round(p.y));
      if (p.kind === 'crescent') {
        const dir = p.vx >= 0 ? 1 : -1;
        ctx.scale(dir, 1);
        ctx.fillStyle =
          p.skinTheme === 'soulfire'
            ? '#051E2E'
            : p.skinTheme === 'thundersoul'
              ? '#1C1404'
              : p.skinTheme === 'crimson_thorn'
                ? '#1F040A'
                : p.skinTheme === 'starfall'
                  ? '#071B2E'
                  : '#0B0718';
        ctx.beginPath();
        ctx.arc(-4, 0, p.radius + 3, -1.15, 1.15);
        ctx.arc(-11, 0, p.radius * 0.72, 1.15, -1.15, true);
        ctx.closePath();
        ctx.fill();

        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(-4, 0, p.radius + 1, -1.1, 1.1);
        ctx.arc(-10, 0, p.radius * 0.78, 1.1, -1.1, true);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = p.coreColor;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(-4, 0, p.radius, -1.0, 1.0);
        ctx.stroke();

        // Skin-specific elemental blade wave motif
        if (p.skinTheme === 'soulfire') {
          ctx.fillStyle = '#E0F2FE';
          ctx.fillRect(-16, -p.radius * 0.62, 6, 3);
          ctx.fillRect(-20, 0, 8, 3);
          ctx.fillRect(-16, p.radius * 0.48, 6, 3);
        } else if (p.skinTheme === 'thundersoul') {
          ctx.strokeStyle = '#FEF08A';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(p.radius * 0.35, -p.radius * 0.82);
          ctx.lineTo(p.radius * 0.78, -p.radius * 0.28);
          ctx.lineTo(p.radius * 0.44, 0);
          ctx.lineTo(p.radius * 0.82, p.radius * 0.32);
          ctx.lineTo(p.radius * 0.35, p.radius * 0.82);
          ctx.stroke();
        } else if (p.skinTheme === 'crimson_thorn') {
          ctx.fillStyle = '#FB7185';
          for (let b = -1; b <= 1; b++) {
            const by = b * p.radius * 0.48;
            ctx.beginPath();
            ctx.moveTo(p.radius * 0.52, by);
            ctx.lineTo(-p.radius * 0.25, by - 4);
            ctx.lineTo(-p.radius * 0.05, by + 3);
            ctx.closePath();
            ctx.fill();
          }
        } else if (p.skinTheme === 'starfall') {
          ctx.fillStyle = '#FFFFFF';
          const sx = p.radius * 0.56;
          ctx.beginPath();
          ctx.moveTo(sx, -6);
          ctx.lineTo(sx + 2, -2);
          ctx.lineTo(sx + 6, 0);
          ctx.lineTo(sx + 2, 2);
          ctx.lineTo(sx, 6);
          ctx.lineTo(sx - 2, 2);
          ctx.lineTo(sx - 6, 0);
          ctx.lineTo(sx - 2, -2);
          ctx.closePath();
          ctx.fill();
        }
      } else if (p.kind === 'witch_bolt' || p.kind === 'magic_wave') {
        // Multi-stop gradient Magic Wave crescent + luminous starlight core (Seraphina violet-pink & Lyria blue-gold)
        const dir = p.vx >= 0 ? 1 : -1;
        ctx.scale(dir, 1);
        const r = p.radius + 4;
        ctx.fillStyle = '#0F0820';
        ctx.beginPath();
        ctx.arc(-2, 0, r + 2, -1.16, 1.16);
        ctx.arc(-10, 0, r * 0.68, 1.16, -1.16, true);
        ctx.closePath();
        ctx.fill();

        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, r, -1.12, 1.12);
        ctx.arc(-8, 0, r * 0.72, 1.12, -1.12, true);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = p.kind === 'magic_wave' ? '#2DD4BF' : '#F472B6';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.9, -1.04, 1.04);
        ctx.stroke();

        // Crisp 4-point star glint at wave apex
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(r * 0.85, -7);
        ctx.lineTo(r * 0.85 + 2.5, -2.5);
        ctx.lineTo(r * 0.85 + 7, 0);
        ctx.lineTo(r * 0.85 + 2.5, 2.5);
        ctx.lineTo(r * 0.85, 7);
        ctx.lineTo(r * 0.85 - 2.5, 2.5);
        ctx.lineTo(r * 0.85 - 7, 0);
        ctx.lineTo(r * 0.85 - 2.5, -2.5);
        ctx.closePath();
        ctx.fill();
      } else if (p.kind === 'meteor') {
        // Spinning 4-point astral star crystal
        ctx.rotate(this.ambientTime * 9 + p.x * 0.03);
        ctx.globalCompositeOperation = 'lighter';
        const r = p.radius + 5;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.34, -r * 0.34);
        ctx.lineTo(r, 0);
        ctx.lineTo(r * 0.34, r * 0.34);
        ctx.lineTo(0, r);
        ctx.lineTo(-r * 0.34, r * 0.34);
        ctx.lineTo(-r, 0);
        ctx.lineTo(-r * 0.34, -r * 0.34);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FFFBEB';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.38, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'kunai') {
        const ang = Math.atan2(p.vy, p.vx);
        ctx.rotate(ang);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.lineTo(-9, -5);
        ctx.lineTo(-5, 0);
        ctx.lineTo(-9, 5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = p.coreColor;
        ctx.fillRect(-4, -1, 12, 2);
      } else if (p.kind === 'fireball') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.globalCompositeOperation = 'lighter';
        const gr = p.radius + 10;
        safeDrawImage(ctx, this.warmGlowCanvas, -gr, -gr, gr * 2, gr * 2);
        // Tapered flame teardrop silhouette
        ctx.fillStyle = '#EA580C';
        ctx.beginPath();
        ctx.moveTo(p.radius * 1.15, 0);
        ctx.quadraticCurveTo(2, -p.radius * 0.95, -p.radius * 1.65, 0);
        ctx.quadraticCurveTo(2, p.radius * 0.95, p.radius * 1.15, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.moveTo(p.radius * 0.72, 0);
        ctx.quadraticCurveTo(0, -p.radius * 0.48, -p.radius * 0.85, 0);
        ctx.quadraticCurveTo(0, p.radius * 0.48, p.radius * 0.72, 0);
        ctx.closePath();
        ctx.fill();
      } else if (p.kind === 'ice_arrow') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = '#082F49';
        ctx.beginPath();
        ctx.moveTo(20, 0);
        ctx.lineTo(-10, -8);
        ctx.lineTo(-6, 0);
        ctx.lineTo(-10, 8);
        ctx.closePath();
        ctx.fill();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.moveTo(18, 0);
        ctx.lineTo(-8, -6);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-8, 6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#F0F9FF';
        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.lineTo(-4, -2);
        ctx.lineTo(-10, 0);
        ctx.lineTo(-4, 2);
        ctx.closePath();
        ctx.fill();
      } else if (p.kind === 'aura_fist') {
        // 16-bit dark-outlined Blazing Martial Gauntlet Fist + flame shock chevron
        const dir = p.vx >= 0 ? 1 : -1;
        ctx.scale(dir, 1);
        ctx.fillStyle = '#1E0804';
        ctx.beginPath();
        ctx.moveTo(22, -4);
        ctx.lineTo(25, 2);
        ctx.lineTo(18, 9);
        ctx.lineTo(-10, 11);
        ctx.lineTo(-16, 4);
        ctx.lineTo(-16, -6);
        ctx.lineTo(-8, -11);
        ctx.lineTo(14, -9);
        ctx.closePath();
        ctx.fill();

        ctx.globalCompositeOperation = 'lighter';
        // Sweeping flame shock chevron behind gauntlet
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-16, -p.radius * 0.92);
        ctx.lineTo(4, 0);
        ctx.lineTo(-16, p.radius * 0.92);
        ctx.stroke();

        // Gauntlet body & knuckles
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(19, -3);
        ctx.lineTo(21, 2);
        ctx.lineTo(15, 7);
        ctx.lineTo(-8, 8);
        ctx.lineTo(-13, 3);
        ctx.lineTo(-13, -4);
        ctx.lineTo(-6, -8);
        ctx.lineTo(12, -7);
        ctx.closePath();
        ctx.fill();

        // Knuckle edge highlights
        ctx.fillStyle = p.coreColor;
        ctx.fillRect(10, -5, 4, 10);
        ctx.fillRect(-2, -3, 10, 5);
      } else if (p.kind === 'spear') {
        // Tapered crystal demon lance oriented along velocity vector
        const ang = Math.atan2(p.vy, p.vx);
        ctx.rotate(ang);
        ctx.fillStyle = '#140826';
        ctx.beginPath();
        ctx.moveTo(24, 0);
        ctx.lineTo(-12, -8);
        ctx.lineTo(-22, 0);
        ctx.lineTo(-12, 8);
        ctx.closePath();
        ctx.fill();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(22, 0);
        ctx.lineTo(-10, -5);
        ctx.lineTo(-18, 0);
        ctx.lineTo(-10, 5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = p.coreColor;
        ctx.fillRect(-10, -1.5, 26, 3);
      } else if (p.kind === 'bone') {
        // Full bow-proportioned 40px 16-bit Skeleton Bone Arrow (barbed crimson-tipped head + long bone shaft + 3-vane tail fletching)
        const ang = Math.atan2(p.vy, p.vx);
        ctx.rotate(ang);
        ctx.fillStyle = '#090710';
        ctx.beginPath();
        ctx.moveTo(22, 0);
        ctx.lineTo(7, -6.5);
        ctx.lineTo(9, -2.5);
        ctx.lineTo(-15, -2.5);
        ctx.lineTo(-21, -7.5);
        ctx.lineTo(-16, 0);
        ctx.lineTo(-21, 7.5);
        ctx.lineTo(-15, 2.5);
        ctx.lineTo(9, 2.5);
        ctx.lineTo(7, 6.5);
        ctx.closePath();
        ctx.fill();
        // Long bone shaft + center crimson ridge
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(-15, -1.5, 25, 3);
        ctx.fillStyle = p.color;
        ctx.fillRect(-20, -1, 6, 2);
        // 3-vane crimson/bone fletching feathers
        ctx.beginPath();
        ctx.moveTo(-13, -1.5); ctx.lineTo(-19, -5.5); ctx.lineTo(-15, -1.5);
        ctx.moveTo(-13, 1.5); ctx.lineTo(-19, 5.5); ctx.lineTo(-15, 1.5);
        ctx.fill();
        // Barbed arrowhead
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(20, 0);
        ctx.lineTo(8, -5);
        ctx.lineTo(10.5, 0);
        ctx.lineTo(8, 5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FFE4E6';
        ctx.fillRect(10, -0.8, 7, 1.6);
      } else if (p.kind === 'orb' && p.fromPlayer) {
        ctx.globalCompositeOperation = 'lighter';
        const gr = p.radius + 10;
        safeDrawImage(ctx, this.violetGlowCanvas, -gr, -gr, gr * 2, gr * 2);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.56, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#F5D0FE';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.65, this.ambientTime * 6, this.ambientTime * 6 + Math.PI * 1.4);
        ctx.stroke();
      } else if (p.kind === 'orb') {
        // Boss / enemy horned abyssal star-orb with rotating dark-crimson spikes & glyph eye
        ctx.rotate(this.ambientTime * 6);
        ctx.fillStyle = '#090310';
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4;
          const rad = k % 2 === 0 ? p.radius + 6 : p.radius * 0.68;
          const px = Math.cos(a) * rad;
          const py = Math.sin(a) * rad;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = p.color;
        const sr = p.radius + 3.5;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4;
          const rad = k % 2 === 0 ? sr : p.radius * 0.52;
          const px = Math.cos(a) * rad;
          const py = Math.sin(a) * rad;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = p.coreColor;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.36, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'bomb') {
        // Bespoke 16-bit projectile silhouette per bomber enemy:
        // blight_grenadier -> toxic gas canister | abyssal_bomber -> spiked void orb | goblin_sapper -> iron spark bomb
        ctx.rotate(this.ambientTime * 8);
        if (p.enemyKind === 'blight_grenadier') {
          ctx.fillStyle = '#09110D';
          ctx.fillRect(-8, -12, 16, 22);
          ctx.fillRect(-4, -15, 8, 4);
          ctx.fillStyle = '#365314';
          ctx.fillRect(-6, -10, 12, 18);
          ctx.fillStyle = '#65A30D';
          ctx.fillRect(-6, -3, 12, 6);
          ctx.fillStyle = '#BBF7D0';
          ctx.fillRect(-3, -2, 6, 4);
          ctx.fillStyle = '#475569';
          ctx.fillRect(-3, -14, 6, 3);
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = '#4ADE80';
          ctx.fillRect(-2, -19, 4, 4);
          ctx.fillRect(-5, -23, 4, 3);
        } else if (p.enemyKind === 'abyssal_bomber') {
          ctx.fillStyle = '#090414';
          ctx.beginPath();
          for (let s = 0; s < 8; s++) {
            const a = (s * Math.PI) / 4;
            const rr = s % 2 === 0 ? p.radius + 5 : p.radius * 0.85;
            if (s === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
            else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
          }
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#2E1065';
          ctx.beginPath();
          ctx.arc(0, 0, p.radius - 1, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.radius * 0.52, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = p.coreColor;
          ctx.fillRect(-2, -p.radius - 6, 4, 5);
        } else {
          // Goblin Sapper: riveted iron sphere bomb + brass collar + crackling spark fuse
          ctx.fillStyle = '#090D16';
          ctx.beginPath();
          ctx.arc(0, 0, p.radius + 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#1E293B';
          ctx.beginPath();
          ctx.arc(0, 0, p.radius - 1, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#475569';
          ctx.fillRect(-p.radius + 2, -1, (p.radius - 2) * 2, 2);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 1, p.radius * 0.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = p.coreColor;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, p.radius * 0.65, -2.5, -1.2);
          ctx.stroke();
          ctx.fillStyle = '#D97706';
          ctx.fillRect(-3.5, -p.radius - 4, 7, 4);
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = p.coreColor;
          const fy = -p.radius - 7;
          const fs = 5.5 + Math.sin(this.ambientTime * 28) * 1.5;
          ctx.beginPath();
          ctx.moveTo(0, fy - fs);
          ctx.lineTo(2, fy - 2);
          ctx.lineTo(fs, fy);
          ctx.lineTo(2, fy + 2);
          ctx.lineTo(0, fy + fs);
          ctx.lineTo(-2, fy + 2);
          ctx.lineTo(-fs, fy);
          ctx.lineTo(-2, fy - 2);
          ctx.closePath();
          ctx.fill();
        }
      } else if (p.kind === 'bolt') {
        // Bow-proportioned 42px 16-bit Elemental Arrow (Cinder Marksman blaze arrow / Nightshade Archer venom arrow)
        const ang = Math.atan2(p.vy, p.vx);
        ctx.rotate(ang);
        ctx.fillStyle = '#090612';
        ctx.beginPath();
        ctx.moveTo(24, 0);
        ctx.lineTo(8, -7);
        ctx.lineTo(10, -2.5);
        ctx.lineTo(-16, -2.5);
        ctx.lineTo(-22, -7.5);
        ctx.lineTo(-17, 0);
        ctx.lineTo(-22, 7.5);
        ctx.lineTo(-16, 2.5);
        ctx.lineTo(10, 2.5);
        ctx.lineTo(8, 7);
        ctx.closePath();
        ctx.fill();
        // Solid wooden/dark-alloy shaft + center feathered tail
        ctx.fillStyle = p.enemyKind === 'cinder_marksman' ? '#78350F' : '#1E293B';
        ctx.fillRect(-16, -1.4, 27, 2.8);
        ctx.globalCompositeOperation = 'lighter';
        // Elemental wake streak behind tail
        ctx.fillStyle = p.color;
        ctx.fillRect(-26, -1, 9, 2);
        // 3-vane elemental feathered fletching
        ctx.beginPath();
        ctx.moveTo(-13, -1.5); ctx.lineTo(-20, -6); ctx.lineTo(-16, -1.5);
        ctx.moveTo(-13, 1.5); ctx.lineTo(-20, 6); ctx.lineTo(-16, 1.5);
        ctx.fill();
        // Barbed blazing/venom broadhead tip
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(22, 0);
        ctx.lineTo(9, -5.5);
        ctx.lineTo(11.5, 0);
        ctx.lineTo(9, 5.5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = p.coreColor;
        ctx.fillRect(10, -1, 9, 2);
      } else if (p.kind === 'spore') {
        // Luminescent 16-bit Fungal Spore Cluster (dark ink silhouette + jagged purple cap + toxic lime glow core)
        ctx.rotate(this.ambientTime * 5);
        ctx.fillStyle = '#120720';
        ctx.beginPath();
        ctx.moveTo(-11, 2);
        ctx.quadraticCurveTo(-12, -11, 0, -12);
        ctx.quadraticCurveTo(12, -11, 11, 2);
        ctx.lineTo(5, 9);
        ctx.lineTo(-5, 9);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(-9, 1);
        ctx.quadraticCurveTo(-9, -9, 0, -10);
        ctx.quadraticCurveTo(9, -9, 9, 1);
        ctx.closePath();
        ctx.fill();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = p.coreColor;
        ctx.fillRect(-4, 1, 8, 6);
        ctx.fillRect(-5, -6, 3, 3);
        ctx.fillRect(2, -5, 3, 3);
      } else if (p.kind === 'hex') {
        // 16-bit Occult Hexagram / Crimson Cross Seal with dark outline & twin comet streaks
        ctx.rotate(this.ambientTime * 7);
        ctx.fillStyle = '#0D051A';
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4;
          const rad = k % 2 === 0 ? p.radius + 4 : p.radius * 0.56;
          if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.globalCompositeOperation = 'lighter';
        const gr = p.radius + 8;
        safeDrawImage(
          ctx,
          p.enemyKind === 'crimson_cultist' ? this.crimsonGlowCanvas : this.violetGlowCanvas,
          -gr,
          -gr,
          gr * 2,
          gr * 2
        );
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.fillStyle = p.coreColor;
        ctx.fillRect(-2.5, -p.radius * 0.58, 5, p.radius * 1.16);
        ctx.fillRect(-p.radius * 0.58, -2.5, p.radius * 1.16, 5);
      } else {
        // Fallback: crisp 8-point arcane crystal instead of plain squares
        ctx.rotate(this.ambientTime * 6);
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = p.color;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4;
          const rad = k % 2 === 0 ? p.radius * 1.15 : p.radius * 0.55;
          const px = Math.cos(a) * rad;
          const py = Math.sin(a) * rad;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = p.coreColor;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.36, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private paintFantasyTempleAccents(
    octx: CanvasRenderingContext2D,
    totalW: number,
    includeWallBays: boolean
  ): void {
    // 1. Ornate 16-bit Fantasy Temple Upper Cornice, Corbels & Mossy Frieze
    octx.fillStyle = 'rgba(13, 11, 24, 0.56)';
    octx.fillRect(0, 0, totalW, 38);
    octx.fillStyle = '#2B2440';
    octx.fillRect(0, 34, totalW, 6);
    octx.fillStyle = '#9C7E54';
    octx.fillRect(0, 40, totalW, 2);

    // Carved stone dentil / corbel trim & hanging moss along top frieze (stays above windows/torches)
    for (let x = 28; x < totalW; x += 48) {
      octx.fillStyle = '#1D192D';
      octx.fillRect(x, 42, 16, 6);
      octx.fillStyle = '#383052';
      octx.fillRect(x + 2, 42, 12, 2);
      if ((x / 48) % 5 === 0) {
        octx.fillStyle = '#143326';
        octx.fillRect(x - 6, 42, 18, 7);
        octx.fillStyle = '#1E4D38';
        octx.fillRect(x - 2, 49, 8, 7);
      }
    }

    // Far-left exterior twilight mist blending gently into the Temple Exit gate
    const exitMist = octx.createLinearGradient(0, 0, 210, 0);
    exitMist.addColorStop(0, 'rgba(30, 58, 138, 0.24)');
    exitMist.addColorStop(0.55, 'rgba(56, 189, 248, 0.08)');
    exitMist.addColorStop(1, 'rgba(13, 12, 22, 0)');
    octx.fillStyle = exitMist;
    octx.fillRect(0, 42, 210, LOBBY_GROUND_Y - 42);

    // Right-side divine sanctuary aura hint behind Enchant Portal & Lady Justice statue
    const rightSanctum = octx.createLinearGradient(totalW - 760, 0, totalW, 0);
    rightSanctum.addColorStop(0, 'rgba(13, 12, 22, 0)');
    rightSanctum.addColorStop(0.55, 'rgba(126, 34, 206, 0.09)');
    rightSanctum.addColorStop(1, 'rgba(212, 175, 55, 0.12)');
    octx.fillStyle = rightSanctum;
    octx.fillRect(totalW - 760, 42, 760, LOBBY_GROUND_Y - 42);

    // 2. Stained-Glass Arcane Temple Lancets & Censers (ONLY on procedural fallback so baked image windows/torches remain unobstructed)
    if (includeWallBays) {
      for (let x = 220; x < totalW - 120; x += 360) {
        octx.fillStyle = 'rgba(12, 10, 26, 0.55)';
        octx.beginPath();
        octx.arc(x + 48, 140, 44, Math.PI, 0);
        octx.lineTo(x + 92, 340);
        octx.lineTo(x + 4, 340);
        octx.closePath();
        octx.fill();

        octx.strokeStyle = 'rgba(138, 111, 77, 0.42)';
        octx.lineWidth = 4;
        octx.stroke();

        octx.fillStyle = 'rgba(126, 34, 206, 0.16)';
        octx.fillRect(x + 14, 140, 68, 188);
        octx.fillStyle = 'rgba(192, 132, 252, 0.22)';
        octx.beginPath();
        octx.arc(x + 48, 140, 22, 0, Math.PI * 2);
        octx.fill();
        octx.fillStyle = 'rgba(250, 204, 21, 0.2)';
        octx.fillRect(x + 46, 106, 4, 220);
        octx.fillRect(x + 14, 198, 68, 4);

        const cx = x + 48;
        octx.fillStyle = '#475569';
        octx.fillRect(cx - 1, 42, 2, 34);
        octx.fillStyle = '#D4AF37';
        octx.fillRect(cx - 7, 74, 14, 4);
        octx.fillStyle = '#9333EA';
        octx.fillRect(cx - 5, 78, 10, 12);
        octx.fillStyle = '#F3E8FF';
        octx.fillRect(cx - 2, 81, 4, 6);
        octx.fillStyle = '#D4AF37';
        octx.fillRect(cx - 4, 90, 8, 3);
      }
    }

    // 3. Temple Sanctuary Floor & Gold/Arcane Trim Curb
    octx.fillStyle = '#1E1A2E';
    octx.fillRect(0, LOBBY_GROUND_Y, totalW, 8);
    octx.fillStyle = '#9C7E54';
    octx.fillRect(0, LOBBY_GROUND_Y, totalW, 3);
    for (let x = 40; x < totalW; x += 240) {
      octx.fillStyle = 'rgba(212, 175, 55, 0.28)';
      octx.fillRect(x, LOBBY_GROUND_Y + 2, 18, 4);
      octx.fillStyle = 'rgba(168, 85, 247, 0.2)';
      octx.fillRect(x + 110, LOBBY_GROUND_Y + 3, 28, 3);
    }
  }

  private buildLobbyBackdrop(): HTMLCanvasElement {
    const created = safeCreateOffscreenCanvas(LOBBY_MAIN_W, LOBBY_H);
    if (!created) {
      return document.createElement('canvas');
    }
    const { canvas: off, ctx: octx } = created;
    octx.imageSmoothingEnabled = false;

    // Deep underground cavern & ancient fantasy temple gradient
    const sky = octx.createLinearGradient(0, 0, 0, LOBBY_H - 110);
    sky.addColorStop(0, '#090814');
    sky.addColorStop(0.55, '#151226');
    sky.addColorStop(1, '#0D0C18');
    octx.fillStyle = sky;
    octx.fillRect(0, 0, LOBBY_MAIN_W, LOBBY_H);

    // Temple ashlar masonry stone courses
    for (let y = 40; y < LOBBY_GROUND_Y; y += 28) {
      const rowOffset = ((y / 28) % 2) * 32;
      for (let x = -32 + rowOffset; x < LOBBY_MAIN_W; x += 64) {
        const shade = ((x * 7 + y * 13) % 5);
        octx.fillStyle = shade === 0 ? '#1A172B' : shade === 1 ? '#151324' : '#110F1D';
        octx.fillRect(x + 1, y + 1, 61, 25);
      }
    }

    // Carved temple pillars with gilded rune bands & moss plinths
    const pillarH = LOBBY_GROUND_Y - 40;
    for (let px = 190; px < LOBBY_MAIN_W; px += 360) {
      octx.fillStyle = '#1B182C';
      octx.fillRect(px, 40, 56, pillarH);
      octx.fillStyle = '#28233E';
      octx.fillRect(px + 6, 40, 12, pillarH);
      octx.fillStyle = '#0F0D1A';
      octx.fillRect(px + 40, 40, 10, pillarH);
      octx.fillStyle = '#363052';
      octx.fillRect(px - 6, 38, 68, 16);
      octx.fillRect(px - 6, LOBBY_GROUND_Y - 22, 68, 22);
      octx.fillStyle = '#9C7E54';
      octx.fillRect(px - 4, 54, 64, 3);
      octx.fillRect(px - 4, LOBBY_GROUND_Y - 25, 64, 3);
      // Carved glowing temple runes on columns
      octx.fillStyle = 'rgba(192, 132, 252, 0.35)';
      octx.fillRect(px + 24, 150, 6, 12);
      octx.fillRect(px + 24, 240, 6, 12);
    }

    // Underground Sanctuary Floor Masonry
    octx.fillStyle = '#0D0C16';
    octx.fillRect(0, LOBBY_GROUND_Y, LOBBY_MAIN_W, LOBBY_H - LOBBY_GROUND_Y);
    for (let x = 0; x < LOBBY_MAIN_W; x += 68) {
      octx.fillStyle = '#1A182B';
      octx.fillRect(x + 3, LOBBY_GROUND_Y + 18, 60, 14);
      octx.fillRect(x + 24, LOBBY_GROUND_Y + 38, 52, 12);
    }

    this.paintFantasyTempleAccents(octx, LOBBY_MAIN_W, true);
    return off;
  }

  private buildGlowSprite(innerColor: string, midColor: string): HTMLCanvasElement {
    const created = safeCreateOffscreenCanvas(256, 256);
    if (!created) {
      return document.createElement('canvas');
    }
    const { canvas: c, ctx: gctx } = created;
    const grad = gctx.createRadialGradient(128, 128, 4, 128, 128, 128);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.5, midColor);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, 256, 256);
    return c;
  }

  private buildBakedLobbyImageBackdrop(img: HTMLImageElement): HTMLCanvasElement | null {
    if (!img.complete || img.naturalWidth <= 0 || img.naturalHeight <= 0) {
      return null;
    }
    const tileScale = LOBBY_GROUND_Y / 445;
    const tileW = Math.round(img.naturalWidth * tileScale);
    const tileH = Math.ceil(img.naturalHeight * tileScale);
    if (!Number.isFinite(tileW) || !Number.isFinite(tileH) || tileW <= 0 || tileH <= 0) {
      return null;
    }
    this.lobbyTileW = tileW;
    this.lobbyTorchY = Math.round(206 * tileScale);

    const created = safeCreateOffscreenCanvas(LOBBY_MAIN_W, LOBBY_H);
    if (!created) {
      return null;
    }
    const { canvas: off, ctx: octx } = created;
    octx.imageSmoothingEnabled = false;

    const totalTiles = Math.ceil(LOBBY_MAIN_W / tileW);
    for (let t = 0; t < totalTiles; t++) {
      if (!safeDrawImage(octx, img, t * tileW, 0, tileW, tileH)) {
        return null;
      }
    }

    // Subtle atmospheric veil + 16-bit dark-fantasy temple cornice, stained-glass lancets & censers
    octx.fillStyle = 'rgba(7, 8, 16, 0.24)';
    octx.fillRect(0, 0, LOBBY_MAIN_W, LOBBY_H);

    // Seamless soft vertical masonry blend across background tile edges
    for (let t = 1; t < totalTiles; t++) {
      const seamX = t * tileW;
      const blend = octx.createLinearGradient(seamX - 18, 0, seamX + 18, 0);
      blend.addColorStop(0, 'rgba(13, 12, 22, 0)');
      blend.addColorStop(0.5, 'rgba(13, 12, 22, 0.34)');
      blend.addColorStop(1, 'rgba(13, 12, 22, 0)');
      octx.fillStyle = blend;
      octx.fillRect(seamX - 18, 0, 36, LOBBY_GROUND_Y);
    }

    this.paintFantasyTempleAccents(octx, LOBBY_MAIN_W, false);

    // Static warm bounce reflection pools along stone flagstones
    const torchNormXs = [26 / 1024, 282 / 1024, 550 / 1024, 800 / 1024];
    octx.save();
    octx.globalCompositeOperation = 'lighter';
    for (let t = 0; t < totalTiles; t++) {
      for (let k = 0; k < torchNormXs.length; k++) {
        const tx = t * tileW + Math.round(torchNormXs[k] * tileW);
        const poolGrad = octx.createRadialGradient(tx, LOBBY_GROUND_Y + 8, 6, tx, LOBBY_GROUND_Y + 8, 114);
        poolGrad.addColorStop(0, 'rgba(251, 146, 60, 0.14)');
        poolGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        octx.fillStyle = poolGrad;
        octx.beginPath();
        octx.ellipse(tx, LOBBY_GROUND_Y + 8, 114, 20, 0, 0, Math.PI * 2);
        octx.fill();
      }
    }
    octx.restore();

    return off;
  }

  private getExteriorAsset(room: LobbyRoomId): ExteriorBackdropAsset {
    const key: LobbyRoomId =
      room === 'kingdom_city' || isExteriorLobbyRoom(room) ? room : 'exterior';
    let cached = this.lobbyExteriorBackdrops.get(key);
    if (!cached) {
      cached = key === 'kingdom_city' ? buildKingdomCityAsset() : buildExteriorRoomAsset(key);
      this.lobbyExteriorBackdrops.set(key, cached);
    }
    return cached;
  }

  private renderLobbyBackdrop(ctx: CanvasRenderingContext2D, camX: number): void {
    const activeW = this.getActiveWorldW();
    if (isExteriorLobbyRoom(this.lobbyRoom) || this.lobbyRoom === 'kingdom_city') {
      const asset = this.getExteriorAsset(this.lobbyRoom);
      const sx = Math.max(0, Math.floor(camX - 24));
      const sw = Math.max(1, Math.min(activeW - sx, Math.ceil(this.visibleWorldW + 48)));
      if (!safeDrawImageSliced(ctx, asset.canvas, sx, 0, sw, LOBBY_H, sx, 0, sw, LOBBY_H)) {
        ctx.fillStyle = '#0D0C18';
        ctx.fillRect(sx, 0, sw, LOBBY_H);
      }

      // Lightweight cached brazier/lantern glow pulses + drifting fantasy motes (zero per-frame gradient allocations)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < asset.glows.length; i++) {
        const g = asset.glows[i];
        if (g.x + g.baseRadius + 24 < camX || g.x - g.baseRadius - 24 > camX + this.visibleWorldW) {
          continue;
        }
        const r = g.baseRadius + Math.sin(this.ambientTime * 6.8 + i * 1.5) * 9;
        const glowSprite =
          g.kind === 'arcane'
            ? this.arcaneGlowCanvas
            : g.kind === 'violet'
              ? this.violetGlowCanvas
              : this.warmGlowCanvas;
        safeDrawImage(ctx, glowSprite, g.x - r, g.y - r, r * 2, r * 2);
      }
      for (let f = 0; f < 24; f++) {
        const fx =
          ((f * 131 + Math.sin(this.ambientTime * 0.9 + f) * 32 + this.ambientTime * 8) %
            (activeW - 40)) +
          20;
        if (fx < camX - 20 || fx > camX + this.visibleWorldW + 20) continue;
        const fy = 260 + ((f * 53) % 240) + Math.cos(this.ambientTime * 1.6 + f) * 14;
        const alpha = 0.24 + 0.34 * (0.5 + 0.5 * Math.sin(this.ambientTime * 3.2 + f * 1.7));
        ctx.globalAlpha = alpha;
        ctx.fillStyle =
          this.lobbyRoom === 'kingdom_city'
            ? f % 3 === 0
              ? '#FEF08A'
              : '#E0F2FE'
            : this.lobbyRoom === 'exterior4' || f % 4 === 1
              ? '#D8B4FE'
              : f % 4 === 0
                ? '#7DD3FC'
                : '#FDE047';
        ctx.fillRect(Math.round(fx), Math.round(fy), 3, 3);
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      const isEn = this.save.language === 'en';
      if (this.lobbyRoom === 'exterior') {
        this.drawWorldPrompt(
          ctx,
          LOBBY_EXTERIOR_W - 142,
          LOBBY_GROUND_Y - 350,
          isEn ? 'Enter Temple ->' : 'Masuk Kuil ->',
          '#FACC15'
        );
        this.drawWorldPrompt(
          ctx,
          96,
          LOBBY_GROUND_Y - 146,
          isEn ? '<- Ruined Colonnade' : '<- Reruntuhan Pilar',
          '#38BDF8'
        );
      } else if (this.lobbyRoom === 'exterior2') {
        this.drawWorldPrompt(
          ctx,
          LOBBY_EXTERIOR_W - 96,
          LOBBY_GROUND_Y - 146,
          isEn ? 'Temple Gate ->' : 'Gerbang Kuil ->',
          '#FACC15'
        );
        this.drawWorldPrompt(
          ctx,
          96,
          LOBBY_GROUND_Y - 146,
          isEn ? '<- Misty Woods' : '<- Hutan Kabut',
          '#38BDF8'
        );
      } else if (this.lobbyRoom === 'exterior3') {
        this.drawWorldPrompt(
          ctx,
          LOBBY_EXTERIOR_W - 96,
          LOBBY_GROUND_Y - 146,
          isEn ? 'Ruined Colonnade ->' : 'Reruntuhan Pilar ->',
          '#38BDF8'
        );
        this.drawWorldPrompt(
          ctx,
          96,
          LOBBY_GROUND_Y - 146,
          isEn ? '<- Crescent Cliff' : '<- Tebing Bulan Sabit',
          '#C084FC'
        );
      } else if (this.lobbyRoom === 'exterior4') {
        this.drawWorldPrompt(
          ctx,
          LOBBY_EXTERIOR_W - 96,
          LOBBY_GROUND_Y - 146,
          isEn ? 'Misty Woods ->' : 'Hutan Kabut ->',
          '#38BDF8'
        );
      }

      // Crisp ancient flagstone / royal promenade ground curb
      ctx.fillStyle = this.lobbyRoom === 'kingdom_city' ? '#1E253D' : '#191729';
      ctx.fillRect(0, LOBBY_GROUND_Y, activeW, 6);
      ctx.fillStyle = this.lobbyRoom === 'kingdom_city' ? '#9C7E54' : '#64748B';
      ctx.fillRect(0, LOBBY_GROUND_Y, activeW, 2);
      return;
    }

    const isEnchant = this.lobbyRoom === 'enchant';

    if (this.lobbyBakedImageCanvas) {
      const sx = Math.max(0, Math.floor(camX - 24));
      const sw = Math.max(1, Math.min(activeW - sx, Math.ceil(this.visibleWorldW + 48)));
      if (!safeDrawImageSliced(ctx, this.lobbyBakedImageCanvas, sx, 0, sw, LOBBY_H, sx, 0, sw, LOBBY_H)) {
        ctx.fillStyle = '#0D0C18';
        ctx.fillRect(sx, 0, sw, LOBBY_H);
      }

      const tileW = this.lobbyTileW;
      const startTile = Math.max(0, Math.floor((camX - 24) / tileW));
      const endTile = Math.ceil(Math.min(activeW, camX + this.visibleWorldW + 24) / tileW);

      // Lightweight cached torch glow sprite blits (no per-frame gradient allocations)
      const torchNormXs = [26 / 1024, 282 / 1024, 550 / 1024, 800 / 1024];
      const torchY = this.lobbyTorchY;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let t = startTile; t < endTile; t++) {
        for (let k = 0; k < torchNormXs.length; k++) {
          const tx = t * tileW + Math.round(torchNormXs[k] * tileW);
          if (tx + 180 < camX || tx - 180 > camX + this.visibleWorldW) continue;
          const r = 152 + Math.sin(this.ambientTime * 9.5 + tx * 0.05) * 12;
          safeDrawImage(ctx, this.warmGlowCanvas, tx - r, torchY - r, r * 2, r * 2);
        }
      }
      for (let d = 0; d < 20; d++) {
        const dx = ((d * 97 + this.ambientTime * (10 + (d % 4) * 3)) % (activeW + 40)) - 20;
        if (dx < camX - 20 || dx > camX + this.visibleWorldW + 20) continue;
        const dy = 135 + ((d * 61) % 360) + Math.sin(this.ambientTime * 1.4 + d) * 12;
        ctx.fillStyle = isEnchant && d % 3 === 0 ? 'rgba(186, 230, 253, 0.34)' : 'rgba(254, 240, 138, 0.34)';
        ctx.fillRect(Math.round(dx), Math.round(dy), 2, 2);
      }
      ctx.restore();

      if (this.lobbyRoom === 'main') {
        const isEn = this.save.language === 'en';
        this.drawWorldPrompt(
          ctx,
          96,
          LOBBY_GROUND_Y - 190,
          isEn ? '<- Temple Courtyard' : '<- Luar Kuil',
          '#94A3B8'
        );
      }

      // Explicit crisp stone ground curb & highlight along LOBBY_GROUND_Y so floor path is always grounded
      ctx.fillStyle = isEnchant ? '#1E293B' : '#242034';
      ctx.fillRect(0, LOBBY_GROUND_Y, activeW, 6);
      ctx.fillStyle = isEnchant ? '#7DD3FC' : '#B09567';
      ctx.fillRect(0, LOBBY_GROUND_Y, activeW, 2);
      return;
    }

    const sx = Math.max(0, Math.floor(camX - 24));
    const sw = Math.max(1, Math.min(activeW - sx, Math.ceil(this.visibleWorldW + 48)));
    if (!safeDrawImageSliced(ctx, this.lobbyBackdropCanvas, sx, 0, sw, LOBBY_H, sx, 0, sw, LOBBY_H)) {
      ctx.fillStyle = '#0D0C18';
      ctx.fillRect(sx, 0, sw, LOBBY_H);
    }
    if (this.lobbyRoom === 'main') {
      const isEn = this.save.language === 'en';
      this.drawWorldPrompt(
        ctx,
        96,
        LOBBY_GROUND_Y - 190,
        isEn ? '<- Temple Courtyard' : '<- Luar Kuil',
        '#94A3B8'
      );
    }

    for (let x = 370; x < activeW; x += 310) {
      if (x + 220 < camX || x - 220 > camX + this.visibleWorldW) continue;
      const flicker = Math.sin(this.ambientTime * 8.5 + x) * 2.2;
      const r = 155 + Math.sin(this.ambientTime * 11 + x) * 10;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      safeDrawImage(ctx, this.warmGlowCanvas, x - r, 224 - r, r * 2, r * 2);
      ctx.restore();

      ctx.fillStyle = '#2B283A';
      ctx.fillRect(x - 5, 228, 10, 22);
      ctx.fillStyle = '#8A6F4D';
      ctx.fillRect(x - 10, 222, 20, 7);
      ctx.fillStyle = '#EA580C';
      ctx.fillRect(x - 6, 208 + flicker, 12, 14);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(x - 3, 212 + flicker, 6, 8);
    }
  }

  private getStageBackdrop(stage: number, layout: StageLayout = this.currentLayout): HTMLCanvasElement {
    const s = Math.max(1, Math.min(10, Math.floor(stage)));
    const key = `${s}-${layout.templateId}`;
    const cached = this.stageBackdrops.get(key);
    if (cached) return cached;
    const built = this.buildStageBackdrop(s, layout);
    this.stageBackdrops.set(key, built);
    return built;
  }

  private buildStageBackdrop(stage: number, layout: StageLayout): HTMLCanvasElement {
    const theme = getStageTheme(stage);
    const worldW = layout.worldW;
    const worldH = layout.worldH;
    const created = safeCreateOffscreenCanvas(worldW, worldH);
    if (!created) {
      return document.createElement('canvas');
    }
    const { canvas: off, ctx: octx } = created;
    octx.imageSmoothingEnabled = false;

    const sky = octx.createLinearGradient(0, 0, 0, worldH - 100);
    sky.addColorStop(0, '#06070D');
    sky.addColorStop(0.45, theme.skyTop);
    sky.addColorStop(1, theme.skyBottom);
    octx.fillStyle = sky;
    octx.fillRect(0, 0, worldW, worldH);

    // Rich multi-tone dark dungeon stone brick courses + bevel highlight & shadow mortar
    octx.globalAlpha = 0.62;
    for (let y = 30; y < worldH - 120; y += 26) {
      const rowOffset = ((y / 26) % 2) * 34;
      for (let x = -34 + rowOffset; x < worldW; x += 68) {
        const hash = (x * 13 + y * 29) & 7;
        octx.fillStyle =
          hash <= 1 ? theme.pillarDark : hash <= 4 ? theme.skyTop : theme.skyBottom;
        octx.fillRect(x + 2, y + 2, 63, 22);
        if (hash === 2 || hash === 6) {
          octx.fillStyle = theme.pillarMid;
          octx.fillRect(x + 2, y + 2, 63, 2);
        } else if (hash === 3) {
          octx.fillStyle = 'rgba(255,255,255,0.04)';
          octx.fillRect(x + 2, y + 2, 63, 1);
        }
      }
    }
    octx.globalAlpha = 1;

    // Vaulted Gothic Ceiling Ribs, Hanging Iron Chains & Stalactite Silhouette
    octx.fillStyle = '#06070D';
    octx.fillRect(0, 0, worldW, 40);
    for (let ax = 0; ax < worldW; ax += 220) {
      octx.fillStyle = '#06070D';
      octx.beginPath();
      octx.moveTo(ax, 38);
      octx.lineTo(ax + 110, 96);
      octx.lineTo(ax + 220, 38);
      octx.closePath();
      octx.fill();

      octx.strokeStyle = theme.pillarMid;
      octx.lineWidth = 3;
      octx.beginPath();
      octx.moveTo(ax, 38);
      octx.lineTo(ax + 110, 94);
      octx.lineTo(ax + 220, 38);
      octx.stroke();

      // Hanging iron chains every vault bay
      if ((ax / 220) % 2 === 1) {
        octx.fillStyle = '#1E293B';
        for (let cy = 44; cy < 165; cy += 10) {
          octx.fillRect(ax + 108, cy, 4, 6);
        }
      }
    }

    // Stage-themed arched windows, stained-glass mullions & diagonal volumetric light shafts
    for (let wx = 200; wx < worldW; wx += 440) {
      octx.fillStyle = theme.windowOuter;
      octx.beginPath();
      octx.arc(wx + 56, 128, 56, Math.PI, 0);
      octx.lineTo(wx + 112, 496);
      octx.lineTo(wx, 496);
      octx.closePath();
      octx.fill();

      octx.fillStyle = theme.skyTop;
      octx.fillRect(wx + 12, 126, 88, 354);
      octx.globalAlpha = 0.26;
      octx.fillStyle = theme.windowGlow;
      octx.fillRect(wx + 24, 132, 64, 165);
      octx.globalAlpha = 1;
      octx.fillStyle = theme.windowOuter;
      octx.fillRect(wx + 53, 98, 6, 384);
      octx.fillRect(wx + 12, 265, 88, 6);

      // Soft slanting cathedral light beam from gothic window
      const beam = octx.createLinearGradient(wx + 56, 140, wx + 220, 620);
      beam.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
      beam.addColorStop(1, 'rgba(255, 255, 255, 0)');
      octx.fillStyle = beam;
      octx.beginPath();
      octx.moveTo(wx + 22, 145);
      octx.lineTo(wx + 90, 145);
      octx.lineTo(wx + 280, 620);
      octx.lineTo(wx + 110, 620);
      octx.closePath();
      octx.fill();

      // Unique motif decorations per Boss Habitat
      if (theme.motif === 'slime_ruins') {
        octx.fillStyle = '#15803D';
        octx.fillRect(wx + 8, 92, 12, 86);
        octx.fillRect(wx + 88, 96, 10, 68);
      } else if (theme.motif === 'goblin_camp') {
        octx.fillStyle = '#7C2D12';
        octx.fillRect(wx + 24, 136, 64, 105);
        octx.fillStyle = '#CA8A04';
        octx.fillRect(wx + 44, 156, 24, 24);
      } else if (theme.motif === 'spider_crypt') {
        octx.fillStyle = 'rgba(226, 232, 240, 0.2)';
        for (let w = 0; w < 60; w += 12) {
          octx.fillRect(wx + 12 + w, 126, 2, 70 - w);
        }
      } else if (theme.motif === 'siren_ocean') {
        octx.fillStyle = 'rgba(45, 212, 191, 0.12)';
        octx.fillRect(wx + 18, 0, 28, worldH - 180);
      } else if (theme.motif === 'serpent_temple') {
        octx.fillStyle = '#B45309';
        octx.fillRect(wx + 20, 130, 72, 8);
        octx.fillRect(wx + 20, 460, 72, 8);
      } else if (theme.motif === 'magma_cavern' || theme.motif === 'dragon_caldera') {
        octx.fillStyle = '#C2410C';
        octx.fillRect(wx + 38, 480, 36, 160);
      } else if (theme.motif === 'celestial_god') {
        octx.fillStyle = 'rgba(250, 204, 21, 0.28)';
        octx.fillRect(wx + 28, 72, 56, 6);
        octx.fillRect(wx + 53, 52, 6, 42);
      }
    }

    const pillarPositions = [90, 380, 720, 1060, 1400, 1740, 2080, 2420, 2760, 3100, 3440];
    for (let i = 0; i < pillarPositions.length; i++) {
      const x = pillarPositions[i];
      if (x > worldW - 70) continue;
      octx.fillStyle = theme.pillarDark;
      octx.fillRect(x, 36, 68, worldH - 110);
      octx.fillStyle = theme.pillarMid;
      octx.fillRect(x + 8, 36, 16, worldH - 110);
      octx.fillStyle = theme.pillarHighlight;
      octx.fillRect(x + 48, 36, 6, worldH - 110);
      octx.fillStyle = theme.pillarHighlight;
      octx.fillRect(x - 10, 32, 88, 22);
      octx.fillStyle = theme.accentHex;
      octx.fillRect(x - 4, 54, 76, 3);
      octx.fillStyle = theme.floorDeep;
      for (let py = 80; py < worldH - 140; py += 44) {
        octx.fillRect(x, py, 68, 2);
      }
    }

    // Active stage-layout floor terraces + beveled stone bricks & accent trim (pre-baked)
    for (const seg of layout.floorSegments) {
      const segW = seg.x2 - seg.x1;
      const depthH = worldH - seg.y;
      octx.fillStyle = theme.floorDeep;
      octx.fillRect(seg.x1, seg.y, segW, depthH);
      octx.fillStyle = theme.pillarMid;
      octx.fillRect(seg.x1, seg.y + 4, 8, Math.max(0, depthH - 4));
      octx.fillRect(seg.x2 - 8, seg.y + 4, 8, Math.max(0, depthH - 4));
      octx.fillStyle = theme.floorMid;
      octx.fillRect(seg.x1, seg.y + 5, segW, 12);
      octx.fillStyle = theme.floorTop;
      octx.fillRect(seg.x1, seg.y, segW, 6);
      octx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      octx.fillRect(seg.x1, seg.y, segW, 2);
      octx.fillStyle = theme.accentHex;
      octx.fillRect(seg.x1 + 6, seg.y + 8, 12, 4);
      octx.fillRect(seg.x2 - 18, seg.y + 8, 12, 4);
      octx.fillStyle = theme.pillarDark;
      for (let bx = seg.x1; bx < seg.x2; bx += 48) {
        const bw = Math.min(40, seg.x2 - bx - 4);
        if (bw > 8) {
          octx.fillRect(bx + 2, seg.y + 20, bw, 11);
          octx.fillRect(bx + 14, seg.y + 35, Math.max(8, bw - 10), 11);
        }
      }
    }

    // Multi-tier Textured Stone Dungeon Platforms & Upper Balcony Floors (pre-baked ashlar + corbels)
    for (const plat of layout.platforms) {
      octx.fillStyle = 'rgba(4, 4, 10, 0.62)';
      octx.fillRect(plat.x + 6, plat.y + plat.h, plat.w - 12, 10);
      octx.fillStyle = theme.platformBase;
      octx.fillRect(plat.x, plat.y, plat.w, plat.h);
      octx.fillStyle = theme.pillarMid;
      octx.fillRect(plat.x + 2, plat.y + 5, plat.w - 4, plat.h - 8);
      octx.fillStyle = plat.isUpperFloor ? theme.upperPlatformTop : theme.platformTop;
      octx.fillRect(plat.x - 2, plat.y, plat.w + 4, 5);
      octx.fillStyle = 'rgba(255,255,255,0.28)';
      octx.fillRect(plat.x, plat.y, plat.w, 1.5);
      octx.fillStyle = theme.floorDeep;
      for (let bx = plat.x + 20; bx < plat.x + plat.w - 12; bx += 26) {
        octx.fillRect(bx, plat.y + 5, 2, Math.floor((plat.h - 5) * 0.55));
        octx.fillRect(bx + 13, plat.y + Math.floor(plat.h * 0.55), 2, Math.ceil((plat.h - 5) * 0.45));
      }
      octx.fillRect(plat.x + 2, plat.y + Math.floor(plat.h * 0.55), plat.w - 4, 1.5);
      octx.fillStyle = theme.accentHex;
      octx.fillRect(plat.x + 5, plat.y + 7, 10, 4);
      octx.fillRect(plat.x + plat.w - 15, plat.y + 7, 10, 4);
      octx.fillStyle = theme.pillarDark;
      octx.fillRect(plat.x + 12, plat.y + plat.h, 20, 14);
      octx.fillRect(plat.x + plat.w - 32, plat.y + plat.h, 20, 14);
      octx.fillRect(plat.x + 16, plat.y + plat.h + 14, 12, 6);
      octx.fillRect(plat.x + plat.w - 28, plat.y + plat.h + 14, 12, 6);
      octx.fillStyle = theme.pillarHighlight;
      octx.fillRect(plat.x + 14, plat.y + plat.h, 16, 3);
      octx.fillRect(plat.x + plat.w - 30, plat.y + plat.h, 16, 3);
      if (plat.w >= 360) {
        const midX = Math.round(plat.x + plat.w * 0.5);
        octx.fillStyle = theme.pillarDark;
        octx.fillRect(midX - 10, plat.y + plat.h, 20, 14);
        octx.fillStyle = theme.pillarHighlight;
        octx.fillRect(midX - 8, plat.y + plat.h, 16, 3);
      }
    }

    return off;
  }

  private renderGothicCathedralBackdrop(
    ctx: CanvasRenderingContext2D,
    camX: number,
    camY: number
  ): void {
    const activeW = this.currentLayout.worldW;
    const activeH = this.currentLayout.worldH;
    const sx = Math.max(0, Math.floor(camX - 24));
    const sy = Math.max(0, Math.floor(camY - 12));
    const sw = Math.max(1, Math.min(activeW - sx, Math.ceil(this.visibleWorldW + 48)));
    const sh = Math.max(1, Math.min(activeH - sy, Math.ceil(this.visibleWorldH + 24)));
    if (!safeDrawImageSliced(ctx, this.getStageBackdrop(this.stage, this.currentLayout), sx, sy, sw, sh, sx, sy, sw, sh)) {
      ctx.fillStyle = '#11141D';
      ctx.fillRect(sx, sy, sw, sh);
    }

    const theme = getStageTheme(this.stage);
    const torchPillars = [90, 380, 720, 1060, 1400, 1740, 2080, 2420, 2760, 3100, 3440];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.72;
    for (let i = 0; i < torchPillars.length; i++) {
      const x = torchPillars[i];
      if (x + 180 < camX || x - 140 > camX + this.visibleWorldW) continue;
      const glowRadius = 118 + Math.sin(this.ambientTime * 14 + i) * 8;
      safeDrawImage(ctx, this.warmGlowCanvas, x + 34 - glowRadius, 360 - glowRadius, glowRadius * 2, glowRadius * 2);
    }
    ctx.restore();

    for (let i = 0; i < torchPillars.length; i++) {
      const x = torchPillars[i];
      if (x + 120 < camX || x - 80 > camX + this.visibleWorldW) continue;
      const flicker = Math.sin(this.ambientTime * 11 + i * 2) * 2;
      ctx.fillStyle = '#1F2937';
      ctx.fillRect(x + 31, 366, 6, 18);
      ctx.fillStyle = theme.torchOuter;
      ctx.fillRect(x + 26, 358, 16, 10);
      ctx.fillStyle = '#F97316';
      ctx.fillRect(x + 28, 346 + flicker, 12, 13);
      ctx.fillStyle = theme.torchInner;
      ctx.fillRect(x + 31, 350 + flicker, 6, 8);
    }

    this.renderLocalizedWeather(ctx, camX, camY);
  }

  private renderLocalizedWeather(
    ctx: CanvasRenderingContext2D,
    camX: number,
    camY: number
  ): void {
    const weather = getStageWeather(this.stage).type;
    const activeW = this.currentLayout.worldW;
    const viewMinX = camX - 40;
    const viewMaxX = camX + this.visibleWorldW + 40;
    const viewMinY = camY - 30;
    const viewMaxY = camY + this.visibleWorldH + 30;

    if (weather === 'ash_mist' || weather === 'spectral_fog') {
      const mistShift = (this.ambientTime * (weather === 'ash_mist' ? 28 : -24)) % 320;
      ctx.fillStyle =
        weather === 'spectral_fog'
          ? 'rgba(192, 132, 252, 0.09)'
          : 'rgba(148, 163, 184, 0.08)';
      for (let x = -320; x < activeW + 320; x += 320) {
        const mx = Math.round(x + mistShift);
        if (mx + 280 < viewMinX || mx - 280 > viewMaxX) continue;
        ctx.fillRect(mx, 640, 240, 52);
        ctx.fillRect(Math.round(x - mistShift * 0.6), 410, 280, 36);
      }
    } else if (weather === 'abyssal_storm') {
      const flashCycle = this.ambientTime % 6.5;
      if (flashCycle < 0.12) {
        ctx.fillStyle = 'rgba(192, 132, 252, 0.1)';
        ctx.fillRect(Math.max(0, camX - 10), Math.max(0, camY - 10), this.visibleWorldW + 20, this.visibleWorldH + 20);
      }
    }

    if (weather === 'amethyst_rain' || weather === 'abyssal_storm') {
      const isStorm = weather === 'abyssal_storm';
      const buckets = isStorm ? 3 : 2;
      const colors = isStorm
        ? ['#E9D5FF', '#FB923C', '#D946EF']
        : ['#9333EA', '#C084FC'];
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.62;
      for (let b = 0; b < buckets; b++) {
        ctx.strokeStyle = colors[b];
        ctx.beginPath();
        for (let i = b; i < this.weatherParticles.length; i += buckets) {
          const p = this.weatherParticles[i];
          if (p.x < viewMinX || p.x > viewMaxX || p.y < viewMinY || p.y > viewMaxY) continue;
          const rx = Math.round(p.x);
          const ry = Math.round(p.y);
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - (isStorm ? 6 : 4), ry + p.len + (isStorm ? 6 : 0));
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      return;
    }

    for (let i = 0; i < this.weatherParticles.length; i++) {
      const p = this.weatherParticles[i];
      if (p.x < viewMinX || p.x > viewMaxX || p.y < viewMinY || p.y > viewMaxY) continue;
      ctx.globalAlpha = p.alpha;
      if (weather === 'violet_embers') {
        ctx.fillStyle = i % 3 === 0 ? '#FB923C' : i % 2 === 0 ? '#A855F7' : '#FDE68A';
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      } else if (weather === 'ash_mist') {
        ctx.fillStyle = i % 3 === 0 ? '#64748B' : '#94A3B8';
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size + 1, 2);
      } else {
        ctx.fillStyle = i % 2 === 0 ? '#C084FC' : '#E2E8F0';
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size + 2, p.size);
      }
    }
    ctx.globalAlpha = 1;
  }
}
