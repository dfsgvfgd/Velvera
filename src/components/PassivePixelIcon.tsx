import React from 'react';
import type { InnatePassiveIconId } from '../game/progression';

interface PassivePixelIconProps {
  passiveId: InnatePassiveIconId;
  className?: string;
}

const PASSIVE_ICON_PATHS: Record<InnatePassiveIconId, string> = {
  velvera_vengeful_spirit: './assets/passives/velvera_vengeful_spirit.png',
  velvera_bloodthirst: './assets/passives/velvera_bloodthirst.png',
  luna_soul_collector: './assets/passives/luna_soul_collector.png',
  luna_reapers_grace: './assets/passives/luna_reapers_grace.png',
  witch_arcane_affinity: './assets/passives/witch_arcane_affinity.png',
  witch_elemental_mastery: './assets/passives/witch_elemental_mastery.png',
  lyria_ancient_wisdom: './assets/passives/lyria_ancient_wisdom.png',
  lyria_runic_shielding: './assets/passives/lyria_runic_shielding.png',
  lyra_iron_body: './assets/passives/lyra_iron_body.png',
  lyra_flurry: './assets/passives/lyra_flurry.png',
};

export const PassivePixelIcon: React.FC<PassivePixelIconProps> = ({
  passiveId,
  className = 'w-full h-full',
}) => {
  const src = PASSIVE_ICON_PATHS[passiveId] ?? PASSIVE_ICON_PATHS.lyra_flurry;
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`${className} object-cover pixelated block select-none`}
    />
  );
};
