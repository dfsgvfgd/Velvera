import React from 'react';
import {
  LYRA_SKILL_ICON_PATHS,
  LYRIA_SKILL_ICON_PATHS,
  REN_SKILL_ICON_PATHS,
  REN_SKIN_BLINK_ICON_PATHS,
  SERAPHINA_SKILL_ICON_PATHS,
} from '../engine/heroSheetAssets';
import { LUNA_SKILL_ICON_PATHS } from '../engine/lunaAssets';
import {
  resolveVelveraIconSkinTheme,
  VELVERA_SKILL_ICON_PATHS,
} from '../engine/velveraAssets';
import type {
  ActiveSkillId,
  BladeStyleId,
  CharacterId,
  LanguageCode,
  RenSkinId,
  VelveraSkinTheme,
} from '../game/types';

interface SkillIconProps {
  skillId: ActiveSkillId;
  bladeStyle?: BladeStyleId;
  renSkin?: RenSkinId;
  className?: string;
}

const VELVERA_SKIN_ICON_PALETTES: Record<
  Exclude<VelveraSkinTheme, 'abyss'>,
  { bg: string; dark: string; mid: string; bright: string; core: string; border: string }
> = {
  soulfire: {
    bg: '#061426',
    dark: '#0369A1',
    mid: '#0EA5E9',
    bright: '#38BDF8',
    core: '#E0F2FE',
    border: '#38BDF8',
  },
  thundersoul: {
    bg: '#181204',
    dark: '#A16207',
    mid: '#EAB308',
    bright: '#FACC15',
    core: '#FEF9C3',
    border: '#FACC15',
  },
  crimson_thorn: {
    bg: '#18040A',
    dark: '#7F1D1D',
    mid: '#BE123C',
    bright: '#F43F5E',
    core: '#FFE4E6',
    border: '#F43F5E',
  },
  starfall: {
    bg: '#050F24',
    dark: '#0E7490',
    mid: '#06B6D4',
    bright: '#67E8F9',
    core: '#FFFFFF',
    border: '#67E8F9',
  },
};

