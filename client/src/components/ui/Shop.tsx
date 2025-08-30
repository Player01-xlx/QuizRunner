import React, { useState } from 'react';
import { useSaveStore } from '../../lib/stores/useSaveStore';
import { useDonationStore } from '../../lib/stores/useDonationStore';
import { Cosmetic } from '../../types/game';

interface ShopProps {
  onBack: () => void;
}

export default function Shop({ onBack }: ShopProps) {
  const { currentProfile, spendCoins, spendGems, unlockCosmetic, equipCosmetic } = useSaveStore();
  const { getUnlockedCosmetics, donationLevel } = useDonationStore();
  const [selectedCategory, setSelectedCategory] = useState<'skins' | 'trails' | 'pets' | 'badges'>('skins');

  // Available cosmetics in the shop
  const cosmetics: Cosmetic[] = [
    // Skins
    {
      id: 'default_skin',
      type: 'skin',
      name: 'Default Runner',
      description: 'The classic Quiz Dash runner',
      rarity: 'common',
      price: {},
      isUnlocked: true,
    },
    {
      id: 'speed_skin',
      type: 'skin',
      name: 'Speed Demon',
      description: 'For those who love the rush',
      rarity: 'rare',
      price: { coins: 1000 },
      isUnlocked: currentProfile?.unlockedCosmetics.includes('speed_skin') || false,
    },
    {
      id: 'scholar_skin',
      type: 'skin',
      name: 'Scholar Supreme',
      description: 'The ultimate knowledge seeker',
      rarity: 'epic',
      price: { gems: 50 },
      isUnlocked: currentProfile?.unlockedCosmetics.includes('scholar_skin') || false,
    },
    {
      id: 'supporter_skin_bronze',
      type: 'skin',
      name: 'Bronze Supporter',
      description: 'Thank you for supporting Quiz Dash!',
      rarity: 'supporter',
      price: { donation: true },
      isUnlocked: getUnlockedCosmetics().includes('supporter_skin_bronze'),
    },
    {
      id: 'supporter_skin_gold',
      type: 'skin',
      name: 'Golden Legend',
      description: 'Only for our most generous supporters!',
      rarity: 'supporter',
      price: { donation: true },
      isUnlocked: getUnlockedCosmetics().includes('supporter_skin_gold'),
    },

    // Trails
    {
      id: 'default_trail',
      type: 'trail',
      name: 'Basic Trail',
      description: 'Simple and clean',
      rarity: 'common',
      price: {},
      isUnlocked: true,
    },
    {
      id: 'rainbow_trail',
      type: 'trail',
      name: 'Rainbow Rush',
      description: 'Leave a rainbow in your wake',
      rarity: 'epic',
      price: { coins: 2000 },
      isUnlocked: currentProfile?.unlockedCosmetics.includes('rainbow_trail') || false,
    },
    {
      id: 'lightning_trail',
      type: 'trail',
      name: 'Lightning Bolt',
      description: 'Electric speed visualization',
      rarity: 'legendary',
      price: { gems: 100 },
      isUnlocked: currentProfile?.unlockedCosmetics.includes('lightning_trail') || false,
    },
    {
      id: 'golden_trail',
      type: 'trail',
      name: 'Golden Path',
      description: 'For our valued supporters',
      rarity: 'supporter',
      price: { donation: true },
      isUnlocked: getUnlockedCosmetics().includes('golden_trail'),
    },

    // Pets
    {
      id: 'pet_brain',
      type: 'pet',
      name: 'Knowledge Orb',
      description: 'A floating brain to boost your IQ',
      rarity: 'epic',
      price: { gems: 75 },
      isUnlocked: currentProfile?.unlockedCosmetics.includes('pet_brain') || false,
    },
    {
      id: 'pet_owl',
      type: 'pet',
      name: 'Wisdom Owl',
      description: 'The wise companion for platinum supporters',
      rarity: 'supporter',
      price: { donation: true },
      isUnlocked: getUnlockedCosmetics().includes('pet_owl'),
    },

    // Badges
    {
      id: 'supporter_badge_bronze',
      type: 'badge',
      name: 'Bronze Supporter',
      description: 'Thank you for your support!',
      rarity: 'supporter',
      price: { donation: true },
      isUnlocked: getUnlockedCosmetics().includes('supporter_badge_bronze'),
    },
    {
      id: 'supporter_badge_platinum',
      type: 'badge',
      name: 'Platinum Legend',
      description: 'The ultimate supporter status',
      rarity: 'supporter',
      price: { donation: true },
      isUnlocked: getUnlockedCosmetics().includes('supporter_badge_platinum'),
    },
  ];

  const filteredCosmetics = cosmetics.filter(item => item.type === selectedCategory);

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'from-gray-500 to-gray-600';
      case 'rare': return 'from-blue-500 to-blue-600';
      case 'epic': return 'from-purple-500 to-purple-600';
      case 'legendary': return 'from-yellow-500 to-orange-500';
      case 'supporter': return 'from-pink-500 to-red-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getRarityIcon = (rarity: string) => {
    switch (rarity) {
      case 'common': return '⚪';
      case 'rare': return '🔵';
      case 'epic': return '🟣';
      case 'legendary': return '🟡';
      case 'supporter': return '❤️';
      default: return '⚪';
    }
  };

  const canPurchase = (cosmetic: Cosmetic) => {
    if (cosmetic.isUnlocked) return false;
    if (cosmetic.price.donation) return false; // Donation items can't be purchased
    if (cosmetic.price.coins && (currentProfile?.currentCoins || 0) < cosmetic.price.coins) return false;
    if (cosmetic.price.gems && (currentProfile?.currentGems || 0) < cosmetic.price.gems) return false;
    return true;
  };

  const handlePurchase = (cosmetic: Cosmetic) => {
    if (!canPurchase(cosmetic)) return;

    if (cosmetic.price.coins && spendCoins(cosmetic.price.coins)) {
      unlockCosmetic(cosmetic.id);
    } else if (cosmetic.price.gems && spendGems(cosmetic.price.gems)) {
      unlockCosmetic(cosmetic.id);
    }
  };

  const handleEquip = (cosmetic: Cosmetic) => {
    if (cosmetic.isUnlocked) {
      equipCosmetic(cosmetic.type, cosmetic.id);
    }
  };

  const isEquipped = (cosmetic: Cosmetic) => {
    return currentProfile?.equippedCosmetics[cosmetic.type] === cosmetic.id;
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-600 to-blue-600 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-black/20">
        <button 
          className="p-2 bg-black/30 rounded-lg text-white"
          onClick={onBack}
        >
          ← Back
        </button>
        
        <h1 className="text-2xl font-fredoka-one text-white">🛍️ SHOP</h1>
        
        <div className="flex gap-4 text-white">
          <span>💰 {currentProfile?.currentCoins || 0}</span>
          <span>💎 {currentProfile?.currentGems || 0}</span>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex p-4 gap-2 bg-black/10">
        {(['skins', 'trails', 'pets', 'badges'] as const).map(category => (
          <button
            key={category}
            className={`px-4 py-2 rounded-lg font-semibold capitalize transition-all ${
              selectedCategory === category
                ? 'bg-white text-purple-600'
                : 'bg-white/20 text-white hover:bg-white/30'
            }`}
            onClick={() => setSelectedCategory(category)}
          >
            {category === 'skins' && '👤'} 
            {category === 'trails' && '✨'} 
            {category === 'pets' && '🐾'} 
            {category === 'badges' && '🏅'} 
            {category}
          </button>
        ))}
      </div>

      {/* Items Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCosmetics.map(cosmetic => (
            <div 
              key={cosmetic.id} 
              className={`bg-gradient-to-br ${getRarityColor(cosmetic.rarity)} rounded-xl p-4 text-white relative`}
            >
              {/* Rarity indicator */}
              <div className="absolute top-2 right-2 text-2xl">
                {getRarityIcon(cosmetic.rarity)}
              </div>

              {/* Equipped indicator */}
              {isEquipped(cosmetic) && (
                <div className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded">
                  EQUIPPED
                </div>
              )}

              <div className="mt-6">
                <h3 className="font-bold text-lg mb-1">{cosmetic.name}</h3>
                <p className="text-sm opacity-90 mb-3">{cosmetic.description}</p>
                
                <div className="text-xs opacity-80 mb-3 capitalize">
                  {cosmetic.rarity} {cosmetic.type}
                </div>

                {/* Price or Status */}
                <div className="flex justify-between items-center">
                  {cosmetic.isUnlocked ? (
                    <button
                      className={`px-4 py-2 rounded-lg font-semibold ${
                        isEquipped(cosmetic)
                          ? 'bg-green-600 text-white cursor-default'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                      onClick={() => handleEquip(cosmetic)}
                      disabled={isEquipped(cosmetic)}
                    >
                      {isEquipped(cosmetic) ? '✓ Equipped' : 'Equip'}
                    </button>
                  ) : cosmetic.price.donation ? (
                    <div className="text-sm">
                      {donationLevel >= 1 ? (
                        <button
                          className="px-4 py-2 bg-pink-600 text-white rounded-lg font-semibold"
                          onClick={() => unlockCosmetic(cosmetic.id)}
                        >
                          Claim
                        </button>
                      ) : (
                        <span className="text-pink-200">❤️ Supporter Only</span>
                      )}
                    </div>
                  ) : (
                    <button
                      className={`px-4 py-2 rounded-lg font-semibold ${
                        canPurchase(cosmetic)
                          ? 'bg-yellow-600 text-white hover:bg-yellow-700'
                          : 'bg-gray-600 text-gray-300 cursor-not-allowed'
                      }`}
                      onClick={() => handlePurchase(cosmetic)}
                      disabled={!canPurchase(cosmetic)}
                    >
                      {cosmetic.price.coins && `💰 ${cosmetic.price.coins}`}
                      {cosmetic.price.gems && `💎 ${cosmetic.price.gems}`}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredCosmetics.length === 0 && (
          <div className="text-center text-white/80 py-12">
            <div className="text-4xl mb-4">🔍</div>
            <div>No {selectedCategory} available yet!</div>
            <div className="text-sm mt-2">Check back later for new items.</div>
          </div>
        )}
      </div>

      {/* Support Message */}
      <div className="p-4 bg-black/20 text-center text-white/80 text-sm">
        💡 Support Quiz Dash to unlock exclusive cosmetics and help keep the game free for everyone!
      </div>
    </div>
  );
}
