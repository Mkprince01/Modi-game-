import React from 'react';
import { MessageCircle } from 'lucide-react';
import { DialogueMessage } from '../types/game';

interface DialogueBubbleProps {
  dialogue: DialogueMessage | null;
}

export const DialogueBubble: React.FC<DialogueBubbleProps> = ({ dialogue }) => {
  if (!dialogue) return null;

  const isModi = dialogue.speaker === 'MODI';

  return (
    <div
      key={dialogue.id}
      className="pointer-events-none absolute top-24 sm:top-24 inset-x-0 flex justify-center px-4 z-25 select-none animate-in fade-in slide-in-from-top-3 duration-200"
    >
      <div
        className={`max-w-sm sm:max-w-md rounded-2xl px-4 py-2.5 shadow-2xl border-2 flex items-center gap-3 ${
          isModi
            ? 'bg-slate-950/90 border-orange-500 text-amber-100'
            : 'bg-slate-950/90 border-sky-400 text-sky-100'
        }`}
      >
        <div
          className={`shrink-0 px-2.5 py-1 rounded-xl font-game font-black text-xs uppercase tracking-wider flex items-center gap-1.5 ${
            isModi
              ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950'
              : 'bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950'
          }`}
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>{isModi ? 'Modi Ji' : 'Rahul Ji'}</span>
        </div>

        <p className="text-xs sm:text-sm font-semibold leading-snug text-white">
          &ldquo;{dialogue.text}&rdquo;
        </p>
      </div>
    </div>
  );
};
