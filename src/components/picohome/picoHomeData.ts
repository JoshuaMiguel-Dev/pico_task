import { getSavedCatVariant, type CatVariant } from '../PixelCat';

export type RoomId = 'living' | 'bedroom' | 'garden';
export type SkyMode = 'day' | 'sunset' | 'night';

export type FurnitureId =
  | 'empty'
  // Living & shared
  | 'sofa'
  | 'cat_tree'
  | 'fireplace'
  | 'xmas_tree'
  | 'bookshelf'
  | 'tv_console'
  | 'food_bowl'
  | 'plant'
  | 'gifts'
  | 'lamp'
  // Bedroom
  | 'cozy_bed'
  | 'pc_desk'
  | 'dresser'
  | 'beanbag'
  // Garden
  | 'garden_bench'
  | 'koi_pond'
  | 'flower_bed'
  | 'cat_house'
  | 'picnic_mat'
  // Floor accent / rug
  | 'cozy_rug'
  | 'round_rug'
  | 'stone_path';

export type SlotKind = 'main' | 'floor';

export interface RoomSlotDef {
  id: string;
  label: string;
  x: number;
  y: number;
  kind: SlotKind;
}

export interface FurnitureDef {
  id: Exclude<FurnitureId, 'empty'>;
  label: string;
  rooms: RoomId[];
  slotKind: SlotKind;
  /** Y coordinate where a cat sits/naps/climbs when interacting with this item */
  perchY?: number;
  perchXOffset?: number;
  catAction?: 'napping' | 'climbing' | 'eating' | 'idle';
  flavorText: string;
}

export type CatActivity = 'walking' | 'idle' | 'napping' | 'climbing' | 'eating';

export interface HomeCatProfile {
  id: string;
  name: string;
  variant: CatVariant | 'calico';
  collarColor: string;
  favoriteRoom: RoomId;
}

export interface RoomLayouts {
  living: Record<string, FurnitureId>;
  bedroom: Record<string, FurnitureId>;
  garden: Record<string, FurnitureId>;
}

export interface PicoHomeState {
  sky: SkyMode;
  activeCatIds: string[];
  rooms: RoomLayouts;
}

export interface PicoHomeSaveSlot {
  id: number;
  name: string;
  savedAt: string | null;
  state: PicoHomeState | null;
}

export const HOME_STORAGE_KEY = 'pico_home_v1_current';
export const HOME_SLOTS_KEY = 'pico_home_v1_slots';

export const SCENE_W = 320;
export const SCENE_H = 180;
export const FLOOR_Y = 148;

export const ROOM_TABS: { id: RoomId; label: string }[] = [
  { id: 'living', label: 'Living' },
  { id: 'bedroom', label: 'Bedroom' },
  { id: 'garden', label: 'Garden' },
];

export const SKY_OPTIONS: { id: SkyMode; label: string }[] = [
  { id: 'day', label: 'Day' },
  { id: 'sunset', label: 'Sunset' },
  { id: 'night', label: 'Night' },
];

