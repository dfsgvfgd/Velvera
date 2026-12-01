import { getLobbyPropTitle } from './i18n';
import type { LanguageCode, LobbyInteractableKind, LobbyRoomId } from './types';

export const LOBBY_MAIN_W = 2400;
export const LOBBY_EXTERIOR_W = 2200;
export const LOBBY_ENCHANT_W = 2200;
export const LOBBY_H = 680;
export const LOBBY_GROUND_Y = 530;

export interface LobbyPropConfig {
  kind: LobbyInteractableKind;
  x: number;
  y: number;
  label: string;
  subLabel: string;
  accent: string;
  facing: 1 | -1;
}

export interface LobbyRoomEntryOptions {
  spawnSide?: 'default' | 'left' | 'right';
}

export function getLobbyRoomWidth(room: LobbyRoomId): number {
  if (room === 'enchant') return LOBBY_ENCHANT_W;
  if (room === 'exterior') return LOBBY_EXTERIOR_W;
  return LOBBY_MAIN_W;
}

export function getLobbyRoomSpawnX(
  room: LobbyRoomId,
  spawnSide: 'default' | 'left' | 'right' = 'default',
  playerWidth = 46
): number {
  if (room === 'enchant') {
    return 440;
  }
  if (room === 'exterior') {
    if (spawnSide === 'left') return 110;
    // Entering Exterior from Interior left edge places player on the right side facing left
    return LOBBY_EXTERIOR_W - playerWidth - 110;
  }
  // Main Interior: returning from Exterior places player on the left side facing right
  if (spawnSide === 'left') return 110;
  if (spawnSide === 'right') return LOBBY_MAIN_W - playerWidth - 110;
  return 370;
}

export function getLobbyRoomSpawnFacing(
  room: LobbyRoomId,
  spawnSide: 'default' | 'left' | 'right' = 'default'
): 1 | -1 {
  if (room === 'exterior') {
    return spawnSide === 'left' ? 1 : -1;
  }
  return spawnSide === 'right' ? -1 : 1;
}

export function resolveLobbyBoundaryTransition(
  room: LobbyRoomId,
  playerX: number,
  playerWidth: number,
  movingDir: -1 | 0 | 1
): { targetRoom: LobbyRoomId; spawnSide: 'left' | 'right' } | null {
  if (room === 'main' && movingDir === -1 && playerX <= 36) {
    return { targetRoom: 'exterior', spawnSide: 'right' };
  }
  if (room === 'exterior' && movingDir === 1 && playerX + playerWidth >= LOBBY_EXTERIOR_W - 36) {
    return { targetRoom: 'main', spawnSide: 'left' };
  }
  return null;
}

export function getLobbyRoomProps(
  room: LobbyRoomId,
  lang: LanguageCode = 'id'
): LobbyPropConfig[] {
  if (room === 'exterior') {
    // Standalone Exterior courtyard: ancient stone pillars, crescent moon, dead trees (no exit portal clutter)
    return [];
  }

  if (room === 'enchant') {
    return [
      {
        kind: 'return_portal',
        x: 240,
        y: LOBBY_GROUND_Y,
        label: getLobbyPropTitle('return_portal', lang),
        subLabel: '',
        accent: '#C084FC',
        facing: 1,
      },
      {
        kind: 'enchant_altar',
        x: 920,
        y: LOBBY_GROUND_Y,
        label: getLobbyPropTitle('enchant_altar', lang),
        subLabel: '',
        accent: '#38BDF8',
        facing: 1,
      },
      {
        kind: 'weapon_shop',
        x: 1185,
        y: LOBBY_GROUND_Y,
        label: getLobbyPropTitle('weapon_shop', lang),
        subLabel: '',
        accent: '#F97316',
        facing: -1, // Pedagang faces LEFT toward center of Enchant Room & Altar
      },
      {
        kind: 'training_dummy',
        x: 1940,
        y: LOBBY_GROUND_Y,
        label: getLobbyPropTitle('training_dummy', lang),
        subLabel: '',
        accent: '#FACC15',
        facing: 1,
      },
    ];
  }

  return [
    {
      kind: 'training_dummy',
      x: 560,
      y: LOBBY_GROUND_Y,
      label: getLobbyPropTitle('training_dummy', lang),
      subLabel: '',
      accent: '#FACC15',
      facing: 1,
    },
    {
      kind: 'stage_portal',
      x: 960,
      y: LOBBY_GROUND_Y,
      label: getLobbyPropTitle('stage_portal', lang),
      subLabel: '',
      accent: '#A855F7',
      facing: 1,
    },
    {
      kind: 'enchant_portal',
      x: 1620,
      y: LOBBY_GROUND_Y,
      label: getLobbyPropTitle('enchant_portal', lang),
      subLabel: '',
      accent: '#38BDF8',
      facing: 1,
    },
    {
      kind: 'gacha_statue',
      x: 1980,
      y: LOBBY_GROUND_Y,
      label: getLobbyPropTitle('gacha_statue', lang),
      subLabel: '',
      accent: '#C084FC',
      facing: 1,
    },
  ];
}
