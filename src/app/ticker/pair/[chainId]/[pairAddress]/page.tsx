"use client";
import React, { useState } from "react";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import Ads from "@/app/components/Ads";
import TokenInfoPanel from "@/app/components/ui/TokenInfoPanel";
import TradingViewChart from "@/app/components/charts/TradingViewChart";
import TokenActivityTabs from "@/app/components/ui/TokenActivityTabs";
import { useParams } from "next/navigation";
import usePairDetails from "@/app/utils/usePairDetails";

type MobileTab = "chart" | "token";

export default function TickerPage() {
  const params = useParams();
  const { chainId, pairAddress } = params;
  const { pairDetails } = usePairDetails(
    chainId as string,
    pairAddress as string
  );
  const [mobileTab, setMobileTab] = useState<MobileTab>("chart");

  return (
    <div className="bg-primary text-white min-h-screen">
      {/* Header */}
      <Header />

      {/* Ads */}
      <Ads placement="top" />

      {/* Mobile Tab Toggle — hidden on lg+ */}
      <div className="lg:hidden flex justify-center px-4 pt-2 pb-1">
        <div
          className="flex rounded-full p-1 gap-1"
          style={{ backgroundColor: "#39393E" }}
        >
          <button
            onClick={() => setMobileTab("chart")}
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
              mobileTab === "chart"
                ? "bg-white text-black shadow"
                : "text-gray-400 hover:text-white"
            }`}
          >
            {/* Candlestick icon */}
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="2" y="5" width="3" height="6" rx="0.5" fill="currentColor"/>
              <line x1="3.5" y1="2" x2="3.5" y2="5" stroke="currentColor" strokeWidth="1.2"/>
              <line x1="3.5" y1="11" x2="3.5" y2="14" stroke="currentColor" strokeWidth="1.2"/>
              <rect x="6.5" y="3" width="3" height="7" rx="0.5" fill="currentColor"/>
              <line x1="8" y1="1" x2="8" y2="3" stroke="currentColor" strokeWidth="1.2"/>
              <line x1="8" y1="10" x2="8" y2="13" stroke="currentColor" strokeWidth="1.2"/>
              <rect x="11" y="6" width="3" height="5" rx="0.5" fill="currentColor"/>
              <line x1="12.5" y1="3" x2="12.5" y2="6" stroke="currentColor" strokeWidth="1.2"/>
              <line x1="12.5" y1="11" x2="12.5" y2="14" stroke="currentColor" strokeWidth="1.2"/>
            </svg>
            Chart
          </button>
          <button
            onClick={() => setMobileTab("token")}
            className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
              mobileTab === "token"
                ? "bg-white text-black shadow"
                : "text-gray-400 hover:text-white"
            }`}
          >
            {/* Token/coin icon */}
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M8 4v8M5.5 6h3.25a1.25 1.25 0 0 1 0 2.5H5.5M5.5 8.5H9a1.25 1.25 0 0 1 0 2.5H5.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
            Token
          </button>
        </div>
      </div>

      {/* Main Container - Reduced padding and spacing */}
      <div className="flex flex-col lg:flex-row gap-3 sm:gap-4 px-2 sm:px-4 lg:px-6 mb-2">
        {/* Chart Column — always visible on lg+; on mobile only when mobileTab === "chart" */}
        <div className={`w-full lg:w-3/4 flex flex-col gap-3 ${mobileTab === "chart" ? "block" : "hidden"} lg:block`}>
          <TradingViewChart
            chainId={chainId as string}
            pairAddress={pairAddress as string}
            height={600}
          />
          <TokenActivityTabs
            chainId={chainId as string}
            pairAddress={pairAddress as string}
            tokenAddress={pairDetails?.base_token?.address || pairAddress as string}
            baseSymbol={pairDetails?.base_token?.symbol}
            quoteSymbol={pairDetails?.quote_token?.symbol}
          />
        </div>

        {/* Token Info Sidebar — always visible on lg+; on mobile only when mobileTab === "token" */}
        <div className={`w-full lg:w-1/4 ${mobileTab === "token" ? "block" : "hidden"} lg:block`}>
          <TokenInfoPanel
            id={pairDetails?.id}
            info={pairDetails?.info}
            base_token={pairDetails?.base_token}
            quote_token={pairDetails?.quote_token}
            chainId={chainId as string}
            pairAddress={pairAddress as string}
            pairDetails={pairDetails}
          />
        </div>
      </div>

      {/* Bottom Ads */}
      <div className="px-2 sm:px-4 lg:px-6">
        <Ads placement="bottom" />
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}
