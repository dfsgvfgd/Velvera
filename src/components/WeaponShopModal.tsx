import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Check, Coins, Flame, Lock, Moon, ShoppingBag, Sparkles, Swords, Wand2, X } from 'lucide-react';
import { getUiStrings } from '../game/i18n';
import { isCharacterUnlocked } from '../game/storage';
import {
  BLADE_STYLES,
  CHARACTER_ROSTER,
  formatPctValue,
  getLocalizedCharacterMeta,
  getLocalizedWeaponSubtitle,
  getRenBlinkAccentHex,
  getVelveraSkinVisualColors,
  LUNA_SCYTHE_ART_PATH,
  LUNA_SCYTHE_STYLES,
  LYRA_CHI_AURA_PATH,
  LYRA_WEAPON_STYLES,
  LYRIA_BOOK_ART_PATH,
  LYRIA_WEAPON_STYLES,
  REN_WEAPON_STYLES,
  SERAPHINA_STAFF_ART_PATH,
  WITCH_WEAPON_STYLES,
} from '../game/progression';
import type {
  BladeStyleId,
  CharacterId,
  LanguageCode,
  LyraWeaponId,
  LyriaWeaponId,
  RenWeaponId,
  SaveData,
  ScytheWeaponId,
  WitchWeaponId,
} from '../game/types';
import {
  getLunaSprite,
  getLyraSprite,
  getLyriaSprite,
  getRenSprite,
  getVelveraDualBladeArtCanvas,
  getVelveraSprite,
  getWeaponNpcSprite,
  getWitchSprite,
} from '../engine/pixelSprites';
import {
  REN_SKIN_KATANA_PATHS,
  subscribeHeroSheetAssetsReady,
} from '../engine/heroSheetAssets';
import { subscribeLunaAssetsReady } from '../engine/lunaAssets';
import { subscribeVelveraAssetsReady } from '../engine/velveraAssets';
import { safeDrawImage } from '../game/canvasSafety';

type AnyWeaponSkinId =
  | ScytheWeaponId
  | BladeStyleId
  | LyraWeaponId
  | WitchWeaponId
  | LyriaWeaponId
  | RenWeaponId;

interface WeaponShopModalProps {
  open: boolean;
  language?: LanguageCode;
  save: SaveData;
  onClose: () => void;
  onBuyOrEquip: (charId: CharacterId, weaponId: AnyWeaponSkinId) => void;
  onSelectCharacter: (id: CharacterId) => void;
}

