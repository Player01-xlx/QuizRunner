import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, KeyboardControls } from '@react-three/drei';
import * as THREE from 'three';

// Import game components
import Player from './Player';
import GameEnvironment from './Environment';
import Obstacles from './Obstacles';
import Collectibles from './Collectibles';
import QuizSystem from './QuizSystem';

// Import stores and logic
import { useGameStore } from '../../lib/stores/useGameStore';
import { useQuizStore } from '../../lib/stores/useQuizStore';
import { useSaveStore } from '../../lib/stores/useSaveStore';
import { 
  generateObstacle, 
  generateCollectible, 
  shouldSpawnObstacle, 
  shouldSpawnCollectible,
  calculateSpeed,
  getEnvironmentForDistance,
  GAME_CONSTANTS
} from '../../lib/gameLogic';

let lastObstacleSpawn = 0;
let lastCollectibleSpawn = 0;
let lastQuizTime = 0;

export default function GameWorld() {
  const gameState = useGameStore();
  const quizStore = useQuizStore();
  const { saveCurrentProfile, updateStats } = useSaveStore();
  
  const gameLoopRef = useRef<number>(0);
  const lastUpdateTime = useRef<number>(0);

  // Game loop
  useFrame((state, delta) => {
    if (gameState.gameState !== 'playing') return;

    const currentTime = Date.now();
    
    // Update game time
    gameState.timeElapsed += delta;
    
    // Update distance based on speed
    const distanceIncrement = gameState.speed * delta;
    gameState.updateDistance(distanceIncrement);
    
    // Update speed based on distance
    const newSpeed = calculateSpeed(gameState.distance);
    if (newSpeed !== gameState.speed) {
      gameState.updateSpeed(newSpeed);
    }
    
    // Change environment based on distance
    const newEnvironment = getEnvironmentForDistance(gameState.distance);
    if (newEnvironment !== gameState.environment) {
      gameState.changeEnvironment(newEnvironment);
    }
    
    // Update power-ups
    gameState.updatePowerUps(delta);
    
    // Update obstacles and collectibles
    gameState.updateObstacles(delta);
    gameState.updateCollectibles(delta);
    
    // Spawn obstacles
    if (shouldSpawnObstacle(gameState.distance, gameState.speed) && 
        currentTime - lastObstacleSpawn > 1000) {
      const obstacle = generateObstacle(gameState.distance, gameState.speed, gameState.environment);
      gameState.addObstacle(obstacle);
      lastObstacleSpawn = currentTime;
    }
    
    // Spawn collectibles
    if (shouldSpawnCollectible(gameState.distance) && 
        currentTime - lastCollectibleSpawn > 800) {
      const collectible = generateCollectible(gameState.distance, gameState.environment);
      gameState.addCollectible(collectible);
      lastCollectibleSpawn = currentTime;
    }
    
    // Trigger quiz questions
    const timeSinceLastQuiz = (currentTime - lastQuizTime) / 1000;
    const questionInterval = 60 / (quizStore.settings.questionFrequency || 1); // Convert to seconds
    
    if (timeSinceLastQuiz >= questionInterval && 
        !quizStore.isQuizActive && 
        quizStore.settings.enableQuizzes) {
      quizStore.startQuestion();
      lastQuizTime = currentTime;
    }
    
    // Update score
    gameState.updateScore(Math.floor(distanceIncrement));
  });

  // Handle keyboard controls
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (gameState.gameState !== 'playing') return;
      
      switch (event.code) {
        case 'ArrowLeft':
        case 'KeyA':
          gameState.moveLeft();
          break;
        case 'ArrowRight':
        case 'KeyD':
          gameState.moveRight();
          break;
        case 'ArrowUp':
        case 'KeyW':
        case 'Space':
          gameState.jump();
          break;
        case 'ArrowDown':
        case 'KeyS':
          gameState.slide();
          break;
        case 'Escape':
        case 'KeyP':
          gameState.pauseGame();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState]);

  // Auto-save progress periodically
  useEffect(() => {
    const saveInterval = setInterval(() => {
      if (gameState.gameState === 'playing') {
        updateStats({
          timePlayed: gameState.timeElapsed,
          totalDistance: gameState.distance,
          bestScore: Math.max(gameState.score, gameState.bestScore || 0),
          bestStreak: Math.max(gameState.streak, gameState.bestStreak || 0),
        });
        saveCurrentProfile();
      }
    }, 10000); // Save every 10 seconds

    return () => clearInterval(saveInterval);
  }, [gameState.gameState, gameState.timeElapsed, gameState.distance, gameState.score, gameState.streak, updateStats, saveCurrentProfile]);

  // Initialize quiz system
  useEffect(() => {
    if (quizStore.availablePacks.length === 0) {
      // Load default quiz packs
      import('../../lib/defaultQuizzes').then(({ DEFAULT_QUIZ_PACKS, initializeDefaultQuizzes }) => {
        initializeDefaultQuizzes();
        DEFAULT_QUIZ_PACKS.forEach(pack => {
          quizStore.addCustomPack(pack);
        });
      });
    }
  }, [quizStore]);

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight 
        position={[10, 20, 5]} 
        intensity={1.2} 
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      
      {/* Environment lighting */}
      <Environment preset="city" />
      
      {/* Game objects */}
      <GameEnvironment environment={gameState.environment} />
      <Player />
      <Obstacles obstacles={gameState.obstacles} />
      <Collectibles collectibles={gameState.collectibles} />
      
      {/* Quiz system overlay */}
      <QuizSystem />
    </>
  );
}
