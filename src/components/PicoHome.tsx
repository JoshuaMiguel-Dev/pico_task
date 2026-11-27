import { useEffect, useMemo, useRef, useState } from 'react';
import {
  createCozyHomePreset,
  createXmasHomePreset,
  FLOOR_Y,
  FURNITURE_CATALOG,
  getFurnitureDef,
  getHomeCats,
  HOME_SLOTS_KEY,
  HOME_STORAGE_KEY,
  loadPicoHomeSlots,
  loadPicoHomeState,
  ROOM_SLOTS,
  ROOM_TABS,
  SCENE_H,
  SCENE_W,
  SKY_OPTIONS,
  type CatActivity,
  type FurnitureId,
  type PicoHomeSaveSlot,
  type PicoHomeState,
  type RoomId,
} from './picohome/picoHomeData';
import {
  AnimatedHomeCat,
  FurnitureSprite,
  RoomBackdrop,
} from './picohome/PicoHomeSprites';

interface CatRuntime {
  id: string;
  x: number;
  y: number;
  targetX: number;
  targetSlotId: string | null;
  facing: 1 | -1;
  activity: CatActivity;
  ticksLeft: number;
  flavor: string;
}

const MIN_ZOOM = 1.0;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.25;

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function createInitialCatRuntimes(
  catIds: string[],
  room: RoomId,
  roomLayout: Record<string, FurnitureId>,
): CatRuntime[] {
  const slots = ROOM_SLOTS[room];
  const occupiedSlots = slots.filter(
    (s) => roomLayout[s.id] && roomLayout[s.id] !== 'empty',
  );

  return catIds.map((id, idx) => {
    const pickedSlot = occupiedSlots[idx % Math.max(1, occupiedSlots.length)];
    if (pickedSlot) {
      const def = getFurnitureDef(roomLayout[pickedSlot.id]);
      if (def?.perchY && def.catAction) {
        return {
          id,
          x: pickedSlot.x + (def.perchXOffset ?? 0),
          y: def.perchY,
          targetX: pickedSlot.x + (def.perchXOffset ?? 0),
          targetSlotId: pickedSlot.id,
          facing: idx % 2 === 0 ? 1 : -1,
          activity: def.catAction,
          ticksLeft: 20 + idx * 10,
          flavor: def.flavorText,
        };
      }
    }
    const startX = 64 + idx * 62;
    return {
      id,
      x: startX,
      y: FLOOR_Y,
      targetX: startX,
      targetSlotId: null,
      facing: idx % 2 === 0 ? 1 : -1,
      activity: 'idle',
      ticksLeft: 12 + idx * 6,
      flavor: 'exploring the room',
    };
  });
}

/**
 * Cozy 16-Bit Pixel House Icon for the top-right header beside Settings.
 */
export function PixelHomeIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="w-3.5 h-3.5"
    >
      {/* Roof */}
      <rect x="5" y="1" width="2" height="1" fill="#E63946" />
      <rect x="3" y="2" width="6" height="1" fill="#E63946" />
      <rect x="1" y="3" width="10" height="2" fill="#C1121F" />
      {/* House body */}
      <rect x="2" y="5" width="8" height="6" fill="#1D2B53" />
      <rect x="3" y="5" width="6" height="5" fill="#FFF1E8" />
      {/* Door & glowing window */}
      <rect x="4" y="7" width="2" height="3" fill="#8C5327" />
      <rect x="7" y="6" width="2" height="2" fill="#FFEC27" />
    </svg>
  );
}

