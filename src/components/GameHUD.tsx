import React from 'react';
import {
  Pause,
  Volume2,
  VolumeX,
  Shield,
  Zap,
  Magnet,
  Rocket,
  Footprints,
  Flame,
} from 'lucide-react';
import { PlayerStats, PowerupState } from '../types/game';

interface GameHUDProps {
  stats: PlayerStats;
  activePowerups: PowerupState[];
  isMuted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onActivateHoverboard: () => void;
  onActivateChaiBoost: () => void;
  onActivateVikasMagnet: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  stats,
  activePowerups,
  isMuted,
  onToggleMute,
  onPause,
  onActivateHoverboard,
  onActivateChaiBoost,
  onActivateVikasMagnet,
}) => {
  const isChaserClose = stats.chaserDistance < 45;

  const stopTouch = (e: React.TouchEvent | React.PointerEvent) => {
    e.stopPropagation();
  };

  const chaiPct = stats.powers.chaiReady
    ? 100
    : Math.max(0, 100 - (stats.powers.chaiCooldown / stats.powers.chaiMaxCooldown) * 100);
  const magnetPct = stats.powers.magnetReady
    ? 100
    : Math.max(0, 100 - (stats.powers.magnetCooldown / stats.powers.magnetMaxCooldown) * 100);

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-3 sm:p-6 z-20 select-none">
      {/* Top Perimeter Cluster - Responsive for narrow mobile screens */}
      <header className="flex flex-col gap-2 w-full">
        <div className="flex justify-between items-start gap-2 w-full">
          {/* Left: Score & Multiplier */}
          <div
            className="flex flex-col gap-0.5 bg-slate-950/85 border border-amber-500/35 rounded-2xl px-3 py-1.5 sm:px-4 sm:py-2.5 shadow-xl pointer-events-auto"
            onTouchStart={stopTouch}
            onPointerDown={stopTouch}
          >
            <div className="flex items-baseline gap-1.5 sm:gap-2">
              <span className="text-slate-400 text-[10px] sm:text-xs font-game uppercase tracking-wider">
                Score
              </span>
              <span className="text-2xl sm:text-4xl font-black font-game tabular-nums text-white tracking-wider">
                {stats.score.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold">
              <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 px-1.5 py-0.5 rounded font-mono">
                x{stats.multiplier}
              </span>
              <span className="text-slate-400 font-mono">
                <span className="tabular-nums text-slate-200">{Math.floor(stats.distance)}</span>m
              </span>
            </div>
          </div>

          {/* Desktop Center: Rahul Gandhi Chaser Proximity Gauge */}
          <div className="hidden sm:flex flex-col items-center bg-slate-950/85 border border-slate-700/70 rounded-2xl px-5 py-2 shadow-xl pointer-events-auto">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-game font-bold uppercase tracking-wider text-slate-300">
                Rahul Chaser Meter
              </span>
              {isChaserClose && (
                <span className="bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded uppercase">
                  Close!
                </span>
              )}
            </div>

            <div className="w-44 h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700 p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isChaserClose
                    ? 'bg-gradient-to-r from-red-600 to-rose-400'
                    : 'bg-gradient-to-r from-emerald-500 to-amber-400'
                }`}
                style={{ width: `${Math.max(5, stats.chaserDistance)}%` }}
              />
            </div>
          </div>

          {/* Right: Coins, Pause & Audio */}
          <div
            className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto"
            onTouchStart={stopTouch}
            onPointerDown={stopTouch}
          >
            <div className="flex items-center gap-1.5 bg-slate-950/85 border border-amber-500/35 rounded-2xl px-2.5 py-1.5 sm:px-3.5 sm:py-2 shadow-xl">
              <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 border border-amber-200 flex items-center justify-center text-slate-950 font-bold text-[10px] sm:text-xs">
                ₹
              </div>
              <span className="text-lg sm:text-2xl font-black font-game tabular-nums text-amber-300">
                {stats.coins.toLocaleString()}
              </span>
            </div>

            <button
              type="button"
              onClick={onPause}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-slate-950/85 border border-slate-700 flex items-center justify-center text-slate-200 hover:text-white hover:bg-slate-800 transition active:scale-95 shadow-lg"
              title="Pause Game (P or Esc)"
              aria-label="Pause game"
            >
              <Pause className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-slate-950/85 border border-slate-700 flex items-center justify-center text-slate-200 hover:text-white hover:bg-slate-800 transition active:scale-95 shadow-lg"
              title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
              aria-label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-red-400" />
              ) : (
                <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Compact Chaser Meter Row */}
        <div className="sm:hidden flex items-center justify-center w-full">
          <div className="flex items-center gap-2 bg-slate-950/85 border border-slate-700/70 rounded-xl px-3 py-1 shadow-lg">
            <span className="text-[10px] font-game font-bold uppercase tracking-wider text-slate-300">
              Rahul Distance
            </span>
            <div className="w-28 h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isChaserClose
                    ? 'bg-gradient-to-r from-red-600 to-rose-400'
                    : 'bg-gradient-to-r from-emerald-500 to-amber-400'
                }`}
                style={{ width: `${Math.max(5, stats.chaserDistance)}%` }}
              />
            </div>
            {isChaserClose && (
              <span className="bg-red-600 text-white text-[9px] font-bold px-1.5 rounded uppercase">
                Close!
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Bottom Perimeter Cluster: Active Powerups, Usable Modi Powers & Hoverboard */}
      <footer className="flex flex-col gap-2 w-full">
        {/* Active Powerup Timers */}
        {activePowerups.length > 0 && (
          <div className="flex flex-wrap gap-1.5 sm:gap-2 pointer-events-auto self-start">
            {activePowerups.map((p) => {
              const pct = Math.max(0, (p.timeRemaining / p.duration) * 100);
              const icon =
                p.type === 'MAGNET' ? (
                  <Magnet className="w-4 h-4 text-sky-400" />
                ) : p.type === 'JETPACK' ? (
                  <Rocket className="w-4 h-4 text-orange-400" />
                ) : p.type === 'SNEAKERS' ? (
                  <Footprints className="w-4 h-4 text-emerald-400" />
                ) : p.type === 'CHAI_BOOST' ? (
                  <Flame className="w-4 h-4 text-orange-400" />
                ) : (
                  <Zap className="w-4 h-4 text-amber-400" />
                );

              const label = p.type === 'CHAI_BOOST' ? 'CHAI SURGE' : p.type;

              return (
                <div
                  key={p.type}
                  className="flex items-center gap-2 bg-slate-950/85 border border-slate-700 rounded-xl px-2.5 py-1.5 shadow-lg"
                >
                  {icon}
                  <div className="flex flex-col">
                    <div className="flex justify-between text-[10px] sm:text-[11px] font-game font-bold uppercase tracking-wider text-slate-300 gap-2">
                      <span>{label}</span>
                      <span className="tabular-nums font-mono text-amber-300">
                        {Math.ceil(p.timeRemaining)}s
                      </span>
                    </div>
                    <div className="w-16 sm:w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden mt-0.5">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-100"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Usable Modi Powers + Hoverboard Row */}
        <div
          className="flex items-end justify-between w-full gap-2 mb-16 sm:mb-0"
          onTouchStart={stopTouch}
          onPointerDown={stopTouch}
        >
          {/* Left: Modi Ji's 2 Usable Active Powers */}
          <div className="flex items-center gap-2 pointer-events-auto">
            {/* Power 1: Chai Boost */}
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
                if (stats.powers.chaiReady) onActivateChaiBoost();
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (stats.powers.chaiReady) onActivateChaiBoost();
              }}
              disabled={!stats.powers.chaiReady}
              className={`relative overflow-hidden flex items-center gap-2 px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-2xl border transition-all active:scale-95 shadow-xl ${
                stats.powers.chaiReady
                  ? 'bg-orange-600/90 hover:bg-orange-500 border-amber-300 text-white'
                  : 'bg-slate-950/85 border-slate-700 text-slate-400 cursor-not-allowed'
              }`}
              title="Chai Surge: Invincible Speed + 3X Score (Key 1 or Q)"
            >
              {!stats.powers.chaiReady && (
                <div
                  className="absolute inset-y-0 left-0 bg-orange-500/25 transition-all duration-150"
                  style={{ width: `${chaiPct}%` }}
                />
              )}
              <Flame
                className={`relative w-4 h-4 sm:w-5 sm:h-5 ${
                  stats.powers.chaiReady ? 'text-amber-200' : 'text-slate-500'
                }`}
              />
              <div className="relative flex flex-col text-left">
                <span className="text-[10px] sm:text-xs font-game font-black uppercase tracking-wider">
                  Chai Boost
                </span>
                <span className="text-[9px] sm:text-[10px] font-mono opacity-90">
                  {stats.powers.chaiReady ? 'Ready · [1]' : `${Math.ceil(stats.powers.chaiCooldown)}s`}
                </span>
              </div>
            </button>

            {/* Power 2: Vikas Magnet */}
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
                if (stats.powers.magnetReady) onActivateVikasMagnet();
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (stats.powers.magnetReady) onActivateVikasMagnet();
              }}
              disabled={!stats.powers.magnetReady}
              className={`relative overflow-hidden flex items-center gap-2 px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-2xl border transition-all active:scale-95 shadow-xl ${
                stats.powers.magnetReady
                  ? 'bg-sky-600/90 hover:bg-sky-500 border-sky-300 text-white'
                  : 'bg-slate-950/85 border-slate-700 text-slate-400 cursor-not-allowed'
              }`}
              title="Vikas Magnet: Pull All Coins + Shockwave (Key 2 or E)"
            >
              {!stats.powers.magnetReady && (
                <div
                  className="absolute inset-y-0 left-0 bg-sky-500/25 transition-all duration-150"
                  style={{ width: `${magnetPct}%` }}
                />
              )}
              <Magnet
                className={`relative w-4 h-4 sm:w-5 sm:h-5 ${
                  stats.powers.magnetReady ? 'text-sky-100' : 'text-slate-500'
                }`}
              />
              <div className="relative flex flex-col text-left">
                <span className="text-[10px] sm:text-xs font-game font-black uppercase tracking-wider">
                  Vikas Magnet
                </span>
                <span className="text-[9px] sm:text-[10px] font-mono opacity-90">
                  {stats.powers.magnetReady
                    ? 'Ready · [2]'
                    : `${Math.ceil(stats.powers.magnetCooldown)}s`}
                </span>
              </div>
            </button>
          </div>

          {/* Right: Hoverboard Summon Action */}
          <div className="pointer-events-auto hidden sm:block">
            <button
              type="button"
              onClick={onActivateHoverboard}
              disabled={stats.hoverboardsOwned <= 0 || stats.activeHoverboard}
              className={`group flex items-center gap-3 px-4 py-2.5 rounded-2xl border transition-all active:scale-95 shadow-xl ${
                stats.activeHoverboard
                  ? 'bg-cyan-950/90 border-cyan-400 text-cyan-300'
                  : stats.hoverboardsOwned > 0
                  ? 'bg-slate-950/85 border-amber-500/40 hover:border-amber-400 text-white'
                  : 'bg-slate-900/60 border-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <div
                className={`p-2 rounded-xl ${
                  stats.activeHoverboard
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'bg-amber-500/20 text-amber-400'
                }`}
              >
                <Shield className="w-5 h-5" />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-xs font-game font-bold tracking-wider uppercase">
                  {stats.activeHoverboard ? 'Shield Active' : 'Hoverboard'}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {stats.activeHoverboard ? 'Protected' : `${stats.hoverboardsOwned} left · Space`}
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Bottom-Center Hoverboard Button (sits cleanly between Left/Right and Jump/Slide thumbs) */}
        <div
          className="sm:hidden pointer-events-auto self-center mb-1"
          onTouchStart={stopTouch}
          onPointerDown={stopTouch}
        >
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              e.preventDefault();
              onActivateHoverboard();
            }}
            disabled={stats.hoverboardsOwned <= 0 || stats.activeHoverboard}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl border transition-all active:scale-95 shadow-xl ${
              stats.activeHoverboard
                ? 'bg-cyan-950/90 border-cyan-400 text-cyan-300'
                : stats.hoverboardsOwned > 0
                ? 'bg-slate-950/85 border-amber-500/40 text-white'
                : 'bg-slate-900/60 border-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Shield className="w-4 h-4 text-amber-400" />
            <span className="text-[11px] font-game font-bold uppercase">
              {stats.activeHoverboard ? 'Shield' : `Board (${stats.hoverboardsOwned})`}
            </span>
          </button>
        </div>
      </footer>
    </div>
  );
};
