import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import {
  getSavedCatAccessories,
  getSavedCatVariant,
  type CatAccessory,
  type CatVariant,
} from '../PixelCat';

const FISH_BEST_KEY = 'pico_fish_best_v1';
const CANVAS_W = 300;
const CANVAS_H = 320;
const MAX_HEARTS = 3;

const CAT_COLORS: Record<CatVariant, { fur: string; stripe: string; chest: string }> = {
  gray: { fur: '#7E7872', stripe: '#5F574F', chest: '#C2C3C7' },
  ginger: { fur: '#FFA300', stripe: '#D95700', chest: '#FFCCAA' },
  tuxedo: { fur: '#2B3654', stripe: '#1D2B53', chest: '#FFF1E8' },
  cream: { fur: '#FFF1E8', stripe: '#5F574F', chest: '#FFCCAA' },
};

type FallingKind = 'fish' | 'goldfish' | 'bomb';

interface FallingItem {
  id: number;
  x: number;
  y: number;
  speed: number;
  kind: FallingKind;
}

interface CatchPopup {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

function drawCatcherCat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  variant: CatVariant,
  accessories: CatAccessory[],
) {
  const colors = CAT_COLORS[variant] ?? CAT_COLORS.gray;

  // Ears
  ctx.fillStyle = '#1D2B53';
  ctx.fillRect(x - 13, y - 18, 6, 5);
  ctx.fillRect(x + 7, y - 18, 6, 5);
  ctx.fillStyle = '#FF004D';
  ctx.fillRect(x - 11, y - 16, 2, 2);
  ctx.fillRect(x + 9, y - 16, 2, 2);

  // Head & Body
  ctx.fillStyle = '#1D2B53';
  ctx.fillRect(x - 15, y - 14, 30, 26);
  ctx.fillStyle = colors.fur;
  ctx.fillRect(x - 13, y - 12, 26, 22);
  ctx.fillStyle = colors.chest;
  ctx.fillRect(x - 7, y - 2, 14, 12);

  // Eyes + Nose
  ctx.fillStyle = '#1D2B53';
  ctx.fillRect(x - 8, y - 8, 3, 3);
  ctx.fillRect(x + 5, y - 8, 3, 3);
  ctx.fillStyle = '#FFF1E8';
  ctx.fillRect(x - 8, y - 8, 1, 1);
  ctx.fillRect(x + 5, y - 8, 1, 1);
  ctx.fillStyle = '#FF004D';
  ctx.fillRect(x - 2, y - 4, 4, 2);

  // Simple equipped accent (shades/santa/crown/scarf)
  if (accessories.includes('shades')) {
    ctx.fillStyle = '#1D2B53';
    ctx.fillRect(x - 11, y - 9, 22, 4);
    ctx.fillStyle = '#29ADFF';
    ctx.fillRect(x - 9, y - 8, 4, 2);
    ctx.fillRect(x + 5, y - 8, 4, 2);
  }
  if (accessories.includes('crown')) {
    ctx.fillStyle = '#FFA300';
    ctx.fillRect(x - 6, y - 19, 12, 4);
    ctx.fillRect(x - 1, y - 22, 2, 3);
  }
  if (accessories.includes('santa')) {
    ctx.fillStyle = '#FFF1E8';
    ctx.fillRect(x - 11, y - 16, 22, 3);
    ctx.fillStyle = '#FF004D';
    ctx.fillRect(x - 8, y - 21, 16, 5);
    ctx.fillStyle = '#FFF1E8';
    ctx.fillRect(x + 8, y - 21, 4, 4);
  }
  if (accessories.includes('scarf')) {
    ctx.fillStyle = '#29ADFF';
    ctx.fillRect(x - 13, y + 1, 26, 4);
  }
}

