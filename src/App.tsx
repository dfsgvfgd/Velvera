import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { BgmLibraryModal } from './components/BgmLibraryModal';
import { CatMerchantModal } from './components/CatMerchantModal';
import { CharacterPassivesModal } from './components/CharacterPassivesModal';
import { DungeonHud } from './components/DungeonHud';
import { InventoryModal, type PendingSubSkillOffer } from './components/InventoryModal';
import { LobbyHud } from './components/LobbyHud';
import { SanctumModal, type SanctumScope, type SanctumTab } from './components/SanctumModal';
import { SubSkillItemCatalogModal } from './components/SubSkillItemCatalogModal';
import { getScopeForSanctumTab } from './game/sanctumNav';
import { SettingsModal } from './components/SettingsModal';
import {
  ChestRewardModal,
  EndRunModal,
  PauseModal,
  StageDraftModal,
  StageSelectModal,
  SupplyChestOfferModal,
} from './components/StatusModals';
import {
  StoryDialogueOverlay,
  StoryModeModal,
  type StoryCutsceneState,
} from './components/StoryModal';
import { StarterSelectModal } from './components/StarterSelectModal';
import { TitleScreen } from './components/TitleScreen';
import { WeaponShopModal } from './components/WeaponShopModal';
import { OfflineIndicator } from './components/PWAInstallButton';
import { UpdateBannerModal } from './components/UpdateBannerModal';
import { gameAudio } from './engine/audio';
import { DungeonEngine } from './engine/dungeonEngine';
import {
  claimAchievementReward,
  claimDailyQuestReward,
  claimDailyReward,
  claimEventBannerReward,
  claimGemsAdReward,
  getClaimableAchievementCount,
  getClaimableDailyQuestCount,
  getNextClaimableDailyDay,
  getUnreadEventCount,
  performSinglePull,
  performTenPull,
  syncDailyQuestDate,
  syncGemsAdsDate,
  trackDailyQuestProgress,
} from './game/gacha';
import { getUiStrings } from './game/i18n';
import {
  claimBestiaryReward,
  forgeWeapon,
  purchaseWeaponSkin,
  rollBossChestSkill,
  rollStageRunDraft,
  rollTombActiveSkill,
  upgradeCharacterActiveSkill,
  upgradeCharacterLevel,
} from './game/progression';
import {
  clearSavedDungeonRun,
  getCharacterLevel,
  getTodayDateKey,
  hasExistingSaveData,
  isCharacterUnlocked,
  loadSaveData,
  persistMobileControls,
  persistSaveData,
  resetSaveData,
  saveActiveRunToSaveData,
} from './game/storage';
import {
  completeStoryChapter,
  createInitialStoryProgress,
  getStoryChapterDef,
  getStoryLocationBadge,
  resetCharacterStoryProgress,
  STORY_CHAPTER_COUNT,
} from './game/story';
import type {
  AchievementId,
  ActiveSkillId,
  AnySkillId,
  AudioSettings,
  BladeAuraId,
  BladeStyleId,
  CatMerchantOffer,
  CharacterId,
  ChestChoiceOption,
  DailyQuestId,
  GameScreenState,
  HudSnapshot,
  Keybindings,
  LanguageCode,
  LobbyInteractableKind,
  LobbyRoomId,
  LyraWeaponId,
  LyriaWeaponId,
  MobileControlsSettings,
  MonsterType,
  PullRecord,
  RenWeaponId,
  RunBuffId,
  RunItemDef,
  RunSummary,
  RunTempBuffId,
  SaveData,
  ScytheWeaponId,
  SkillDraftOption,
  StageDebuffNotice,
  SubSkillId,
  WeaponEnchantId,
  WitchWeaponId,
} from './game/types';

