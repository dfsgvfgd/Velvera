import { getLobbyPropTitle } from './i18n';
import type { LanguageCode, LobbyInteractableKind, LobbyRoomId } from './types';

export const LOBBY_MAIN_W = 2400;
export const LOBBY_EXTERIOR_W = 2200;
export const LOBBY_ENCHANT_W = 2200;
export const LOBBY_KINGDOM_W = 2400;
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
  spawnSide?: 'default' | 'left' | 'right' | 'monolith';
  preserveTransition?: boolean;
}

export function isExteriorLobbyRoom(room: LobbyRoomId): boolean {
  return (
    room === 'exterior' ||
    room === 'exterior2' ||
    room === 'exterior3' ||
    room === 'exterior4'
  );
}

export function getLobbyRoomWidth(room: LobbyRoomId): number {
  if (room === 'enchant') return LOBBY_ENCHANT_W;
  if (room === 'kingdom_city') return LOBBY_KINGDOM_W;
  if (isExteriorLobbyRoom(room)) return LOBBY_EXTERIOR_W;
  return LOBBY_MAIN_W;
}

export function getLobbyRoomSpawnX(
  room: LobbyRoomId,
  spawnSide: 'default' | 'left' | 'right' | 'monolith' = 'default',
  playerWidth = 46
): number {
  if (room === 'enchant') {
    return 440;
  }
  if (room === 'kingdom_city') {
    return 330;
  }
  if (isExteriorLobbyRoom(room)) {
    if (spawnSide === 'monolith' && room === 'exterior4') return 610;
    if (spawnSide === 'left') return 110;
    // Entering an Exterior room from the room to its right spawns near its right edge facing left
    return LOBBY_EXTERIOR_W - playerWidth - 110;
  }
  // Main Interior: returning from Exterior places player on the left side facing right
  if (spawnSide === 'left') return 110;
  if (spawnSide === 'right') return LOBBY_MAIN_W - playerWidth - 110;
  return 370;
}

export function getLobbyRoomSpawnFacing(
  room: LobbyRoomId,
  spawnSide: 'default' | 'left' | 'right' | 'monolith' = 'default'
): 1 | -1 {
  if (room === 'kingdom_city') return 1;
  if (isExteriorLobbyRoom(room)) {
    if (spawnSide === 'monolith') return 1;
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
  if (movingDir === -1 && playerX <= 36) {
    if (room === 'main') return { targetRoom: 'exterior', spawnSide: 'right' };
    if (room === 'exterior') return { targetRoom: 'exterior2', spawnSide: 'right' };
    if (room === 'exterior2') return { targetRoom: 'exterior3', spawnSide: 'right' };
    if (room === 'exterior3') return { targetRoom: 'exterior4', spawnSide: 'right' };
  }
  if (movingDir === 1 && playerX + playerWidth >= getLobbyRoomWidth(room) - 36) {
    if (room === 'exterior') return { targetRoom: 'main', spawnSide: 'left' };
    if (room === 'exterior2') return { targetRoom: 'exterior', spawnSide: 'left' };
    if (room === 'exterior3') return { targetRoom: 'exterior2', spawnSide: 'left' };
    if (room === 'exterior4') return { targetRoom: 'exterior3', spawnSide: 'left' };
  }
  return null;
}

export function getLobbyRoomProps(
  room: LobbyRoomId,
  lang: LanguageCode = 'id'
): LobbyPropConfig[] {
  if (room === 'exterior4') {
    // Crescent Cliff: white circular cloud/light portal beside the giant obsidian monolith (monoX = 540)
    return [
      {
        kind: 'kingdom_portal',
        x: 672,
        y: LOBBY_GROUND_Y,
        label: getLobbyPropTitle('kingdom_portal', lang),
        subLabel: '',
        accent: '#F8FAFC',
        facing: 1,
      },
    ];
  }
  if (room === 'kingdom_city') {
    return [
      {
        kind: 'return_cliff_portal',
        x: 220,
        y: LOBBY_GROUND_Y,
        label: getLobbyPropTitle('return_cliff_portal', lang),
        subLabel: '',
        accent: '#E2E8F0',
        facing: 1,
      },
    ];
  }
  if (isExteriorLobbyRoom(room)) {
    // Standalone 16-bit Dark-Fantasy Exterior rooms: ruins, braziers, forest, abyssal cliffs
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
