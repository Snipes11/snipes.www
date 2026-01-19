"use client";
import React from "react";
import Header from "@/app/components/Header";
import DexScreenerEmbed from "@/app/components/ui/DexScreenerEmbed";
import Footer from "@/app/components/Footer";
import HotTickersBanner from "@/app/components/HotTickersBanner";
import Ads from "@/app/components/Ads";
import TokenInfoPanel from "@/app/components/ui/TokenInfoPanel";
import { useParams } from "next/navigation";
import usePairDetails from "@/app/utils/usePairDetails";

export default function TickerPage() {
  const params = useParams();
  const { chainId, pairAddress } = params;
  const { pairDetails } = usePairDetails(
    chainId as string,
    pairAddress as string
  );

  return (
    <div style={{ backgroundColor: '#0C0C0D' }} className="text-white min-h-screen">
      {/* Header */}
      <Header />

      {/* Hot Tickers */}
      <HotTickersBanner />

      {/* Ads */}
      <Ads placement="top" />

      {/* Main Container - Reduced padding and spacing */}
      <div className="flex flex-col lg:flex-row gap-4 px-2 lg:px-6 mb-2">
        {/* Chart Column */}
        <div className="w-full lg:w-3/4">
          {/* DexScreener Graph Integration - Reduced padding */}
          <div className="relative p-2 rounded-lg" style={{ backgroundColor: '#1C1C22' }}>
            <DexScreenerEmbed
              chainId={chainId as string}
              pairAddress={pairAddress as string}
            />
          </div>
        </div>

        {/* Token Info Sidebar */}
        <div className="w-full lg:w-1/4">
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
      <div className="px-2 lg:px-6">
        <Ads placement="bottom" />
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}
