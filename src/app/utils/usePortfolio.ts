"use client";

import { useState, useEffect, useCallback } from "react";
import { getWalletScanService, WalletHolding } from "../services/walletScanService";

export interface Holding {
  id: string; // unique id (coinId + network)
  coinId: string; // CoinGecko id e.g. "bitcoin"
  symbol: string;
  name: string;
  amount: number;
  buyPrice?: number; // avg buy price in USD
  network: string;
  thumb?: string;
  mint?: string; // Solana token mint address
  isAutoDetected?: boolean; // Flag for auto-detected holdings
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
const MANUAL_HOLDINGS_KEY = "ticker_booster_manual_holdings";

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

function loadManualHoldings(): Holding[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(MANUAL_HOLDINGS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveManualHoldings(holdings: Holding[]) {
  localStorage.setItem(MANUAL_HOLDINGS_KEY, JSON.stringify(holdings));
}

export function usePortfolio(walletAddress?: string | undefined) {
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [liveHoldings, setLiveHoldings] = useState<LiveHolding[]>([]);
  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [pricesLoading, setPricesLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Scan wallet for holdings
  const scanWalletHoldings = useCallback(async (address: string) => {
    if (!address) return [];
    
    setScanning(true);
    try {
      const walletScanner = getWalletScanService();
      const walletHoldings = await walletScanner.scanWallet(address);
      
      // Convert wallet holdings to portfolio holdings format
      const portfolioHoldings: Holding[] = walletHoldings.map((wh: WalletHolding) => ({
        id: `${wh.mint}-solana`,
        coinId: wh.coinGeckoId || wh.symbol.toLowerCase(),
        symbol: wh.symbol,
        name: wh.name,
        amount: wh.uiAmount,
        network: "solana",
        thumb: wh.logoURI,
        mint: wh.mint,
        isAutoDetected: true,
      }));

      // Add SOL balance
      const solBalance = await walletScanner.getSolBalance(address);
      if (solBalance > 0) {
        portfolioHoldings.unshift({
          id: "solana-solana",
          coinId: "solana",
          symbol: "SOL",
          name: "Solana",
          amount: solBalance,
          network: "solana",
          isAutoDetected: true,
        });
      }

      return portfolioHoldings;
    } catch (err) {
      console.error("Error scanning wallet:", err);
      setError("Failed to scan wallet");
      return [];
    } finally {
      setScanning(false);
    }
  }, []);

  // Load and merge holdings on mount or wallet change
  useEffect(() => {
    const loadAllHoldings = async () => {
      // Load manual holdings
      const manualHoldings = loadManualHoldings();
      
      // Scan wallet if connected
      if (walletAddress) {
        const scannedHoldings = await scanWalletHoldings(walletAddress);
        
        // Merge: prioritize scanned holdings, add manual ones that aren't duplicates
        const mergedHoldings = [...scannedHoldings];
        
        manualHoldings.forEach(manual => {
          const exists = scannedHoldings.find(s => s.id === manual.id);
          if (!exists) {
            mergedHoldings.push(manual);
          }
        });
        
        setHoldings(mergedHoldings);
      } else {
        // No wallet connected, just show manual holdings
        setHoldings(manualHoldings);
      }
    };

    loadAllHoldings();
  }, [walletAddress, scanWalletHoldings]);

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
    const manualHoldings = loadManualHoldings();
    const id = `${h.coinId}-${h.network}`;
    const existing = manualHoldings.findIndex((x) => x.id === id);
    
    let nextManual: Holding[];
    if (existing >= 0) {
      // Merge: average the buy price, add amounts
      const ex = manualHoldings[existing];
      const totalAmount = ex.amount + h.amount;
      const avgBuy =
        ex.buyPrice && h.buyPrice
          ? (ex.buyPrice * ex.amount + h.buyPrice * h.amount) / totalAmount
          : ex.buyPrice || h.buyPrice;
      nextManual = [...manualHoldings];
      nextManual[existing] = { ...ex, amount: totalAmount, buyPrice: avgBuy };
    } else {
      nextManual = [...manualHoldings, { ...h, id, isAutoDetected: false }];
    }
    
    saveManualHoldings(nextManual);
    
    // Update displayed holdings
    setHoldings((prev) => {
      const existingIdx = prev.findIndex((x) => x.id === id);
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = nextManual.find(x => x.id === id)!;
        return updated;
      } else {
        return [...prev, nextManual.find(x => x.id === id)!];
      }
    });
  }, []);

  const removeHolding = useCallback((id: string) => {
    // Remove from manual holdings
    const manualHoldings = loadManualHoldings();
    const nextManual = manualHoldings.filter((h) => h.id !== id);
    saveManualHoldings(nextManual);
    
    // Update displayed holdings
    setHoldings((prev) => {
      const holding = prev.find(h => h.id === id);
      // Only remove if it's not auto-detected or if it's a manual override
      if (holding?.isAutoDetected) {
        // Don't remove auto-detected - it will come back on next scan
        return prev;
      }
      return prev.filter((h) => h.id !== id);
    });
  }, []);

  const updateHolding = useCallback((id: string, updates: Partial<Omit<Holding, "id">>) => {
    setHoldings((prev) => {
      const next = prev.map((h) => (h.id === id ? { ...h, ...updates } : h));
      saveHoldings(next);
      return next;
    });
  }, []);

  const refetch = useCallback(async () => {
    fetchLivePrices(holdings);
    if (walletAddress) {
      const scanned = await scanWalletHoldings(walletAddress);
      const manualHoldings = loadManualHoldings();
      const merged = [...scanned];
      manualHoldings.forEach(manual => {
        const exists = scanned.find(s => s.id === manual.id);
        if (!exists) {
          merged.push(manual);
        }
      });
      setHoldings(merged);
    }
  }, [holdings, fetchLivePrices, walletAddress, scanWalletHoldings]);

  return {
    holdings,
    liveHoldings,
    summary,
    loading: pricesLoading || scanning,
    error,
    addHolding,
    removeHolding,
    updateHolding,
    refetch,
    scanning,
  };
}
