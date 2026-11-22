import { useState } from 'react';
import WhackACatGame from '../components/games/WhackACatGame';
import CatRunnerGame from '../components/games/CatRunnerGame';
import FishCatchGame from '../components/games/FishCatchGame';
import CatTowerGame from '../components/games/CatTowerGame';

type GameId = 'whack' | 'runner' | 'fish' | 'tower';

export default function GamesPage() {
  const [selectedGame, setSelectedGame] = useState<GameId | null>(null);

  if (selectedGame !== null) {
    return (
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setSelectedGame(null)}
          className="pixel-btn min-h-9 px-3 py-1.5 bg-pico-cream text-pico-navy font-heading text-[8px] sm:text-[9px] uppercase"
        >
          ← Back to Games
        </button>
        {selectedGame === 'whack' && <WhackACatGame />}
        {selectedGame === 'runner' && <CatRunnerGame />}
        {selectedGame === 'fish' && <FishCatchGame />}
        {selectedGame === 'tower' && <CatTowerGame />}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Arcade Header */}
      <section className="pixel-card p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-block bg-pico-peach border-2 border-pico-navy px-1.5 py-0.5 font-heading text-[8px] uppercase text-pico-navy mb-1">
            8-Bit Break Arcade
          </span>
          <h2 className="font-heading text-xs sm:text-sm text-pico-navy uppercase">
            Select A Game
          </h2>
        </div>

        <span className="bg-pico-navy text-pico-cream px-2 py-0.5 font-heading text-[8px] uppercase">
          4 Playable • 1 Soon
        </span>
      </section>

      {/* Game Selection Cartridges */}
      <div className="space-y-3">
        <article className="pixel-card-peach p-4 flex items-center justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="bg-pico-red text-pico-cream border border-pico-navy px-1.5 py-0.5 font-heading text-[7px] uppercase">
                Arcade
              </span>
              <span className="bg-pico-cream border border-pico-navy px-1.5 py-0.5 font-heading text-[7px] text-pico-navy uppercase">
                3 ♥ • Bomb Cat
              </span>
            </div>
            <h3 className="font-heading text-xs sm:text-sm text-pico-navy uppercase">
              Whack-a-Cat
            </h3>
            <p className="text-xs sm:text-sm text-pico-navy/85">
              Tap popping cats as they speed up—avoid the Angry Bomb Cat!
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSelectedGame('whack')}
            className="pixel-btn min-h-11 px-4 py-2 bg-pico-red text-pico-cream font-heading text-[9px] uppercase shrink-0"
          >
            Play
          </button>
        </article>

        <article className="pixel-card-peach p-4 flex items-center justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="bg-pico-blue text-pico-navy border border-pico-navy px-1.5 py-0.5 font-heading text-[7px] uppercase">
                Runner
              </span>
              <span className="bg-pico-cream border border-pico-navy px-1.5 py-0.5 font-heading text-[7px] text-pico-navy uppercase">
                Cat vs Dog Cop
              </span>
            </div>
            <h3 className="font-heading text-xs sm:text-sm text-pico-navy uppercase">
              Cat Dash
            </h3>
            <p className="text-xs sm:text-sm text-pico-navy/85">
              3-lane dash with Magnet, Shield &amp; Boost! Outrun the Dog Cop.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSelectedGame('runner')}
            className="pixel-btn min-h-11 px-4 py-2 bg-pico-green text-pico-cream font-heading text-[9px] uppercase shrink-0"
          >
            Play
          </button>
        </article>

        <article className="pixel-card-peach p-4 flex items-center justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="bg-pico-orange text-pico-navy border border-pico-navy px-1.5 py-0.5 font-heading text-[7px] uppercase">
                Catcher
              </span>
              <span className="bg-pico-cream border border-pico-navy px-1.5 py-0.5 font-heading text-[7px] text-pico-navy uppercase">
                3 ♥ • Dodge Bombs
              </span>
            </div>
            <h3 className="font-heading text-xs sm:text-sm text-pico-navy uppercase">
              Fish Catch
            </h3>
            <p className="text-xs sm:text-sm text-pico-navy/85">
              Slide left &amp; right to catch Blue &amp; Gold Fish while dodging bombs!
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSelectedGame('fish')}
            className="pixel-btn min-h-11 px-4 py-2 bg-pico-blue text-pico-navy font-heading text-[9px] uppercase shrink-0"
          >
            Play
          </button>
        </article>

        <article className="pixel-card-peach p-4 flex items-center justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="bg-pico-green text-pico-cream border border-pico-navy px-1.5 py-0.5 font-heading text-[7px] uppercase">
                Stacker
              </span>
              <span className="bg-pico-cream border border-pico-navy px-1.5 py-0.5 font-heading text-[7px] text-pico-navy uppercase">
                New Tower Cat
              </span>
            </div>
            <h3 className="font-heading text-xs sm:text-sm text-pico-navy uppercase">
              Cat Tower
            </h3>
            <p className="text-xs sm:text-sm text-pico-navy/85">
              Customize a new Builder Cat (Calico/Void/Berry/Matcha + new gear) &amp; stack high!
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSelectedGame('tower')}
            className="pixel-btn min-h-11 px-4 py-2 bg-pico-orange text-pico-navy font-heading text-[9px] uppercase shrink-0"
          >
            Play
          </button>
        </article>

        {/* Future-Proofing Coming Soon Cartridge */}
        <article className="pixel-card p-4 flex items-center justify-between gap-3 opacity-85">
          <div className="min-w-0 space-y-1">
            <span className="inline-block bg-pico-blue border border-pico-navy px-1.5 py-0.5 font-heading text-[7px] uppercase text-pico-navy">
              Coming Soon
            </span>
            <h3 className="font-heading text-xs sm:text-sm text-pico-navy uppercase">
              More Games Soon...
            </h3>
          </div>

          <div className="w-12 h-11 shrink-0 bg-pico-navy text-pico-cream border-2 border-pico-navy flex items-center justify-center font-heading text-sm">
            ?
          </div>
        </article>
      </div>
    </div>
  );
}
