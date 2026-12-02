import React from 'react';
import { X, ArrowLeftRight, ArrowUp, ArrowDown, Shield, Flame } from 'lucide-react';

interface ControlsGuideModalProps {
  onClose: () => void;
}

export const ControlsGuideModal: React.FC<ControlsGuideModalProps> = ({ onClose }) => {
  return (
    <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-40 select-none animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-7 shadow-2xl flex flex-col">
        <div className="flex justify-between items-center mb-5 pb-3 border-b border-slate-800">
          <h2 className="text-2xl font-black font-game text-white uppercase tracking-wider">
            HOW TO PLAY
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col gap-3 mb-6 text-sm">
          <div className="flex items-center gap-3 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400">
              <ArrowLeftRight className="w-5 h-5" />
            </div>
            <div>
              <div className="font-game font-bold text-white text-base">Switch Lanes</div>
              <div className="text-slate-400 text-xs">
                Press <span className="text-amber-400 font-bold">A / D</span> or{' '}
                <span className="text-amber-400 font-bold">◄ / ►</span> (Swipe Left/Right on touch)
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400">
              <ArrowUp className="w-5 h-5" />
            </div>
            <div>
              <div className="font-game font-bold text-white text-base">Jump Over Roadblocks</div>
              <div className="text-slate-400 text-xs">
                Press <span className="text-emerald-400 font-bold">W / ▲</span> (Swipe Up) to leap over low barriers
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
            <div className="p-2.5 rounded-xl bg-sky-500/20 text-sky-400">
              <ArrowDown className="w-5 h-5" />
            </div>
            <div>
              <div className="font-game font-bold text-white text-base">Slide Under Gantries</div>
              <div className="text-slate-400 text-xs">
                Press <span className="text-sky-400 font-bold">S / ▼</span> (Swipe Down) to duck under overhead signs
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
            <div className="p-2.5 rounded-xl bg-orange-500/20 text-orange-400">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <div className="font-game font-bold text-white text-base">Modi Ji Special Powers</div>
              <div className="text-slate-400 text-xs">
                Tap <span className="text-orange-400 font-bold">Chai Boost [1]</span> for invincible speed &amp; 3X score, or{' '}
                <span className="text-sky-400 font-bold">Vikas Magnet [2]</span> to pull all coins!
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
            <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-300">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="font-game font-bold text-white text-base">Hoverboard Shield</div>
              <div className="text-slate-400 text-xs">
                Press <span className="text-cyan-300 font-bold">Space</span> or Double-Tap screen to absorb 1 crash!
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-game font-black text-base uppercase tracking-wider transition active:scale-95"
        >
          GOT IT, LET&apos;S RUN!
        </button>
      </div>
    </div>
  );
};
