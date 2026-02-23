/* eslint-disable @next/next/no-img-element */
"use client";

import { Button } from "@material-tailwind/react";
import Searchbar from "./Searchbar";
import TradingViewTicker from "./ui/WidgetTopBar";
import { useRouter } from "next/navigation";
import { SidebarWithBurgerMenu } from "./SidebarMenu";
import { useAppKitAccount, useAppKit, useDisconnect } from "@reown/appkit/react";
import Link from "next/link";
import { FaHotjar } from "react-icons/fa";
import { useEffect, useRef, useState } from "react";
import LoginSecurityModal from "./LoginSecurityModal";
import SignInModal from "./SignInModal";

export default function Header() {
  const router = useRouter();
  const { isConnected, address } = useAppKitAccount();
  const { open } = useAppKit();
  const { disconnect } = useDisconnect();
  const [mounted, setMounted] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [securityModalOpen, setSecurityModalOpen] = useState(false);
  const [signInModalOpen, setSignInModalOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    // Initialise theme from localStorage, default to dark
    const saved = localStorage.getItem("theme");
    const dark = saved ? saved === "dark" : true;
    setIsDark(dark);
    document.documentElement.classList.toggle("dark", dark);
  }, []);

  function toggleTheme() {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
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
              <Link href="/pay/ads" className="text-white hover:text-tickerGreen transition-colors whitespace-nowrap">
                Advertising
              </Link>
            </nav>
          </div>

          {/* Search Bar */}
          <div className="hidden md:block flex-grow max-w-md">
            <Searchbar />
          </div>

          {/* Right Section: Wallet + User */}
          <div className="flex items-center space-x-3">
            {/* Wallet Connection */}
            <div className="touch-manipulation">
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
            
            {/* User Profile Icon - only shown when connected */}
            {mounted && isConnected && (
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setProfileOpen((prev) => !prev); }}
                  className="w-10 h-10 bg-gray-700/80 border border-gray-600/50 rounded-xl flex items-center justify-center cursor-pointer hover:bg-gray-600/80 transition-colors"
                >
                  <svg className="w-5 h-5 text-gray-300 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-gray-900 border border-gray-700 rounded-xl shadow-xl z-50 overflow-hidden">
                    {/* Dark / Light Mode Toggle */}
                    <button
                      type="button"
                      onClick={toggleTheme}
                      className="w-full flex items-center justify-between px-4 py-3 text-sm text-gray-200 hover:bg-gray-800 transition-colors border-b border-gray-800"
                    >
                      <div className="flex items-center gap-2">
                        {isDark ? (
                          <svg className="w-4 h-4 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
                          </svg>
                        )}
                        {isDark ? "Light Mode" : "Dark Mode"}
                      </div>
                      {/* Toggle pill */}
                      <div className={`relative w-10 h-5 rounded-full transition-colors ${isDark ? "bg-indigo-600" : "bg-gray-600"}`}>
                        <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${isDark ? "translate-x-5" : "translate-x-0"}`} />
                      </div>
                    </button>

                    {/* Login & Security */}
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        setSecurityModalOpen(true);
                      }}
                      className="w-full flex items-center gap-2 px-4 py-3 text-sm text-gray-200 hover:bg-gray-800 transition-colors border-b border-gray-800"
                    >
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      Login &amp; Security
                    </button>

                    {/* Disconnect */}
                    <button
                      onClick={async () => {
                        setProfileOpen(false);
                        await disconnect();
                      }}
                      className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-400 hover:bg-gray-800 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      Disconnect Wallet
                    </button>
                  </div>
                )}
              </div>
            )}


          </div>

          {mounted && isConnected && <SidebarWithBurgerMenu />}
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
