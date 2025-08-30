import { create } from "zustand";
import { PlayerProfile, Achievement, DailyQuest, Cosmetic } from "../../types/game";
import { saveProfile, loadProfile, getAllProfiles, deleteProfile, exportSaveData, importSaveData } from "../saveSystem";

interface SaveStore {
  currentProfile: PlayerProfile | null;
  allProfiles: PlayerProfile[];
  isLoading: boolean;
  
  // Profile management
  createProfile: (name: string) => Promise<void>;
  loadCurrentProfile: () => Promise<void>;
  switchProfile: (profileId: string) => Promise<void>;
  deleteProfile: (profileId: string) => Promise<void>;
  saveCurrentProfile: () => Promise<void>;
  
  // Profile updates
  updateStats: (stats: Partial<PlayerProfile>) => void;
  addCoins: (amount: number) => void;
  addGems: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  spendGems: (amount: number) => boolean;
  unlockCosmetic: (cosmeticId: string) => void;
  equipCosmetic: (type: string, cosmeticId: string) => void;
  
  // Achievements and quests
  updateAchievement: (achievementId: string, progress: number) => void;
  completeQuest: (questId: string) => void;
  refreshDailyQuests: () => void;
  
  // Supporter status
  updateDonorStatus: (level: number) => void;
  
  // Import/Export
  exportData: () => Promise<string>;
  importData: (data: string) => Promise<void>;
}