export const ROOM_SLOTS: Record<RoomId, RoomSlotDef[]> = {
  living: [
    { id: 'slot1', label: 'Left Spot', x: 52, y: FLOOR_Y, kind: 'main' },
    { id: 'slot2', label: 'Center-L', x: 126, y: FLOOR_Y, kind: 'main' },
    { id: 'slot3', label: 'Center-R', x: 202, y: FLOOR_Y, kind: 'main' },
    { id: 'slot4', label: 'Right Spot', x: 270, y: FLOOR_Y, kind: 'main' },
    { id: 'floor1', label: 'Floor Rug', x: 160, y: 162, kind: 'floor' },
  ],
  bedroom: [
    { id: 'slot1', label: 'Left Spot', x: 58, y: FLOOR_Y, kind: 'main' },
    { id: 'slot2', label: 'Center-L', x: 132, y: FLOOR_Y, kind: 'main' },
    { id: 'slot3', label: 'Center-R', x: 204, y: FLOOR_Y, kind: 'main' },
    { id: 'slot4', label: 'Right Spot', x: 272, y: FLOOR_Y, kind: 'main' },
    { id: 'floor1', label: 'Floor Rug', x: 164, y: 162, kind: 'floor' },
  ],
  garden: [
    { id: 'slot1', label: 'Left Lawn', x: 54, y: FLOOR_Y, kind: 'main' },
    { id: 'slot2', label: 'Mid-Left', x: 128, y: FLOOR_Y, kind: 'main' },
    { id: 'slot3', label: 'Mid-Right', x: 204, y: FLOOR_Y, kind: 'main' },
    { id: 'slot4', label: 'Right Lawn', x: 272, y: FLOOR_Y, kind: 'main' },
    { id: 'floor1', label: 'Lawn Mat', x: 160, y: 162, kind: 'floor' },
  ],
};

