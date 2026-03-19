"use client";

import React, { useState } from "react";
import { Button } from "@material-tailwind/react";
import { TradingChart } from "@/app/components/charts";

interface TokenChartProps {
  pumpFunUrl?: string;
  contract?: string;
  chainId?: string;
}

export default function TokenChart({
  pumpFunUrl,
  contract,
  chainId = "solana",
}: TokenChartProps) {
  const hasPumpFun = !!pumpFunUrl;
  const hasLiveChart = !!contract;

  const [activeChart, setActiveChart] = useState<"pumpfun" | "live">(
    hasPumpFun ? "pumpfun" : "live"
  );

  const pumpFunEmbedUrl = pumpFunUrl
    ? pumpFunUrl.replace("pump.fun/", "pump.fun/board/")
    : null;

  if (!hasPumpFun && !hasLiveChart) {
    return (
      <div className="flex items-center justify-center h-[600px] bg-gray-800 rounded-lg">
        <p className="text-gray-400">No chart available for this token</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {hasPumpFun && hasLiveChart && (
        <div className="flex gap-2 mb-4">
          <Button
            size="sm"
            onClick={() => setActiveChart("pumpfun")}
            className={`${
              activeChart === "pumpfun"
                ? "bg-green-600 text-white"
                : "bg-gray-700 text-gray-300"
            }`}
           }>
          <iframe
            src={pumpFunEmbedUrl}
            className="absolute top-0 left-0 w-full h-full rounded-lg border-0"
            title="Pump.fun Chart"
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
            allowFullScreen
          />
        </div>
      ) : contract ? (
        <TradingChart
          tokenAddress={contract}
          chainId={chainId}
          interval="5m"
          height={500}
        />
      ) : null}

      <div className="mt-2 text-center text-xs text-gray-500">
        {activeChart === "pumpfun" ? "Powered by Pump.fun" : "Powered by TickerBooster"}
      </div>
    </div>
  );
}
