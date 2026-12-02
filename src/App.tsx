/**
 * Subway Safar: Modi Run
 * 3D Subway Surfers style runner featuring Modi ji & Rahul Gandhi ji
 */

import React, { useEffect, useRef, useState } from 'react';
import { SubwayGameEngine } from './game/gameEngine';
import { DialogueMessage, GameStatus, PlayerStats, PowerupState } from './types/game';
import { soundManager } from './audio/soundManager';
import { TitleScreen } from './components/TitleScreen';
import { GameHUD } from './components/GameHUD';
import { GameOverModal } from './components/GameOverModal';
import { PauseModal } from './components/PauseModal';
import { ShopModal } from './components/ShopModal';
import { ControlsGuideModal } from './components/ControlsGuideModal';
import { MobileControls } from './components/MobileControls';
import { DialogueBubble } from './components/DialogueBubble';
import { OfflineIndicator } from './components/OfflineIndicator';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<SubwayGameEngine | null>(null);

  const [gameStatus, setGameStatus] = useState<GameStatus>('TITLE');
  const [stats, setStats] = useState<PlayerStats>({
    score: 0,
    highScore: 0,
    coins: 0,
    totalCoins: 100,
    multiplier: 1,
    distance: 0,
    hoverboardsOwned: 5,
    activeHoverboard: false,
    hoverboardType: 'standard',
    chaserDistance: 100,
    powers: {
      chaiReady: true,
      chaiCooldown: 0,
      chaiMaxCooldown: 18,
      magnetReady: true,
      magnetCooldown: 0,
      magnetMaxCooldown: 22,
    },
  });
  const [activePowerups, setActivePowerups] = useState<PowerupState[]>([]);
  const [isMuted, setIsMuted] = useState<boolean>(soundManager.getMuted());
  const [isShopOpen, setIsShopOpen] = useState<boolean>(false);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [dialogue, setDialogue] = useState<DialogueMessage | null>(null);

  // Instant Touch Swipe Gesture State
  const touchStartRef = useRef<{ x: number; y: number; swiped: boolean } | null>(null);
  const lastTapTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!canvasMountRef.current) return;

    const engine = new SubwayGameEngine(
      canvasMountRef.current,
      (newStats, powerups) => {
        setStats(newStats);
        setActivePowerups(powerups);
      },
      (finalStats) => {
        setStats(finalStats);
        setGameStatus('GAMEOVER');
      },
      () => {
        setGameStatus('PAUSED');
      },
      (msg) => {
        setDialogue(msg);
      }
    );

    engineRef.current = engine;
    setStats(engine.getStats());

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // --- Game State Actions ---

  const handleStartGame = () => {
    if (engineRef.current) {
      engineRef.current.startGame();
      setGameStatus('PLAYING');
    }
  };

  const handlePause = () => {
    if (engineRef.current) {
      engineRef.current.pauseGame();
      setGameStatus('PAUSED');
    }
  };

  const handleResume = () => {
    if (engineRef.current) {
      engineRef.current.resumeGame();
      setGameStatus('PLAYING');
    }
  };

  const handleRestart = () => {
    if (engineRef.current) {
      engineRef.current.startGame();
      setGameStatus('PLAYING');
    }
  };

  const handleReturnTitle = () => {
    if (engineRef.current) {
      engineRef.current.returnToTitle();
      setGameStatus('TITLE');
    }
  };

  const handleToggleMute = () => {
    const nextMuted = soundManager.toggleMute();
    setIsMuted(nextMuted);
  };

  const handleActivateHoverboard = () => {
    if (engineRef.current) {
      engineRef.current.activateHoverboard();
    }
  };

  const handleActivateChaiBoost = () => {
    engineRef.current?.activateChaiBoost();
  };

  const handleActivateVikasMagnet = () => {
    engineRef.current?.activateVikasMagnet();
  };

  const handleBuyBoards = (count: number, cost: number): boolean => {
    if (engineRef.current) {
      const res = engineRef.current.addPurchasedBoards(count, cost);
      if (res) {
        setStats(engineRef.current.getStats());
      }
      return res;
    }
    return false;
  };

  const handleSelectBoard = (type: PlayerStats['hoverboardType']) => {
    if (engineRef.current) {
      engineRef.current.setHoverboardType(type);
      setStats(engineRef.current.getStats());
    }
  };

  // --- Instant Touch Swipe Listeners for Mobile Gameplay ---

  const handleCanvasTouchStart = (e: React.TouchEvent) => {
    if (gameStatus !== 'PLAYING' || isShopOpen || isHelpOpen) return;
    const touch = e.touches[0];
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      swiped: false,
    };
  };

  const handleCanvasTouchMove = (e: React.TouchEvent) => {
    if (gameStatus !== 'PLAYING' || isShopOpen || isHelpOpen) return;
    if (!touchStartRef.current || touchStartRef.current.swiped || !engineRef.current) return;

    const touch = e.touches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    const swipeThreshold = 24; // Instant responsive trigger while swiping!

    if (absDx > swipeThreshold || absDy > swipeThreshold) {
      touchStartRef.current.swiped = true;
      if (absDx > absDy) {
        if (dx > 0) {
          engineRef.current.moveRight();
        } else {
          engineRef.current.moveLeft();
        }
      } else {
        if (dy < 0) {
          engineRef.current.jump();
        } else {
          engineRef.current.slide();
        }
      }
    }
  };

  const handleCanvasTouchEnd = () => {
    if (gameStatus !== 'PLAYING' || isShopOpen || isHelpOpen) {
      touchStartRef.current = null;
      return;
    }

    // Only treat as tap (for double-tap hoverboard) if the touch did NOT swipe
    if (touchStartRef.current && !touchStartRef.current.swiped) {
      const now = Date.now();
      if (now - lastTapTimeRef.current < 280) {
        handleActivateHoverboard();
        lastTapTimeRef.current = 0;
      } else {
        lastTapTimeRef.current = now;
      }
    }

    touchStartRef.current = null;
  };

  const isPlayingActive = gameStatus === 'PLAYING' && !isShopOpen && !isHelpOpen;

  return (
    <div
      className={`relative w-screen h-[100dvh] overflow-hidden bg-slate-950 select-none ${
        isPlayingActive ? 'touch-game-area' : ''
      }`}
      onTouchStart={handleCanvasTouchStart}
      onTouchMove={handleCanvasTouchMove}
      onTouchEnd={handleCanvasTouchEnd}
    >
      {/* Isolated Three.js WebGL Canvas Mount Container */}
      <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />

      {/* Title Screen Overlay */}
      {gameStatus === 'TITLE' && (
        <TitleScreen
          stats={stats}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          onStartGame={handleStartGame}
          onOpenShop={() => setIsShopOpen(true)}
          onOpenHelp={() => setIsHelpOpen(true)}
        />
      )}

      {/* In-Game Active HUD Overlay */}
      {gameStatus === 'PLAYING' && (
        <>
          <GameHUD
            stats={stats}
            activePowerups={activePowerups}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            onPause={handlePause}
            onActivateHoverboard={handleActivateHoverboard}
            onActivateChaiBoost={handleActivateChaiBoost}
            onActivateVikasMagnet={handleActivateVikasMagnet}
          />
          <DialogueBubble dialogue={dialogue} />
          <MobileControls
            onMoveLeft={() => engineRef.current?.moveLeft()}
            onMoveRight={() => engineRef.current?.moveRight()}
            onJump={() => engineRef.current?.jump()}
            onSlide={() => engineRef.current?.slide()}
          />
        </>
      )}

      {/* Game Over Modal */}
      {gameStatus === 'GAMEOVER' && (
        <GameOverModal
          stats={stats}
          onRestart={handleRestart}
          onOpenShop={() => setIsShopOpen(true)}
          onReturnTitle={handleReturnTitle}
        />
      )}

      {/* Pause Modal */}
      {gameStatus === 'PAUSED' && (
        <PauseModal
          onResume={handleResume}
          onRestart={handleRestart}
          onReturnTitle={handleReturnTitle}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
        />
      )}

      {/* Shop & Hoverboard Customizer Modal */}
      {isShopOpen && (
        <ShopModal
          stats={stats}
          onClose={() => setIsShopOpen(false)}
          onBuyHoverboards={handleBuyBoards}
          onSelectBoard={handleSelectBoard}
        />
      )}

      {/* How to Play Guide Modal */}
      {isHelpOpen && <ControlsGuideModal onClose={() => setIsHelpOpen(false)} />}

      {/* Offline Mode Indicator */}
      <OfflineIndicator />
    </div>
  );
}