const VelveraSkinnedSkillSvg: React.FC<{
  skillId: ActiveSkillId;
  theme: Exclude<VelveraSkinTheme, 'abyss'>;
  className: string;
}> = ({ skillId, theme, className }) => {
  const pal = VELVERA_SKIN_ICON_PALETTES[theme];
  return (
    <svg
      viewBox="0 0 32 32"
      shapeRendering="crispEdges"
      className={`${className} rounded-[4px] select-none pointer-events-none`}
      data-skill-skin={theme}
      aria-hidden="true"
    >
      <rect width="32" height="32" fill={pal.bg} />
      <rect x="0.5" y="0.5" width="31" height="31" fill="none" stroke={pal.border} strokeOpacity="0.48" strokeWidth="1" />
      {skillId === 'abyssal_crescent' && (
        <>
          {theme === 'soulfire' && (
            <>
              <path d="M5 7C12 4 21 7 26 14C20 11 13 10 7 12Z" fill={pal.mid} />
              <path d="M7 8C13 6 20 8 24 13C18 11 12 10 8 11Z" fill={pal.core} />
              <path d="M27 25C20 28 11 25 6 18C12 21 19 22 25 20Z" fill={pal.bright} />
              <path d="M25 24C19 26 12 24 8 19C14 21 20 22 24 21Z" fill={pal.core} />
              <rect x="9" y="14" width="2" height="2" fill={pal.bright} />
              <rect x="21" y="16" width="2" height="2" fill={pal.core} />
            </>
          )}
          {theme === 'thundersoul' && (
            <>
              <path d="M5 23L13 14L10 12L26 6L17 17L20 19L5 25Z" fill={pal.mid} />
              <path d="M7 22L14 15L12 13L24 8L16 16L18 18L7 23Z" fill={pal.core} />
              <path d="M6 9L14 14L16 11L26 23L16 18L14 20L6 9Z" fill={pal.bright} />
              <rect x="23" y="8" width="2" height="2" fill="#FFFFFF" />
              <rect x="7" y="23" width="2" height="2" fill={pal.core} />
            </>
          )}
          {theme === 'crimson_thorn' && (
            <>
              <path d="M4 9C11 6 19 10 26 18C19 14 12 12 6 13Z" fill={pal.mid} />
              <path d="M6 10C12 8 18 11 24 17" stroke={pal.core} strokeWidth="1.5" fill="none" />
              <path d="M28 23C21 26 13 22 6 14C13 18 20 20 26 19Z" fill={pal.bright} />
              <path d="M26 22C20 24 14 21 8 15" stroke={pal.core} strokeWidth="1.5" fill="none" />
              <rect x="11" y="7" width="2" height="2" fill={pal.bright} />
              <rect x="19" y="22" width="2" height="2" fill={pal.bright} />
              <rect x="23" y="11" width="2" height="2" fill={pal.mid} />
              <rect x="8" y="20" width="2" height="2" fill={pal.mid} />
            </>
          )}
          {theme === 'starfall' && (
            <>
              <path d="M5 10L21 15L6 13Z" fill={pal.mid} />
              <path d="M7 11L20 15L9 13Z" fill={pal.core} />
              <path d="M27 22L11 17L26 19Z" fill={pal.bright} />
              <path d="M22 6L23 10L27 11L23 12L22 16L21 12L17 11L21 10Z" fill={pal.core} />
              <path d="M10 18L11 21L14 22L11 23L10 26L9 23L6 22L9 21Z" fill={pal.bright} />
              <rect x="14" y="9" width="1.5" height="1.5" fill="#FFFFFF" />
              <rect x="18" y="23" width="1.5" height="1.5" fill="#FFFFFF" />
            </>
          )}
        </>
      )}

      {skillId === 'void_tempest' && (
        <>
          <circle cx="16" cy="16" r="10" fill={pal.dark} fillOpacity="0.65" />
          <path d="M16 6A10 10 0 0 1 26 16A6 6 0 0 0 16 10Z" fill={pal.mid} />
          <path d="M26 16A10 10 0 0 1 16 26A6 6 0 0 0 22 16Z" fill={pal.bright} />
          <path d="M16 26A10 10 0 0 1 6 16A6 6 0 0 0 16 22Z" fill={pal.mid} />
          <path d="M6 16A10 10 0 0 1 16 6A6 6 0 0 0 10 16Z" fill={pal.bright} />
          <circle cx="16" cy="16" r="3.5" fill={theme === 'starfall' ? pal.core : pal.bg} stroke={pal.core} strokeWidth="1.2" />
          {theme === 'soulfire' && (
            <>
              <polygon points="7,4 9,7 7,10 5,7" fill={pal.core} />
              <polygon points="25,4 27,7 25,10 23,7" fill={pal.core} />
              <polygon points="7,22 9,25 7,28 5,25" fill={pal.bright} />
              <polygon points="25,22 27,25 25,28 23,25" fill={pal.bright} />
            </>
          )}
          {theme === 'thundersoul' && (
            <polygon
              points="16,4 24,7 28,16 24,25 16,28 8,25 4,16 8,7"
              fill="none"
              stroke={pal.core}
              strokeWidth="1.4"
              strokeDasharray="3 2"
            />
          )}
          {theme === 'crimson_thorn' && (
            <>
              <rect x="6" y="6" width="2" height="2" fill={pal.core} />
              <rect x="24" y="7" width="2" height="2" fill={pal.core} />
              <rect x="24" y="23" width="2" height="2" fill={pal.core} />
              <rect x="6" y="23" width="2" height="2" fill={pal.core} />
            </>
          )}
          {theme === 'starfall' && (
            <>
              <rect x="7" y="6" width="1.5" height="1.5" fill="#FFFFFF" />
              <rect x="24" y="8" width="1.5" height="1.5" fill="#FFFFFF" />
              <rect x="23" y="24" width="1.5" height="1.5" fill="#FFFFFF" />
              <rect x="7" y="24" width="1.5" height="1.5" fill="#FFFFFF" />
            </>
          )}
        </>
      )}

      {skillId === 'phantom_blink' && (
        <>
          <path d="M4 18H18V22H5Z" fill={pal.mid} />
          <path d="M6 14H20V18H8Z" fill={pal.bright} />
          <path d="M10 10H21V13H11Z" fill={pal.core} />
          {/* Horned demon silhouette */}
          <path d="M18 6L20 11H24L26 6L27 12L28 24H18L20 16Z" fill="#07070E" stroke={pal.bright} strokeWidth="1" />
          <rect x="22" y="14" width="2" height="2" fill={pal.core} />
          <rect x="25" y="14" width="2" height="2" fill={pal.core} />
          {theme === 'thundersoul' && (
            <path d="M4 22L11 17L9 15L19 11" stroke={pal.core} strokeWidth="1.6" fill="none" />
          )}
          {theme === 'starfall' && (
            <path d="M25 12L26 15L29 16L26 17L25 20L24 17L21 16L24 15Z" fill={pal.core} />
          )}
        </>
      )}

      {skillId === 'demon_eclipse' && (
        <>
          <path d="M16 4L19 16L25 8L22 25H10L7 8L13 16Z" fill={pal.mid} />
          <path d="M16 7L18 18L22 12L20 25H12L10 12L14 18Z" fill={pal.bright} />
          <path d="M16 11L18 25H14Z" fill={pal.core} />
          <path d="M8 26H24" stroke={pal.core} strokeWidth="2" />
        </>
      )}

      {skillId === 'soul_rend' && (
        <>
          <path
            d="M16 4L25 8V16C25 22 20 26 16 28C12 26 7 22 7 16V8Z"
            fill={pal.dark}
            stroke={pal.bright}
            strokeWidth="1.8"
          />
          <path
            d="M16 7L22 10V16C22 20 18.5 23 16 24.5C13.5 23 10 20 10 16V10Z"
            fill="none"
            stroke={pal.core}
            strokeWidth="1.4"
          />
          <path d="M16 10L17.5 14.5L22 16L17.5 17.5L16 22L14.5 17.5L10 16L14.5 14.5Z" fill={pal.core} />
        </>
      )}
    </svg>
  );
};

