import { useEffect, useRef, useState } from 'react';
import PixelCat, {
  getSavedCatAccessories,
  getSavedCatVariant,
} from '../PixelCat';

const BEST_SCORE_KEY = 'pico_whack_best_v1';
const MAX_HEARTS = 3;
const GRID_HOLES = Array.from({ length: 9 }, (_, i) => i);

type SpawnKind = 'cat' | 'bomb';

/**
 * 8-bit Angry Cat holding a lit pixel bomb.
 */
function AngryBombCat() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 20"
      shapeRendering="crispEdges"
      role="img"
      aria-label="Angry cat with a bomb"
      className="w-14 h-12 select-none"
    >
      {/* Ears */}
      <rect x="3" y="2" width="3" height="3" fill="#1D2B53" />
      <rect x="4" y="3" width="1" height="1" fill="#FF004D" />
      <rect x="12" y="2" width="3" height="3" fill="#1D2B53" />
      <rect x="13" y="3" width="1" height="1" fill="#FF004D" />

      {/* Angry Cat Head */}
      <rect x="2" y="5" width="14" height="8" fill="#1D2B53" />
      <rect x="3" y="6" width="12" height="6" fill="#5F574F" />
      <rect x="5" y="9" width="8" height="3" fill="#FFCCAA" />

      {/* Furrowed Angry Eyebrows + Red Eyes */}
      <rect x="4" y="6" width="3" height="1" fill="#1D2B53" />
      <rect x="5" y="7" width="2" height="1" fill="#FF004D" />
      <rect x="11" y="6" width="3" height="1" fill="#1D2B53" />
      <rect x="11" y="7" width="2" height="1" fill="#FF004D" />

      {/* Grumpy Frown + Whiskers */}
      <rect x="8" y="9" width="2" height="1" fill="#FF004D" />
      <rect x="7" y="11" width="4" height="1" fill="#1D2B53" />
      <rect x="0" y="8" width="2" height="1" fill="#1D2B53" />
      <rect x="0" y="10" width="2" height="1" fill="#1D2B53" />

      {/* Paws holding Bomb */}
      <rect x="4" y="13" width="10" height="5" fill="#1D2B53" />
      <rect x="5" y="13" width="8" height="4" fill="#5F574F" />

      {/* Lit Pixel Bomb on Right Side */}
      <rect x="19" y="5" width="2" height="2" fill="#FFA300" />
      <rect x="21" y="4" width="2" height="2" fill="#FF004D" />
      <rect x="18" y="7" width="2" height="2" fill="#5F574F" />
      <rect x="15" y="9" width="7" height="7" fill="#1D2B53" />
      <rect x="14" y="10" width="9" height="5" fill="#1D2B53" />
      <rect x="16" y="10" width="2" height="2" fill="#29ADFF" />
    </svg>
  );
}

