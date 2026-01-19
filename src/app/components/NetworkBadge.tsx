"use client";

import { IS_DEVNET } from "../utils/networkConfig";

export default function NetworkBadge() {
  // Only show badge in devnet mode
  if (!IS_DEVNET) {
    return null;
  }

  return (
    <div 
      className="fixed bottom-4 right-4 z-50 px-4 py-2 rounded-lg shadow-lg flex items-center space-x-2"
      style={{
        backgroundColor: IS_DEVNET ? '#FFA500' : '#22C55E',
        color: 'white',
        fontSize: '12px',
        fontWeight: 'bold',
      }}
    >
      <div 
        className="w-2 h-2 rounded-full animate-pulse"
        style={{ backgroundColor: 'white' }}
      />
      <span>
        {IS_DEVNET ? '🧪 DEVNET MODE' : '🌐 MAINNET MODE'}
      </span>
    </div>
  );
}
