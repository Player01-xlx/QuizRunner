import React, { useState } from 'react';
import { useDonationStore } from '../../lib/stores/useDonationStore';
import { useSaveStore } from '../../lib/stores/useSaveStore';
import { QRCode } from './qr-code';

interface DonationMenuProps {
  onClose: () => void;
}

export default function DonationMenu({ onClose }: DonationMenuProps) {
  const { 
    paypalNumber, 
    gcashNumber, 
    generatePayPalLink, 
    copyGCashNumber, 
    markAsDonated,
    donationLevel 
  } = useDonationStore();
  const { updateDonorStatus } = useSaveStore();
  
  const [selectedAmount, setSelectedAmount] = useState(5);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  const donationTiers = [
    { level: 1, name: 'Bronze Supporter', amount: 5, perks: ['🥉 Bronze Badge', '✨ Golden Trail', '👤 Special Skin'] },
    { level: 2, name: 'Silver Supporter', amount: 15, perks: ['🥈 Silver Badge', '🌈 Rainbow Trail', '👑 Premium Skin'] },
    { level: 3, name: 'Gold Supporter', amount: 25, perks: ['🥇 Gold Badge', '⚡ Lightning Trail', '🧠 Brain Pet'] },
    { level: 4, name: 'Platinum Legend', amount: 50, perks: ['💎 Platinum Badge', '🌟 Cosmic Trail', '🦉 Wisdom Owl'] },
  ];

  const handlePayPalDonate = () => {
    const link = generatePayPalLink(selectedAmount);
    window.open(link, '_blank');
    setShowConfirmation(true);
  };

  const handleGCashCopy = async () => {
    const success = await copyGCashNumber();
    if (success) {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
      setShowConfirmation(true);
    }
  };

  const handleMarkAsDonated = (level: number) => {
    markAsDonated(level);
    updateDonorStatus(level);
    setShowConfirmation(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-3xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto text-white">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-fredoka-one">❤️ Support Quiz Dash</h2>
          <button 
            className="p-2 bg-black/30 rounded-lg"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {!showConfirmation ? (
          <>
            {/* Motivation Message */}
            <div className="bg-black/20 rounded-xl p-4 mb-6">
              <h3 className="font-bold text-lg mb-2">🌟 Why Support Us?</h3>
              <div className="text-sm space-y-1">
                <p>• Keep Quiz Dash completely free for everyone</p>
                <p>• Help us add new features and quiz content</p>
                <p>• Support indie game development</p>
                <p>• Get exclusive cosmetics and recognition</p>
              </div>
            </div>

            {/* Donation Tiers */}
            <div className="space-y-3 mb-6">
              <h3 className="font-bold text-lg">🎁 Choose Your Support Level</h3>
              {donationTiers.map(tier => (
                <div 
                  key={tier.level}
                  className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                    selectedAmount === tier.amount 
                      ? 'border-yellow-400 bg-yellow-400/20' 
                      : 'border-white/30 hover:border-white/50'
                  }`}
                  onClick={() => setSelectedAmount(tier.amount)}
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold">{tier.name}</span>
                    <span className="text-xl font-bold">${tier.amount}</span>
                  </div>
                  <div className="text-sm space-y-1">
                    {tier.perks.map((perk, index) => (
                      <div key={index}>{perk}</div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Custom Amount */}
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-2">💰 Custom Amount</label>
              <div className="flex items-center gap-2">
                <span>$</span>
                <input
                  type="number"
                  min="1"
                  max="999"
                  value={selectedAmount}
                  onChange={(e) => setSelectedAmount(Number(e.target.value))}
                  className="flex-1 px-3 py-2 bg-black/30 rounded-lg text-white"
                />
              </div>
            </div>

            {/* Payment Methods */}
            <div className="space-y-4">
              <h3 className="font-bold text-lg">💳 Payment Methods</h3>
              
              {/* PayPal */}
              <div className="bg-blue-600/30 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🌐</span>
                    <span className="font-semibold">PayPal</span>
                  </div>
                  <span className="text-sm opacity-80">Worldwide</span>
                </div>
                <div className="text-sm mb-3 opacity-90">
                  Secure online payment via PayPal
                </div>
                <button 
                  className="subway-button w-full"
                  onClick={handlePayPalDonate}
                >
                  Donate ${selectedAmount} via PayPal
                </button>
              </div>

              {/* GCash */}
              <div className="bg-green-600/30 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">📱</span>
                    <span className="font-semibold">GCash</span>
                  </div>
                  <span className="text-sm opacity-80">Philippines</span>
                </div>
                <div className="text-sm mb-3">
                  <div className="opacity-90 mb-2">Send to: {gcashNumber}</div>
                  <div className="text-xs opacity-70">
                    Copy number → Open GCash → Send Money → Paste number → Send ${selectedAmount}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button 
                    className={`subway-button flex-1 ${copySuccess ? 'bg-green-600' : ''}`}
                    onClick={handleGCashCopy}
                  >
                    {copySuccess ? '✓ Copied!' : '📋 Copy Number'}
                  </button>
                </div>
              </div>

              {/* QR Codes */}
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-sm font-semibold mb-2">PayPal QR</div>
                  <QRCode value={generatePayPalLink(selectedAmount)} size={120} />
                </div>
                <div className="text-center">
                  <div className="text-sm font-semibold mb-2">GCash QR</div>
                  <QRCode value={gcashNumber} size={120} />
                </div>
              </div>
            </div>
          </>
        ) : (
          /* Confirmation Screen */
          <div className="text-center">
            <div className="text-6xl mb-4">🙏</div>
            <h3 className="text-2xl font-bold mb-4">Thank You!</h3>
            <p className="mb-6 opacity-90">
              After completing your donation, click below to unlock your supporter perks!
            </p>

            <div className="grid grid-cols-2 gap-3 mb-6">
              {donationTiers.map(tier => (
                <button
                  key={tier.level}
                  className={`p-3 rounded-xl border-2 transition-all ${
                    selectedAmount >= tier.amount
                      ? 'border-yellow-400 bg-yellow-400/20'
                      : 'border-white/30 opacity-50'
                  }`}
                  onClick={() => handleMarkAsDonated(tier.level)}
                  disabled={selectedAmount < tier.amount}
                >
                  <div className="font-bold text-sm">{tier.name}</div>
                  <div className="text-xs opacity-80">${tier.amount}+</div>
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <button 
                className="subway-button secondary w-full"
                onClick={() => setShowConfirmation(false)}
              >
                ← Back to Payment
              </button>
              <button 
                className="subway-button w-full bg-gradient-to-r from-gray-500 to-gray-600"
                onClick={onClose}
              >
                Maybe Later
              </button>
            </div>

            <div className="mt-4 text-xs opacity-70 text-center">
              This system works on trust. We appreciate your honesty! 💝
            </div>
          </div>
        )}

        {/* Footer Message */}
        <div className="mt-6 pt-4 border-t border-white/20 text-center text-sm opacity-80">
          Quiz Dash is made with ❤️ by an indie developer. Every donation helps keep the dream alive!
        </div>
      </div>
    </div>
  );
}