export const SkillFantasyIcon: React.FC<SkillIconProps> = ({
  skillId,
  bladeStyle,
  renSkin,
  className = 'w-5 h-5',
}) => {
  const isVelveraSkill = skillId in VELVERA_SKILL_ICON_PATHS;
  const velTheme = isVelveraSkill ? resolveVelveraIconSkinTheme(bladeStyle) : 'abyss';
  if (isVelveraSkill && velTheme !== 'abyss') {
    return <VelveraSkinnedSkillSvg skillId={skillId} theme={velTheme} className={className} />;
  }

  const pixelIconSrc =
    skillId === 'ren_blink'
      ? (REN_SKIN_BLINK_ICON_PATHS[renSkin ?? 'default'] ?? REN_SKILL_ICON_PATHS.ren_blink)
      : (VELVERA_SKILL_ICON_PATHS[skillId] ??
        LUNA_SKILL_ICON_PATHS[skillId] ??
        SERAPHINA_SKILL_ICON_PATHS[skillId] ??
        LYRIA_SKILL_ICON_PATHS[skillId] ??
        LYRA_SKILL_ICON_PATHS[skillId] ??
        REN_SKILL_ICON_PATHS[skillId]);
  if (pixelIconSrc) {
    return (
      <img
        src={pixelIconSrc}
        alt=""
        aria-hidden="true"
        className={`${className} pixelated object-cover rounded-[4px] select-none pointer-events-none`}
      />
    );
  }

  switch (skillId) {
    case 'luna_soul_harvest':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4 19L15 8M15 8C18.5 5 20.5 6.5 19.5 11.5C18.5 7.5 16 7 12.5 9.5L15 8Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7 5.5C11.5 4.2 16 6.2 18 10"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>
      );
    case 'luna_umbral_rush':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M3 16L13 6L11.5 12.5L21 8L11 18L12.5 11.5L3 16Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'luna_lunar_eclipse':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M15.5 4.5A7.5 7.5 0 1 0 19.5 16A6 6 0 1 1 15.5 4.5Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <circle cx="17.5" cy="7.5" r="1.4" fill="currentColor" />
        </svg>
      );
    case 'void_tempest':
    case 'demon_eclipse':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4 12A8 8 0 0 1 18 6M20 12A8 8 0 0 1 6 18"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M8 8L16 16M16 8L8 16"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'phantom_blink':
    case 'witch_void_vortex':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="1.6" strokeDasharray="3 2.5" />
          <path d="M12 6V18M6 12H18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'abyssal_crescent':
    case 'soul_rend':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 18C7 10 12 6 19 5C14.5 9.5 13 13 13 19"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M10 19C12 13 15 10 20 9"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>
      );
    case 'luna_phantom_scythe':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4 17C7 9 13 6 19.5 6.5C15.5 10 14 13.5 14.5 18.5"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <circle cx="17" cy="17" r="2.2" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case 'luna_abyssal_execution':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 3V19M6 9L12 16L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5 20H19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'lyra_fist_rush':
    case 'lyra_cyclone_kick':
    case 'lyra_aura_overdrive':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3L14.5 8.5L20 7.5L16.5 12.5L20.5 17L14 16L12 21L10 16L3.5 17L7.5 12.5L4 7.5L9.5 8.5L12 3Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'lyra_earthshaker_slam':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 4V14M7 10L12 15L17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 19L8 16.5L12 19L16 16.5L20 19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'lyra_phoenix_uppercut':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 20V5M6.5 10.5L12 4.5L17.5 10.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5 16.5C8 14.5 16 14.5 19 16.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'witch_arcane_lightning':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M13 3L6 13H12L10.5 21L18 11H12L13 3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
    case 'witch_chrono_nova':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="1.7" />
          <path d="M12 7.5V12L15.5 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'witch_raven_arcana':
    case 'witch_starfall_meteor':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3L14.2 9.5L21 12L14.2 14.5L12 21L9.8 14.5L3 12L9.8 9.5L12 3Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
};

