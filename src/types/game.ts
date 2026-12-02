export type GameStatus = 'TITLE' | 'PLAYING' | 'PAUSED' | 'GAMEOVER';

export type Lane = -1 | 0 | 1; // Left, Center, Right

export type PowerupType = 'MAGNET' | 'JETPACK' | 'SNEAKERS' | 'MULTIPLIER' | 'CHAI_BOOST';

export interface PowerupState {
  type: PowerupType;
  duration: number;
  timeRemaining: number;
}

export interface ModiPowerCooldowns {
  chaiReady: boolean;
  chaiCooldown: number;
  chaiMaxCooldown: number;
  magnetReady: boolean;
  magnetCooldown: number;
  magnetMaxCooldown: number;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  completed: boolean;
  rewardCoins: number;
}

export interface PlayerStats {
  score: number;
  highScore: number;
  coins: number;
  totalCoins: number;
  multiplier: number;
  distance: number;
  hoverboardsOwned: number;
  activeHoverboard: boolean;
  hoverboardType: 'standard' | 'lotus' | 'tricolor' | 'golden';
  chaserDistance: number; // 0 to 100
  powers: ModiPowerCooldowns;
}

export interface UpgradeLevels {
  magnetDuration: number;
  jetpackDuration: number;
  sneakersDuration: number;
  multiplierDuration: number;
}

export interface DialogueMessage {
  id: number;
  speaker: 'MODI' | 'RAHUL';
  text: string;
}
