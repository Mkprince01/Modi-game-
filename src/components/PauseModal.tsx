import React from 'react';
import { Play, RotateCcw, Home, Volume2, VolumeX } from 'lucide-react';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onRestart,
  onReturnTitle,
  isMuted,
  onToggleMute,
}) => {
  return (
    <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-30 select-none animate-in fade-in duration-150">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-700/80 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col items-center text-center">
        <h2 className="text-3xl font-black font-game text-white tracking-widest uppercase mb-1">
          GAME PAUSED
        </h2>
        <p className="text-slate-400 text-xs tracking-wider uppercase mb-6">
          Subway Safar On Hold
        </p>

        <div className="flex flex-col gap-3 w-full mb-6">
          <button
            onClick={onResume}
            className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-game font-black text-lg tracking-wider uppercase transition active:scale-95 flex items-center justify-center gap-2 shadow-lg shadow-amber-900/30"
          >
            <Play className="w-5 h-5 fill-slate-950" />
            <span>RESUME</span>
          </button>

          <button
            onClick={onRestart}
            className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-game font-bold tracking-wider uppercase transition active:scale-95 flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            <span>RESTART</span>
          </button>

          <button
            onClick={onReturnTitle}
            className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 hover:text-white font-game font-bold tracking-wider uppercase transition active:scale-95 flex items-center justify-center gap-2"
          >
            <Home className="w-5 h-5" />
            <span>MAIN MENU</span>
          </button>
        </div>

        {/* Audio Toggle */}
        <button
          onClick={onToggleMute}
          className="flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white transition"
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
          <span>{isMuted ? 'Audio Muted' : 'Audio Playing'}</span>
        </button>
      </div>
    </div>
  );
};
