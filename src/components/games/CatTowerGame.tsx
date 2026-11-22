import { useCallback, useEffect, useRef, useState } from 'react';

const TOWER_BEST_KEY = 'pico_tower_best_v1';
const TOWER_STYLE_KEY = 'pico_tower_cat_style_v1';
const TOWER_COSMETIC_KEY = 'pico_tower_cat_cosmetic_v1';

const CANVAS_W = 300;
const CANVAS_H = 310;
const BLOCK_H = 20;

export type TowerCatStyle = 'calico' | 'void' | 'berry' | 'matcha';
export type TowerCatCosmetic = 'none' | 'helmet' | 'propeller' | 'cape' | 'chef';

const TOWER_STYLES: {
  id: TowerCatStyle;
  label: string;
  fur: string;
  patch: string;
  belly: string;
  eye: string;
}[] = [
  { id: 'calico', label: 'Calico', fur: '#FFF1E8', patch: '#FFA300', belly: '#FFCCAA', eye: '#1D2B53' },
  { id: 'void', label: 'Void', fur: '#1D2B53', patch: '#0B1228', belly: '#29ADFF', eye: '#FFA300' },
  { id: 'berry', label: 'Berry', fur: '#FFCCAA', patch: '#FF004D', belly: '#FFF1E8', eye: '#1D2B53' },
  { id: 'matcha', label: 'Matcha', fur: '#008751', patch: '#1D2B53', belly: '#FFF1E8', eye: '#FFF1E8' },
];

const TOWER_COSMETICS: { id: TowerCatCosmetic; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'helmet', label: 'Helmet' },
  { id: 'propeller', label: 'Prop' },
  { id: 'cape', label: 'Cape' },
  { id: 'chef', label: 'Chef' },
];

const BLOCK_COLORS = ['#FF004D', '#FFA300', '#008751', '#29ADFF', '#FFCCAA'] as const;

interface StackBlock {
  x: number;
  width: number;
  y: number;
  color: string;
}

function drawTowerBuilderCat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  styleId: TowerCatStyle,
  cosmetic: TowerCatCosmetic,
  tick: number,
) {
  const style = TOWER_STYLES.find((s) => s.id === styleId) ?? TOWER_STYLES[0];

  // Cape behind cat
  if (cosmetic === 'cape') {
    ctx.fillStyle = '#FF004D';
    ctx.fillRect(x - 14, y - 10, 28, 12);
    ctx.fillStyle = '#FFA300';
    ctx.fillRect(x - 10, y - 10, 20, 2);
  }

  // Ears
  ctx.fillStyle = '#1D2B53';
  ctx.fillRect(x - 11, y - 22, 5, 4);
  ctx.fillRect(x + 6, y - 22, 5, 4);
  ctx.fillStyle = style.patch;
  ctx.fillRect(x - 10, y - 21, 3, 2);
  ctx.fillRect(x + 7, y - 21, 3, 2);

  // Body & Head
  ctx.fillStyle = '#1D2B53';
  ctx.fillRect(x - 12, y - 18, 24, 18);
  ctx.fillStyle = style.fur;
  ctx.fillRect(x - 10, y - 16, 20, 14);

  // Calico / Style patches
  ctx.fillStyle = style.patch;
  ctx.fillRect(x - 10, y - 16, 6, 5);
  ctx.fillRect(x + 4, y - 8, 6, 6);

  // Belly
  ctx.fillStyle = style.belly;
  ctx.fillRect(x - 5, y - 7, 10, 5);

  // Eyes + Nose
  ctx.fillStyle = style.eye;
  ctx.fillRect(x - 6, y - 13, 3, 3);
  ctx.fillRect(x + 3, y - 13, 3, 3);
  ctx.fillStyle = '#FF004D';
  ctx.fillRect(x - 1, y - 10, 2, 2);

  // New Tower Cosmetics
  if (cosmetic === 'helmet') {
    ctx.fillStyle = '#FFA300';
    ctx.fillRect(x - 10, y - 24, 20, 5);
    ctx.fillRect(x - 12, y - 20, 24, 2);
    ctx.fillStyle = '#FFF1E8';
    ctx.fillRect(x - 3, y - 23, 6, 2);
  } else if (cosmetic === 'propeller') {
    ctx.fillStyle = '#29ADFF';
    ctx.fillRect(x - 9, y - 22, 18, 4);
    ctx.fillStyle = '#FF004D';
    ctx.fillRect(x - 5, y - 22, 10, 4);
    ctx.fillStyle = '#1D2B53';
    ctx.fillRect(x - 1, y - 25, 2, 3);
    const bladeW = tick % 2 === 0 ? 14 : 6;
    ctx.fillStyle = '#FFA300';
    ctx.fillRect(x - Math.floor(bladeW / 2), y - 26, bladeW, 2);
  } else if (cosmetic === 'chef') {
    ctx.fillStyle = '#1D2B53';
    ctx.fillRect(x - 9, y - 21, 18, 3);
    ctx.fillStyle = '#FFF1E8';
    ctx.fillRect(x - 8, y - 27, 16, 6);
    ctx.fillRect(x - 10, y - 29, 20, 4);
  }
}

