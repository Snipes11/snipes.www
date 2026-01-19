"use client";

import React, { useState, useEffect } from "react";
import { Button, Typography } from "@material-tailwind/react";

interface SmartChartEmbedProps {
  chainId: string;
  pairAddress: string;
  pumpFunUrl?: string;
  coinGeckoId?: string;
}

type ChartSource = "dexscreener" | "pumpfun" | "coingecko";

export default function SmartChartEmbed({
  chainId,
  pairAddress,
  pumpFunUrl,
  coinGeckoId,
}: SmartChartEmbedProps) {
  const [activeChart, setActiveChart] = useState<ChartSource>("dexscreener");
  const [availableCharts, setAvailableCharts] = useState<ChartSource[]>([]);
  const [isChecking, setIsChecking] = useState(true);

  // Check which charts are available
  useEffect(() => {
    const checkAvailability = async () => {
      const available: ChartSource[] = [];

      // Check DexScreener - verify pair actually exists (for graduated tokens with real pair addresses)
      try {
        const response = await fetch(
          `https://api.dexscreener.com/latest/dex/pairs/${chainId}/${pairAddress}`
        );
        if (response.ok) {
          const data = await response.json();
          // Only add if we got actual pair data with liquidity
          if (data && data.pair && data.pair.liquidity) {
            available.push("dexscreener");
            console.log("✅ DexScreener: Real DEX pair found with liquidity");
          } else {
            console.log("⚠️ DexScreener: No pair data or liquidity (token may be on bonding curve)");
          }
        }
      } catch (error) {
        console.log("❌ DexScreener check failed:", error);
      }

      // Pump.fun for newly launched tokens (bonding curve phase)
      if (pumpFunUrl) {
        // Check if pump.fun URL is accessible
        try {
          // For token listings, always assume pump.fun is available if URL exists
          available.push("pumpfun");
          console.log("✅ Pump.fun: Bonding curve chart available");
        } catch (error) {
          console.log("❌ Pump.fun check failed:", error);
        }
      }

      // CoinGecko for established tokens (CEX listings)
      if (coinGeckoId) {
        available.push("coingecko");
        console.log("✅ CoinGecko: Aggregated chart available");
      }

      // Smart priority selection:
      // 1. If DexScreener has data = token graduated to real DEX
      // 2. If only Pump.fun = token still on bonding curve
      // 3. If CoinGecko = established token on CEXs
      if (available.includes("dexscreener")) {
        setActiveChart("dexscreener");
        console.log("📊 Using DexScreener (graduated token with real DEX pair)");
      } else if (available.includes("pumpfun")) {
        setActiveChart("pumpfun");
        console.log("🚀 Using Pump.fun (token on bonding curve)");
      } else if (available.includes("coingecko")) {
        setActiveChart("coingecko");
        console.log("📈 Using CoinGecko (established token)");
      }

      setAvailableCharts(available);
      setIsChecking(false);
    };

    checkAvailability();
  }, [chainId, pairAddress, pumpFunUrl, coinGeckoId]);

  // Build chart URLs
  const dexScreenerUrl = `https://dexscreener.com/${chainId}/${pairAddress}?embed=1&theme=dark&trades=0&info=0`;
  
  const pumpFunEmbedUrl = pumpFunUrl
    ? pumpFunUrl.includes("/board/")
      ? pumpFunUrl
      : pumpFunUrl.replace("pump.fun/", "pump.fun/board/")
    : null;

  const coinGeckoEmbedUrl = coinGeckoId
    ? `https://www.coingecko.com/en/coins/${coinGeckoId}/embedded_chart?width=100%&height=600`
    : null;

  if (isChecking) {
    return (
      <div className="flex items-center justify-center h-[600px] bg-gray-800 rounded-lg">
        <Typography className="text-gray-400" placeholder={undefined} onPointerEnterCapture={undefined} onPointerLeaveCapture={undefined} onResize={undefined} onResizeCapture={undefined}>Loading chart...</Typography>
      </div>
    );
  }

  if (availableCharts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[600px] bg-gray-800 rounded-lg">
        <Typography className="text-gray-400 mb-2" placeholder={undefined} onPointerEnterCapture={undefined} onPointerLeaveCapture={undefined} onResize={undefined} onResizeCapture={undefined}>No chart available for this token</Typography>
        <Typography className="text-gray-500 text-sm" placeholder={undefined} onPointerEnterCapture={undefined} onPointerLeaveCapture={undefined} onResize={undefined} onResizeCapture={undefined}>
          Chart data may not be available yet for newly listed tokens
        </Typography>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Chart Toggle Buttons - Show if multiple charts available */}
      {availableCharts.length > 1 && (
        <div className="flex gap-2 mb-4 flex-wrap">
          {availableCharts.includes("dexscreener") && (
            <Button
              size="sm"
              onClick={() => setActiveChart("dexscreener")}
              className={`${
                activeChart === "dexscreener"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-700 text-gray-300"
              }`}
              placeholder=""
              onPointerEnterCapture={undefined}
              onPointerLeaveCapture={undefined}
              onResize={undefined}
              onResizeCapture={undefined}
            >
              DexScreener
            </Button>
          )}
          {availableCharts.includes("pumpfun") && (
            <Button
              size="sm"
              onClick={() => setActiveChart("pumpfun")}
              className={`${
                activeChart === "pumpfun"
                  ? "bg-green-600 text-white"
                  : "bg-gray-700 text-gray-300"
              }`}
              placeholder=""
              onPointerEnterCapture={undefined}
              onPointerLeaveCapture={undefined}
              onResize={undefined}
              onResizeCapture={undefined}
            >
              Pump.fun
            </Button>
          )}
          {availableCharts.includes("coingecko") && (
            <Button
              size="sm"
              onClick={() => setActiveChart("coingecko")}
              className={`${
                activeChart === "coingecko"
                  ? "bg-orange-600 text-white"
                  : "bg-gray-700 text-gray-300"
              }`}
              placeholder=""
              onPointerEnterCapture={undefined}
              onPointerLeaveCapture={undefined}
              onResize={undefined}
              onResizeCapture={undefined}
            >
              CoinGecko
            </Button>
          )}
        </div>
      )}

      {/* Chart Display */}
      <div className="relative w-full" style={{ paddingBottom: "75%", minHeight: "600px" }}>
        {activeChart === "dexscreener" && (
          <iframe
            src={dexScreenerUrl}
            className="absolute top-0 left-0 w-full h-full rounded-lg border-0"
            title="DexScreener Chart"
            allowFullScreen
          />
        )}
        {activeChart === "pumpfun" && pumpFunEmbedUrl && (
          <iframe
            src={pumpFunEmbedUrl}
            className="absolute top-0 left-0 w-full h-full rounded-lg border-0"
            title="Pump.fun Chart"
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
            allowFullScreen
          />
        )}
        {activeChart === "coingecko" && coinGeckoEmbedUrl && (
          <iframe
            src={coinGeckoEmbedUrl}
            className="absolute top-0 left-0 w-full h-full rounded-lg border-0"
            title="CoinGecko Chart"
            allowFullScreen
          />
        )}
      </div>

      {/* Chart Source Label */}
      <div className="mt-2 text-center text-xs text-gray-500">
        {activeChart === "dexscreener" && "Powered by DexScreener"}
        {activeChart === "pumpfun" && "Powered by Pump.fun"}
        {activeChart === "coingecko" && "Powered by CoinGecko"}
      </div>
    </div>
  );
}
