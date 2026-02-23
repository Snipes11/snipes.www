"use client";

import React, { useState } from "react";
import { Button } from "@material-tailwind/react";

interface TokenChartProps {
  pumpFunUrl?: string;
  /** Guardis Finance chart embed URL — used for OHLC candlesticks & real-time data */
  guardisUrl?: string;
  contract?: string;
  chainId?: string;
  /** @deprecated pass guardisUrl instead */
  dexScreenerUrl?: never;
}

export default function TokenChart({
  pumpFunUrl,
  guardisUrl,
  contract,
  chainId = "solana",
}: TokenChartProps) {
  // Determine which charts are available
  const hasPumpFun = !!pumpFunUrl;
  // Guardis provides real-time OHLC + order book charts
  const hasGuardis = !!guardisUrl || !!contract;

  const [activeChart, setActiveChart] = useState<"pumpfun" | "guardis">(
    hasPumpFun ? "pumpfun" : "guardis"
  );

  // Build chart URLs
  const pumpFunEmbedUrl = pumpFunUrl
    ? `${pumpFunUrl.replace("pump.fun/", "pump.fun/board/")}`
    : null;

  // Guardis Finance embed — OHLC candlesticks, real-time order book, exchange data
  const guardisEmbedUrl = guardisUrl
    ? `${guardisUrl}?embed=true&theme=dark`
    : contract
    ? `https://app.guardis.finance/chart/${chainId}/${contract}?embed=true&theme=dark`
    : null;

  // If no charts available, show message
  if (!hasPumpFun && !hasGuardis) {
    return (
      <div className="flex items-center justify-center h-[600px] bg-gray-800 rounded-lg">
        <p className="text-gray-400">No chart available for this token</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Chart Toggle Buttons - Only show if both charts are available */}
      {hasPumpFun && hasGuardis && (
        <div className="flex gap-2 mb-4">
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
            Pump.fun Chart
          </Button>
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
        </div>
      )}

      {/* Chart Display */}
      <div className="relative w-full" style={{ paddingBottom: "75%", minHeight: "500px" }}>
        {activeChart === "pumpfun" && pumpFunEmbedUrl ? (
          <iframe
            src={pumpFunEmbedUrl}
            className="absolute top-0 left-0 w-full h-full rounded-lg border-0"
            title="Pump.fun Chart"
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
            allowFullScreen
          />
        ) : activeChart === "guardis" && guardisEmbedUrl ? (
          <iframe
            src={guardisEmbedUrl}
            className="absolute top-0 left-0 w-full h-full rounded-lg border-0"
            title="Live Chart"
            allowFullScreen
          />
        ) : null}
      </div>

      {/* Chart Source Label */}
      <div className="mt-2 text-center text-xs text-gray-500">
        {activeChart === "pumpfun" ? "Powered by Pump.fun" : "Powered by Guardis Finance"}
      </div>
    </div>
  );
}
