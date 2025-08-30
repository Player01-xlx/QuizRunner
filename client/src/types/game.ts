export interface GameState {
  gameState: 'menu' | 'playing' | 'paused' | 'gameOver';
  score: number;
  distance: number;
  coins: number;
  gems: number;
  speed: number;
  health: number;
  streak: number;
  lane: number; // 0=left, 1=middle, 2=right
  isJumping: boolean;
  isSliding: boolean;
  isInvincible: boolean;
  powerUps: PowerUp[];
  environment: EnvironmentType;
  difficulty: number;
  timeElapsed: number;
}

export interface PowerUp {
  id: string;
  type: 'magnet' | 'shield' | 'doubleCoins' | 'speedBoost' | 'brainBoost';
  duration: number;
  remaining: number;
}

export type EnvironmentType = 'city' | 'jungle' | 'desert' | 'space' | 'underwater';

export interface Obstacle {
  id: string;
  type: 'barrier' | 'train' | 'pit' | 'enemy';
  position: [number, number, number];
  lane: number;
  size: [number, number, number];
  speed: number;
  isActive: boolean;
}

export interface Collectible {
  id: string;
  type: 'coin' | 'gem' | 'powerUp';
  powerUpType?: PowerUp['type'];
  position: [number, number, number];
  lane: number;
  value: number;
  isCollected: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  requirement: number;
  progress: number;
  isUnlocked: boolean;
  reward: {
    type: 'coins' | 'gems' | 'skin' | 'badge';
    amount?: number;
    item?: string;
  };
}

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  type: 'distance' | 'coins' | 'questions' | 'streak' | 'powerups';
  target: number;
  progress: number;
  isCompleted: boolean;
  reward: {
    coins?: number;
    gems?: number;
    items?: string[];
  };
  expiresAt: number;
}

export interface Cosmetic {
  id: string;
  type: 'skin' | 'trail' | 'pet' | 'badge';
  name: string;
  description: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'supporter';
  price: {
    coins?: number;
    gems?: number;
    donation?: boolean;
  };
  isUnlocked: boolean;
  previewImage?: string;
}

export interface PlayerProfile {
  id: string;
  name: string;
  createdAt: number;
  lastPlayed: number;
  
  // Stats
  totalDistance: number;
  totalCoins: number;
  totalGems: number;
  totalQuestions: number;
  correctAnswers: number;
  bestScore: number;
  bestStreak: number;
  timePlayed: number;
  gamesPlayed: number;
  
  // Progress
  level: number;
  experience: number;
  currentCoins: number;
  currentGems: number;
  unlockedCosmetics: string[];
  equippedCosmetics: {
    skin?: string;
    trail?: string;
    pet?: string;
    badge?: string;
  };
  
  // Achievements and quests
  achievements: Achievement[];
  dailyQuests: DailyQuest[];
  lastQuestRefresh: number;
  
  // Supporter status
  isDonor: boolean;
  donationLevel: number; // 0=none, 1=bronze, 2=silver, 3=gold, 4=platinum
  donationDate?: number;
  
  // Settings
  settings: {
    musicVolume: number;
    sfxVolume: number;
    showTouchControls: boolean;
    reducedMotion: boolean;
    autoSave: boolean;
  };
}
