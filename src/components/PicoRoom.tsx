import { useEffect, useState } from 'react';

const GRID_SIZE = 7;
const TOTAL_CELLS = GRID_SIZE * GRID_SIZE;

const CURRENT_STORAGE_KEY = 'pico_catloft_v2_current';
const SLOTS_STORAGE_KEY = 'pico_catloft_v2_slots';

// Exact 2:1 isometric projection
const OX = 180;
const OY = 88;
const TW = 21;
const TH = 10.5;
const WALL_H = 70;

type RoomTheme = 'pink' | 'cream' | 'night';
type TreeStyle = 'classic' | 'gold' | 'frost';

type PieceId =
  | 'empty'
  | 'fridge'
  | 'kitchen'
  | 'stove'
  | 'table'
  | 'tv'
  | 'shelf'
  | 'boxes'
  | 'sofa'
  | 'bed'
  | 'desk'
  | 'xmas_tree'
  | 'gift'
  | 'plant'
  | 'cat';

interface RoomState {
  theme: RoomTheme;
  treeStyle: TreeStyle;
  grid: PieceId[];
}

interface SaveSlot {
  id: number;
  name: string;
  savedAt: string | null;
  state: RoomState | null;
}

interface PaletteItem {
  id: PieceId;
  label: string;
}

const PALETTE: PaletteItem[] = [
  { id: 'fridge', label: 'Fridge' },
  { id: 'kitchen', label: 'Sink' },
  { id: 'stove', label: 'Stove' },
  { id: 'table', label: 'Dining' },
  { id: 'tv', label: 'TV' },
  { id: 'shelf', label: 'Shelf' },
  { id: 'boxes', label: 'Boxes' },
  { id: 'sofa', label: 'Sofa' },
  { id: 'bed', label: 'Bed' },
  { id: 'desk', label: 'PC Desk' },
  { id: 'xmas_tree', label: 'Xmas Tree' },
  { id: 'gift', label: 'Gift' },
  { id: 'plant', label: 'Plant' },
  { id: 'cat', label: 'Cat' },
  { id: 'empty', label: 'Erase' },
];

const THEME_OPTIONS: { id: RoomTheme; label: string }[] = [
  { id: 'pink', label: 'Pink' },
  { id: 'cream', label: 'Cream' },
  { id: 'night', label: 'Night' },
];

const TREE_STYLE_OPTIONS: { id: TreeStyle; label: string }[] = [
  { id: 'classic', label: 'Classic' },
  { id: 'gold', label: 'Gold' },
  { id: 'frost', label: 'Frost' },
];

function createEmptyGrid(): PieceId[] {
  return Array.from({ length: TOTAL_CELLS }, () => 'empty');
}

function createStarterRoom(): RoomState {
  const g = createEmptyGrid();
  const set = (r: number, c: number, piece: PieceId) => {
    g[r * GRID_SIZE + c] = piece;
  };

  // Left wall kitchen lineup (matching reference)
  set(5, 0, 'fridge');
  set(4, 0, 'kitchen');
  set(3, 0, 'stove');

  // Right wall bookshelf, TV & Xmas corner
  set(0, 1, 'shelf');
  set(0, 3, 'tv');
  set(0, 5, 'xmas_tree');
  set(1, 5, 'gift');

  // Center dining table on rug & cat
  set(3, 3, 'table');
  set(2, 3, 'cat');

  // Front corner boxes & plant
  set(6, 3, 'boxes');
  set(5, 6, 'plant');

  return {
    theme: 'pink',
    treeStyle: 'classic',
    grid: g,
  };
}

function createDefaultSlots(): SaveSlot[] {
  return [
    { id: 1, name: 'Slot 1', savedAt: null, state: null },
    { id: 2, name: 'Slot 2', savedAt: null, state: null },
    { id: 3, name: 'Slot 3', savedAt: null, state: null },
  ];
}

function loadCurrentRoom(): RoomState {
  try {
    const raw = localStorage.getItem(CURRENT_STORAGE_KEY);
    if (!raw) return createStarterRoom();
    const parsed = JSON.parse(raw) as Partial<RoomState>;
    if (
      Array.isArray(parsed.grid) &&
      parsed.grid.length === TOTAL_CELLS &&
      (parsed.theme === 'pink' || parsed.theme === 'cream' || parsed.theme === 'night')
    ) {
      return {
        theme: parsed.theme,
        treeStyle:
          parsed.treeStyle === 'gold' || parsed.treeStyle === 'frost'
            ? parsed.treeStyle
            : 'classic',
        grid: parsed.grid as PieceId[],
      };
    }
  } catch {
    // Fallback
  }
  return createStarterRoom();
}

function loadSaveSlots(): SaveSlot[] {
  try {
    const raw = localStorage.getItem(SLOTS_STORAGE_KEY);
    if (!raw) return createDefaultSlots();
    const parsed = JSON.parse(raw) as SaveSlot[];
    if (Array.isArray(parsed) && parsed.length === 3) {
      return parsed;
    }
  } catch {
    // Fallback
  }
  return createDefaultSlots();
}

function countPlacedPieces(grid: PieceId[]): number {
  let count = 0;
  for (const cell of grid) {
    if (cell !== 'empty') count++;
  }
  return count;
}

function isoTop(r: number, c: number): [number, number] {
  return [OX + (c - r) * TW, OY + (c + r) * TH];
}

