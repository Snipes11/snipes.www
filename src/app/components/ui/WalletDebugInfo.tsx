"use client";

import { useAppKitAccount, useAppKitProvider } from "@reown/appkit/react";
import { useEffect, useState } from "react";

export default function WalletDebugInfo() {
  const { isConnected, address, caipAddress, status } = useAppKitAccount();
  const { walletProvider } = useAppKitProvider("solana");
  const [debugInfo, setDebugInfo] = useState<any>({});

  useEffect(() => {
    const info = {
      isConnected,
      address,
      caipAddress,
      status,
      hasProvider: !!walletProvider,
      userAgent: navigator.userAgent,
      isMobile: /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
      windowSolana: typeof window !== 'undefined' ? !!window.solana : false,
      windowEthereum: typeof window !== 'undefined' ? !!window.ethereum : false,
      timestamp: new Date().toISOString(),
    };
    
    setDebugInfo(info);
    console.log('🔍 Wallet Debug Info:', info);
  }, [isConnected, address, caipAddress, status, walletProvider]);

  // Only show in development
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 bg-black bg-opacity-90 text-white p-4 rounded-lg text-xs max-w-sm z-50">
      <div className="font-bold mb-2">🔧 Wallet Debug</div>
      <div>Connected: {isConnected ? '✅' : '❌'}</div>
      <div>Address: {address || 'None'}</div>
      <div>Status: {status}</div>
      <div>Provider: {debugInfo.hasProvider ? '✅' : '❌'}</div>
      <div>Mobile: {debugInfo.isMobile ? '📱' : '🖥️'}</div>
      <div>Solana: {debugInfo.windowSolana ? '✅' : '❌'}</div>
      <div>Ethereum: {debugInfo.windowEthereum ? '✅' : '❌'}</div>
    </div>
  );
}