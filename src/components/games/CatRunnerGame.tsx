import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import {
  getSavedCatAccessories,
  getSavedCatVariant,
  type CatAccessory,
  type CatVariant,
} from '../PixelCat';

const RUNNER_BEST_KEY = 'pico_runner_best_v1';
const CANVAS_W = 300;
const CANVAS_H = 340;
const LANE_CENTERS = [60, 150, 240] as const;

const CAT_COLORS: Record<CatVariant, { fur: string; stripe: string; chest: string }> = {
  gray: { fur: '#7E7872', stripe: '#5F574F', chest: '#C2C3C7' },
  ginger: { fur: '#FFA300', stripe: '#D95700', chest: '#FFCCAA' },
  tuxedo: { fur: '#2B3654', stripe: '#1D2B53', chest: '#FFF1E8' },
  cream: { fur: '#FFF1E8', stripe: '#5F574F', chest: '#FFCCAA' },
};

type ObjectKind = 'barrier' | 'train' | 'coin' | 'magnet' | 'shield' | 'boost';

interface TrackObject {
  id: number;
  lane: 0 | 1 | 2;
  x: number;
  y: number;
  kind: ObjectKind;
  collected?: boolean;
}

interface FloatingPopup {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

function drawRunnerCosmetics(
  ctx: CanvasRenderingContext2D,
  x: number,
  drawY: number,
  accessories: CatAccessory[],
) {
  const has = (id: CatAccessory) => accessories.includes(id);

  if (has('wings')) {
    ctx.fillStyle = '#FFF1E8';
    ctx.fillRect(x - 19, drawY - 4, 6, 8);
    ctx.fillRect(x + 13, drawY - 4, 6, 8);
    ctx.fillStyle = '#29ADFF';
    ctx.fillRect(x - 17, drawY, 4, 5);
    ctx.fillRect(x + 13, drawY, 4, 5);
  }
  if (has('scarf')) {
    ctx.fillStyle = '#29ADFF';
    ctx.fillRect(x - 11, drawY + 1, 22, 4);
    ctx.fillStyle = '#FFF1E8';
    ctx.fillRect(x - 7, drawY + 1, 4, 4);
    ctx.fillRect(x + 3, drawY + 1, 4, 4);
  }
  if (has('wreath')) {
    ctx.fillStyle = '#008751';
    ctx.fillRect(x - 10, drawY + 1, 20, 4);
    ctx.fillStyle = '#FF004D';
    ctx.fillRect(x - 7, drawY + 2, 3, 2);
    ctx.fillRect(x + 4, drawY + 2, 3, 2);
  }
  if (has('bell')) {
    ctx.fillStyle = '#FF004D';
    ctx.fillRect(x - 9, drawY + 1, 18, 2);
    ctx.fillStyle = '#FFA300';
    ctx.fillRect(x - 2, drawY + 3, 4, 4);
  }
  if (has('ribbon')) {
    ctx.fillStyle = '#FF004D';
    ctx.fillRect(x - 6, drawY + 1, 4, 4);
    ctx.fillRect(x + 2, drawY + 1, 4, 4);
    ctx.fillStyle = '#FFA300';
    ctx.fillRect(x - 2, drawY + 2, 4, 2);
  }
  if (has('shades')) {
    ctx.fillStyle = '#1D2B53';
    ctx.fillRect(x - 11, drawY - 11, 22, 4);
    ctx.fillStyle = '#29ADFF';
    ctx.fillRect(x - 8, drawY - 10, 4, 2);
    ctx.fillRect(x + 4, drawY - 10, 4, 2);
  }
  if (has('monocle')) {
    ctx.fillStyle = '#FFA300';
    ctx.fillRect(x + 4, drawY - 11, 6, 5);
    ctx.fillStyle = '#29ADFF';
    ctx.fillRect(x + 5, drawY - 10, 4, 3);
  }
  if (has('headphones')) {
    ctx.fillStyle = '#1D2B53';
    ctx.fillRect(x - 12, drawY - 19, 24, 2);
    ctx.fillStyle = '#FF004D';
    ctx.fillRect(x - 15, drawY - 14, 3, 7);
    ctx.fillRect(x + 12, drawY - 14, 3, 7);
  }
  if (has('crown')) {
    ctx.fillStyle = '#FFA300';
    ctx.fillRect(x - 6, drawY - 19, 12, 4);
    ctx.fillRect(x - 6, drawY - 21, 2, 2);
    ctx.fillRect(x - 1, drawY - 22, 2, 3);
    ctx.fillRect(x + 4, drawY - 21, 2, 2);
  }
  if (has('santa')) {
    ctx.fillStyle = '#FFF1E8';
    ctx.fillRect(x - 10, drawY - 17, 20, 3);
    ctx.fillStyle = '#FF004D';
    ctx.fillRect(x - 8, drawY - 21, 16, 4);
    ctx.fillRect(x - 4, drawY - 24, 10, 3);
    ctx.fillStyle = '#FFF1E8';
    ctx.fillRect(x + 6, drawY - 24, 4, 4);
  }
  if (has('wizard')) {
    ctx.fillStyle = '#1D2B53';
    ctx.fillRect(x - 12, drawY - 16, 24, 2);
    ctx.fillStyle = '#29ADFF';
    ctx.fillRect(x - 7, drawY - 21, 14, 5);
    ctx.fillRect(x - 3, drawY - 25, 6, 4);
    ctx.fillStyle = '#FFA300';
    ctx.fillRect(x - 7, drawY - 18, 14, 2);
  }
  if (has('beret')) {
    ctx.fillStyle = '#FF004D';
    ctx.fillRect(x - 8, drawY - 19, 16, 4);
    ctx.fillStyle = '#1D2B53';
    ctx.fillRect(x - 1, drawY - 21, 2, 2);
  }
  if (has('antlers')) {
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(x - 10, drawY - 23, 2, 6);
    ctx.fillRect(x - 13, drawY - 25, 3, 2);
    ctx.fillRect(x + 8, drawY - 23, 2, 6);
    ctx.fillRect(x + 10, drawY - 25, 3, 2);
  }
  if (has('sprout')) {
    ctx.fillStyle = '#008751';
    ctx.fillRect(x - 1, drawY - 22, 2, 5);
    ctx.fillRect(x - 5, drawY - 24, 4, 3);
    ctx.fillRect(x + 1, drawY - 23, 4, 2);
  }
  if (has('halo')) {
    ctx.fillStyle = '#FFA300';
    ctx.fillRect(x - 8, drawY - 24, 16, 2);
    ctx.fillStyle = '#FFF1E8';
    ctx.fillRect(x - 6, drawY - 23, 12, 1);
  }
}

function drawPixelCatRunner(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  jumpOffset: number,
  strideFrame: number,
  variant: CatVariant,
  accessories: CatAccessory[],
  hasShield: boolean,
  isBoosting: boolean,
) {
  const colors = CAT_COLORS[variant] ?? CAT_COLORS.gray;
  const drawY = Math.round(y - jumpOffset);

  // Boost trail
  if (isBoosting) {
    ctx.fillStyle = strideFrame % 2 === 0 ? '#008751' : '#29ADFF';
    ctx.fillRect(x - 10, drawY + 12, 6, 12);
    ctx.fillRect(x + 4, drawY + 12, 6, 12);
  }

  // Shadow on track
  ctx.fillStyle = 'rgba(29, 43, 83, 0.35)';
  ctx.fillRect(x - 12, y + 14, 24, 5);

  // Ears
  ctx.fillStyle = '#1D2B53';
  ctx.fillRect(x - 11, drawY - 18, 6, 5);
  ctx.fillRect(x + 5, drawY - 18, 6, 5);
  ctx.fillStyle = '#FF004D';
  ctx.fillRect(x - 9, drawY - 16, 2, 2);
  ctx.fillRect(x + 7, drawY - 16, 2, 2);

  // Head + Body
  ctx.fillStyle = '#1D2B53';
  ctx.fillRect(x - 13, drawY - 14, 26, 26);
  ctx.fillStyle = colors.fur;
  ctx.fillRect(x - 11, drawY - 12, 22, 22);
  ctx.fillStyle = colors.chest;
  ctx.fillRect(x - 6, drawY + 2, 12, 8);

  // Tail wagging
  const tailShift = strideFrame % 2 === 0 ? -3 : 3;
  ctx.fillStyle = colors.stripe;
  ctx.fillRect(x + tailShift - 2, drawY + 10, 4, 6);

  // Back-of-head stripe
  ctx.fillStyle = colors.stripe;
  ctx.fillRect(x - 2, drawY - 12, 4, 6);

  // Running paws
  ctx.fillStyle = '#1D2B53';
  if (strideFrame % 2 === 0) {
    ctx.fillRect(x - 10, drawY + 11, 6, 4);
    ctx.fillRect(x + 4, drawY + 9, 6, 4);
  } else {
    ctx.fillRect(x - 10, drawY + 9, 6, 4);
    ctx.fillRect(x + 4, drawY + 11, 6, 4);
  }

  drawRunnerCosmetics(ctx, x, drawY, accessories);

  // Shield pixel frame
  if (hasShield) {
    ctx.strokeStyle = '#FFA300';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 18, drawY - 22, 36, 38);
  }
}

