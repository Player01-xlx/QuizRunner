import React, { useState } from 'react';
import { useGameStore } from '../../lib/stores/useGameStore';
import { useSaveStore } from '../../lib/stores/useSaveStore';
import { useDonationStore } from '../../lib/stores/useDonationStore';
import { useAudio } from '../../lib/stores/useAudio';
import Shop from './Shop';
import DonationMenu from './DonationMenu';
import QuizBuilder from './QuizBuilder';
import ProfileManager from './ProfileManager';

export default function MainMenu() {
  const { startGame } = useGameStore();
  const { currentProfile } = useSaveStore();
  const { getSupporterBadge, getSupporterTitle } = useDonationStore();
  const { toggleMute, isMuted } = useAudio();
  
  const [currentMenu, setCurrentMenu] = useState<'main' | 'shop' | 'donation' | 'quiz' | 'profile'>('main');

  const handleStartGame = () => {
    startGame();
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  if (currentMenu === 'shop') {
    return <Shop onBack={() => setCurrentMenu('main')} />;
  }

  if (currentMenu === 'donation') {
    return <DonationMenu onClose={() => setCurrentMenu('main')} />;
  }

  if (currentMenu === 'quiz') {
    return <QuizBuilder onClose={() => setCurrentMenu('main')} />;
  }

  if (currentMenu === 'profile') {
    return <ProfileManager onClose={() => setCurrentMenu('main')} />;
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 flex items-center justify-center">
      <div className="w-full max-w-md mx-4 space-y-6">
        {/* Game Title */}
        <div className="text-center mb-8">
          <h1 className="text-6xl font-fredoka-one text-white mb-2 text-shadow animate-pulse-glow">
            🏃‍♂️ QUIZ DASH
          </h1>
          <p className="text-xl text-white/80 font-fredoka">
            Knowledge Runner
          </p>
        </div>

        {/* Player Profile Card */}
        {currentProfile && (
          <div className="glass-effect rounded-2xl p-4 text-white">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-bold text-lg">{currentProfile.name}</h3>
                <p className="text-sm opacity-80">Level {currentProfile.level}</p>
              </div>
              <div className="text-right">
                {getSupporterBadge() && (
                  <div className="text-2xl mb-1">{getSupporterBadge()}</div>
                )}
                <div className="text-xs opacity-80">{getSupporterTitle()}</div>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-3 text-center text-sm">
              <div>
                <div className="font-bold">{formatNumber(currentProfile.bestScore)}</div>
                <div className="opacity-80">Best Score</div>
              </div>
              <div>
                <div className="font-bold">{formatNumber(currentProfile.totalDistance)}</div>
                <div className="opacity-80">Distance</div>
              </div>
              <div>
                <div className="font-bold">{currentProfile.bestStreak}</div>
                <div className="opacity-80">Best Streak</div>
              </div>
            </div>
            
            <div className="flex justify-between mt-3 pt-3 border-t border-white/20">
              <span>💰 {formatNumber(currentProfile.currentCoins)}</span>
              <span>💎 {formatNumber(currentProfile.currentGems)}</span>
              <span>🧠 {Math.round((currentProfile.correctAnswers / Math.max(currentProfile.totalQuestions, 1)) * 100)}%</span>
            </div>
          </div>
        )}

        {/* Main Menu Buttons */}
        <div className="space-y-3">
          <button 
            className="subway-button w-full text-xl py-4"
            onClick={handleStartGame}
          >
            🚀 START GAME
          </button>
          
          <div className="grid grid-cols-2 gap-3">
            <button 
              className="subway-button secondary"
              onClick={() => setCurrentMenu('shop')}
            >
              🛍️ Shop
            </button>
            <button 
              className="subway-button secondary"
              onClick={() => setCurrentMenu('quiz')}
            >
              📝 Quiz Builder
            </button>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <button 
              className="subway-button secondary"
              onClick={() => setCurrentMenu('profile')}
            >
              👤 Profiles
            </button>
            <button 
              className="subway-button bg-gradient-to-r from-pink-500 to-red-500"
              onClick={() => setCurrentMenu('donation')}
            >
              ❤️ Support Us
            </button>
          </div>
        </div>

        {/* Daily Quests Preview */}
        {currentProfile?.dailyQuests && currentProfile.dailyQuests.length > 0 && (
          <div className="glass-effect rounded-xl p-4 text-white">
            <h4 className="font-bold mb-2">📅 Daily Quests</h4>
            <div className="space-y-2">
              {currentProfile.dailyQuests.slice(0, 2).map(quest => (
                <div key={quest.id} className="flex justify-between text-sm">
                  <span className={quest.isCompleted ? 'line-through opacity-60' : ''}>
                    {quest.title}
                  </span>
                  <span className="opacity-80">
                    {quest.progress}/{quest.target}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Stats */}
        <div className="glass-effect rounded-xl p-4 text-white text-center">
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <div className="text-lg font-bold">{currentProfile?.gamesPlayed || 0}</div>
              <div className="opacity-80">Games Played</div>
            </div>
            <div>
              <div className="text-lg font-bold">
                {currentProfile?.timePlayed ? Math.floor(currentProfile.timePlayed / 60) : 0}m
              </div>
              <div className="opacity-80">Time Played</div>
            </div>
            <div>
              <div className="text-lg font-bold">{currentProfile?.totalQuestions || 0}</div>
              <div className="opacity-80">Questions</div>
            </div>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="flex justify-between items-center">
          <button 
            className="p-3 bg-black/30 rounded-lg text-white"
            onClick={toggleMute}
          >
            {isMuted ? '🔇' : '🔊'}
          </button>
          
          <div className="text-white/60 text-sm">
            v1.0.0
          </div>
          
          <button 
            className="p-3 bg-black/30 rounded-lg text-white"
            onClick={() => {
              // TODO: Add settings menu
              alert('Settings coming soon!');
            }}
          >
            ⚙️
          </button>
        </div>

        {/* Fun motivational messages */}
        <div className="text-center text-white/80 text-sm animate-pulse">
          {[
            "🧠 Challenge your knowledge!",
            "🏃‍♂️ Run towards wisdom!",
            "⚡ Speed up your learning!",
            "🎯 Aim for the high score!",
            "🌟 Every question makes you smarter!"
          ][Math.floor(Date.now() / 10000) % 5]}
        </div>
      </div>
    </div>
  );
}
