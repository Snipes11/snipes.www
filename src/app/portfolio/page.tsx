"use client";

import React, { useState, useEffect } from "react";
import { FaPlus, FaEye, FaEyeSlash } from "react-icons/fa";

import { useAppKitAccount } from "@reown/appkit/react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Ads from "../components/Ads";
import SignIn from "../components/SignIn";
import AssetsTab from "../components/portfolio/AssetsTab";
import PortfolioOverview from "../components/portfolio/PortfolioOverview";
import PortfolioChart from "../components/portfolio/PortfolioChart";
import AddHoldingModal from "../components/portfolio/AddHoldingModal";
import { usePortfolio } from "../utils/usePortfolio";

export default function PortfolioPage() {
  const { isConnected, address } = useAppKitAccount();
  const { holdings, liveHoldings, summary, loading, scanning, refetch, addHolding, removeHolding } =
    usePortfolio(address);
  const [mounted, setMounted] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [hideBalance, setHideBalance] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="bg-primary text-white min-h-screen">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center text-secondary">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-primary text-white min-h-screen">
      <Header />
      <Ads placement="top" />

      <div className="max-w-2xl mx-auto px-4 py-6">
        {!isConnected ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <div className="bg-secondary/30 border border-theme/20 rounded-2xl p-8 text-center max-w-sm w-full">
              <h2 className="text-white text-2xl font-bold mb-3">Portfolio</h2>
              <p className="text-secondary text-sm mb-6">
                Connect your wallet to track your crypto holdings.
              </p>
              <SignIn />
            </div>
          </div>
        ) : (
          <>
            {/* Page header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <span className="text-white text-lg font-bold">My Portfolio</span>
                {scanning && (
                  <span className="text-xs text-secondary animate-pulse">Scanning wallet...</span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setHideBalance((v) => !v)}
                  className="text-secondary hover:text-white transition-colors"
                  title={hideBalance ? "Show balance" : "Hide balance"}
                >
                  {hideBalance ? <FaEyeSlash /> : <FaEye />}
                </button>
                <button
                  onClick={() => setShowModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white text-sm font-medium rounded-lg transition-colors"
                  title="Manually add a token from any network"
                >
                  <FaPlus size={12} />
                  Add Manual
                </button>
              </div>
            </div>

            {/* Balance overview */}
            <div className="mb-6">
              {hideBalance ? (
                <div>
                  <p className="text-secondary text-sm mb-1">Current Balance</p>
                  <p className="text-white text-4xl font-bold tracking-tight">••••••</p>
                </div>
              ) : (
                <PortfolioOverview summary={summary} loading={loading} />
              )}
            </div>

            {/* Chart */}
            <div className="bg-secondary/30 border border-theme/20 rounded-2xl p-4 mb-6">
              <PortfolioChart holdings={holdings} />
            </div>

            {/* Your Assets */}
            <div className="bg-secondary/30 border border-theme/20 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-white font-semibold">Your Assets</h2>
                <div className="flex items-center gap-2">
                  <span className="text-secondary text-sm">{liveHoldings.length} tokens</span>
                  {isConnected && (
                    <button
                      onClick={refetch}
                      disabled={scanning || loading}
                      className="text-xs text-blue-400 hover:text-blue-300 transition-colors disabled:opacity-50"
                      title="Refresh wallet scan"
                    >
                      {scanning ? "Scanning..." : "Refresh"}
                    </button>
                  )}
                </div>
              </div>
              {isConnected && liveHoldings.length === 0 && !loading && (
                <div className="text-center text-secondary py-8">
                  <p className="mb-2">No tokens found in your wallet</p>
                  <p className="text-sm">SOL and SPL tokens are automatically detected</p>
                </div>
              )}
              <AssetsTab
                liveHoldings={liveHoldings}
                loading={loading}
                onRemove={removeHolding}
              />
            </div>
          </>
        )}
      </div>

      {showModal && (
        <AddHoldingModal onClose={() => setShowModal(false)} onAdd={addHolding} />
      )}

      <Ads placement="bottom" />
      <Footer />
    </div>
  );
}