function isoTilePoints(r: number, c: number): string {
  const [tx, ty] = isoTop(r, c);
  return `${tx},${ty} ${tx + TW},${ty + TH} ${tx},${ty + TH * 2} ${tx - TW},${ty + TH}`;
}

/**
 * Exact parametric point on the Left Wall (t: 0 at top corner -> 1 at left corner, h: height up from floor).
 */
function leftWallPt(t: number, h: number): [number, number] {
  const [topX, topY] = isoTop(0, 0);
  const [leftX, leftY] = isoTop(GRID_SIZE, 0);
  return [topX + (leftX - topX) * t, topY + (leftY - topY) * t - h];
}

/**
 * Exact parametric point on the Right Wall (t: 0 at top corner -> 1 at right corner, h: height up from floor).
 */
function rightWallPt(t: number, h: number): [number, number] {
  const [topX, topY] = isoTop(0, 0);
  const [rightX, rightY] = isoTop(0, GRID_SIZE);
  return [topX + (rightX - topX) * t, topY + (rightY - topY) * t - h];
}

function IsoBox({
  cx,
  cy,
  rx,
  ry,
  h,
  topColor,
  leftColor,
  rightColor,
  stroke = '#1D2B53',
}: {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  h: number;
  topColor: string;
  leftColor: string;
  rightColor: string;
  stroke?: string;
}) {
  const bxTop = cx;
  const byTop = cy - ry * 2;
  const bxRight = cx + rx;
  const byRight = cy - ry;
  const bxBot = cx;
  const byBot = cy;
  const bxLeft = cx - rx;
  const byLeft = cy - ry;

  return (
    <g>
      <polygon
        points={`${bxLeft},${byLeft} ${bxBot},${byBot} ${bxBot},${byBot - h} ${bxLeft},${byLeft - h}`}
        fill={leftColor}
        stroke={stroke}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <polygon
        points={`${bxBot},${byBot} ${bxRight},${byRight} ${bxRight},${byRight - h} ${bxBot},${byBot - h}`}
        fill={rightColor}
        stroke={stroke}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <polygon
        points={`${bxTop},${byTop - h} ${bxRight},${byRight - h} ${bxBot},${byBot - h} ${bxLeft},${byLeft - h}`}
        fill={topColor}
        stroke={stroke}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </g>
  );
}