export const useSaveStore = create<SaveStore>((set, get) => ({
  currentProfile: null,
  allProfiles: [],
  isLoading: true,

  createProfile: async (name: string) => {
    const newProfile: PlayerProfile = {
      id: Date.now().toString(),
      name,
      createdAt: Date.now(),
      lastPlayed: Date.now(),
      
      // Stats
      totalDistance: 0,
      totalCoins: 0,
      totalGems: 0,
      totalQuestions: 0,
      correctAnswers: 0,
      bestScore: 0,
      bestStreak: 0,
      timePlayed: 0,
      gamesPlayed: 0,
      
      // Progress
      level: 1,
      experience: 0,
      currentCoins: 100, // Starting coins
      currentGems: 5, // Starting gems
      unlockedCosmetics: ['default_skin', 'default_trail'],
      equippedCosmetics: {
        skin: 'default_skin',
        trail: 'default_trail',
      },
      
      // Achievements and quests
      achievements: [],
      dailyQuests: [],
      lastQuestRefresh: Date.now(),
      
      // Supporter status
      isDonor: false,
      donationLevel: 0,
      
      // Settings
      settings: {
        musicVolume: 0.7,
        sfxVolume: 0.8,
        showTouchControls: true,
        reducedMotion: false,
        autoSave: true,
      },
    };

    await saveProfile(newProfile);
    
    set((state) => ({
      currentProfile: newProfile,
      allProfiles: [...state.allProfiles, newProfile],
    }));
  },

  loadCurrentProfile: async () => {
    set({ isLoading: true });
    
    try {
      const profiles = await getAllProfiles();
      const currentId = localStorage.getItem('currentProfileId');
      
      let currentProfile = null;
      if (currentId) {
        currentProfile = await loadProfile(currentId);
      }
      
      // If no current profile or it doesn't exist, use the first available or create default
      if (!currentProfile) {
        if (profiles.length > 0) {
          currentProfile = profiles[0];
          localStorage.setItem('currentProfileId', currentProfile.id);
        } else {
          // Create default profile
          await get().createProfile('Player');
          return; // createProfile will set the profile
        }
      }
      
      set({
        currentProfile,
        allProfiles: profiles,
        isLoading: false,
      });
    } catch (error) {
      console.error('Failed to load profile:', error);
      set({ isLoading: false });
    }
  },

  switchProfile: async (profileId: string) => {
    const profile = await loadProfile(profileId);
    if (profile) {
      localStorage.setItem('currentProfileId', profileId);
      set({ currentProfile: profile });
    }
  },

  deleteProfile: async (profileId: string) => {
    await deleteProfile(profileId);
    const profiles = await getAllProfiles();
    
    set((state) => {
      const newAllProfiles = profiles;
      let newCurrentProfile = state.currentProfile;
      
      // If we deleted the current profile, switch to another one
      if (state.currentProfile?.id === profileId) {
        newCurrentProfile = newAllProfiles.length > 0 ? newAllProfiles[0] : null;
        if (newCurrentProfile) {
          localStorage.setItem('currentProfileId', newCurrentProfile.id);
        } else {
          localStorage.removeItem('currentProfileId');
        }
      }
      
      return {
        currentProfile: newCurrentProfile,
        allProfiles: newAllProfiles,
      };
    });
  },

  saveCurrentProfile: async () => {
    const { currentProfile } = get();
    if (currentProfile) {
      await saveProfile({ ...currentProfile, lastPlayed: Date.now() });
    }
  },

  updateStats: (stats: Partial<PlayerProfile>) => {
    set((state) => {
      if (!state.currentProfile) return {};
      
      const updatedProfile = { ...state.currentProfile, ...stats };
      
      // Auto-save if enabled
      if (updatedProfile.settings.autoSave) {
        saveProfile(updatedProfile);
      }
      
      return { currentProfile: updatedProfile };
    });
  },

  addCoins: (amount: number) => {
    set((state) => {
      if (!state.currentProfile) return {};
      
      const updatedProfile = {
        ...state.currentProfile,
        currentCoins: state.currentProfile.currentCoins + amount,
        totalCoins: state.currentProfile.totalCoins + amount,
      };
      
      if (updatedProfile.settings.autoSave) {
        saveProfile(updatedProfile);
      }
      
      return { currentProfile: updatedProfile };
    });
  },

  addGems: (amount: number) => {
    set((state) => {
      if (!state.currentProfile) return {};
      
      const updatedProfile = {
        ...state.currentProfile,
        currentGems: state.currentProfile.currentGems + amount,
        totalGems: state.currentProfile.totalGems + amount,
      };
      
      if (updatedProfile.settings.autoSave) {
        saveProfile(updatedProfile);
      }
      
      return { currentProfile: updatedProfile };
    });
  },

  spendCoins: (amount: number) => {
    const { currentProfile } = get();
    if (!currentProfile || currentProfile.currentCoins < amount) {
      return false;
    }
    
    set((state) => {
      if (!state.currentProfile) return {};
      
      const updatedProfile = {
        ...state.currentProfile,
        currentCoins: state.currentProfile.currentCoins - amount,
      };
      
      if (updatedProfile.settings.autoSave) {
        saveProfile(updatedProfile);
      }
      
      return { currentProfile: updatedProfile };
    });
    
    return true;
  },

  spendGems: (amount: number) => {
    const { currentProfile } = get();
    if (!currentProfile || currentProfile.currentGems < amount) {
      return false;
    }
    
    set((state) => {
      if (!state.currentProfile) return {};
      
      const updatedProfile = {
        ...state.currentProfile,
        currentGems: state.currentProfile.currentGems - amount,
      };
      
      if (updatedProfile.settings.autoSave) {
        saveProfile(updatedProfile);
      }
      
      return { currentProfile: updatedProfile };
    });
    
    return true;
  },

  unlockCosmetic: (cosmeticId: string) => {
    set((state) => {
      if (!state.currentProfile) return {};
      
      const updatedProfile = {
        ...state.currentProfile,
        unlockedCosmetics: Array.from(new Set([...state.currentProfile.unlockedCosmetics, cosmeticId])),
      };
      
      if (updatedProfile.settings.autoSave) {
        saveProfile(updatedProfile);
      }
      
      return { currentProfile: updatedProfile };
    });
  },

  equipCosmetic: (type: string, cosmeticId: string) => {
    set((state) => {
      if (!state.currentProfile) return {};
      
      const updatedProfile = {
        ...state.currentProfile,
        equippedCosmetics: {
          ...state.currentProfile.equippedCosmetics,
          [type]: cosmeticId,
        },
      };
      
      if (updatedProfile.settings.autoSave) {
        saveProfile(updatedProfile);
      }
      
      return { currentProfile: updatedProfile };
    });
  },

  updateAchievement: (achievementId: string, progress: number) => {
    set((state) => {
      if (!state.currentProfile) return {};
      
      const achievements = state.currentProfile.achievements.map(achievement => {
        if (achievement.id === achievementId) {
          const newProgress = Math.min(progress, achievement.requirement);
          return {
            ...achievement,
            progress: newProgress,
            isUnlocked: newProgress >= achievement.requirement,
          };
        }
        return achievement;
      });
      
      const updatedProfile = {
        ...state.currentProfile,
        achievements,
      };
      
      if (updatedProfile.settings.autoSave) {
        saveProfile(updatedProfile);
      }
      
      return { currentProfile: updatedProfile };
    });
  },

  completeQuest: (questId: string) => {
    set((state) => {
      if (!state.currentProfile) return {};
      
      const dailyQuests = state.currentProfile.dailyQuests.map(quest => {
        if (quest.id === questId && !quest.isCompleted) {
          return { ...quest, isCompleted: true };
        }
        return quest;
      });
      
      const updatedProfile = {
        ...state.currentProfile,
        dailyQuests,
      };
      
      if (updatedProfile.settings.autoSave) {
        saveProfile(updatedProfile);
      }
      
      return { currentProfile: updatedProfile };
    });
  },

  refreshDailyQuests: () => {
    // This would be called daily to refresh quests
    // Implementation would generate new daily quests
  },

  updateDonorStatus: (level: number) => {
    set((state) => {
      if (!state.currentProfile) return {};
      
      const updatedProfile = {
        ...state.currentProfile,
        isDonor: level > 0,
        donationLevel: level,
        donationDate: Date.now(),
      };
      
      if (updatedProfile.settings.autoSave) {
        saveProfile(updatedProfile);
      }
      
      return { currentProfile: updatedProfile };
    });
  },

  exportData: async () => {
    const { currentProfile } = get();
    if (!currentProfile) throw new Error('No profile to export');
    
    return await exportSaveData(currentProfile);
  },

  importData: async (data: string) => {
    const profile = await importSaveData(data);
    
    set((state) => ({
      currentProfile: profile,
      allProfiles: [...state.allProfiles.filter(p => p.id !== profile.id), profile],
    }));
  },
}));