export default function WhackACatGame() {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'gameover'>('ready');
  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [activeHole, setActiveHole] = useState<number | null>(null);
  const [spawnKind, setSpawnKind] = useState<SpawnKind>('cat');
  const [hitHole, setHitHole] = useState<number | null>(null);
  const [feedbackHole, setFeedbackHole] = useState<{
    hole: number;
    label: string;
  } | null>(null);
  const [bestScore, setBestScore] = useState<number>(() => {
    const saved = localStorage.getItem(BEST_SCORE_KEY);
    return saved ? Math.max(0, Number.parseInt(saved, 10) || 0) : 0;
  });

  const variant = getSavedCatVariant();
  const accessories = getSavedCatAccessories();

  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const scoreRef = useRef(score);
  scoreRef.current = score;
  const heartsRef = useRef(hearts);
  heartsRef.current = hearts;
  const activeHoleRef = useRef(activeHole);
  activeHoleRef.current = activeHole;
  const spawnKindRef = useRef<SpawnKind>(spawnKind);
  spawnKindRef.current = spawnKind;

  const spawnTimerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  function clearAllTimers() {
    if (spawnTimerRef.current !== null) {
      window.clearTimeout(spawnTimerRef.current);
      spawnTimerRef.current = null;
    }
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }
  }

  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  function endGame(finalScore: number) {
    clearAllTimers();
    setActiveHole(null);
    setPhase('gameover');

    setBestScore((prev) => {
      const nextBest = Math.max(prev, finalScore);
      localStorage.setItem(BEST_SCORE_KEY, String(nextBest));
      return nextBest;
    });
  }

  function showHoleFeedback(hole: number, label: string) {
    setFeedbackHole({ hole, label });
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedbackHole(null);
    }, 280);
  }

  function loseOneHeart(holeIndex: number, label = '-1♥') {
    showHoleFeedback(holeIndex, label);

    const nextHearts = heartsRef.current - 1;
    heartsRef.current = nextHearts;
    setHearts(nextHearts);

    if (nextHearts <= 0) {
      endGame(scoreRef.current);
      return true;
    }
    return false;
  }

  function scheduleNextSpawn(currentScore: number) {
    if (phaseRef.current !== 'playing') return;

    // Speed scales up as score climbs
    const visibleMs = Math.max(380, 1180 - currentScore * 32);
    const delayMs = Math.max(180, 520 - currentScore * 14);

    spawnTimerRef.current = window.setTimeout(() => {
      if (phaseRef.current !== 'playing') return;

      const nextHole = Math.floor(Math.random() * GRID_HOLES.length);
      const nextKind: SpawnKind = Math.random() < 0.28 ? 'bomb' : 'cat';

      activeHoleRef.current = nextHole;
      spawnKindRef.current = nextKind;
      setActiveHole(nextHole);
      setSpawnKind(nextKind);

      hideTimerRef.current = window.setTimeout(() => {
        if (phaseRef.current !== 'playing') return;
        if (activeHoleRef.current === nextHole) {
          const missedKind = spawnKindRef.current;
          activeHoleRef.current = null;
          setActiveHole(null);

          if (missedKind === 'bomb') {
            // Safely avoided the angry bomb cat!
            scheduleNextSpawn(scoreRef.current);
          } else {
            const gameOver = loseOneHeart(nextHole, '-1♥');
            if (!gameOver) {
              scheduleNextSpawn(scoreRef.current);
            }
          }
        }
      }, visibleMs);
    }, delayMs);
  }

  function startGame() {
    clearAllTimers();
    scoreRef.current = 0;
    heartsRef.current = MAX_HEARTS;
    activeHoleRef.current = null;
    spawnKindRef.current = 'cat';
    setScore(0);
    setHearts(MAX_HEARTS);
    setActiveHole(null);
    setSpawnKind('cat');
    setHitHole(null);
    setFeedbackHole(null);
    setPhase('playing');
    phaseRef.current = 'playing';
    scheduleNextSpawn(0);
  }

  function handleHoleTap(holeIndex: number) {
    if (phaseRef.current !== 'playing') return;

    if (activeHoleRef.current === holeIndex) {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      const tappedKind = spawnKindRef.current;
      activeHoleRef.current = null;
      setActiveHole(null);

      if (tappedKind === 'bomb') {
        // Whacked an angry bomb cat -> BOOM! -1 heart
        const gameOver = loseOneHeart(holeIndex, 'BOOM!');
        if (!gameOver) {
          scheduleNextSpawn(scoreRef.current);
        }
        return;
      }

      // Successful cat whack!
      const nextScore = scoreRef.current + 1;
      scoreRef.current = nextScore;
      setScore(nextScore);
      setHitHole(holeIndex);

      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      feedbackTimerRef.current = window.setTimeout(() => {
        setHitHole(null);
      }, 200);

      scheduleNextSpawn(nextScore);
    } else {
      // Tapped an empty hole -> -1 heart
      loseOneHeart(holeIndex, '-1♥');
    }
  }

  const speedLevel = Math.min(10, Math.floor(score / 4) + 1);

  return (
    <div className="pixel-card-peach p-3.5 sm:p-4 space-y-3">
      {/* Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-pico-navy pb-2">
        <div className="flex items-center gap-2">
          <span className="bg-pico-navy text-pico-cream px-2 py-0.5 font-heading text-[8px] uppercase">
            Whack-a-Cat
          </span>
          <span className="bg-pico-blue border border-pico-navy text-pico-navy px-1.5 py-0.5 font-heading text-[8px] uppercase">
            SPD LV.{speedLevel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1" aria-label={`${hearts} hearts left`}>
            {Array.from({ length: MAX_HEARTS }, (_, idx) => (
              <span
                key={idx}
                className={`inline-flex items-center justify-center w-6 h-6 border-2 border-pico-navy font-heading text-[10px] ${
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

      {/* 3x3 Arcade Burrow Grid */}
      <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto">
        {GRID_HOLES.map((holeIdx) => {
          const hasSpawn = activeHole === holeIdx;
          const isBomb = hasSpawn && spawnKind === 'bomb';
          const isHit = hitHole === holeIdx;
          const isMiss = feedbackHole?.hole === holeIdx;

          return (
            <button
              key={holeIdx}
              type="button"
              disabled={phase !== 'playing'}
              onClick={() => handleHoleTap(holeIdx)}
              aria-label={
                isBomb
                  ? 'Angry bomb cat! Do not tap!'
                  : hasSpawn
                    ? 'Whack cat!'
                    : `Empty hole ${holeIdx + 1}`
              }
              className={`pixel-btn h-20 sm:h-24 flex flex-col items-center justify-center overflow-hidden ${
                isHit
                  ? 'bg-pico-green text-pico-cream'
                  : isMiss
                    ? 'bg-pico-red text-pico-cream'
                    : isBomb
                      ? 'bg-pico-orange/35'
                      : hasSpawn
                        ? 'bg-pico-cream'
                        : 'bg-pico-navy/15'
              }`}
            >
              {hasSpawn ? (
                <div className="scale-90 pointer-events-none">
                  {isBomb ? (
                    <AngryBombCat />
                  ) : (
                    <PixelCat
                      mood="neutral"
                      size="sm"
                      variant={variant}
                      accessories={accessories}
                    />
                  )}
                </div>
              ) : isHit ? (
                <span className="font-heading text-[9px] uppercase">+1!</span>
              ) : isMiss ? (
                <span className="font-heading text-[9px] uppercase">
                  {feedbackHole.label}
                </span>
              ) : (
                <span className="w-8 h-2.5 bg-pico-navy/35 border border-pico-navy/50" />
              )}
            </button>
          );
        })}
      </div>

      {/* Start / Game Over Controls */}
      {phase !== 'playing' && (
        <div className="bg-pico-cream border-2 border-pico-navy p-3 text-center space-y-2">
          <p className="font-heading text-[9px] uppercase text-pico-navy leading-relaxed">
            {phase === 'gameover'
              ? `Game Over! Score: ${score} (Best: ${bestScore})`
              : 'Tap the cat before it hides! Avoid the Angry Bomb Cat! (3 ♥)'}
          </p>
          <button
            type="button"
            onClick={startGame}
            className="pixel-btn min-h-10 px-5 py-2 bg-pico-red text-pico-cream font-heading text-[10px] uppercase"
          >
            {phase === 'gameover' ? 'Play Again' : 'Start Game'}
          </button>
        </div>
      )}
    </div>
  );
}