const INITIAL_HUD: HudSnapshot = {
  characterId: 'velvera',
  lobbyRoom: 'main',
  nearLobbyObject: null,
  dummyLastHit: 0,
  dummyMaxHit: 0,
  dummyDps: 0,
  hp: 100,
  maxHp: 100,
  mp: 100,
  maxMp: 100,
  isEndlessMp: false,
  activeSkillCount: 3,
  weaknessSightActive: false,
  renHitCount: 0,
  weaknessSight50Active: false,
  itemsSubSkillsLocked: false,
  silver: 0,
  stage: 1,
  subStage: 1,
  isBossRoom: false,
  bossName: null,
  bossHp: 0,
  bossMaxHp: 0,
  bossBarHp: 0,
  bossBarMaxHp: 0,
  bossBarsRemaining: 0,
  bossTotalBars: 0,
  monstersAlive: 0,
  portalReady: false,
  portalSpawnProgress: 1,
  portalSide: null,
  chestReady: false,
  chestOpened: false,
  nearInteractable: null,
  autoCombat: true,
  auraOverdriveSec: 0,
  abyssalShieldSec: 0,
  hasDoubleJump: false,
  combo: 0,
  comboTimerPct: 0,
  comboChain: {
    sequence: [],
    windowRemainingSec: 0,
    activeBuffName: null,
    buffRemainingSec: 0,
    atkSpeedBonusPct: 0,
    damageBonusPct: 0,
  },
  score: 0,
  kills: 0,
  elapsedSec: 0,
  skillCooldowns: [0, 0, 0],
  skillMaxCooldowns: [5.5, 4.5, 5],
  runSubSkills: [],
  subSkillCooldowns: [],
  subSkillMaxCooldowns: [],
  runInventory: [],
  activeSynergies: [],
  activeItemSubCombos: [],
  dashCooldown: 0,
  inRunBanner: null,
  lobbyTransition: {
    phase: 'none',
    alpha: 0,
    targetRoom: null,
  },
  minimap: {
    worldW: 3600,
    worldH: 920,
    playerX: 500,
    playerY: 790,
    portal: null,
    bossChest: null,
    tomb: { x: 1795, y: 328, opened: false },
    catMerchant: null,
    supplyChests: [],
    platforms: [],
    floorSegments: [],
  },
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<DungeonEngine | null>(null);

  const [hasSave, setHasSave] = useState<boolean>(() => hasExistingSaveData());
  const [save, setSave] = useState<SaveData>(() => loadSaveData());
  const saveRef = useRef<SaveData>(save);
  saveRef.current = save;

  const [screen, setScreen] = useState<GameScreenState>('title');
  const screenRef = useRef<GameScreenState>(screen);
  screenRef.current = screen;

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [sanctumOpen, setSanctumOpen] = useState(false);
  const [sanctumScope, setSanctumScope] = useState<SanctumScope>('character');
  const [sanctumTab, setSanctumTab] = useState<SanctumTab>('skills');
  const [weaponShopOpen, setWeaponShopOpen] = useState(false);
  const [catShopOpen, setCatShopOpen] = useState(false);
  const [catOffers, setCatOffers] = useState<CatMerchantOffer[]>([]);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [pendingDropItem, setPendingDropItem] = useState<RunItemDef | null>(null);
  const [pendingSubSkill, setPendingSubSkill] = useState<PendingSubSkillOffer | null>(null);
  const [supplyChestOffer, setSupplyChestOffer] = useState<{
    chestIndex: number;
    options: ChestChoiceOption[];
  } | null>(null);
  const [suspendedChestOffer, setSuspendedChestOffer] = useState<{
    chestIndex: number;
    options: ChestChoiceOption[];
  } | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [bgmLibraryOpen, setBgmLibraryOpen] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [passivesOpen, setPassivesOpen] = useState(false);
  const [stageSelectOpen, setStageSelectOpen] = useState(false);
  const [latestPulls, setLatestPulls] = useState<PullRecord[]>([]);
  const [chestReward, setChestReward] = useState<{
    stage: number;
    skillId: AnySkillId;
    newLevel: number;
    autoEquipped: boolean;
    isSubSkill?: boolean;
    source?: 'boss' | 'tomb';
    renLocked?: boolean;
    bonusGold?: number;
    bonusEssence?: number;
  } | null>(null);
  const [stageDraft, setStageDraft] = useState<{
    nextStage: number;
    nextSubStage: number;
    options: SkillDraftOption[];
    debuffs?: StageDebuffNotice[];
  } | null>(null);
  const [runSummary, setRunSummary] = useState<RunSummary | null>(null);
  const [storyModalOpen, setStoryModalOpen] = useState(false);
  const [starterSelectOpen, setStarterSelectOpen] = useState(false);
  const [storySelectedHeroId, setStorySelectedHeroId] = useState<CharacterId>('velvera');
  const [storySession, setStorySession] = useState<{
    characterId: CharacterId;
    chapterNumber: number;
  } | null>(null);
  const storySessionRef = useRef<{ characterId: CharacterId; chapterNumber: number } | null>(null);
  storySessionRef.current = storySession;
  const [storyCutscene, setStoryCutscene] = useState<StoryCutsceneState | null>(null);
  const [storyFadeOverlay, setStoryFadeOverlay] = useState(false);
  const storyFadeTimerRef = useRef<number | null>(null);
  const [engineError, setEngineError] = useState<string | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);

  const clearStoryFade = useCallback(() => {
    if (storyFadeTimerRef.current !== null) {
      window.clearTimeout(storyFadeTimerRef.current);
      storyFadeTimerRef.current = null;
    }
    setStoryFadeOverlay(false);
  }, []);

  const triggerStoryFade = useCallback(() => {
    if (storyFadeTimerRef.current !== null) {
      window.clearTimeout(storyFadeTimerRef.current);
    }
    setStoryFadeOverlay(true);
    storyFadeTimerRef.current = window.setTimeout(() => {
      storyFadeTimerRef.current = null;
      setStoryFadeOverlay(false);
    }, 260);
  }, []);

  useEffect(() => {
    if (screen === 'title' || screen === 'lobby' || screen === 'gameover') {
      clearStoryFade();
    }
  }, [screen, clearStoryFade]);

  useEffect(() => {
    if (!storyFadeOverlay) return;
    const watchdog = window.setTimeout(() => {
      clearStoryFade();
    }, 520);
    return () => window.clearTimeout(watchdog);
  }, [storyFadeOverlay, clearStoryFade]);

  const updateSave = useCallback((updater: (prev: SaveData) => SaveData) => {
    setSave((prev) => {
      const next = updater(prev);
      saveRef.current = next;
      persistSaveData(next);
      setHasSave(true);
      engineRef.current?.updateSaveData(next);
      return next;
    });
  }, []);

  const tryLockLandscape = useCallback(() => {
    try {
      const ori = window.screen?.orientation as { lock?: (mode: string) => Promise<void> } | undefined;
      ori?.lock?.('landscape')?.catch?.(() => {});
    } catch {
      // Orientation lock unsupported in desktop/embedded browsers
    }
  }, []);

  // Sync saved audio settings, daily quest date & gems ads date on initial mount
  useEffect(() => {
    gameAudio.setAudioSettings(saveRef.current.audioSettings);
    const todayKey = getTodayDateKey();
    if (
      saveRef.current.dailyQuests?.dateKey !== todayKey ||
      saveRef.current.gemsAds?.dateKey !== todayKey
    ) {
      setSave((prev) => {
        const next = syncGemsAdsDate(syncDailyQuestDate(prev, todayKey), todayKey);
        saveRef.current = next;
        return next;
      });
    }
  }, []);

  // Keep body[data-state] synced with screen state
  useEffect(() => {
    document.body.dataset.state = screen;
  }, [screen]);

  // Detect coarse pointer / mobile screens & portrait orientation
  useEffect(() => {
    const checkViewport = () => {
      const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
      const minDim = Math.min(window.innerWidth, window.innerHeight);
      setIsTouchDevice(coarse || minDim <= 540 || window.innerWidth <= 900);
      setIsPortrait(window.innerHeight > window.innerWidth);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);
    window.addEventListener('orientationchange', checkViewport);
    return () => {
      window.removeEventListener('resize', checkViewport);
      window.removeEventListener('orientationchange', checkViewport);
    };
  }, []);

  // Block mobile downward pull-to-refresh outside internal modal scroll containers
  useEffect(() => {
    let startY = 0;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        startY = e.touches[0].clientY;
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (target?.tagName === 'INPUT') return;
      const scrollEl = target?.closest('.abyss-scroll') as HTMLElement | null;
      const deltaY = e.touches[0].clientY - startY;
      if (!scrollEl) {
        e.preventDefault();
        return;
      }
      const atTop = scrollEl.scrollTop <= 0;
      const atBottom = scrollEl.scrollTop + scrollEl.clientHeight >= scrollEl.scrollHeight - 1;
      if ((atTop && deltaY > 0) || (atBottom && deltaY < 0)) {
        e.preventDefault();
      }
    };
    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      document.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('touchmove', onTouchMove);
    };
  }, []);

  const setGameScreen = useCallback((next: GameScreenState) => {
    screenRef.current = next;
    setScreen(next);
    document.body.dataset.state = next;
    engineRef.current?.setMode(next);
  }, []);

  const enterLobby = useCallback(
    (room: LobbyRoomId = 'main') => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      clearStoryFade();
      setSanctumOpen(false);
      setWeaponShopOpen(false);
      setCatShopOpen(false);
      setCatOffers([]);
      setInventoryOpen(false);
      setPendingDropItem(null);
      setPendingSubSkill(null);
      setSupplyChestOffer(null);
      setSuspendedChestOffer(null);
      setSettingsOpen(false);
      setBgmLibraryOpen(false);
      setCatalogOpen(false);
      setPassivesOpen(false);
      setStageSelectOpen(false);
      setChestReward(null);
      setStageDraft(null);
      setRunSummary(null);
      setStoryModalOpen(false);
      setStarterSelectOpen(false);
      setStoryCutscene(null);
      setStorySession(null);
      screenRef.current = 'lobby';
      setScreen('lobby');
      document.body.dataset.state = 'lobby';
      engineRef.current?.enterLobby(room);
      canvasRef.current?.focus();
    },
    [clearStoryFade]
  );

  const handlePlayNewGame = useCallback(() => {
    gameAudio.playClick();
    tryLockLandscape();
    setStarterSelectOpen(true);
  }, [tryLockLandscape]);

  const handleConfirmNewGame = useCallback(
    (starterId: CharacterId) => {
      gameAudio.playChestOrGacha(true);
      tryLockLandscape();
      const keepLanguage: LanguageCode = saveRef.current.language ?? 'id';
      const baseFresh = resetSaveData(starterId);
      const fresh: SaveData =
        keepLanguage === baseFresh.language ? baseFresh : { ...baseFresh, language: keepLanguage };
      if (fresh !== baseFresh) {
        persistSaveData(fresh);
      }
      saveRef.current = fresh;
      setSave(fresh);
      setHasSave(true);
      setLatestPulls([]);
      setStorySelectedHeroId(starterId);
      setStarterSelectOpen(false);
      gameAudio.setAudioSettings(fresh.audioSettings);
      engineRef.current?.updateSaveData(fresh);
      enterLobby('main');
    },
    [enterLobby, tryLockLandscape]
  );

  const handleContinue = useCallback(() => {
    if (!hasSave) return;
    gameAudio.playClick();
    tryLockLandscape();
    enterLobby('main');
  }, [hasSave, enterLobby, tryLockLandscape]);

  const startDungeon = useCallback(
    (stage = 1) => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      tryLockLandscape();
      clearStoryFade();
      updateSave((prev) => clearSavedDungeonRun(prev));
      setSanctumOpen(false);
      setWeaponShopOpen(false);
      setCatShopOpen(false);
      setCatOffers([]);
      setInventoryOpen(false);
      setPendingDropItem(null);
      setPendingSubSkill(null);
      setSupplyChestOffer(null);
      setSuspendedChestOffer(null);
      setSettingsOpen(false);
      setCatalogOpen(false);
      setStageSelectOpen(false);
      setChestReward(null);
      setStageDraft(null);
      setRunSummary(null);
      setStoryModalOpen(false);
      setStoryCutscene(null);
      setStorySession(null);
      setGameScreen('playing');
      engineRef.current?.startNewRun(stage, 1);
      canvasRef.current?.focus();
    },
    [clearStoryFade, setGameScreen, tryLockLandscape, updateSave]
  );

  const launchStoryChapterBattle = useCallback(
    (characterId: CharacterId, chapterNumber: number) => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      tryLockLandscape();
      const ch = getStoryChapterDef(characterId, chapterNumber);
      triggerStoryFade();
      setSanctumOpen(false);
      setWeaponShopOpen(false);
      setCatShopOpen(false);
      setCatOffers([]);
      setInventoryOpen(false);
      setPendingDropItem(null);
      setPendingSubSkill(null);
      setSupplyChestOffer(null);
      setSuspendedChestOffer(null);
      setSettingsOpen(false);
      setCatalogOpen(false);
      setStageSelectOpen(false);
      setChestReward(null);
      setStageDraft(null);
      setRunSummary(null);
      setStoryModalOpen(false);
      setStoryCutscene(null);
      setStorySession({ characterId, chapterNumber });
      setGameScreen('playing');
      engineRef.current?.startNewRun(ch.stageNumber, ch.startSubStage, {
        storyCharacterId: characterId,
        targetEndSubStage: ch.endSubStage,
      });
      canvasRef.current?.focus();
    },
    [setGameScreen, triggerStoryFade, tryLockLandscape]
  );

  const handleOpenStoryPrologue = useCallback(
    (characterId: CharacterId, chapterNumber: number) => {
      gameAudio.playClick();
      tryLockLandscape();
      setStorySelectedHeroId(characterId);
      setStoryModalOpen(false);
      setStorySession({ characterId, chapterNumber });
      setStoryCutscene({
        phase: 'prologue',
        characterId,
        chapterNumber,
        lineIndex: 0,
        showEpilogue: false,
      });
    },
    [tryLockLandscape]
  );

  const handleExitStoryToChapters = useCallback(() => {
    gameAudio.playClick();
    clearStoryFade();
    setStoryCutscene(null);
    setStorySession(null);
    setRunSummary(null);
    setChestReward(null);
    setStageDraft(null);
    setInventoryOpen(false);
    setCatShopOpen(false);
    setSupplyChestOffer(null);
    setGameScreen('title');
    setStoryModalOpen(true);
  }, [clearStoryFade, setGameScreen]);

  const handleAdvanceStoryDialogue = useCallback(() => {
    if (!storyCutscene) return;
    gameAudio.playClick();
    const ch = getStoryChapterDef(storyCutscene.characterId, storyCutscene.chapterNumber);
    const lines = storyCutscene.phase === 'prologue' ? ch.prologue : ch.outro;
    if (storyCutscene.lineIndex < lines.length - 1) {
      setStoryCutscene({
        ...storyCutscene,
        lineIndex: storyCutscene.lineIndex + 1,
      });
      return;
    }
    if (storyCutscene.phase === 'prologue') {
      launchStoryChapterBattle(storyCutscene.characterId, storyCutscene.chapterNumber);
      return;
    }
    // End of chapter outro
    if (storyCutscene.chapterNumber >= STORY_CHAPTER_COUNT) {
      setStoryCutscene({
        ...storyCutscene,
        showEpilogue: true,
      });
      return;
    }
    handleExitStoryToChapters();
  }, [handleExitStoryToChapters, launchStoryChapterBattle, storyCutscene]);

  const handleSkipStoryDialogue = useCallback(() => {
    if (!storyCutscene) return;
    gameAudio.playClick();
    if (storyCutscene.phase === 'prologue') {
      launchStoryChapterBattle(storyCutscene.characterId, storyCutscene.chapterNumber);
      return;
    }
    if (storyCutscene.chapterNumber >= STORY_CHAPTER_COUNT && !storyCutscene.showEpilogue) {
      setStoryCutscene({
        ...storyCutscene,
        showEpilogue: true,
      });
      return;
    }
    handleExitStoryToChapters();
  }, [handleExitStoryToChapters, launchStoryChapterBattle, storyCutscene]);

  const resumeSavedDungeon = useCallback(() => {
    const saved = saveRef.current.savedDungeonRun;
    if (!saved || saved.hp <= 0) return;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    tryLockLandscape();
    clearStoryFade();
    setSanctumOpen(false);
    setWeaponShopOpen(false);
    setCatShopOpen(false);
    setCatOffers([]);
    setInventoryOpen(false);
    setPendingDropItem(null);
    setPendingSubSkill(null);
    setSupplyChestOffer(null);
    setSuspendedChestOffer(null);
    setSettingsOpen(false);
    setCatalogOpen(false);
    setStageSelectOpen(false);
    setChestReward(null);
    setStageDraft(null);
    setRunSummary(null);
    setStoryModalOpen(false);
    setStoryCutscene(null);
    setStorySession(null);
    setGameScreen('playing');
    engineRef.current?.resumeSavedRun(saved);
    canvasRef.current?.focus();
  }, [clearStoryFade, setGameScreen, tryLockLandscape]);

  const exitDungeonToLobby = useCallback(
    (saveProgress: boolean) => {
      if (saveProgress && !storySessionRef.current) {
        const snapshot = engineRef.current?.exportSavedRunSnapshot() ?? null;
        if (snapshot) {
          updateSave((prev) => saveActiveRunToSaveData(prev, snapshot));
        }
      }
      enterLobby('main');
    },
    [enterLobby, updateSave]
  );

  const handlePause = useCallback(() => {
    if (screenRef.current === 'playing') {
      setGameScreen('paused');
    } else if (screenRef.current === 'paused') {
      setGameScreen('playing');
      canvasRef.current?.focus();
    }
  }, [setGameScreen]);

  const openSanctum = useCallback((tab: SanctumTab, scope?: SanctumScope) => {
    gameAudio.playClick();
    if (screenRef.current === 'playing') {
      engineRef.current?.setMode('paused');
      screenRef.current = 'paused';
      setScreen('paused');
    }
    setSanctumScope(scope ?? getScopeForSanctumTab(tab));
    setSanctumTab(tab);
    setSanctumOpen(true);
  }, []);

  const closeSanctum = useCallback(() => {
    gameAudio.playClick();
    setSanctumOpen(false);
    canvasRef.current?.focus();
  }, []);

  const openInventoryModal = useCallback((dropItem: RunItemDef | null = null) => {
    gameAudio.playClick();
    if (screenRef.current === 'playing') {
      engineRef.current?.setMode('paused');
      screenRef.current = 'paused';
      setScreen('paused');
    }
    const activeChar = storySessionRef.current?.characterId ?? saveRef.current.selectedCharacter;
    setPendingDropItem(activeChar === 'ren' ? null : dropItem);
    setInventoryOpen(true);
  }, []);

  const closeInventoryModal = useCallback(() => {
    gameAudio.playClick();
    setPendingDropItem(null);
    setPendingSubSkill(null);
    setInventoryOpen(false);
    if (screenRef.current === 'paused') {
      engineRef.current?.setMode('playing');
      screenRef.current = 'playing';
      setScreen('playing');
    }
    canvasRef.current?.focus();
  }, []);

  const cancelPendingItemSwap = useCallback(() => {
    gameAudio.playClick();
    setPendingDropItem(null);
    setInventoryOpen(false);
    if (suspendedChestOffer) {
      setSupplyChestOffer(suspendedChestOffer);
      setSuspendedChestOffer(null);
      return;
    }
    if (screenRef.current === 'paused') {
      engineRef.current?.setMode('playing');
      screenRef.current = 'playing';
      setScreen('playing');
    }
    canvasRef.current?.focus();
  }, [suspendedChestOffer]);

  const cancelPendingSubSkillSwap = useCallback(() => {
    gameAudio.playClick();
    setPendingSubSkill(null);
    setInventoryOpen(false);
    engineRef.current?.reopenTomb();
    if (screenRef.current === 'paused') {
      engineRef.current?.setMode('playing');
      screenRef.current = 'playing';
      setScreen('playing');
    }
    canvasRef.current?.focus();
  }, []);

  const callbacksRef = useRef({
    onHudUpdate: (nextHud: HudSnapshot) => {
      setHud(nextHud);
    },
    onChestReward: (stage: number) => {
      const activeChar = storySessionRef.current?.characterId ?? saveRef.current.selectedCharacter;
      const isRenHero = activeChar === 'ren';
      updateSave((prev) => ({
        ...prev,
        gems: prev.gems + 160,
        gold: prev.gold + 350 + stage * 90,
        forgeShards: prev.forgeShards + 8 + stage * 2,
        skillEssence: prev.skillEssence + 18 + stage * 4,
      }));
      screenRef.current = 'paused';
      setScreen('paused');
      document.body.dataset.state = 'paused';
      engineRef.current?.setMode('paused');
      if (isRenHero) {
        setChestReward({
          stage,
          source: 'boss',
          skillId: 'ren_blink',
          newLevel: 1,
          autoEquipped: false,
          isSubSkill: false,
          renLocked: true,
        });
        return;
      }
      const currentSubs = engineRef.current?.getRunSubSkills() ?? [];
      const reward = rollBossChestSkill(currentSubs);
      // Sub-skill is strictly stage-only; persistent save only receives Gold/Gems/Shards/Essence
      engineRef.current?.applyChestSubSkill(reward.skillId, reward.newLevel);
      setChestReward({ stage, source: 'boss', ...reward });
    },
    onTombReward: (stage: number) => {
      updateSave((prev) => trackDailyQuestProgress(prev, 'chestsOpened', 1, getTodayDateKey()));
      const activeChar = storySessionRef.current?.characterId ?? saveRef.current.selectedCharacter;
      if (activeChar === 'ren') {
        const bonusGold = 220;
        const bonusEssence = 14;
        updateSave((prev) => ({
          ...prev,
          gold: prev.gold + bonusGold,
          skillEssence: prev.skillEssence + bonusEssence,
        }));
        screenRef.current = 'paused';
        setScreen('paused');
        document.body.dataset.state = 'paused';
        engineRef.current?.setMode('paused');
        setChestReward({
          stage,
          source: 'tomb',
          skillId: 'ren_blink',
          newLevel: 1,
          autoEquipped: false,
          isSubSkill: false,
          renLocked: true,
          bonusGold,
          bonusEssence,
        });
        return;
      }
      const currentSubs = engineRef.current?.getRunSubSkills() ?? [];
      const reward = rollTombActiveSkill(currentSubs);
      if (reward.needsSwap) {
        if (screenRef.current === 'playing') {
          engineRef.current?.setMode('paused');
          screenRef.current = 'paused';
          setScreen('paused');
          document.body.dataset.state = 'paused';
        }
        setPendingDropItem(null);
        setPendingSubSkill({ skillId: reward.skillId, newLevel: reward.newLevel, source: 'tomb' });
        setInventoryOpen(true);
        return;
      }
      engineRef.current?.applyChestSubSkill(reward.skillId, reward.newLevel);
      screenRef.current = 'paused';
      setScreen('paused');
      document.body.dataset.state = 'paused';
      engineRef.current?.setMode('paused');
      setChestReward({ stage, source: 'tomb', ...reward });
    },
    onChestChoiceOffer: (chestIndex: number, options: ChestChoiceOption[]) => {
      if (screenRef.current === 'playing') {
        screenRef.current = 'paused';
        setScreen('paused');
        document.body.dataset.state = 'paused';
      }
      setSupplyChestOffer({ chestIndex, options });
    },
    onStageDraftRequest: (nextStage: number, nextSubStage: number) => {
      updateSave((prev) => trackDailyQuestProgress(prev, 'stagesCleared', 1, getTodayDateKey()));
      screenRef.current = 'paused';
      setScreen('paused');
      document.body.dataset.state = 'paused';
      const currentSubs = engineRef.current?.getRunSubSkills() ?? [];
      const activeBuffs = engineRef.current?.getRunBuffIds() ?? [];
      const activeDebuffs = engineRef.current?.getRunDebuffIds() ?? [];
      const debuffCount = nextSubStage === 1 && nextStage > 1 ? 2 : 1;
      const activeChar = storySessionRef.current?.characterId ?? saveRef.current.selectedCharacter;
      const effectiveDraftSave: SaveData = storySessionRef.current
        ? {
            ...saveRef.current,
            selectedCharacter: activeChar,
            characterLevel: getCharacterLevel(saveRef.current, activeChar),
          }
        : saveRef.current;
      const { options, debuffs } = rollStageRunDraft(
        effectiveDraftSave,
        currentSubs,
        activeBuffs,
        activeDebuffs,
        debuffCount,
        Math.random,
        saveRef.current.language ?? 'id'
      );
      setStageDraft({ nextStage, nextSubStage, options, debuffs });
    },
    onMonsterKilled: (kind: MonsterType) => {
      updateSave((prev) =>
        trackDailyQuestProgress(
          {
            ...prev,
            bestiaryKills: {
              ...prev.bestiaryKills,
              [kind]: (prev.bestiaryKills[kind] ?? 0) + 1,
            },
          },
          'kills',
          1,
          getTodayDateKey()
        )
      );
    },
    onSupplyChestLoot: (loot: { gold: number; shards: number; essence: number }) => {
      updateSave((prev) =>
        trackDailyQuestProgress(
          {
            ...prev,
            gold: prev.gold + loot.gold,
            forgeShards: prev.forgeShards + loot.shards,
            skillEssence: prev.skillEssence + loot.essence,
          },
          'chestsOpened',
          1,
          getTodayDateKey()
        )
      );
    },
    onInventoryFullDrop: (item: RunItemDef) => {
      openInventoryModal(item);
    },
    onOpenInventory: () => {
      openInventoryModal(null);
    },
    onCatMerchantOpen: () => {
      gameAudio.playClick();
      if (screenRef.current === 'playing') {
        engineRef.current?.setMode('paused');
        screenRef.current = 'paused';
        setScreen('paused');
        document.body.dataset.state = 'paused';
      }
      setCatOffers([...(engineRef.current?.getCatMerchantOffers() ?? [])]);
      setCatShopOpen(true);
    },
    onLobbyInteract: (kind: LobbyInteractableKind) => {
      if (kind === 'gacha_statue') {
        openSanctum('gacha', 'gacha');
      } else if (kind === 'enchant_altar') {
        openSanctum('weapon', 'weapon');
      } else if (kind === 'weapon_shop') {
        setWeaponShopOpen(true);
      } else if (kind === 'stage_portal') {
        setStageSelectOpen(true);
      }
    },
    onRunEnd: (summary: RunSummary) => {
      setInventoryOpen(false);
      setCatShopOpen(false);
      setCatOffers([]);
      setPendingDropItem(null);
      setPendingSubSkill(null);
      setSupplyChestOffer(null);
      setSuspendedChestOffer(null);
      const activeStory = storySessionRef.current;
      if (activeStory) {
        if (summary.outcome === 'victory') {
          let rewardSummary = { isFirstClear: false, gems: 0, gold: 0, essence: 0 };
          updateSave((prev) => {
            const completed = completeStoryChapter(
              {
                ...prev,
                gems: prev.gems + summary.gemsEarned,
                gold: prev.gold + summary.goldEarned,
                forgeShards: prev.forgeShards + summary.shardsEarned,
                skillEssence: prev.skillEssence + summary.essenceEarned,
                bestScore: Math.max(prev.bestScore, summary.score),
              },
              activeStory.characterId,
              activeStory.chapterNumber
            );
            rewardSummary = {
              isFirstClear: completed.isFirstClear,
              gems: completed.rewardGems,
              gold: completed.rewardGold,
              essence: completed.rewardEssence,
            };
            return trackDailyQuestProgress(completed.nextSave, 'stagesCleared', 1, getTodayDateKey());
          });
          setRunSummary(null);
          screenRef.current = 'paused';
          setScreen('paused');
          document.body.dataset.state = 'paused';
          engineRef.current?.setMode('paused');
          triggerStoryFade();
          setStoryCutscene({
            phase: 'outro',
            characterId: activeStory.characterId,
            chapterNumber: activeStory.chapterNumber,
            lineIndex: 0,
            showEpilogue: false,
            rewardSummary,
          });
          return;
        }
        updateSave((prev) => ({
          ...prev,
          gems: prev.gems + summary.gemsEarned,
          gold: prev.gold + summary.goldEarned,
          forgeShards: prev.forgeShards + summary.shardsEarned,
          skillEssence: prev.skillEssence + summary.essenceEarned,
          bestScore: Math.max(prev.bestScore, summary.score),
        }));
        setRunSummary(summary);
        screenRef.current = 'gameover';
        setScreen('gameover');
        document.body.dataset.state = 'gameover';
        return;
      }
      updateSave((prev) => {
        const cleared = clearSavedDungeonRun({
          ...prev,
          gems: prev.gems + summary.gemsEarned,
          gold: prev.gold + summary.goldEarned,
          forgeShards: prev.forgeShards + summary.shardsEarned,
          skillEssence: prev.skillEssence + summary.essenceEarned,
          highestStage: Math.max(prev.highestStage, summary.stageReached),
          bestScore: Math.max(prev.bestScore, summary.score),
        });
        return summary.outcome === 'victory'
          ? trackDailyQuestProgress(cleared, 'stagesCleared', 1, getTodayDateKey())
          : cleared;
      });
      setRunSummary(summary);
      screenRef.current = 'gameover';
      setScreen('gameover');
      document.body.dataset.state = 'gameover';
    },
    onPauseRequest: () => {
      handlePause();
    },
  });

  // Mount isolated Canvas2D engine once with safe error boundary fallback
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let engine: DungeonEngine | null = null;
    try {
      engine = new DungeonEngine(canvas, saveRef.current, {
        onHudUpdate: (h) => callbacksRef.current.onHudUpdate(h),
        onChestReward: (st) => callbacksRef.current.onChestReward(st),
        onTombReward: (st) => callbacksRef.current.onTombReward(st),
        onChestChoiceOffer: (idx, opts) => callbacksRef.current.onChestChoiceOffer(idx, opts),
        onStageDraftRequest: (ns, nss) => callbacksRef.current.onStageDraftRequest(ns, nss),
        onMonsterKilled: (kind) => callbacksRef.current.onMonsterKilled(kind),
        onSupplyChestLoot: (loot) => callbacksRef.current.onSupplyChestLoot(loot),
        onInventoryFullDrop: (item) => callbacksRef.current.onInventoryFullDrop(item),
        onOpenInventory: () => callbacksRef.current.onOpenInventory(),
        onCatMerchantOpen: () => callbacksRef.current.onCatMerchantOpen(),
        onLobbyInteract: (kind) => callbacksRef.current.onLobbyInteract(kind),
        onRunEnd: (s) => callbacksRef.current.onRunEnd(s),
        onPauseRequest: () => callbacksRef.current.onPauseRequest(),
      });
      engineRef.current = engine;
      setEngineError(null);

      // Support ?autostart=1 (enters Lobby) or ?autostart=dungeon (starts Stage 1-1)
      const params = new URLSearchParams(window.location.search);
      const auto = params.get('autostart');
      if (auto === '1') {
        screenRef.current = 'lobby';
        setScreen('lobby');
        document.body.dataset.state = 'lobby';
        engine.enterLobby('main');
      } else if (
        auto === 'enchant' ||
        auto === 'exterior' ||
        auto === 'exterior2' ||
        auto === 'exterior3' ||
        auto === 'exterior4' ||
        auto === 'kingdom_city'
      ) {
        screenRef.current = 'lobby';
        setScreen('lobby');
        document.body.dataset.state = 'lobby';
        engine.enterLobby(auto);
      } else if (auto === 'dungeon') {
        const stageParam = Math.max(1, Math.min(10, Number(params.get('stage')) || 1));
        const subStageParam = Math.max(1, Math.min(5, Number(params.get('substage')) || 1));
        screenRef.current = 'playing';
        setScreen('playing');
        document.body.dataset.state = 'playing';
        engine.startNewRun(stageParam, subStageParam);
      } else if (auto === 'boss') {
        screenRef.current = 'playing';
        setScreen('playing');
        document.body.dataset.state = 'playing';
        engine.startNewRun(1, 5);
      }
    } catch (err) {
      console.error('[DungeonEngineInitError]', err);
      setEngineError(
        err instanceof Error ? err.message : 'Gagal menginisialisasi Canvas2D engine'
      );
    }

    return () => {
      if (storyFadeTimerRef.current !== null) {
        window.clearTimeout(storyFadeTimerRef.current);
        storyFadeTimerRef.current = null;
      }
      engine?.destroy();
      engineRef.current = null;
    };
  }, []);

  const anyModalOpen =
    sanctumOpen ||
    weaponShopOpen ||
    catShopOpen ||
    inventoryOpen ||
    Boolean(supplyChestOffer) ||
    settingsOpen ||
    bgmLibraryOpen ||
    catalogOpen ||
    passivesOpen ||
    stageSelectOpen ||
    storyModalOpen ||
    starterSelectOpen ||
    Boolean(storyCutscene) ||
    Boolean(chestReward) ||
    Boolean(stageDraft) ||
    (screen === 'gameover' && !sanctumOpen && Boolean(runSummary));

  useEffect(() => {
    engineRef.current?.setModalPaused(anyModalOpen);
  }, [anyModalOpen]);

  const handleUpdateAudioSettings = useCallback(
    (nextAudio: AudioSettings) => {
      gameAudio.setAudioSettings(nextAudio);
      updateSave((prev) => ({
        ...prev,
        audioSettings: nextAudio,
      }));
    },
    [updateSave]
  );

  const handleChangeLanguage = useCallback(
    (language: LanguageCode) => {
      gameAudio.playClick();
      updateSave((prev) => ({
        ...prev,
        language,
      }));
    },
    [updateSave]
  );

  const handleChangeMobileControls = useCallback(
    (mobileControls: MobileControlsSettings) => {
      const normalized = persistMobileControls(mobileControls);
      updateSave((prev) => ({
        ...prev,
        mobileControls: normalized,
      }));
    },
    [updateSave]
  );

  const handleChangeKeybindings = useCallback(
    (nextKeybindings: Keybindings) => {
      gameAudio.playClick();
      updateSave((prev) => ({
        ...prev,
        keybindings: nextKeybindings,
      }));
    },
    [updateSave]
  );

  const handleChangeCombatDisplay = useCallback(
    (next: { showDamageNumbers: boolean; showCombatText: boolean }) => {
      gameAudio.playClick();
      updateSave((prev) => ({
        ...prev,
        showDamageNumbers: next.showDamageNumbers,
        showCombatText: next.showCombatText,
      }));
    },
    [updateSave]
  );

  const toggleMute = useCallback(() => {
    gameAudio.playClick();
    const current = saveRef.current.audioSettings;
    handleUpdateAudioSettings({
      ...current,
      muted: !current.muted,
    });
  }, [handleUpdateAudioSettings]);

  // Global keyboard shortcuts (Mute [M], Pause [Esc/P], Inventory toggle when open)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (settingsOpen) return;
      if (e.code === 'KeyM' && !e.repeat) {
        const current = saveRef.current.audioSettings;
        handleUpdateAudioSettings({
          ...current,
          muted: !current.muted,
        });
      }
      if (inventoryOpen && !pendingDropItem && !e.repeat) {
        if (e.code === saveRef.current.keybindings.inventory || e.code === 'Escape') {
          e.preventDefault();
          closeInventoryModal();
          return;
        }
      }
      if (catShopOpen && !e.repeat && e.code === 'Escape') {
        e.preventDefault();
        setCatShopOpen(false);
        setGameScreen('playing');
        requestAnimationFrame(() => canvasRef.current?.focus());
        return;
      }
      if (catalogOpen && !e.repeat && e.code === 'Escape') {
        e.preventDefault();
        setCatalogOpen(false);
        requestAnimationFrame(() => canvasRef.current?.focus());
        return;
      }
      if (storyModalOpen && !e.repeat && e.code === 'Escape') {
        e.preventDefault();
        setStoryModalOpen(false);
        return;
      }
      if (
        (screenRef.current === 'playing' || screenRef.current === 'paused') &&
        !sanctumOpen &&
        !weaponShopOpen &&
        !catShopOpen &&
        !inventoryOpen &&
        !supplyChestOffer &&
        !settingsOpen &&
        !catalogOpen &&
        !stageSelectOpen &&
        !storyModalOpen &&
        !storyCutscene &&
        !chestReward &&
        !stageDraft &&
        (e.key === 'Escape' || e.code === 'Escape' || e.code === 'KeyP') &&
        !e.repeat
      ) {
        e.preventDefault();
        handlePause();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    sanctumOpen,
    weaponShopOpen,
    catShopOpen,
    inventoryOpen,
    pendingDropItem,
    supplyChestOffer,
    settingsOpen,
    catalogOpen,
    stageSelectOpen,
    storyModalOpen,
    storyCutscene,
    chestReward,
    stageDraft,
    handlePause,
    handleUpdateAudioSettings,
    closeInventoryModal,
    setGameScreen,
  ]);

  const handleSelectCharacter = useCallback(
    (id: CharacterId) => {
      if (!isCharacterUnlocked(saveRef.current, id)) return;
      gameAudio.playClick();
      updateSave((prev) => ({
        ...prev,
        selectedCharacter: id,
        characterLevel: getCharacterLevel(prev, id),
      }));
    },
    [updateSave]
  );

  const handlePullSingle = () => {
    try {
      const base = saveRef.current;
      const res = performSinglePull(base);
      const next = trackDailyQuestProgress(res.nextSave, 'pulls', 1, getTodayDateKey());
      saveRef.current = next;
      persistSaveData(next);
      engineRef.current?.updateSaveData(next);
      setHasSave(true);
      setSave(next);
      setLatestPulls([res.record]);
      gameAudio.playChestOrGacha(res.record.rarity === 'SSR');
    } catch {
      // Insufficient gems guarded in UI
    }
  };

  const handlePullTen = () => {
    try {
      const base = saveRef.current;
      const res = performTenPull(base);
      const next = trackDailyQuestProgress(res.nextSave, 'pulls', 10, getTodayDateKey());
      saveRef.current = next;
      persistSaveData(next);
      engineRef.current?.updateSaveData(next);
      setHasSave(true);
      setSave(next);
      setLatestPulls(res.records);
      const hasSsr = res.records.some((r) => r.rarity === 'SSR');
      gameAudio.playChestOrGacha(hasSsr);
    } catch {
      // Insufficient gems guarded in UI
    }
  };

  const handleClaimDaily = () => {
    try {
      const todayKey = getTodayDateKey();
      const res = claimDailyReward(saveRef.current, todayKey);
      gameAudio.playChestOrGacha(true);
      updateSave(() => res.nextSave);
    } catch {
      // Already claimed today
    }
  };

  const handleClaimDailyQuest = (questId: DailyQuestId) => {
    try {
      const todayKey = getTodayDateKey();
      const res = claimDailyQuestReward(saveRef.current, questId, todayKey);
      gameAudio.playChestOrGacha(true);
      updateSave(() => res.nextSave);
    } catch {
      // Not claimable yet
    }
  };

  const handleWatchGemsAd = () => {
    try {
      const todayKey = getTodayDateKey();
      const res = claimGemsAdReward(saveRef.current, todayKey);
      gameAudio.playChestOrGacha(true);
      updateSave(() => res.nextSave);
    } catch {
      // Daily 3/3 limit exhausted
    }
  };

  const handleClaimAchievement = (achievementId: AchievementId) => {
    try {
      const res = claimAchievementReward(saveRef.current, achievementId);
      gameAudio.playChestOrGacha(true);
      updateSave(() => res.nextSave);
    } catch {
      // Already claimed or target unmet
    }
  };

  const handleClaimEvent = (eventId: string) => {
    gameAudio.playChestOrGacha(false);
    updateSave((prev) => claimEventBannerReward(prev, eventId));
  };

  const handleForgeWeapon = () => {
    try {
      const next = forgeWeapon(saveRef.current);
      gameAudio.playChestOrGacha(false);
      updateSave(() => next);
    } catch {
      // Guarded in UI
    }
  };

  const handleBuyOrEquipWeapon = (
    charId: CharacterId,
    weaponId: ScytheWeaponId | BladeStyleId | LyraWeaponId | WitchWeaponId | LyriaWeaponId | RenWeaponId
  ) => {
    try {
      const next = purchaseWeaponSkin(saveRef.current, charId, weaponId);
      gameAudio.playChestOrGacha(true);
      updateSave(() => next);
    } catch {
      // Guarded in UI
    }
  };

  const handleUpgradeActiveSkill = (skillId: ActiveSkillId) => {
    try {
      const next = upgradeCharacterActiveSkill(saveRef.current, skillId);
      gameAudio.playChestOrGacha(false);
      updateSave(() => next);
    } catch {
      // Guarded in UI
    }
  };

  const handleUpgradeCharacter = () => {
    try {
      const next = upgradeCharacterLevel(saveRef.current);
      gameAudio.playChestOrGacha(false);
      updateSave(() => next);
    } catch {
      // Guarded in UI
    }
  };

  const handleClaimBestiary = (monsterId: MonsterType) => {
    try {
      const next = claimBestiaryReward(saveRef.current, monsterId);
      gameAudio.playChestOrGacha(true);
      updateSave(() => next);
    } catch {
      // Guarded in UI
    }
  };

  const handleSelectStageDraft = (option: SkillDraftOption) => {
    if (!stageDraft) return;
    gameAudio.playChestOrGacha(true);
    if (option.kind === 'sub') {
      engineRef.current?.applyChestSubSkill(option.id as SubSkillId, option.nextLevel);
    } else if (option.kind === 'temp_buff') {
      engineRef.current?.applyTempBuff(option.id as RunTempBuffId);
    } else if (option.kind === 'run_buff') {
      engineRef.current?.applyRunBuff(option.id as RunBuffId);
    }
    engineRef.current?.replaceRunDebuffs((stageDraft.debuffs ?? []).map((d) => d.id));
    const { nextStage, nextSubStage } = stageDraft;
    setStageDraft(null);
    screenRef.current = 'playing';
    setScreen('playing');
    document.body.dataset.state = 'playing';
    engineRef.current?.advanceToRoom(nextStage, nextSubStage);
    requestAnimationFrame(() => canvasRef.current?.focus());
  };

  const handlePickSupplyChestOption = (option: ChestChoiceOption) => {
    const res = engineRef.current?.claimChestChoiceOption(option);
    if (res?.status === 'bag_full' && res.itemDef) {
      setSuspendedChestOffer(supplyChestOffer);
      setSupplyChestOffer(null);
      openInventoryModal(res.itemDef);
      return;
    }
    setSuspendedChestOffer(null);
    setSupplyChestOffer(null);
    setGameScreen('playing');
    requestAnimationFrame(() => canvasRef.current?.focus());
  };

  const openSettingsFromGameplay = useCallback(() => {
    gameAudio.playClick();
    if (screenRef.current === 'playing') {
      setGameScreen('paused');
    }
    setSettingsOpen(true);
  }, [setGameScreen]);

  const todayKey = getTodayDateKey();
  const unreadEvents = getUnreadEventCount(save);
  const dailyClaimable =
    getNextClaimableDailyDay(save, todayKey) !== null ||
    getClaimableDailyQuestCount(save, todayKey) > 0 ||
    getClaimableAchievementCount(save) > 0;
  const activeGameplayCharId: CharacterId =
    storySession?.characterId ?? save.selectedCharacter;
  const equippedSkills =
    activeGameplayCharId === 'luna'
      ? save.lunaEquippedSkills
      : activeGameplayCharId === 'witch'
        ? save.witchEquippedSkills
        : activeGameplayCharId === 'lyria'
          ? save.lyriaEquippedSkills
          : activeGameplayCharId === 'ren'
            ? save.renEquippedSkills
            : activeGameplayCharId === 'lyra'
              ? save.lyraEquippedSkills
              : save.equippedSkills;
  const settingsContext: 'title' | 'lobby' | 'playing' =
    screen === 'title' ? 'title' : screen === 'lobby' ? 'lobby' : 'playing';
  const language: LanguageCode = save.language ?? 'id';
  const uiStrings = getUiStrings(language);
  const storyBannerLabel = storySession
    ? (() => {
        const ch = getStoryChapterDef(storySession.characterId, storySession.chapterNumber);
        const loc = getStoryLocationBadge(ch.locationTag, language);
        const title = language === 'en' ? ch.titleEn : ch.titleId;
        return `${uiStrings.storyModeBtn} · ${uiStrings.storyChapterPrefix} ${ch.chapterNumber} (${loc}): ${title}`;
      })()
    : null;

  return (
    <main className="app-main-container relative bg-[#09090E]">
      {/* Isolated Canvas Mount */}
      <div className="absolute inset-0">
        <canvas
          ref={canvasRef}
          data-testid="dungeon-canvas"
          tabIndex={0}
          className="w-full h-full block outline-none"
        />
      </div>

      {/* Simple Fantasy Temple Title Screen */}
      {screen === 'title' && (
        <TitleScreen
          hasSave={hasSave}
          language={language}
          onPlayNewGame={handlePlayNewGame}
          onContinue={handleContinue}
          onOpenStoryMode={() => {
            gameAudio.playClick();
            tryLockLandscape();
            setStorySelectedHeroId(save.selectedCharacter);
            setStoryModalOpen(true);
          }}
          onOpenSettings={() => {
            gameAudio.playClick();
            setSettingsOpen(true);
          }}
        />
      )}

      {/* New Game Starter Hero Selection Modal */}
      <StarterSelectModal
        open={screen === 'title' && starterSelectOpen}
        language={language}
        onConfirm={handleConfirmNewGame}
        onCancel={() => {
          gameAudio.playClick();
          setStarterSelectOpen(false);
        }}
      />

      {/* Playable Fantasy Temple Lobby HUD */}
      {screen === 'lobby' && (
        <LobbyHud
          hud={hud}
          save={save}
          equippedSkills={equippedSkills}
          unreadEvents={unreadEvents}
          dailyClaimable={dailyClaimable}
          showTouchControls={isTouchDevice}
          onOpenSettings={() => {
            gameAudio.playClick();
            setSettingsOpen(true);
          }}
          onOpenBgmLibrary={() => {
            gameAudio.playClick();
            setBgmLibraryOpen(true);
          }}
          onOpenSanctum={openSanctum}
          onOpenInventory={() => openInventoryModal(null)}
          onOpenCatalog={() => {
            gameAudio.playClick();
            setCatalogOpen(true);
          }}
          onOpenPassives={() => {
            gameAudio.playClick();
            setPassivesOpen(true);
          }}
          onTouchMove={(dir) => engineRef.current?.setTouchMove(dir)}
          onTouchDown={(active) => engineRef.current?.setTouchDown(active)}
          onTouchJumpStart={() => engineRef.current?.triggerTouchJump()}
          onTouchJumpEnd={() => engineRef.current?.releaseTouchJump()}
          onTouchDash={() => engineRef.current?.triggerTouchDash()}
          onTouchSkill={(slot) => engineRef.current?.triggerTouchSkill(slot)}
          onTouchInteract={() => engineRef.current?.triggerTouchInteract()}
        />
      )}

      {/* Active Dungeon Gameplay HUD */}
      {(screen === 'playing' || screen === 'paused') && (
        <DungeonHud
          hud={hud}
          isPlaying={screen === 'playing'}
          storyBanner={storyBannerLabel}
          equippedSkills={equippedSkills}
          keybindings={save.keybindings}
          language={language}
          mobileControls={save.mobileControls}
          lunaAwakening={save.lunaAwakening ?? 0}
          velveraAwakening={save.velveraAwakening}
          lyraAwakening={save.lyraAwakening}
          witchAwakening={save.witchAwakening ?? 0}
          lyriaAwakening={save.lyriaAwakening ?? 0}
          renAwakening={save.renAwakening ?? 0}
          gems={save.gems}
          muted={save.audioSettings.muted}
          showTouchControls={isTouchDevice}
          onToggleMute={toggleMute}
          onToggleAutoCombat={() => {
            gameAudio.playClick();
            engineRef.current?.toggleAutoCombat();
          }}
          onPause={handlePause}
          onOpenSettings={openSettingsFromGameplay}
          onOpenBgmLibrary={() => {
            gameAudio.playClick();
            setBgmLibraryOpen(true);
          }}
          onOpenInventory={() => openInventoryModal(null)}
          onTouchMove={(dir) => engineRef.current?.setTouchMove(dir)}
          onTouchDown={(active) => engineRef.current?.setTouchDown(active)}
          onTouchJumpStart={() => engineRef.current?.triggerTouchJump()}
          onTouchJumpEnd={() => engineRef.current?.releaseTouchJump()}
          onTouchDash={() => engineRef.current?.triggerTouchDash()}
          onTouchSkill={(slot) => engineRef.current?.triggerTouchSkill(slot)}
          onTouchInteract={() => engineRef.current?.triggerTouchInteract()}
        />
      )}

      {/* Audio, Language, Mobile Layout & Keybinding Settings Modal */}
      <SettingsModal
        open={settingsOpen}
        context={settingsContext}
        language={language}
        settings={save.audioSettings}
        mobileControls={save.mobileControls}
        keybindings={save.keybindings}
        showDamageNumbers={save.showDamageNumbers ?? true}
        showCombatText={save.showCombatText ?? true}
        onChangeLanguage={handleChangeLanguage}
        onChange={handleUpdateAudioSettings}
        onChangeMobileControls={handleChangeMobileControls}
        onChangeKeybindings={handleChangeKeybindings}
        onChangeCombatDisplay={handleChangeCombatDisplay}
        onSaveAndClose={() => {
          gameAudio.playClick();
          setSettingsOpen(false);
          if (settingsContext === 'playing') {
            exitDungeonToLobby(true);
          } else {
            canvasRef.current?.focus();
          }
        }}
        onResumeGame={() => {
          gameAudio.playClick();
          setSettingsOpen(false);
          if (settingsContext === 'playing') {
            setGameScreen('playing');
          }
          canvasRef.current?.focus();
        }}
        onGoToMainMenu={() => {
          gameAudio.playClick();
          clearStoryFade();
          setSettingsOpen(false);
          setBgmLibraryOpen(false);
          setCatalogOpen(false);
          setSanctumOpen(false);
          setWeaponShopOpen(false);
          setCatShopOpen(false);
          setCatOffers([]);
          setInventoryOpen(false);
          setPendingDropItem(null);
          setPendingSubSkill(null);
          setSupplyChestOffer(null);
          setSuspendedChestOffer(null);
          setStageSelectOpen(false);
          setStoryModalOpen(false);
          setStoryCutscene(null);
          setStorySession(null);
          setChestReward(null);
          setStageDraft(null);
          setRunSummary(null);
          setGameScreen('title');
        }}
        onTestSfx={() => {
          gameAudio.playChestOrGacha(true);
        }}
      />

      {/* NPC Weapon Shop Modal */}
      <WeaponShopModal
        open={weaponShopOpen}
        language={language}
        save={save}
        onClose={() => {
          gameAudio.playClick();
          setWeaponShopOpen(false);
          canvasRef.current?.focus();
        }}
        onBuyOrEquip={handleBuyOrEquipWeapon}
        onSelectCharacter={handleSelectCharacter}
      />

      {/* Stage-Only 2-Column Inventory Modal (4 Sub-Skills + 5 Items + Combos + Swap Modes) */}
      <InventoryModal
        open={inventoryOpen}
        language={language}
        runSubSkills={hud.runSubSkills ?? []}
        inventory={hud.runInventory ?? []}
        pendingDropItem={pendingDropItem}
        pendingSubSkill={pendingSubSkill}
        activeItemSubCombos={hud.activeItemSubCombos}
        hasDoubleJump={hud.hasDoubleJump}
        itemsSubSkillsLocked={activeGameplayCharId === 'ren'}
        onClose={closeInventoryModal}
        onDiscardItem={(uid) => {
          gameAudio.playClick();
          engineRef.current?.removeRunItem(uid);
        }}
        onReplaceWithPending={(uidToReplace) => {
          if (!pendingDropItem) return;
          gameAudio.playChestOrGacha(true);
          setSuspendedChestOffer(null);
          engineRef.current?.replaceRunItem(uidToReplace, pendingDropItem.id);
          closeInventoryModal();
        }}
        onReplaceSubSkill={(slotIndex) => {
          if (!pendingSubSkill) return;
          gameAudio.playChestOrGacha(true);
          engineRef.current?.replaceRunSubSkillSlot(
            slotIndex,
            pendingSubSkill.skillId,
            pendingSubSkill.newLevel
          );
          closeInventoryModal();
        }}
        onSkipPending={cancelPendingItemSwap}
        onSkipPendingSubSkill={cancelPendingSubSkillSwap}
      />

      {/* White Cat NPC Merchant Modal (Every 3 Stages, Silver Currency) */}
      <CatMerchantModal
        open={catShopOpen}
        language={language}
        silver={hud.silver}
        offers={catOffers}
        inventory={hud.runInventory ?? []}
        runSubSkills={hud.runSubSkills ?? []}
        itemsSubSkillsLocked={activeGameplayCharId === 'ren'}
        onBuyOffer={(offerUid) => {
          const res = engineRef.current?.buyCatMerchantOffer(offerUid) ?? {
            status: 'invalid' as const,
          };
          setCatOffers([...(engineRef.current?.getCatMerchantOffers() ?? [])]);
          return res;
        }}
        onSwapItem={(uidToRemove, offerUid) => {
          engineRef.current?.completeCatItemSwap(uidToRemove, offerUid);
          setCatOffers([...(engineRef.current?.getCatMerchantOffers() ?? [])]);
        }}
        onSwapSubSkill={(slotIndex, offerUid) => {
          engineRef.current?.completeCatSubSkillSwap(slotIndex, offerUid);
          setCatOffers([...(engineRef.current?.getCatMerchantOffers() ?? [])]);
        }}
        onClose={() => {
          gameAudio.playClick();
          setCatShopOpen(false);
          setGameScreen('playing');
          requestAnimationFrame(() => canvasRef.current?.focus());
        }}
      />

      {/* Orange Supply Chest 4-Choice Modal (1 Heal 1%-45% + 3 Items, Pick 1) */}
      <SupplyChestOfferModal
        offer={supplyChestOffer}
        language={language}
        itemsSubSkillsLocked={activeGameplayCharId === 'ren'}
        onPickOption={handlePickSupplyChestOption}
        onSkip={() => {
          gameAudio.playClick();
          setSupplyChestOffer(null);
          setGameScreen('playing');
          requestAnimationFrame(() => canvasRef.current?.focus());
        }}
      />

      {/* Stage Select Modal */}
      <StageSelectModal
        open={stageSelectOpen}
        language={language}
        highestStage={save.highestStage}
        savedRun={save.savedDungeonRun ?? null}
        onSelectStage={(stageNum) => {
          gameAudio.playPortal();
          startDungeon(stageNum);
        }}
        onResumeSavedRun={() => {
          gameAudio.playPortal();
          resumeSavedDungeon();
        }}
        onClose={() => {
          gameAudio.playClick();
          setStageSelectOpen(false);
          canvasRef.current?.focus();
        }}
      />

      {/* Pause Modal */}
      <PauseModal
        open={
          screen === 'paused' &&
          !sanctumOpen &&
          !weaponShopOpen &&
          !catShopOpen &&
          !inventoryOpen &&
          !supplyChestOffer &&
          !settingsOpen &&
          !bgmLibraryOpen &&
          !catalogOpen &&
          !storyModalOpen &&
          !storyCutscene &&
          !chestReward &&
          !stageDraft
        }
        language={language}
        stage={hud.stage}
        subStage={hud.subStage}
        storyMode={Boolean(storySession)}
        storyLabel={storyBannerLabel}
        onResume={() => {
          setGameScreen('playing');
          canvasRef.current?.focus();
        }}
        onOpenSanctum={() => openSanctum('weapon', 'weapon')}
        onOpenSettings={openSettingsFromGameplay}
        onRestart={() => {
          if (storySession) {
            launchStoryChapterBattle(storySession.characterId, storySession.chapterNumber);
          } else {
            startDungeon(hud.stage);
          }
        }}
        onExitLobby={() => exitDungeonToLobby(true)}
        onExitStoryChapters={handleExitStoryToChapters}
        onExitTitle={() => {
          setStorySession(null);
          setStoryCutscene(null);
          setGameScreen('title');
        }}
      />

      {/* Boss Skill Chest / Ancient Tomb Modal */}
      <ChestRewardModal
        reward={chestReward}
        language={language}
        onClose={() => {
          setChestReward(null);
          setGameScreen('playing');
          requestAnimationFrame(() => canvasRef.current?.focus());
        }}
      />

      {/* Post-Stage 1-of-3 Stage Draft Modal */}
      <StageDraftModal
        draft={stageDraft}
        language={language}
        onSelect={handleSelectStageDraft}
      />

      {/* Victory / Defeat Modal */}
      <EndRunModal
        summary={screen === 'gameover' && !sanctumOpen && !storyCutscene ? runSummary : null}
        language={language}
        bestScore={save.bestScore}
        storyMode={Boolean(storySession)}
        storyLabel={storyBannerLabel}
        onPlayAgain={() => {
          if (storySession) {
            launchStoryChapterBattle(storySession.characterId, storySession.chapterNumber);
          } else {
            startDungeon(1);
          }
        }}
        onOpenSanctum={() => openSanctum('gacha', 'gacha')}
        onExitLobby={() => enterLobby('main')}
        onExitStoryChapters={handleExitStoryToChapters}
        onExitTitle={() => {
          setRunSummary(null);
          setStorySession(null);
          setStoryCutscene(null);
          setGameScreen('title');
        }}
      />

      {/* Sanctum Modal */}
      <SanctumModal
        open={sanctumOpen}
        scope={sanctumScope}
        initialTab={sanctumTab}
        language={language}
        save={save}
        latestPulls={latestPulls}
        onClose={closeSanctum}
        onSelectCharacter={handleSelectCharacter}
        onOpenGachaForHero={() => openSanctum('gacha', 'gacha')}
        onOpenPassives={() => {
          gameAudio.playClick();
          setPassivesOpen(true);
        }}
        onPullSingle={handlePullSingle}
        onPullTen={handlePullTen}
        onChangeLunaWeaponStyle={(style: ScytheWeaponId) => {
          gameAudio.playClick();
          updateSave((prev) => ({
            ...prev,
            lunaWeapon: {
              ...(prev.lunaWeapon ?? { style: 'umbral_crescent_scythe', forgeLevel: 0 }),
              style,
            },
          }));
        }}
        onChangeWeaponStyle={(style: BladeStyleId) => {
          gameAudio.playClick();
          updateSave((prev) => ({
            ...prev,
            weapon: { ...prev.weapon, style },
          }));
        }}
        onChangeLyraWeaponStyle={(style: LyraWeaponId) => {
          gameAudio.playClick();
          updateSave((prev) => ({
            ...prev,
            lyraWeapon: { ...(prev.lyraWeapon ?? { style: 'iron_knuckle', forgeLevel: 0 }), style },
          }));
        }}
        onChangeWitchWeaponStyle={(style: WitchWeaponId) => {
          gameAudio.playClick();
          updateSave((prev) => ({
            ...prev,
            witchWeapon: {
              ...(prev.witchWeapon ?? { style: 'raven_gnarled_staff', forgeLevel: 0 }),
              style,
            },
          }));
        }}
        onChangeLyriaWeaponStyle={(style: LyriaWeaponId) => {
          gameAudio.playClick();
          updateSave((prev) => ({
            ...prev,
            lyriaWeapon: {
              ...(prev.lyriaWeapon ?? { style: 'abyssal_codex', forgeLevel: 0 }),
              style,
            },
          }));
        }}
        onChangeRenWeaponStyle={(style: RenWeaponId) => {
          gameAudio.playClick();
          updateSave((prev) => ({
            ...prev,
            renWeapon: {
              ...(prev.renWeapon ?? { style: 'ember_obsidian_katana', forgeLevel: 0 }),
              style,
            },
          }));
        }}
        onChangeRenSkin={(renSkin) => {
          gameAudio.playClick();
          updateSave((prev) => ({
            ...prev,
            renSkin,
          }));
        }}
        onChangeWeaponAura={(aura: BladeAuraId) => {
          gameAudio.playClick();
          updateSave((prev) => ({
            ...prev,
            weapon: { ...prev.weapon, aura },
          }));
        }}
        onChangeWeaponEnchant={(enchant: WeaponEnchantId) => {
          gameAudio.playClick();
          updateSave((prev) => ({
            ...prev,
            weapon: { ...prev.weapon, enchant },
          }));
        }}
        onForgeWeapon={handleForgeWeapon}
        onEquipSkill={(slot, skillId) => {
          gameAudio.playClick();
          updateSave((prev) => {
            const charId = prev.selectedCharacter;
            if (charId === 'ren') {
              return {
                ...prev,
                renEquippedSkills: ['ren_blink', 'ren_blink', 'ren_blink'],
              };
            }
            const currentBar =
              charId === 'luna'
                ? prev.lunaEquippedSkills
                : charId === 'witch'
                  ? prev.witchEquippedSkills
                  : charId === 'lyria'
                    ? prev.lyriaEquippedSkills
                    : charId === 'lyra'
                      ? prev.lyraEquippedSkills
                      : prev.equippedSkills;
            const next = [...currentBar] as SaveData['equippedSkills'];
            const existingIdx = next.indexOf(skillId);
            if (existingIdx >= 0) {
              next[existingIdx] = next[slot];
            }
            next[slot] = skillId;
            return {
              ...prev,
              lunaEquippedSkills: charId === 'luna' ? next : prev.lunaEquippedSkills,
              witchEquippedSkills: charId === 'witch' ? next : prev.witchEquippedSkills,
              lyriaEquippedSkills: charId === 'lyria' ? next : prev.lyriaEquippedSkills,
              lyraEquippedSkills: charId === 'lyra' ? next : prev.lyraEquippedSkills,
              equippedSkills: charId === 'velvera' ? next : prev.equippedSkills,
            };
          });
        }}
        onUpgradeActiveSkill={handleUpgradeActiveSkill}
        onUpgradeCharacter={handleUpgradeCharacter}
        onClaimBestiary={handleClaimBestiary}
        onClaimDaily={handleClaimDaily}
        onClaimDailyQuest={handleClaimDailyQuest}
        onWatchGemsAd={handleWatchGemsAd}
        onClaimAchievement={handleClaimAchievement}
        onClaimEvent={handleClaimEvent}
      />

      {/* Sub-Skill, Item & Bestiary Catalog Modal */}
      <SubSkillItemCatalogModal
        open={catalogOpen}
        language={language}
        save={save}
        onClaimBestiary={handleClaimBestiary}
        onClose={() => {
          gameAudio.playClick();
          setCatalogOpen(false);
          canvasRef.current?.focus();
        }}
      />

      {/* Character Passives Overview Modal */}
      <CharacterPassivesModal
        open={passivesOpen}
        language={language}
        onClose={() => {
          gameAudio.playClick();
          setPassivesOpen(false);
          canvasRef.current?.focus();
        }}
      />

      {/* Interactive 10-Track BGM Library Modal */}
      <BgmLibraryModal
        open={bgmLibraryOpen}
        language={language}
        onClose={() => {
          gameAudio.playClick();
          setBgmLibraryOpen(false);
          canvasRef.current?.focus();
        }}
      />

      {/* Dedicated Per-Character Story Mode Modal & Cutscene Overlay */}
      <StoryModeModal
        open={storyModalOpen}
        language={language}
        selectedHeroId={storySelectedHeroId}
        storyProgress={save.storyProgress ?? createInitialStoryProgress()}
        onSelectHero={(heroId) => {
          gameAudio.playClick();
          setStorySelectedHeroId(heroId);
        }}
        onStartChapter={handleOpenStoryPrologue}
        onResetHeroStory={(heroId) => {
          gameAudio.playClick();
          updateSave((prev) => resetCharacterStoryProgress(prev, heroId));
        }}
        onClose={() => {
          gameAudio.playClick();
          setStoryModalOpen(false);
        }}
      />

      <StoryDialogueOverlay
        cutscene={storyCutscene}
        language={language}
        onAdvanceLine={handleAdvanceStoryDialogue}
        onSkipToAction={handleSkipStoryDialogue}
        onContinueNextChapter={() => {
          if (!storyCutscene) return;
          const nextCh = Math.min(STORY_CHAPTER_COUNT, storyCutscene.chapterNumber + 1);
          handleOpenStoryPrologue(storyCutscene.characterId, nextCh);
        }}
        onReturnToChapters={handleExitStoryToChapters}
      />

      {storyFadeOverlay && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-50 bg-[#05060A] pointer-events-none transition-opacity duration-200"
        />
      )}

      {/* Mobile Portrait Orientation Guard Overlay */}
      {isTouchDevice && isPortrait && (
        <div
          data-testid="portrait-rotate-overlay"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 px-6 text-center bg-[#06070B]/95"
          role="dialog"
          aria-modal="true"
          aria-label={uiStrings.rotateDeviceTitle}
        >
          <div className="w-16 h-16 rounded-xl bg-[#161826] border border-[#FACC15]/60 flex items-center justify-center shadow-lg">
            <RotateCw className="w-8 h-8 text-[#FACC15]" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
            {uiStrings.rotateDeviceTitle}
          </h2>
          <p className="text-xs text-[#94A3B8] max-w-xs leading-relaxed">
            {uiStrings.rotateDeviceHint}
          </p>
          <button
            type="button"
            onClick={tryLockLandscape}
            className="px-4 py-2 text-xs font-bold rounded bg-[#7E22CE] hover:bg-[#9333EA] text-white border border-[#C084FC]/60 cursor-pointer"
          >
            Landscape Mode
          </button>
        </div>
      )}
      {engineError && (
        <div
          data-testid="engine-error-fallback"
          role="alert"
          className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-[#09090E]/95 text-[#F8FAFC]"
        >
          <div className="df-modal-frame w-full max-w-md rounded-md p-5 space-y-3 text-center">
            <div className="font-display text-base font-bold text-[#FACC15]">
              {language === 'en' ? 'Display Engine Recovery' : 'Pemulihan Tampilan Game'}
            </div>
            <p className="text-xs text-[#CBD5E1] leading-relaxed">
              {language === 'en'
                ? 'The game canvas encountered a rendering initialization error. Your saved progress is safe.'
                : 'Layar permainan mengalami kendala inisialisasi grafis. Progres tersimpan Anda tetap aman.'}
            </p>
            <div className="px-3 py-2 rounded bg-[#121420] border border-[#33384D] font-mono-num text-[10.5px] text-[#FCA5A5] break-words">
              {engineError}
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-xs font-bold rounded bg-[#7E22CE] hover:bg-[#9333EA] border border-[#C084FC]/70 text-white cursor-pointer"
            >
              {language === 'en' ? 'Reload Game' : 'Muat Ulang Game'}
            </button>
          </div>
        </div>
      )}
      <UpdateBannerModal language={language} />
      <OfflineIndicator language={language} />
    </main>
  );
}