export const BasicAttackFantasyIcon: React.FC<{
  characterId: CharacterId;
  className?: string;
}> = ({ characterId, className = 'w-5 h-5' }) => {
  if (characterId === 'luna') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M5 20L17 7M17 7C19.5 4.5 21 7 18.5 12.5C17 9 14.5 8.5 11.5 10"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (characterId === 'witch') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path d="M5 20L15 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="17" cy="6.5" r="2.8" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  }
  if (characterId === 'lyria') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M4 6.5C7 5.5 9.5 6 12 7.5C14.5 6 17 5.5 20 6.5V18C17 17 14.5 17.5 12 19C9.5 17.5 7 17 4 18V6.5Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M12 7.5V19" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }
  if (characterId === 'ren') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M4 19C9 15 15 9 19.5 4.5M14 10L17 13M4 19L7.5 17.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (characterId === 'lyra') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M6 14H15L19 10L16 6H9L6 10V14ZM6 14L4 18M15 14L17 18"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M5 19L18 6M14 5L19 5L19 10M5 14L10 19"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const DashFantasyIcon: React.FC<{ className?: string }> = ({
  className = 'w-4 h-4',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4 8H14M6 12H19M3 16H12M15 8L20 12L15 16"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const JumpFantasyIcon: React.FC<{ className?: string }> = ({
  className = 'w-4 h-4',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 19V6M6 11L12 5L18 11"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M7 20H17" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" opacity="0.7" />
  </svg>
);

export const BagFantasyIcon: React.FC<{ className?: string }> = ({
  className = 'w-4 h-4',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M8 8V6A4 4 0 0 1 16 6V8M5 9H19L18 20H6L5 9Z"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinejoin="round"
    />
    <path d="M10 13H14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const LockFantasyIcon: React.FC<{ className?: string }> = ({
  className = 'w-3 h-3',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="6" y="11" width="12" height="9" rx="1.5" stroke="currentColor" strokeWidth="2" />
    <path d="M9 11V8A3 3 0 0 1 15 8V11" stroke="currentColor" strokeWidth="2" />
  </svg>
);

export const LobbyCharacterEmblemIcon: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    {/* Hooded dark fantasy cowl silhouette + crescent scythe crest */}
    <path
      d="M12 3.2C8.2 3.2 5.5 6.4 5.5 10.6L4.2 15.2L7.2 14.3C7.9 17 9.8 19.2 12 20.5C14.2 19.2 16.1 17 16.8 14.3L19.8 15.2L18.5 10.6C18.5 6.4 15.8 3.2 12 3.2Z"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <path
      d="M8.8 10.2C9.6 8.3 10.7 7.4 12 7.4C13.3 7.4 14.4 8.3 15.2 10.2"
      stroke="#E9D5FF"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    <path
      d="M9.6 12.2L10.8 13L9.6 13.6M14.4 12.2L13.2 13L14.4 13.6"
      stroke="#E9D5FF"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 15.2V18.2M10.4 16.6H13.6"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </svg>
);

export const LobbySettingsRuneIcon: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    {/* Forged dark-iron gear wheel with inner arcane diamond rune */}
    <path
      d="M10.3 3.2H13.7L14.3 5.5C15 5.8 15.6 6.1 16.2 6.6L18.4 5.7L20.1 8.6L18.3 10.2C18.4 10.8 18.5 11.4 18.5 12C18.5 12.6 18.4 13.2 18.3 13.8L20.1 15.4L18.4 18.3L16.2 17.4C15.6 17.9 15 18.2 14.3 18.5L13.7 20.8H10.3L9.7 18.5C9 18.2 8.4 17.9 7.8 17.4L5.6 18.3L3.9 15.4L5.7 13.8C5.6 13.2 5.5 12.6 5.5 12C5.5 11.4 5.6 10.8 5.7 10.2L3.9 8.6L5.6 5.7L7.8 6.6C8.4 6.1 9 5.8 9.7 5.5L10.3 3.2Z"
      fill="currentColor"
      fillOpacity="0.14"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
    />
    <path
      d="M12 8.6L15.4 12L12 15.4L8.6 12L12 8.6Z"
      stroke="#E2E8F0"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="12" r="1.2" fill="#E2E8F0" />
  </svg>
);

