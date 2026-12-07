import type { LanguageCode, LobbyInteractableKind, RunItemDef, SubSkillDef } from './types';

export interface UiStrings {
  // Title Screen
  enterSanctum: string;
  startDungeon: string;
  selectCharacter: string;
  settings: string;
  // Lobby HUD
  lobbyStartDungeon: string;
  lobbyCharacterBtn: string;
  lobbyDailyBtn: string;
  lobbyEventBtn: string;
  lobbyGachaBtn: string;
  lobbySwitchCharBtn: string;
  lobbySettingBtn: string;
  lobbyCatalogBtn: string;
  lobbyInteractBtn: string;
  lobbyDummyLabel: string;
  lobbyDummyHit: string;
  lobbyDummyMax: string;
  lobbyDummyDps: string;
  lobbyNewTag: string;
  // Controls & Dungeon HUD
  attack: string;
  dash: string;
  jump: string;
  bag: string;
  autoOn: string;
  autoOff: string;
  doubleJumpBadge: string;
  enemiesCount: string;
  orangeChestLegend: string;
  tombLegend: string;
  portalLegend: string;
  bossBadge: string;
  bossLayerPrefix: string;
  // Stage Bag Modal (2 Categories)
  bagTitle: string;
  bagSubtitle: string;
  bagSubSkillCategory: string;
  bagItemCategory: string;
  bagSlotLabel: string;
  bagEmptyLabel: string;
  bagEmptySubSkillHint: string;
  bagEmptyItemHint: string;
  bagSelectPrompt: string;
  bagDiscardBtn: string;
  bagSwapBanner: string;
  bagSwapBtn: string;
  bagCancelSwapBtn: string;
  bagSynergyTitle: string;
  closeBtn: string;
  // Supply Chest Modal (4 Choices, Pick 1)
  chestModalTitle: string;
  chestModalSubtitle: string;
  chestHealBadge: string;
  chestItemBadge: string;
  chestPickBtn: string;
  chestSkipBtn: string;
  // Pause, Draft, Stage Select, End Run
  pauseTitle: string;
  pauseResume: string;
  pauseRestart: string;
  pauseSettings: string;
  pauseLobby: string;
  stageSelectTitle: string;
  stageSelectSubtitle: string;
  stageLabel: string;
  stageUnlocked: string;
  stageLocked: string;
  stageEnterBtn: string;
  stageResumeBtn: string;
  stageSavedBadge: string;
  draftTitle: string;
  draftSubtitle: string;
  draftSubSkillBadge: string;
  draftPassiveBadge: string;
  draftBuffBadge: string;
  draftRunBuffBadge: string;
  draftRunDebuffHeader: string;
  draftRunDebuffBadge: string;
  hudRunBuffsLabel: string;
  hudRunDebuffsLabel: string;
  bossChestModalTitle: string;
  bossChestModalSubtitle: string;
  tombModalTitle: string;
  tombModalSubtitle: string;
  continueNextStage: string;
  victoryTitle: string;
  defeatTitle: string;
  runStatsScore: string;
  runStatsKills: string;
  runStatsTime: string;
  runStatsRewards: string;
  returnLobbyBtn: string;
  retryStageBtn: string;
  // Settings Modal
  settingsTitle: string;
  settingsSubtitle: string;
  settingsLangTitle: string;
  settingsLangId: string;
  settingsLangEn: string;
  settingsAudioTitle: string;
  settingsMasterVol: string;
  settingsBgmVol: string;
  settingsSfxVol: string;
  settingsMuteAll: string;
  settingsUnmuteAll: string;
  settingsTestSfx: string;
  settingsCombatDisplayTitle: string;
  settingsDamageNumbersLabel: string;
  settingsDamageNumbersHint: string;
  settingsCombatTextLabel: string;
  settingsCombatTextHint: string;
  settingsMobileLayoutTitle: string;
  settingsMobileLayoutHint: string;
  settingsCustomButtonsBtn: string;
  settingsCustomButtonsTitle: string;
  settingsCustomButtonsHint: string;
  settingsOpacity: string;
  settingsSaveLayoutBtn: string;
  settingsResetDefault: string;
  settingsCancelBtn: string;
  bagSubSkillSwapBanner: string;
  bagCancelReturnBtn: string;
  settingsKeysTitle: string;
  settingsResetKeys: string;
  settingsPressKey: string;
  settingsTabGeneral: string;
  settingsTabAudio: string;
  settingsTabDisplay: string;
  settingsTabControls: string;
  // Character / Weapon Modals
  sanctumTitle: string;
  sanctumTabCharacter: string;
  sanctumTabSkills: string;
  sanctumTabWeapon: string;
  sanctumTabGacha: string;
  sanctumTabBestiary: string;
  sanctumTabDaily: string;
  sanctumTabEvents: string;
  shopTitle: string;
  // Beta, Silver, White Cat NPC, Item+Sub-Skill Combos
  betaTag: string;
  silverLabel: string;
  catLegend: string;
  catShopTitle: string;
  catShopSubtitle: string;
  catShopEmpty: string;
  catShopBuyBtn: string;
  catShopSoldBadge: string;
  catShopSubSkillTag: string;
  catShopItemTag: string;
  bagComboPanelTitle: string;
  bagComboActiveBadge: string;
  bagComboLockedHint: string;
  // Daily Quests, Hero Lock, Per-button Customizer & Mobile Orientation
  dailyQuestsTitle: string;
  dailyQuestsSubtitle: string;
  dailyQuestClaimBtn: string;
  dailyQuestClaimedBadge: string;
  heroLockedBadge: string;
  heroUnlockGachaBtn: string;
  starterModalTitle: string;
  starterModalSubtitle: string;
  starterSelectedTag: string;
  starterPickTag: string;
  starterConfirmBtn: string;
  starterCancelBtn: string;
  starterGachaNote: string;
  settingsButtonScale: string;
  settingsSelectedButton: string;
  settingsApplyAllOpacity: string;
  rotateDeviceTitle: string;
  rotateDeviceHint: string;
  // Sub-Skill & Item Catalog Modal
  catalogTitle: string;
  catalogSubtitle: string;
  catalogTabAll: string;
  catalogTabSubSkills: string;
  catalogTabItems: string;
  catalogSubSectionTitle: string;
  catalogItemSectionTitle: string;
  catalogTabBestiary: string;
  bestiaryLogTitle: string;
  bestiaryLogSubtitle: string;
  bestiarySilverDropLabel: string;
  bestiaryStageLootLabel: string;
  bestiaryDefeatedLabel: string;
  // BGM Library & HUD Music Controls
  bgmLibraryTitle: string;
  bgmLibrarySubtitle: string;
  bgmMusicNoteBtn: string;
  bgmPlayPauseBtn: string;
  bgmNowPlaying: string;
  bgmPausedStatus: string;
  bgmPlayingStatus: string;
  bgmPreviousBtn: string;
  bgmNextBtn: string;
  bgmPlayBtn: string;
  bgmPauseBtn: string;
  bgmShuffleBtn: string;
  bgmShuffleOn: string;
  bgmShuffleOff: string;
  bgmTrackListTitle: string;
  bgmLoopAllHint: string;
  bgmEmptySlotBadge: string;
  bgmSilentStatus: string;
  bgmAddMp3Btn: string;
  bgmDeleteTrackBtn: string;
  bgmRestoreDefaultsBtn: string;
  bgmEmptyPlaylistTitle: string;
  bgmEmptyPlaylistHint: string;
  // Achievements, Gems Ads & Ren Item/Sub-Skill Lock
  dailySubTabDaily: string;
  dailySubTabGemsAds: string;
  dailySubTabAchievements: string;
  gemsAdsTitle: string;
  gemsAdsSubtitle: string;
  gemsAdsRewardLabel: string;
  gemsAdsRemainingLabel: string;
  gemsAdsWatchBtn: string;
  gemsAdsWatchingBtn: string;
  gemsAdsExhaustedBtn: string;
  gemsAdsUsedBadge: string;
  gemsAdsClaimedToast: string;
  achievementsTitle: string;
  achievementsSubtitle: string;
  achievementInProgressBadge: string;
  renBagLockedTitle: string;
  renBagLockedDesc: string;
  renCatShopLockedBanner: string;
  renShopLockedBtn: string;
  renChestLockedNote: string;
  weaknessSightHudLabel: string;
  weaknessSight50HudBadge: string;
  weaknessSightDrainTag: string;
  // Story Mode
  storyModeBtn: string;
  storyModeTitle: string;
  storyModeSubtitle: string;
  storySelectHeroLabel: string;
  storyBackstoryLabel: string;
  storyChaptersLabel: string;
  storyChapterPrefix: string;
  storyStartChapterBtn: string;
  storyReplayChapterBtn: string;
  storyLockedChapterBtn: string;
  storyCompletedBadge: string;
  storyClearedTag: string;
  storyProgressLabel: string;
  storyRewardLabel: string;
  storyNextBtn: string;
  storyEnterBattleBtn: string;
  storySkipBtn: string;
  storyEpilogueBadge: string;
  storyContinueNextChapterBtn: string;
  storyBackToChaptersBtn: string;
  storyResetProgressBtn: string;
  storyDefeatSubtitle: string;
}

