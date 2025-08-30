import { PlayerProfile } from "../types/game";
import { QuizPack } from "../types/quiz";

const SAVE_KEYS = {
  PROFILES: 'quizDash_profiles',
  QUIZ_PACKS: 'quizDash_quizPacks',
  SETTINGS: 'quizDash_settings',
  CURRENT_PROFILE: 'quizDash_currentProfile',
};

// Initialize save system
export function initializeSaveSystem() {
  // Ensure localStorage is available
  if (typeof localStorage === 'undefined') {
    console.warn('localStorage not available, save system disabled');
    return;
  }
  
  // Initialize empty arrays if not present
  if (!localStorage.getItem(SAVE_KEYS.PROFILES)) {
    localStorage.setItem(SAVE_KEYS.PROFILES, JSON.stringify([]));
  }
  
  if (!localStorage.getItem(SAVE_KEYS.QUIZ_PACKS)) {
    localStorage.setItem(SAVE_KEYS.QUIZ_PACKS, JSON.stringify([]));
  }
}

// Profile management
export async function saveProfile(profile: PlayerProfile): Promise<void> {
  try {
    const profiles = await getAllProfiles();
    const existingIndex = profiles.findIndex(p => p.id === profile.id);
    
    if (existingIndex >= 0) {
      profiles[existingIndex] = profile;
    } else {
      profiles.push(profile);
    }
    
    localStorage.setItem(SAVE_KEYS.PROFILES, JSON.stringify(profiles));
  } catch (error) {
    console.error('Failed to save profile:', error);
    throw new Error('Failed to save profile');
  }
}

export async function loadProfile(profileId: string): Promise<PlayerProfile | null> {
  try {
    const profiles = await getAllProfiles();
    return profiles.find(p => p.id === profileId) || null;
  } catch (error) {
    console.error('Failed to load profile:', error);
    return null;
  }
}

export async function getAllProfiles(): Promise<PlayerProfile[]> {
  try {
    const profilesJson = localStorage.getItem(SAVE_KEYS.PROFILES);
    return profilesJson ? JSON.parse(profilesJson) : [];
  } catch (error) {
    console.error('Failed to get profiles:', error);
    return [];
  }
}

export async function deleteProfile(profileId: string): Promise<void> {
  try {
    const profiles = await getAllProfiles();
    const filteredProfiles = profiles.filter(p => p.id !== profileId);
    localStorage.setItem(SAVE_KEYS.PROFILES, JSON.stringify(filteredProfiles));
  } catch (error) {
    console.error('Failed to delete profile:', error);
    throw new Error('Failed to delete profile');
  }
}

// Quiz pack management
export async function saveQuizPack(pack: QuizPack): Promise<void> {
  try {
    const packs = await getAllQuizPacks();
    const existingIndex = packs.findIndex(p => p.id === pack.id);
    
    if (existingIndex >= 0) {
      packs[existingIndex] = pack;
    } else {
      packs.push(pack);
    }
    
    localStorage.setItem(SAVE_KEYS.QUIZ_PACKS, JSON.stringify(packs));
  } catch (error) {
    console.error('Failed to save quiz pack:', error);
    throw new Error('Failed to save quiz pack');
  }
}

export async function getAllQuizPacks(): Promise<QuizPack[]> {
  try {
    const packsJson = localStorage.getItem(SAVE_KEYS.QUIZ_PACKS);
    return packsJson ? JSON.parse(packsJson) : [];
  } catch (error) {
    console.error('Failed to get quiz packs:', error);
    return [];
  }
}

export async function deleteQuizPack(packId: string): Promise<void> {
  try {
    const packs = await getAllQuizPacks();
    const filteredPacks = packs.filter(p => p.id !== packId);
    localStorage.setItem(SAVE_KEYS.QUIZ_PACKS, JSON.stringify(filteredPacks));
  } catch (error) {
    console.error('Failed to delete quiz pack:', error);
    throw new Error('Failed to delete quiz pack');
  }
}

