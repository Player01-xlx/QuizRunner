import React from 'react';

interface QRCodeProps {
  value: string;
  size?: number;
  className?: string;
}

export function QRCode({ value, size = 200, className }: QRCodeProps) {
  // Generate QR code using a simple API service
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(value)}`;
  
  return (
    <div className={`inline-block p-2 bg-white rounded-lg ${className}`}>
      <img 
        src={qrCodeUrl} 
        alt="QR Code"
        width={size}
        height={size}
        className="block"
        style={{ imageRendering: 'pixelated' }}
      />
    </div>
  );
}
