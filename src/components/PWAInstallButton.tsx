import React, { useState } from 'react';
import { Download, Smartphone, Share, MoreVertical, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Hide when already running as an installed standalone app
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="h-10 sm:h-11 px-2.5 sm:px-3.5 rounded-2xl bg-emerald-600/95 hover:bg-emerald-500 border border-emerald-400/50 flex items-center gap-1.5 text-white font-game font-bold text-xs sm:text-sm tracking-wide transition active:scale-95 shadow-lg"
        title="Install as Mobile App"
        aria-label="Install App"
      >
        {isInstallable ? (
          <Download className="w-4 h-4 shrink-0" />
        ) : (
          <Smartphone className="w-4 h-4 shrink-0" />
        )}
        <span className="sm:hidden">APP</span>
        <span className="hidden sm:inline">INSTALL APP</span>
      </button>

      {showGuideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 pointer-events-auto">
          <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-amber-500/40 p-5 sm:p-6 shadow-2xl text-slate-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="/pwa-192x192.png"
                  alt="Modi Run App Icon"
                  className="w-10 h-10 rounded-xl border border-amber-400/40"
                />
                <div>
                  <h3 className="font-game font-bold text-lg text-amber-300 leading-tight">
                    Install Modi Run App
                  </h3>
                  <p className="text-xs text-slate-400">Play offline anytime on your phone</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-2.5 text-sm text-slate-200 bg-slate-950/70 rounded-2xl p-3.5 border border-slate-800">
                <p className="font-semibold text-amber-300">iPhone / iPad (Safari):</p>
                <p className="flex items-center gap-2">
                  <Share className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>
                    1. Safari ke niche <strong>Share</strong> icon pe tap karein.
                  </span>
                </p>
                <p>
                  2. Niche scroll karke <strong>&ldquo;Add to Home Screen&rdquo;</strong> select
                  karein.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 text-sm text-slate-200 bg-slate-950/70 rounded-2xl p-3.5 border border-slate-800">
                <p className="font-semibold text-amber-300">Android / Chrome:</p>
                <p className="flex items-start gap-2">
                  <MoreVertical className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    1. Agar preview frame mein hain toh pehle link ko browser tab mein open karein.
                  </span>
                </p>
                <p>
                  2. Chrome ke top-right <strong>⋮ Menu</strong> mein{' '}
                  <strong>&ldquo;Install app&rdquo;</strong> ya{' '}
                  <strong>&ldquo;Add to Home screen&rdquo;</strong> tap karein.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="mt-4 w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-game font-bold text-sm tracking-wide transition"
            >
              GOT IT
            </button>
          </div>
        </div>
      )}
    </>
  );
};