export default function CatTowerGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'gameover'>('ready');
  const [score, setScore] = useState(0);
  const [statusBanner, setStatusBanner] = useState('Tap Drop to stack!');
  const [catStyle, setCatStyle] = useState<TowerCatStyle>(() => {
    const saved = localStorage.getItem(TOWER_STYLE_KEY);
    if (saved === 'calico' || saved === 'void' || saved === 'berry' || saved === 'matcha') {
      return saved;
    }
    return 'calico';
  });
  const [cosmetic, setCosmetic] = useState<TowerCatCosmetic>(() => {
    const saved = localStorage.getItem(TOWER_COSMETIC_KEY);
    if (
      saved === 'none' ||
      saved === 'helmet' ||
      saved === 'propeller' ||
      saved === 'cape' ||
      saved === 'chef'
    ) {
      return saved;
    }
    return 'helmet';
  });
  const [bestScore, setBestScore] = useState<number>(() => {
    const saved = localStorage.getItem(TOWER_BEST_KEY);
    return saved ? Math.max(0, Number.parseInt(saved, 10) || 0) : 0;
  });

  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const styleRef = useRef(catStyle);
  styleRef.current = catStyle;
  const cosmeticRef = useRef(cosmetic);
  cosmeticRef.current = cosmetic;

  const gameRef = useRef({
    stack: [] as StackBlock[],
    mover: { x: 40, width: 120, dir: 1 as 1 | -1, speed: 120, color: '#FF004D' as string },
    cameraY: 0,
    targetCameraY: 0,
    score: 0,
    perfectStreak: 0,
  });

  const spawnNextMover = useCallback((topBlock: StackBlock, level: number) => {
    const g = gameRef.current;
    const speed = Math.min(275, 115 + level * 8);
    g.mover = {
      x: level % 2 === 0 ? 12 : CANVAS_W - topBlock.width - 12,
      width: topBlock.width,
      dir: level % 2 === 0 ? 1 : -1,
      speed,
      color: BLOCK_COLORS[level % BLOCK_COLORS.length],
    };
  }, []);

  function startGame() {
    const baseBlock: StackBlock = {
      x: 90,
      width: 120,
      y: CANVAS_H - 32,
      color: '#1D2B53',
    };
    gameRef.current = {
      stack: [baseBlock],
      mover: { x: 20, width: 120, dir: 1, speed: 115, color: BLOCK_COLORS[0] },
      cameraY: 0,
      targetCameraY: 0,
      score: 0,
      perfectStreak: 0,
    };
    setScore(0);
    setStatusBanner('Tap Drop to stack!');
    setPhase('playing');
    phaseRef.current = 'playing';
  }

  const dropBlock = useCallback(() => {
    if (phaseRef.current !== 'playing') return;

    const g = gameRef.current;
    const prevTop = g.stack[g.stack.length - 1];
    const mover = g.mover;

    const overlapStart = Math.max(prevTop.x, mover.x);
    const overlapEnd = Math.min(prevTop.x + prevTop.width, mover.x + mover.width);
    const overlapWidth = overlapEnd - overlapStart;

    if (overlapWidth <= 4) {
      // Missed completely -> Game Over
      setStatusBanner('Tower Toppled!');
      setPhase('gameover');
      phaseRef.current = 'gameover';
      setBestScore((prev) => {
        const nextBest = Math.max(prev, g.score);
        localStorage.setItem(TOWER_BEST_KEY, String(nextBest));
        return nextBest;
      });
      return;
    }

    const isPerfect = Math.abs(mover.x - prevTop.x) <= 4;
    const finalX = isPerfect ? prevTop.x : overlapStart;
    const finalWidth = isPerfect ? prevTop.width : overlapWidth;

    const placedBlock: StackBlock = {
      x: finalX,
      width: finalWidth,
      y: prevTop.y - BLOCK_H,
      color: mover.color,
    };

    g.stack.push(placedBlock);
    g.perfectStreak = isPerfect ? g.perfectStreak + 1 : 0;
    const points = isPerfect ? 2 : 1;
    g.score += points;
    setScore(g.score);
    setStatusBanner(
      isPerfect ? `PERFECT x${g.perfectStreak}! (+2)` : `Floor ${g.stack.length - 1}`,
    );

    if (g.stack.length > 6) {
      g.targetCameraY = (g.stack.length - 6) * BLOCK_H;
    }

    spawnNextMover(placedBlock, g.stack.length);
  }, [spawnNextMover]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (phaseRef.current !== 'playing') return;
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown') {
        e.preventDefault();
        dropBlock();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dropBlock]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    function render(nowMs: number) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dt = Math.min(0.05, (nowMs - lastTime) / 1000);
      lastTime = nowMs;

      const g = gameRef.current;

      if (phaseRef.current === 'playing') {
        g.mover.x += g.mover.dir * g.mover.speed * dt;
        if (g.mover.x <= 8) {
          g.mover.x = 8;
          g.mover.dir = 1;
        } else if (g.mover.x + g.mover.width >= CANVAS_W - 8) {
          g.mover.x = CANVAS_W - 8 - g.mover.width;
          g.mover.dir = -1;
        }
      }

      g.cameraY += (g.targetCameraY - g.cameraY) * Math.min(1, dt * 8);

      // Draw PICO-8 Sky + Ground
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#FFF1E8';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Subtle background pixel stars
      ctx.fillStyle = '#FFCCAA';
      ctx.fillRect(28, 36, 4, 4);
      ctx.fillRect(250, 58, 4, 4);
      ctx.fillRect(140, 24, 4, 4);

      const camOffset = Math.round(g.cameraY);

      // Ground
      const groundY = CANVAS_H - 12 + camOffset;
      if (groundY < CANVAS_H) {
        ctx.fillStyle = '#FFCCAA';
        ctx.fillRect(0, groundY, CANVAS_W, CANVAS_H - groundY);
        ctx.fillStyle = '#1D2B53';
        ctx.fillRect(0, groundY, CANVAS_W, 3);
      }

      // Placed tower blocks
      for (const blk of g.stack) {
        const by = Math.round(blk.y + camOffset);
        if (by > CANVAS_H + 20 || by + BLOCK_H < -40) continue;
        ctx.fillStyle = '#1D2B53';
        ctx.fillRect(Math.round(blk.x), by, Math.round(blk.width), BLOCK_H);
        ctx.fillStyle = blk.color;
        ctx.fillRect(
          Math.round(blk.x) + 2,
          by + 2,
          Math.max(1, Math.round(blk.width) - 4),
          BLOCK_H - 4,
        );
      }

      // Active sliding block + Tower Cat sitting on top of the stack
      if (g.stack.length > 0) {
        const topBlk = g.stack[g.stack.length - 1];
        const catX = Math.round(topBlk.x + topBlk.width / 2);
        const catY = Math.round(topBlk.y + camOffset);
        const tick = Math.floor(nowMs / 150);
        drawTowerBuilderCat(
          ctx,
          catX,
          catY,
          styleRef.current,
          cosmeticRef.current,
          tick,
        );

        if (phaseRef.current === 'playing') {
          const moverY = Math.round(topBlk.y - BLOCK_H - 42 + camOffset);
          ctx.fillStyle = '#1D2B53';
          ctx.fillRect(
            Math.round(g.mover.x),
            moverY,
            Math.round(g.mover.width),
            BLOCK_H,
          );
          ctx.fillStyle = g.mover.color;
          ctx.fillRect(
            Math.round(g.mover.x) + 2,
            moverY + 2,
            Math.max(1, Math.round(g.mover.width) - 4),
            BLOCK_H - 4,
          );
        }
      }

      rafId = window.requestAnimationFrame(render);
    }

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  function selectStyle(next: TowerCatStyle) {
    setCatStyle(next);
    localStorage.setItem(TOWER_STYLE_KEY, next);
  }

  function selectCosmetic(next: TowerCatCosmetic) {
    setCosmetic(next);
    localStorage.setItem(TOWER_COSMETIC_KEY, next);
  }

  return (
    <div className="pixel-card-peach p-3.5 sm:p-4 space-y-2.5">
      {/* Top HUD */}
      <div className="space-y-1 border-b-2 border-pico-navy pb-2">
        <div className="flex items-center justify-between gap-2">
          <span className="bg-pico-navy text-pico-cream px-2 py-0.5 font-heading text-[8px] uppercase">
            Cat Tower
          </span>
          <div className="flex items-center gap-1.5">
            <span className="bg-pico-cream border-2 border-pico-navy px-2 py-0.5 font-heading text-[9px] text-pico-navy tabular-nums">
              {score}
            </span>
            <span className="font-heading text-[8px] text-pico-gray uppercase tabular-nums">
              Best:{bestScore}
            </span>
          </div>
        </div>
        <p className="font-heading text-[7px] text-pico-navy uppercase truncate">
          {statusBanner}
        </p>
      </div>

      {/* Tower Cat Customizer (Unique New Styles & Cosmetics) */}
      <div className="bg-pico-cream border-2 border-pico-navy p-2 space-y-1.5">
        <div className="flex flex-wrap items-center gap-1">
          <span className="font-heading text-[7px] uppercase text-pico-gray mr-1">
            Style:
          </span>
          {TOWER_STYLES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => selectStyle(s.id)}
              className={`border border-pico-navy px-1.5 py-0.5 font-heading text-[7px] uppercase cursor-pointer ${
                catStyle === s.id
                  ? 'bg-pico-blue text-pico-navy'
                  : 'bg-pico-peach text-pico-navy'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <span className="font-heading text-[7px] uppercase text-pico-gray mr-1">
            Gear:
          </span>
          {TOWER_COSMETICS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => selectCosmetic(c.id)}
              className={`border border-pico-navy px-1.5 py-0.5 font-heading text-[7px] uppercase cursor-pointer ${
                cosmetic === c.id
                  ? 'bg-pico-green text-pico-cream'
                  : 'bg-white text-pico-navy'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Canvas */}
      <div className="relative mx-auto w-full max-w-[300px] border-4 border-pico-navy bg-pico-cream">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onClick={dropBlock}
          className="block w-full h-auto touch-manipulation cursor-pointer"
        />

        {phase !== 'playing' && (
          <div className="absolute inset-0 bg-pico-navy/85 p-4 flex flex-col items-center justify-center text-center gap-3">
            <span className="bg-pico-peach border-2 border-pico-navy px-2 py-0.5 font-heading text-[8px] uppercase text-pico-navy">
              {phase === 'gameover' ? 'Tower Toppled!' : '8-Bit Tower Stacker'}
            </span>
            <p className="text-xs sm:text-sm font-bold text-pico-cream">
              {phase === 'gameover'
                ? `Score: ${score} • Best: ${bestScore}`
                : 'Pick your Tower Cat style & gear above, then tap Drop to stack blocks!'}
            </p>
            <button
              type="button"
              onClick={startGame}
              className="pixel-btn min-h-10 px-4 py-2 bg-pico-green text-pico-cream font-heading text-[10px] uppercase"
            >
              {phase === 'gameover' ? 'Stack Again' : 'Start Stacking'}
            </button>
          </div>
        )}
      </div>

      {/* Drop Button */}
      <div className="max-w-[300px] mx-auto">
        <button
          type="button"
          disabled={phase !== 'playing'}
          onClick={dropBlock}
          className="pixel-btn w-full min-h-11 bg-pico-red text-pico-cream font-heading text-xs uppercase disabled:opacity-50"
        >
          ▼ Drop Block
        </button>
      </div>
    </div>
  );
}
