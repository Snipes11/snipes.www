"use client";
import React, { useEffect, useRef } from "react";

interface TradingViewChartProps {
  chainId: string;
  pairAddress: string;
  height?: number;
}

export default function TradingViewChart({ chainId, pairAddress, height = 600 }: TradingViewChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // GeckoTerminal (CoinGecko) embed — TradingView-powered charts, not DexScreener
  const chainMap: Record<string, string> = {
    ethereum: "eth",
    bsc: "bsc",
    solana: "solana",
    polygon: "polygon_pos",
    avalanche: "avax",
    arbitrum: "arbitrum",
    base: "base",
    optimism: "optimism",
  };

  const geckoChain = chainMap[chainId?.toLowerCase()] || chainId?.toLowerCase() || "solana";
  const embedUrl = `https://www.geckoterminal.com/${geckoChain}/pools/${pairAddress}?embed=1&info=0&swaps=0&grayscale=0&light_chart=0`;

  return (
    <div
      ref={containerRef}
      style={{ height, backgroundColor: "#1C1C22", borderRadius: "12px", overflow: "hidden", position: "relative" }}
    >
      <iframe
        src={embedUrl}
        style={{ width: "100%", height: "100%", border: "none" }}
        title={`GeckoTerminal Chart ${pairAddress}`}
        allow="clipboard-write"
        sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
      />
    </div>
  );
}
