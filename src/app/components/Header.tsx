/* eslint-disable @next/next/no-img-element */
"use client";

import { Button } from "@material-tailwind/react";
import Searchbar from "./Searchbar";
import TradingViewTicker from "./ui/WidgetTopBar";
import { useRouter } from "next/navigation";
import { SidebarWithBurgerMenu } from "./SidebarMenu";
import { useAppKitAccount, useAppKit } from "@reown/appkit/react";
import Link from "next/link";
import { FaHotjar } from "react-icons/fa";
import { useEffect, useState } from "react";
import LoginSecurityModal from "./LoginSecurityModal";
import SignInModal from "./SignInModal";

export default function Header() {
  const router = useRouter();
  const { isConnected, address } = useAppKitAccount();
  const { open } = useAppKit();
  const [mounted, setMounted] = useState(false);
  const [securityModalOpen, setSecurityModalOpen] = useState(false);
  const [signInModalOpen, setSignInModalOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header>
      {/* Top Bar: Cryptocurrency Prices */}
      <TradingViewTicker />

      {/* Middle Section: Logo, Search, Buttons */}
      <div className="px-6 py-2">
        <div className="flex items-center justify-between">
          {/* Left Section: Logo + Navigation */}
          <div className="flex items-center space-x-4">
            <Link href="/" className="flex-shrink-0">
              <img
                src="/logo.svg"
                alt="Ticker Booster Logo"
                className="cursor-pointer h-8 sm:h-10"
              />
            </Link>
            
            {/* Navigation Items */}
            <nav className="hidden lg:flex items-center space-x-4">
              <Link href="/portfolio" className="text-white hover:text-tickerGreen transition-colors whitespace-nowrap">
                Portfolio
              </Link>
              <Link href="/pay/trending" className="text-white hover:text-tickerGreen transition-colors whitespace-nowrap">
                Boost Tickers
              </Link>
              <Link href="/pay/ads" className="flex items-center gap-2 text-white hover:text-tickerGreen transition-colors whitespace-nowrap">
                <span className="inline-flex items-center justify-center w-6 h-6 bg-white text-black text-xs font-bold rounded border border-gray-300">
                  Ad
                </span>
                Advertise
              </Link>
            </nav>
          </div>

          {/* Search Bar */}
          <div className="hidden md:block flex-grow max-w-md mx-4">
            <Searchbar />
          </div>

          {/* Right Section: Wallet + Hamburger */}
          <div className="flex items-center gap-3 ml-auto">
            {/* Wallet Connection */}
            <div className="touch-manipulation order-1">
              {mounted && isConnected ? (
                <button
                  onClick={() => open({ view: 'Account' })}
                  className="flex items-center space-x-2 bg-transparent hover:bg-gray-800/50 border border-gray-600/50 rounded-xl px-4 py-2.5 text-white transition-colors"
                >
                  <span className="text-sm font-medium whitespace-nowrap">
                    {address?.slice(0, 4)}...{address?.slice(-4)}
                  </span>
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              ) : (
                <button
                  onClick={() => setSignInModalOpen(true)}
                  className="border-0 rounded-xl px-4 py-2.5 text-white transition-colors"
                  style={{ 
                    backgroundColor: 'rgb(0, 56, 223)',
                  }}
                  onMouseEnter={(e) => (e.target as HTMLElement).style.backgroundColor = 'rgb(0, 46, 203)'}
                  onMouseLeave={(e) => (e.target as HTMLElement).style.backgroundColor = 'rgb(0, 56, 223)'}
                >
                  <span className="text-sm font-medium whitespace-nowrap">Sign In</span>
                </button>
              )}
            </div>

            {/* Hamburger Menu - Always visible */}
            <div className="order-2">
              <SidebarWithBurgerMenu 
                isConnected={isConnected}
                onOpenSecurityModal={() => setSecurityModalOpen(true)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Login & Security Modal */}
      {securityModalOpen && (
        <LoginSecurityModal
          onClose={() => setSecurityModalOpen(false)}
          walletAddress={address}
        />
      )}

      {/* Sign In Modal */}
      {signInModalOpen && (
        <SignInModal onClose={() => setSignInModalOpen(false)} />
      )}
    </header>
  );
}
