"use client";
import React from "react";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import Ads from "@/app/components/Ads";
import TokenInfoPanel from "@/app/components/ui/TokenInfoPanel";
import TradingViewChart from "@/app/components/charts/TradingViewChart";
import TokenActivityTabs from "@/app/components/ui/TokenActivityTabs";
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
    <div className="bg-primary text-white min-h-screen">
      {/* Header */}
      <Header />

      {/* Ads */}
      <Ads placement="top" />

      {/* Main Container - Reduced padding and spacing */}
      <div className="flex flex-col lg:flex-row gap-3 sm:gap-4 px-2 sm:px-4 lg:px-6 mb-2">
        {/* Chart Column */}
        <div className="w-full lg:w-3/4 flex flex-col gap-3">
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
      <div className="px-2 sm:px-4 lg:px-6">
        <Ads placement="bottom" />
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}
