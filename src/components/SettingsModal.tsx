import React, { useEffect, useState } from 'react';
import {
  Eye,
  Globe,
  Home,
  Keyboard,
  Move,
  Play,
  RotateCcw,
  Sliders,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { getUiStrings } from '../game/i18n';
import {
  ALL_MOBILE_BUTTON_IDS,
  DEFAULT_KEYBINDINGS,
  formatKeyCodeLabel,
  normalizeMobileControls,
  resetMobileControlsStorage,
} from '../game/storage';
import type {
  AudioSettings,
  KeyActionId,
  Keybindings,
  LanguageCode,
  MobileControlsSettings,
} from '../game/types';
import { MobileLayoutEditor } from './MobileLayoutEditor';
import { PWAInstallButton } from './PWAInstallButton';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface SettingsModalProps {
  open: boolean;
  context: 'title' | 'lobby' | 'playing';
  language: LanguageCode;
  settings: AudioSettings;
  mobileControls: MobileControlsSettings;
  keybindings: Keybindings;
  showDamageNumbers: boolean;
  showCombatText: boolean;
  onChangeLanguage: (lang: LanguageCode) => void;
  onChange: (next: AudioSettings) => void;
  onChangeMobileControls: (next: MobileControlsSettings) => void;
  onChangeKeybindings: (next: Keybindings) => void;
  onChangeCombatDisplay: (next: { showDamageNumbers: boolean; showCombatText: boolean }) => void;
  onSaveAndClose: () => void;
  onResumeGame?: () => void;
  onGoToMainMenu?: () => void;
  onTestSfx: () => void;
}

const KEY_ACTION_LIST: Array<{ id: KeyActionId; labelId: string; labelEn: string }> = [
  { id: 'left', labelId: 'Gerak Kiri', labelEn: 'Move Left' },
  { id: 'right', labelId: 'Gerak Kanan', labelEn: 'Move Right' },
  { id: 'jump', labelId: 'Lompat', labelEn: 'Jump' },
  { id: 'down', labelId: 'Turun Platform', labelEn: 'Drop Down' },
  { id: 'dash', labelId: 'Dash', labelEn: 'Dash' },
  { id: 'skill1', labelId: 'Skill Karakter 1', labelEn: 'Hero Skill 1' },
  { id: 'skill2', labelId: 'Skill Karakter 2', labelEn: 'Hero Skill 2' },
  { id: 'skill3', labelId: 'Skill Karakter 3', labelEn: 'Hero Skill 3' },
  { id: 'interact', labelId: 'Interaksi', labelEn: 'Interact' },
  { id: 'inventory', labelId: 'Tas Stage', labelEn: 'Stage Bag' },
];

type SettingsTabId = 'general' | 'audio' | 'display' | 'controls';

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  context,
  language,
  settings,
  mobileControls,
  keybindings,
  showDamageNumbers,
  showCombatText,
  onChangeLanguage,
  onChange,
  onChangeMobileControls,
  onChangeKeybindings,
  onChangeCombatDisplay,
  onSaveAndClose,
  onResumeGame,
  onGoToMainMenu,
  onTestSfx,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTabId>('general');
  const [capturingAction, setCapturingAction] = useState<KeyActionId | null>(null);
  const [layoutEditorOpen, setLayoutEditorOpen] = useState(false);
  const t = getUiStrings(language);
  const { isInstallable, isInstalled, isIOS } = usePWAInstall();

  useEffect(() => {
    if (!open || !capturingAction) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        setCapturingAction(null);
        return;
      }
      onChangeKeybindings({
        ...keybindings,
        [capturingAction]: e.code,
      });
      setCapturingAction(null);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, capturingAction, keybindings, onChangeKeybindings]);

  useEffect(() => {
    if (!open) {
      setCapturingAction(null);
      setLayoutEditorOpen(false);
    }
  }, [open]);

  if (!open) return null;

  const updateAudioField = (key: 'masterVolume' | 'bgmVolume' | 'sfxVolume', value: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(value)));
    onChange({
      ...settings,
      [key]: clamped,
    });
  };

  const updateMobileField = (key: keyof MobileControlsSettings, value: number) => {
    onChangeMobileControls({
      ...mobileControls,
      [key]: Math.round(value),
    });
  };

  const handleHeaderClose = () => {
    setCapturingAction(null);
    if (context === 'playing' && onResumeGame) {
      onResumeGame();
    } else {
      onSaveAndClose();
    }
  };

  const sidebarTabs: Array<{ id: SettingsTabId; label: string; icon: React.ReactNode }> = [
    { id: 'general', label: t.settingsTabGeneral, icon: <Globe className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'audio', label: t.settingsTabAudio, icon: <Volume2 className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'display', label: t.settingsTabDisplay, icon: <Eye className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'controls', label: t.settingsTabControls, icon: <Keyboard className="w-3.5 h-3.5 shrink-0" /> },
  ];

  return (
    <div
      data-testid="settings-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#05060A]/90"
      role="dialog"
      aria-modal="true"
      aria-label={t.settingsTitle}
    >
      <div className="df-modal-frame w-full max-w-3xl max-h-[92dvh] flex flex-col rounded-lg shadow-2xl overflow-hidden border-2 border-[#8A7656]/80">
        {/* Compact Header */}
        <div className="df-modal-header shrink-0 flex items-center justify-between px-4 py-2.5 [@media(max-height:520px)]:py-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Sliders className="w-4 h-4 sm:w-5 sm:h-5 text-[#FACC15] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-base font-bold text-[#FACC15] tracking-wider truncate">
                {t.settingsTitle}
              </h2>
              <p className="text-[10px] sm:text-[11px] text-[#94A3B8] truncate hidden sm:block">
                {t.settingsSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="settings-close-btn"
            onClick={handleHeaderClose}
            aria-label={t.closeBtn}
            className="p-1.5 text-[#CBD5E1] hover:text-[#FFFFFF] bg-[#181A28] border border-[#3B4058] hover:border-[#FACC15] rounded cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Two-Pane Body: Left Vertical Sidebar + Right Dense Settings Panel */}
        <div className="flex-1 min-h-0 flex flex-row overflow-hidden bg-[#0A0B12]">
          {/* Left Vertical Sidebar */}
          <nav
            aria-label={t.settingsTitle}
            data-testid="settings-sidebar"
            className="w-[108px] sm:w-[152px] shrink-0 bg-[#0D0F18] border-r border-[#252838] flex flex-col py-2 px-1.5 sm:px-2 gap-1 overflow-y-auto abyss-scroll"
          >
            {sidebarTabs.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`settings-tab-${item.id}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => {
                    setCapturingAction(null);
                    setActiveTab(item.id);
                  }}
                  className={`w-full flex items-center gap-2 px-2.5 py-2 [@media(max-height:520px)]:py-1.5 rounded-[4px] text-left text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#2D1A47] to-[#171928] border-l-2 border-[#FACC15] text-[#FEF08A]'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#151826]'
                  }`}
                >
                  <span className={active ? 'text-[#FACC15]' : 'text-[#7E879E]'}>{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Panel */}
          <div className="flex-1 min-w-0 overflow-y-auto abyss-scroll p-3.5 sm:p-5 [@media(max-height:520px)]:p-3 space-y-4">
            {/* TAB: GENERAL */}
            {activeTab === 'general' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-[#C084FC] shrink-0" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
                      {t.settingsLangTitle}
                    </h3>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      data-testid="lang-id"
                      onClick={() => onChangeLanguage('id')}
                      className={`py-2 px-3 rounded border text-xs font-bold cursor-pointer ${
                        language === 'id'
                          ? 'bg-[#7E22CE] border-[#E9D5FF] text-[#FFFFFF]'
                          : 'bg-[#131521] border-[#252838] text-[#CBD5E1] hover:border-[#8A7656]'
                      }`}
                    >
                      {t.settingsLangId}
                    </button>
                    <button
                      type="button"
                      data-testid="lang-en"
                      onClick={() => onChangeLanguage('en')}
                      className={`py-2 px-3 rounded border text-xs font-bold cursor-pointer ${
                        language === 'en'
                          ? 'bg-[#7E22CE] border-[#E9D5FF] text-[#FFFFFF]'
                          : 'bg-[#131521] border-[#252838] text-[#CBD5E1] hover:border-[#8A7656]'
                      }`}
                    >
                      {t.settingsLangEn}
                    </button>
                  </div>
                </div>

                {!isInstalled && (isInstallable || isIOS) && (
                  <div className="pt-3 border-t border-[#252838] space-y-2">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
                        {language === 'en' ? 'App Installation (PWA)' : 'Instalasi Aplikasi (PWA)'}
                      </h3>
                      <p className="text-[10.5px] text-[#94A3B8] mt-0.5">
                        {language === 'en'
                          ? 'Install for fullscreen landscape play without a browser status bar.'
                          : 'Instal ke perangkat untuk bermain layar penuh landscape tanpa status bar browser.'}
                      </p>
                    </div>
                    <PWAInstallButton language={language} variant="settings" />
                  </div>
                )}

                <div className="p-3 rounded bg-[#121420] border border-[#252838] text-[11px] text-[#94A3B8] leading-relaxed">
                  {language === 'en'
                    ? 'Tip: Use the Audio, Display, and Controls tabs on the left to tune sound levels, toggle floating combat numbers, or customize touch & keyboard controls.'
                    : 'Tips: Pilih tab Audio, Tampilan, atau Kontrol di panel kiri untuk mengatur volume, angka damage di layar, tombol sentuh mobile, serta tombol keyboard.'}
                </div>
              </div>
            )}

            {/* TAB: AUDIO */}
            {activeTab === 'audio' && (
              <div className="space-y-3.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
                  {t.settingsAudioTitle}
                </h3>

                <div className="space-y-3 p-3 rounded bg-[#121420] border border-[#252838]">
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold mb-1">
                      <label htmlFor="slider-master" className="text-[#E2E8F0]">
                        {t.settingsMasterVol}
                      </label>
                      <span className="font-mono-num text-[#C084FC] font-bold">
                        {settings.muted ? '0%' : `${settings.masterVolume}%`}
                      </span>
                    </div>
                    <input
                      id="slider-master"
                      type="range"
                      min={0}
                      max={100}
                      value={settings.masterVolume}
                      aria-label={t.settingsMasterVol}
                      onChange={(e) => updateAudioField('masterVolume', Number(e.target.value))}
                      className="w-full accent-[#C084FC] cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold mb-1">
                      <label htmlFor="slider-bgm" className="text-[#E2E8F0]">
                        {t.settingsBgmVol}
                      </label>
                      <span className="font-mono-num text-[#FACC15] font-bold">
                        {settings.bgmVolume}%
                      </span>
                    </div>
                    <input
                      id="slider-bgm"
                      type="range"
                      min={0}
                      max={100}
                      value={settings.bgmVolume}
                      aria-label={t.settingsBgmVol}
                      onChange={(e) => updateAudioField('bgmVolume', Number(e.target.value))}
                      className="w-full accent-[#FACC15] cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold mb-1">
                      <label htmlFor="slider-sfx" className="text-[#E2E8F0]">
                        {t.settingsSfxVol}
                      </label>
                      <span className="font-mono-num text-[#38BDF8] font-bold">
                        {settings.sfxVolume}%
                      </span>
                    </div>
                    <input
                      id="slider-sfx"
                      type="range"
                      min={0}
                      max={100}
                      value={settings.sfxVolume}
                      aria-label={t.settingsSfxVol}
                      onChange={(e) => updateAudioField('sfxVolume', Number(e.target.value))}
                      className="w-full accent-[#38BDF8] cursor-pointer"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onChange({ ...settings, muted: !settings.muted })}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border cursor-pointer ${
                      settings.muted
                        ? 'bg-[#7F1D1D]/60 border-[#EF4444] text-[#FECACA]'
                        : 'bg-[#181A28] border-[#2F3347] text-[#E2E8F0] hover:border-[#8A7656]'
                    }`}
                  >
                    {settings.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    <span>{settings.muted ? t.settingsUnmuteAll : t.settingsMuteAll}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onTestSfx}
                    className="px-3 py-1.5 text-xs font-semibold rounded bg-[#181A28] hover:bg-[#23263A] text-[#38BDF8] border border-[#2F3347] cursor-pointer"
                  >
                    {t.settingsTestSfx}
                  </button>
                </div>
              </div>
            )}

            {/* TAB: DISPLAY */}
            {activeTab === 'display' && (
              <div className="space-y-3" data-testid="combat-display-section">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-[#C084FC] shrink-0" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
                    {t.settingsCombatDisplayTitle}
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showDamageNumbers}
                    data-testid="toggle-damage-numbers"
                    onClick={() =>
                      onChangeCombatDisplay({
                        showDamageNumbers: !showDamageNumbers,
                        showCombatText,
                      })
                    }
                    className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded border text-left transition-colors cursor-pointer ${
                      showDamageNumbers
                        ? 'bg-[#1B162C] border-[#C084FC]/70'
                        : 'bg-[#131521] border-[#252838] hover:border-[#3A3F58]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-[#F8FAFC] leading-snug">
                        {t.settingsDamageNumbersLabel}
                      </div>
                      <div className="text-[10px] text-[#94A3B8] leading-snug mt-0.5">
                        {t.settingsDamageNumbersHint}
                      </div>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
                        showDamageNumbers
                          ? 'bg-[#9333EA] border-[#E9D5FF]/70'
                          : 'bg-[#1D2030] border-[#383C52]'
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                          showDamageNumbers ? 'translate-x-4' : 'translate-x-0.5'
                        }`}
                      />
                    </span>
                  </button>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={showCombatText}
                    data-testid="toggle-combat-text"
                    onClick={() =>
                      onChangeCombatDisplay({
                        showDamageNumbers,
                        showCombatText: !showCombatText,
                      })
                    }
                    className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded border text-left transition-colors cursor-pointer ${
                      showCombatText
                        ? 'bg-[#1B162C] border-[#C084FC]/70'
                        : 'bg-[#131521] border-[#252838] hover:border-[#3A3F58]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-[#F8FAFC] leading-snug">
                        {t.settingsCombatTextLabel}
                      </div>
                      <div className="text-[10px] text-[#94A3B8] leading-snug mt-0.5">
                        {t.settingsCombatTextHint}
                      </div>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
                        showCombatText
                          ? 'bg-[#9333EA] border-[#E9D5FF]/70'
                          : 'bg-[#1D2030] border-[#383C52]'
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                          showCombatText ? 'translate-x-4' : 'translate-x-0.5'
                        }`}
                      />
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB: CONTROLS */}
            {activeTab === 'controls' && (
              <div className="space-y-4">
                {/* Mobile Touch Layout Settings ("Kostum Tombol") */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Move className="w-4 h-4 text-[#F97316] shrink-0" />
                      <div className="min-w-0">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC] truncate">
                          {t.settingsMobileLayoutTitle}
                        </h3>
                        <p className="text-[10px] text-[#94A3B8] truncate">{t.settingsMobileLayoutHint}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      data-testid="reset-mobile-layout"
                      onClick={() => onChangeMobileControls(resetMobileControlsStorage())}
                      className="shrink-0 flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded bg-[#181A28] hover:bg-[#23263A] text-[#FACC15] border border-[#2F3347] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{t.settingsResetDefault}</span>
                    </button>
                  </div>

                  <div className="p-2.5 sm:p-3 rounded bg-[#131521] border border-[#252838] space-y-2.5">
                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-[#CBD5E1]">{t.settingsOpacity}</span>
                        <span className="font-mono-num text-[#FACC15] font-bold">
                          {mobileControls.opacity}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={30}
                        max={100}
                        value={mobileControls.opacity}
                        aria-label={t.settingsOpacity}
                        onChange={(e) => updateMobileField('opacity', Number(e.target.value))}
                        className="w-full accent-[#FACC15] cursor-pointer"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1E2130]">
                      <div className="text-[10.5px] font-mono-num text-[#94A3B8]">
                        {language === 'en'
                          ? `${ALL_MOBILE_BUTTON_IDS.length} Buttons · Opacity ${normalizeMobileControls(mobileControls).opacity}%`
                          : `${ALL_MOBILE_BUTTON_IDS.length} Tombol · Opasitas ${normalizeMobileControls(mobileControls).opacity}%`}
                      </div>
                      <button
                        type="button"
                        data-testid="open-kostum-tombol"
                        onClick={() => setLayoutEditorOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded bg-[#F97316] hover:bg-[#FB923C] text-[#09090E] cursor-pointer"
                      >
                        <Move className="w-3.5 h-3.5" />
                        <span>{t.settingsCustomButtonsBtn}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Permanent Keybindings Section */}
                <div className="pt-3 border-t border-[#252838] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Keyboard className="w-4 h-4 text-[#C084FC]" />
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
                        {t.settingsKeysTitle}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCapturingAction(null);
                        onChangeKeybindings({ ...DEFAULT_KEYBINDINGS });
                      }}
                      className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded bg-[#181A28] hover:bg-[#23263A] text-[#CBD5E1] border border-[#2F3347] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{t.settingsResetKeys}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {KEY_ACTION_LIST.map(({ id, labelId, labelEn }) => {
                      const label = language === 'en' ? labelEn : labelId;
                      const isCapturing = capturingAction === id;
                      return (
                        <div
                          key={id}
                          className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-[#131521] border border-[#252838]"
                        >
                          <span className="text-xs text-[#CBD5E1] truncate">{label}</span>
                          <button
                            type="button"
                            onClick={() => setCapturingAction(isCapturing ? null : id)}
                            aria-label={label}
                            className={`min-w-[64px] px-2 py-0.5 text-[11px] font-mono-num font-bold rounded border cursor-pointer ${
                              isCapturing
                                ? 'bg-[#7E22CE] border-[#E9D5FF] text-[#FFFFFF]'
                                : 'bg-[#1D2033] hover:bg-[#282C45] border-[#383C52] text-[#FACC15]'
                            }`}
                          >
                            {isCapturing
                              ? t.settingsPressKey
                              : formatKeyCodeLabel(keybindings[id] ?? DEFAULT_KEYBINDINGS[id])}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Compact Horizontal Footer Bar */}
        <div className="shrink-0 px-3.5 sm:px-5 py-2.5 [@media(max-height:520px)]:py-2 border-t border-[#252838] bg-[#11131E] flex flex-wrap items-center justify-end gap-2">
          {context === 'playing' && onResumeGame && (
            <button
              type="button"
              onClick={onResumeGame}
              className="flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded bg-[#181A28] hover:bg-[#23263A] text-[#F8FAFC] border border-[#2F3347] cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 text-[#4ADE80]" />
              <span>{t.pauseResume}</span>
            </button>
          )}

          {context !== 'title' && onGoToMainMenu && (
            <button
              type="button"
              onClick={onGoToMainMenu}
              className="flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded bg-[#181A28] hover:bg-[#241B2F] text-[#E9D5FF] border border-[#8A7656]/60 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5 text-[#FACC15]" />
              <span>{language === 'en' ? 'Main Menu' : 'Menu Utama'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onSaveAndClose}
            className="px-4 py-1.5 text-xs font-bold rounded bg-[#C084FC] hover:bg-[#D8B4FE] text-[#09090E] cursor-pointer"
          >
            {context === 'playing'
              ? language === 'en'
                ? 'Save & Return to Lobby'
                : 'Simpan & Ke Lobi'
              : language === 'en'
                ? 'Save & Close'
                : 'Simpan & Tutup'}
          </button>
        </div>
      </div>

      <MobileLayoutEditor
        open={layoutEditorOpen}
        language={language}
        initialSettings={mobileControls}
        onSave={(next) => onChangeMobileControls(next)}
        onClose={() => setLayoutEditorOpen(false)}
      />
    </div>
  );
};

