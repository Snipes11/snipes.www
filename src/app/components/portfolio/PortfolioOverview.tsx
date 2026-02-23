"use client";

import React from "react";
import { PortfolioSummary } from "../../utils/usePortfolio";

interface PortfolioOverviewProps {
  summary: PortfolioSummary;
  loading: boolean;
}

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(n);

export default function PortfolioOverview({ summary, loading }: PortfolioOverviewProps) {
  const up = summary.change24hPct >= 0;

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-5 w-32 bg-gray-700 rounded mb-2" />
        <div className="h-10 w-48 bg-gray-700 rounded mb-2" />
        <div className="h-4 w-40 bg-gray-700 rounded" />
      </div>
    );
  }

  return (
    <div>
      <p className="text-gray-400 text-sm mb-1">Current Balance</p>
      <div className="flex items-end gap-3 flex-wrap">
        <span className="text-white text-4xl font-bold tracking-tight">{fmt(summary.totalValue)}</span>
        <span className={`text-lg font-semibold mb-1 ${up ? "text-green-400" : "text-red-400"}`}>
          {up ? "" : ""}{Math.abs(summary.change24hPct).toFixed(2)}%
        </span>
      </div>
      <p className={`text-sm mt-1 ${up ? "text-green-400" : "text-red-400"}`}>
        {up ? "+" : ""}
        {fmt(summary.change24hUsd)} (24h)
      </p>
    </div>
  );
}
