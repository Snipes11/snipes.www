"use client";

import { useAppKit } from "@reown/appkit/react";

interface SignInModalProps {
  onClose: () => void;
}

export default function SignInModal({ onClose }: SignInModalProps) {
  const { open } = useAppKit();

  function handleWallet() {
    onClose();
    open({ view: 'Connect' });
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-secondary border border-theme rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-2">
          <h2 className="text-primary font-semibold text-xl">Sign In</h2>
          <button
            onClick={onClose}
            className="text-secondary hover:text-primary transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Sub-title */}
        <p className="text-secondary text-sm text-center px-6 pb-6">
          Connect your wallet to sync your settings, watchlists and alerts across devices.
        </p>

        {/* Options */}
        <div className="px-6 pb-6">
          {/* Connect Wallet */}
          <button
            onClick={handleWallet}
            className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-[#5EC222] to-[#4a9c1b] hover:from-[#4a9c1b] hover:to-[#3d8016] active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#5EC222] focus:ring-offset-2 focus:ring-offset-gray-900 text-white rounded-xl py-3.5 text-sm font-semibold transition-all shadow-lg shadow-[#5EC222]/20"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
            Connect Wallet
          </button>
        </div>
      </div>
    </div>
  );
}
