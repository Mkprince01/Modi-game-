import React from 'react';
import { Volume2, VolumeX, ShoppingBag, Trophy, Coins, Play, HelpCircle } from 'lucide-react';
import { PlayerStats } from '../types/game';
import { soundManager } from '../audio/soundManager';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  stats: PlayerStats;
  isMuted: boolean;
  onToggleMute: () => void;
  onStartGame: () => void;
  onOpenShop: () => void;
  onOpenHelp: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  stats,
  isMuted,
  onToggleMute,
  onStartGame,
  onOpenShop,
  onOpenHelp,
}) => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 sm:p-6 z-20">
      {/* Top Bar with Banked Stats & Audio */}
      <header className="flex justify-between items-center gap-2 w-full max-w-5xl mx-auto pointer-events-auto">
        <div className="flex items-center gap-2 sm:gap-3 bg-slate-900/85 border border-amber-500/35 rounded-2xl px-3 py-1.5 sm:px-4 sm:py-2 shadow-lg">
          <div className="flex items-center gap-1.5 text-amber-400 font-game font-bold text-sm sm:text-lg">
            <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />
            <span className="hidden sm:inline text-slate-400 text-xs tracking-wider uppercase">Best</span>
            <span className="tabular-nums text-white text-base sm:text-xl">
              {stats.highScore.toLocaleString()}
            </span>
          </div>
          <div className="h-4 w-px bg-slate-700" />
          <div className="flex items-center gap-1.5 text-amber-400 font-game font-bold text-sm sm:text-lg">
            <Coins className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />
            <span className="tabular-nums text-amber-300 text-base sm:text-xl">
              {stats.totalCoins.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <PWAInstallButton />

          <button
            type="button"
            onClick={onOpenHelp}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-slate-900/85 border border-slate-700/70 flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800 transition active:scale-95 shadow-lg"
            title="How to Play"
            aria-label="How to play"
          >
            <HelpCircle className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onOpenShop}
            className="h-10 sm:h-11 px-3 sm:px-4 rounded-2xl bg-amber-600/95 hover:bg-amber-500 border border-amber-400/50 flex items-center gap-1.5 sm:gap-2 text-white font-game font-bold text-sm sm:text-base tracking-wide transition active:scale-95 shadow-lg"
            title="Shop & Hoverboards"
          >
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>GARAGE</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-slate-900/85 border border-slate-700/70 flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800 transition active:scale-95 shadow-lg"
            title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
            aria-label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {isMuted ? <VolumeX className="w-5 h-5 text-red-400" /> : <Volume2 className="w-5 h-5 text-amber-400" />}
          </button>
        </div>
      </header>

      {/* Hero Title Lockup - Positioned cleanly above characters */}
      <div className="flex flex-col items-center justify-start mt-2 sm:mt-4 pointer-events-none text-center select-none">
        <div className="relative mb-1">
          <svg className="w-72 sm:w-96 md:w-[460px] h-auto drop-shadow-[0_6px_14px_rgba(0,0,0,0.85)]" viewBox="0 0 500 120">
            <defs>
              <linearGradient id="saffronGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ff9933" />
                <stop offset="50%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#138808" />
              </linearGradient>
              <linearGradient id="goldText" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fffbeb" />
                <stop offset="40%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#b45309" />
              </linearGradient>
            </defs>
            <text
              x="250"
              y="56"
              textAnchor="middle"
              fill="#78350f"
              fontSize="52"
              fontWeight="900"
              fontFamily="Rajdhani, sans-serif"
              letterSpacing="6"
            >
              SUBWAY SAFAR
            </text>
            <text
              x="250"
              y="52"
              textAnchor="middle"
              fill="url(#goldText)"
              fontSize="52"
              fontWeight="900"
              fontFamily="Rajdhani, sans-serif"
              letterSpacing="6"
            >
              SUBWAY SAFAR
            </text>
            <text
              x="250"
              y="98"
              textAnchor="middle"
              fill="url(#saffronGrad)"
              fontSize="26"
              fontWeight="800"
              fontFamily="Rajdhani, sans-serif"
              letterSpacing="3"
            >
              MODI RUN : VANDE BHARAT EXPRESS
            </text>
          </svg>
        </div>

        <p className="text-amber-200 text-xs sm:text-sm font-medium tracking-wide bg-slate-950/75 px-3.5 py-1 rounded-full border border-amber-500/30">
          Modi ji on the run · Rahul ji in hot pursuit!
        </p>
      </div>

      {/* Bottom CTA & Controls Hint */}
      <footer className="flex flex-col items-center gap-3 w-full max-w-lg mx-auto mt-auto pointer-events-auto pb-2 sm:pb-0">
        <button
          type="button"
          onClick={() => {
            soundManager.playJump();
            onStartGame();
          }}
          className="group relative w-full sm:w-80 py-3.5 sm:py-4 px-8 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 hover:from-amber-400 hover:via-orange-400 hover:to-amber-400 text-slate-950 font-game font-extrabold text-xl sm:text-2xl tracking-widest uppercase transition-all duration-200 active:scale-95 shadow-[0_0_30px_rgba(245,158,11,0.55)] flex items-center justify-center gap-3 border-2 border-amber-200/50"
        >
          <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-slate-950 transition-transform group-hover:scale-110" />
          <span>START RUN</span>
        </button>

        <div className="text-slate-300 text-[11px] sm:text-sm font-mono tracking-wide text-center bg-slate-950/80 py-1.5 px-3.5 rounded-xl border border-slate-800">
          <span className="sm:hidden">
            <span className="text-amber-400 font-semibold">Swipe</span> Move/Jump/Slide ·{' '}
            <span className="text-amber-400 font-semibold">Double Tap</span> Board
          </span>
          <span className="hidden sm:inline">
            <span className="text-amber-400 font-semibold">A / D or ◄ ►</span> Lanes ·{' '}
            <span className="text-amber-400 font-semibold">W / ▲</span> Jump ·{' '}
            <span className="text-amber-400 font-semibold">S / ▼</span> Slide ·{' '}
            <span className="text-amber-400 font-semibold">Space</span> Board
          </span>
        </div>
      </footer>
    </div>
  );
};
