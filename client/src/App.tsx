import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect } from "react";
import { KeyboardControls } from "@react-three/drei";
import "@fontsource/inter";

// Import game components
import GameWorld from "./components/game/GameWorld";
import GameUI from "./components/ui/GameUI";
import MainMenu from "./components/ui/MainMenu";
import TouchControls from "./components/ui/TouchControls";

// Import stores
import { useGameStore } from "./lib/stores/useGameStore";
import { useSaveStore } from "./lib/stores/useSaveStore";
import { useAudio } from "./lib/stores/useAudio";

// Import utilities
import { useIsMobile } from "./hooks/use-is-mobile.tsx";

// Define control keys for the game
enum Controls {
  leftward = 'leftward',
  rightward = 'rightward',
  jump = 'jump',
  slide = 'slide',
  pause = 'pause',
}

const controls = [
  { name: Controls.leftward, keys: ["KeyA", "ArrowLeft"] },
  { name: Controls.rightward, keys: ["KeyD", "ArrowRight"] },
  { name: Controls.jump, keys: ["KeyW", "ArrowUp", "Space"] },
  { name: Controls.slide, keys: ["KeyS", "ArrowDown"] },
  { name: Controls.pause, keys: ["Escape", "KeyP"] },
];

// Loading component
function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center z-50">
      <div className="text-center text-white">
        <div className="text-6xl font-fredoka-one mb-4 animate-pulse">🏃‍♂️ QUIZ DASH</div>
        <div className="text-xl font-fredoka opacity-80 mb-8">Loading your adventure...</div>
        <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
      </div>
    </div>
  );
}

// Main App component
function App() {
  const { gameState, initializeGame } = useGameStore();
  const { loadCurrentProfile, isLoading } = useSaveStore();
  const { toggleMute } = useAudio();
  const isMobile = useIsMobile();

  // Initialize game and load profile on start
  useEffect(() => {
    const initialize = async () => {
      await loadCurrentProfile();
      initializeGame();
    };
    initialize();
  }, [loadCurrentProfile, initializeGame]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'M' || e.key === 'm') {
        toggleMute();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [toggleMute]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <div className="w-full h-full relative overflow-hidden bg-gradient-to-br from-purple-600 to-blue-600">
      <KeyboardControls map={controls}>
        {gameState === 'menu' && <MainMenu />}

        {(gameState === 'playing' || gameState === 'paused' || gameState === 'gameOver') && (
          <>
            <Canvas
              shadows
              camera={{
                position: [0, 8, 12],
                fov: 60,
                near: 0.1,
                far: 1000
              }}
              gl={{
                antialias: true,
                powerPreference: "high-performance",
                alpha: false
              }}
              style={{ background: 'linear-gradient(to bottom, #87CEEB 0%, #98FB98 100%)' }}
            >
              <Suspense fallback={null}>
                <GameWorld />
              </Suspense>
            </Canvas>
            
            <GameUI />
            
            {isMobile && <TouchControls />}
          </>
        )}
      </KeyboardControls>
    </div>
  );
}

export default App;
