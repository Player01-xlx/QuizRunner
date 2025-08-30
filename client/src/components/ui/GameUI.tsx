import React, { useState } from 'react';
import { useGameStore } from '../../lib/stores/useGameStore';
import { useQuizStore } from '../../lib/stores/useQuizStore';
import { useSaveStore } from '../../lib/stores/useSaveStore';
import { useDonationStore } from '../../lib/stores/useDonationStore';
import { useAudio } from '../../lib/stores/useAudio';
import DonationMenu from './DonationMenu';

export default function GameUI() {
  const gameState = useGameStore();
  const quizStore = useQuizStore();
  const { currentProfile } = useSaveStore();
  const { getSupporterBadge, getSupporterTitle } = useDonationStore();
  const { isMuted, toggleMute } = useAudio();
  
  const [showPauseMenu, setShowPauseMenu] = useState(false);
  const [showDonationMenu, setShowDonationMenu] = useState(false);

  const handlePause = () => {
    if (gameState.gameState === 'playing') {
      gameState.pauseGame();
      setShowPauseMenu(true);
    }
  };

  const handleResume = () => {
    gameState.resumeGame();
    setShowPauseMenu(false);
  };

  const handleQuit = () => {
    gameState.endGame();
    setShowPauseMenu(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getHealthHearts = () => {
    const hearts = [];
    for (let i = 0; i < 3; i++) {
      hearts.push(
        <span key={i} className={`text-2xl ${i < gameState.health ? 'text-red-500' : 'text-gray-500'}`}>
          ❤️
        </span>
      );
    }
    return hearts;
  };

  const getPowerUpIcon = (type: string) => {
    switch (type) {
      case 'magnet': return '🧲';
      case 'shield': return '🛡️';
      case 'doubleCoins': return '💰';
      case 'speedBoost': return '⚡';
      case 'brainBoost': return '🧠';
      default: return '?';
    }
  };

  if (gameState.gameState === 'gameOver') {
    return (
      <div className="game-ui">
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center">
          <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-3xl p-8 max-w-md w-full mx-4 text-white text-center animate-bounce-in">
            <div className="text-6xl mb-4">🏁</div>
            <h2 className="text-3xl font-fredoka-one mb-4">Game Over!</h2>
            
            {/* Final Stats */}
            <div className="space-y-2 mb-6">
              <div className="flex justify-between">
                <span>Score:</span>
                <span className="font-bold">{gameState.score.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Distance:</span>
                <span className="font-bold">{Math.floor(gameState.distance)}m</span>
              </div>
              <div className="flex justify-between">
                <span>Coins:</span>
                <span className="font-bold">{gameState.coins}</span>
              </div>
              <div className="flex justify-between">
                <span>Best Streak:</span>
                <span className="font-bold">{gameState.streak}</span>
              </div>
              <div className="flex justify-between">
                <span>Time:</span>
                <span className="font-bold">{formatTime(gameState.timeElapsed)}</span>
              </div>
            </div>

            {/* New Personal Best */}
            {gameState.score > (currentProfile?.bestScore || 0) && (
              <div className="bg-yellow-500/20 border border-yellow-500 rounded-lg p-3 mb-4">
                <div className="text-yellow-300 font-bold">🏆 New Personal Best!</div>
              </div>
            )}

            {/* Buttons */}
            <div className="space-y-3">
              <button 
                className="subway-button w-full"
                onClick={() => gameState.resetGame()}
              >
                🔄 Play Again
              </button>
              <button 
                className="subway-button secondary w-full"
                onClick={() => gameState.initializeGame()}
              >
                🏠 Main Menu
              </button>
              <button 
                className="subway-button w-full bg-gradient-to-r from-pink-500 to-red-500"
                onClick={() => setShowDonationMenu(true)}
              >
                ❤️ Support Quiz Dash
              </button>
            </div>
          </div>
        </div>
        
        {showDonationMenu && (
          <DonationMenu onClose={() => setShowDonationMenu(false)} />
        )}
      </div>
    );
  }

  return (
    <div className="game-ui">
      {/* Top HUD */}
      <div className="fixed top-4 left-4 right-4 flex justify-between items-start z-40">
        {/* Left side - Score and stats */}
        <div className="space-y-2">
          <div className="score-display px-4 py-2">
            <div className="text-2xl font-bold">{gameState.score.toLocaleString()}</div>
            <div className="text-sm opacity-80">Score</div>
          </div>
          
          <div className="score-display px-3 py-1 text-sm">
            📏 {Math.floor(gameState.distance)}m
          </div>
          
          {gameState.streak > 0 && (
            <div className="score-display px-3 py-1 text-sm bg-gradient-to-r from-orange-500 to-red-500">
              🔥 {gameState.streak} streak
            </div>
          )}
        </div>

        {/* Right side - Resources and controls */}
        <div className="space-y-2 text-right">
          <div className="score-display px-4 py-2">
            <div className="flex items-center gap-2">
              <span>💰 {gameState.coins}</span>
              <span>💎 {gameState.gems}</span>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button 
              className="p-2 bg-black/50 rounded-lg text-white"
              onClick={toggleMute}
            >
              {isMuted ? '🔇' : '🔊'}
            </button>
            <button 
              className="p-2 bg-black/50 rounded-lg text-white"
              onClick={handlePause}
            >
              ⏸️
            </button>
          </div>
        </div>
      </div>

      {/* Bottom HUD */}
      <div className="fixed bottom-4 left-4 right-4 flex justify-between items-end z-40">
        {/* Left side - Health and power-ups */}
        <div className="space-y-2">
          <div className="score-display px-3 py-2">
            <div className="flex gap-1">
              {getHealthHearts()}
            </div>
          </div>
          
          {/* Active Power-ups */}
          {gameState.powerUps.length > 0 && (
            <div className="flex gap-2">
              {gameState.powerUps.map(powerUp => (
                <div key={powerUp.id} className="score-display px-3 py-2 text-sm relative">
                  <div className="text-lg">{getPowerUpIcon(powerUp.type)}</div>
                  <div className="text-xs">{Math.ceil(powerUp.remaining)}s</div>
                  
                  {/* Countdown circle */}
                  <div className="absolute inset-0 rounded-lg overflow-hidden">
                    <div 
                      className="absolute bottom-0 left-0 right-0 bg-blue-500/30 transition-all duration-1000"
                      style={{ 
                        height: `${(powerUp.remaining / powerUp.duration) * 100}%` 
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right side - Speed and environment */}
        <div className="space-y-2 text-right">
          <div className="score-display px-3 py-2 text-sm">
            ⚡ {gameState.speed.toFixed(1)} km/h
          </div>
          
          <div className="score-display px-3 py-2 text-sm">
            🌍 {gameState.environment}
          </div>
          
          {/* Supporter badge */}
          {getSupporterBadge() && (
            <div className="score-display px-3 py-2 text-sm bg-gradient-to-r from-yellow-500 to-orange-500">
              {getSupporterBadge()} {getSupporterTitle()}
            </div>
          )}
        </div>
      </div>

      {/* Quiz accuracy display */}
      {quizStore.totalQuestions > 0 && (
        <div className="fixed top-20 right-4 score-display px-3 py-2 text-sm z-40">
          🧠 {Math.round((quizStore.correctAnswers / quizStore.totalQuestions) * 100)}% accuracy
        </div>
      )}

      {/* Environment transition notification */}
      {/* TODO: Add environment change notifications */}

      {/* Pause Menu */}
      {showPauseMenu && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-3xl p-8 max-w-sm w-full mx-4 text-white text-center">
            <h2 className="text-3xl font-fredoka-one mb-6">⏸️ Paused</h2>
            
            <div className="space-y-3">
              <button 
                className="subway-button w-full"
                onClick={handleResume}
              >
                ▶️ Resume
              </button>
              <button 
                className="subway-button secondary w-full"
                onClick={() => setShowDonationMenu(true)}
              >
                ❤️ Support Us
              </button>
              <button 
                className="subway-button w-full bg-gradient-to-r from-red-500 to-pink-500"
                onClick={handleQuit}
              >
                🏠 Quit to Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Donation Menu */}
      {showDonationMenu && (
        <DonationMenu onClose={() => setShowDonationMenu(false)} />
      )}
    </div>
  );
}
