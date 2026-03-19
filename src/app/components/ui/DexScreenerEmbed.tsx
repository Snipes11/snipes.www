"use client";

import React from "react";
import { TradingChart } from "@/app/components/charts";

export default function DexScreenerEmbed({
  chainId,
  pairAddress,
}: {
  chainId: string;
  pairAddress: string;
}) {
  return (
    <div style={{ minHeight: "600px" }}>
      <TradingChart
        tokenAddress={pairAddress}
        chainId={chainId}
        interval="1d"
        height={600}
      />
    </div>
  );
}
