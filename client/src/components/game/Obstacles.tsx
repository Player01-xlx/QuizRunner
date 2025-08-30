import React from 'react';
import * as THREE from 'three';
import { Obstacle } from '../../types/game';

interface ObstaclesProps {
  obstacles: Obstacle[];
}

export default function Obstacles({ obstacles }: ObstaclesProps) {
  
  const getObstacleColor = (type: Obstacle['type']) => {
    switch (type) {
      case 'barrier':
        return '#FF4444';
      case 'train':
        return '#444444';
      case 'pit':
        return '#111111';
      case 'enemy':
        return '#AA0000';
      default:
        return '#FF0000';
    }
  };

  const getObstacleGeometry = (type: Obstacle['type'], size: [number, number, number]) => {
    switch (type) {
      case 'train':
        return <boxGeometry args={[size[0], size[1], size[2]]} />;
      case 'pit':
        return <cylinderGeometry args={[size[0]/2, size[0]/2, size[1], 8]} />;
      case 'enemy':
        return <sphereGeometry args={[size[0]/2, 16, 16]} />;
      default:
        return <boxGeometry args={size} />;
    }
  };

  const getObstacleMaterial = (type: Obstacle['type']) => {
    const color = getObstacleColor(type);
    
    switch (type) {
      case 'pit':
        return <meshBasicMaterial color={color} />;
      case 'enemy':
        return <meshLambertMaterial color={color} emissive={color} emissiveIntensity={0.2} />;
      default:
        return <meshLambertMaterial color={color} />;
    }
  };

  return (
    <group>
      {obstacles.map((obstacle) => (
        <group key={obstacle.id}>
          <mesh 
            position={obstacle.position}
            castShadow
            receiveShadow
          >
            {getObstacleGeometry(obstacle.type, obstacle.size)}
            {getObstacleMaterial(obstacle.type)}
          </mesh>
          
          {/* Warning indicators for dangerous obstacles */}
          {(obstacle.type === 'train' || obstacle.type === 'enemy') && (
            <mesh 
              position={[obstacle.position[0], obstacle.position[1] + obstacle.size[1]/2 + 1, obstacle.position[2]]}
            >
              <coneGeometry args={[0.3, 0.6, 8]} />
              <meshBasicMaterial color="#FFFF00" />
            </mesh>
          )}
          
          {/* Special effects for different obstacle types */}
          {obstacle.type === 'train' && (
            <>
              {/* Train wheels */}
              <mesh position={[obstacle.position[0] - obstacle.size[0]/2 + 0.5, obstacle.position[1] - obstacle.size[1]/2, obstacle.position[2]]}>
                <cylinderGeometry args={[0.3, 0.3, 0.2]} />
                <meshLambertMaterial color="#222222" />
              </mesh>
              <mesh position={[obstacle.position[0] + obstacle.size[0]/2 - 0.5, obstacle.position[1] - obstacle.size[1]/2, obstacle.position[2]]}>
                <cylinderGeometry args={[0.3, 0.3, 0.2]} />
                <meshLambertMaterial color="#222222" />
              </mesh>
              
              {/* Train lights */}
              <mesh position={[obstacle.position[0], obstacle.position[1], obstacle.position[2] + obstacle.size[2]/2]}>
                <sphereGeometry args={[0.2]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
            </>
          )}
          
          {obstacle.type === 'enemy' && (
            <>
              {/* Enemy eyes */}
              <mesh position={[obstacle.position[0] - 0.3, obstacle.position[1] + 0.3, obstacle.position[2] + obstacle.size[0]/2 - 0.1]}>
                <sphereGeometry args={[0.1]} />
                <meshBasicMaterial color="#FF0000" />
              </mesh>
              <mesh position={[obstacle.position[0] + 0.3, obstacle.position[1] + 0.3, obstacle.position[2] + obstacle.size[0]/2 - 0.1]}>
                <sphereGeometry args={[0.1]} />
                <meshBasicMaterial color="#FF0000" />
              </mesh>
            </>
          )}
          
          {obstacle.type === 'barrier' && (
            <>
              {/* Warning stripes */}
              {Array.from({ length: 3 }).map((_, i) => (
                <mesh 
                  key={i}
                  position={[
                    obstacle.position[0], 
                    obstacle.position[1] - obstacle.size[1]/2 + (i + 0.5) * (obstacle.size[1]/3), 
                    obstacle.position[2] + obstacle.size[2]/2 + 0.01
                  ]}
                >
                  <planeGeometry args={[obstacle.size[0] * 0.8, obstacle.size[1]/4]} />
                  <meshBasicMaterial color={i % 2 === 0 ? "#FFFF00" : "#000000"} />
                </mesh>
              ))}
            </>
          )}
          
          {obstacle.type === 'pit' && (
            <>
              {/* Pit danger indicators around the edge */}
              {Array.from({ length: 8 }).map((_, i) => {
                const angle = (i / 8) * Math.PI * 2;
                const radius = obstacle.size[0] / 2 + 0.5;
                const x = obstacle.position[0] + Math.cos(angle) * radius;
                const z = obstacle.position[2] + Math.sin(angle) * radius;
                
                return (
                  <mesh 
                    key={i}
                    position={[x, obstacle.position[1] + 0.5, z]}
                  >
                    <coneGeometry args={[0.2, 0.4, 4]} />
                    <meshBasicMaterial color="#FFAA00" />
                  </mesh>
                );
              })}
            </>
          )}
        </group>
      ))}
    </group>
  );
}
