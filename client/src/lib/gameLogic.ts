import { Obstacle, Collectible, PowerUp, EnvironmentType } from "../types/game";

// Game constants
export const GAME_CONSTANTS = {
  LANE_WIDTH: 4,
  LANE_POSITIONS: [-4, 0, 4], // Left, Middle, Right
  PLAYER_HEIGHT: 2,
  OBSTACLE_SPAWN_DISTANCE: -50,
  COLLECTIBLE_SPAWN_DISTANCE: -45,
  ENVIRONMENT_CHANGE_INTERVAL: 1000, // meters
  SPEED_INCREASE_INTERVAL: 500, // meters
  SPEED_INCREASE_AMOUNT: 0.5,
  MAX_SPEED: 15,
  POWERUP_DURATIONS: {
    magnet: 10,
    shield: 8,
    doubleCoins: 15,
    speedBoost: 5,
    brainBoost: 20,
  },
};

let obstacleIdCounter = 0;
let collectibleIdCounter = 0;

export function generateObstacle(
  distance: number,
  speed: number,
  environment: EnvironmentType
): Obstacle {
  const lane = Math.floor(Math.random() * 3);
  const types = getObstacleTypesForEnvironment(environment);
  const type = types[Math.floor(Math.random() * types.length)];
  
  const sizes = getObstacleSizes(type);
  
  return {
    id: `obstacle_${++obstacleIdCounter}`,
    type,
    position: [GAME_CONSTANTS.LANE_POSITIONS[lane], sizes[1] / 2, GAME_CONSTANTS.OBSTACLE_SPAWN_DISTANCE],
    lane,
    size: sizes,
    speed,
    isActive: true,
  };
}

export function generateCollectible(
  distance: number,
  environment: EnvironmentType
): Collectible {
  const lane = Math.floor(Math.random() * 3);
  const type = Math.random() < 0.8 ? 'coin' : Math.random() < 0.9 ? 'gem' : 'powerUp';
  
  let powerUpType: PowerUp['type'] | undefined;
  let value = 1;
  
  if (type === 'coin') {
    value = Math.random() < 0.1 ? 5 : 1; // 10% chance for 5-coin pickup
  } else if (type === 'gem') {
    value = 1;
  } else if (type === 'powerUp') {
    const powerUpTypes: PowerUp['type'][] = ['magnet', 'shield', 'doubleCoins', 'speedBoost', 'brainBoost'];
    powerUpType = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
    value = 0;
  }
  
  return {
    id: `collectible_${++collectibleIdCounter}`,
    type,
    powerUpType,
    position: [GAME_CONSTANTS.LANE_POSITIONS[lane], 1, GAME_CONSTANTS.COLLECTIBLE_SPAWN_DISTANCE],
    lane,
    value,
    isCollected: false,
  };
}

function getObstacleTypesForEnvironment(environment: EnvironmentType): Obstacle['type'][] {
  switch (environment) {
    case 'city':
      return ['barrier', 'train', 'enemy'];
    case 'jungle':
      return ['barrier', 'pit', 'enemy'];
    case 'desert':
      return ['barrier', 'pit', 'enemy'];
    case 'space':
      return ['barrier', 'enemy'];
    case 'underwater':
      return ['barrier', 'enemy'];
    default:
      return ['barrier', 'train', 'pit', 'enemy'];
  }
}

function getObstacleSizes(type: Obstacle['type']): [number, number, number] {
  switch (type) {
    case 'barrier':
      return [2, 3, 1];
    case 'train':
      return [3, 2, 8];
    case 'pit':
      return [3, 0.2, 3];
    case 'enemy':
      return [1.5, 2, 1.5];
    default:
      return [2, 2, 2];
  }
}

export function checkCollision(
  playerPosition: [number, number, number],
  playerSize: [number, number, number],
  objectPosition: [number, number, number],
  objectSize: [number, number, number]
): boolean {
  // Simple AABB collision detection
  const [px, py, pz] = playerPosition;
  const [pw, ph, pd] = playerSize;
  const [ox, oy, oz] = objectPosition;
  const [ow, oh, od] = objectSize;
  
  return (
    px - pw/2 < ox + ow/2 &&
    px + pw/2 > ox - ow/2 &&
    py - ph/2 < oy + oh/2 &&
    py + ph/2 > oy - oh/2 &&
    pz - pd/2 < oz + od/2 &&
    pz + pd/2 > oz - od/2
  );
}

export function calculateScore(
  distance: number,
  coins: number,
  gems: number,
  correctAnswers: number,
  streak: number
): number {
  const distanceScore = Math.floor(distance / 10);
  const coinScore = coins * 10;
  const gemScore = gems * 100;
  const quizScore = correctAnswers * 50;
  const streakBonus = streak * streak * 10; // Exponential streak bonus
  
  return distanceScore + coinScore + gemScore + quizScore + streakBonus;
}

export function getEnvironmentForDistance(distance: number): EnvironmentType {
  const environmentIndex = Math.floor(distance / GAME_CONSTANTS.ENVIRONMENT_CHANGE_INTERVAL) % 5;
  const environments: EnvironmentType[] = ['city', 'jungle', 'desert', 'space', 'underwater'];
  return environments[environmentIndex];
}

export function calculateSpeed(distance: number, baseSpeed: number = 5): number {
  const speedIncreases = Math.floor(distance / GAME_CONSTANTS.SPEED_INCREASE_INTERVAL);
  const newSpeed = baseSpeed + (speedIncreases * GAME_CONSTANTS.SPEED_INCREASE_AMOUNT);
  return Math.min(newSpeed, GAME_CONSTANTS.MAX_SPEED);
}

export function generatePowerUp(type: PowerUp['type']): PowerUp {
  return {
    id: `powerup_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type,
    duration: GAME_CONSTANTS.POWERUP_DURATIONS[type],
    remaining: GAME_CONSTANTS.POWERUP_DURATIONS[type],
  };
}

export function shouldSpawnObstacle(distance: number, speed: number): boolean {
  // Spawn obstacles based on speed and distance
  const baseSpawnRate = 0.02; // 2% chance per frame at base speed
  const speedMultiplier = speed / 5; // Increase spawn rate with speed
  const difficultyMultiplier = 1 + (distance / 2000); // Increase difficulty over time
  
  const spawnChance = baseSpawnRate * speedMultiplier * difficultyMultiplier;
  return Math.random() < spawnChance;
}

export function shouldSpawnCollectible(distance: number): boolean {
  // Spawn collectibles more frequently than obstacles
  const baseSpawnRate = 0.015; // 1.5% chance per frame
  const distanceMultiplier = 1 + (distance / 5000); // Slight increase over time
  
  const spawnChance = baseSpawnRate * distanceMultiplier;
  return Math.random() < spawnChance;
}

export function getPlayerPosition(lane: number, isJumping: boolean, isSliding: boolean): [number, number, number] {
  const x = GAME_CONSTANTS.LANE_POSITIONS[lane];
  let y = GAME_CONSTANTS.PLAYER_HEIGHT / 2;
  
  if (isJumping) {
    y += 2; // Jump height
  } else if (isSliding) {
    y -= 1; // Slide lower
  }
  
  return [x, y, 0];
}
