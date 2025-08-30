import { create } from "zustand";

interface DonationStore {
  // Donation status
  hasDonated: boolean;
  donationLevel: number; // 0=none, 1=bronze, 2=silver, 3=gold, 4=platinum
  lastDonationPrompt: number;
  totalPrompts: number;
  
  // Donation methods
  paypalNumber: string;
  gcashNumber: string;
  
  // Actions
  markAsDonated: (level: number) => void;
  showDonationPrompt: () => boolean;
  dismissPrompt: () => void;
  generatePayPalLink: (amount?: number) => string;
  copyGCashNumber: () => Promise<boolean>;
  
  // Supporter perks
  getUnlockedCosmetics: () => string[];
  getSupporterBadge: () => string | null;
  getSupporterTitle: () => string;
}

export const useDonationStore = create<DonationStore>((set, get) => ({
  hasDonated: false,
  donationLevel: 0,
  lastDonationPrompt: 0,
  totalPrompts: 0,
  
  paypalNumber: "+639613777353",
  gcashNumber: "09613777353",

  markAsDonated: (level: number) => {
    const currentTime = Date.now();
    
    set({
      hasDonated: true,
      donationLevel: Math.max(get().donationLevel, level),
    });
    
    // Save to localStorage
    localStorage.setItem('donationStatus', JSON.stringify({
      hasDonated: true,
      donationLevel: level,
      donationDate: currentTime,
    }));
    
    // Show thank you message
    setTimeout(() => {
      alert(`💖 Thank you for supporting Quiz Dash! You're now a ${get().getSupporterTitle()}!`);
    }, 100);
  },

  showDonationPrompt: () => {
    const now = Date.now();
    const lastPrompt = get().lastDonationPrompt;
    const timeSinceLastPrompt = now - lastPrompt;
    
    // Don't show prompts to existing donors
    if (get().hasDonated) return false;
    
    // Don't show prompts more than once every 30 minutes
    if (timeSinceLastPrompt < 30 * 60 * 1000) return false;
    
    // Show prompts more frequently after achievements
    return true;
  },

  dismissPrompt: () => {
    set((state) => ({
      lastDonationPrompt: Date.now(),
      totalPrompts: state.totalPrompts + 1,
    }));
  },

  generatePayPalLink: (amount = 5) => {
    const { paypalNumber } = get();
    // Generate PayPal.me link
    return `https://paypal.me/${paypalNumber.replace('+', '')}/${amount}USD`;
  },

  copyGCashNumber: async () => {
    const { gcashNumber } = get();
    
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(gcashNumber);
        return true;
      } else {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = gcashNumber;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        
        return successful;
      }
    } catch (err) {
      console.error('Failed to copy GCash number:', err);
      return false;
    }
  },

  getUnlockedCosmetics: () => {
    const level = get().donationLevel;
    const cosmetics: string[] = [];
    
    if (level >= 1) { // Bronze supporter
      cosmetics.push('supporter_badge_bronze', 'golden_trail', 'supporter_skin_bronze');
    }
    if (level >= 2) { // Silver supporter
      cosmetics.push('supporter_badge_silver', 'rainbow_trail', 'supporter_skin_silver');
    }
    if (level >= 3) { // Gold supporter
      cosmetics.push('supporter_badge_gold', 'lightning_trail', 'supporter_skin_gold', 'pet_brain');
    }
    if (level >= 4) { // Platinum supporter
      cosmetics.push('supporter_badge_platinum', 'cosmic_trail', 'supporter_skin_platinum', 'pet_owl');
    }
    
    return cosmetics;
  },

  getSupporterBadge: () => {
    const level = get().donationLevel;
    
    switch (level) {
      case 1: return '🥉';
      case 2: return '🥈';
      case 3: return '🥇';
      case 4: return '💎';
      default: return null;
    }
  },

  getSupporterTitle: () => {
    const level = get().donationLevel;
    
    switch (level) {
      case 1: return 'Bronze Supporter';
      case 2: return 'Silver Supporter';
      case 3: return 'Gold Supporter';
      case 4: return 'Platinum Legend';
      default: return 'Player';
    }
  },
}));

// Initialize donation store from localStorage
const savedDonationStatus = localStorage.getItem('donationStatus');
if (savedDonationStatus) {
  try {
    const status = JSON.parse(savedDonationStatus);
    useDonationStore.setState({
      hasDonated: status.hasDonated,
      donationLevel: status.donationLevel,
    });
  } catch (error) {
    console.error('Failed to load donation status:', error);
  }
}