const ID_STRINGS: UiStrings = {
  enterSanctum: 'Masuk ke Lobi',
  startDungeon: 'Mulai Dungeon',
  selectCharacter: 'Pilih Karakter',
  settings: 'Pengaturan',
  lobbyStartDungeon: 'Mulai Dungeon',
  lobbyCharacterBtn: 'Karakter',
  lobbyDailyBtn: 'Harian',
  lobbyEventBtn: 'Event',
  lobbyGachaBtn: 'Gacha',
  lobbySwitchCharBtn: 'Ganti Hero',
  lobbySettingBtn: 'Pengaturan',
  lobbyCatalogBtn: 'Sub-Skill & Item',
  lobbyInteractBtn: 'Interaksi',
  lobbyDummyLabel: 'Orang Sawah',
  lobbyDummyHit: 'Hit',
  lobbyDummyMax: 'Max',
  lobbyDummyDps: 'DPS',
  lobbyNewTag: 'Baru',
  attack: 'Serang',
  dash: 'Dash',
  jump: 'Lompat',
  bag: 'Tas',
  autoOn: 'Auto: ON',
  autoOff: 'Auto: OFF',
  doubleJumpBadge: 'Double Jump',
  enemiesCount: 'Musuh',
  orangeChestLegend: 'Oranye',
  tombLegend: 'Makam',
  portalLegend: 'Portal',
  bossBadge: 'BOSS',
  bossLayerPrefix: 'Lapis',
  bagTitle: 'TAS STAGE',
  bagSubtitle: 'Kelola Sub-Skill (maks 4) & Item Peti Oranye (maks 5) selama run berlangsung.',
  bagSubSkillCategory: 'Kategori Sub-Skill',
  bagItemCategory: 'Kategori Item',
  bagSlotLabel: 'Slot',
  bagEmptyLabel: 'Kosong',
  bagEmptySubSkillHint: 'Diperoleh dari Peti Boss & Makam Kuno.',
  bagEmptyItemHint: 'Diperoleh dari Peti Oranye di arena.',
  bagSelectPrompt: 'Pilih salah satu kotak di atas untuk melihat ikon & detail lengkap.',
  bagDiscardBtn: 'Buang Item',
  bagSwapBanner: 'Tas Item penuh (5/5). Pilih 1 item di bawah untuk ditukar dengan:',
  bagSwapBtn: 'Tukar Slot Ini',
  bagCancelSwapBtn: 'Batal Tukar',
  bagSynergyTitle: 'Sinergi Aktif',
  closeBtn: 'Tutup',
  chestModalTitle: 'PETI PERBEKALAN',
  chestModalSubtitle: 'Pilih 1 dari 4 berkah peti untuk dibawa bertarung.',
  chestHealBadge: 'PEMULIHAN HP',
  chestItemBadge: 'AKSESORIS STAGE',
  chestPickBtn: 'Pilih Hadiah',
  chestSkipBtn: 'Tutup Peti',
  pauseTitle: 'GAME DIJEDA',
  pauseResume: 'Lanjut Main',
  pauseRestart: 'Ulang Stage',
  pauseSettings: 'Pengaturan',
  pauseLobby: 'Kembali ke Lobi',
  stageSelectTitle: 'PILIH STAGE DUNGEON',
  stageSelectSubtitle: 'Pilih tantangan Stage 1 sampai Stage 10 untuk dimasuki.',
  stageLabel: 'Stage',
  stageUnlocked: 'Terbuka',
  stageLocked: 'Terkunci',
  stageEnterBtn: 'Masuk Stage',
  stageResumeBtn: 'Lanjutkan',
  stageSavedBadge: 'Tersimpan',
  draftTitle: 'PILIH BERKAH STAGE',
  draftSubtitle: 'Pilih 1 peningkatan untuk memperkuat pertarungan menuju ruangan berikutnya.',
  draftSubSkillBadge: 'Sub-Skill',
  draftPassiveBadge: 'Pasif Permanen',
  draftBuffBadge: 'Buff Run',
  draftRunBuffBadge: 'Buff Run',
  draftRunDebuffHeader: 'Kutukan Stage Aktif (Ganti Debuff Sebelumnya)',
  draftRunDebuffBadge: 'DEBUFF STAGE',
  hudRunBuffsLabel: 'Buff Run',
  hudRunDebuffsLabel: 'Debuff Stage',
  bossChestModalTitle: 'PETI BOSS TERBUKA',
  bossChestModalSubtitle: 'Memperoleh Sub-Skill otomatis untuk membantu di dalam stage!',
  tombModalTitle: 'MAKAM KUNO TERUNGKAP',
  tombModalSubtitle: 'Energi kuno memberikan Sub-Skill baru ke dalam tas run.',
  continueNextStage: 'Lanjutkan',
  victoryTitle: 'DUNGEON DITAKLUKKAN',
  defeatTitle: 'TUMBANG DI DUNGEON',
  runStatsScore: 'Skor',
  runStatsKills: 'Monster Tumbang',
  runStatsTime: 'Waktu',
  runStatsRewards: 'Hadiah Diperoleh',
  returnLobbyBtn: 'Kembali ke Lobi',
  retryStageBtn: 'Coba Lagi',
  settingsTitle: 'PENGATURAN',
  settingsSubtitle: 'Atur bahasa, volume audio, tata letak tombol mobile & kontrol keyboard.',
  settingsLangTitle: 'Bahasa / Language',
  settingsLangId: 'Indonesia',
  settingsLangEn: 'English',
  settingsAudioTitle: 'Audio & Musik Stage 1–10',
  settingsMasterVol: 'Volume Utama',
  settingsBgmVol: 'Volume Musik (BGM)',
  settingsSfxVol: 'Volume Efek (SFX)',
  settingsMuteAll: 'Bisukan Semua',
  settingsUnmuteAll: 'Suara Aktif',
  settingsTestSfx: 'Tes SFX',
  settingsCombatDisplayTitle: 'Tampilan Pertarungan',
  settingsDamageNumbersLabel: 'Angka Damage (Damage Numbers)',
  settingsDamageNumbersHint: 'Tampilkan angka damage hit, crit, burn, racun & damage diterima di arena.',
  settingsCombatTextLabel: 'Teks Pertarungan (Combat Text)',
  settingsCombatTextHint: 'Tampilkan label CRIT!, status elemen, shield, combo chain & info perolehan.',
  settingsMobileLayoutTitle: 'Kostum Tombol Mobile',
  settingsMobileLayoutHint: 'Atur posisi tombol arah, skill, dash & lompat langsung di layar.',
  settingsCustomButtonsBtn: 'Kostum Tombol',
  settingsCustomButtonsTitle: 'KOSTUM TOMBOL · GESER BEBAS',
  settingsCustomButtonsHint: 'Tahan dan seret kelompok tombol (Arah, Skill 1–3, Dash / Lompat) ke posisi yang nyaman.',
  settingsOpacity: 'Transparansi Tombol',
  settingsSaveLayoutBtn: 'Simpan',
  settingsResetDefault: 'Reset',
  settingsCancelBtn: 'Batal / Kembali',
  bagSubSkillSwapBanner: 'Slot Sub-Skill penuh (4/4). Pilih 1 Sub-Skill untuk ditukar dengan:',
  bagCancelReturnBtn: 'Batal / Kembali',
  settingsKeysTitle: 'Kontrol Keyboard',
  settingsResetKeys: 'Reset Tombol',
  settingsPressKey: 'Tekan Tombol...',
  settingsTabGeneral: 'Umum',
  settingsTabAudio: 'Audio',
  settingsTabDisplay: 'Tampilan',
  settingsTabControls: 'Kontrol',
  sanctumTitle: 'MENU KARAKTER & SANCTUM',
  sanctumTabCharacter: 'Karakter',
  sanctumTabSkills: 'Skill',
  sanctumTabWeapon: 'Senjata',
  sanctumTabGacha: 'Gacha',
  sanctumTabBestiary: 'Bestiary',
  sanctumTabDaily: 'Harian',
  sanctumTabEvents: 'Event',
  shopTitle: 'PEDAGANG SENJATA',
  betaTag: 'BETA',
  silverLabel: 'Silver',
  catLegend: 'Kucing',
  catShopTitle: 'TOKO KUCING PUTIH',
  catShopSubtitle: 'Pedagang misterius setiap 3 stage. Belanjakan Silver (reset ke 0 jika tumbang).',
  catShopEmpty: 'Semua penawaran Kucing Putih di ruangan ini sudah dibeli.',
  catShopBuyBtn: 'Beli',
  catShopSoldBadge: 'Terbeli',
  catShopSubSkillTag: 'SUB-SKILL',
  catShopItemTag: 'ITEM STAGE',
  bagComboPanelTitle: 'Combo Item & Sub-Skill',
  bagComboActiveBadge: 'AKTIF',
  bagComboLockedHint: 'Pasangkan Item & Sub-Skill cocok untuk efek ekstra',
  dailyQuestsTitle: 'Misi Harian (Reset Setiap Hari)',
  dailyQuestsSubtitle: 'Selesaikan misi di dungeon & gacha untuk klaim bonus Gems & Skill Essence.',
  dailyQuestClaimBtn: 'Klaim',
  dailyQuestClaimedBadge: 'Diklaim',
  heroLockedBadge: 'Terkunci · Gacha',
  heroUnlockGachaBtn: 'Buka di Gacha',
  starterModalTitle: 'PILIH KARAKTER AWAL',
  starterModalSubtitle: 'Pilih 1 karakter untuk langsung dibuka dan dimainkan. Karakter lain dibuka lewat Summon Gacha.',
  starterSelectedTag: 'Dipilih',
  starterPickTag: 'Pilih',
  starterConfirmBtn: 'Mulai dengan',
  starterCancelBtn: 'Batal',
  starterGachaNote: '5 karakter lainnya berstatus Terkunci dan masuk ke pool Summon Gacha.',
  settingsButtonScale: 'Ukuran Tombol',
  settingsSelectedButton: 'Tombol Dipilih',
  settingsApplyAllOpacity: 'Terapkan ke Semua',
  rotateDeviceTitle: 'Putar Perangkat ke Horizontal (Landscape)',
  rotateDeviceHint: 'Game aksi side-scrolling ini dirancang penuh untuk layar horizontal.',
  catalogTitle: 'KATALOG SUB-SKILL & ITEM',
  catalogSubtitle: 'Daftar lengkap efek dan statistik Lv.1 sampai Lv.3 di dalam dungeon.',
  catalogTabAll: 'Semua',
  catalogTabSubSkills: 'Sub-Skill',
  catalogTabItems: 'Item',
  catalogSubSectionTitle: 'Sub-Skill Otomatis Stage',
  catalogItemSectionTitle: 'Item Peti Oranye Stage',
  catalogTabBestiary: 'Bestiary Log',
  bestiaryLogTitle: 'Bestiary Log Monster',
  bestiaryLogSubtitle: 'Lore lengkap & statistik drop tiap jenis monster yang berhasil dikalahkan.',
  bestiarySilverDropLabel: 'Drop Silver',
  bestiaryStageLootLabel: 'Drop Material',
  bestiaryDefeatedLabel: 'Dikalahkan',
  bgmLibraryTitle: 'PUSTAKA BGM',
  bgmLibrarySubtitle: 'Pemutar OST MP3 dinamis — hapus lagu merapatkan daftar otomatis tanpa slot kosong.',
  bgmMusicNoteBtn: 'Pustaka BGM',
  bgmPlayPauseBtn: 'Putar / Jeda BGM',
  bgmNowPlaying: 'Sedang Diputar',
  bgmPausedStatus: 'Dijeda',
  bgmPlayingStatus: 'Diputar',
  bgmPreviousBtn: 'Lagu Sebelumnya',
  bgmNextBtn: 'Lagu Berikutnya',
  bgmPlayBtn: 'Putar',
  bgmPauseBtn: 'Jeda',
  bgmShuffleBtn: 'Acak',
  bgmShuffleOn: 'Acak: ON',
  bgmShuffleOff: 'Acak: OFF',
  bgmTrackListTitle: 'Daftar Putar MP3 Aktif',
  bgmLoopAllHint: 'Putar berurutan & ulang otomatis seluruh lagu aktif tanpa celah kosong',
  bgmEmptySlotBadge: 'KOSONG',
  bgmSilentStatus: 'Hening',
  bgmAddMp3Btn: '+ Tambah MP3',
  bgmDeleteTrackBtn: 'Hapus Lagu',
  bgmRestoreDefaultsBtn: 'Pulihkan Bawaan',
  bgmEmptyPlaylistTitle: 'Daftar putar BGM kosong',
  bgmEmptyPlaylistHint: 'Tambahkan file MP3 dari perangkat atau pulihkan soundtrack bawaan.',
  dailySubTabDaily: 'Daily',
  dailySubTabGemsAds: 'Gems Ads',
  dailySubTabAchievements: 'Pencapaian',
  gemsAdsTitle: 'Gems Ads · Hadiah Harian',
  gemsAdsSubtitle: 'Tonton iklan singkat untuk memperoleh +1.999 Gems secara instan (maksimal 3 kali per hari).',
  gemsAdsRewardLabel: 'Hadiah Per Tontonan',
  gemsAdsRemainingLabel: 'Sisa Hari Ini',
  gemsAdsWatchBtn: 'Tonton Iklan (+1.999 Gems)',
  gemsAdsWatchingBtn: 'Menayangkan Iklan...',
  gemsAdsExhaustedBtn: 'Batas Harian Tercapai (3/3)',
  gemsAdsUsedBadge: 'Terpakai Hari Ini',
  gemsAdsClaimedToast: '+1.999 Gems berhasil ditambahkan!',
  achievementsTitle: 'Pencapaian Abadi',
  achievementsSubtitle: 'Selesaikan target jangka panjang sekali untuk klaim Gems, Gold, Shard & Essence permanen.',
  achievementInProgressBadge: 'Berjalan',
  renBagLockedTitle: 'Ren: Item & Sub-Skill Terkunci',
  renBagLockedDesc: 'Ren bertarung murni dengan Katana, Blink, dan Weakness Sight (1/1 HP). Seluruh slot Item & Sub-Skill dinonaktifkan permanen.',
  renCatShopLockedBanner: 'Pedagang Kucing Putih: Seluruh Item & Sub-Skill terkunci permanen untuk Ren.',
  renShopLockedBtn: 'Terkunci (Ren)',
  renChestLockedNote: 'Item Peti Oranye terkunci untuk Ren · Hanya pemulihan & berkah non-item yang tersedia.',
  weaknessSightHudLabel: 'Weakness Sight',
  weaknessSight50HudBadge: '+50% CRIT AKTIF',
  weaknessSightDrainTag: '3-Hit 5% Drain',
  storyModeBtn: 'Mode Story',
  storyModeTitle: 'MODE STORY KARAKTER',
  storyModeSubtitle: 'Pilih pahlawan, telusuri kisah Luar Kuil hingga Dalam Kuil, dan simpan progres tiap karakter.',
  storySelectHeroLabel: 'Pilih Karakter',
  storyBackstoryLabel: 'Latar Belakang',
  storyChaptersLabel: 'Daftar Babak Cerita',
  storyChapterPrefix: 'Babak',
  storyStartChapterBtn: 'Mulai Babak',
  storyReplayChapterBtn: 'Main Ulang',
  storyLockedChapterBtn: 'Terkunci',
  storyCompletedBadge: 'Tamat',
  storyClearedTag: 'Selesai',
  storyProgressLabel: 'Progres Cerita',
  storyRewardLabel: 'Hadiah Tuntas Pertama',
  storyNextBtn: 'Lanjut',
  storyEnterBattleBtn: 'Masuk Pertempuran',
  storySkipBtn: 'Lewati',
  storyEpilogueBadge: 'EPILOG CERITA',
  storyContinueNextChapterBtn: 'Babak Berikutnya',
  storyBackToChaptersBtn: 'Daftar Babak',
  storyResetProgressBtn: 'Ulang Cerita',
  storyDefeatSubtitle: 'Bangkit kembali di babak cerita aktif tanpa kehilangan progres sebelumnya.',
};

