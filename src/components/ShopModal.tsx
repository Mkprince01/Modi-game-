import React, { useState } from 'react';
import { X, Coins, Shield, Check, Sparkles } from 'lucide-react';
import { PlayerStats } from '../types/game';
import { soundManager } from '../audio/soundManager';

interface ShopModalProps {
  stats: PlayerStats;
  onClose: () => void;
  onBuyHoverboards: (count: number, cost: number) => boolean;
  onSelectBoard: (type: PlayerStats['hoverboardType']) => void;
}

interface BoardSkin {
  id: PlayerStats['hoverboardType'];
  name: string;
  desc: string;
  cost: number;
  unlockedByDefault: boolean;
  colorPreview: string;
}

const SKINS: BoardSkin[] = [
  {
    id: 'standard',
    name: 'Vande Bharat Express',
    desc: 'Signature white & navy aerodynamic hoverboard with repulsor engines',
    cost: 0,
    unlockedByDefault: true,
    colorPreview: 'from-blue-600 via-sky-400 to-white',
  },
  {
    id: 'lotus',
    name: 'Saffron Lotus Board',
    desc: 'Radiant saffron hoverboard with warm lotus petal aura',
    cost: 300,
    unlockedByDefault: false,
    colorPreview: 'from-orange-500 via-amber-400 to-orange-600',
  },
  {
    id: 'tricolor',
    name: 'Tiranga Speedster',
    desc: 'Patriotic tricolor deck with high-speed emerald trail',
    cost: 600,
    unlockedByDefault: false,
    colorPreview: 'from-orange-500 via-white to-emerald-600',
  },
  {
    id: 'golden',
    name: 'Golden Vikas Hovercraft',
    desc: 'Pure metallic 24K gold hoverboard with celestial sparkles',
    cost: 1200,
    unlockedByDefault: false,
    colorPreview: 'from-amber-300 via-yellow-400 to-amber-600',
  },
];

export const ShopModal: React.FC<ShopModalProps> = ({
  stats,
  onClose,
  onBuyHoverboards,
  onSelectBoard,
}) => {
  const [unlockedSkins, setUnlockedSkins] = useState<string[]>(() => {
    const saved = localStorage.getItem('subway_safar_unlocked_skins');
    return saved ? JSON.parse(saved) : ['standard'];
  });
  const [activeBoard, setActiveBoard] = useState<PlayerStats['hoverboardType']>(stats.hoverboardType);
  const [purchaseMsg, setPurchaseMsg] = useState<string | null>(null);

  const handleBuyBoards = () => {
    const success = onBuyHoverboards(5, 150);
    if (success) {
      soundManager.playPowerup();
      setPurchaseMsg('Purchased 5 Hoverboards!');
      setTimeout(() => setPurchaseMsg(null), 2000);
    } else {
      soundManager.playStumble();
      setPurchaseMsg('Not enough coins! Need 150 ₹');
      setTimeout(() => setPurchaseMsg(null), 2000);
    }
  };

  const handleUnlockSkin = (skin: BoardSkin) => {
    if (unlockedSkins.includes(skin.id)) {
      setActiveBoard(skin.id);
      onSelectBoard(skin.id);
      soundManager.playSlide();
      return;
    }

    if (stats.totalCoins >= skin.cost) {
      const success = onBuyHoverboards(0, skin.cost);
      if (success) {
        const next = [...unlockedSkins, skin.id];
        setUnlockedSkins(next);
        localStorage.setItem('subway_safar_unlocked_skins', JSON.stringify(next));
        setActiveBoard(skin.id);
        onSelectBoard(skin.id);
        soundManager.playPowerup();
        setPurchaseMsg(`Unlocked ${skin.name}!`);
        setTimeout(() => setPurchaseMsg(null), 2000);
      }
    } else {
      soundManager.playStumble();
      setPurchaseMsg(`Need ${skin.cost} coins to unlock!`);
      setTimeout(() => setPurchaseMsg(null), 2000);
    }
  };

  return (
    <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-40 select-none animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-slate-900 border border-amber-500/40 rounded-3xl p-6 sm:p-7 shadow-2xl flex flex-col max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-5 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-black font-game text-white tracking-wide uppercase">
                GARAGE & SHOP
              </h2>
              <p className="text-xs text-slate-400">Upgrade shields & customize hoverboards</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-slate-950 border border-amber-500/30 px-3 py-1.5 rounded-xl font-game font-bold text-amber-300">
              <Coins className="w-4 h-4 text-amber-400" />
              <span className="tabular-nums">{stats.totalCoins}</span>
            </div>

            <button
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {purchaseMsg && (
          <div className="mb-4 py-2 px-4 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-sm font-semibold text-center animate-pulse">
            {purchaseMsg}
          </div>
        )}

        {/* Buy Hoverboards Supply */}
        <div className="bg-gradient-to-r from-slate-950 to-slate-900 border border-slate-700/80 rounded-2xl p-4 mb-6 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-game font-bold text-base text-white">Hoverboard 5-Pack</h3>
              <p className="text-xs text-slate-400">
                You own: <span className="text-cyan-300 font-bold">{stats.hoverboardsOwned}</span>
              </p>
            </div>
          </div>

          <button
            onClick={handleBuyBoards}
            className="py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-game font-black text-sm uppercase tracking-wider flex items-center gap-2 transition active:scale-95 shadow-md shadow-amber-900/30"
          >
            <span>+5 BOARDS</span>
            <span className="text-xs bg-slate-950/20 px-2 py-0.5 rounded font-mono">150 ₹</span>
          </button>
        </div>

        {/* Hoverboard Skins Selection */}
        <div className="flex flex-col gap-3 mb-2">
          <h3 className="text-xs font-game font-bold uppercase tracking-wider text-slate-400">
            Hoverboard Models
          </h3>

          {SKINS.map((skin) => {
            const isUnlocked = unlockedSkins.includes(skin.id);
            const isSelected = activeBoard === skin.id;

            return (
              <div
                key={skin.id}
                className={`p-3.5 rounded-2xl border transition flex items-center justify-between ${
                  isSelected
                    ? 'bg-amber-500/10 border-amber-400'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${skin.colorPreview} border border-white/20 flex items-center justify-center shadow-md`}
                  >
                    <Sparkles className="w-4 h-4 text-slate-950/60" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-game font-bold text-sm text-white">{skin.name}</span>
                      {isSelected && (
                        <span className="bg-amber-500 text-slate-950 text-[10px] font-bold px-1.5 rounded uppercase">
                          Equipped
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-1">{skin.desc}</p>
                  </div>
                </div>

                <div>
                  {isUnlocked ? (
                    <button
                      onClick={() => handleUnlockSkin(skin)}
                      disabled={isSelected}
                      className={`px-3.5 py-1.5 rounded-xl font-game font-bold text-xs uppercase tracking-wider transition ${
                        isSelected
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 cursor-default flex items-center gap-1'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Equipped</span>
                        </>
                      ) : (
                        'Equip'
                      )}
                    </button>
                  ) : (
                    <button
                      onClick={() => handleUnlockSkin(skin)}
                      className="px-3.5 py-1.5 rounded-xl bg-amber-500/90 hover:bg-amber-400 text-slate-950 font-game font-black text-xs uppercase tracking-wider flex items-center gap-1.5 transition active:scale-95 shadow"
                    >
                      <span>Unlock</span>
                      <span className="font-mono text-[11px] bg-slate-950/20 px-1.5 py-0.5 rounded">
                        {skin.cost} ₹
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
