import React, { useState } from 'react';
import { useSaveStore } from '../../lib/stores/useSaveStore';
import { useDonationStore } from '../../lib/stores/useDonationStore';
import { PlayerProfile } from '../../types/game';

interface ProfileManagerProps {
  onClose: () => void;
}

export default function ProfileManager({ onClose }: ProfileManagerProps) {
  const { 
    currentProfile, 
    allProfiles, 
    createProfile, 
    switchProfile, 
    deleteProfile: deleteProfileAction,
    exportData, 
    importData 
  } = useSaveStore();
  const { getSupporterBadge, getSupporterTitle } = useDonationStore();
  
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [showImportExport, setShowImportExport] = useState(false);
  const [importText, setImportText] = useState('');

  const handleCreateProfile = async () => {
    if (!newProfileName.trim()) {
      alert('Please enter a profile name');
      return;
    }
    
    if (allProfiles.some(p => p.name === newProfileName.trim())) {
      alert('A profile with this name already exists');
      return;
    }

    try {
      await createProfile(newProfileName.trim());
      setNewProfileName('');
      setShowCreateForm(false);
    } catch (error) {
      alert('Failed to create profile');
    }
  };

  const handleSwitchProfile = async (profileId: string) => {
    try {
      await switchProfile(profileId);
    } catch (error) {
      alert('Failed to switch profile');
    }
  };

  const handleDeleteProfile = async (profileId: string, profileName: string) => {
    if (allProfiles.length <= 1) {
      alert('Cannot delete the last remaining profile');
      return;
    }

    if (confirm(`Are you sure you want to delete "${profileName}"? This action cannot be undone.`)) {
      try {
        await deleteProfileAction(profileId);
      } catch (error) {
        alert('Failed to delete profile');
      }
    }
  };

  const handleExportProfile = async () => {
    if (!currentProfile) return;
    
    try {
      const data = await exportData();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `quiz_dash_${currentProfile.name}_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      alert('Failed to export profile');
    }
  };

  const handleImportProfile = async () => {
    if (!importText.trim()) {
      alert('Please paste the save data');
      return;
    }

    try {
      await importData(importText);
      setImportText('');
      setShowImportExport(false);
      alert('Profile imported successfully!');
    } catch (error) {
      alert('Failed to import profile: ' + (error instanceof Error ? error.message : 'Invalid data'));
    }
  };

  const handleImportFromFile = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const data = e.target?.result as string;
          await importData(data);
          alert('Profile imported successfully!');
        } catch (error) {
          alert('Failed to import profile: ' + (error instanceof Error ? error.message : 'Invalid file'));
        }
      };
      reader.readAsText(file);
    };
    
    input.click();
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  if (showImportExport) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-purple-600 to-blue-600 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 bg-black/20">
          <button 
            className="p-2 bg-black/30 rounded-lg text-white"
            onClick={() => setShowImportExport(false)}
          >
            ← Back
          </button>
          
          <h1 className="text-2xl font-fredoka-one text-white">📁 Import/Export</h1>
          
          <div className="w-10" /> {/* Spacer */}
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="max-w-md mx-auto space-y-6">
            {/* Export Section */}
            <div className="bg-white/10 rounded-xl p-4 text-white">
              <h3 className="font-bold text-lg mb-4">📤 Export Current Profile</h3>
              <p className="text-sm opacity-80 mb-4">
                Export your current profile data to backup or share with other devices.
              </p>
              <button 
                className="subway-button w-full"
                onClick={handleExportProfile}
                disabled={!currentProfile}
              >
                💾 Export {currentProfile?.name || 'Profile'}
              </button>
            </div>

            {/* Import Section */}
            <div className="bg-white/10 rounded-xl p-4 text-white">
              <h3 className="font-bold text-lg mb-4">📥 Import Profile</h3>
              
              <div className="space-y-4">
                <div>
                  <button 
                    className="subway-button secondary w-full"
                    onClick={handleImportFromFile}
                  >
                    📁 Choose File
                  </button>
                </div>
                
                <div className="text-center text-sm opacity-60">OR</div>
                
                <div>
                  <label className="block text-sm font-semibold mb-2">Paste Save Data:</label>
                  <textarea
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                    className="w-full px-3 py-2 bg-black/30 rounded-lg text-white text-xs"
                    placeholder="Paste your exported profile data here..."
                    rows={6}
                  />
                </div>
                
                <button 
                  className="subway-button w-full"
                  onClick={handleImportProfile}
                  disabled={!importText.trim()}
                >
                  📥 Import Profile
                </button>
              </div>
            </div>

            {/* Warning */}
            <div className="bg-orange-500/20 border border-orange-500 rounded-xl p-4 text-white">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">⚠️</span>
                <span className="font-bold">Important</span>
              </div>
              <div className="text-sm space-y-1">
                <p>• Imported profiles will be added to your existing profiles</p>
                <p>• Names will be modified if conflicts exist</p>
                <p>• Make sure to backup your current data before importing</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-600 to-blue-600 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-black/20">
        <button 
          className="p-2 bg-black/30 rounded-lg text-white"
          onClick={onClose}
        >
          ← Back
        </button>
        
        <h1 className="text-2xl font-fredoka-one text-white">👤 Profiles</h1>
        
        <div className="flex gap-2">
          <button 
            className="subway-button secondary text-sm"
            onClick={() => setShowImportExport(true)}
          >
            📁 Import/Export
          </button>
          <button 
            className="subway-button text-sm"
            onClick={() => setShowCreateForm(true)}
          >
            ➕ New
          </button>
        </div>
      </div>

      {/* Create Profile Form */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-3xl p-6 max-w-sm w-full text-white">
            <h3 className="text-xl font-bold mb-4">🆕 Create New Profile</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Profile Name</label>
                <input
                  type="text"
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  className="w-full px-3 py-2 bg-black/30 rounded-lg text-white"
                  placeholder="Enter name..."
                  maxLength={20}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateProfile()}
                />
              </div>
              
              <div className="flex gap-3">
                <button 
                  className="subway-button flex-1"
                  onClick={handleCreateProfile}
                  disabled={!newProfileName.trim()}
                >
                  ✓ Create
                </button>
                <button 
                  className="subway-button secondary flex-1"
                  onClick={() => {
                    setShowCreateForm(false);
                    setNewProfileName('');
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Profiles List */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-4">
          {allProfiles.map(profile => {
            const isActive = currentProfile?.id === profile.id;
            const accuracy = profile.totalQuestions > 0 
              ? Math.round((profile.correctAnswers / profile.totalQuestions) * 100) 
              : 0;

            return (
              <div 
                key={profile.id} 
                className={`rounded-xl p-4 text-white relative ${
                  isActive 
                    ? 'bg-gradient-to-r from-yellow-500 to-orange-500 animate-pulse-glow' 
                    : 'bg-white/10 hover:bg-white/20'
                } transition-all cursor-pointer`}
                onClick={() => !isActive && handleSwitchProfile(profile.id)}
              >
                {/* Active indicator */}
                {isActive && (
                  <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded">
                    ACTIVE
                  </div>
                )}

                {/* Profile Header */}
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-xl flex items-center gap-2">
                      {profile.name}
                      {getSupporterBadge() && currentProfile?.id === profile.id && (
                        <span className="text-lg">{getSupporterBadge()}</span>
                      )}
                    </h3>
                    <p className="text-sm opacity-80">
                      Level {profile.level} • {getSupporterTitle()}
                    </p>
                    <p className="text-xs opacity-60">
                      Created {new Date(profile.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  
                  {!isActive && allProfiles.length > 1 && (
                    <button 
                      className="p-2 bg-red-600 rounded text-xs hover:bg-red-700"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteProfile(profile.id, profile.name);
                      }}
                    >
                      🗑️
                    </button>
                  )}
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-3 text-center text-sm mb-3">
                  <div>
                    <div className="font-bold">{formatNumber(profile.bestScore)}</div>
                    <div className="opacity-80">Best Score</div>
                  </div>
                  <div>
                    <div className="font-bold">{formatNumber(profile.totalDistance)}</div>
                    <div className="opacity-80">Distance (m)</div>
                  </div>
                  <div>
                    <div className="font-bold">{profile.bestStreak}</div>
                    <div className="opacity-80">Best Streak</div>
                  </div>
                </div>

                {/* Additional Stats */}
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-black/20 rounded p-2">
                    <div className="font-bold">{profile.gamesPlayed}</div>
                    <div className="opacity-80">Games Played</div>
                  </div>
                  <div className="bg-black/20 rounded p-2">
                    <div className="font-bold">{formatTime(profile.timePlayed)}</div>
                    <div className="opacity-80">Time Played</div>
                  </div>
                  <div className="bg-black/20 rounded p-2">
                    <div className="font-bold">{profile.totalQuestions}</div>
                    <div className="opacity-80">Questions</div>
                  </div>
                  <div className="bg-black/20 rounded p-2">
                    <div className="font-bold">{accuracy}%</div>
                    <div className="opacity-80">Accuracy</div>
                  </div>
                </div>

                {/* Resources */}
                <div className="flex justify-between mt-3 pt-3 border-t border-white/20">
                  <span>💰 {formatNumber(profile.currentCoins)}</span>
                  <span>💎 {formatNumber(profile.currentGems)}</span>
                  <span className="text-xs opacity-70">
                    Last played: {new Date(profile.lastPlayed).toLocaleDateString()}
                  </span>
                </div>
              </div>
            );
          })}
          
          {allProfiles.length === 0 && (
            <div className="text-center text-white/80 py-12">
              <div className="text-4xl mb-4">👤</div>
              <div>No profiles found</div>
              <div className="text-sm mt-2">Create your first profile to get started!</div>
            </div>
          )}
        </div>
      </div>

      {/* Footer Info */}
      <div className="p-4 bg-black/20 text-center text-white/80 text-sm">
        <div className="mb-2">💾 All data is stored locally on your device</div>
        <div className="text-xs opacity-60">
          Use Import/Export to backup or transfer profiles between devices
        </div>
      </div>
    </div>
  );
}
