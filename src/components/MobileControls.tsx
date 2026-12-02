import React from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown } from 'lucide-react';

interface MobileControlsProps {
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onJump: () => void;
  onSlide: () => void;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  onMoveLeft,
  onMoveRight,
  onJump,
  onSlide,
}) => {
  const handleAction = (e: React.PointerEvent, action: () => void) => {
    e.stopPropagation();
    e.preventDefault();
    action();
  };

  return (
    <div className="sm:hidden absolute inset-x-0 bottom-5 px-4 pointer-events-none flex justify-between items-end z-20 select-none">
      {/* Left / Right Thumb Steering */}
      <div className="flex items-center gap-2.5 pointer-events-auto">
        <button
          type="button"
          onPointerDown={(e) => handleAction(e, onMoveLeft)}
          onTouchStart={(e) => e.stopPropagation()}
          className="w-14 h-14 rounded-2xl bg-slate-900/85 active:bg-amber-500 border border-slate-600/80 active:border-amber-300 flex items-center justify-center text-white active:text-slate-950 transition active:scale-90 shadow-xl"
          aria-label="Move Left"
        >
          <ArrowLeft className="w-7 h-7 stroke-[2.5]" />
        </button>

        <button
          type="button"
          onPointerDown={(e) => handleAction(e, onMoveRight)}
          onTouchStart={(e) => e.stopPropagation()}
          className="w-14 h-14 rounded-2xl bg-slate-900/85 active:bg-amber-500 border border-slate-600/80 active:border-amber-300 flex items-center justify-center text-white active:text-slate-950 transition active:scale-90 shadow-xl"
          aria-label="Move Right"
        >
          <ArrowRight className="w-7 h-7 stroke-[2.5]" />
        </button>
      </div>

      {/* Jump / Slide Actions */}
      <div className="flex flex-col gap-2.5 pointer-events-auto">
        <button
          type="button"
          onPointerDown={(e) => handleAction(e, onJump)}
          onTouchStart={(e) => e.stopPropagation()}
          className="w-14 h-14 rounded-2xl bg-emerald-600/90 active:bg-emerald-400 border border-emerald-400/60 flex items-center justify-center text-white active:text-slate-950 transition active:scale-90 shadow-xl"
          aria-label="Jump"
        >
          <ArrowUp className="w-7 h-7 stroke-[3]" />
        </button>

        <button
          type="button"
          onPointerDown={(e) => handleAction(e, onSlide)}
          onTouchStart={(e) => e.stopPropagation()}
          className="w-14 h-14 rounded-2xl bg-sky-600/90 active:bg-sky-400 border border-sky-400/60 flex items-center justify-center text-white active:text-slate-950 transition active:scale-90 shadow-xl"
          aria-label="Slide"
        >
          <ArrowDown className="w-7 h-7 stroke-[3]" />
        </button>
      </div>
    </div>
  );
};