export const LobbyGachaPortalIcon: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    {/* Summoning crystal 4-pointed astral star & arcane portal halo */}
    <circle
      cx="12"
      cy="12"
      r="8.2"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeDasharray="3.2 2.4"
      opacity="0.7"
    />
    <path
      d="M12 3.4L14.1 9.9L20.6 12L14.1 14.1L12 20.6L9.9 14.1L3.4 12L9.9 9.9L12 3.4Z"
      fill="currentColor"
      fillOpacity="0.22"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <path
      d="M12 8.4L13.1 10.9L15.6 12L13.1 13.1L12 15.6L10.9 13.1L8.4 12L10.9 10.9L12 8.4Z"
      fill="#F3E8FF"
    />
    <circle cx="18.2" cy="5.8" r="1.1" fill="#E9D5FF" />
  </svg>
);

export const LobbyBagSatchelIcon: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    {/* Dark fantasy adventurer supply satchel / pouch with brass clasp */}
    <path
      d="M8.8 7.5V5.8C8.8 4.4 10.1 3.5 12 3.5C13.9 3.5 15.2 4.4 15.2 5.8V7.5"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
    />
    <path
      d="M5.2 8.6C5.2 7.7 5.9 7.2 6.8 7.2H17.2C18.1 7.2 18.8 7.7 18.8 8.6L19.6 18.2C19.7 19.3 18.9 20.2 17.8 20.2H6.2C5.1 20.2 4.3 19.3 4.4 18.2L5.2 8.6Z"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <path
      d="M5 10.5L12 13.4L19 10.5"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <rect
      x="10.4"
      y="11.8"
      width="3.2"
      height="3.6"
      rx="0.7"
      fill="#FEF08A"
      stroke="currentColor"
      strokeWidth="1.2"
    />
  </svg>
);

export const LobbyEventBellIcon: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    {/* Dark-fantasy Heraldic Event Crest / Pointed War Banner & Ember Star */}
    <path d="M5 4.2H19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path
      d="M6.8 4.2H17.2V15.4L12 20.5L6.8 15.4V4.2Z"
      fill="currentColor"
      fillOpacity="0.18"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <path
      d="M12 7.4L13.2 10.2L16 11.4L13.2 12.6L12 15.4L10.8 12.6L8 11.4L10.8 10.2L12 7.4Z"
      fill="#FEF08A"
      stroke="currentColor"
      strokeWidth="0.9"
      strokeLinejoin="round"
    />
    <circle cx="5" cy="4.2" r="1.1" fill="#FACC15" />
    <circle cx="19" cy="4.2" r="1.1" fill="#FACC15" />
  </svg>
);

export const LobbyCatalogIcon: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    {/* Open Arcane Codex / Grimoire with Rune Sigil & Gem */}
    <path
      d="M3.6 6.4C6.6 5.4 9.5 6 12 7.6C14.5 6 17.4 5.4 20.4 6.4V18.2C17.4 17.2 14.5 17.7 12 19.2C9.5 17.7 6.6 17.2 3.6 18.2V6.4Z"
      fill="currentColor"
      fillOpacity="0.18"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <path d="M12 7.6V19.2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M6.3 10.2H9.6M6.3 13H9.3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    <path
      d="M16.2 9.4L17.9 11.6L16.2 13.8L14.5 11.6L16.2 9.4Z"
      fill="#FEF08A"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinejoin="round"
    />
  </svg>
);