function drawDogCop(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  strideFrame: number,
  sirenTick: number,
  isClose: boolean,
) {
  ctx.fillStyle = 'rgba(29, 43, 83, 0.35)';
  ctx.fillRect(x - 14, y + 14, 28, 5);

  // Floppy dog ears
  ctx.fillStyle = '#5F574F';
  ctx.fillRect(x - 15, y - 10, 4, 9);
  ctx.fillRect(x + 11, y - 10, 4, 9);

  // Dog cop body & brown fur
  ctx.fillStyle = '#1D2B53';
  ctx.fillRect(x - 13, y - 14, 26, 28);
  ctx.fillStyle = '#AB5236';
  ctx.fillRect(x - 11, y - 12, 22, 16);

  // Blue Police Uniform + Gold Badge
  ctx.fillStyle = '#29ADFF';
  ctx.fillRect(x - 11, y + 2, 22, 10);
  ctx.fillStyle = '#FFA300';
  ctx.fillRect(x + 4, y + 4, 4, 4);

  // Police Cap with flashing Red/Blue siren pixel
  ctx.fillStyle = '#1D2B53';
  ctx.fillRect(x - 12, y - 20, 24, 7);
  ctx.fillStyle = '#29ADFF';
  ctx.fillRect(x - 10, y - 18, 20, 4);
  ctx.fillStyle = sirenTick % 2 === 0 ? '#FF004D' : '#29ADFF';
  ctx.fillRect(x - 3, y - 22, 6, 3);

  // Angry eyes + snout
  ctx.fillStyle = '#FFF1E8';
  ctx.fillRect(x - 7, y - 9, 4, 3);
  ctx.fillRect(x + 3, y - 9, 4, 3);
  ctx.fillStyle = '#1D2B53';
  ctx.fillRect(x - 6, y - 9, 2, 2);
  ctx.fillRect(x + 4, y - 9, 2, 2);
  ctx.fillRect(x - 2, y - 5, 4, 3);

  // Exclamation alert when close behind
  if (isClose) {
    ctx.fillStyle = '#FF004D';
    ctx.fillRect(x + 16, y - 22, 4, 9);
    ctx.fillRect(x + 16, y - 11, 4, 3);
  }

  // Running paws
  ctx.fillStyle = '#1D2B53';
  if (strideFrame % 2 === 0) {
    ctx.fillRect(x - 10, y + 12, 6, 4);
    ctx.fillRect(x + 4, y + 10, 6, 4);
  } else {
    ctx.fillRect(x - 10, y + 10, 6, 4);
    ctx.fillRect(x + 4, y + 12, 6, 4);
  }
}

