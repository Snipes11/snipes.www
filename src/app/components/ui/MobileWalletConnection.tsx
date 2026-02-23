"use client";

import { useAppKit, useAppKitAccount } from "@reown/appkit/react";
import { Button } from "@material-tailwind/react";
import { useEffect, useState } from "react";

export default function MobileWalletConnection() {
  const { open } = useAppKit();
  const { isConnected, address } = useAppKitAccount();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768 || /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent));
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleConnect = () => {
    if (isMobile) {
      // Mobile-specific connection logic
      try {
        open();
      } catch (error) {
        console.error('Mobile wallet connection error:', error);
        // Fallback to direct wallet connection
        if (typeof window !== 'undefined' && window.solana) {
          window.solana.connect();
        }
      }
    } else {
      open();
    }
  };

  if (!isMobile) {
    // Use regular appkit button on desktop
    return <appkit-button />;
  }

  return (
    <div className="touch-manipulation">
      {isConnected ? (
        <Button
          onClick={() => open({ view: 'Account' })}
          className="text-black font-semibold px-4 py-2 text-sm"
          style={{ backgroundColor: '#5EC222', color: 'white' }}
          onMouseEnter={(e) => (e.target as HTMLElement).style.backgroundColor = '#46961B'}
          onMouseLeave={(e) => (e.target as HTMLElement).style.backgroundColor = '#5EC222'}
          style={{ minHeight: '44px', fontSize: '16px' }}
          placeholder={undefined}
          onPointerEnterCapture={undefined}
          onPointerLeaveCapture={undefined}
          onResize={undefined}
          onResizeCapture={undefined}
        >
          {address?.slice(0, 6)}...{address?.slice(-4)}
        </Button>
      ) : (
        <Button
          onClick={handleConnect}
          className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold px-4 py-2 text-sm"
          style={{ minHeight: '44px', fontSize: '16px' }}
          placeholder={undefined}
          onPointerEnterCapture={undefined}
          onPointerLeaveCapture={undefined}
          onResize={undefined}
          onResizeCapture={undefined}
        >
          Connect Wallet
        </Button>
      )}
    </div>
  );
}