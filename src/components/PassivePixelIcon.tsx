import React from 'react';
import type { InnatePassiveIconId } from '../game/progression';

interface PassivePixelIconProps {
  passiveId: InnatePassiveIconId;
  className?: string;
}

export const PassivePixelIcon: React.FC<PassivePixelIconProps> = ({
  passiveId,
  className = 'w-full h-full',
}) => {
  switch (passiveId) {
    case 'velvera_vengeful_spirit':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect width="16" height="16" fill="#160E26" />
          {/* Violet spectral aura flames */}
          <rect x="3" y="2" width="1" height="2" fill="#9333EA" />
          <rect x="6" y="1" width="1" height="2" fill="#C084FC" />
          <rect x="9" y="1" width="1" height="2" fill="#E879F9" />
          <rect x="12" y="2" width="1" height="2" fill="#9333EA" />
          <rect x="2" y="5" width="1" height="3" fill="#7E22CE" />
          <rect x="13" y="5" width="1" height="3" fill="#7E22CE" />
          <rect x="4" y="3" width="1" height="1" fill="#F0ABFC" />
          <rect x="10" y="3" width="1" height="1" fill="#F0ABFC" />
          {/* Clawed fingers reaching up */}
          <rect x="4" y="4" width="1" height="4" fill="#6B21A8" />
          <rect x="6" y="3" width="1" height="5" fill="#A855F7" />
          <rect x="8" y="3" width="1" height="5" fill="#C084FC" />
          <rect x="10" y="4" width="1" height="4" fill="#A855F7" />
          <rect x="12" y="6" width="1" height="3" fill="#7E22CE" />
          {/* Claw tips */}
          <rect x="4" y="3" width="1" height="1" fill="#F5D0FE" />
          <rect x="6" y="2" width="1" height="1" fill="#FFFFFF" />
          <rect x="8" y="2" width="1" height="1" fill="#FFFFFF" />
          <rect x="10" y="3" width="1" height="1" fill="#F5D0FE" />
          {/* Palm & wrist */}
          <rect x="5" y="8" width="6" height="4" fill="#581C87" />
          <rect x="6" y="8" width="4" height="3" fill="#9333EA" />
          <rect x="7" y="9" width="2" height="2" fill="#E879F9" />
          <rect x="6" y="12" width="4" height="3" fill="#3B0764" />
          <rect x="7" y="12" width="2" height="3" fill="#6B21A8" />
        </svg>
      );

    case 'velvera_bloodthirst':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect width="16" height="16" fill="#18121B" />
          {/* Chalice rim */}
          <rect x="3" y="3" width="10" height="1" fill="#E2E8F0" />
          <rect x="4" y="4" width="8" height="1" fill="#94A3B8" />
          {/* Crimson blood surface & liquid */}
          <rect x="4" y="4" width="8" height="2" fill="#EF4444" />
          <rect x="5" y="4" width="3" height="1" fill="#FCA5A5" />
          <rect x="4" y="6" width="8" height="2" fill="#B91C1C" />
          <rect x="5" y="8" width="6" height="1" fill="#7F1D1D" />
          {/* Cup metallic outline */}
          <rect x="3" y="4" width="1" height="3" fill="#CBD5E1" />
          <rect x="12" y="4" width="1" height="3" fill="#64748B" />
          <rect x="4" y="7" width="1" height="2" fill="#94A3B8" />
          <rect x="11" y="7" width="1" height="2" fill="#475569" />
          {/* Stem & base */}
          <rect x="6" y="9" width="4" height="1" fill="#CBD5E1" />
          <rect x="7" y="10" width="2" height="3" fill="#94A3B8" />
          <rect x="7" y="10" width="1" height="3" fill="#E2E8F0" />
          <rect x="4" y="13" width="8" height="1" fill="#CBD5E1" />
          <rect x="3" y="14" width="10" height="1" fill="#64748B" />
          {/* Blood droplet highlight */}
          <rect x="11" y="2" width="1" height="1" fill="#EF4444" />
        </svg>
      );

    case 'luna_soul_collector':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect width="16" height="16" fill="#130E22" />
          {/* Swirling dark-violet scythe vortex */}
          <rect x="4" y="1" width="7" height="2" fill="#6B21A8" />
          <rect x="2" y="3" width="3" height="3" fill="#7E22CE" />
          <rect x="11" y="3" width="3" height="4" fill="#A855F7" />
          <rect x="1" y="6" width="2" height="5" fill="#581C87" />
          <rect x="12" y="7" width="3" height="4" fill="#7E22CE" />
          <rect x="2" y="11" width="4" height="3" fill="#9333EA" />
          <rect x="9" y="11" width="5" height="3" fill="#581C87" />
          <rect x="5" y="13" width="5" height="2" fill="#6B21A8" />
          <rect x="11" y="2" width="2" height="1" fill="#E879F9" />
          <rect x="2" y="12" width="2" height="1" fill="#D8B4FE" />
          {/* Pale pixel skull in center */}
          <rect x="5" y="4" width="6" height="5" fill="#E2E8F0" />
          <rect x="6" y="4" width="4" height="1" fill="#FFFFFF" />
          <rect x="6" y="9" width="4" height="3" fill="#CBD5E1" />
          {/* Skull eyes & nose */}
          <rect x="6" y="6" width="1" height="2" fill="#1E1B4B" />
          <rect x="9" y="6" width="1" height="2" fill="#1E1B4B" />
          <rect x="7" y="8" width="2" height="1" fill="#475569" />
          {/* Teeth */}
          <rect x="6" y="10" width="1" height="1" fill="#334155" />
          <rect x="8" y="10" width="1" height="1" fill="#334155" />
          <rect x="10" y="10" width="1" height="1" fill="#334155" />
        </svg>
      );

    case 'luna_reapers_grace':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect width="16" height="16" fill="#141024" />
          {/* Spectral mist */}
          <rect x="2" y="6" width="2" height="4" fill="#4C1D95" />
          <rect x="12" y="6" width="2" height="4" fill="#4C1D95" />
          {/* Ornate hourglass top & bottom bars */}
          <rect x="3" y="2" width="10" height="1" fill="#D4B475" />
          <rect x="4" y="3" width="8" height="1" fill="#64748B" />
          <rect x="4" y="12" width="8" height="1" fill="#64748B" />
          <rect x="3" y="13" width="10" height="1" fill="#D4B475" />
          {/* Glass bulbs */}
          <rect x="4" y="4" width="1" height="3" fill="#94A3B8" />
          <rect x="11" y="4" width="1" height="3" fill="#94A3B8" />
          <rect x="5" y="7" width="1" height="2" fill="#CBD5E1" />
          <rect x="10" y="7" width="1" height="2" fill="#CBD5E1" />
          <rect x="4" y="9" width="1" height="3" fill="#94A3B8" />
          <rect x="11" y="9" width="1" height="3" fill="#94A3B8" />
          {/* Glowing purple sand inside */}
          <rect x="5" y="5" width="6" height="2" fill="#9333EA" />
          <rect x="6" y="6" width="4" height="1" fill="#E879F9" />
          <rect x="7" y="7" width="2" height="2" fill="#F0ABFC" />
          <rect x="6" y="10" width="4" height="2" fill="#A855F7" />
          <rect x="5" y="11" width="6" height="1" fill="#7E22CE" />
          <rect x="7" y="10" width="2" height="1" fill="#F5D0FE" />
        </svg>
      );

    case 'witch_arcane_affinity':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect width="16" height="16" fill="#0E1228" />
          {/* Glowing crescent moon */}
          <rect x="6" y="2" width="4" height="1" fill="#CA8A04" />
          <rect x="4" y="3" width="4" height="1" fill="#FACC15" />
          <rect x="3" y="4" width="3" height="2" fill="#FACC15" />
          <rect x="2" y="6" width="3" height="4" fill="#FDE047" />
          <rect x="3" y="7" width="1" height="2" fill="#FFFFFF" />
          <rect x="3" y="10" width="3" height="2" fill="#FACC15" />
          <rect x="4" y="12" width="4" height="1" fill="#FACC15" />
          <rect x="6" y="13" width="4" height="1" fill="#CA8A04" />
          <rect x="9" y="12" width="2" height="1" fill="#EAB308" />
          <rect x="9" y="3" width="2" height="1" fill="#EAB308" />
          {/* Stardust sparkles */}
          <rect x="11" y="4" width="1" height="3" fill="#FEF08A" />
          <rect x="10" y="5" width="3" height="1" fill="#FEF08A" />
          <rect x="11" y="5" width="1" height="1" fill="#FFFFFF" />
          <rect x="12" y="9" width="1" height="1" fill="#FACC15" />
          <rect x="8" y="8" width="1" height="1" fill="#FEF08A" />
          <rect x="10" y="10" width="1" height="1" fill="#FDE047" />
        </svg>
      );

    case 'witch_elemental_mastery':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect width="16" height="16" fill="#111322" />
          {/* Top-left Sapphire blue crystal */}
          <rect x="3" y="2" width="2" height="4" fill="#38BDF8" />
          <rect x="3" y="2" width="1" height="2" fill="#BAE6FD" />
          {/* Top-right Topaz gold crystal */}
          <rect x="11" y="2" width="2" height="4" fill="#FACC15" />
          <rect x="11" y="2" width="1" height="2" fill="#FEF9C3" />
          {/* Center Ruby crimson crystal */}
          <rect x="7" y="4" width="2" height="6" fill="#EF4444" />
          <rect x="6" y="5" width="4" height="4" fill="#DC2626" />
          <rect x="7" y="5" width="1" height="3" fill="#FCA5A5" />
          {/* Bottom-left Amethyst purple crystal */}
          <rect x="3" y="9" width="2" height="4" fill="#C084FC" />
          <rect x="3" y="9" width="1" height="2" fill="#F3E8FF" />
          {/* Bottom-right Emerald green crystal */}
          <rect x="11" y="9" width="2" height="4" fill="#22C55E" />
          <rect x="11" y="9" width="1" height="2" fill="#BBF7D0" />
          {/* Bottom Cyan shard */}
          <rect x="7" y="11" width="2" height="3" fill="#2DD4BF" />
          <rect x="7" y="11" width="1" height="1" fill="#FFFFFF" />
        </svg>
      );

    case 'lyria_ancient_wisdom':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect width="16" height="16" fill="#131122" />
          {/* Open book cover */}
          <rect x="1" y="3" width="14" height="10" fill="#4C1D95" />
          <rect x="1" y="12" width="14" height="1" fill="#D4B475" />
          {/* Parchment pages */}
          <rect x="2" y="4" width="5" height="7" fill="#E2D9C8" />
          <rect x="9" y="4" width="5" height="7" fill="#D6CBB4" />
          <rect x="7" y="4" width="2" height="8" fill="#6D28D9" />
          {/* Glowing violet rune seal on left page */}
          <rect x="4" y="5" width="2" height="2" fill="#A855F7" />
          <rect x="3" y="7" width="3" height="2" fill="#7E22CE" />
          <rect x="4" y="6" width="1" height="1" fill="#F5D0FE" />
          {/* Arcane text lines on right page */}
          <rect x="10" y="5" width="3" height="1" fill="#475569" />
          <rect x="10" y="7" width="3" height="1" fill="#475569" />
          <rect x="10" y="9" width="2" height="1" fill="#7E22CE" />
          {/* Floating magic spark */}
          <rect x="7" y="2" width="2" height="1" fill="#C084FC" />
        </svg>
      );

    case 'lyria_runic_shielding':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect width="16" height="16" fill="#121026" />
          {/* Outer glowing violet circle */}
          <rect x="5" y="2" width="6" height="1" fill="#A78BFA" />
          <rect x="5" y="13" width="6" height="1" fill="#A78BFA" />
          <rect x="2" y="5" width="1" height="6" fill="#A78BFA" />
          <rect x="13" y="5" width="1" height="6" fill="#A78BFA" />
          <rect x="3" y="3" width="2" height="2" fill="#C4B5FD" />
          <rect x="11" y="3" width="2" height="2" fill="#C4B5FD" />
          <rect x="3" y="11" width="2" height="2" fill="#C4B5FD" />
          <rect x="11" y="11" width="2" height="2" fill="#C4B5FD" />
          {/* Inner runic star / seal */}
          <rect x="7" y="4" width="2" height="8" fill="#7C3AED" />
          <rect x="4" y="7" width="8" height="2" fill="#7C3AED" />
          <rect x="5" y="5" width="6" height="6" fill="none" stroke="#C4B5FD" strokeWidth="1" />
          <rect x="6" y="6" width="4" height="4" fill="#6D28D9" />
          <rect x="7" y="7" width="2" height="2" fill="#FFFFFF" />
        </svg>
      );

    case 'lyra_iron_body':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect width="16" height="16" fill="#1C1410" />
          {/* Golden-orange fiery Chi aura burst */}
          <rect x="4" y="2" width="8" height="2" fill="#EA580C" />
          <rect x="2" y="4" width="2" height="6" fill="#F97316" />
          <rect x="12" y="4" width="2" height="6" fill="#F97316" />
          <rect x="5" y="1" width="2" height="1" fill="#FDE047" />
          <rect x="10" y="2" width="1" height="2" fill="#FACC15" />
          <rect x="2" y="3" width="1" height="2" fill="#FEF08A" />
          {/* Clenched martial fist with cloth wraps */}
          <rect x="5" y="5" width="6" height="4" fill="#FDBA74" />
          <rect x="5" y="5" width="1" height="3" fill="#EA580C" />
          <rect x="7" y="5" width="1" height="2" fill="#C2410C" />
          <rect x="9" y="5" width="1" height="2" fill="#C2410C" />
          <rect x="4" y="7" width="2" height="2" fill="#FED7AA" />
          {/* Bandaged forearm */}
          <rect x="6" y="9" width="5" height="5" fill="#D6D3D1" />
          <rect x="6" y="10" width="5" height="1" fill="#A8A29E" />
          <rect x="6" y="12" width="5" height="1" fill="#A8A29E" />
          <rect x="7" y="9" width="2" height="4" fill="#F5F5F4" />
        </svg>
      );

    case 'lyra_flurry':
    default:
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect width="16" height="16" fill="#1B1410" />
          {/* Speed motion streaks */}
          <rect x="1" y="4" width="5" height="1" fill="#FACC15" />
          <rect x="2" y="6" width="4" height="1" fill="#F97316" />
          <rect x="1" y="10" width="6" height="1" fill="#FDE047" />
          <rect x="2" y="12" width="5" height="1" fill="#EA580C" />
          {/* Upper fist */}
          <rect x="6" y="3" width="3" height="4" fill="#D6D3D1" />
          <rect x="9" y="3" width="4" height="4" fill="#FDBA74" />
          <rect x="10" y="3" width="2" height="1" fill="#FEF08A" />
          {/* Lower fist */}
          <rect x="7" y="9" width="3" height="4" fill="#D6D3D1" />
          <rect x="10" y="9" width="4" height="4" fill="#FDBA74" />
          <rect x="11" y="9" width="2" height="1" fill="#FEF08A" />
          {/* Impact sparks */}
          <rect x="14" y="4" width="1" height="2" fill="#FFFFFF" />
          <rect x="14" y="10" width="1" height="2" fill="#FEF08A" />
        </svg>
      );
  }
};