export default function CatRunnerGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'gameover'>('ready');
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [copWarning, setCopWarning] = useState(false);
  const [activePowers, setActivePowers] = useState<{
    shield: boolean;
    magnetSec: number;
    boostSec: number;
  }>({ shield: false, magnetSec: 0, boostSec: 0 });
  const [bestScore, setBestScore] = useState<number>(() => {
    const saved = localStorage.getItem(RUNNER_BEST_KEY);
    return saved ? Math.max(0, Number.parseInt(saved, 10) || 0) : 0;
  });

  const variant = getSavedCatVariant();
  const accessories = getSavedCatAccessories();
  const variantRef = useRef(variant);
  variantRef.current = variant;
  const accessoriesRef = useRef(accessories);
  accessoriesRef.current = accessories;

  const gameRef = useRef({
    lane: 1 as 0 | 1 | 2,
    visualX: LANE_CENTERS[1] as number,
    jumpTimer: 0,
    copGap: 2,
    copRecoverTimer: 0,
    scoreAcc: 0,
    bonusScore: 0,
    coins: 0,
    speed: 145,
    roadOffset: 0,
    spawnCooldown: 0.55,
    nextObjId: 1,
    objects: [] as TrackObject[],
    popups: [] as FloatingPopup[],
    invulnTimer: 0,
    shield: false,
    magnetTimer: 0,
    boostTimer: 0,
  });

  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const moveLane = useCallback((dir: -1 | 1) => {
    if (phaseRef.current !== 'playing') return;
    const next = Math.min(2, Math.max(0, gameRef.current.lane + dir)) as 0 | 1 | 2;
    gameRef.current.lane = next;
  }, []);

  const triggerJump = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    if (gameRef.current.jumpTimer <= 0) {
      gameRef.current.jumpTimer = 0.56;
    }
  }, []);

  function startGame() {
    gameRef.current = {
      lane: 1,
      visualX: LANE_CENTERS[1],
      jumpTimer: 0,
      copGap: 2,
      copRecoverTimer: 0,
      scoreAcc: 0,
      bonusScore: 0,
      coins: 0,
      speed: 145,
      roadOffset: 0,
      spawnCooldown: 0.55,
      nextObjId: 1,
      objects: [],
      popups: [],
      invulnTimer: 0,
      shield: false,
      magnetTimer: 0,
      boostTimer: 0,
    };
    setScore(0);
    setCoins(0);
    setCopWarning(false);
    setActivePowers({ shield: false, magnetSec: 0, boostSec: 0 });
    setPhase('playing');
    phaseRef.current = 'playing';
  }

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (phaseRef.current !== 'playing') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        moveLane(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        moveLane(1);
      } else if (
        e.key === 'ArrowUp' ||
        e.key === ' ' ||
        e.key === 'w' ||
        e.key === 'W'
      ) {
        e.preventDefault();
        triggerJump();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [moveLane, triggerJump]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    function pushPopup(x: number, y: number, text: string, color: string) {
      const g = gameRef.current;
      g.popups.push({
        id: g.nextObjId++,
        x,
        y,
        text,
        color,
        life: 0.75,
      });
    }

    function spawnWave() {
      const g = gameRef.current;
      const lanes: (0 | 1 | 2)[] = [0, 1, 2];
      const openLane = lanes[Math.floor(Math.random() * 3)];
      const pattern = Math.random();

      if (pattern < 0.36) {
        // 1 or 2 trains, guaranteed open lane + coin line
        const blockedLanes = lanes.filter((l) => l !== openLane);
        const trainCount = Math.random() < 0.55 ? 2 : 1;
        for (let i = 0; i < trainCount; i++) {
          const lane = blockedLanes[i];
          g.objects.push({
            id: g.nextObjId++,
            lane,
            x: LANE_CENTERS[lane],
            y: -36,
            kind: 'train',
          });
        }
        g.objects.push({
          id: g.nextObjId++,
          lane: openLane,
          x: LANE_CENTERS[openLane],
          y: -26,
          kind: 'coin',
        });
      } else if (pattern < 0.72) {
        // Jumpable barrier + coin reward right behind it
        const bLane = lanes[Math.floor(Math.random() * 3)];
        g.objects.push({
          id: g.nextObjId++,
          lane: bLane,
          x: LANE_CENTERS[bLane],
          y: -24,
          kind: 'barrier',
        });
        g.objects.push({
          id: g.nextObjId++,
          lane: bLane,
          x: LANE_CENTERS[bLane],
          y: -52,
          kind: 'coin',
        });
      } else {
        // 3-coin dash line
        for (let i = 0; i < 3; i++) {
          g.objects.push({
            id: g.nextObjId++,
            lane: openLane,
            x: LANE_CENTERS[openLane],
            y: -24 - i * 28,
            kind: 'coin',
          });
        }
      }

      // ~14% chance to spawn a power-up in the open lane
      if (Math.random() < 0.14) {
        const powerKinds: ObjectKind[] = ['magnet', 'shield', 'boost'];
        const pKind = powerKinds[Math.floor(Math.random() * powerKinds.length)];
        g.objects.push({
          id: g.nextObjId++,
          lane: openLane,
          x: LANE_CENTERS[openLane],
          y: -86,
          kind: pKind,
        });
      }
    }

    function renderScene(nowMs: number) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dt = Math.min(0.05, (nowMs - lastTime) / 1000);
      lastTime = nowMs;

      const g = gameRef.current;

      if (phaseRef.current === 'playing') {
        const baseSpeed = Math.min(300, 145 + g.scoreAcc * 0.42);
        g.speed = g.boostTimer > 0 ? baseSpeed * 1.45 : baseSpeed;
        g.roadOffset = (g.roadOffset + g.speed * dt) % 36;
        g.scoreAcc += dt * (g.boostTimer > 0 ? 15 : 10);

        if (g.jumpTimer > 0) g.jumpTimer = Math.max(0, g.jumpTimer - dt);
        if (g.invulnTimer > 0) g.invulnTimer = Math.max(0, g.invulnTimer - dt);
        if (g.magnetTimer > 0) g.magnetTimer = Math.max(0, g.magnetTimer - dt);
        if (g.boostTimer > 0) g.boostTimer = Math.max(0, g.boostTimer - dt);

        if (g.copGap === 1) {
          g.copRecoverTimer += dt;
          if (g.copRecoverTimer >= 6) {
            g.copGap = 2;
            g.copRecoverTimer = 0;
            setCopWarning(false);
          }
        }

        // Smooth lane glide
        const targetX = LANE_CENTERS[g.lane];
        g.visualX += (targetX - g.visualX) * Math.min(1, dt * 18);

        g.spawnCooldown -= dt;
        if (g.spawnCooldown <= 0) {
          spawnWave();
          g.spawnCooldown = Math.max(0.42, 0.96 - g.scoreAcc * 0.0011);
        }

        const catY = 248;
        const isJumping = g.jumpTimer > 0.06;

        for (const obj of g.objects) {
          obj.y += g.speed * dt;
          if (obj.collected) continue;

          // Magnet pulls nearby coins into cat's position
          if (g.magnetTimer > 0 && obj.kind === 'coin' && Math.abs(obj.y - catY) < 120) {
            obj.x += (g.visualX - obj.x) * Math.min(1, dt * 11);
            obj.y += (catY - obj.y) * Math.min(1, dt * 8);
          }

          const hitX = Math.abs(obj.x - g.visualX) < 24;
          const hitY = Math.abs(obj.y - catY) < 20;

          if (hitX && hitY) {
            if (obj.kind === 'coin') {
              obj.collected = true;
              g.coins += 1;
              g.bonusScore += 5;
              setCoins(g.coins);
              pushPopup(obj.x, catY - 22, '+5', '#FFA300');
            } else if (obj.kind === 'magnet') {
              obj.collected = true;
              g.magnetTimer = 6;
              pushPopup(obj.x, catY - 22, 'MAGNET!', '#29ADFF');
            } else if (obj.kind === 'shield') {
              obj.collected = true;
              g.shield = true;
              pushPopup(obj.x, catY - 22, 'SHIELD!', '#FFA300');
            } else if (obj.kind === 'boost') {
              obj.collected = true;
              g.boostTimer = 3.5;
              pushPopup(obj.x, catY - 22, 'BOOST!', '#008751');
            } else if (g.boostTimer > 0) {
              // Catnip Boost smashes right through obstacles!
              obj.collected = true;
              g.bonusScore += 3;
              pushPopup(obj.x, catY - 22, '+3 SMASH!', '#008751');
            } else if (obj.kind === 'barrier' && isJumping) {
              // Cleared barrier by jumping!
            } else if (g.invulnTimer <= 0) {
              obj.collected = true;
              if (g.shield) {
                g.shield = false;
                g.invulnTimer = 0.8;
                pushPopup(g.visualX, catY - 24, 'SAVED!', '#FFA300');
              } else if (obj.kind === 'train' || g.copGap <= 1) {
                g.copGap = 0;
                const finalTotal = Math.floor(g.scoreAcc) + g.bonusScore;
                setScore(finalTotal);
                setPhase('gameover');
                phaseRef.current = 'gameover';
                setBestScore((prev) => {
                  const nextBest = Math.max(prev, finalTotal);
                  localStorage.setItem(RUNNER_BEST_KEY, String(nextBest));
                  return nextBest;
                });
                break;
              } else {
                g.copGap = 1;
                g.copRecoverTimer = 0;
                g.invulnTimer = 0.8;
                setCopWarning(true);
                pushPopup(g.visualX, catY - 24, 'CLOSE CALL!', '#FF004D');
              }
            }
          }
        }

        g.objects = g.objects.filter((o) => !o.collected && o.y < CANVAS_H + 40);
        for (const p of g.popups) {
          p.y -= dt * 34;
          p.life -= dt;
        }
        g.popups = g.popups.filter((p) => p.life > 0);

        setScore(Math.floor(g.scoreAcc) + g.bonusScore);
        setActivePowers({
          shield: g.shield,
          magnetSec: Math.ceil(g.magnetTimer),
          boostSec: Math.ceil(g.boostTimer),
        });
      }

      // --- DRAW 8-BIT TRACK & SCENERY ---
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#FFF1E8';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Railroad sleepers under each lane
      ctx.fillStyle = '#E6D6CA';
      for (let y = -36 + g.roadOffset; y < CANVAS_H; y += 36) {
        const ry = Math.floor(y);
        ctx.fillRect(36, ry, 48, 5);
        ctx.fillRect(126, ry, 48, 5);
        ctx.fillRect(216, ry, 48, 5);
      }

      // Side Peach Rails + Scrolling Sidewalk Posts/Bushes
      ctx.fillStyle = '#FFCCAA';
      ctx.fillRect(0, 0, 18, CANVAS_H);
      ctx.fillRect(CANVAS_W - 18, 0, 18, CANVAS_H);
      ctx.fillStyle = '#1D2B53';
      ctx.fillRect(17, 0, 3, CANVAS_H);
      ctx.fillRect(CANVAS_W - 20, 0, 3, CANVAS_H);

      for (let y = -36 + g.roadOffset; y < CANVAS_H; y += 72) {
        const py = Math.floor(y);
        ctx.fillStyle = '#008751';
        ctx.fillRect(4, py, 10, 10);
        ctx.fillRect(CANVAS_W - 14, py + 36, 10, 10);
      }

      // Dashed Lane Dividers
      ctx.fillStyle = '#5F574F';
      for (let y = -36 + g.roadOffset; y < CANVAS_H; y += 36) {
        ctx.fillRect(104, Math.floor(y), 3, 18);
        ctx.fillRect(194, Math.floor(y), 3, 18);
      }

      // High-speed streaks
      if (g.speed > 205 || g.boostTimer > 0) {
        ctx.fillStyle = g.boostTimer > 0 ? 'rgba(0,135,81,0.22)' : 'rgba(41,173,255,0.2)';
        const streakShift = Math.floor((nowMs * 0.4) % 80);
        ctx.fillRect(30, streakShift, 2, 24);
        ctx.fillRect(268, (streakShift + 40) % 80, 2, 24);
      }

      // Draw scrolling objects
      for (const obj of g.objects) {
        const ox = Math.round(obj.x);
        const oy = Math.round(obj.y);
        if (obj.kind === 'coin') {
          ctx.fillStyle = '#1D2B53';
          ctx.fillRect(ox - 8, oy - 8, 16, 16);
          ctx.fillStyle = '#FFA300';
          ctx.fillRect(ox - 6, oy - 6, 12, 12);
          ctx.fillStyle = '#FFF1E8';
          ctx.fillRect(ox - 2, oy - 3, 4, 6);
        } else if (obj.kind === 'magnet' || obj.kind === 'shield' || obj.kind === 'boost') {
          const boxColor =
            obj.kind === 'magnet'
              ? '#29ADFF'
              : obj.kind === 'shield'
                ? '#FFA300'
                : '#008751';
          const letter = obj.kind === 'magnet' ? 'M' : obj.kind === 'shield' ? 'S' : 'B';
          ctx.fillStyle = '#1D2B53';
          ctx.fillRect(ox - 10, oy - 10, 20, 20);
          ctx.fillStyle = boxColor;
          ctx.fillRect(ox - 8, oy - 8, 16, 16);
          ctx.fillStyle = '#FFF1E8';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(letter, ox, oy + 1);
        } else if (obj.kind === 'barrier') {
          ctx.fillStyle = '#1D2B53';
          ctx.fillRect(ox - 24, oy - 9, 48, 18);
          ctx.fillStyle = '#FF004D';
          ctx.fillRect(ox - 22, oy - 7, 44, 14);
          ctx.fillStyle = '#FFF1E8';
          ctx.fillRect(ox - 16, oy - 7, 8, 14);
          ctx.fillRect(ox + 8, oy - 7, 8, 14);
        } else {
          ctx.fillStyle = '#1D2B53';
          ctx.fillRect(ox - 24, oy - 24, 48, 44);
          ctx.fillStyle = '#29ADFF';
          ctx.fillRect(ox - 20, oy - 20, 40, 14);
          ctx.fillStyle = '#FFF1E8';
          ctx.fillRect(ox - 16, oy + 2, 10, 8);
          ctx.fillRect(ox + 6, oy + 2, 10, 8);
        }
      }

      const strideFrame = Math.floor(nowMs / (g.boostTimer > 0 ? 85 : 130));
      const sirenTick = Math.floor(nowMs / 180);
      const jumpProgress = g.jumpTimer > 0 ? g.jumpTimer / 0.56 : 0;
      const jumpArc = Math.sin(jumpProgress * Math.PI) * 28;

      if (g.invulnTimer <= 0 || Math.floor(nowMs / 80) % 2 === 0) {
        drawPixelCatRunner(
          ctx,
          Math.round(g.visualX),
          248,
          jumpArc,
          strideFrame,
          variantRef.current,
          accessoriesRef.current,
          g.shield,
          g.boostTimer > 0,
        );
      }

      const copY = g.copGap === 0 ? 276 : g.copGap === 1 ? 294 : 316;
      drawDogCop(
        ctx,
        Math.round(g.visualX),
        copY,
        strideFrame,
        sirenTick,
        g.copGap === 1,
      );

      // Draw floating pixel popups
      for (const p of g.popups) {
        ctx.fillStyle = '#1D2B53';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(p.text, Math.round(p.x) + 1, Math.round(p.y) + 1);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, Math.round(p.x), Math.round(p.y));
      }

      rafId = window.requestAnimationFrame(renderScene);
    }

    rafId = window.requestAnimationFrame(renderScene);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  function handleTouchStart(e: TouchEvent<HTMLCanvasElement>) {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  }

  function handleTouchEnd(e: TouchEvent<HTMLCanvasElement>) {
    const start = touchStartRef.current;
    const t = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !t) return;

    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 18 && Math.abs(dy) < 18) {
      triggerJump();
      return;
    }
    if (Math.abs(dx) > Math.abs(dy)) {
      moveLane(dx > 0 ? 1 : -1);
    } else if (dy < -18) {
      triggerJump();
    }
  }

  return (
    <div className="pixel-card-peach p-3.5 sm:p-4 space-y-2.5">
      {/* Top HUD (Fixed 2-row height so picking up Boost/Shield/Magnet or Cop Close never shifts the canvas) */}
      <div className="space-y-1.5 border-b-2 border-pico-navy pb-2">
        <div className="flex items-center justify-between gap-2">
          <span className="bg-pico-navy text-pico-cream px-2 py-0.5 font-heading text-[8px] uppercase shrink-0">
            Cat Dash
          </span>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="bg-pico-orange border-2 border-pico-navy px-1.5 py-0.5 font-heading text-[8px] text-pico-navy tabular-nums">
              ● {coins}
            </span>
            <span className="bg-pico-cream border-2 border-pico-navy px-2 py-0.5 font-heading text-[9px] text-pico-navy tabular-nums">
              {score}
            </span>
            <span className="font-heading text-[8px] text-pico-gray uppercase tabular-nums">
              Best:{bestScore}
            </span>
          </div>
        </div>

        {/* Fixed-height power-up & cop-warning strip */}
        <div className="h-6 flex items-center gap-1.5 overflow-hidden">
          {copWarning && phase === 'playing' && (
            <span className="bg-pico-red text-pico-cream border border-pico-navy px-1.5 py-0.5 font-heading text-[7px] uppercase shrink-0">
              Cop Close!
            </span>
          )}
          {activePowers.shield && (
            <span className="bg-pico-orange border border-pico-navy text-pico-navy px-1.5 py-0.5 font-heading text-[7px] uppercase shrink-0">
              Shield
            </span>
          )}
          {activePowers.magnetSec > 0 && (
            <span className="bg-pico-blue border border-pico-navy text-pico-navy px-1.5 py-0.5 font-heading text-[7px] uppercase shrink-0 tabular-nums">
              Mag {activePowers.magnetSec}s
            </span>
          )}
          {activePowers.boostSec > 0 && (
            <span className="bg-pico-green border border-pico-navy text-pico-cream px-1.5 py-0.5 font-heading text-[7px] uppercase shrink-0 tabular-nums">
              Boost {activePowers.boostSec}s
            </span>
          )}
          {!copWarning &&
            !activePowers.shield &&
            activePowers.magnetSec === 0 &&
            activePowers.boostSec === 0 && (
              <span className="font-heading text-[7px] text-pico-gray uppercase truncate">
                {phase === 'playing'
                  ? 'Swipe or tap controls to dodge'
                  : '8-Bit Endless Runner'}
              </span>
            )}
        </div>
      </div>

      {/* Canvas Viewport */}
      <div className="relative mx-auto w-full max-w-[300px] border-4 border-pico-navy bg-pico-cream">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onTouchStart={(e) => {
            e.stopPropagation();
            handleTouchStart(e);
          }}
          onTouchMove={(e) => {
            e.stopPropagation();
          }}
          onTouchEnd={(e) => {
            e.stopPropagation();
            handleTouchEnd(e);
          }}
          className="block w-full h-auto touch-none"
        />

        {phase !== 'playing' && (
          <div className="absolute inset-0 bg-pico-navy/85 p-4 flex flex-col items-center justify-center text-center gap-3">
            <span className="bg-pico-peach border-2 border-pico-navy px-2 py-0.5 font-heading text-[8px] uppercase text-pico-navy">
              {phase === 'gameover' ? 'Busted by Dog Cop!' : 'Cat vs Dog Cop'}
            </span>
            <p className="text-xs sm:text-sm font-bold text-pico-cream">
              {phase === 'gameover'
                ? `Score: ${score} • Coins: ${coins} • Best: ${bestScore}`
                : 'Dodge trains, jump barriers, grab Magnet / Shield / Boost & outrun the Dog Cop!'}
            </p>
            <button
              type="button"
              onClick={startGame}
              className="pixel-btn min-h-10 px-4 py-2 bg-pico-green text-pico-cream font-heading text-[10px] uppercase"
            >
              {phase === 'gameover' ? 'Run Again' : 'Start Run'}
            </button>
          </div>
        )}
      </div>

      {/* Touch / Click Arcade Controls */}
      <div className="grid grid-cols-3 gap-2 max-w-[300px] mx-auto">
        <button
          type="button"
          onClick={() => moveLane(-1)}
          className="pixel-btn min-h-11 bg-pico-cream text-pico-navy font-heading text-xs uppercase"
        >
          ◀ Left
        </button>
        <button
          type="button"
          onClick={triggerJump}
          className="pixel-btn min-h-11 bg-pico-blue text-pico-navy font-heading text-[9px] uppercase"
        >
          ▲ Jump
        </button>
        <button
          type="button"
          onClick={() => moveLane(1)}
          className="pixel-btn min-h-11 bg-pico-cream text-pico-navy font-heading text-xs uppercase"
        >
          Right ▶
        </button>
      </div>
    </div>
  );
}