const EN_STRINGS: UiStrings = {
  enterSanctum: 'Enter Lobby',
  startDungeon: 'Start Dungeon',
  selectCharacter: 'Select Hero',
  settings: 'Settings',
  lobbyStartDungeon: 'Start Dungeon',
  lobbyCharacterBtn: 'Character',
  lobbyDailyBtn: 'Daily',
  lobbyEventBtn: 'Events',
  lobbyGachaBtn: 'Gacha',
  lobbySwitchCharBtn: 'Switch Hero',
  lobbySettingBtn: 'Settings',
  lobbyCatalogBtn: 'Sub-Skills & Items',
  lobbyInteractBtn: 'Interact',
  lobbyDummyLabel: 'Dummy',
  lobbyDummyHit: 'Hit',
  lobbyDummyMax: 'Max',
  lobbyDummyDps: 'DPS',
  lobbyNewTag: 'New',
  attack: 'Attack',
  dash: 'Dash',
  jump: 'Jump',
  bag: 'Bag',
  autoOn: 'Auto: ON',
  autoOff: 'Auto: OFF',
  doubleJumpBadge: 'Double Jump',
  enemiesCount: 'Enemies',
  orangeChestLegend: 'Chest',
  tombLegend: 'Tomb',
  portalLegend: 'Portal',
  bossBadge: 'BOSS',
  bossLayerPrefix: 'Layer',
  bagTitle: 'STAGE BAG',
  bagSubtitle: 'Manage Sub-Skills (max 4) & Chest Accessories (max 5) active for this run.',
  bagSubSkillCategory: 'Sub-Skill Category',
  bagItemCategory: 'Item Category',
  bagSlotLabel: 'Slot',
  bagEmptyLabel: 'Empty',
  bagEmptySubSkillHint: 'Dropped by Boss Chests & Ancient Tombs.',
  bagEmptyItemHint: 'Dropped by Orange Supply Chests.',
  bagSelectPrompt: 'Tap any slot above to inspect its icon & stats.',
  bagDiscardBtn: 'Discard Item',
  bagSwapBanner: 'Item bag is full (5/5). Pick 1 item below to swap with:',
  bagSwapBtn: 'Replace This Slot',
  bagCancelSwapBtn: 'Cancel Swap',
  bagSynergyTitle: 'Active Synergies',
  closeBtn: 'Close',
  chestModalTitle: 'SUPPLY CHEST',
  chestModalSubtitle: 'Pick 1 of the 4 chest blessings for this run.',
  chestHealBadge: 'HP RECOVERY',
  chestItemBadge: 'STAGE ACCESSORY',
  chestPickBtn: 'Pick Reward',
  chestSkipBtn: 'Close Chest',
  pauseTitle: 'PAUSED',
  pauseResume: 'Resume',
  pauseRestart: 'Restart Stage',
  pauseSettings: 'Settings',
  pauseLobby: 'Back to Lobby',
  stageSelectTitle: 'SELECT DUNGEON STAGE',
  stageSelectSubtitle: 'Choose any unlocked stage from Stage 1 to Stage 10.',
  stageLabel: 'Stage',
  stageUnlocked: 'Unlocked',
  stageLocked: 'Locked',
  stageEnterBtn: 'Enter Stage',
  stageResumeBtn: 'Continue',
  stageSavedBadge: 'Saved',
  draftTitle: 'CHOOSE STAGE BLESSING',
  draftSubtitle: 'Pick 1 upgrade before advancing to the next chamber.',
  draftSubSkillBadge: 'Sub-Skill',
  draftPassiveBadge: 'Passive',
  draftBuffBadge: 'Run Buff',
  draftRunBuffBadge: 'Run Buff',
  draftRunDebuffHeader: 'Active Stage Curse (Replaces Previous)',
  draftRunDebuffBadge: 'STAGE DEBUFF',
  hudRunBuffsLabel: 'Run Buffs',
  hudRunDebuffsLabel: 'Stage Debuffs',
  bossChestModalTitle: 'BOSS CHEST OPENED',
  bossChestModalSubtitle: 'Auto-casting Sub-Skill acquired for this dungeon run!',
  tombModalTitle: 'ANCIENT TOMB UNSEALED',
  tombModalSubtitle: 'Ancient energy grants a new Sub-Skill for this run.',
  continueNextStage: 'Continue',
  victoryTitle: 'DUNGEON CLEARED',
  defeatTitle: 'FALLEN IN BATTLE',
  runStatsScore: 'Score',
  runStatsKills: 'Monsters Slain',
  runStatsTime: 'Time',
  runStatsRewards: 'Rewards Earned',
  returnLobbyBtn: 'Return to Lobby',
  retryStageBtn: 'Retry',
  settingsTitle: 'SETTINGS',
  settingsSubtitle: 'Configure language, audio volumes, mobile button layout & keybindings.',
  settingsLangTitle: 'Language / Bahasa',
  settingsLangId: 'Indonesia',
  settingsLangEn: 'English',
  settingsAudioTitle: 'Audio & Stage 1–10 BGM',
  settingsMasterVol: 'Master Volume',
  settingsBgmVol: 'Music Volume (BGM)',
  settingsSfxVol: 'Effects Volume (SFX)',
  settingsMuteAll: 'Mute All',
  settingsUnmuteAll: 'Audio On',
  settingsTestSfx: 'Test SFX',
  settingsCombatDisplayTitle: 'Combat Display',
  settingsDamageNumbersLabel: 'Damage Numbers',
  settingsDamageNumbersHint: 'Show floating hit, crit, DoT & incoming damage numbers during combat.',
  settingsCombatTextLabel: 'Combat Text',
  settingsCombatTextHint: 'Show CRIT! callouts, elemental statuses, shields, combo chains & pickup labels.',
  settingsMobileLayoutTitle: 'Mobile Button Layout',
  settingsMobileLayoutHint: 'Drag and arrange touch buttons directly on screen.',
  settingsCustomButtonsBtn: 'Customize Buttons',
  settingsCustomButtonsTitle: 'CUSTOMIZE BUTTONS · DRAG & DROP',
  settingsCustomButtonsHint: 'Hold and drag D-Pad, Skills 1–3, or Dash / Jump anywhere on screen.',
  settingsOpacity: 'Button Opacity',
  settingsSaveLayoutBtn: 'Save',
  settingsResetDefault: 'Reset',
  settingsCancelBtn: 'Cancel / Back',
  bagSubSkillSwapBanner: 'Sub-Skill slots full (4/4). Pick 1 Sub-Skill to replace with:',
  bagCancelReturnBtn: 'Cancel / Back',
  settingsKeysTitle: 'Keyboard Controls',
  settingsResetKeys: 'Reset Keys',
  settingsPressKey: 'Press Key...',
  settingsTabGeneral: 'General',
  settingsTabAudio: 'Audio',
  settingsTabDisplay: 'Display',
  settingsTabControls: 'Controls',
  sanctumTitle: 'CHARACTER & SANCTUM',
  sanctumTabCharacter: 'Character',
  sanctumTabSkills: 'Skills',
  sanctumTabWeapon: 'Weapon',
  sanctumTabGacha: 'Gacha',
  sanctumTabBestiary: 'Bestiary',
  sanctumTabDaily: 'Daily',
  sanctumTabEvents: 'Events',
  shopTitle: 'WEAPON MERCHANT',
  betaTag: 'BETA',
  silverLabel: 'Silver',
  catLegend: 'Cat Shop',
  catShopTitle: 'WHITE CAT SHOP',
  catShopSubtitle: 'Mysterious merchant every 3 stages. Spend Silver (resets to 0 on defeat).',
  catShopEmpty: 'All White Cat offers in this chamber have been purchased.',
  catShopBuyBtn: 'Buy',
  catShopSoldBadge: 'Sold',
  catShopSubSkillTag: 'SUB-SKILL',
  catShopItemTag: 'RUN ITEM',
  bagComboPanelTitle: 'Item & Sub-Skill Combos',
  bagComboActiveBadge: 'ACTIVE',
  bagComboLockedHint: 'Pair matching Run Item & Sub-Skill for bonus power',
  dailyQuestsTitle: 'Daily Quests (Resets Daily)',
  dailyQuestsSubtitle: 'Complete dungeon & summon missions for bonus Gems and Skill Essence.',
  dailyQuestClaimBtn: 'Claim',
  dailyQuestClaimedBadge: 'Claimed',
  heroLockedBadge: 'Locked · Gacha',
  heroUnlockGachaBtn: 'Get in Gacha',
  starterModalTitle: 'CHOOSE STARTER HERO',
  starterModalSubtitle: 'Pick 1 character to unlock and play right away. Remaining heroes unlock via Summon Gacha.',
  starterSelectedTag: 'Selected',
  starterPickTag: 'Pick',
  starterConfirmBtn: 'Start with',
  starterCancelBtn: 'Cancel',
  starterGachaNote: 'The other 5 heroes start Locked and join the Summon Gacha pool.',
  settingsButtonScale: 'Button Size',
  settingsSelectedButton: 'Selected Button',
  settingsApplyAllOpacity: 'Apply to All',
  rotateDeviceTitle: 'Rotate Device to Landscape',
  rotateDeviceHint: 'This side-scrolling action slasher plays in full horizontal landscape mode.',
  catalogTitle: 'SUB-SKILL & ITEM CATALOG',
  catalogSubtitle: 'Complete list of effects and Lv.1 to Lv.3 scaling inside the dungeon.',
  catalogTabAll: 'All',
  catalogTabSubSkills: 'Sub-Skills',
  catalogTabItems: 'Items',
  catalogSubSectionTitle: 'Stage Auto Sub-Skills',
  catalogItemSectionTitle: 'Orange Chest Run Items',
  catalogTabBestiary: 'Bestiary Log',
  bestiaryLogTitle: 'Monster Bestiary Log',
  bestiaryLogSubtitle: 'Detailed lore and drop statistics for every monster type defeated.',
  bestiarySilverDropLabel: 'Silver Drop',
  bestiaryStageLootLabel: 'Material Drops',
  bestiaryDefeatedLabel: 'Defeated',
  bgmLibraryTitle: 'BGM LIBRARY',
  bgmLibrarySubtitle: 'Dynamic MP3 OST player — deleting a track compacts the playlist with zero empty slots.',
  bgmMusicNoteBtn: 'BGM Library',
  bgmPlayPauseBtn: 'Play / Pause BGM',
  bgmNowPlaying: 'Now Playing',
  bgmPausedStatus: 'Paused',
  bgmPlayingStatus: 'Playing',
  bgmPreviousBtn: 'Previous Track',
  bgmNextBtn: 'Next Track',
  bgmPlayBtn: 'Play',
  bgmPauseBtn: 'Pause',
  bgmShuffleBtn: 'Shuffle',
  bgmShuffleOn: 'Shuffle: ON',
  bgmShuffleOff: 'Shuffle: OFF',
  bgmTrackListTitle: 'Active MP3 Playlist',
  bgmLoopAllHint: 'Seamless loop & shuffle across all remaining active MP3 tracks',
  bgmEmptySlotBadge: 'EMPTY',
  bgmSilentStatus: 'Silent',
  bgmAddMp3Btn: '+ Add MP3',
  bgmDeleteTrackBtn: 'Delete Track',
  bgmRestoreDefaultsBtn: 'Restore Defaults',
  bgmEmptyPlaylistTitle: 'BGM playlist is empty',
  bgmEmptyPlaylistHint: 'Upload MP3 files from your device or restore the default soundtrack.',
  dailySubTabDaily: 'Daily',
  dailySubTabGemsAds: 'Gems Ads',
  dailySubTabAchievements: 'Achievements',
  gemsAdsTitle: 'Gems Ads · Daily Sponsor Reward',
  gemsAdsSubtitle: 'Watch a short sponsor ad to claim +1,999 Gems instantly (up to 3 times per day).',
  gemsAdsRewardLabel: 'Reward Per Ad',
  gemsAdsRemainingLabel: 'Remaining Today',
  gemsAdsWatchBtn: 'Watch Ad (+1,999 Gems)',
  gemsAdsWatchingBtn: 'Playing Ad...',
  gemsAdsExhaustedBtn: 'Daily Limit Reached (3/3)',
  gemsAdsUsedBadge: 'Watched Today',
  gemsAdsClaimedToast: '+1,999 Gems claimed!',
  achievementsTitle: 'Permanent Achievements',
  achievementsSubtitle: 'Reach lifetime milestones once to claim permanent Gems, Gold, Shards & Skill Essence.',
  achievementInProgressBadge: 'In Progress',
  renBagLockedTitle: 'Ren: Items & Sub-Skills Locked',
  renBagLockedDesc: 'Ren relies purely on his Katana, Blink, and Weakness Sight (1/1 HP). All Run Item & Sub-Skill slots are permanently disabled.',
  renCatShopLockedBanner: 'White Cat Shop: All Run Items & Sub-Skills are permanently locked for Ren.',
  renShopLockedBtn: 'Locked (Ren)',
  renChestLockedNote: 'Orange Chest Items locked for Ren · Only recovery & non-item blessings are offered.',
  weaknessSightHudLabel: 'Weakness Sight',
  weaknessSight50HudBadge: '+50% CRIT ACTIVE',
  weaknessSightDrainTag: '3-Hit 5% Drain',
  storyModeBtn: 'Story Mode',
  storyModeTitle: 'CHARACTER STORY MODE',
  storyModeSubtitle: 'Choose a hero, chronicle their journey across Outer & Inner Temple, with per-character saved progress.',
  storySelectHeroLabel: 'Select Hero',
  storyBackstoryLabel: 'Background Lore',
  storyChaptersLabel: 'Story Chapters',
  storyChapterPrefix: 'Chapter',
  storyStartChapterBtn: 'Start Chapter',
  storyReplayChapterBtn: 'Replay',
  storyLockedChapterBtn: 'Locked',
  storyCompletedBadge: 'Completed',
  storyClearedTag: 'Cleared',
  storyProgressLabel: 'Story Progress',
  storyRewardLabel: 'First-Clear Reward',
  storyNextBtn: 'Next',
  storyEnterBattleBtn: 'Enter Battle',
  storySkipBtn: 'Skip',
  storyEpilogueBadge: 'STORY EPILOGUE',
  storyContinueNextChapterBtn: 'Next Chapter',
  storyBackToChaptersBtn: 'Chapter Select',
  storyResetProgressBtn: 'Reset Story',
  storyDefeatSubtitle: 'Rise again in this story chapter without losing prior character progress.',
};

