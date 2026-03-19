"use client";
import { useState, useRef, useEffect } from "react";
import { useAppKit, useAppKitAccount } from "@reown/appkit/react";
import { useDisconnect } from "@reown/appkit/react";
import { FaWallet, FaUser, FaSignOutAlt, FaChevronDown } from "react-icons/fa";

export default function ConnectWallet() {
  const { open } = useAppKit();
  const { isConnected, address } = useAppKitAccount();
  const { disconnect } = useDisconnect();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!isConnected) {
    return (
      <button
        onClick={() => open()}
        className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-white text-sm font-medium transition-all duration-150 whitespace-nowrap"
        style={{ backgroundColor: "#5EC222" }}
        onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.backgroundColor = "#46961B")}
        onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.backgroundColor = "#5EC222")}
      >
        <FaWallet className="w-3.5 h-3.5" />
        Connect Wallet
      </button>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setDropdownOpen((v) => !v)}
        className="flex items-center gap-2 border border-[#5EC222]/40 bg-[#1C1C22] hover:bg-[#252530] rounded-xl px-3 py-2 text-white transition-all duration-150"
      >
        <div className="w-6 h-6 rounded-full bg-[#5EC222]/20 flex items-center justify-center flex-shrink-0">
          <FaWallet className="w-3 h-3 text-[#5EC222]" />
        </div>
        <span className="text-sm font-mono font-medium text-gray-200 whitespace-nowrap">
          {address?.slice(0, 4)}...{address?.slice(-4)}
        </span>
        <FaChevronDown
          className={`w-3 h-3 text-gray-400 transition-transform duration-150 ${dropdownOpen ? "rotate-180" : ""}`}
        />
      </button>

      {dropdownOpen && (
        <div className="absolute right-0 mt-2 w-52 rounded-xl border border-[#2a2a35] bg-[#16161C] shadow-xl z-50">
          <div className="px-4 py-3 border-b border-[#2a2a35]">
            <p className="text-gray-500 text-xs mb-1">Connected wallet</p>
            <p className="text-white text-xs font-mono">
              {address?.slice(0, 8)}...{address?.slice(-6)}
            </p>
          </div>
          <button
            onClick={() => { setDropdownOpen(false); open({ view: "Account" }); }}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-[#1C1C22] hover:text-white transition-colors"
          >
            <FaUser className="w-3.5 h-3.5 text-[#5EC222]" />
            Account
          </button>
          <button
            onClick={() => { setDropdownOpen(false); disconnect(); }}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-[#1C1C22] hover:text-red-300 transition-colors rounded-b-xl"
          >
            <FaSignOutAlt className="w-3.5 h-3.5" />
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
}

