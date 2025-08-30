import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Collectible } from '../../types/game';

interface CollectiblesProps {
  collectibles: Collectible[];
}

export default function Collectibles({ collectibles }: CollectiblesProps) {
  const groupRef = useRef<THREE.Group>(null);

  // Animate collectibles
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.children.forEach((child, index) => {
        if (child instanceof THREE.Group) {
          // Rotate collectibles
          child.rotation.y += 0.02;
          
          // Add floating motion
          const floatOffset = Math.sin(state.clock.elapsedTime * 3 + index) * 0.2;
          child.position.y = collectibles[index]?.position[1] + floatOffset;
        }
      });
    }
  });

  const getCollectibleColor = (collectible: Collectible) => {
    switch (collectible.type) {
      case 'coin':
        return collectible.value > 1 ? '#FFD700' : '#FFA500'; // Gold for high-value coins
      case 'gem':
        return '#00FFFF';
      case 'powerUp':
        switch (collectible.powerUpType) {
          case 'magnet':
            return '#FF00FF';
          case 'shield':
            return '#00FF00';
          case 'doubleCoins':
            return '#FFFF00';
          case 'speedBoost':
            return '#FF0000';
          case 'brainBoost':
            return '#0000FF';
          default:
            return '#FFFFFF';
        }
      default:
        return '#FFFFFF';
    }
  };

  const getCollectibleGeometry = (collectible: Collectible) => {
    switch (collectible.type) {
      case 'coin':
        return <cylinderGeometry args={[0.5, 0.5, 0.1, 16]} />;
      case 'gem':
        return <octahedronGeometry args={[0.6]} />;
      case 'powerUp':
        return <boxGeometry args={[1, 1, 1]} />;
      default:
        return <sphereGeometry args={[0.5]} />;
    }
  };

  const getPowerUpIcon = (powerUpType: string) => {
    switch (powerUpType) {
      case 'magnet':
        return '🧲';
      case 'shield':
        return '🛡️';
      case 'doubleCoins':
        return '💰';
      case 'speedBoost':
        return '⚡';
      case 'brainBoost':
        return '🧠';
      default:
        return '?';
    }
  };

  return (
    <group ref={groupRef}>
      {collectibles
        .filter(collectible => !collectible.isCollected)
        .map((collectible) => (
          <group 
            key={collectible.id}
            position={collectible.position}
          >
            {/* Main collectible mesh */}
            <mesh>
              {getCollectibleGeometry(collectible)}
              <meshLambertMaterial 
                color={getCollectibleColor(collectible)}
                emissive={getCollectibleColor(collectible)}
                emissiveIntensity={0.3}
              />
            </mesh>
            
            {/* Special effects for different collectible types */}
            {collectible.type === 'coin' && (
              <>
                {/* Coin shine effect */}
                <mesh rotation={[0, 0, Math.PI / 4]}>
                  <cylinderGeometry args={[0.7, 0.7, 0.02, 16]} />
                  <meshBasicMaterial 
                    color="#FFFFFF" 
                    transparent 
                    opacity={0.3}
                  />
                </mesh>
                
                {/* High-value coin indicator */}
                {collectible.value > 1 && (
                  <mesh position={[0, 1, 0]}>
                    <sphereGeometry args={[0.2]} />
                    <meshBasicMaterial color="#FFD700" />
                  </mesh>
                )}
              </>
            )}
            
            {collectible.type === 'gem' && (
              <>
                {/* Gem sparkle effect */}
                {Array.from({ length: 6 }).map((_, i) => {
                  const angle = (i / 6) * Math.PI * 2;
                  const radius = 1;
                  const x = Math.cos(angle) * radius;
                  const z = Math.sin(angle) * radius;
                  
                  return (
                    <mesh 
                      key={i}
                      position={[x, 0, z]}
                    >
                      <sphereGeometry args={[0.05]} />
                      <meshBasicMaterial color="#FFFFFF" />
                    </mesh>
                  );
                })}
              </>
            )}
            
            {collectible.type === 'powerUp' && (
              <>
                {/* Power-up glow effect */}
                <mesh>
                  <sphereGeometry args={[1.2]} />
                  <meshBasicMaterial 
                    color={getCollectibleColor(collectible)}
                    transparent
                    opacity={0.2}
                  />
                </mesh>
                
                {/* Power-up type indicator */}
                <mesh position={[0, 1.5, 0]}>
                  <planeGeometry args={[1, 1]} />
                  <meshBasicMaterial 
                    color="#FFFFFF"
                    transparent
                    map={null} // TODO: Add icon textures
                  />
                </mesh>
                
                {/* Particle effects for power-ups */}
                {Array.from({ length: 4 }).map((_, i) => {
                  const angle = (i / 4) * Math.PI * 2;
                  const radius = 0.8;
                  const x = Math.cos(angle) * radius;
                  const z = Math.sin(angle) * radius;
                  
                  return (
                    <mesh 
                      key={i}
                      position={[x, Math.sin(Date.now() * 0.005 + i) * 0.3, z]}
                    >
                      <sphereGeometry args={[0.1]} />
                      <meshBasicMaterial 
                        color={getCollectibleColor(collectible)}
                        transparent
                        opacity={0.8}
                      />
                    </mesh>
                  );
                })}
              </>
            )}
            
            {/* Magnet attraction effect when player has magnet power-up */}
            {/* This would be enhanced with actual game state checking */}
            <mesh>
              <ringGeometry args={[1.2, 1.4, 16]} />
              <meshBasicMaterial 
                color="#FFFFFF"
                transparent
                opacity={0.1}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        ))}
    </group>
  );
}
