import React, { useCallback, useEffect, useRef } from 'react';
import { useGameStore } from '../../lib/stores/useGameStore';
import { useIsMobile } from '../../hooks/use-is-mobile';

export default function TouchControls() {
  const gameStore = useGameStore();
  const isMobile = useIsMobile();
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const actionButtonsRef = useRef<HTMLDivElement>(null);

  // Don't show touch controls on desktop or when not in game
  if (!isMobile || gameStore.gameState === 'menu') {
    return null;
  }

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (gameStore.gameState !== 'playing') return;
    
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }, [gameStore.gameState]);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (gameStore.gameState !== 'playing' || !touchStartRef.current) return;

    const touch = e.changedTouches[0];
    const startPos = touchStartRef.current;
    const endPos = { x: touch.clientX, y: touch.clientY };
    
    const deltaX = endPos.x - startPos.x;
    const deltaY = endPos.y - startPos.y;
    const absDeltaX = Math.abs(deltaX);
    const absDeltaY = Math.abs(deltaY);
    
    // Minimum swipe distance to register a gesture
    const minSwipeDistance = 30;
    
    // Determine swipe direction
    if (absDeltaX > absDeltaY && absDeltaX > minSwipeDistance) {
      // Horizontal swipe - lane change
      if (deltaX > 0) {
        gameStore.moveRight();
      } else {
        gameStore.moveLeft();
      }
    } else if (absDeltaY > absDeltaX && absDeltaY > minSwipeDistance) {
      // Vertical swipe
      if (deltaY < 0) {
        // Swipe up - jump
        gameStore.jump();
      } else {
        // Swipe down - slide
        gameStore.slide();
      }
    }
    
    touchStartRef.current = null;
  }, [gameStore]);

  const handleActionButton = useCallback((action: 'jump' | 'slide') => {
    if (gameStore.gameState !== 'playing') return;
    
    if (action === 'jump') {
      gameStore.jump();
    } else {
      gameStore.slide();
    }
  }, [gameStore]);

  const handlePause = useCallback(() => {
    if (gameStore.gameState === 'playing') {
      gameStore.pauseGame();
    }
  }, [gameStore]);

  // Prevent default touch behaviors that interfere with game
  useEffect(() => {
    const preventDefault = (e: TouchEvent) => {
      // Prevent scrolling, zooming, and other touch gestures
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    };

    const preventDefaultPassive = (e: Event) => {
      e.preventDefault();
    };

    document.addEventListener('touchstart', preventDefault, { passive: false });
    document.addEventListener('touchmove', preventDefaultPassive, { passive: false });
    document.addEventListener('touchend', preventDefault, { passive: false });
    document.addEventListener('gesturestart' as any, preventDefaultPassive, { passive: false });
    document.addEventListener('gesturechange' as any, preventDefaultPassive, { passive: false });
    document.addEventListener('gestureend' as any, preventDefaultPassive, { passive: false });

    return () => {
      document.removeEventListener('touchstart', preventDefault);
      document.removeEventListener('touchmove', preventDefaultPassive);
      document.removeEventListener('touchend', preventDefault);
      document.removeEventListener('gesturestart' as any, preventDefaultPassive);
      document.removeEventListener('gesturechange' as any, preventDefaultPassive);
      document.removeEventListener('gestureend' as any, preventDefaultPassive);
    };
  }, []);

  return (
    <>
      {/* Main touch area for swipe gestures */}
      <div
        className="fixed inset-0 z-30 touch-none"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        style={{ 
          background: 'transparent',
          WebkitTouchCallout: 'none',
          WebkitUserSelect: 'none',
          touchAction: 'none',
        }}
      />

      {/* Action buttons overlay */}
      <div 
        ref={actionButtonsRef}
        className="fixed inset-0 z-40 pointer-events-none"
        style={{ touchAction: 'none' }}
      >
        {/* Lane indicators */}
        {gameStore.gameState === 'playing' && (
          <div className="absolute bottom-32 left-1/2 transform -translate-x-1/2 flex gap-2">
            {[0, 1, 2].map(laneIndex => (
              <div
                key={laneIndex}
                className={`w-12 h-2 rounded-full transition-all duration-200 ${
                  gameStore.lane === laneIndex
                    ? 'bg-yellow-400 shadow-lg shadow-yellow-400/50'
                    : 'bg-white/30'
                }`}
              />
            ))}
          </div>
        )}

        {/* Jump button */}
        <button
          className="touch-control absolute bottom-20 right-6 w-16 h-16 pointer-events-auto"
          onTouchStart={(e) => {
            e.preventDefault();
            handleActionButton('jump');
          }}
          style={{ touchAction: 'manipulation' }}
        >
          <span className="text-2xl">⬆️</span>
        </button>

        {/* Slide button */}
        <button
          className="touch-control absolute bottom-20 left-6 w-16 h-16 pointer-events-auto"
          onTouchStart={(e) => {
            e.preventDefault();
            handleActionButton('slide');
          }}
          style={{ touchAction: 'manipulation' }}
        >
          <span className="text-2xl">⬇️</span>
        </button>

        {/* Pause button */}
        <button
          className="touch-control absolute top-6 right-6 w-12 h-12 pointer-events-auto"
          onTouchStart={(e) => {
            e.preventDefault();
            handlePause();
          }}
          style={{ touchAction: 'manipulation' }}
        >
          <span className="text-xl">⏸️</span>
        </button>

        {/* Swipe instructions - only show for first few seconds */}
        {gameStore.gameState === 'playing' && gameStore.timeElapsed < 10 && (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center text-white/80 pointer-events-none animate-pulse">
            <div className="bg-black/50 rounded-xl p-4 max-w-xs">
              <div className="text-sm font-semibold mb-2">Touch Controls:</div>
              <div className="text-xs space-y-1">
                <div>↔️ Swipe left/right to change lanes</div>
                <div>⬆️ Swipe up or tap to jump</div>
                <div>⬇️ Swipe down or tap to slide</div>
              </div>
            </div>
          </div>
        )}

        {/* Power-up activation areas */}
        {gameStore.powerUps.length > 0 && (
          <div className="absolute top-20 left-4 space-y-2 pointer-events-none">
            {gameStore.powerUps.map(powerUp => (
              <div
                key={powerUp.id}
                className="bg-black/50 rounded-lg px-3 py-2 text-white text-sm"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">
                    {powerUp.type === 'magnet' && '🧲'}
                    {powerUp.type === 'shield' && '🛡️'}
                    {powerUp.type === 'doubleCoins' && '💰'}
                    {powerUp.type === 'speedBoost' && '⚡'}
                    {powerUp.type === 'brainBoost' && '🧠'}
                  </span>
                  <span>{Math.ceil(powerUp.remaining)}s</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Speed indicator */}
        {gameStore.gameState === 'playing' && (
          <div className="absolute top-6 left-6 bg-black/50 rounded-lg px-3 py-2 text-white text-sm pointer-events-none">
            <div className="flex items-center gap-2">
              <span>⚡</span>
              <span>{gameStore.speed.toFixed(1)} km/h</span>
            </div>
          </div>
        )}

        {/* Current lane highlight for visual feedback */}
        {gameStore.gameState === 'playing' && (
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-xs h-32 pointer-events-none">
            <div className="relative w-full h-full">
              {/* Lane dividers */}
              <div className="absolute left-1/3 top-0 w-0.5 h-full bg-white/20" />
              <div className="absolute left-2/3 top-0 w-0.5 h-full bg-white/20" />
              
              {/* Current lane highlight */}
              <div
                className="absolute top-0 w-1/3 h-full bg-yellow-400/20 transition-all duration-200"
                style={{
                  left: `${(gameStore.lane / 3) * 100}%`
                }}
              />
            </div>
          </div>
        )}

        {/* Gesture feedback */}
        {gameStore.isJumping && (
          <div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-4xl text-yellow-400 pointer-events-none animate-bounce">
            ⬆️
          </div>
        )}

        {gameStore.isSliding && (
          <div className="absolute bottom-1/3 left-1/2 transform -translate-x-1/2 translate-y-1/2 text-4xl text-blue-400 pointer-events-none animate-pulse">
            ⬇️
          </div>
        )}
      </div>

      {/* Haptic feedback simulation (visual only) */}
      {(gameStore.isJumping || gameStore.isSliding) && (
        <div className="fixed inset-0 bg-white/5 pointer-events-none animate-pulse z-20" />
      )}
    </>
  );
}
