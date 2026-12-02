import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { RotateCcw, Trophy, Coins, ShoppingBag, Home } from 'lucide-react';
import { PlayerStats } from '../types/game';

interface GameOverModalProps {
  stats: PlayerStats;
  onRestart: () => void;
  onOpenShop: () => void;
  onReturnTitle: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  stats,
  onRestart,
  onOpenShop,
  onReturnTitle,
}) => {
  const isNewHighScore = stats.score >= stats.highScore && stats.score > 0;

  useEffect(() => {
    if (isNewHighScore) {
      // Confetti celebration!
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#ff9933', '#ffffff', '#138808', '#ffd700'],
      });
    }
  }, [isNewHighScore]);

  return (
    <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-30 select-none animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-gradient-to-b from-slate-900 to-slate-950 border border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-black/80 flex flex-col items-center text-center">
        {/* Comic Caught Banner */}
        <div className="inline-block px-4 py-1 rounded-full bg-red-600/30 border border-red-500/50 text-red-300 font-game font-bold text-sm uppercase tracking-wider mb-2">
          Caught on Tracks!
        </div>

        <h2 className="text-3xl sm:text-4xl font-black font-game text-white tracking-wider mb-1">
          PAKDE GAYE!
        </h2>
        <div className="w-full flex flex-col gap-1.5 mb-5 text-xs sm:text-sm">
          <p className="text-sky-300 bg-sky-950/50 border border-sky-500/30 rounded-xl px-3 py-1.5">
            <span className="font-bold text-sky-400">Rahul ji:</span> &ldquo;Khatam, Tata, Bye-bye! Pakad liya!&rdquo;
          </p>
          <p className="text-amber-300 bg-orange-950/40 border border-orange-500/30 rounded-xl px-3 py-1.5">
            <span className="font-bold text-orange-400">Modi ji:</span> &ldquo;Mitron, agli baar double speed se bhagenge!&rdquo;
          </p>
        </div>

        {/* Score & High Score Box */}
        <div className="w-full bg-slate-900/90 border border-slate-800 rounded-2xl p-4 mb-4 flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <span className="text-slate-400 font-game uppercase tracking-wider text-sm">
              Final Score
            </span>
            <span className="text-3xl font-black font-game text-amber-300 tabular-nums">
              {stats.score.toLocaleString()}
            </span>
          </div>

          <div className="h-px bg-slate-800 w-full" />

          <div className="flex justify-between items-center text-sm font-semibold">
            <div className="flex items-center gap-2 text-slate-300">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>All-Time Best</span>
            </div>
            <span className="tabular-nums text-white font-game text-lg">
              {stats.highScore.toLocaleString()}
            </span>
          </div>

          <div className="flex justify-between items-center text-sm font-semibold">
            <div className="flex items-center gap-2 text-slate-300">
              <Coins className="w-4 h-4 text-amber-400" />
              <span>Coins Collected</span>
            </div>
            <span className="tabular-nums text-amber-400 font-game text-lg">
              +{stats.coins.toLocaleString()}
            </span>
          </div>

          <div className="flex justify-between items-center text-sm font-semibold">
            <span className="text-slate-400">Distance</span>
            <span className="tabular-nums text-slate-200 font-mono">
              {Math.floor(stats.distance)} meters
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={onRestart}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-game font-extrabold text-xl tracking-wider uppercase transition active:scale-95 shadow-lg shadow-amber-900/40 flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-6 h-6 fill-slate-950" />
            <span>PLAY AGAIN</span>
          </button>

          <div className="grid grid-cols-2 gap-3 w-full">
            <button
              onClick={onOpenShop}
              className="py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-game font-bold tracking-wide flex items-center justify-center gap-2 transition active:scale-95"
            >
              <ShoppingBag className="w-4 h-4 text-amber-400" />
              <span>GARAGE</span>
            </button>

            <button
              onClick={onReturnTitle}
              className="py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white font-game font-bold tracking-wide flex items-center justify-center gap-2 transition active:scale-95"
            >
              <Home className="w-4 h-4" />
              <span>TITLE</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
