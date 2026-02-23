"use client";

import { useAppKit } from "@reown/appkit/react";

interface SignInModalProps {
  onClose: () => void;
}

export default function SignInModal({ onClose }: SignInModalProps) {
  const { open } = useAppKit();

  function handleGoogle() {
    // TODO: wire up Google OAuth (e.g. next-auth signIn("google"))
    alert("Google Sign-In coming soon!");
  }

  function handleApple() {
    // TODO: wire up Apple OAuth (e.g. next-auth signIn("apple"))
    alert("Apple Sign-In coming soon!");
  }

  function handleWallet() {
    onClose();
    open();
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-2">
          <h2 className="text-white font-semibold text-xl">Sign In</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Sub-title */}
        <p className="text-gray-400 text-sm text-center px-6 pb-6">
          Sign in to sync your settings, watchlists and alerts across devices.
        </p>

        {/* Options */}
        <div className="px-6 pb-6 space-y-3">
          {/* Google */}
          <button
            onClick={handleGoogle}
            className="w-full flex items-center justify-center gap-3 bg-[#1a73e8] hover:bg-[#1558b0] text-white rounded-xl py-3 text-sm font-medium transition-colors"
          >
            {/* Google G logo */}
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#fff"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#fff"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#fff"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#fff"/>
            </svg>
            Sign in with Google
          </button>

          {/* Apple */}
          <button
            onClick={handleApple}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-100 text-black rounded-xl py-3 text-sm font-medium transition-colors"
          >
            {/* Apple logo */}
            <svg className="w-5 h-5" viewBox="0 0 814 1000" fill="currentColor">
              <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76 0-103.7 40.8-165.9 40.8s-105-37.3-150.3-93.7C27.5 718.6 0 612.7 0 511.7c0-10.7-.7-215.4 135.9-315.7 68.9-50.2 158.5-78.8 248.1-78.8 94.7 0 176.3 35.4 243.7 35.4 67.5 0 174.2-44.8 265.4-44.8z" opacity=".5"/>
              <path d="M542.5 0C609.4 0 670.6 43.4 712.1 103.4c3.6 5.3 5.5 11.4 5.5 17.5 0 6.1-2 12.2-5.5 17.5-35.2 51.8-86.9 82.4-147 82.4-60.1 0-114.1-31.4-151.7-86-4.4-6.5-6.5-13.5-6.5-20.5 0-59.4 52.3-114.3 135.1-114.3z"/>
            </svg>
            Sign in with Apple
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 py-1">
            <div className="flex-1 h-px bg-gray-700" />
            <span className="text-gray-500 text-xs">or</span>
            <div className="flex-1 h-px bg-gray-700" />
          </div>

          {/* Connect Wallet */}
          <button
            onClick={handleWallet}
            className="w-full flex items-center justify-center gap-3 bg-gray-800 hover:bg-gray-700 border border-gray-600 text-white rounded-xl py-3 text-sm font-medium transition-colors"
          >
            <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
            Connect Wallet
          </button>
        </div>
      </div>
    </div>
  );
}
