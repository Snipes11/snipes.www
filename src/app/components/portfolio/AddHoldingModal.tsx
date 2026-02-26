"use client";

import React, { useState, useEffect, useRef } from "react";
import { FaSearch, FaTimes, FaSpinner } from "react-icons/fa";
import { Holding } from "../../utils/usePortfolio";

interface CoinResult {
  id: string;
  symbol: string;
  name: string;
  thumb: string;
  market_cap_rank: number;
}

interface AddHoldingModalProps {
  onClose: () => void;
  onAdd: (h: Omit<Holding, "id">) => void;
}

const NETWORKS = ["ethereum", "bsc", "solana"];

export default function AddHoldingModal({ onClose, onAdd }: AddHoldingModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CoinResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<CoinResult | null>(null);
  const [amount, setAmount] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [network, setNetwork] = useState("ethereum");
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!query || query.length < 2 || selected) {
      setResults([]);
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/portfolio/token-search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.results || []);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 400);
  }, [query, selected]);

  const handleSelect = (coin: CoinResult) => {
    setSelected(coin);
    setQuery(coin.name);
    setResults([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !amount) return;
    onAdd({
      coinId: selected.id,
      symbol: selected.symbol,
      name: selected.name,
      amount: parseFloat(amount),
      buyPrice: buyPrice ? parseFloat(buyPrice) : undefined,
      network,
      thumb: selected.thumb,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full sm:max-w-md bg-gray-900 rounded-t-2xl sm:rounded-2xl p-6 z-10">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-white text-lg font-bold">Manually Add Token</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white p-1">
            <FaTimes />
          </button>
        </div>
        <p className="text-gray-400 text-xs mb-5">
          Solana tokens are auto-detected. Use this to track tokens from other networks or for custom tracking.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Token Search */}
          <div className="relative">
            <label className="text-xs text-gray-400 font-medium mb-1 block">Token</label>
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
              <input
                type="text"
                placeholder="Search token (e.g. Bitcoin)"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelected(null);
                }}
                className="w-full pl-9 pr-4 py-2.5 bg-gray-800 text-white rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 placeholder-gray-500"
                autoFocus
              />
              {searching && (
                <FaSpinner className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 animate-spin" />
              )}
            </div>

            {/* Dropdown results */}
            {results.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-gray-800 rounded-lg border border-gray-700 z-20 max-h-52 overflow-y-auto">
                {results.map((coin) => (
                  <button
                    key={coin.id}
                    type="button"
                    onClick={() => handleSelect(coin)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-gray-700 transition-colors text-left"
                  >
                    <img src={coin.thumb} alt={coin.symbol} className="w-6 h-6 rounded-full" />
                    <div className="flex-1 min-w-0">
                      <div className="text-white text-sm font-medium truncate">{coin.name}</div>
                      <div className="text-gray-400 text-xs">{coin.symbol}</div>
                    </div>
                    {coin.market_cap_rank && (
                      <span className="text-gray-500 text-xs shrink-0">#{coin.market_cap_rank}</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Amount */}
          <div>
            <label className="text-xs text-gray-400 font-medium mb-1 block">Amount</label>
            <input
              type="number"
              step="any"
              min="0"
              placeholder="e.g. 0.5"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2.5 bg-gray-800 text-white rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 placeholder-gray-500"
              required
            />
          </div>

          {/* Avg Buy Price */}
          <div>
            <label className="text-xs text-gray-400 font-medium mb-1 block">
              Avg Buy Price (USD) <span className="text-gray-500">— optional</span>
            </label>
            <input
              type="number"
              step="any"
              min="0"
              placeholder="e.g. 45000"
              value={buyPrice}
              onChange={(e) => setBuyPrice(e.target.value)}
              className="w-full px-3 py-2.5 bg-gray-800 text-white rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 placeholder-gray-500"
            />
          </div>

          {/* Network */}
          <div>
            <label className="text-xs text-gray-400 font-medium mb-1 block">Network</label>
            <select
              value={network}
              onChange={(e) => setNetwork(e.target.value)}
              className="w-full px-3 py-2.5 bg-gray-800 text-white rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {NETWORKS.map((n) => (
                <option key={n} value={n}>
                  {n.charAt(0).toUpperCase() + n.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={!selected || !amount}
            className="w-full py-3 bg-green-500 hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors"
          >
            Add to Portfolio
          </button>
        </form>
      </div>
    </div>
  );
}