export const LobbyDailyCalendarIcon: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect
      x="4.5"
      y="5.5"
      width="15"
      height="14.5"
      rx="2"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.7"
    />
    <path d="M8.5 3.5V6.8M15.5 3.5V6.8M4.5 10H19.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    <path
      d="M9.5 14.5L11.3 16.3L15 12.6"
      stroke="#FEF08A"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export function compactSkillRoleLabel(roleLabel: string, language: LanguageCode = 'id'): string {
  const idMap: Record<string, string> = {
    'Demon Step': 'Demon Step',
    'Twin Slash': 'Twin Slash',
    'Vortex': 'Vortex',
    'Dark Surge': 'Dark Surge',
    'Perisai': 'Perisai',
    'Lifesteal': 'Lifesteal',
    'Sabit · Lifesteal': 'Lifesteal',
    'Dash Tebas': 'Dash Tebas',
    'Gerhana': 'Gerhana',
    'AoE Gerhana': 'Gerhana',
    'Shadow Strike': 'Shadow Strike',
    'Dark Cloak': 'Dark Cloak',
    'Stardust Blast': 'Stardust',
    'Blink': 'Blink',
    'Meteor Call': 'Meteor',
    'Arcane Shield': 'Arcane',
    'Celestial Nova': 'Nova',
    'Abyssal Light': 'Abyssal',
    'Dash Spell': 'Dash',
    'Astral Vortex': 'Vortex',
    'Dark Tome': 'Dark Tome',
    'Divine Shield': 'Divine',
    'Phoenix Fist': 'Phoenix',
    'Chi Dash': 'Chi Dash',
    'Dragon Kick': 'Dragon',
    'Iron Will': 'Iron Will',
    'Impact Wave': 'Impact',
    'Sabit Lempar': 'Sabit',
    'Sabit Bumerang': 'Bumerang',
    'Eksekusi AoE': 'Eksekusi',
    'Eksekusi Sabit': 'Eksekusi',
    'Dash Pukulan': 'Pukulan',
    'AoE Tendang': 'Tendang',
    'Buff · AoE': 'Overdrive',
    'Hantam Tanah': 'Hantaman',
    'Uppercut Api': 'Uppercut',
    'AoE Hujan': 'Hujan AoE',
    'Hisap Blink': 'Vortex',
    'Petir Sihir': 'Petir',
    'Rantai Petir': 'Petir',
    'Nova · Pulih': 'Chrono',
    'Nova · Heal': 'Chrono',
  };
  const enMap: Record<string, string> = {
    'Demon Step': 'Demon Step',
    'Twin Slash': 'Twin Slash',
    'Vortex': 'Vortex',
    'Dark Surge': 'Dark Surge',
    'Shield': 'Shield',
    'Lifesteal': 'Lifesteal',
    'Scythe · Drain': 'Lifesteal',
    'Dash Slash': 'Dash',
    'Eclipse': 'Eclipse',
    'Eclipse AoE': 'Eclipse',
    'Shadow Strike': 'Shadow Strike',
    'Dark Cloak': 'Dark Cloak',
    'Stardust Blast': 'Stardust',
    'Meteor Call': 'Meteor',
    'Arcane Shield': 'Arcane',
    'Celestial Nova': 'Nova',
    'Abyssal Light': 'Abyssal',
    'Dash Spell': 'Dash',
    'Astral Vortex': 'Vortex',
    'Dark Tome': 'Dark Tome',
    'Divine Shield': 'Divine',
    'Phoenix Fist': 'Phoenix',
    'Chi Dash': 'Chi Dash',
    'Dragon Kick': 'Dragon',
    'Iron Will': 'Iron Will',
    'Impact Wave': 'Impact',
    'Throw Scythe': 'Scythe',
    'Execute AoE': 'Execute',
    'AoE Spin': 'Spin AoE',
    'Blink': 'Blink',
    'Wave': 'Wave',
    'Rain AoE': 'Rain AoE',
    'Rush · Drain': 'Drain',
    'Fist Dash': 'Fists',
    'Kick AoE': 'Kick',
    'Buff · AoE': 'Overdrive',
    'Ground Slam': 'Slam',
    'Fire Upper': 'Uppercut',
    'Projectile': 'Swarm',
    'Star AoE': 'Starfall',
    'Vortex Blink': 'Vortex',
    'Lightning': 'Bolt',
    'Nova · Heal': 'Chrono',
  };
  const table = language === 'en' ? enMap : idMap;
  return table[roleLabel] ?? roleLabel;
}

