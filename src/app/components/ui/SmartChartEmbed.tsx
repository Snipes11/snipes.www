"use client";

import React, { useState, useEffect } from "react";
import { Button, Typography } from "@material-tailwind/react";

interface SmartChartEmbedProps {
  chainId: string;
  pairAddress: string;
  pumpFunUrl?: string;
  coinGeckoId?: string;
}

/**
 * Smart chart embed selection:
 *  - Guardis Finance  → real-time OHLC candlesticks, order book, exchange data
 *  - Pump.fun         → bonding curve phase for newly launched tokens
 *  - CoinGecko        → historical price chart for established tokens
 */
type ChartSource = "guardis" | "pumpfun" | "coingecko";

export default function SmartChartEmbed({
  chainId,
  pairAddress,
  pumpFunUrl,
  coinGeckoId,
}: SmartChartEmbedProps) {
  const [activeChart, setActiveChart] = useState<ChartSource>("guardis");
  const [availableCharts, setAvailableCharts] = useState<ChartSource[]>([]);
  const [isChecking, setIsChecking] = useState(true);

  // Determine which charts are available for this token
  useEffect(() => {
    const checkAvailability = async () => {
      const available: ChartSource[] = [];

      // Guardis Finance provides real-time OHLC + order book for DEX-listed tokens
      try {
        const response = await fetch(
          `https://api.guardis.finance/dex/pairs/${chainId}/${pairAddress}`,
          { signal: AbortSignal.timeout(5000) }
        );
        if (response.ok) {
          const data = await response.json();
          if (data && (data.pair || data.pairAddress || data.liquidity)) {
            available.push("guardis");
            console.log("✅ Guardis: Real DEX pair found");
          } else {
            // Include Guardis even without data confirmation — embed handles 404 gracefully
            available.push("guardis");
            console.log("ℹ️ Guardis: Including chart embed");
          }
        } else {
          // Always include Guardis as primary chart source
          available.push("guardis");
        }
      } catch {
        // Network error — still include Guardis as it's our primary chart source
        available.push("guardis");
        console.log("ℹ️ Guardis: Added as primary chart (API check timed out)");
      }

      // Pump.fun for newly launched tokens still on the bonding curve
      if (pumpFunUrl) {
        available.push("pumpfun");
        console.log("✅ Pump.fun: Bonding curve chart available");
      }

      // CoinGecko for established tokens with a known coin ID
      if (coinGeckoId) {
        available.push("coingecko");
        console.log("✅ CoinGecko: Historical price chart available");
      }

      // Priority: Guardis (real-time) > Pump.fun (bonding curve) > CoinGecko (history)
      if (available.includes("guardis")) {
        setActiveChart("guardis");
      } else if (available.includes("pumpfun")) {
        setActiveChart("pumpfun");
      } else if (available.includes("coingecko")) {
        setActiveChart("coingecko");
      }

      setAvailableCharts(available);
      setIsChecking(false);
    };

    checkAvailability();
  }, [chainId, pairAddress, pumpFunUrl, coinGeckoId]);

  // Build chart URLs
  // Guardis Finance — OHLC candlesticks, real-time order book, exchange data
  const guardisEmbedUrl = `https://app.guardis.finance/chart/${chainId}/${pairAddress}?embed=true&theme=dark`;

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
        <Typography
          className="text-gray-400"
          placeholder={undefined}
          onPointerEnterCapture={undefined}
          onPointerLeaveCapture={undefined}
          onResize={undefined}
          onResizeCapture={undefined}
        >
          Loading chart...
        </Typography>
      </div>
    );
  }

  if (availableCharts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[600px] bg-gray-800 rounded-lg">
        <Typography
          className="text-gray-400 mb-2"
          placeholder={undefined}
          onPointerEnterCapture={undefined}
          onPointerLeaveCapture={undefined}
          onResize={undefined}
          onResizeCapture={undefined}
        >
          No chart available for this token
        </Typography>
        <Typography
          className="text-gray-500 text-sm"
          placeholder={undefined}
          onPointerEnterCapture={undefined}
          onPointerLeaveCapture={undefined}
          onResize={undefined}
          onResizeCapture={undefined}
        >
          Chart data may not be available yet for newly listed tokens
        </Typography>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Chart Toggle Buttons — show only when multiple sources available */}
      {availableCharts.length > 1 && (
        <div className="flex gap-2 mb-4 flex-wrap">
          {availableCharts.includes("guardis") && (
            <Button
              size="sm"
              onClick={() => setActiveChart("guardis")}
              className={`${
                activeChart === "guardis"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-700 text-gray-300"
              }`}
              placeholder=""
              onPointerEnterCapture={undefined}
              onPointerLeaveCapture={undefined}
              onResize={undefined}
              onResizeCapture={undefined}
            >
              Live Chart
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
        {activeChart === "guardis" && (
          <iframe
            src={guardisEmbedUrl}
            className="absolute top-0 left-0 w-full h-full rounded-lg border-0"
            title="Live Chart"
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
        {activeChart === "guardis" && "Powered by Guardis Finance"}
        {activeChart === "pumpfun" && "Powered by Pump.fun"}
        {activeChart === "coingecko" && "Powered by CoinGecko"}
      </div>
    </div>
  );
}
