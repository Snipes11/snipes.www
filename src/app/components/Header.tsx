/* eslint-disable @next/next/no-img-element */
"use client";

import Searchbar from "./Searchbar";
import TradingViewTicker from "./ui/WidgetTopBar";
import { useRouter } from "next/navigation";
import { SidebarWithBurgerMenu } from "./SidebarMenu";
import { useAppKitAccount, useAppKit, useDisconnect } from "@reown/appkit/react";
import Link from "next/link";
import { FaWallet, FaSignOutAlt, FaUser, FaChevronDown } from "react-icons/fa";
import { useEffect, useState, useRef } from "react";
import LoginSecurityModal from "./LoginSecurityModal";
import SignInModal from "./SignInModal";
import MobileSearch from "./MobileSearch";

export default function Header() {
  const router = useRouter();
  const { isConnected, address } = useAppKitAccount();
  const { open } = useAppKit();
  const { disconnect } = useDisconnect();
  const [mounted, setMounted] = useState(false);
  const [securityModalOpen, setSecurityModalOpen] = useState(false);
  const [signInModalOpen, setSignInModalOpen] = useState(false);
  const [walletDropdownOpen, setWalletDropdownOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setWalletDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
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

          {/* Search Bar - Desktop */}
          <div className="hidden md:block flex-grow max-w-md mx-4">
            <Searchbar />
          </div>

          {/* Right Section: Search (Mobile) + Wallet + Hamburger */}
          <div className="flex items-center gap-3 ml-auto">
            {/* Search Icon - Mobile */}
            <button
              onClick={() => setMobileSearchOpen(true)}
              className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg hover:bg-white/5 transition-colors"
              title="Search"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
            {/* Wallet Connection */}
            <div className="touch-manipulation order-1 relative" ref={dropdownRef}>
              {mounted && isConnected ? (
                <>
                  <button
                    onClick={() => setWalletDropdownOpen((v) => !v)}
                    className="flex items-center gap-2 border border-[#5EC222]/40 bg-[#1C1C22] hover:bg-[#252530] rounded-xl px-3 py-2 text-white transition-all duration-150"
                  >
                    <div className="w-6 h-6 rounded-full bg-[#5EC222]/20 flex items-center justify-center flex-shrink-0">
                      <FaWallet className="w-3 h-3 text-[#5EC222]" />
                    </div>
                    <span className="text-sm font-mono font-medium text-gray-200 whitespace-nowrap">
                      {address?.slice(0, 4)}...{address?.slice(-4)}
                    </span>
                    <FaChevronDown
                      className={`w-3 h-3 text-gray-400 transition-transform duration-150 ${
                        walletDropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Dropdown */}
                  {walletDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-52 rounded-xl border border-[#2a2a35] bg-[#16161C] shadow-xl z-50">
                      {/* Address display */}
                      <div className="px-4 py-3 border-b border-[#2a2a35]">
                        <p className="text-gray-500 text-xs mb-1">Connected wallet</p>
                        <p className="text-white text-xs font-mono">
                          {address?.slice(0, 8)}...{address?.slice(-6)}
                        </p>
                      </div>
                      {/* Account */}
                      <button
                        onClick={() => { setWalletDropdownOpen(false); open({ view: 'Account' }); }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-[#1C1C22] hover:text-white transition-colors rounded-t-none"
                      >
                        <FaUser className="w-3.5 h-3.5 text-[#5EC222]" />
                        Account
                      </button>
                      {/* Disconnect */}
                      <button
                        onClick={() => { setWalletDropdownOpen(false); disconnect(); }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-[#1C1C22] hover:text-red-300 transition-colors rounded-b-xl"
                      >
                        <FaSignOutAlt className="w-3.5 h-3.5" />
                        Disconnect
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <button
                  onClick={() => setSignInModalOpen(true)}
                  className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-white text-sm font-medium transition-all duration-150 whitespace-nowrap"
                  style={{ backgroundColor: '#5EC222' }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.backgroundColor = '#46961B')}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.backgroundColor = '#5EC222')}
                >
                  <FaWallet className="w-3.5 h-3.5" />
                  Connect Wallet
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

      {/* Mobile Search Overlay */}
      <MobileSearch open={mobileSearchOpen} onClose={() => setMobileSearchOpen(false)} />
    </header>
  );
}
