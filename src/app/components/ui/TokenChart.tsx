"use client";

import React, { useState } from "react";
import { Button } from "@material-tailwind/react";

interface TokenChartProps {
  pumpFunUrl?: string;
  dexScreenerUrl?: string;
  contract?: string;
  chainId?: string;
}

export default function TokenChart({
  pumpFunUrl,
  dexScreenerUrl,
  contract,
  chainId = "solana",
}: TokenChartProps) {
  // Determine which charts are available
  const hasPumpFun = !!pumpFunUrl;
  const hasDexScreener = !!dexScreenerUrl || !!contract;

  // Default to pump.fun if available, otherwise dexscreener
  const [activeChart, setActiveChart] = useState<"pumpfun" | "dexscreener">(
    hasPumpFun ? "pumpfun" : "dexscreener"
  );

  // Build chart URLs
  const pumpFunEmbedUrl = pumpFunUrl
    ? `${pumpFunUrl.replace("pump.fun/", "pump.fun/board/")}`
    : null;

  const dexScreenerEmbedUrl = dexScreenerUrl
    ? `${dexScreenerUrl}?embed=1&theme=dark&trades=0&info=0`
    : contract
    ? `https://dexscreener.com/${chainId}/${contract}?embed=1&theme=dark&trades=0&info=0`
    : null;

  // If no charts available, show message
  if (!hasPumpFun && !hasDexScreener) {
    return (
      <div className="flex items-center justify-center h-[600px] bg-gray-800 rounded-lg">
        <p className="text-gray-400">No chart available for this token</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Chart Toggle Buttons - Only show if both charts are available */}
      {hasPumpFun && hasDexScreener && (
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
            DexScreener Chart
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
        ) : activeChart === "dexscreener" && dexScreenerEmbedUrl ? (
          <iframe
            src={dexScreenerEmbedUrl}
            className="absolute top-0 left-0 w-full h-full rounded-lg border-0"
            title="DexScreener Chart"
            allowFullScreen
          />
        ) : null}
      </div>

      {/* Chart Source Label */}
      <div className="mt-2 text-center text-xs text-gray-500">
        {activeChart === "pumpfun" ? "Powered by Pump.fun" : "Powered by DexScreener"}
      </div>
    </div>
  );
}