export const WeaponShopModal: React.FC<WeaponShopModalProps> = ({
  open,
  language = 'id',
  save,
  onClose,
  onBuyOrEquip,
  onSelectCharacter,
}) => {
  const t = getUiStrings(language);
  const [activeTab, setActiveTab] = useState<CharacterId>(save.selectedCharacter ?? 'velvera');
  const [hoveredLuna, setHoveredLuna] = useState<ScytheWeaponId | null>(null);
  const [hoveredVelvera, setHoveredVelvera] = useState<BladeStyleId | null>(null);
  const [hoveredLyra, setHoveredLyra] = useState<LyraWeaponId | null>(null);
  const [hoveredWitch, setHoveredWitch] = useState<WitchWeaponId | null>(null);
  const [hoveredLyria, setHoveredLyria] = useState<LyriaWeaponId | null>(null);
  const [hoveredRen, setHoveredRen] = useState<RenWeaponId | null>(null);
  const npcCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const velveraBladeArtCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (open) {
      setActiveTab(save.selectedCharacter ?? 'velvera');
      setHoveredLuna(null);
      setHoveredVelvera(null);
      setHoveredLyra(null);
      setHoveredWitch(null);
      setHoveredLyria(null);
      setHoveredRen(null);
    }
  }, [open, save.selectedCharacter]);

  useEffect(() => {
    if (!open) return;
    const c = npcCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    try {
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, c.width, c.height);
      const npcSpr = getWeaponNpcSprite(0);
      safeDrawImage(ctx, npcSpr, 4, 2, 56, 74);
    } catch {
      // Ignore transient draw error
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const drawPreview = () => {
      try {
        const c = previewCanvasRef.current;
        if (!c) return;
        const ctx = c.getContext('2d');
        if (!ctx) return;
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, c.width, c.height);
        const spr =
          activeTab === 'luna'
            ? getLunaSprite(
                'slash1',
                hoveredLuna ?? save.lunaWeapon?.style ?? 'umbral_crescent_scythe',
                false
              )
            : activeTab === 'witch'
              ? getWitchSprite(
                  'cast',
                  hoveredWitch ?? save.witchWeapon?.style ?? 'raven_gnarled_staff',
                  false
                )
              : activeTab === 'lyria'
                ? getLyriaSprite(
                    'cast',
                    hoveredLyria ?? save.lyriaWeapon?.style ?? 'abyssal_codex',
                    false
                  )
                : activeTab === 'ren'
                  ? getRenSprite(
                      'slash1',
                      hoveredRen ?? save.renWeapon?.style ?? 'ember_obsidian_katana',
                      false,
                      save.renSkin ?? 'default'
                    )
                  : activeTab === 'lyra'
                    ? getLyraSprite(
                        'slash1',
                        true,
                        false,
                        hoveredLyra ?? save.lyraWeapon?.style ?? 'iron_knuckle'
                      )
                    : getVelveraSprite(
                        'slash1',
                        hoveredVelvera ?? save.weapon.style,
                        save.weapon.aura,
                        false
                      );
        if (spr && spr.width > 0 && spr.height > 0) {
          const scale = Math.min((c.width - 12) / spr.width, (c.height - 12) / spr.height);
          const dw = Math.round(spr.width * scale);
          const dh = Math.round(spr.height * scale);
          safeDrawImage(
            ctx,
            spr,
            Math.round((c.width - dw) * 0.5),
            Math.round((c.height - dh) * 0.5),
            dw,
            dh
          );
        }
        if (activeTab === 'velvera' && velveraBladeArtCanvasRef.current) {
          const bc = velveraBladeArtCanvasRef.current;
          const bctx = bc.getContext('2d');
          if (bctx) {
            bctx.imageSmoothingEnabled = false;
            bctx.clearRect(0, 0, bc.width, bc.height);
            const art = getVelveraDualBladeArtCanvas(
              hoveredVelvera ?? save.weapon.style,
              save.weapon.aura
            );
            if (art && art.width > 0 && art.height > 0) {
              const bs = Math.min((bc.width - 8) / art.width, (bc.height - 8) / art.height);
              const bw = Math.round(art.width * bs);
              const bh = Math.round(art.height * bs);
              safeDrawImage(
                bctx,
                art,
                Math.round((bc.width - bw) * 0.5),
                Math.round((bc.height - bh) * 0.5),
                bw,
                bh
              );
            }
          }
        }
      } catch {
        // Ignore transient preview draw errors
      }
    };
    drawPreview();
    if (activeTab === 'velvera') {
      return subscribeVelveraAssetsReady(drawPreview);
    }
    if (activeTab === 'luna') {
      return subscribeLunaAssetsReady(drawPreview);
    }
    return subscribeHeroSheetAssetsReady(drawPreview);
  }, [
    open,
    activeTab,
    hoveredLuna,
    hoveredVelvera,
    hoveredLyra,
    hoveredWitch,
    hoveredLyria,
    hoveredRen,
    save.lunaWeapon?.style,
    save.weapon.style,
    save.weapon.aura,
    save.lyraWeapon?.style,
    save.witchWeapon?.style,
    save.lyriaWeapon?.style,
    save.renWeapon?.style,
    save.renSkin,
  ]);

  if (!open) return null;

  const charMeta = getLocalizedCharacterMeta(activeTab, language);

  const activePreviewWeapon = (() => {
    if (activeTab === 'luna') {
      const def = LUNA_SCYTHE_STYLES[hoveredLuna ?? save.lunaWeapon?.style ?? 'umbral_crescent_scythe'];
      return {
        name: def.name,
        atkBonus: def.atkBonus,
        critBonus: def.critBonus,
        speedBonus: def.speedBonus,
        accentHex: '#818CF8',
      };
    }
    if (activeTab === 'witch') {
      const def = WITCH_WEAPON_STYLES[hoveredWitch ?? save.witchWeapon?.style ?? 'raven_gnarled_staff'];
      return {
        name: def.name,
        atkBonus: def.atkBonus,
        critBonus: def.critBonus,
        speedBonus: def.speedBonus,
        accentHex: '#D946EF',
      };
    }
    if (activeTab === 'lyria') {
      const def = LYRIA_WEAPON_STYLES[hoveredLyria ?? save.lyriaWeapon?.style ?? 'abyssal_codex'];
      return {
        name: def.name,
        atkBonus: def.atkBonus,
        critBonus: def.critBonus,
        speedBonus: def.speedBonus,
        accentHex: '#38BDF8',
      };
    }
    if (activeTab === 'ren') {
      const def = REN_WEAPON_STYLES[hoveredRen ?? save.renWeapon?.style ?? 'ember_obsidian_katana'];
      return {
        name: def.name,
        atkBonus: def.atkBonus,
        critBonus: def.critBonus,
        speedBonus: def.speedBonus,
        accentHex: '#F59E0B',
      };
    }
    if (activeTab === 'lyra') {
      const def = LYRA_WEAPON_STYLES[hoveredLyra ?? save.lyraWeapon?.style ?? 'iron_knuckle'];
      return {
        name: def.name,
        atkBonus: def.atkBonus,
        critBonus: def.critBonus,
        speedBonus: def.speedBonus,
        accentHex: '#F97316',
      };
    }
    const activeStyleId = hoveredVelvera ?? save.weapon.style;
    const def = BLADE_STYLES[activeStyleId];
    const vCol = getVelveraSkinVisualColors(activeStyleId, save.weapon.aura);
    return {
      name: def.name,
      atkBonus: def.atkBonus,
      critBonus: def.critBonus,
      speedBonus: def.speedBonus,
      accentHex: vCol.bright,
    };
  })();

  const catalogItems: Array<{
    id: AnyWeaponSkinId;
    name: string;
    subtitle: string;
    atkBonus: number;
    critBonus: number;
    speedBonus: number;
    shopPrice: number;
    unlocked: boolean;
    equipped: boolean;
    equipLabel: string;
    activeBg: string;
    activeBorder: string;
    buttonBg: string;
    accentText: string;
    onHover: (hovering: boolean) => void;
  }> = (() => {
    if (activeTab === 'luna') {
      return (Object.keys(LUNA_SCYTHE_STYLES) as ScytheWeaponId[]).map((id) => {
        const st = LUNA_SCYTHE_STYLES[id];
        return {
          id,
          name: st.name,
          subtitle: getLocalizedWeaponSubtitle(id, st.subtitle, language),
          atkBonus: st.atkBonus,
          critBonus: st.critBonus,
          speedBonus: st.speedBonus,
          shopPrice: st.shopPrice,
          unlocked: (save.unlockedLunaWeapons ?? ['umbral_crescent_scythe']).includes(id),
          equipped: (save.lunaWeapon?.style ?? 'umbral_crescent_scythe') === id,
          equipLabel: language === 'en' ? 'Equip Scythe' : 'Pasang Sabit',
          activeBg: 'bg-[#171936]',
          activeBorder: 'border-[#818CF8]',
          buttonBg: 'bg-[#4F46E5] hover:bg-[#6366F1]',
          accentText: 'text-[#818CF8]',
          onHover: (h) => setHoveredLuna(h ? id : null),
        };
      });
    }
    if (activeTab === 'witch') {
      return (Object.keys(WITCH_WEAPON_STYLES) as WitchWeaponId[]).map((id) => {
        const st = WITCH_WEAPON_STYLES[id];
        return {
          id,
          name: st.name,
          subtitle: getLocalizedWeaponSubtitle(id, st.subtitle, language),
          atkBonus: st.atkBonus,
          critBonus: st.critBonus,
          speedBonus: st.speedBonus,
          shopPrice: st.shopPrice,
          unlocked: (save.unlockedWitchWeapons ?? ['raven_gnarled_staff']).includes(id),
          equipped: (save.witchWeapon?.style ?? 'raven_gnarled_staff') === id,
          equipLabel: language === 'en' ? 'Equip Staff' : 'Pasang Tongkat',
          activeBg: 'bg-[#221536]',
          activeBorder: 'border-[#A855F7]',
          buttonBg: 'bg-[#7E22CE] hover:bg-[#9333EA]',
          accentText: 'text-[#C084FC]',
          onHover: (h) => setHoveredWitch(h ? id : null),
        };
      });
    }
    if (activeTab === 'lyria') {
      return (Object.keys(LYRIA_WEAPON_STYLES) as LyriaWeaponId[]).map((id) => {
        const st = LYRIA_WEAPON_STYLES[id];
        return {
          id,
          name: st.name,
          subtitle: getLocalizedWeaponSubtitle(id, st.subtitle, language),
          atkBonus: st.atkBonus,
          critBonus: st.critBonus,
          speedBonus: st.speedBonus,
          shopPrice: st.shopPrice,
          unlocked: (save.unlockedLyriaWeapons ?? ['abyssal_codex']).includes(id),
          equipped: (save.lyriaWeapon?.style ?? 'abyssal_codex') === id,
          equipLabel: language === 'en' ? 'Equip Spell Book' : 'Pasang Spell Book',
          activeBg: 'bg-[#0C2238]',
          activeBorder: 'border-[#38BDF8]',
          buttonBg: 'bg-[#0284C7] hover:bg-[#0EA5E9]',
          accentText: 'text-[#38BDF8]',
          onHover: (h) => setHoveredLyria(h ? id : null),
        };
      });
    }
    if (activeTab === 'ren') {
      return (Object.keys(REN_WEAPON_STYLES) as RenWeaponId[]).map((id) => {
        const st = REN_WEAPON_STYLES[id];
        return {
          id,
          name: st.name,
          subtitle: getLocalizedWeaponSubtitle(id, st.subtitle, language),
          atkBonus: st.atkBonus,
          critBonus: st.critBonus,
          speedBonus: st.speedBonus,
          shopPrice: st.shopPrice,
          unlocked: (save.unlockedRenWeapons ?? ['ember_obsidian_katana']).includes(id),
          equipped: (save.renWeapon?.style ?? 'ember_obsidian_katana') === id,
          equipLabel: language === 'en' ? 'Equip Katana' : 'Pasang Katana',
          activeBg: 'bg-[#291709]',
          activeBorder: 'border-[#F59E0B]',
          buttonBg: 'bg-[#D97706] hover:bg-[#F59E0B]',
          accentText: 'text-[#F59E0B]',
          onHover: (h) => setHoveredRen(h ? id : null),
        };
      });
    }
    if (activeTab === 'lyra') {
      return (Object.keys(LYRA_WEAPON_STYLES) as LyraWeaponId[]).map((id) => {
        const st = LYRA_WEAPON_STYLES[id];
        return {
          id,
          name: st.name,
          subtitle: getLocalizedWeaponSubtitle(id, st.subtitle, language),
          atkBonus: st.atkBonus,
          critBonus: st.critBonus,
          speedBonus: st.speedBonus,
          shopPrice: st.shopPrice,
          unlocked: (save.unlockedLyraWeapons ?? ['iron_knuckle']).includes(id),
          equipped: (save.lyraWeapon?.style ?? 'iron_knuckle') === id,
          equipLabel: language === 'en' ? 'Equip Gauntlets' : 'Pasang Gauntlet & Chi',
          activeBg: 'bg-[#2B140C]',
          activeBorder: 'border-[#F97316]',
          buttonBg: 'bg-[#EA580C] hover:bg-[#F97316]',
          accentText: 'text-[#F97316]',
          onHover: (h) => setHoveredLyra(h ? id : null),
        };
      });
    }
    return (Object.keys(BLADE_STYLES) as BladeStyleId[]).map((id) => {
      const st = BLADE_STYLES[id];
      const theme = getVelveraSkinVisualColors(id, save.weapon.aura).theme;
      const themeStyles =
        theme === 'soulfire'
          ? {
              activeBg: 'bg-[#081F33]',
              activeBorder: 'border-[#38BDF8]',
              buttonBg: 'bg-[#0284C7] hover:bg-[#0EA5E9]',
              accentText: 'text-[#38BDF8]',
            }
          : theme === 'thundersoul'
            ? {
                activeBg: 'bg-[#261D07]',
                activeBorder: 'border-[#FACC15]',
                buttonBg: 'bg-[#CA8A04] hover:bg-[#EAB308]',
                accentText: 'text-[#FACC15]',
              }
            : theme === 'crimson_thorn'
              ? {
                  activeBg: 'bg-[#2B0914]',
                  activeBorder: 'border-[#F43F5E]',
                  buttonBg: 'bg-[#E11D48] hover:bg-[#F43F5E]',
                  accentText: 'text-[#FB7185]',
                }
              : theme === 'starfall'
                ? {
                    activeBg: 'bg-[#082230]',
                    activeBorder: 'border-[#22D3EE]',
                    buttonBg: 'bg-[#0891B2] hover:bg-[#06B6D4]',
                    accentText: 'text-[#67E8F9]',
                  }
                : {
                    activeBg: 'bg-[#221536]',
                    activeBorder: 'border-[#C084FC]',
                    buttonBg: 'bg-[#7E22CE] hover:bg-[#9333EA]',
                    accentText: 'text-[#C084FC]',
                  };
      return {
        id,
        name: st.name,
        subtitle: getLocalizedWeaponSubtitle(id, st.subtitle, language),
        atkBonus: st.atkBonus,
        critBonus: st.critBonus,
        speedBonus: st.speedBonus,
        shopPrice: st.shopPrice,
        unlocked: save.unlockedBladeStyles.includes(id),
        equipped: save.weapon.style === id,
        equipLabel: language === 'en' ? 'Equip Dual Blades' : 'Pasang Dual Blade',
        ...themeStyles,
        onHover: (h) => setHoveredVelvera(h ? id : null),
      };
    });
  })();

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-5 bg-[#05060A]/90"
      role="dialog"
      aria-modal="true"
      aria-label={t.shopTitle}
    >
      <div className="df-modal-frame w-full max-w-4xl max-h-[92dvh] flex flex-col rounded-lg overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="df-modal-header shrink-0 flex flex-wrap items-center justify-between gap-3 px-5 py-4 [@media(max-height:520px)]:px-4 [@media(max-height:520px)]:py-2">
          <div className="flex items-center gap-3">
            <canvas
              ref={npcCanvasRef}
              width={64}
              height={78}
              className="pixelated rounded border border-[#8A7656]/55 bg-[#09090E] shrink-0 [@media(max-height:520px)]:w-10 [@media(max-height:520px)]:h-12"
            />
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#F97316]">
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{t.shopTitle}</span>
              </div>
              <h2 className="font-display text-lg sm:text-xl [@media(max-height:520px)]:text-sm font-bold text-[#F8FAFC]">
                {language === 'en' ? 'Hero Weapon Skins & Gear' : 'Toko Skin & Senjata Karakter'}
              </h2>
              <p className="text-xs [@media(max-height:520px)]:text-[10px] text-[#94A3B8] truncate">
                {language === 'en'
                  ? 'Purchase & equip Scythe, Dual Blades, Chi Gauntlets, Celestial Staff, Spell Book, or Ember Katana.'
                  : 'Beli senjata Luna, Velvera, Lyra, Seraphina (Celestial Staff), Lyria (Spell Book), atau Ren (Katana).'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              aria-label={`Gold ${save.gold}`}
              className="flex items-center gap-1.5 bg-[#0A0B11] border border-[#FACC15]/55 rounded-md px-3 py-1.5 [@media(max-height:520px)]:py-1"
            >
              <Coins className="w-4 h-4 text-[#FACC15]" />
              <span className="font-mono-num text-sm [@media(max-height:520px)]:text-xs font-bold text-[#FEF08A]">
                {save.gold.toLocaleString('id-ID')}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeBtn}
              className="flex items-center gap-1.5 px-3 py-1.5 [@media(max-height:520px)]:py-1 text-xs font-semibold text-[#E2E8F0] bg-[#1B1D2B] hover:bg-[#272A3D] border border-[#383C52] rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>{t.closeBtn}</span>
            </button>
          </div>
        </div>

        {/* Character Tabs */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-5 py-2.5 [@media(max-height:520px)]:px-4 [@media(max-height:520px)]:py-1.5 border-b border-[#252838] bg-[#0B0C13]">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'luna', label: language === 'en' ? 'Luna · Scythe' : 'Luna · Sabit', icon: <Moon className="w-3.5 h-3.5" /> },
                { id: 'velvera', label: 'Velvera · Dual Blade', icon: <Swords className="w-3.5 h-3.5" /> },
                { id: 'lyra', label: language === 'en' ? 'Lyra · Chi & Fists' : 'Lyra · Chi & Tinju', icon: <Sparkles className="w-3.5 h-3.5" /> },
                { id: 'witch', label: language === 'en' ? 'Seraphina · Staff' : 'Seraphina · Staf', icon: <Wand2 className="w-3.5 h-3.5" /> },
                { id: 'lyria', label: 'Lyria · Spell Book', icon: <BookOpen className="w-3.5 h-3.5" /> },
                { id: 'ren', label: 'Ren · Katana', icon: <Flame className="w-3.5 h-3.5" /> },
              ] as Array<{ id: CharacterId; label: string; icon: React.ReactNode }>
            ).map((tabItem) => {
              const isSelected = activeTab === tabItem.id;
              return (
                <button
                  key={tabItem.id}
                  type="button"
                  onClick={() => setActiveTab(tabItem.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 [@media(max-height:520px)]:py-1 text-xs font-bold rounded cursor-pointer ${
                    isSelected
                      ? 'text-[#09090E]'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC] bg-[#141621]'
                  }`}
                  style={
                    isSelected
                      ? { backgroundColor: CHARACTER_ROSTER[tabItem.id].accentHex }
                      : undefined
                  }
                >
                  {tabItem.icon}
                  <span>{tabItem.label}</span>
                </button>
              );
            })}
          </div>

          {save.selectedCharacter !== activeTab && (
            isCharacterUnlocked(save, activeTab) ? (
              <button
                type="button"
                onClick={() => onSelectCharacter(activeTab)}
                className="px-3 py-1.5 [@media(max-height:520px)]:py-1 text-[11px] font-bold rounded bg-[#181A28] hover:bg-[#24273A] text-[#FACC15] border border-[#8A7656]/60 cursor-pointer"
              >
                {language === 'en' ? `Use ${charMeta.name}` : `Pakai ${charMeta.name}`}
              </button>
            ) : (
              <span className="inline-flex items-center gap-1 px-3 py-1.5 [@media(max-height:520px)]:py-1 text-[11px] font-bold rounded bg-[#141621] text-[#94A3B8] border border-[#2A2D3D]">
                <Lock className="w-3 h-3 text-[#FACC15]" />
                {t.heroLockedBadge}
              </span>
            )
          )}
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto abyss-scroll p-5 [@media(max-height:520px)]:p-3 grid grid-cols-1 lg:grid-cols-12 gap-5 [@media(max-height:520px)]:gap-3">
          {/* Live Character + Weapon Skin Preview */}
          <div className="lg:col-span-4 flex flex-col items-center justify-between p-4 [@media(max-height:520px)]:p-3 rounded-md bg-[#12131D] border border-[#26293A]">
            <div className="text-center">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#B09567]">
                {language === 'en' ? `${charMeta.name} Skin Preview` : `Pratinjau Skin ${charMeta.name}`}
              </div>
              <div className="font-display text-base font-bold text-[#F8FAFC] mt-0.5">
                {activePreviewWeapon.name}
              </div>
            </div>

            <div className="my-3 flex items-center justify-center gap-2.5">
              <canvas
                ref={previewCanvasRef}
                width={144}
                height={160}
                className="pixelated rounded bg-[#09090E] border border-[#252838] [@media(max-height:520px)]:w-28 [@media(max-height:520px)]:h-28"
              />
              {activeTab === 'luna' && (
                <div className="w-20 h-[160px] rounded border border-[#818CF8]/45 bg-[#09090E] flex items-center justify-center p-1">
                  <img
                    src={LUNA_SCYTHE_ART_PATH}
                    alt={language === 'en' ? 'Luna Cosmic Scythe' : 'Sabit Kosmik Luna'}
                    className="w-full h-full object-contain pixelated"
                  />
                </div>
              )}
              {activeTab === 'velvera' && (
                <div
                  className="w-20 h-[160px] rounded border bg-[#09090E] flex items-center justify-center p-1"
                  style={{ borderColor: `${activePreviewWeapon.accentHex}77` }}
                >
                  <canvas
                    ref={velveraBladeArtCanvasRef}
                    width={72}
                    height={148}
                    aria-label={language === 'en' ? 'Velvera Dual Blades' : 'Dual Blades Velvera'}
                    className="w-full h-full object-contain pixelated"
                  />
                </div>
              )}
              {activeTab === 'witch' && (
                <div className="w-20 h-[160px] rounded border border-[#D946EF]/45 bg-[#09090E] flex items-center justify-center p-1">
                  <img
                    src={SERAPHINA_STAFF_ART_PATH}
                    alt="Celestial Staff"
                    className="w-full h-full object-contain pixelated"
                  />
                </div>
              )}
              {activeTab === 'lyra' && (
                <div className="w-20 h-[160px] rounded border border-[#F97316]/45 bg-[#09090E] flex items-center justify-center p-1">
                  <img
                    src={LYRA_CHI_AURA_PATH}
                    alt="Chi Aura"
                    className="w-full h-full object-contain pixelated"
                  />
                </div>
              )}
              {activeTab === 'lyria' && (
                <div className="w-20 h-[160px] rounded border border-[#38BDF8]/45 bg-[#09090E] flex items-center justify-center p-1">
                  <img
                    src={LYRIA_BOOK_ART_PATH}
                    alt="Spell Book"
                    className="w-full h-full object-contain pixelated"
                  />
                </div>
              )}
              {activeTab === 'ren' && (
                <div
                  className="w-20 h-[160px] rounded border bg-[#09090E] flex items-center justify-center p-1"
                  style={{ borderColor: `${getRenBlinkAccentHex(save.renSkin)}77` }}
                >
                  <img
                    src={REN_SKIN_KATANA_PATHS[save.renSkin ?? 'default']}
                    alt="Katana"
                    className="w-full h-full object-contain pixelated"
                  />
                </div>
              )}
            </div>

            <div className="w-full text-xs font-mono-num space-y-1.5 pt-2 border-t border-[#1E2130]">
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Bonus Attack</span>
                <span className="font-bold" style={{ color: activePreviewWeapon.accentHex }}>
                  +{activePreviewWeapon.atkBonus}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Bonus Crit</span>
                <span className="text-[#FACC15] font-bold">
                  +{formatPctValue(activePreviewWeapon.critBonus)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Bonus Speed</span>
                <span className="text-[#38BDF8] font-bold">
                  +{formatPctValue(activePreviewWeapon.speedBonus)}%
                </span>
              </div>
            </div>
          </div>

          {/* Weapon Catalog List */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
            {catalogItems.map((item) => {
              const canBuy = save.gold >= item.shopPrice;
              return (
                <div
                  key={item.id}
                  onMouseEnter={() => item.onHover(true)}
                  onMouseLeave={() => item.onHover(false)}
                  className={`p-4 [@media(max-height:520px)]:p-3 rounded-md border flex flex-col justify-between gap-3 ${
                    item.equipped
                      ? `${item.activeBg} ${item.activeBorder}`
                      : 'bg-[#12131D] border-[#26293A] hover:border-[#8A7656]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-[#F8FAFC]">
                        {item.name}
                      </span>
                      {item.equipped && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#4ADE80]">
                          <Check className="w-3 h-3" />
                          {language === 'en' ? 'Equipped' : 'Dipakai'}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#94A3B8] mt-1 leading-relaxed">
                      {item.subtitle}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2 text-[11px] font-mono-num">
                      <span className={`px-2 py-0.5 rounded bg-[#181A28] ${item.accentText}`}>
                        +{item.atkBonus} ATK
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#181A28] text-[#FACC15]">
                        +{formatPctValue(item.critBonus)}% Crit
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#181A28] text-[#38BDF8]">
                        +{formatPctValue(item.speedBonus)}% Spd
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={item.equipped || (!item.unlocked && !canBuy)}
                    onClick={() => onBuyOrEquip(activeTab, item.id)}
                    className={`w-full py-2 text-xs font-bold rounded cursor-pointer disabled:cursor-not-allowed ${
                      item.equipped
                        ? 'bg-[#1A1C2A] text-[#4ADE80] border border-[#4ADE80]/40'
                        : item.unlocked
                          ? `${item.buttonBg} text-[#FFFFFF]`
                          : canBuy
                            ? 'bg-[#FACC15] hover:bg-[#FDE047] text-[#09090E]'
                            : 'bg-[#1A1C2A] text-[#64748B] opacity-55'
                    }`}
                  >
                    {item.equipped
                      ? language === 'en'
                        ? 'Currently Equipped'
                        : 'Sedang Dipakai'
                      : item.unlocked
                        ? item.equipLabel
                        : language === 'en'
                          ? `Buy (${item.shopPrice.toLocaleString('id-ID')} Gold)`
                          : `Beli (${item.shopPrice.toLocaleString('id-ID')} Gold)`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