export const FURNITURE_CATALOG: FurnitureDef[] = [
  // Living / Shared Main Pieces
  {
    id: 'sofa',
    label: 'Plush Sofa',
    rooms: ['living', 'bedroom'],
    slotKind: 'main',
    perchY: 129,
    perchXOffset: -4,
    catAction: 'napping',
    flavorText: 'napping on the plush sofa',
  },
  {
    id: 'cat_tree',
    label: 'Cat Tree',
    rooms: ['living', 'bedroom', 'garden'],
    slotKind: 'main',
    perchY: 96,
    perchXOffset: 0,
    catAction: 'climbing',
    flavorText: 'ruling from the top of the cat tree',
  },
  {
    id: 'fireplace',
    label: 'Fireplace',
    rooms: ['living', 'bedroom'],
    slotKind: 'main',
    perchY: 147,
    perchXOffset: 0,
    catAction: 'napping',
    flavorText: 'warming up by the cozy fire',
  },
  {
    id: 'xmas_tree',
    label: 'Xmas Tree',
    rooms: ['living', 'bedroom', 'garden'],
    slotKind: 'main',
    perchY: 146,
    perchXOffset: 8,
    catAction: 'idle',
    flavorText: 'admiring the twinkling Xmas lights',
  },
  {
    id: 'bookshelf',
    label: 'Bookcase',
    rooms: ['living', 'bedroom'],
    slotKind: 'main',
    perchY: 98,
    perchXOffset: 2,
    catAction: 'climbing',
    flavorText: 'perched high on the bookcase',
  },
  {
    id: 'tv_console',
    label: 'Retro TV',
    rooms: ['living', 'bedroom'],
    slotKind: 'main',
    perchY: 147,
    perchXOffset: 0,
    catAction: 'idle',
    flavorText: 'watching retro cartoons on TV',
  },
  {
    id: 'food_bowl',
    label: 'Food Bowl',
    rooms: ['living', 'bedroom', 'garden'],
    slotKind: 'main',
    perchY: 147,
    perchXOffset: -10,
    catAction: 'eating',
    flavorText: 'munching crunchy fish kibble',
  },
  {
    id: 'plant',
    label: 'Monstera',
    rooms: ['living', 'bedroom', 'garden'],
    slotKind: 'main',
    perchY: 147,
    perchXOffset: 10,
    catAction: 'idle',
    flavorText: 'sniffing the leafy monstera',
  },
  {
    id: 'gifts',
    label: 'Gift Pile',
    rooms: ['living', 'bedroom', 'garden'],
    slotKind: 'main',
    perchY: 132,
    perchXOffset: 0,
    catAction: 'idle',
    flavorText: 'investigating the wrapped gifts',
  },
  {
    id: 'lamp',
    label: 'Warm Lamp',
    rooms: ['living', 'bedroom'],
    slotKind: 'main',
    perchY: 147,
    perchXOffset: 8,
    catAction: 'napping',
    flavorText: 'dozing under the warm lamp glow',
  },
  // Bedroom Pieces
  {
    id: 'cozy_bed',
    label: 'Cozy Bed',
    rooms: ['bedroom', 'living'],
    slotKind: 'main',
    perchY: 127,
    perchXOffset: 4,
    catAction: 'napping',
    flavorText: 'curled up in the soft quilt',
  },
  {
    id: 'pc_desk',
    label: 'Study Desk',
    rooms: ['bedroom', 'living'],
    slotKind: 'main',
    perchY: 122,
    perchXOffset: -8,
    catAction: 'climbing',
    flavorText: 'sitting right next to the warm keyboard',
  },
  {
    id: 'dresser',
    label: 'Dresser',
    rooms: ['bedroom'],
    slotKind: 'main',
    perchY: 118,
    perchXOffset: 0,
    catAction: 'climbing',
    flavorText: 'lounging on top of the oak dresser',
  },
  {
    id: 'beanbag',
    label: 'Beanbag',
    rooms: ['bedroom', 'living'],
    slotKind: 'main',
    perchY: 134,
    perchXOffset: 0,
    catAction: 'napping',
    flavorText: 'sinking deep into the beanbag',
  },
  // Garden Pieces
  {
    id: 'garden_bench',
    label: 'Park Bench',
    rooms: ['garden'],
    slotKind: 'main',
    perchY: 128,
    perchXOffset: 0,
    catAction: 'napping',
    flavorText: 'sunbathing on the wooden garden bench',
  },
  {
    id: 'koi_pond',
    label: 'Koi Pond',
    rooms: ['garden'],
    slotKind: 'main',
    perchY: 146,
    perchXOffset: -14,
    catAction: 'idle',
    flavorText: 'watching golden koi swim by',
  },
  {
    id: 'flower_bed',
    label: 'Flowers',
    rooms: ['garden'],
    slotKind: 'main',
    perchY: 147,
    perchXOffset: 0,
    catAction: 'idle',
    flavorText: 'chasing butterflies by the flowers',
  },
  {
    id: 'cat_house',
    label: 'Cat Den',
    rooms: ['garden', 'living'],
    slotKind: 'main',
    perchY: 118,
    perchXOffset: 0,
    catAction: 'climbing',
    flavorText: 'guarding the roof of the cat den',
  },
  // Floor Accents / Rugs
  {
    id: 'cozy_rug',
    label: 'Woven Rug',
    rooms: ['living', 'bedroom'],
    slotKind: 'floor',
    perchY: 158,
    perchXOffset: 0,
    catAction: 'napping',
    flavorText: 'stretched out on the woven rug',
  },
  {
    id: 'round_rug',
    label: 'Round Rug',
    rooms: ['living', 'bedroom'],
    slotKind: 'floor',
    perchY: 158,
    perchXOffset: 0,
    catAction: 'napping',
    flavorText: 'loafing on the soft round rug',
  },
  {
    id: 'picnic_mat',
    label: 'Picnic Mat',
    rooms: ['garden'],
    slotKind: 'floor',
    perchY: 158,
    perchXOffset: 0,
    catAction: 'napping',
    flavorText: 'chilling on the gingham picnic blanket',
  },
  {
    id: 'stone_path',
    label: 'Stone Path',
    rooms: ['garden'],
    slotKind: 'floor',
    perchY: 158,
    perchXOffset: 0,
    catAction: 'idle',
    flavorText: 'strolling along the garden stones',
  },
];

export function getFurnitureDef(id: FurnitureId): FurnitureDef | undefined {
  if (id === 'empty') return undefined;
  return FURNITURE_CATALOG.find((item) => item.id === id);
}