export default function PicoHome() {
  const [home, setHome] = useState<PicoHomeState>(() => loadPicoHomeState());
  const [slots, setSlots] = useState<PicoHomeSaveSlot[]>(() => loadPicoHomeSlots());
  const [activeRoom, setActiveRoom] = useState<RoomId>('living');
  const [isDecorating, setIsDecorating] = useState<boolean>(false);
  const [selectedSlotId, setSelectedSlotId] = useState<string>('slot2');
  const [tick, setTick] = useState<number>(0);
  const [pettedCatId, setPettedCatId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>(
    'Tap any cat to pet, or zoom (+) to watch them climb & nap!',
  );

  // Camera Zoom & Pan state
  const [zoom, setZoom] = useState<number>(1.0);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
    moved: false,
  });
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef<number>(1.0);

  const allCats = useMemo(() => getHomeCats(), []);
  const roomLayout = home.rooms[activeRoom];
  const roomSlotDefs = ROOM_SLOTS[activeRoom];

  const [catStates, setCatStates] = useState<CatRuntime[]>(() =>
    createInitialCatRuntimes(home.activeCatIds, activeRoom, home.rooms[activeRoom]),
  );

  // Keep a ref of the latest room layout so the AI tick always sees newly placed/removed furniture
  const roomLayoutRef = useRef(roomLayout);
  roomLayoutRef.current = roomLayout;
  const activeRoomRef = useRef(activeRoom);
  activeRoomRef.current = activeRoom;

  // Auto-save home state & slots
  useEffect(() => {
    try {
      localStorage.setItem(HOME_STORAGE_KEY, JSON.stringify(home));
    } catch {
      // Ignore storage errors
    }
  }, [home]);

  useEffect(() => {
    try {
      localStorage.setItem(HOME_SLOTS_KEY, JSON.stringify(slots));
    } catch {
      // Ignore storage errors
    }
  }, [slots]);

  // Reset cats cleanly when switching rooms or toggling active cats
  useEffect(() => {
    setCatStates(
      createInitialCatRuntimes(home.activeCatIds, activeRoom, home.rooms[activeRoom]),
    );
    setSelectedSlotId(ROOM_SLOTS[activeRoom][0].id);
  }, [activeRoom, home.activeCatIds]);

  // Animated 16-bit World + Cat AI Loop (150ms gentle cozy cadence)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setTick((t) => t + 1);

      setCatStates((prevCats) => {
        const currentRoom = activeRoomRef.current;
        const layout = roomLayoutRef.current;
        const slotDefs = ROOM_SLOTS[currentRoom];

        // Track which slots are already claimed by other cats
        const claimedSlots = new Set(
          prevCats
            .map((c) => c.targetSlotId)
            .filter((s): s is string => s !== null),
        );

        return prevCats.map((cat) => {
          // If the furniture this cat is sitting on was removed, hop back down!
          if (cat.targetSlotId && cat.activity !== 'walking') {
            const itemId = layout[cat.targetSlotId];
            if (!itemId || itemId === 'empty') {
              return {
                ...cat,
                y: FLOOR_Y,
                targetSlotId: null,
                activity: 'idle',
                ticksLeft: 6,
                flavor: 'looking for a new cozy spot',
              };
            }
          }

          if (cat.activity === 'walking') {
            const dx = cat.targetX - cat.x;
            if (Math.abs(dx) <= 3.5) {
              // Arrived at target!
              if (cat.targetSlotId) {
                const slotDef = slotDefs.find((s) => s.id === cat.targetSlotId);
                const furnId = layout[cat.targetSlotId];
                const furnDef = furnId ? getFurnitureDef(furnId) : undefined;
                if (slotDef && furnDef?.perchY && furnDef.catAction) {
                  return {
                    ...cat,
                    x: slotDef.x + (furnDef.perchXOffset ?? 0),
                    y: furnDef.perchY,
                    activity: furnDef.catAction,
                    ticksLeft: 26 + Math.floor(Math.random() * 28),
                    flavor: furnDef.flavorText,
                  };
                }
              }
              return {
                ...cat,
                x: cat.targetX,
                y: FLOOR_Y,
                targetSlotId: null,
                activity: 'idle',
                ticksLeft: 14 + Math.floor(Math.random() * 16),
                flavor: 'lounging happily on the floor',
              };
            }

            const step = dx > 0 ? 3.2 : -3.2;
            return {
              ...cat,
              x: clamp(cat.x + step, 22, SCENE_W - 22),
              y: FLOOR_Y,
              facing: dx >= 0 ? 1 : -1,
            };
          }

          // Currently idle / napping / climbing / eating
          if (cat.ticksLeft > 1) {
            return { ...cat, ticksLeft: cat.ticksLeft - 1 };
          }

          // Time to pick a new destination!
          if (cat.targetSlotId) {
            claimedSlots.delete(cat.targetSlotId);
          }

          const availableSlots = slotDefs.filter(
            (s) =>
              layout[s.id] &&
              layout[s.id] !== 'empty' &&
              !claimedSlots.has(s.id),
          );

          if (availableSlots.length > 0 && Math.random() < 0.72) {
            const chosen =
              availableSlots[Math.floor(Math.random() * availableSlots.length)];
            claimedSlots.add(chosen.id);
            const furnDef = getFurnitureDef(layout[chosen.id]);
            const destX = clamp(chosen.x + (furnDef?.perchXOffset ?? 0), 24, SCENE_W - 24);
            return {
              ...cat,
              y: FLOOR_Y,
              targetX: destX,
              targetSlotId: chosen.id,
              facing: destX >= cat.x ? 1 : -1,
              activity: 'walking',
              ticksLeft: 0,
              flavor: `trotting over to the ${furnDef?.label.toLowerCase() ?? 'furniture'}`,
            };
          }

          // Otherwise wander to a sunny spot along the floor
          const destX = 32 + Math.floor(Math.random() * (SCENE_W - 64));
          return {
            ...cat,
            y: FLOOR_Y,
            targetX: destX,
            targetSlotId: null,
            facing: destX >= cat.x ? 1 : -1,
            activity: 'walking',
            ticksLeft: 0,
            flavor: 'strolling around the room',
          };
        });
      });
    }, 150);

    return () => window.clearInterval(timer);
  }, []);

  function updateZoom(nextZoomRaw: number) {
    const nextZoom = Math.round(clamp(nextZoomRaw, MIN_ZOOM, MAX_ZOOM) * 100) / 100;
    setZoom(nextZoom);
    if (nextZoom <= 1.0) {
      setPan({ x: 0, y: 0 });
    }
  }

  function handleResetCamera() {
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
  }

  function handlePetCat(cat: CatRuntime) {
    if (dragRef.current.moved) return;
    const profile = allCats.find((c) => c.id === cat.id);
    const name = profile?.name ?? 'CAT';
    setPettedCatId(cat.id);
    setStatusMsg(`♥ ${name} purrs! (${cat.flavor})`);
    window.setTimeout(() => {
      setPettedCatId((curr) => (curr === cat.id ? null : curr));
    }, 1100);
  }

  function handleSetSlotFurniture(furnId: FurnitureId) {
    setHome((prev) => ({
      ...prev,
      rooms: {
        ...prev.rooms,
        [activeRoom]: {
          ...prev.rooms[activeRoom],
          [selectedSlotId]: furnId,
        },
      },
    }));
    const slotLabel =
      roomSlotDefs.find((s) => s.id === selectedSlotId)?.label ?? selectedSlotId;
    if (furnId === 'empty') {
      setStatusMsg(`Cleared ${slotLabel}.`);
    } else {
      const def = getFurnitureDef(furnId);
      setStatusMsg(`Placed ${def?.label ?? furnId} at ${slotLabel}!`);
    }
  }

  function handleToggleCat(catId: string) {
    setHome((prev) => {
      const exists = prev.activeCatIds.includes(catId);
      if (exists && prev.activeCatIds.length <= 1) {
        setStatusMsg('Keep at least 1 cat in PicoHome!');
        return prev;
      }
      const nextIds = exists
        ? prev.activeCatIds.filter((id) => id !== catId)
        : [...prev.activeCatIds, catId];
      return { ...prev, activeCatIds: nextIds };
    });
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
              state: structuredClone(home),
            }
          : slot,
      ),
    );
    setStatusMsg(`Saved PicoHome to Slot ${slotId} (${nowLabel})!`);
  }

  function handleLoadSlot(slotId: number) {
    const found = slots.find((s) => s.id === slotId);
    if (!found?.state) {
      setStatusMsg(`Slot ${slotId} is empty — tap Save first.`);
      return;
    }
    const loaded = structuredClone(found.state);
    setHome(loaded);
    setCatStates(
      createInitialCatRuntimes(loaded.activeCatIds, activeRoom, loaded.rooms[activeRoom]),
    );
    setStatusMsg(`Loaded ${found.name}!`);
  }

  // Smooth Camera Pan & Pinch-Zoom Pointer Handlers
  function handleSvgPointerDown(e: React.PointerEvent<SVGSVGElement>) {
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      pinchStartDistRef.current = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartZoomRef.current = zoom;
      dragRef.current.active = false;
      dragRef.current.moved = true;
      return;
    }

    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startPanX: pan.x,
      startPanY: pan.y,
      moved: false,
    };
  }

  function handleSvgPointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (pointersRef.current.size === 2 && pinchStartDistRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      updateZoom(pinchStartZoomRef.current * (dist / Math.max(10, pinchStartDistRef.current)));
      return;
    }

    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    if (zoom <= 1.0) return;

    const dxScreen = e.clientX - dragRef.current.startX;
    const dyScreen = e.clientY - dragRef.current.startY;
    if (Math.hypot(dxScreen, dyScreen) > 5) {
      dragRef.current.moved = true;
    }
    if (!dragRef.current.moved) return;

    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const vbW = SCENE_W / zoom;
    const vbH = SCENE_H / zoom;
    const maxPanX = (SCENE_W - vbW) / 2;
    const maxPanY = (SCENE_H - vbH) / 2;

    setPan({
      x: clamp(dragRef.current.startPanX - (dxScreen / rect.width) * vbW, -maxPanX, maxPanX),
      y: clamp(dragRef.current.startPanY - (dyScreen / rect.height) * vbH, -maxPanY, maxPanY),
    });
  }

  function handleSvgPointerUp(e: React.PointerEvent<SVGSVGElement>) {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartDistRef.current = null;
    }
    if (dragRef.current.pointerId === e.pointerId) {
      dragRef.current.active = false;
      window.setTimeout(() => {
        dragRef.current.moved = false;
      }, 0);
    }
  }

  function handleSvgWheel(e: React.WheelEvent<SVGSVGElement>) {
    e.preventDefault();
    updateZoom(zoom + (e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP));
  }

  const vbW = SCENE_W / zoom;
  const vbH = SCENE_H / zoom;
  const vbX = clamp((SCENE_W - vbW) / 2 + pan.x, 0, Math.max(0, SCENE_W - vbW));
  const vbY = clamp((SCENE_H - vbH) / 2 + pan.y, 0, Math.max(0, SCENE_H - vbH));

  const selectedSlotDef =
    roomSlotDefs.find((s) => s.id === selectedSlotId) ?? roomSlotDefs[0];
  const compatibleFurniture = FURNITURE_CATALOG.filter(
    (item) =>
      item.rooms.includes(activeRoom) && item.slotKind === selectedSlotDef.kind,
  );

  // Split floor rugs vs main furniture so rugs always draw underneath furniture & cats
  const floorSlots = roomSlotDefs.filter((s) => s.kind === 'floor');
  const mainSlots = roomSlotDefs.filter((s) => s.kind === 'main');

  return (
    <div className="space-y-3">
      <section className="pixel-card p-3 sm:p-4 space-y-2.5">
        {/* Top Title + Room Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block bg-pico-green text-pico-cream border-2 border-pico-navy px-1.5 py-0.5 font-heading text-[7px] uppercase mb-1">
              16-Bit Cozy Sanctuary
            </span>
            <h2 className="font-heading text-xs sm:text-sm text-pico-navy uppercase">
              PicoHome
            </h2>
          </div>

          {/* Multi-Room Switcher (Living / Bedroom / Garden) */}
          <div className="flex items-center gap-1">
            {ROOM_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveRoom(tab.id)}
                className={`pixel-btn min-h-8 px-2.5 py-1 font-heading text-[7px] sm:text-[8px] uppercase ${
                  activeRoom === tab.id
                    ? 'bg-pico-navy text-pico-cream'
                    : 'bg-pico-peach text-pico-navy'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Camera Zoom + Sky + Decorate Mode Toolbar */}
        <div className="bg-pico-peach border-2 border-pico-navy p-1.5 flex flex-wrap items-center justify-between gap-1.5">
          {/* Sky Toggle */}
          <div className="flex items-center gap-1">
            {SKY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setHome((prev) => ({ ...prev, sky: opt.id }))}
                className={`px-2 py-1 border-2 border-pico-navy font-heading text-[7px] uppercase cursor-pointer ${
                  home.sky === opt.id
                    ? 'bg-pico-navy text-pico-cream'
                    : 'bg-pico-cream text-pico-navy'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Stardew Zoom + Decorate Mode */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => updateZoom(zoom - ZOOM_STEP)}
              disabled={zoom <= MIN_ZOOM}
              aria-label="Zoom Out"
              className="px-2 py-1 border-2 border-pico-navy bg-pico-cream text-pico-navy font-heading text-[8px] cursor-pointer disabled:opacity-40"
            >
              -
            </button>
            <button
              type="button"
              onClick={handleResetCamera}
              title="Reset zoom"
              className="px-1.5 py-1 border-2 border-pico-navy bg-pico-navy text-pico-cream font-heading text-[7px] tabular-nums cursor-pointer min-w-[40px]"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => updateZoom(zoom + ZOOM_STEP)}
              disabled={zoom >= MAX_ZOOM}
              aria-label="Zoom In"
              className="px-2 py-1 border-2 border-pico-navy bg-pico-cream text-pico-navy font-heading text-[8px] cursor-pointer disabled:opacity-40"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => {
                setIsDecorating((d) => !d);
                setStatusMsg(
                  !isDecorating
                    ? 'Decorate mode — tap any glowing spot to swap furniture!'
                    : 'View mode — tap any cat to pet & watch them roam!',
                );
              }}
              className={`px-2 py-1 border-2 border-pico-navy font-heading text-[7px] uppercase cursor-pointer ${
                isDecorating
                  ? 'bg-pico-green text-pico-cream'
                  : 'bg-pico-blue text-pico-navy'
              }`}
            >
              {isDecorating ? 'Done' : 'Decorate'}
            </button>
          </div>
        </div>

        {/* Fixed-Height Cozy Status Strip */}
        <div className="h-5 flex items-center overflow-hidden">
          <p className="text-[11px] font-bold text-pico-navy truncate">
            &gt; {statusMsg}
          </p>
        </div>

        {/* Warm 16-Bit Pixel Art Animated Room Viewport (16:9) */}
        <div className="relative w-full border-4 border-pico-navy bg-[#1B263B] overflow-hidden select-none">
          <svg
            ref={svgRef}
            viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
            shapeRendering="crispEdges"
            onPointerDown={handleSvgPointerDown}
            onPointerMove={handleSvgPointerMove}
            onPointerUp={handleSvgPointerUp}
            onPointerCancel={handleSvgPointerUp}
            onWheel={handleSvgWheel}
            className={`w-full h-auto block touch-none ${
              zoom > 1.0 ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
            }`}
            role="img"
            aria-label={`PicoHome ${activeRoom} 16-bit pixel room`}
          >
            {/* 1. Room Backdrop */}
            <RoomBackdrop room={activeRoom} sky={home.sky} tick={tick} />

            {/* 2. Floor Rugs / Mats */}
            {floorSlots.map((slot) => (
              <FurnitureSprite
                key={slot.id}
                id={roomLayout[slot.id] ?? 'empty'}
                x={slot.x}
                y={slot.y}
                sky={home.sky}
                tick={tick}
              />
            ))}

            {/* 3. Main Room Furniture */}
            {mainSlots.map((slot) => (
              <FurnitureSprite
                key={slot.id}
                id={roomLayout[slot.id] ?? 'empty'}
                x={slot.x}
                y={slot.y}
                sky={home.sky}
                tick={tick}
              />
            ))}

            {/* 4. Living Animated Cats (sorted by Y depth) */}
            {[...catStates]
              .sort((a, b) => a.y - b.y)
              .map((cat) => {
                const profile = allCats.find((c) => c.id === cat.id);
                if (!profile) return null;
                return (
                  <AnimatedHomeCat
                    key={cat.id}
                    profile={profile}
                    x={cat.x}
                    y={cat.y}
                    facing={cat.facing}
                    activity={cat.activity}
                    tick={tick}
                    isHeartBurst={pettedCatId === cat.id}
                    onPet={() => handlePetCat(cat)}
                  />
                );
              })}

            {/* 5. Curated Slot Selector Pins (only visible when Decorating) */}
            {isDecorating &&
              roomSlotDefs.map((slot) => {
                const active = selectedSlotId === slot.id;
                return (
                  <g
                    key={`pin-${slot.id}`}
                    transform={`translate(${slot.x}, ${slot.kind === 'floor' ? slot.y : slot.y - 4})`}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (dragRef.current.moved) return;
                      setSelectedSlotId(slot.id);
                      setStatusMsg(`Editing ${slot.label} — pick furniture below!`);
                    }}
                  >
                    <rect
                      x="-18"
                      y="-7"
                      width="36"
                      height="11"
                      fill={active ? '#008751' : 'rgba(29,43,83,0.82)'}
                      stroke={active ? '#FFE599' : '#FFF8EE'}
                      strokeWidth="1.2"
                    />
                    <text
                      x="0"
                      y="1"
                      textAnchor="middle"
                      fill="#FFF8EE"
                      fontSize="5.5"
                      fontFamily="monospace"
                      fontWeight="bold"
                    >
                      {slot.label.toUpperCase()}
                    </text>
                  </g>
                );
              })}
          </svg>

          {zoom > 1.0 && (
            <span className="pointer-events-none absolute bottom-1.5 right-1.5 bg-pico-navy/85 text-pico-cream border border-pico-cream px-1.5 py-0.5 font-heading text-[6px] uppercase">
              Drag to Pan • {Math.round(zoom * 100)}%
            </span>
          )}
        </div>

        {/* Curated Furniture Picker (Shown in Decorate Mode) */}
        {isDecorating ? (
          <div className="bg-pico-cream border-2 border-pico-navy p-2.5 space-y-2">
            {/* Slot tabs */}
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="font-heading text-[7px] uppercase text-pico-navy">
                Spot:
              </span>
              <div className="flex flex-wrap gap-1">
                {roomSlotDefs.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setSelectedSlotId(slot.id)}
                    className={`px-2 py-0.5 border-2 border-pico-navy font-heading text-[6px] sm:text-[7px] uppercase cursor-pointer ${
                      selectedSlotId === slot.id
                        ? 'bg-pico-green text-pico-cream'
                        : 'bg-pico-peach text-pico-navy'
                    }`}
                  >
                    {slot.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Visual 16-bit furniture thumbnails for the chosen slot */}
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-1.5">
              <button
                type="button"
                onClick={() => handleSetSlotFurniture('empty')}
                className={`p-1.5 border-2 border-pico-navy flex flex-col items-center justify-center gap-1 cursor-pointer ${
                  (roomLayout[selectedSlotId] ?? 'empty') === 'empty'
                    ? 'bg-pico-red text-pico-cream'
                    : 'bg-pico-peach text-pico-navy'
                }`}
              >
                <span className="font-heading text-xs leading-none">×</span>
                <span className="font-heading text-[6px] uppercase">Empty</span>
              </button>

              {compatibleFurniture.map((item) => {
                const isEquipped = roomLayout[selectedSlotId] === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSetSlotFurniture(item.id)}
                    className={`p-1 border-2 border-pico-navy flex flex-col items-center gap-0.5 cursor-pointer ${
                      isEquipped
                        ? 'bg-pico-navy text-pico-cream'
                        : 'bg-pico-cream text-pico-navy hover:bg-pico-peach'
                    }`}
                  >
                    <svg
                      viewBox={
                        item.slotKind === 'floor'
                          ? '-60 -20 120 36'
                          : '-36 -70 72 76'
                      }
                      shapeRendering="crispEdges"
                      className="w-9 h-8 block"
                      aria-hidden="true"
                    >
                      <FurnitureSprite
                        id={item.id}
                        x={0}
                        y={0}
                        sky={home.sky}
                        tick={0}
                      />
                    </svg>
                    <span className="font-heading text-[6px] uppercase truncate max-w-full">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Cat Roster & Live Activity Bar (View Mode) */
          <div className="bg-pico-cream border-2 border-pico-navy p-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-heading text-[8px] uppercase text-pico-navy">
                Cats Hanging Out ({home.activeCatIds.length}/4):
              </span>
              <span className="font-heading text-[6px] uppercase text-pico-gray">
                Tap to Toggle
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {allCats.map((cat) => {
                const active = home.activeCatIds.includes(cat.id);
                const live = catStates.find((s) => s.id === cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleToggleCat(cat.id)}
                    className={`p-1.5 border-2 border-pico-navy text-left cursor-pointer ${
                      active
                        ? 'bg-pico-peach text-pico-navy'
                        : 'bg-pico-cream text-pico-gray opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-heading text-[7px] uppercase truncate">
                        {cat.name}
                      </span>
                      <span
                        className="w-2 h-2 border border-pico-navy shrink-0"
                        style={{ backgroundColor: cat.collarColor }}
                      />
                    </div>
                    <span className="text-[10px] block truncate opacity-80">
                      {active ? live?.activity ?? 'chilling' : 'resting'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Quick Presets */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t-2 border-pico-navy/20">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                const next = createCozyHomePreset();
                setHome(next);
                setCatStates(
                  createInitialCatRuntimes(next.activeCatIds, activeRoom, next.rooms[activeRoom]),
                );
                setStatusMsg('Loaded Cozy Home preset!');
              }}
              className="pixel-btn min-h-8 px-2.5 py-1 bg-pico-green text-pico-cream font-heading text-[7px] uppercase"
            >
              Cozy Preset
            </button>
            <button
              type="button"
              onClick={() => {
                const next = createXmasHomePreset();
                setHome(next);
                setCatStates(
                  createInitialCatRuntimes(next.activeCatIds, activeRoom, next.rooms[activeRoom]),
                );
                setStatusMsg('Loaded Xmas Home preset!');
              }}
              className="pixel-btn min-h-8 px-2.5 py-1 bg-pico-red text-pico-cream font-heading text-[7px] uppercase"
            >
              Xmas Preset
            </button>
          </div>

          <span className="font-heading text-[7px] uppercase text-pico-gray">
            Auto-Saved Locally
          </span>
        </div>
      </section>

      {/* 3 Persistent Save Slots */}
      <section className="pixel-card-peach p-3 sm:p-4 space-y-2">
        <h3 className="font-heading text-[9px] sm:text-[10px] uppercase text-pico-navy">
          Saved PicoHomes (3 Slots)
        </h3>
        <div className="space-y-2">
          {slots.map((slot) => (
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
                    ? `${slot.state.activeCatIds.length} cats • ${slot.state.sky} • ${slot.savedAt}`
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
          ))}
        </div>
      </section>
    </div>
  );
}
