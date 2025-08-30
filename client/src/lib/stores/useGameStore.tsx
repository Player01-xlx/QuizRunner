import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { GameState, PowerUp, Obstacle, Collectible, EnvironmentType } from "../../types/game";

interface GameStore extends GameState {
  // Actions
  initializeGame: () => void;
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  endGame: () => void;
  resetGame: () => void;
  
  // Player actions
  moveLeft: () => void;
  moveRight: () => void;
  jump: () => void;
  slide: () => void;
  
  // Game updates
  updateScore: (points: number) => void;
  updateDistance: (distance: number) => void;
  collectCoin: (value: number) => void;
  collectGem: (value: number) => void;
  activatePowerUp: (powerUp: PowerUp) => void;
  updatePowerUps: (deltaTime: number) => void;
  takeDamage: () => void;
  updateSpeed: (speed: number) => void;
  updateStreak: (streak: number) => void;
  changeEnvironment: (env: EnvironmentType) => void;
  
  // Obstacles and collectibles
  obstacles: Obstacle[];
  collectibles: Collectible[];
  addObstacle: (obstacle: Obstacle) => void;
  addCollectible: (collectible: Collectible) => void;
  removeObstacle: (id: string) => void;
  removeCollectible: (id: string) => void;
  updateObstacles: (deltaTime: number) => void;
  updateCollectibles: (deltaTime: number) => void;
}

const initialState: GameState = {
  gameState: 'menu',
  score: 0,
  distance: 0,
  coins: 0,
  gems: 0,
  speed: 5,
  health: 3,
  streak: 0,
  lane: 1, // Start in middle lane
  isJumping: false,
  isSliding: false,
  isInvincible: false,
  powerUps: [],
  environment: 'city',
  difficulty: 1,
  timeElapsed: 0,
};

export const useGameStore = create<GameStore>()(
  subscribeWithSelector((set, get) => ({
    ...initialState,
    obstacles: [],
    collectibles: [],

    initializeGame: () => {
      set({ ...initialState });
    },

    startGame: () => {
      set((state) => ({
        ...state,
        gameState: 'playing',
        timeElapsed: 0,
      }));
    },

    pauseGame: () => {
      set((state) => 
        state.gameState === 'playing' ? { gameState: 'paused' } : {}
      );
    },

    resumeGame: () => {
      set((state) => 
        state.gameState === 'paused' ? { gameState: 'playing' } : {}
      );
    },

    endGame: () => {
      set({ gameState: 'gameOver' });
    },

    resetGame: () => {
      set({
        ...initialState,
        gameState: 'playing',
        obstacles: [],
        collectibles: [],
      });
    },

    moveLeft: () => {
      set((state) => ({
        lane: Math.max(0, state.lane - 1)
      }));
    },

    moveRight: () => {
      set((state) => ({
        lane: Math.min(2, state.lane + 1)
      }));
    },

    jump: () => {
      set((state) => 
        !state.isJumping && !state.isSliding ? { isJumping: true } : {}
      );
      // Reset jumping after animation
      setTimeout(() => {
        set({ isJumping: false });
      }, 600);
    },

    slide: () => {
      set((state) => 
        !state.isJumping && !state.isSliding ? { isSliding: true } : {}
      );
      // Reset sliding after animation
      setTimeout(() => {
        set({ isSliding: false });
      }, 800);
    },

    updateScore: (points: number) => {
      set((state) => ({
        score: state.score + points
      }));
    },

    updateDistance: (distance: number) => {
      set((state) => ({
        distance: state.distance + distance
      }));
    },

    collectCoin: (value: number) => {
      set((state) => ({
        coins: state.coins + value,
        score: state.score + (value * 10)
      }));
    },

    collectGem: (value: number) => {
      set((state) => ({
        gems: state.gems + value,
        score: state.score + (value * 100)
      }));
    },

    activatePowerUp: (powerUp: PowerUp) => {
      set((state) => ({
        powerUps: [...state.powerUps.filter(p => p.type !== powerUp.type), powerUp],
        isInvincible: powerUp.type === 'shield' ? true : state.isInvincible
      }));
    },

    updatePowerUps: (deltaTime: number) => {
      set((state) => {
        const updatedPowerUps = state.powerUps
          .map(powerUp => ({
            ...powerUp,
            remaining: Math.max(0, powerUp.remaining - deltaTime)
          }))
          .filter(powerUp => powerUp.remaining > 0);

        const hasShield = updatedPowerUps.some(p => p.type === 'shield');

        return {
          powerUps: updatedPowerUps,
          isInvincible: hasShield
        };
      });
    },

    takeDamage: () => {
      set((state) => {
        if (state.isInvincible) return {};
        
        const newHealth = state.health - 1;
        if (newHealth <= 0) {
          return { health: 0, gameState: 'gameOver' };
        }
        
        return { 
          health: newHealth,
          streak: 0, // Reset streak on damage
          isInvincible: true // Brief invincibility
        };
      });

      // Remove brief invincibility
      setTimeout(() => {
        set((state) => ({
          isInvincible: state.powerUps.some(p => p.type === 'shield')
        }));
      }, 1000);
    },

    updateSpeed: (speed: number) => {
      set({ speed });
    },

    updateStreak: (streak: number) => {
      set({ streak });
    },

    changeEnvironment: (environment: EnvironmentType) => {
      set({ environment });
    },

    addObstacle: (obstacle: Obstacle) => {
      set((state) => ({
        obstacles: [...state.obstacles, obstacle]
      }));
    },

    addCollectible: (collectible: Collectible) => {
      set((state) => ({
        collectibles: [...state.collectibles, collectible]
      }));
    },

    removeObstacle: (id: string) => {
      set((state) => ({
        obstacles: state.obstacles.filter(o => o.id !== id)
      }));
    },

    removeCollectible: (id: string) => {
      set((state) => ({
        collectibles: state.collectibles.filter(c => c.id !== id)
      }));
    },

    updateObstacles: (deltaTime: number) => {
      set((state) => ({
        obstacles: state.obstacles
          .map(obstacle => ({
            ...obstacle,
            position: [
              obstacle.position[0],
              obstacle.position[1],
              obstacle.position[2] + (obstacle.speed * deltaTime)
            ] as [number, number, number]
          }))
          .filter(obstacle => obstacle.position[2] < 50) // Remove obstacles that are too far
      }));
    },

    updateCollectibles: (deltaTime: number) => {
      set((state) => ({
        collectibles: state.collectibles
          .filter(collectible => !collectible.isCollected)
          .map(collectible => ({
            ...collectible,
            position: [
              collectible.position[0],
              collectible.position[1],
              collectible.position[2] + (state.speed * deltaTime)
            ] as [number, number, number]
          }))
          .filter(collectible => collectible.position[2] < 50) // Remove collectibles that are too far
      }));
    },
  }))
);