export function getHomeCats(): HomeCatProfile[] {
  const streakName = (localStorage.getItem('pico_cat_name_v1') || 'MINGMING').toUpperCase();
  const streakVariant = getSavedCatVariant();

  return [
    {
      id: 'streak_cat',
      name: streakName,
      variant: streakVariant,
      collarColor: '#E63946',
      favoriteRoom: 'living',
    },
    {
      id: 'mochi',
      name: 'MOCHI',
      variant: 'calico',
      collarColor: '#F4A261',
      favoriteRoom: 'bedroom',
    },
    {
      id: 'oreo',
      name: 'OREO',
      variant: 'tuxedo',
      collarColor: '#4CC9F0',
      favoriteRoom: 'garden',
    },
    {
      id: 'biscuit',
      name: 'BISCUIT',
      variant: 'ginger',
      collarColor: '#52B788',
      favoriteRoom: 'living',
    },
  ];
}

export function createCozyHomePreset(): PicoHomeState {
  return {
    sky: 'day',
    activeCatIds: ['streak_cat', 'mochi', 'biscuit'],
    rooms: {
      living: {
        slot1: 'fireplace',
        slot2: 'sofa',
        slot3: 'food_bowl',
        slot4: 'cat_tree',
        floor1: 'cozy_rug',
      },
      bedroom: {
        slot1: 'cozy_bed',
        slot2: 'lamp',
        slot3: 'pc_desk',
        slot4: 'bookshelf',
        floor1: 'round_rug',
      },
      garden: {
        slot1: 'cat_house',
        slot2: 'garden_bench',
        slot3: 'koi_pond',
        slot4: 'flower_bed',
        floor1: 'picnic_mat',
      },
    },
  };
}

export function createXmasHomePreset(): PicoHomeState {
  return {
    sky: 'night',
    activeCatIds: ['streak_cat', 'mochi', 'oreo', 'biscuit'],
    rooms: {
      living: {
        slot1: 'fireplace',
        slot2: 'sofa',
        slot3: 'gifts',
        slot4: 'xmas_tree',
        floor1: 'cozy_rug',
      },
      bedroom: {
        slot1: 'cozy_bed',
        slot2: 'xmas_tree',
        slot3: 'pc_desk',
        slot4: 'cat_tree',
        floor1: 'round_rug',
      },
      garden: {
        slot1: 'xmas_tree',
        slot2: 'garden_bench',
        slot3: 'gifts',
        slot4: 'cat_house',
        floor1: 'stone_path',
      },
    },
  };
}

export function createDefaultSaveSlots(): PicoHomeSaveSlot[] {
  return [
    { id: 1, name: 'Slot 1', savedAt: null, state: null },
    { id: 2, name: 'Slot 2', savedAt: null, state: null },
    { id: 3, name: 'Slot 3', savedAt: null, state: null },
  ];
}

export function loadPicoHomeState(): PicoHomeState {
  try {
    const raw = localStorage.getItem(HOME_STORAGE_KEY);
    if (!raw) return createCozyHomePreset();
    const parsed = JSON.parse(raw) as Partial<PicoHomeState>;
    if (
      parsed.rooms &&
      parsed.rooms.living &&
      parsed.rooms.bedroom &&
      parsed.rooms.garden &&
      Array.isArray(parsed.activeCatIds)
    ) {
      return {
        sky:
          parsed.sky === 'sunset' || parsed.sky === 'night'
            ? parsed.sky
            : 'day',
        activeCatIds:
          parsed.activeCatIds.length > 0
            ? parsed.activeCatIds.map((id) => (id === 'noir' ? 'oreo' : id))
            : ['streak_cat'],
        rooms: parsed.rooms,
      };
    }
  } catch {
    // Fallback
  }
  return createCozyHomePreset();
}

export function loadPicoHomeSlots(): PicoHomeSaveSlot[] {
  try {
    const raw = localStorage.getItem(HOME_SLOTS_KEY);
    if (!raw) return createDefaultSaveSlots();
    const parsed = JSON.parse(raw) as PicoHomeSaveSlot[];
    if (Array.isArray(parsed) && parsed.length === 3) return parsed;
  } catch {
    // Fallback
  }
  return createDefaultSaveSlots();
}
