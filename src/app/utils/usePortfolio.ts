"use client";

import { useState, useEffect, useCallback } from "react";

export interface Holding {
  id: string; // unique id (coinId + network)
  coinId: string; // CoinGecko id e.g. "bitcoin"
  symbol: string;
  name: string;
  amount: number;
  buyPrice?: number; // avg buy price in USD
  network: string;
  thumb?: string;
}

export interface LiveHolding extends Holding {
  currentPrice: number;
  priceChange24h: number;
  value: number; // amount * currentPrice
  pnl?: number; // value - (amount * buyPrice)
  pnlPct?: number;
  logoUrl?: string;
}

export interface PortfolioSummary {
  totalValue: number;
  totalCost: number;
  totalPnl: number;
  totalPnlPct: number;
  change24hUsd: number;
  change24hPct: number;
}

const STORAGE_KEY = "ticker_booster_portfolio";

function loadHoldings(): Holding[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHoldings(holdings: Holding[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(holdings));
}

export function usePortfolio() {
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [liveHoldings, setLiveHoldings] = useState<LiveHolding[]>([]);
  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [pricesLoading, setPricesLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load holdings from localStorage on mount
  useEffect(() => {
    setHoldings(loadHoldings());
  }, []);

  const fetchLivePrices = useCallback(async (currentHoldings: Holding[]) => {
    if (currentHoldings.length === 0) {
      setLiveHoldings([]);
      setSummary({ totalValue: 0, totalCost: 0, totalPnl: 0, totalPnlPct: 0, change24hUsd: 0, change24hPct: 0 });
      return;
    }
    setPricesLoading(true);
    try {
      const ids = [...new Set(currentHoldings.map((h) => h.coinId))].join(",");
      const res = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true`
      );
      const priceMap = await res.json();

      const enriched: LiveHolding[] = currentHoldings.map((h) => {
        const info = priceMap[h.coinId] || {};
        const currentPrice = info.usd || 0;
        const priceChange24h = info.usd_24h_change || 0;
        const value = h.amount * currentPrice;
        const cost = h.amount * (h.buyPrice || 0);
        const pnl = h.buyPrice ? value - cost : undefined;
        const pnlPct = h.buyPrice && cost > 0 ? ((value - cost) / cost) * 100 : undefined;
        return { ...h, currentPrice, priceChange24h, value, pnl, pnlPct };
      });

      setLiveHoldings(enriched);

      const totalValue = enriched.reduce((sum, h) => sum + h.value, 0);
      const totalCost = enriched.reduce((sum, h) => sum + h.amount * (h.buyPrice || 0), 0);
      const totalPnl = totalValue - totalCost;
      const totalPnlPct = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;

      // 24h change: sum of (price_change_24h_pct * value_now)
      const change24hUsd = enriched.reduce((sum, h) => {
        const prevValue = h.value / (1 + h.priceChange24h / 100);
        return sum + (h.value - prevValue);
      }, 0);
      const prevTotal = totalValue - change24hUsd;
      const change24hPct = prevTotal > 0 ? (change24hUsd / prevTotal) * 100 : 0;

      setSummary({ totalValue, totalCost, totalPnl, totalPnlPct, change24hUsd, change24hPct });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setPricesLoading(false);
    }
  }, []);

  // Refresh prices whenever holdings change
  useEffect(() => {
    fetchLivePrices(holdings);
    const interval = setInterval(() => fetchLivePrices(holdings), 60000); // every 60s
    return () => clearInterval(interval);
  }, [holdings, fetchLivePrices]);

  const addHolding = useCallback((h: Omit<Holding, "id">) => {
    setHoldings((prev) => {
      const id = `${h.coinId}-${h.network}`;
      const existing = prev.findIndex((x) => x.id === id);
      let next: Holding[];
      if (existing >= 0) {
        // Merge: average the buy price, add amounts
        const ex = prev[existing];
        const totalAmount = ex.amount + h.amount;
        const avgBuy =
          ex.buyPrice && h.buyPrice
            ? (ex.buyPrice * ex.amount + h.buyPrice * h.amount) / totalAmount
            : ex.buyPrice || h.buyPrice;
        next = [...prev];
        next[existing] = { ...ex, amount: totalAmount, buyPrice: avgBuy };
      } else {
        next = [...prev, { ...h, id: `${h.coinId}-${h.network}` }];
      }
      saveHoldings(next);
      return next;
    });
  }, []);

  const removeHolding = useCallback((id: string) => {
    setHoldings((prev) => {
      const next = prev.filter((h) => h.id !== id);
      saveHoldings(next);
      return next;
    });
  }, []);

  const updateHolding = useCallback((id: string, updates: Partial<Omit<Holding, "id">>) => {
    setHoldings((prev) => {
      const next = prev.map((h) => (h.id === id ? { ...h, ...updates } : h));
      saveHoldings(next);
      return next;
    });
  }, []);

  const refetch = useCallback(() => fetchLivePrices(holdings), [holdings, fetchLivePrices]);

  return {
    holdings,
    liveHoldings,
    summary,
    loading: pricesLoading,
    error,
    addHolding,
    removeHolding,
    updateHolding,
    refetch,
  };
}
