import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { EnvironmentType } from '../../types/game';

interface EnvironmentProps {
  environment: EnvironmentType;
}

export default function Environment({ environment }: EnvironmentProps) {
  const groupRef = useRef<THREE.Group>(null);
  
  // Load textures
  const asphaltTexture = useTexture('/textures/asphalt.png');
  const grassTexture = useTexture('/textures/grass.png');
  const sandTexture = useTexture('/textures/sand.jpg');
  const skyTexture = useTexture('/textures/sky.png');
  
  // Configure texture repeating
  asphaltTexture.wrapS = asphaltTexture.wrapT = THREE.RepeatWrapping;
  asphaltTexture.repeat.set(2, 20);
  
  grassTexture.wrapS = grassTexture.wrapT = THREE.RepeatWrapping;
  grassTexture.repeat.set(4, 20);
  
  sandTexture.wrapS = sandTexture.wrapT = THREE.RepeatWrapping;
  sandTexture.repeat.set(3, 20);

  // Environment-specific settings
  const environmentSettings = useMemo(() => {
    switch (environment) {
      case 'city':
        return {
          groundTexture: asphaltTexture,
          groundColor: '#444444',
          skyColor: '#87CEEB',
          fogColor: '#87CEEB',
          buildingColor: '#666666',
        };
      case 'jungle':
        return {
          groundTexture: grassTexture,
          groundColor: '#228B22',
          skyColor: '#98FB98',
          fogColor: '#90EE90',
          buildingColor: '#8B4513',
        };
      case 'desert':
        return {
          groundTexture: sandTexture,
          groundColor: '#F4A460',
          skyColor: '#FFE4B5',
          fogColor: '#DEB887',
          buildingColor: '#CD853F',
        };
      case 'space':
        return {
          groundTexture: asphaltTexture,
          groundColor: '#1a1a2e',
          skyColor: '#000011',
          fogColor: '#16213e',
          buildingColor: '#0f3460',
        };
      case 'underwater':
        return {
          groundTexture: sandTexture,
          groundColor: '#006994',
          skyColor: '#008080',
          fogColor: '#4682B4',
          buildingColor: '#2F4F4F',
        };
      default:
        return {
          groundTexture: asphaltTexture,
          groundColor: '#444444',
          skyColor: '#87CEEB',
          fogColor: '#87CEEB',
          buildingColor: '#666666',
        };
    }
  }, [environment, asphaltTexture, grassTexture, sandTexture]);

  // Generate building/environment props
  const buildings = useMemo(() => {
    const buildingArray = [];
    for (let i = 0; i < 20; i++) {
      const side = Math.random() > 0.5 ? 1 : -1;
      const x = side * (8 + Math.random() * 10);
      const z = -50 + (i * 15);
      const height = 5 + Math.random() * 15;
      const width = 2 + Math.random() * 4;
      const depth = 2 + Math.random() * 4;
      
      buildingArray.push({
        id: i,
        position: [x, height / 2, z] as [number, number, number],
        size: [width, height, depth] as [number, number, number],
      });
    }
    return buildingArray;
  }, [environment]);

  // Animate environment
  useFrame((state, delta) => {
    if (groupRef.current) {
      // Move environment backwards to simulate forward movement
      groupRef.current.position.z += 5 * delta;
      
      // Reset position when too far forward
      if (groupRef.current.position.z > 100) {
        groupRef.current.position.z -= 200;
      }
    }
  });

  return (
    <>
      {/* Sky background */}
      <color attach="background" args={[environmentSettings.skyColor]} />
      
      {/* Fog for depth */}
      <fog attach="fog" args={[environmentSettings.fogColor, 20, 80]} />
      
      <group ref={groupRef}>
        {/* Ground/Road */}
        <mesh position={[0, -0.5, -25]} receiveShadow>
          <boxGeometry args={[15, 1, 200]} />
          <meshLambertMaterial 
            map={environmentSettings.groundTexture}
            color={environmentSettings.groundColor}
          />
        </mesh>
        
        {/* Lane dividers */}
        <mesh position={[-2, 0.01, -25]}>
          <boxGeometry args={[0.2, 0.02, 200]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[2, 0.01, -25]}>
          <boxGeometry args={[0.2, 0.02, 200]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        
        {/* Side barriers/walls */}
        <mesh position={[-7.5, 1, -25]}>
          <boxGeometry args={[1, 2, 200]} />
          <meshLambertMaterial color="#999999" />
        </mesh>
        <mesh position={[7.5, 1, -25]}>
          <boxGeometry args={[1, 2, 200]} />
          <meshLambertMaterial color="#999999" />
        </mesh>
        
        {/* Environment-specific buildings/props */}
        {buildings.map((building) => (
          <mesh 
            key={building.id}
            position={building.position}
            castShadow
          >
            <boxGeometry args={building.size} />
            <meshLambertMaterial color={environmentSettings.buildingColor} />
          </mesh>
        ))}
        
        {/* Environment-specific decorations */}
        {environment === 'city' && (
          <>
            {/* Streetlights */}
            {Array.from({ length: 10 }).map((_, i) => (
              <group key={`light-${i}`} position={[6, 0, -10 - i * 20]}>
                <mesh position={[0, 4, 0]}>
                  <cylinderGeometry args={[0.1, 0.1, 8]} />
                  <meshLambertMaterial color="#333333" />
                </mesh>
                <mesh position={[0, 8, 0]}>
                  <sphereGeometry args={[0.5]} />
                  <meshBasicMaterial color="#FFFF99" />
                </mesh>
              </group>
            ))}
          </>
        )}
        
        {environment === 'jungle' && (
          <>
            {/* Trees */}
            {Array.from({ length: 15 }).map((_, i) => {
              const side = Math.random() > 0.5 ? 1 : -1;
              const x = side * (10 + Math.random() * 5);
              const z = -10 - i * 15;
              return (
                <group key={`tree-${i}`} position={[x, 0, z]}>
                  {/* Trunk */}
                  <mesh position={[0, 3, 0]}>
                    <cylinderGeometry args={[0.5, 0.8, 6]} />
                    <meshLambertMaterial color="#8B4513" />
                  </mesh>
                  {/* Leaves */}
                  <mesh position={[0, 7, 0]}>
                    <sphereGeometry args={[3]} />
                    <meshLambertMaterial color="#228B22" />
                  </mesh>
                </group>
              );
            })}
          </>
        )}
        
        {environment === 'space' && (
          <>
            {/* Floating platforms */}
            {Array.from({ length: 8 }).map((_, i) => (
              <mesh 
                key={`platform-${i}`}
                position={[
                  (Math.random() - 0.5) * 20,
                  5 + Math.random() * 10,
                  -20 - i * 30
                ]}
              >
                <boxGeometry args={[4, 0.5, 4]} />
                <meshLambertMaterial color="#0f3460" emissive="#001122" />
              </mesh>
            ))}
            
            {/* Stars */}
            {Array.from({ length: 50 }).map((_, i) => (
              <mesh 
                key={`star-${i}`}
                position={[
                  (Math.random() - 0.5) * 100,
                  Math.random() * 50,
                  -50 - Math.random() * 100
                ]}
              >
                <sphereGeometry args={[0.1]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
            ))}
          </>
        )}
      </group>
    </>
  );
}
