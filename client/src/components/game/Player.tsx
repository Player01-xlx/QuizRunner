import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

// Import stores
import { useGameStore } from '../../lib/stores/useGameStore';
import { useAudio } from '../../lib/stores/useAudio';
import { checkCollision, getPlayerPosition, GAME_CONSTANTS } from '../../lib/gameLogic';

export default function Player() {
  const meshRef = useRef<THREE.Mesh>(null);
  const gameState = useGameStore();
  const { playHit, playSuccess } = useAudio();
  
  // Get player position based on game state
  const playerPosition = getPlayerPosition(gameState.lane, gameState.isJumping, gameState.isSliding);
  const [targetX, targetY] = playerPosition;
  
  // Animation references
  const currentX = useRef(targetX);
  const currentY = useRef(targetY);
  const jumpStartTime = useRef(0);
  const slideStartTime = useRef(0);

  // Update player position and animations
  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Smooth lane transitions
    const lerpSpeed = 12;
    currentX.current = THREE.MathUtils.lerp(currentX.current, targetX, delta * lerpSpeed);
    
    // Handle jumping animation
    if (gameState.isJumping) {
      if (jumpStartTime.current === 0) {
        jumpStartTime.current = state.clock.elapsedTime;
      }
      const jumpProgress = (state.clock.elapsedTime - jumpStartTime.current) / 0.6;
      if (jumpProgress <= 1) {
        // Parabolic jump curve
        const jumpHeight = 4 * jumpProgress * (1 - jumpProgress);
        currentY.current = GAME_CONSTANTS.PLAYER_HEIGHT / 2 + jumpHeight * 3;
      }
    } else {
      jumpStartTime.current = 0;
    }
    
    // Handle sliding animation
    if (gameState.isSliding) {
      if (slideStartTime.current === 0) {
        slideStartTime.current = state.clock.elapsedTime;
      }
      const slideProgress = (state.clock.elapsedTime - slideStartTime.current) / 0.8;
      if (slideProgress <= 1) {
        currentY.current = GAME_CONSTANTS.PLAYER_HEIGHT / 2 - 1;
      }
    } else {
      slideStartTime.current = 0;
      if (!gameState.isJumping) {
        currentY.current = THREE.MathUtils.lerp(currentY.current, GAME_CONSTANTS.PLAYER_HEIGHT / 2, delta * 8);
      }
    }

    // Update mesh position
    meshRef.current.position.set(currentX.current, currentY.current, 0);
    
    // Add subtle bobbing animation while running
    if (!gameState.isJumping && !gameState.isSliding) {
      const bobbing = Math.sin(state.clock.elapsedTime * 8) * 0.1;
      meshRef.current.position.y += bobbing;
    }
    
    // Add forward lean based on speed
    const leanAngle = (gameState.speed - 5) * 0.1;
    meshRef.current.rotation.x = leanAngle;
    
    // Check collisions with obstacles
    const playerPos: [number, number, number] = [currentX.current, currentY.current, 0];
    const playerSize: [number, number, number] = [1, 2, 1];
    
    gameState.obstacles.forEach(obstacle => {
      if (obstacle.isActive && 
          Math.abs(obstacle.position[2]) < 2 && // Near player Z position
          checkCollision(playerPos, playerSize, obstacle.position, obstacle.size)) {
        
        if (!gameState.isInvincible) {
          gameState.takeDamage();
          gameState.removeObstacle(obstacle.id);
          playHit();
        }
      }
    });
    
    // Check collisions with collectibles
    gameState.collectibles.forEach(collectible => {
      if (!collectible.isCollected && 
          Math.abs(collectible.position[2]) < 2 && // Near player Z position
          checkCollision(playerPos, playerSize, collectible.position, [1, 1, 1])) {
        
        // Collect the item
        if (collectible.type === 'coin') {
          gameState.collectCoin(collectible.value);
        } else if (collectible.type === 'gem') {
          gameState.collectGem(collectible.value);
        } else if (collectible.type === 'powerUp' && collectible.powerUpType) {
          const powerUp = {
            id: `powerup_${Date.now()}`,
            type: collectible.powerUpType,
            duration: GAME_CONSTANTS.POWERUP_DURATIONS[collectible.powerUpType],
            remaining: GAME_CONSTANTS.POWERUP_DURATIONS[collectible.powerUpType],
          };
          gameState.activatePowerUp(powerUp);
        }
        
        gameState.removeCollectible(collectible.id);
        playSuccess();
      }
    });
  });

  // Player appearance based on cosmetics and supporter status
  const getPlayerColor = () => {
    if (gameState.isInvincible) {
      return '#FFD700'; // Gold when invincible
    }
    // TODO: Base this on equipped cosmetics from save store
    return '#FF6B35'; // Default orange/red runner color
  };

  const getTrailColor = () => {
    // TODO: Base this on equipped trail cosmetic
    return gameState.isInvincible ? '#FFD700' : '#FF6B35';
  };

  return (
    <group>
      {/* Main player body */}
      <mesh ref={meshRef} castShadow>
        <boxGeometry args={[1, 2, 1]} />
        <meshLambertMaterial 
          color={getPlayerColor()}
          transparent={gameState.isInvincible}
          opacity={gameState.isInvincible ? 0.8 : 1.0}
        />
      </mesh>
      
      {/* Player shadow/trail effect */}
      <mesh position={[currentX.current, 0.1, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.5, 2]} />
        <meshBasicMaterial 
          color={getTrailColor()} 
          transparent 
          opacity={0.3}
        />
      </mesh>
      
      {/* Speed lines effect when moving fast */}
      {gameState.speed > 10 && (
        <group>
          {Array.from({ length: 5 }).map((_, i) => (
            <mesh key={i} position={[currentX.current + (Math.random() - 0.5) * 3, currentY.current + (Math.random() - 0.5) * 2, -2 - i * 0.5]}>
              <planeGeometry args={[0.1, 1]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={0.6 - i * 0.1} />
            </mesh>
          ))}
        </group>
      )}
      
      {/* Power-up visual effects */}
      {gameState.powerUps.map(powerUp => (
        <group key={powerUp.id}>
          {powerUp.type === 'shield' && (
            <mesh position={[currentX.current, currentY.current, 0]}>
              <sphereGeometry args={[2, 16, 16]} />
              <meshBasicMaterial 
                color="#00FFFF" 
                transparent 
                opacity={0.3}
                wireframe
              />
            </mesh>
          )}
          {powerUp.type === 'magnet' && (
            <mesh position={[currentX.current, currentY.current + 2, 0]}>
              <torusGeometry args={[1, 0.2, 8, 16]} />
              <meshBasicMaterial color="#FF00FF" />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}