export function getUiStrings(lang: LanguageCode = 'id'): UiStrings {
  return lang === 'en' ? EN_STRINGS : ID_STRINGS;
}

export function getLobbyPropTitle(kind: LobbyInteractableKind, lang: LanguageCode = 'id'): string {
  if (lang === 'en') {
    switch (kind) {
      case 'temple_exit':
        return 'Temple Exit';
      case 'gacha_statue':
        return 'Gacha';
      case 'training_dummy':
        return 'Dummy';
      case 'stage_portal':
        return 'Portal';
      case 'weapon_shop':
        return 'Merchant';
      case 'enchant_portal':
        return 'Enchant';
      case 'enchant_altar':
        return 'Altar';
      case 'return_portal':
        return 'Lobby';
      case 'kingdom_portal':
        return 'Kingdom City';
      case 'return_cliff_portal':
        return 'Crescent Cliff';
    }
  }
  switch (kind) {
    case 'temple_exit':
      return 'Keluar Kuil';
    case 'gacha_statue':
      return 'Gacha';
    case 'training_dummy':
      return 'Orang Sawah';
    case 'stage_portal':
      return 'Portal';
    case 'weapon_shop':
      return 'Pedagang';
    case 'enchant_portal':
      return 'Enchant';
    case 'enchant_altar':
      return 'Altar';
    case 'return_portal':
      return 'Lobi';
    case 'kingdom_portal':
      return 'Kota Kerajaan';
    case 'return_cliff_portal':
      return 'Tebing Bulan Sabit';
  }
}

export function getItemCategoryLabel(
  category: RunItemDef['category'],
  lang: LanguageCode = 'id'
): string {
  if (lang === 'en') {
    return category === 'Sepatu' ? 'Boots' : 'Accessory';
  }
  return category;
}

export function getSubSkillElementLabel(
  sub: SubSkillDef,
  lang: LanguageCode = 'id'
): string {
  if (lang === 'en') {
    if (sub.element === 'burn') return 'Fire · Burn';
    if (sub.element === 'freeze') return 'Frost · Freeze';
    return 'Venom · DoT';
  }
  return sub.roleLabel;
}