// Import/Export functionality
export async function exportSaveData(profile: PlayerProfile): Promise<string> {
  try {
    const quizPacks = await getAllQuizPacks();
    const customPacks = quizPacks.filter(pack => pack.isCustom);
    
    const saveData = {
      version: '1.0',
      exportDate: new Date().toISOString(),
      profile,
      customQuizPacks: customPacks,
      metadata: {
        gameVersion: '1.0.0',
        totalGames: profile.gamesPlayed,
        totalTime: profile.timePlayed,
      },
    };
    
    return JSON.stringify(saveData, null, 2);
  } catch (error) {
    console.error('Failed to export save data:', error);
    throw new Error('Failed to export save data');
  }
}

export async function importSaveData(data: string): Promise<PlayerProfile> {
  try {
    const saveData = JSON.parse(data);
    
    if (!saveData.profile) {
      throw new Error('Invalid save data: missing profile');
    }
    
    // Validate profile structure
    const profile = saveData.profile as PlayerProfile;
    if (!profile.id || !profile.name) {
      throw new Error('Invalid save data: invalid profile structure');
    }
    
    // Generate new ID to avoid conflicts
    const importedProfile: PlayerProfile = {
      ...profile,
      id: `imported_${Date.now()}`,
      name: `${profile.name} (Imported)`,
    };
    
    // Save the imported profile
    await saveProfile(importedProfile);
    
    // Import custom quiz packs if any
    if (saveData.customQuizPacks && Array.isArray(saveData.customQuizPacks)) {
      for (const pack of saveData.customQuizPacks) {
        const importedPack: QuizPack = {
          ...pack,
          id: `imported_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        };
        await saveQuizPack(importedPack);
      }
    }
    
    return importedProfile;
  } catch (error) {
    console.error('Failed to import save data:', error);
    throw new Error(`Failed to import save data: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// File operations for quiz packs
export function exportQuizPackToFile(pack: QuizPack): void {
  try {
    const data = JSON.stringify(pack, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${pack.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.quizpack`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Failed to export quiz pack:', error);
    throw new Error('Failed to export quiz pack');
  }
}

export function importQuizPackFromFile(): Promise<QuizPack> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.quizpack,.json';
    
    input.onchange = (event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (!file) {
        reject(new Error('No file selected'));
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = e.target?.result as string;
          const pack = JSON.parse(data) as QuizPack;
          
          // Validate pack structure
          if (!pack.id || !pack.name || !Array.isArray(pack.questions)) {
            reject(new Error('Invalid quiz pack format'));
            return;
          }
          
          // Generate new ID to avoid conflicts
          const importedPack: QuizPack = {
            ...pack,
            id: `imported_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            isCustom: true,
          };
          
          resolve(importedPack);
        } catch (error) {
          reject(new Error('Failed to parse quiz pack file'));
        }
      };
      
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    };
    
    input.click();
  });
}

// Backup and restore
export async function createBackup(): Promise<string> {
  try {
    const profiles = await getAllProfiles();
    const quizPacks = await getAllQuizPacks();
    
    const backup = {
      version: '1.0',
      backupDate: new Date().toISOString(),
      profiles,
      quizPacks,
    };
    
    return JSON.stringify(backup, null, 2);
  } catch (error) {
    console.error('Failed to create backup:', error);
    throw new Error('Failed to create backup');
  }
}

export async function restoreFromBackup(data: string): Promise<void> {
  try {
    const backup = JSON.parse(data);
    
    if (!backup.profiles || !backup.quizPacks) {
      throw new Error('Invalid backup format');
    }
    
    // Clear existing data
    localStorage.removeItem(SAVE_KEYS.PROFILES);
    localStorage.removeItem(SAVE_KEYS.QUIZ_PACKS);
    
    // Restore data
    localStorage.setItem(SAVE_KEYS.PROFILES, JSON.stringify(backup.profiles));
    localStorage.setItem(SAVE_KEYS.QUIZ_PACKS, JSON.stringify(backup.quizPacks));
  } catch (error) {
    console.error('Failed to restore backup:', error);
    throw new Error('Failed to restore backup');
  }
}

// Utility functions
export function getSaveSize(): number {
  let total = 0;
  for (const key in localStorage) {
    if (key.startsWith('quizDash_')) {
      total += localStorage[key].length;
    }
  }
  return total;
}

export function formatSaveSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function clearAllSaveData(): Promise<void> {
  return new Promise((resolve) => {
    const keys = Object.values(SAVE_KEYS);
    keys.forEach(key => localStorage.removeItem(key));
    resolve();
  });
}