export default function FishCatchGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'gameover'>('ready');
  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [bestScore, setBestScore] = useState<number>(() => {
    const saved = localStorage.getItem(FISH_BEST_KEY);
    return saved ? Math.max(0, Number.parseInt(saved, 10) || 0) : 0;
  });

  const variant = getSavedCatVariant();
  const accessories = getSavedCatAccessories();
  const variantRef = useRef(variant);
  variantRef.current = variant;
  const accessoriesRef = useRef(accessories);
  accessoriesRef.current = accessories;

  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const gameRef = useRef({
    catX: CANVAS_W / 2,
    moveDir: 0 as -1 | 0 | 1,
    score: 0,
    hearts: MAX_HEARTS,
    spawnCooldown: 0.45,
    nextId: 1,
    items: [] as FallingItem[],
    popups: [] as CatchPopup[],
  });

  const stepCat = useCallback((dir: -1 | 1) => {
    if (phaseRef.current !== 'playing') return;
    gameRef.current.catX = Math.min(
      CANVAS_W - 22,
      Math.max(22, gameRef.current.catX + dir * 28),
    );
  }, []);

  function startGame() {
    gameRef.current = {
      catX: CANVAS_W / 2,
      moveDir: 0,
      score: 0,
      hearts: MAX_HEARTS,
      spawnCooldown: 0.45,
      nextId: 1,
      items: [],
      popups: [],
    };
    setScore(0);
    setHearts(MAX_HEARTS);
    setPhase('playing');
    phaseRef.current = 'playing';
  }

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (phaseRef.current !== 'playing') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        gameRef.current.moveDir = -1;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        gameRef.current.moveDir = 1;
      }
    }
    function handleKeyUp(e: KeyboardEvent) {
      if (
        e.key === 'ArrowLeft' ||
        e.key === 'a' ||
        e.key === 'A' ||
        e.key === 'ArrowRight' ||
        e.key === 'd' ||
        e.key === 'D'
      ) {
        gameRef.current.moveDir = 0;
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    function pushPopup(x: number, y: number, text: string, color: string) {
      const g = gameRef.current;
      g.popups.push({ id: g.nextId++, x, y, text, color, life: 0.65 });
    }

    function render(nowMs: number) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dt = Math.min(0.05, (nowMs - lastTime) / 1000);
      lastTime = nowMs;

      const g = gameRef.current;
      const catY = CANVAS_H - 34;

      if (phaseRef.current === 'playing') {
        if (g.moveDir !== 0) {
          g.catX = Math.min(
            CANVAS_W - 22,
            Math.max(22, g.catX + g.moveDir * 220 * dt),
          );
        }

        g.spawnCooldown -= dt;
        if (g.spawnCooldown <= 0) {
          const roll = Math.random();
          const kind: FallingKind =
            roll < 0.28 ? 'bomb' : roll < 0.44 ? 'goldfish' : 'fish';
          const baseSpeed = 105 + g.score * 2.4;
          g.items.push({
            id: g.nextId++,
            x: 20 + Math.random() * (CANVAS_W - 40),
            y: -16,
            speed: Math.min(275, baseSpeed + Math.random() * 35),
            kind,
          });
          g.spawnCooldown = Math.max(0.26, 0.72 - g.score * 0.008);
        }

        const remaining: FallingItem[] = [];
        for (const item of g.items) {
          item.y += item.speed * dt;
          const caught =
            Math.abs(item.x - g.catX) < 22 && Math.abs(item.y - catY) < 18;

          if (caught) {
            if (item.kind === 'bomb') {
              g.hearts -= 1;
              setHearts(g.hearts);
              pushPopup(g.catX, catY - 22, 'BOOM!', '#FF004D');
              if (g.hearts <= 0) {
                setPhase('gameover');
                phaseRef.current = 'gameover';
                setBestScore((prev) => {
                  const nextBest = Math.max(prev, g.score);
                  localStorage.setItem(FISH_BEST_KEY, String(nextBest));
                  return nextBest;
                });
              }
            } else {
              const pts = item.kind === 'goldfish' ? 5 : 1;
              g.score += pts;
              setScore(g.score);
              pushPopup(
                item.x,
                catY - 22,
                `+${pts}`,
                item.kind === 'goldfish' ? '#FFA300' : '#008751',
              );
            }
            continue;
          }

          if (item.y < CANVAS_H + 20) {
            remaining.push(item);
          }
        }
        g.items = remaining;

        for (const p of g.popups) {
          p.y -= dt * 34;
          p.life -= dt;
        }
        g.popups = g.popups.filter((p) => p.life > 0);
      }

      // Draw PICO-8 background & floor
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#FFF1E8';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.fillStyle = '#FFCCAA';
      ctx.fillRect(0, CANVAS_H - 18, CANVAS_W, 18);
      ctx.fillStyle = '#1D2B53';
      ctx.fillRect(0, CANVAS_H - 20, CANVAS_W, 3);

      // Draw falling fish & bombs
      for (const item of g.items) {
        const ix = Math.round(item.x);
        const iy = Math.round(item.y);
        if (item.kind === 'bomb') {
          ctx.fillStyle = '#FFA300';
          ctx.fillRect(ix + 2, iy - 11, 3, 3);
          ctx.fillStyle = '#1D2B53';
          ctx.fillRect(ix - 7, iy - 7, 14, 14);
          ctx.fillStyle = '#FF004D';
          ctx.fillRect(ix - 3, iy - 3, 4, 4);
        } else {
          const bodyColor = item.kind === 'goldfish' ? '#FFA300' : '#29ADFF';
          ctx.fillStyle = '#1D2B53';
          ctx.fillRect(ix - 9, iy - 6, 16, 12);
          ctx.fillStyle = bodyColor;
          ctx.fillRect(ix - 7, iy - 4, 12, 8);
          ctx.fillRect(ix + 5, iy - 5, 4, 10);
          ctx.fillStyle = '#FFF1E8';
          ctx.fillRect(ix - 5, iy - 2, 2, 2);
        }
      }

      drawCatcherCat(
        ctx,
        Math.round(g.catX),
        catY,
        variantRef.current,
        accessoriesRef.current,
      );

      for (const p of g.popups) {
        ctx.fillStyle = '#1D2B53';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(p.text, Math.round(p.x) + 1, Math.round(p.y) + 1);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, Math.round(p.x), Math.round(p.y));
      }

      rafId = window.requestAnimationFrame(render);
    }

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  function moveToTouch(e: TouchEvent<HTMLCanvasElement>) {
    if (phaseRef.current !== 'playing') return;
    const canvas = canvasRef.current;
    const touch = e.touches[0];
    if (!canvas || !touch) return;
    const rect = canvas.getBoundingClientRect();
    const relX = ((touch.clientX - rect.left) / rect.width) * CANVAS_W;
    gameRef.current.catX = Math.min(CANVAS_W - 22, Math.max(22, relX));
  }

  const speedLevel = Math.min(10, Math.floor(score / 8) + 1);

  return (
    <div className="pixel-card-peach p-3.5 sm:p-4 space-y-2.5">
      {/* Top HUD */}
      <div className="space-y-1.5 border-b-2 border-pico-navy pb-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="bg-pico-navy text-pico-cream px-2 py-0.5 font-heading text-[8px] uppercase">
              Fish Catch
            </span>
            <span className="bg-pico-blue border border-pico-navy text-pico-navy px-1.5 py-0.5 font-heading text-[7px] uppercase">
              LV.{speedLevel}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-0.5" aria-label={`${hearts} hearts left`}>
              {Array.from({ length: MAX_HEARTS }, (_, idx) => (
                <span
                  key={idx}
                  className={`inline-flex items-center justify-center w-5 h-5 border-2 border-pico-navy font-heading text-[9px] ${
                    idx < hearts
                      ? 'bg-pico-red text-pico-cream'
                      : 'bg-pico-cream text-pico-gray/40'
                  }`}
                >
                  ♥
                </span>
              ))}
            </div>
            <span className="bg-pico-cream border-2 border-pico-navy px-2 py-0.5 font-heading text-[9px] text-pico-navy tabular-nums">
              {score}
            </span>
            <span className="font-heading text-[8px] text-pico-gray uppercase tabular-nums">
              Best:{bestScore}
            </span>
          </div>
        </div>
      </div>

      {/* Canvas */}
      <div className="relative mx-auto w-full max-w-[300px] border-4 border-pico-navy bg-pico-cream">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onTouchStart={(e) => {
            e.stopPropagation();
            moveToTouch(e);
          }}
          onTouchMove={(e) => {
            e.stopPropagation();
            moveToTouch(e);
          }}
          className="block w-full h-auto touch-none"
        />

        {phase !== 'playing' && (
          <div className="absolute inset-0 bg-pico-navy/85 p-4 flex flex-col items-center justify-center text-center gap-3">
            <span className="bg-pico-peach border-2 border-pico-navy px-2 py-0.5 font-heading text-[8px] uppercase text-pico-navy">
              {phase === 'gameover' ? 'Game Over!' : 'Catch Fish, Dodge Bombs'}
            </span>
            <p className="text-xs sm:text-sm font-bold text-pico-cream">
              {phase === 'gameover'
                ? `Score: ${score} • Best: ${bestScore}`
                : 'Drag on screen or tap Left/Right to catch +1 Blue Fish & +5 Gold Fish. Avoid Bombs!'}
            </p>
            <button
              type="button"
              onClick={startGame}
              className="pixel-btn min-h-10 px-4 py-2 bg-pico-green text-pico-cream font-heading text-[10px] uppercase"
            >
              {phase === 'gameover' ? 'Play Again' : 'Start Catching'}
            </button>
          </div>
        )}
      </div>

      {/* Left / Right Controls */}
      <div className="grid grid-cols-2 gap-2 max-w-[300px] mx-auto">
        <button
          type="button"
          onPointerDown={() => {
            gameRef.current.moveDir = -1;
          }}
          onPointerUp={() => {
            gameRef.current.moveDir = 0;
          }}
          onPointerLeave={() => {
            gameRef.current.moveDir = 0;
          }}
          onClick={() => stepCat(-1)}
          className="pixel-btn min-h-11 bg-pico-cream text-pico-navy font-heading text-xs uppercase"
        >
          ◀ Left
        </button>
        <button
          type="button"
          onPointerDown={() => {
            gameRef.current.moveDir = 1;
          }}
          onPointerUp={() => {
            gameRef.current.moveDir = 0;
          }}
          onPointerLeave={() => {
            gameRef.current.moveDir = 0;
          }}
          onClick={() => stepCat(1)}
          className="pixel-btn min-h-11 bg-pico-cream text-pico-navy font-heading text-xs uppercase"
        >
          Right ▶
        </button>
      </div>
    </div>
  );
}