interface StoneActionButtonProps {
  onClick: () => void;
  onPressStart?: () => void;
  onPressEnd?: () => void;
  fireOnPointerDown?: boolean;
  ariaLabel: string;
  title?: string;
  accentHex: string;
  state: 'ready' | 'cooldown' | 'locked';
  cooldownSec?: number;
  maxCooldownSec?: number;
  keyBadge?: string;
  subBadge?: string;
  roleLabel: string;
  size?: 'sm' | 'md';
  fillIcon?: boolean;
  controlClass?: string;
  wrapperStyle?: React.CSSProperties;
  children: React.ReactNode;
}

/**
 * Beveled dark forged-stone & iron action control button with multi-touch PointerEvent tracking,
 * crisp Ready / Cooldown / Locked states, and optional per-button scale/offset styling.
 */
export const StoneActionButton: React.FC<StoneActionButtonProps> = ({
  onClick,
  onPressStart,
  onPressEnd,
  fireOnPointerDown = false,
  ariaLabel,
  title,
  accentHex,
  state,
  cooldownSec = 0,
  maxCooldownSec = 1,
  keyBadge,
  subBadge,
  roleLabel,
  size = 'md',
  fillIcon = false,
  controlClass = '',
  wrapperStyle,
  children,
}) => {
  const [pressed, setPressed] = React.useState(false);
  const activePointerIdRef = React.useRef<number | null>(null);
  const pointerTriggeredRef = React.useRef(false);

  const isReady = state === 'ready';
  const isCooldown = state === 'cooldown';
  const isLocked = state === 'locked';
  const cdRatio = isCooldown
    ? Math.max(0.08, Math.min(1, cooldownSec / Math.max(0.5, maxCooldownSec)))
    : 0;

  const boxSize =
    size === 'sm'
      ? 'w-12 h-12 [@media(max-height:520px)]:w-11 [@media(max-height:520px)]:h-11'
      : 'w-14 h-14 sm:w-[60px] sm:h-[60px]';
  const labelWidth =
    size === 'sm' ? 'max-w-[54px] [@media(max-height:520px)]:max-w-[48px]' : 'max-w-[82px]';

  const releasePointer = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (activePointerIdRef.current !== null && activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    setPressed(false);
    onPressEnd?.();
  };

  return (
    <div
      className="flex flex-col items-center gap-0.5 select-none shrink-0 min-w-[48px] [@media(max-height:520px)]:min-w-[44px]"
      style={wrapperStyle}
    >
      <button
        type="button"
        tabIndex={-1}
        onPointerDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // Synthetic events may not support capture
          }
          activePointerIdRef.current = e.pointerId;
          setPressed(true);
          if (onPressStart) {
            pointerTriggeredRef.current = true;
            onPressStart();
          } else if (fireOnPointerDown) {
            pointerTriggeredRef.current = true;
            onClick();
          }
        }}
        onPointerUp={releasePointer}
        onPointerCancel={releasePointer}
        onContextMenu={(e) => e.preventDefault()}
        onClick={(e) => {
          e.currentTarget.blur();
          if (pointerTriggeredRef.current) {
            pointerTriggeredRef.current = false;
            return;
          }
          onClick();
        }}
        title={title ?? ariaLabel}
        aria-label={ariaLabel}
        className={`mobile-control-btn ${controlClass} relative ${boxSize} rounded-[7px] border-2 flex flex-col items-center justify-center overflow-hidden transition-transform cursor-pointer ${
          pressed ? 'scale-92' : 'active:scale-95'
        }`}
        style={{
          background: pressed
            ? 'linear-gradient(180deg, rgba(48,38,76,0.92) 0%, rgba(22,19,36,0.95) 100%)'
            : isReady
              ? 'linear-gradient(180deg, rgba(37,40,61,0.86) 0%, rgba(21,23,36,0.88) 55%, rgba(13,14,22,0.92) 100%)'
              : isCooldown
                ? 'linear-gradient(180deg, rgba(19,21,32,0.82) 0%, rgba(9,10,16,0.88) 100%)'
                : 'linear-gradient(180deg, rgba(16,17,25,0.78) 0%, rgba(7,8,13,0.85) 100%)',
          borderColor: pressed ? '#FACC15' : isReady ? accentHex : isCooldown ? '#474D66' : '#262938',
          boxShadow: pressed
            ? `inset 0 0 10px ${accentHex}66, 0 0 14px rgba(250, 204, 21, 0.5)`
            : isReady
              ? `inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -2px 0 rgba(0,0,0,0.7), 0 0 10px ${accentHex}40`
              : 'inset 0 2px 4px rgba(0,0,0,0.85)',
        }}
      >
        {/* Corner Forged Iron Rivets (shown only when not overlapping full-bleed skill icon or keycap) */}
        {!fillIcon && !keyBadge && (
          <span
            aria-hidden="true"
            className="absolute top-0.5 left-0.5 w-1 h-1 rounded-xs"
            style={{ backgroundColor: isReady ? '#D4B475' : '#33384D' }}
          />
        )}
        {!fillIcon && (
          <span
            aria-hidden="true"
            className="absolute top-0.5 right-0.5 w-1 h-1 rounded-xs"
            style={{ backgroundColor: isReady ? '#D4B475' : '#33384D' }}
          />
        )}

        {/* Center Icon (full-bleed inside skill squares so pixel skill icons read clearly) */}
        <div
          className={
            fillIcon
              ? 'absolute inset-[2px] z-0 flex items-center justify-center overflow-hidden rounded-[4px]'
              : 'relative z-10 flex items-center justify-center'
          }
          style={{
            color: isReady ? accentHex : isCooldown ? '#94A3B8' : '#475569',
            opacity: isLocked ? 0.55 : isCooldown ? 0.42 : 1,
          }}
        >
          {children}
        </div>

        {/* Cooldown Radial-Curtain Fill */}
        {isCooldown && (
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 bg-[#040509]/76 border-t border-[#94A3B8]/40 pointer-events-none z-10"
            style={{ height: `${Math.round(cdRatio * 100)}%` }}
          />
        )}

        {/* Keycap Top-Left Badge */}
        {keyBadge && (
          <span
            className="absolute top-0.5 left-0.5 px-1 py-[1px] rounded-[3px] bg-[#07080E]/88 border border-white/10 font-mono-num text-[9px] font-extrabold leading-none z-20"
            style={{ color: isReady ? '#F8FAFC' : '#94A3B8' }}
          >
            {keyBadge}
          </span>
        )}

        {/* Cooldown / Locked / MP Status Overlay (mutually exclusive to prevent text collision) */}
        {isCooldown ? (
          <span className="relative z-20 font-mono-num text-[12px] font-extrabold text-[#F8FAFC] leading-none hud-stroke">
            {cooldownSec.toFixed(1)}s
          </span>
        ) : isLocked ? (
          <span className="absolute bottom-0.5 right-0.5 z-20 inline-flex items-center gap-0.5 px-1 py-[1px] rounded-[3px] bg-[#07080E]/90 font-mono-num text-[8px] font-bold text-[#F87171] leading-none">
            <LockFantasyIcon className="w-2.5 h-2.5" />
            {subBadge ?? 'MP'}
          </span>
        ) : subBadge ? (
          <span
            className={
              fillIcon
                ? 'absolute bottom-0.5 right-0.5 z-20 px-1 py-[1px] rounded-[3px] bg-[#07080E]/88 border border-white/10 font-mono-num text-[8px] sm:text-[9px] font-bold text-[#E2E8F0] leading-none'
                : 'relative z-10 font-mono-num text-[9px] font-bold text-[#CBD5E1] leading-none mt-0.5'
            }
          >
            {subBadge}
          </span>
        ) : null}
      </button>

      <span
        className={`text-[9px] sm:text-[10px] [@media(max-height:520px)]:text-[8px] [@media(max-height:520px)]:leading-tight font-semibold text-center ${labelWidth} truncate hud-stroke ${
          isReady ? 'text-[#E2E8F0]' : isCooldown ? 'text-[#94A3B8]' : 'text-[#64748B]'
        }`}
      >
        {roleLabel}
      </span>
    </div>
  );
};

