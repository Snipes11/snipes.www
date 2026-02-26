"use client";

import React from "react";
import { FaTimes } from "react-icons/fa";
import { LiveHolding } from "../../utils/usePortfolio";

const fmt = (n: number, decimals = 2) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);

const fmtAmt = (n: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 8 });

interface AssetsTabProps {
  liveHoldings: LiveHolding[];
  loading: boolean;
  onRemove: (id: string) => void;
}

export default function AssetsTab({ liveHoldings, loading, onRemove }: AssetsTabProps) {
  const sorted = [...liveHoldings].sort((a, b) => b.value - a.value);

if (loading) {
    return (
      <div>
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-4 py-4 border-b border-gray-800 animate-pulse">
            <div className="w-9 h-9 rounded-full bg-gray-700" />
            <div className="flex-1">
              <div className="h-4 bg-gray-700 rounded w-24 mb-1" />
              <div className="h-3 bg-gray-700 rounded w-16" />
            </div>
            <div className="h-4 bg-gray-700 rounded w-20" />
            <div className="h-4 bg-gray-700 rounded w-24" />
          </div>
        ))}
      </div>
    );
  }

  if (sorted.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-gray-400 text-sm">No holdings yet. Add your first holding above.</p>
      </div>
    );
  }

  return (
    <div>
      {/* Table header */}
      <div className="grid grid-cols-3 gap-4 px-2 py-2 text-xs text-gray-500 uppercase tracking-wider border-b border-gray-800">
        <span>Asset</span>
        <span className="text-right">Price</span>
        <span className="text-right">Holdings</span>
      </div>

      {/* Rows */}
      {sorted.map((h) => {
        const up = h.priceChange24h >= 0;
        return (
          <div key={h.id} className="grid grid-cols-3 gap-4 px-2 py-4 border-b border-gray-800/60 hover:bg-gray-800/30 transition-colors group">
            {/* Asset */}
            <div className="flex items-center gap-3 min-w-0">
              {h.thumb ? (
                <img src={h.thumb} alt={h.symbol} className="w-9 h-9 rounded-full shrink-0" />
              ) : (
                <div className="w-9 h-9 rounded-full bg-gray-700 flex items-center justify-center text-xs text-gray-300 shrink-0">
                  {h.symbol.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-white text-sm font-semibold truncate">{h.name}</p>
                  {h.isAutoDetected && (
                    <span className="text-[10px] px-1.5 py-0.5 bg-blue-500/20 text-blue-400 rounded border border-blue-500/30" title="Auto-detected from wallet">
                      AUTO
                    </span>
                  )}
                </div>
                <p className="text-gray-400 text-xs">{h.symbol.toUpperCase()}</p>
              </div>
              <button
                onClick={() => onRemove(h.id)}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-600 hover:text-red-400 ml-1"
                title="Remove"
              >
                <FaTimes size={12} />
              </button>
            </div>

            {/* Price */}
            <div className="text-right">
              <p className="text-white text-sm">{fmt(h.currentPrice)}</p>
              <p className={`text-xs ${up ? "text-green-400" : "text-red-400"}`}>
                {up ? "+" : ""}{h.priceChange24h.toFixed(2)}%
              </p>
            </div>

            {/* Holdings value */}
            <div className="text-right">
              <p className="text-white text-sm font-medium">{fmt(h.value)}</p>
              <p className="text-gray-400 text-xs">{fmtAmt(h.amount)} {h.symbol.toUpperCase()}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