function IsoPiece({
  piece,
  cx,
  cy,
  theme,
  treeStyle,
}: {
  piece: PieceId;
  cx: number;
  cy: number;
  theme: RoomTheme;
  treeStyle: TreeStyle;
}) {
  if (piece === 'empty') return null;
  const isNight = theme === 'night';

  if (piece === 'fridge') {
    const by = cy - 2;
    return (
      <g>
        <IsoBox
          cx={cx}
          cy={by}
          rx={11}
          ry={5.5}
          h={28}
          topColor="#FFFFFF"
          leftColor="#E5E7EB"
          rightColor="#CBD5E1"
        />
        {/* Freezer split line & handles */}
        <line x1={cx} y1={by - 17} x2={cx + 11} y2={by - 22.5} stroke="#1D2B53" strokeWidth="1" />
        <line x1={cx + 3} y1={by - 20} x2={cx + 3} y2={by - 23} stroke="#1D2B53" strokeWidth="1.4" />
        <line x1={cx + 3} y1={by - 10} x2={cx + 3} y2={by - 15} stroke="#1D2B53" strokeWidth="1.4" />
      </g>
    );
  }

  if (piece === 'kitchen') {
    const by = cy - 2;
    return (
      <g>
        <IsoBox
          cx={cx}
          cy={by}
          rx={15}
          ry={7.5}
          h={14}
          topColor="#6B7280"
          leftColor="#5C3A21"
          rightColor="#784B2A"
        />
        {/* Cabinet doors */}
        <line x1={cx + 7.5} y1={by - 3.7} x2={cx + 7.5} y2={by - 16} stroke="#1D2B53" strokeWidth="1" />
        {/* Sink basin & faucet */}
        <polygon
          points={`${cx - 3},${by - 19} ${cx + 5},${by - 23} ${cx + 9},${by - 21} ${cx + 1},${by - 17}`}
          fill="#93C5FD"
          stroke="#1D2B53"
          strokeWidth="0.9"
        />
        <polyline
          points={`${cx + 5},${by - 22} ${cx + 5},${by - 26} ${cx + 3},${by - 25}`}
          fill="none"
          stroke="#1D2B53"
          strokeWidth="1.2"
        />
      </g>
    );
  }

  if (piece === 'stove') {
    const by = cy - 2;
    return (
      <g>
        <IsoBox
          cx={cx}
          cy={by}
          rx={13}
          ry={6.5}
          h={14}
          topColor="#F8FAFC"
          leftColor="#CBD5E1"
          rightColor="#E2E8F0"
        />
        {/* 4 burners */}
        <ellipse cx={cx - 4} cy={by - 20.5} rx="2.5" ry="1.3" fill="#1D2B53" />
        <ellipse cx={cx + 4} cy={by - 20.5} rx="2.5" ry="1.3" fill="#1D2B53" />
        <ellipse cx={cx} cy={by - 22.5} rx="2.5" ry="1.3" fill="#1D2B53" />
        <ellipse cx={cx} cy={by - 18.5} rx="2.5" ry="1.3" fill="#1D2B53" />
        {/* Oven glass door */}
        <polygon
          points={`${cx + 3},${by - 4} ${cx + 10},${by - 7.5} ${cx + 10},${by - 13.5} ${cx + 3},${by - 10}`}
          fill="#334155"
          stroke="#1D2B53"
          strokeWidth="0.9"
        />
      </g>
    );
  }

  if (piece === 'table') {
    const by = cy - 2;
    return (
      <g>
        {/* Red round rug underneath */}
        <ellipse cx={cx} cy={by - 6} rx="19" ry="9.5" fill="#991B1B" stroke="#1D2B53" strokeWidth="1" />
        {/* Back green chairs */}
        <IsoBox cx={cx - 8} cy={by - 9} rx={4} ry={2} h={7} topColor="#22C55E" leftColor="#15803D" rightColor="#166534" />
        <IsoBox cx={cx + 8} cy={by - 9} rx={4} ry={2} h={7} topColor="#84CC16" leftColor="#4D7C0F" rightColor="#3F6212" />
        {/* Table legs */}
        <line x1={cx - 9} y1={by - 3} x2={cx - 9} y2={by - 9} stroke="#92400E" strokeWidth="2" />
        <line x1={cx + 9} y1={by - 3} x2={cx + 9} y2={by - 9} stroke="#92400E" strokeWidth="2" />
        <line x1={cx} y1={by + 1} x2={cx} y2={by - 6} stroke="#92400E" strokeWidth="2" />
        {/* Yellow-wood tabletop */}
        <IsoBox
          cx={cx}
          cy={by - 6}
          rx={14}
          ry={7}
          h={3}
          topColor="#FCD34D"
          leftColor="#D97706"
          rightColor="#B45309"
        />
      </g>
    );
  }

  if (piece === 'tv') {
    const by = cy - 2;
    return (
      <g>
        {/* Wooden TV stand */}
        <line x1={cx - 9} y1={by - 3} x2={cx - 9} y2={by - 9} stroke="#92400E" strokeWidth="1.8" />
        <line x1={cx + 9} y1={by - 3} x2={cx + 9} y2={by - 9} stroke="#92400E" strokeWidth="1.8" />
        <line x1={cx} y1={by + 1} x2={cx} y2={by - 5} stroke="#92400E" strokeWidth="1.8" />
        <IsoBox
          cx={cx}
          cy={by - 5}
          rx={13}
          ry={6.5}
          h={3}
          topColor="#FCD34D"
          leftColor="#D97706"
          rightColor="#B45309"
        />
        {/* Retro CRT TV */}
        <IsoBox
          cx={cx}
          cy={by - 9}
          rx={9}
          ry={4.5}
          h={11}
          topColor="#94A3B8"
          leftColor="#475569"
          rightColor="#334155"
        />
        <polygon
          points={`${cx - 7},${by - 12} ${cx - 1.5},${by - 9.2} ${cx - 1.5},${by - 16.5} ${cx - 7},${by - 19.2}`}
          fill={isNight ? '#38BDF8' : '#64748B'}
        />
        <line x1={cx - 1} y1={by - 24} x2={cx - 5} y2={by - 29} stroke="#1D2B53" strokeWidth="1.1" />
        <line x1={cx + 1} y1={by - 24} x2={cx + 5} y2={by - 29} stroke="#1D2B53" strokeWidth="1.1" />
      </g>
    );
  }

  if (piece === 'shelf') {
    const by = cy - 2;
    return (
      <g>
        <IsoBox
          cx={cx}
          cy={by}
          rx={11}
          ry={5.5}
          h={24}
          topColor="#B45309"
          leftColor="#78350F"
          rightColor="#451A03"
        />
        <line x1={cx - 9} y1={by - 12} x2={cx - 1} y2={by - 8} stroke="#1D2B53" strokeWidth="1" />
        <line x1={cx - 9} y1={by - 19} x2={cx - 1} y2={by - 15} stroke="#1D2B53" strokeWidth="1" />
        <rect x={cx - 8} y={by - 17} width="2" height="5" fill="#22C55E" />
        <rect x={cx - 5.5} y={by - 15.8} width="2" height="5" fill="#EF4444" />
        <rect x={cx - 3} y={by - 14.5} width="2" height="5" fill="#3B82F6" />
      </g>
    );
  }

  if (piece === 'boxes') {
    const by = cy - 2;
    return (
      <g>
        <IsoBox cx={cx - 5} cy={by - 2} rx={6.5} ry={3.2} h={7} topColor="#FDBA74" leftColor="#EA580C" rightColor="#C2410C" />
        <IsoBox cx={cx + 5} cy={by} rx={6.5} ry={3.2} h={7} topColor="#FED7AA" leftColor="#EA580C" rightColor="#C2410C" />
        <IsoBox cx={cx} cy={by - 8} rx={6.5} ry={3.2} h={7} topColor="#FED7AA" leftColor="#F97316" rightColor="#EA580C" />
      </g>
    );
  }

  if (piece === 'sofa') {
    const by = cy - 2;
    return (
      <g>
        <IsoBox cx={cx} cy={by} rx={15} ry={7.5} h={7} topColor="#FF77A8" leftColor="#B51748" rightColor="#7E2553" />
        <IsoBox cx={cx - 4} cy={by - 7} rx={10} ry={5} h={8} topColor="#FF9EC4" leftColor="#B51748" rightColor="#7E2553" />
      </g>
    );
  }

  if (piece === 'bed') {
    const by = cy - 2;
    return (
      <g>
        <IsoBox cx={cx} cy={by} rx={16} ry={8} h={5} topColor="#AB5236" leftColor="#7E2553" rightColor="#5F574F" />
        <IsoBox cx={cx + 1} cy={by - 4} rx={14} ry={7} h={4} topColor="#29ADFF" leftColor="#1D6FA5" rightColor="#1D2B53" />
        <IsoBox cx={cx - 8} cy={by - 5} rx={5} ry={2.5} h={10} topColor="#FFCCAA" leftColor="#AB5236" rightColor="#7E2553" />
        <IsoBox cx={cx - 5} cy={by - 8} rx={5.5} ry={2.8} h={3} topColor="#FFF1E8" leftColor="#C2C3C7" rightColor="#83769C" />
      </g>
    );
  }

  if (piece === 'desk') {
    const by = cy - 2;
    return (
      <g>
        <IsoBox cx={cx} cy={by} rx={15} ry={7.5} h={11} topColor="#FCD34D" leftColor="#D97706" rightColor="#B45309" />
        <IsoBox cx={cx - 2} cy={by - 12} rx={6.5} ry={3.2} h={9} topColor="#475569" leftColor="#1E293B" rightColor={isNight ? '#38BDF8' : '#60A5FA'} />
        <IsoBox cx={cx + 7} cy={by - 11} rx={3} ry={1.5} h={8} topColor="#F1F5F9" leftColor="#CBD5E1" rightColor="#94A3B8" />
      </g>
    );
  }

  if (piece === 'xmas_tree') {
    const ornA =
      treeStyle === 'gold' ? '#FFEC27' : treeStyle === 'frost' ? '#29ADFF' : '#FF004D';
    const ornB =
      treeStyle === 'gold' ? '#FFA300' : treeStyle === 'frost' ? '#FFF1E8' : '#FFEC27';
    const ornC =
      treeStyle === 'gold' ? '#FFF1E8' : treeStyle === 'frost' ? '#FF77A8' : '#29ADFF';
    const by = cy - 2;

    return (
      <g>
        <IsoBox cx={cx} cy={by} rx={5.5} ry={2.8} h={5} topColor="#AB5236" leftColor="#7E2553" rightColor="#5F574F" />
        <polygon points={`${cx},${by - 24} ${cx + 15},${by - 7} ${cx},${by - 1} ${cx - 15},${by - 7}`} fill="#008751" stroke="#1D2B53" strokeWidth="1.2" strokeLinejoin="round" />
        <polygon points={`${cx},${by - 35} ${cx + 11.5},${by - 17} ${cx},${by - 11} ${cx - 11.5},${by - 17}`} fill="#00A86B" stroke="#1D2B53" strokeWidth="1.2" strokeLinejoin="round" />
        <polygon points={`${cx},${by - 45} ${cx + 7.5},${by - 28} ${cx},${by - 24} ${cx - 7.5},${by - 28}`} fill="#00E436" stroke="#1D2B53" strokeWidth="1.1" strokeLinejoin="round" />
        <rect x={cx - 8} y={by - 10} width="2.8" height="2.8" fill={ornA} stroke="#1D2B53" strokeWidth="0.6" />
        <rect x={cx + 4} y={by - 9} width="2.8" height="2.8" fill={ornB} stroke="#1D2B53" strokeWidth="0.6" />
        <rect x={cx - 1} y={by - 6} width="2.8" height="2.8" fill={ornC} stroke="#1D2B53" strokeWidth="0.6" />
        <rect x={cx - 5} y={by - 21} width="2.8" height="2.8" fill={ornB} stroke="#1D2B53" strokeWidth="0.6" />
        <rect x={cx + 2} y={by - 19} width="2.8" height="2.8" fill={ornA} stroke="#1D2B53" strokeWidth="0.6" />
        <rect x={cx - 2} y={by - 31} width="2.8" height="2.8" fill={ornC} stroke="#1D2B53" strokeWidth="0.6" />
        <polygon points={`${cx},${by - 53} ${cx + 3},${by - 48} ${cx},${by - 43} ${cx - 3},${by - 48}`} fill="#FFEC27" stroke="#1D2B53" strokeWidth="1" />
      </g>
    );
  }

  if (piece === 'gift') {
    const by = cy - 2;
    return (
      <g>
        <IsoBox cx={cx} cy={by} rx={9.5} ry={4.8} h={10} topColor="#FF77A8" leftColor="#FF004D" rightColor="#B51748" />
        <line x1={cx - 4.8} y1={by - 12.5} x2={cx + 4.8} y2={by - 17.5} stroke="#FFEC27" strokeWidth="2" />
        <line x1={cx + 4.8} y1={by - 12.5} x2={cx - 4.8} y2={by - 17.5} stroke="#FFEC27" strokeWidth="2" />
        <rect x={cx - 2} y={by - 19} width="4" height="2.5" fill="#FFEC27" stroke="#1D2B53" strokeWidth="0.7" />
      </g>
    );
  }

  if (piece === 'plant') {
    const by = cy - 2;
    return (
      <g>
        <IsoBox cx={cx} cy={by} rx={6.5} ry={3.2} h={6.5} topColor="#AB5236" leftColor="#7E2553" rightColor="#5F574F" />
        <circle cx={cx} cy={by - 14} r="5.5" fill="#008751" stroke="#1D2B53" strokeWidth="1" />
        <circle cx={cx - 4.5} cy={by - 11} r="4" fill="#00E436" stroke="#1D2B53" strokeWidth="1" />
        <circle cx={cx + 4.5} cy={by - 11} r="4" fill="#00E436" stroke="#1D2B53" strokeWidth="1" />
      </g>
    );
  }

  // cat
  const by = cy - 3;
  return (
    <g>
      <polyline points={`${cx - 5},${by - 4} ${cx - 9},${by - 7} ${cx - 8},${by - 11}`} fill="none" stroke="#FFA300" strokeWidth="2.2" strokeLinecap="square" />
      <IsoBox cx={cx} cy={by} rx={6} ry={3} h={7.5} topColor="#FFA300" leftColor="#FFCCAA" rightColor="#AB5236" />
      <polygon points={`${cx - 4.5},${by - 11} ${cx - 2.5},${by - 16} ${cx - 0.5},${by - 12}`} fill="#FFA300" stroke="#1D2B53" strokeWidth="0.8" />
      <polygon points={`${cx + 0.5},${by - 12} ${cx + 2.5},${by - 16} ${cx + 4.5},${by - 11}`} fill="#FFA300" stroke="#1D2B53" strokeWidth="0.8" />
      <rect x={cx + 1} y={by - 9} width="1.5" height="1.5" fill={isNight ? '#FFEC27' : '#1D2B53'} />
      <rect x={cx + 3.8} y={by - 10.2} width="1.5" height="1.5" fill={isNight ? '#FFEC27' : '#1D2B53'} />
    </g>
  );
}

export function PixelRoomIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="w-3.5 h-3.5"
    >
      <polygon points="6,1 11,3.5 11,8.5 6,11 1,8.5 1,3.5" fill="#1D2B53" />
      <polygon points="6,2 10,4 6,6 2,4" fill="#FFF1E8" />
      <polygon points="2,4.5 5.5,6.2 5.5,10 2,8.2" fill="#FFCCAA" />
      <polygon points="6.5,6.2 10,4.5 10,8.2 6.5,10" fill="#29ADFF" />
    </svg>
  );
}

export default function PicoRoom() {
  const [room, setRoom] = useState<RoomState>(() => loadCurrentRoom());
  const [selectedPiece, setSelectedPiece] = useState<PieceId>('xmas_tree');
  const [slots, setSlots] = useState<SaveSlot[]>(() => loadSaveSlots());
  const [statusMsg, setStatusMsg] = useState<string>(
    '1. Tap a piece below → 2. Tap any floor tile!',
  );
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CURRENT_STORAGE_KEY, JSON.stringify(room));
    } catch {
      // Ignore
    }
  }, [room]);

  useEffect(() => {
    try {
      localStorage.setItem(SLOTS_STORAGE_KEY, JSON.stringify(slots));
    } catch {
      // Ignore
    }
  }, [slots]);

  /**
   * Placing an item NEVER deletes an existing item unless `Erase` is selected.
   */
  function handleTileClick(r: number, c: number) {
    setConfirmClear(false);
    const idx = r * GRID_SIZE + c;
    const current = room.grid[idx];

    if (selectedPiece === 'empty') {
      if (current === 'empty') {
        setStatusMsg(`Tile (${r + 1}, ${c + 1}) is already empty.`);
        return;
      }
      setRoom((prev) => {
        const nextGrid = prev.grid.slice();
        nextGrid[idx] = 'empty';
        return { ...prev, grid: nextGrid };
      });
      setStatusMsg(`Cleared tile (${r + 1}, ${c + 1}).`);
      return;
    }

    if (current === selectedPiece) {
      const label = PALETTE.find((p) => p.id === selectedPiece)?.label ?? selectedPiece;
      setStatusMsg(`${label} is already here (use Erase to remove).`);
      return;
    }

    setRoom((prev) => {
      const nextGrid = prev.grid.slice();
      nextGrid[idx] = selectedPiece;
      return { ...prev, grid: nextGrid };
    });

    const label = PALETTE.find((p) => p.id === selectedPiece)?.label ?? selectedPiece;
    setStatusMsg(`Placed ${label} on tile (${r + 1}, ${c + 1})!`);
  }

  function handleSelectPalette(item: PaletteItem) {
    setSelectedPiece(item.id);
    setStatusMsg(
      item.id === 'empty'
        ? 'Eraser selected — tap any item/tile to remove it.'
        : `Selected ${item.label} — tap any floor tile to place!`,
    );
  }

  function handleSaveSlot(slotId: number) {
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    setSlots((prev) =>
      prev.map((slot) =>
        slot.id === slotId
          ? {
              ...slot,
              savedAt: nowLabel,
              state: {
                theme: room.theme,
                treeStyle: room.treeStyle,
                grid: room.grid.slice(),
              },
            }
          : slot,
      ),
    );
    setStatusMsg(`Saved CatLoft to Slot ${slotId} (${nowLabel})!`);
  }

  function handleLoadSlot(slotId: number) {
    const found = slots.find((s) => s.id === slotId);
    if (!found?.state) {
      setStatusMsg(`Slot ${slotId} is empty — tap Save first.`);
      return;
    }
    setConfirmClear(false);
    setRoom({
      theme: found.state.theme,
      treeStyle: found.state.treeStyle,
      grid: found.state.grid.slice(),
    });
    setStatusMsg(`Loaded ${found.name}!`);
  }

  function handleLoadPreset() {
    setConfirmClear(false);
    setRoom(createStarterRoom());
    setStatusMsg('Loaded Apartment starter preset!');
  }

  function handleClearRoom() {
    setConfirmClear(false);
    setRoom((prev) => ({
      ...prev,
      grid: createEmptyGrid(),
    }));
    setStatusMsg('Cleared room — tap tiles to design from scratch.');
  }

  const placedCount = countPlacedPieces(room.grid);

  const colors =
    room.theme === 'cream'
      ? {
          bg: '#FFF1E8',
          wallLeft: '#FFE3CC',
          wallRight: '#F5CCA8',
          wallTop: '#FFF8F2',
          baseboard: '#D97706',
          floorA: '#F3E5D8',
          floorB: '#EAD6C5',
          slabLeft: '#D6BFA9',
          slabRight: '#B89F88',
          windowSky: '#7DD3FC',
        }
      : room.theme === 'night'
        ? {
            bg: '#1E293B',
            wallLeft: '#334155',
            wallRight: '#1E293B',
            wallTop: '#475569',
            baseboard: '#0F172A',
            floorA: '#64748B',
            floorB: '#475569',
            slabLeft: '#334155',
            slabRight: '#1E293B',
            windowSky: '#0F172A',
          }
        : {
            bg: '#C8C8C8',
            wallLeft: '#F2BDD0',
            wallRight: '#E8A8BF',
            wallTop: '#F9D6E3',
            baseboard: '#D99B4E',
            floorA: '#E5E7EB',
            floorB: '#D9DCE2',
            slabLeft: '#D1D5DB',
            slabRight: '#9CA3AF',
            windowSky: '#93C5FD',
          };

  const [topX, topY] = isoTop(0, 0);
  const [leftX, leftY] = isoTop(GRID_SIZE, 0);
  const [rightX, rightY] = isoTop(0, GRID_SIZE);
  const [botX, botY] = isoTop(GRID_SIZE, GRID_SIZE);

  // Wall-aligned coordinates for doors, windows, blinds & AC unit
  const lwWin = [
    leftWallPt(0.65, 22),
    leftWallPt(0.8, 22),
    leftWallPt(0.8, 48),
    leftWallPt(0.65, 48),
  ];
  const lwWinMidBot = leftWallPt(0.725, 22);
  const lwWinMidTop = leftWallPt(0.725, 48);

  const lwDoor = [
    leftWallPt(0.14, 0),
    leftWallPt(0.28, 0),
    leftWallPt(0.28, 38),
    leftWallPt(0.14, 38),
  ];
  const lwKnob = leftWallPt(0.25, 18);

  const rwBlind = [
    rightWallPt(0.4, 24),
    rightWallPt(0.54, 24),
    rightWallPt(0.54, 52),
    rightWallPt(0.4, 52),
  ];

  const rwWin = [
    rightWallPt(0.66, 22),
    rightWallPt(0.81, 22),
    rightWallPt(0.81, 48),
    rightWallPt(0.66, 48),
  ];
  const rwWinMidBot = rightWallPt(0.735, 22);
  const rwWinMidTop = rightWallPt(0.735, 48);

  const rwDoor = [
    rightWallPt(0.86, 0),
    rightWallPt(0.96, 0),
    rightWallPt(0.96, 36),
    rightWallPt(0.86, 36),
  ];

  const acAnchor = rightWallPt(0.2, 46);

  const orderedTiles: { r: number; c: number; idx: number }[] = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      orderedTiles.push({ r, c, idx: r * GRID_SIZE + c });
    }
  }
  orderedTiles.sort((a, b) => a.r + a.c - (b.r + b.c) || a.r - b.r);

  return (
    <div className="space-y-3">
      <section className="pixel-card p-3 sm:p-4 space-y-3">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block bg-pico-green text-pico-cream border-2 border-pico-navy px-1.5 py-0.5 font-heading text-[7px] uppercase mb-1">
              3D Isometric Loft
            </span>
            <h2 className="font-heading text-xs sm:text-sm text-pico-navy uppercase">
              CatLoft
            </h2>
          </div>

          <span className="bg-pico-navy text-pico-cream px-2 py-0.5 font-heading text-[8px] uppercase">
            {placedCount}/{TOTAL_CELLS} Items
          </span>
        </div>

        {/* Theme + Tree Style */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="bg-pico-peach border-2 border-pico-navy p-2 flex items-center justify-between gap-1.5">
            <span className="font-heading text-[7px] uppercase text-pico-navy shrink-0">
              Room:
            </span>
            <div className="flex gap-1">
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRoom((prev) => ({ ...prev, theme: opt.id }))}
                  className={`px-2 py-1 border-2 border-pico-navy font-heading text-[7px] uppercase cursor-pointer ${
                    room.theme === opt.id
                      ? 'bg-pico-navy text-pico-cream'
                      : 'bg-pico-cream text-pico-navy'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-pico-peach border-2 border-pico-navy p-2 flex items-center justify-between gap-1.5">
            <span className="font-heading text-[7px] uppercase text-pico-navy shrink-0">
              Tree:
            </span>
            <div className="flex gap-1">
              {TREE_STYLE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRoom((prev) => ({ ...prev, treeStyle: opt.id }))}
                  className={`px-2 py-1 border-2 border-pico-navy font-heading text-[7px] uppercase cursor-pointer ${
                    room.treeStyle === opt.id
                      ? 'bg-pico-red text-pico-cream'
                      : 'bg-pico-cream text-pico-navy'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Fixed-height status strip */}
        <div className="h-5 flex items-center overflow-hidden">
          <p className="text-[11px] font-bold text-pico-navy truncate">
            &gt; {statusMsg}
          </p>
        </div>

        {/* 3D Isometric Apartment Canvas */}
        <div
          className="w-full border-4 border-pico-navy overflow-hidden select-none"
          style={{ backgroundColor: colors.bg }}
        >
          <svg
            viewBox="0 0 360 270"
            shapeRendering="crispEdges"
            className="w-full h-auto block touch-manipulation"
            role="img"
            aria-label="CatLoft 3D Isometric Apartment Designer"
          >
            {/* Left Back Wall */}
            <polygon
              points={`${leftX},${leftY} ${topX},${topY} ${topX},${topY - WALL_H} ${leftX},${leftY - WALL_H}`}
              fill={colors.wallLeft}
              stroke="#1D2B53"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Right Back Wall */}
            <polygon
              points={`${topX},${topY} ${rightX},${rightY} ${rightX},${rightY - WALL_H} ${topX},${topY - WALL_H}`}
              fill={colors.wallRight}
              stroke="#1D2B53"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />

            {/* Wall Top Trim (thickness) */}
            <polygon
              points={`${leftX - 3},${leftY - WALL_H - 1.5} ${topX},${topY - WALL_H - 3} ${topX},${topY - WALL_H} ${leftX},${leftY - WALL_H}`}
              fill={colors.wallTop}
              stroke="#1D2B53"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <polygon
              points={`${topX},${topY - WALL_H - 3} ${rightX + 3},${rightY - WALL_H - 1.5} ${rightX},${rightY - WALL_H} ${topX},${topY - WALL_H}`}
              fill={colors.wallTop}
              stroke="#1D2B53"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />

            {/* Baseboards aligned to walls */}
            <polygon
              points={`${leftX},${leftY} ${topX},${topY} ${topX},${topY - 4} ${leftX},${leftY - 4}`}
              fill={colors.baseboard}
              stroke="#1D2B53"
              strokeWidth="0.9"
            />
            <polygon
              points={`${topX},${topY} ${rightX},${rightY} ${rightX},${rightY - 4} ${topX},${topY - 4}`}
              fill={colors.baseboard}
              stroke="#1D2B53"
              strokeWidth="0.9"
            />

            {/* Left Wall Window (aligned parallel to left wall) */}
            <polygon
              points={lwWin.map(([x, y]) => `${x},${y}`).join(' ')}
              fill={colors.windowSky}
              stroke="#1D2B53"
              strokeWidth="1.4"
            />
            <line
              x1={lwWinMidBot[0]}
              y1={lwWinMidBot[1]}
              x2={lwWinMidTop[0]}
              y2={lwWinMidTop[1]}
              stroke="#1D2B53"
              strokeWidth="1.2"
            />

            {/* Left Wall Front Door + Doorknob */}
            <polygon
              points={lwDoor.map(([x, y]) => `${x},${y}`).join(' ')}
              fill="#784B2A"
              stroke="#D99B4E"
              strokeWidth="2"
            />
            <circle cx={lwKnob[0]} cy={lwKnob[1]} r="1.6" fill="#FCD34D" />

            {/* Right Wall AC Unit */}
            <IsoBox
              cx={acAnchor[0]}
              cy={acAnchor[1]}
              rx={16}
              ry={8}
              h={10}
              topColor="#FFFFFF"
              leftColor="#CBD5E1"
              rightColor="#E2E8F0"
            />

            {/* Right Wall Roller Blind (aligned parallel to right wall) */}
            <polygon
              points={rwBlind.map(([x, y]) => `${x},${y}`).join(' ')}
              fill="#F1F5F9"
              stroke="#1D2B53"
              strokeWidth="1.2"
            />

            {/* Right Wall Window (aligned parallel to right wall) */}
            <polygon
              points={rwWin.map(([x, y]) => `${x},${y}`).join(' ')}
              fill={colors.windowSky}
              stroke="#1D2B53"
              strokeWidth="1.4"
            />
            <line
              x1={rwWinMidBot[0]}
              y1={rwWinMidBot[1]}
              x2={rwWinMidTop[0]}
              y2={rwWinMidTop[1]}
              stroke="#1D2B53"
              strokeWidth="1.2"
            />

            {/* Right Wall Hallway Doorway (aligned parallel to right wall) */}
            <polygon
              points={rwDoor.map(([x, y]) => `${x},${y}`).join(' ')}
              fill="#334155"
              stroke="#D99B4E"
              strokeWidth="2"
            />

            {/* 3D Floor Slab Base with Tile Divisions */}
            <polygon
              points={`${leftX},${leftY} ${botX},${botY} ${botX},${botY + 10} ${leftX},${leftY + 10}`}
              fill={colors.slabLeft}
              stroke="#1D2B53"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <polygon
              points={`${botX},${botY} ${rightX},${rightY} ${rightX},${rightY + 10} ${botX},${botY + 10}`}
              fill={colors.slabRight}
              stroke="#1D2B53"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {Array.from({ length: GRID_SIZE - 1 }, (_, i) => {
              const [lx, ly] = isoTop(GRID_SIZE, i + 1);
              const [rx, ry] = isoTop(i + 1, GRID_SIZE);
              return (
                <g key={`slab-div-${i}`}>
                  <line x1={lx} y1={ly} x2={lx} y2={ly + 10} stroke="#1D2B53" strokeWidth="0.9" />
                  <line x1={rx} y1={ry} x2={rx} y2={ry + 10} stroke="#1D2B53" strokeWidth="0.9" />
                </g>
              );
            })}

            {/* Isometric Floor Tiles */}
            {orderedTiles.map(({ r, c, idx }) => {
              const isAlt = (r + c) % 2 === 0;
              return (
                <polygon
                  key={`tile-${idx}`}
                  points={isoTilePoints(r, c)}
                  fill={isAlt ? colors.floorA : colors.floorB}
                  stroke="#1D2B53"
                  strokeWidth="0.7"
                  pointerEvents="all"
                  className="cursor-pointer hover:opacity-85"
                  onClick={() => handleTileClick(r, c)}
                />
              );
            })}

            {/* Red Doormat at Front Door (tile 1, 0) */}
            <polygon
              points={`${isoTop(1, 0)[0]},${isoTop(1, 0)[1] + 4} ${isoTop(1, 0)[0] + 12},${isoTop(1, 0)[1] + 10} ${isoTop(1, 0)[0]},${isoTop(1, 0)[1] + 16} ${isoTop(1, 0)[0] - 12},${isoTop(1, 0)[1] + 10}`}
              fill="#991B1B"
              stroke="#1D2B53"
              strokeWidth="0.8"
              pointerEvents="none"
            />

            {/* 3D Miniature Items in Painter's Order */}
            {orderedTiles.map(({ r, c, idx }) => {
              const piece = room.grid[idx];
              if (piece === 'empty') return null;
              const [tx, ty] = isoTop(r, c);
              const cx = tx;
              const cy = ty + TH * 2;
              return (
                <g
                  key={`item-${idx}`}
                  pointerEvents="all"
                  className="cursor-pointer"
                  onClick={() => handleTileClick(r, c)}
                >
                  <IsoPiece
                    piece={piece}
                    cx={cx}
                    cy={cy}
                    theme={room.theme}
                    treeStyle={room.treeStyle}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Piece Palette */}
        <div className="space-y-1.5">
          <span className="font-heading text-[8px] uppercase text-pico-navy block">
            3D Room Pieces (Tap Item → Tap Floor Tile)
          </span>
          <div className="grid grid-cols-5 gap-1.5">
            {PALETTE.map((item) => {
              const active = selectedPiece === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPalette(item)}
                  className={`px-1 py-2 border-2 border-pico-navy font-heading text-[6px] sm:text-[7px] uppercase cursor-pointer truncate ${
                    active
                      ? 'bg-pico-navy text-pico-cream'
                      : 'bg-pico-cream text-pico-navy hover:bg-pico-peach'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t-2 border-pico-navy/20">
          <button
            type="button"
            onClick={handleLoadPreset}
            className="pixel-btn min-h-9 px-3 py-1 bg-pico-green text-pico-cream font-heading text-[8px] uppercase"
          >
            Apt Preset
          </button>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="pixel-btn min-h-9 px-3 py-1 bg-pico-red text-pico-cream font-heading text-[8px] uppercase"
            >
              Clear Room
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleClearRoom}
                className="pixel-btn min-h-9 px-2.5 py-1 bg-pico-red text-pico-cream font-heading text-[8px] uppercase"
              >
                Yes, Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="pixel-btn min-h-9 px-2.5 py-1 bg-pico-cream text-pico-navy font-heading text-[8px] uppercase"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Save Slots */}
      <section className="pixel-card-peach p-3 sm:p-4 space-y-2.5">
        <h3 className="font-heading text-[9px] sm:text-[10px] uppercase text-pico-navy">
          Saved CatLofts (Auto-Saved + 3 Slots)
        </h3>

        <div className="space-y-2">
          {slots.map((slot) => {
            const tileCount = slot.state ? countPlacedPieces(slot.state.grid) : 0;
            return (
              <div
                key={slot.id}
                className="bg-pico-cream border-2 border-pico-navy p-2 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <span className="font-heading text-[8px] uppercase text-pico-navy block">
                    {slot.name}
                  </span>
                  <span className="text-[11px] text-pico-gray block truncate">
                    {slot.state
                      ? `${tileCount} items • ${slot.state.theme} • ${slot.savedAt}`
                      : 'Empty slot'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSaveSlot(slot.id)}
                    className="pixel-btn min-h-8 px-2.5 py-1 bg-pico-blue text-pico-navy font-heading text-[7px] uppercase"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    disabled={!slot.state}
                    onClick={() => handleLoadSlot(slot.id)}
                    className="pixel-btn min-h-8 px-2.5 py-1 bg-pico-peach text-pico-navy font-heading text-[7px] uppercase disabled:opacity-45"
                  >
                    Load
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
