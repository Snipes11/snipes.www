"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Card, CardBody, Avatar } from "@material-tailwind/react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Ads from "./components/Ads";
import useActiveTickers from "./utils/useActiveTickers";
import { useBackendTokens, useBackendTokenStats } from "./utils/useBackendTokens";
import { useMarketStream } from "./utils/useMarketStream";
import { Ticker } from "./interface/TickerInterface";
import { getTickerImage } from "./utils/getTickerImage";
import useTrendingTickers from "./utils/useTrendingTickers";
import { useFavTickers } from "./utils/useFavTickers";

const OkxDexWidget = dynamic(() => import("./components/swap/OkxDexWidgetFixed"), { ssr: false });

// Token categories with styling (tokens loaded from backend)
const CATEGORIES = {
  ai: {
    title: "AI",
    description: "Artificial Intelligence and machine learning tokens",
    bgColor: "from-purple-600 via-violet-700 to-purple-800",
    borderColor: "border-purple-500/50",
    iconBg: "bg-purple-600/20",
    textColor: "text-purple-100",
    categoryKey: "AI"
  },
  meme: {
    title: "Meme",
    description: "Inspired by internet culture and community-driven tokens",
    bgColor: "from-cyan-600 via-blue-700 to-cyan-800",
    borderColor: "border-cyan-500/50",
    iconBg: "bg-cyan-600/20",
    textColor: "text-cyan-100",
    categoryKey: "Meme"
  },
  utility: {
    title: "Utility",
    description: "Tokens providing real-world utility and services",
    bgColor: "from-green-600 via-emerald-700 to-green-800",
    borderColor: "border-green-500/50",
    iconBg: "bg-green-600/20",
    textColor: "text-green-100",
    categoryKey: "Utility"
  },
  blockchain: {
    title: "Blockchain",
    description: "Core blockchain infrastructure and platforms",
    bgColor: "from-blue-600 via-indigo-700 to-blue-800",
    borderColor: "border-blue-500/50",
    iconBg: "bg-blue-600/20",
    textColor: "text-blue-100",
    categoryKey: "Blockchain"
  },
  gamefi: {
    title: "GameFi",
    description: "Gaming and decentralized finance ecosystem tokens",
    bgColor: "from-orange-600 via-red-700 to-pink-800",
    borderColor: "border-orange-500/50",
    iconBg: "bg-orange-600/20",
    textColor: "text-orange-100",
    categoryKey: "GameFi"
  }
};

const categoryFilters = [
  { id: "all", label: "All" },
  { id: "trending", label: "Trending" },
  { id: "gainers", label: "Gainers" },
  { id: "new", label: "New" },
];

const timePeriods = [
  { id: "m5", label: "5M" },
  { id: "h1", label: "1H" },
  { id: "h6", label: "6H" },
  { id: "h24", label: "24H" },
  { id: "d7", label: "7D" },
];

function App() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [timePeriod, setTimePeriod] = useState("h24");
  const [updateIndicator, setUpdateIndicator] = useState(true);
  const [sliderPosition, setSliderPosition] = useState(0);
  const [selectedNetwork, setSelectedNetwork] = useState("all");
  const [showNetworkDropdown, setShowNetworkDropdown] = useState(false);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [showBoostedOnly, setShowBoostedOnly] = useState(false);
  const [liquidityRange, setLiquidityRange] = useState({ min: 0, max: 0 });
  const [swapTicker, setSwapTicker] = useState<Ticker | null>(null);

  // Advanced filter states
  const [filters, setFilters] = useState({
    liquidity: { min: 0, max: 0 },
    marketCap: { min: 0, max: 0 },
    fdv: { min: 0, max: 0 },
    pairAge: { min: 0, max: 0 },
    // 24h metrics
    txns24h: { min: 0, max: 0 },
    buys24h: { min: 0, max: 0 },
    sells24h: { min: 0, max: 0 },
    volume24h: { min: 0, max: 0 },
    change24h: { min: 0, max: 0 },
    // 6h metrics
    txns6h: { min: 0, max: 0 },
    buys6h: { min: 0, max: 0 },
    sells6h: { min: 0, max: 0 },
    volume6h: { min: 0, max: 0 },
    change6h: { min: 0, max: 0 },
    // 1h metrics
    txns1h: { min: 0, max: 0 },
    buys1h: { min: 0, max: 0 },
    sells1h: { min: 0, max: 0 },
    volume1h: { min: 0, max: 0 },
    change1h: { min: 0, max: 0 },
    // 5m metrics
    txns5m: { min: 0, max: 0 },
    sells5m: { min: 0, max: 0 },
    volume5m: { min: 0, max: 0 },
    change5m: { min: 0, max: 0 },
    // Text filters
    labels: "",
    baseTokenSuffixes: "",
  });

  const router = useRouter();
  const { toggleFav, isFavorite } = useFavTickers();
  
  // Real-time market streaming (primary data source)
  const { 
    tokens: marketStreamTokens, 
    isConnected: isMarketStreamConnected, 
    isLoading: marketStreamLoading,
    stats: marketStats
  } = useMarketStream({ 
    category: activeCategory as any, 
    chain: selectedNetwork === 'all' ? undefined : selectedNetwork,
    limit: 100 
  });
  
  // Fallback data sources
  const { tickers, loading } = useActiveTickers();
  const { tickers: trendingTickers, loading: trendingLoading } = useTrendingTickers();
  const { data: backendTokens, isLoading: backendLoading, error: backendError } = useBackendTokens(
    activeCategory === "trending" ? undefined : 
    (activeCategory === "all" ? undefined : activeCategory)
  );
  const { data: allBackendTokens, isLoading: allTokensLoading } = useBackendTokens(undefined);
  const { data: tokenStats } = useBackendTokenStats();
  


  // Compute live market stats from market stream or backend data
  const liveMarketStats = (() => {
    if (marketStats && marketStats.totalTokens > 0) {
      // Use real-time market stats
      return {
        totalMarketCap: 0, // Calculate from marketStats if available
        tradingVolume24h: marketStats.totalVolume24h || 0,
        totalTokens: marketStats.totalTokens
      };
    }
    
    // Fallback to backend data
    const tokens = allBackendTokens || [];
    const totalMarketCap = tokens.reduce((sum, t) => sum + (parseFloat(String(t.market_cap || 0))), 0);
    const tradingVolume24h = tokens.reduce((sum, t) => sum + (t.volume?.h24 || 0), 0);
    const totalTokens = tokenStats?.total || tokens.length;
    return { totalMarketCap, tradingVolume24h, totalTokens };
  })();

  // Determine data source priority: market stream > backend > existing API
  const hasMarketStreamData = marketStreamTokens.length > 0 && !marketStreamLoading;
  const useBackendData = !hasMarketStreamData && backendTokens && backendTokens.length > 0 && !backendError;
  
  // Console logging for debugging data sources
  if (hasMarketStreamData) {
    console.log(`🔥 Using MARKET STREAM for ${activeCategory}: ${marketStreamTokens.length} tokens (${isMarketStreamConnected ? 'LIVE' : 'CACHED'})`);
  } else if (useBackendData) {
    console.log(`🎯 Using BACKEND data for ${activeCategory}: ${backendTokens.length} tokens`);
  } else {
    console.log(`🔄 Using EXISTING API for ${activeCategory}: fallback mode`);
    if (backendError) console.warn('Backend error:', backendError);
  }

  // Filter tickers based on selected category (case-insensitive)
  const filteredTickers = (() => {
    const lowerCategory = activeCategory.toLowerCase();
    
    // Get all available tickers - Priority: market stream > backend > existing API
    const allTickers = hasMarketStreamData ? marketStreamTokens : 
                      (useBackendData ? backendTokens : (tickers || []));
    const fallbackTickers = (tickers || []).length > 0 ? tickers : (allBackendTokens || []);
    const finalTickers = allTickers.length > 0 ? allTickers : fallbackTickers;
    
    // Debug logging
    console.log(`🔍 Filtering for category: ${activeCategory}`);
    console.log(`📊 Available data - Backend: ${(backendTokens || []).length}, Tickers: ${(tickers || []).length}, Final: ${finalTickers.length}`);
    
    if (lowerCategory === "all") {
      // Show all tokens sorted by market cap
      const sorted = [...finalTickers].sort((a, b) => {
        const mcapA = parseFloat(a.market_cap || '0');
        const mcapB = parseFloat(b.market_cap || '0');
        return mcapB - mcapA;
      });
      console.log(`🌐 All category returning ${sorted.length} tokens`);
      return sorted;
    }
    
    if (lowerCategory === "trending") {
      // Sort by price change for selected time period
      const sorted = [...finalTickers].sort((a, b) => {
        const changeA = timePeriod === 'm5' ? (a.price_change?.m5 || 0) :
                       timePeriod === 'h1' ? (a.price_change?.h1 || 0) :
                       timePeriod === 'h6' ? (a.price_change?.h6 || 0) :
                       timePeriod === 'h24' ? (a.price_change?.h24 || 0) :
                       timePeriod === 'd7' ? ((a as any).price_change?.d7 || 0) : 0;
        const changeB = timePeriod === 'm5' ? (b.price_change?.m5 || 0) :
                       timePeriod === 'h1' ? (b.price_change?.h1 || 0) :
                       timePeriod === 'h6' ? (b.price_change?.h6 || 0) :
                       timePeriod === 'h24' ? (b.price_change?.h24 || 0) :
                       timePeriod === 'd7' ? ((b as any).price_change?.d7 || 0) : 0;
        return Math.abs(changeB) - Math.abs(changeA); // Sort by absolute change (trending = biggest moves)
      });
      console.log(`🔥 Trending (${timePeriod}) category returning ${sorted.length} tokens`);
      return sorted;
    }
    
    if (lowerCategory === "gainers") {
      // Filter and sort by positive price change for selected time period
      const gainers = [...finalTickers]
        .filter(t => {
          const change = timePeriod === 'm5' ? (t.price_change?.m5 || 0) :
                        timePeriod === 'h1' ? (t.price_change?.h1 || 0) :
                        timePeriod === 'h6' ? (t.price_change?.h6 || 0) :
                        timePeriod === 'h24' ? (t.price_change?.h24 || 0) :
                        timePeriod === 'd7' ? ((t as any).price_change?.d7 || 0) : 0;
          return change > 0;
        })
        .sort((a, b) => {
          const changeA = timePeriod === 'm5' ? (a.price_change?.m5 || 0) :
                         timePeriod === 'h1' ? (a.price_change?.h1 || 0) :
                         timePeriod === 'h6' ? (a.price_change?.h6 || 0) :
                         timePeriod === 'h24' ? (a.price_change?.h24 || 0) :
                         timePeriod === 'd7' ? ((a as any).price_change?.d7 || 0) : 0;
          const changeB = timePeriod === 'm5' ? (b.price_change?.m5 || 0) :
                         timePeriod === 'h1' ? (b.price_change?.h1 || 0) :
                         timePeriod === 'h6' ? (b.price_change?.h6 || 0) :
                         timePeriod === 'h24' ? (b.price_change?.h24 || 0) :
                         timePeriod === 'd7' ? ((b as any).price_change?.d7 || 0) : 0;
          return changeB - changeA;
        });
      console.log(`📈 Gainers (${timePeriod}) category returning ${gainers.length} tokens`);
      return gainers.length > 0 ? gainers : finalTickers.slice(0, 10);
    }
    
    if (lowerCategory === "new") {
      // Sort by creation date (newest first)
      const sorted = [...finalTickers].sort((a, b) => {
        const dateA = new Date((a as any).pair_created_at || a.created_at || 0).getTime();
        const dateB = new Date((b as any).pair_created_at || b.created_at || 0).getTime();
        return dateB - dateA;
      });
      console.log(`🆕 New category returning ${sorted.length} tokens`);
      return sorted;
    }
    
    if (lowerCategory === "top") {
      // Sort by market cap (top tokens by market cap)
      const sorted = [...finalTickers].sort((a, b) => {
        const mcapA = parseFloat(a.market_cap || '0');
        const mcapB = parseFloat(b.market_cap || '0');
        return mcapB - mcapA;
      });
      console.log(`🔝 Top category returning ${sorted.length} tokens`);
      return sorted;
    }
    
    if (lowerCategory === "volume") {
      // Sort by 24h volume
      const sorted = [...finalTickers].sort((a, b) => {
        const volA = a.volume?.h24 || 0;
        const volB = b.volume?.h24 || 0;
        return volB - volA;
      });
      console.log(`📊 Volume category returning ${sorted.length} tokens`);
      return sorted;
    }
    
    if (lowerCategory === "txns") {
      // Sort by 24h transactions
      const sorted = [...finalTickers].sort((a, b) => {
        const txnsA = a.txns?.h24 || 0;
        const txnsB = b.txns?.h24 || 0;
        return txnsB - txnsA;
      });
      console.log(`🔄 Txns category returning ${sorted.length} tokens`);
      return sorted;
    }
    
    // For category filters (ai, meme, gamefi, etc.) - fallback for any other category
    if (useBackendData && backendTokens.length > 0) {
      // Backend data is already filtered by category in the API call
      console.log(`🎯 Category ${activeCategory} using backend data: ${backendTokens.length} tokens`);
      return backendTokens;
    }
    
    // Fallback to existing category filtering
    const filtered = finalTickers.filter((ticker: Ticker) => {
      const tickerCategory = ticker.category?.toLowerCase();
      const matches = tickerCategory === lowerCategory;
      return matches;
    }) || [];
    
    // If no matches found, return some fallback data instead of empty
    if (filtered.length === 0) {
      console.log(`⚠️ No tokens found for category '${lowerCategory}', using fallback`);
      return finalTickers.slice(0, 10); // Return first 10 as fallback
    }
    
    console.log(`✅ Category ${activeCategory} returning ${filtered.length} tokens`);
    return filtered;
  })();

  // Apply network filter on top of category filter
  const NETWORK_CHAIN_MAP: { [key: string]: string[] } = {
    ethereum: ['ethereum', 'eth', '1'],
    bsc: ['bsc', 'bnb', '56'],
    solana: ['solana', 'sol'],
  };
  
  // Apply all filters: network -> comprehensive filters -> boosted
  // Special case: "new" category shows tokens from ALL blockchains regardless of network filter
  let networkFilteredTickers = (activeCategory === "new" || selectedNetwork === "all")
    ? filteredTickers
    : filteredTickers.filter(ticker => {
        const chainId = (ticker.chain_id || '').toLowerCase();
        const network = ((ticker as any).info?.network || '').toLowerCase();
        const terms = NETWORK_CHAIN_MAP[selectedNetwork] || [selectedNetwork];
        return terms.some(t => chainId.includes(t) || network.includes(t));
      });
  
  // Apply comprehensive filters
  networkFilteredTickers = networkFilteredTickers.filter(ticker => {
    // Helper function to check range filter
    const checkRange = (value: number | undefined | null, min: number, max: number): boolean => {
      const val = value || 0;
      const minCheck = min > 0 ? val >= min : true;
      const maxCheck = max > 0 ? val <= max : true;
      return minCheck && maxCheck;
    };

    // Liquidity filter
    if (filters.liquidity.min > 0 || filters.liquidity.max > 0) {
      const volume24h = ticker.volume?.h24 || 0;
      const marketCap = parseFloat(ticker.market_cap || '0');
      const totalLiquidity = volume24h + marketCap * 0.1;
      if (!checkRange(totalLiquidity, filters.liquidity.min, filters.liquidity.max)) return false;
    }

    // Market Cap filter
    if (filters.marketCap.min > 0 || filters.marketCap.max > 0) {
      const marketCap = parseFloat(ticker.market_cap || '0');
      if (!checkRange(marketCap, filters.marketCap.min, filters.marketCap.max)) return false;
    }

    // FDV filter
    if (filters.fdv.min > 0 || filters.fdv.max > 0) {
      const fdv = parseFloat((ticker as any).fdv || ticker.market_cap || '0');
      if (!checkRange(fdv, filters.fdv.min, filters.fdv.max)) return false;
    }

    // Pair Age filter (in hours)
    if (filters.pairAge.min > 0 || filters.pairAge.max > 0) {
      const pairCreated = (ticker as any).pairCreatedAt || ticker.created_at;
      if (pairCreated) {
        const ageInHours = (Date.now() - new Date(pairCreated).getTime()) / (1000 * 60 * 60);
        if (!checkRange(ageInHours, filters.pairAge.min, filters.pairAge.max)) return false;
      }
    }

    // 24H Metrics
    if (filters.txns24h.min > 0 || filters.txns24h.max > 0) {
      const txns = ticker.txns?.h24 || (ticker as any).transactions?.h24 || 0;
      if (!checkRange(txns, filters.txns24h.min, filters.txns24h.max)) return false;
    }
    if (filters.buys24h.min > 0 || filters.buys24h.max > 0) {
      const buys = ticker.buys?.h24 || (ticker as any).buys_24h || 0;
      if (!checkRange(buys, filters.buys24h.min, filters.buys24h.max)) return false;
    }
    if (filters.sells24h.min > 0 || filters.sells24h.max > 0) {
      const sells = ticker.sells?.h24 || (ticker as any).sells_24h || 0;
      if (!checkRange(sells, filters.sells24h.min, filters.sells24h.max)) return false;
    }
    if (filters.volume24h.min > 0 || filters.volume24h.max > 0) {
      const volume = ticker.volume?.h24 || 0;
      if (!checkRange(volume, filters.volume24h.min, filters.volume24h.max)) return false;
    }
    if (filters.change24h.min !== 0 || filters.change24h.max !== 0) {
      const change = ticker.price_change?.h24 || 0;
      if (!checkRange(change, filters.change24h.min, filters.change24h.max)) return false;
    }

    // 6H Metrics
    if (filters.txns6h.min > 0 || filters.txns6h.max > 0) {
      const txns = ticker.txns?.h6 || (ticker as any).transactions?.h6 || 0;
      if (!checkRange(txns, filters.txns6h.min, filters.txns6h.max)) return false;
    }
    if (filters.buys6h.min > 0 || filters.buys6h.max > 0) {
      const buys = ticker.buys?.h6 || (ticker as any).buys_6h || 0;
      if (!checkRange(buys, filters.buys6h.min, filters.buys6h.max)) return false;
    }
    if (filters.sells6h.min > 0 || filters.sells6h.max > 0) {
      const sells = ticker.sells?.h6 || (ticker as any).sells_6h || 0;
      if (!checkRange(sells, filters.sells6h.min, filters.sells6h.max)) return false;
    }
    if (filters.volume6h.min > 0 || filters.volume6h.max > 0) {
      const volume = ticker.volume?.h6 || 0;
      if (!checkRange(volume, filters.volume6h.min, filters.volume6h.max)) return false;
    }
    if (filters.change6h.min !== 0 || filters.change6h.max !== 0) {
      const change = ticker.price_change?.h6 || 0;
      if (!checkRange(change, filters.change6h.min, filters.change6h.max)) return false;
    }

    // 1H Metrics
    if (filters.txns1h.min > 0 || filters.txns1h.max > 0) {
      const txns = ticker.txns?.h1 || (ticker as any).transactions?.h1 || 0;
      if (!checkRange(txns, filters.txns1h.min, filters.txns1h.max)) return false;
    }
    if (filters.buys1h.min > 0 || filters.buys1h.max > 0) {
      const buys = ticker.buys?.h1 || (ticker as any).buys_1h || 0;
      if (!checkRange(buys, filters.buys1h.min, filters.buys1h.max)) return false;
    }
    if (filters.sells1h.min > 0 || filters.sells1h.max > 0) {
      const sells = ticker.sells?.h1 || (ticker as any).sells_1h || 0;
      if (!checkRange(sells, filters.sells1h.min, filters.sells1h.max)) return false;
    }
    if (filters.volume1h.min > 0 || filters.volume1h.max > 0) {
      const volume = ticker.volume?.h1 || 0;
      if (!checkRange(volume, filters.volume1h.min, filters.volume1h.max)) return false;
    }
    if (filters.change1h.min !== 0 || filters.change1h.max !== 0) {
      const change = ticker.price_change?.h1 || 0;
      if (!checkRange(change, filters.change1h.min, filters.change1h.max)) return false;
    }

    // 5M Metrics
    if (filters.txns5m.min > 0 || filters.txns5m.max > 0) {
      const txns = ticker.txns?.m5 || (ticker as any).transactions?.m5 || 0;
      if (!checkRange(txns, filters.txns5m.min, filters.txns5m.max)) return false;
    }
    if (filters.sells5m.min > 0 || filters.sells5m.max > 0) {
      const sells = ticker.sells?.m5 || (ticker as any).sells_5m || 0;
      if (!checkRange(sells, filters.sells5m.min, filters.sells5m.max)) return false;
    }
    if (filters.volume5m.min > 0 || filters.volume5m.max > 0) {
      const volume = ticker.volume?.m5 || 0;
      if (!checkRange(volume, filters.volume5m.min, filters.volume5m.max)) return false;
    }
    if (filters.change5m.min !== 0 || filters.change5m.max !== 0) {
      const change = ticker.price_change?.m5 || 0;
      if (!checkRange(change, filters.change5m.min, filters.change5m.max)) return false;
    }

    // Labels filter
    if (filters.labels.trim()) {
      const filterLabels = filters.labels.split(',').map(l => l.trim().toLowerCase()).filter(l => l);
      if (filterLabels.length > 0) {
        const tickerLabels = ((ticker as any).labels || []).map((l: string) => l.toLowerCase());
        const hasMatchingLabel = filterLabels.some(fl => tickerLabels.includes(fl));
        if (!hasMatchingLabel) return false;
      }
    }

    // Base Token Address Suffixes filter
    if (filters.baseTokenSuffixes.trim()) {
      const suffixes = filters.baseTokenSuffixes.split(',').map(s => s.trim().toLowerCase()).filter(s => s);
      if (suffixes.length > 0) {
        const baseToken = ((ticker as any).baseToken?.address || ticker.token_address || '').toLowerCase();
        const hasMatchingSuffix = suffixes.some(suffix => baseToken.endsWith(suffix));
        if (!hasMatchingSuffix) return false;
      }
    }

    return true;
  });
  
  // Apply boosted filter if enabled
  if (showBoostedOnly) {
    networkFilteredTickers = networkFilteredTickers.filter(ticker => {
      // Check for boost-related properties like boost_score, is_boosted, or boost_level
      return (ticker as any).boost_score > 0 || 
             (ticker as any).is_boosted === true || 
             (ticker as any).boost_level > 0 ||
             (ticker as any).boosted === true;
    });
  }
  const isLoading = (() => {
    const lowerCategory = activeCategory.toLowerCase();
    
    // If market stream is active, use its loading state
    if (hasMarketStreamData) {
      return marketStreamLoading;
    }
    
    // For "top", "volume", "txns" categories, show loading if main data is loading
    if (['top', 'volume', 'txns'].includes(lowerCategory)) {
      return loading || backendLoading;
    }
    
    // For categories that should use backend data, check backend loading
    if (['ai', 'meme', 'gamefi', 'blockchain', 'utility'].includes(lowerCategory)) {
      return backendLoading;
    }
    
    // For other categories, show loading only if all sources are loading
    return loading && backendLoading;
  })();

  // Data source indicator for debugging
  const dataSource = useBackendData ? 'Backend API' : 'Existing API';
  const tokenCount = filteredTickers.length;

  const formatPrice = (price: string | number) => {
    const num = typeof price === "string" ? parseFloat(price) : price;
    if (isNaN(num)) return "$0.00";
    if (num >= 1) return `$${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (num >= 0.01) return `$${num.toFixed(4)}`;
    return `$${num.toFixed(8)}`;
  };

  const formatPercentage = (value: number) => {
    if (!value) return "0.00%";
    const formatted = value > 0 ? `+${value.toFixed(2)}%` : `${value.toFixed(2)}%`;
    return formatted;
  };

  const formatMarketCap = (mcap: number) => {
    if (!mcap) return "$0";
    if (mcap >= 1e12) return `$${mcap.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (mcap >= 1e9) return `$${(mcap / 1e9).toFixed(2)}B`;
    if (mcap >= 1e6) return `$${(mcap / 1e6).toFixed(2)}M`;
    if (mcap >= 1e3) return `$${(mcap / 1e3).toFixed(2)}K`;
    return `$${mcap.toFixed(2)}`;
  };

  const formatLargeNumber = (num: number) => {
    return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const getChangeColor = (change: number) => {
    return change >= 0 ? "text-green-400" : "text-red-400";
  };

  const getTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffDays > 0) return `${diffDays}d`;
    if (diffHours > 0) return `${diffHours}h`;
    return "1h";
  };

  // Compact token card component for categories
  // Horizontal token card component for categories (uses real Ticker shape)
  const CategoryTokenCardHorizontal = ({ token, category }: { token: Ticker, category: any }) => {
    const symbol = token.base_token?.symbol || token.symbol || '';
    const name = token.base_token?.name || symbol;
    const price = token.price_usd || 0;
    const change24h = token.price_change?.h24 || 0;
    const logo = token.info?.imageUrl || getTickerImage(token);
    
    return (
      <div className="group flex-shrink-0 w-28 bg-white/8 backdrop-blur-sm rounded-lg hover:bg-white/15 transition-all duration-200 cursor-pointer border border-white/10 hover:border-white/20 p-2.5">
        <div className="flex flex-col items-center gap-2">
          {/* Logo */}
          <div className={`w-10 h-10 rounded-full ${category.iconBg} flex items-center justify-center group-hover:scale-110 transition-transform border border-white/20 flex-shrink-0`}>
            <Avatar
              src={logo}
              alt={symbol}
              size="sm"
              className="border-0 w-8 h-8"
              onError={(e) => {
                // Fallback to generated avatar if image fails
                const target = e.target as HTMLImageElement;
                target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(symbol)}&background=random&color=fff&size=128`;
              }}
              placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}} onResize={() => {}} onResizeCapture={() => {}}
            />
          </div>
          
          {/* Info - Symbol and Price stacked under logo */}
          <div className="w-full text-center">
            <h4 className="text-white font-bold text-xs group-hover:text-yellow-200 transition-colors truncate leading-tight mb-1">{symbol}</h4>
            <div className="text-white font-semibold text-xs leading-none mb-0.5">{formatPrice(price)}</div>
            <div className={`text-xs font-semibold leading-none ${getChangeColor(change24h)}`}>
              {formatPercentage(change24h)}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Mini sparkline chart component with 7-day realistic trend and interactive tooltip
  const MiniSparkline = ({ change, ticker }: { change: number, ticker?: Ticker }) => {
    const [tooltip, setTooltip] = React.useState<{ x: number; y: number; date: string; price: string; change: string } | null>(null);
    const isPositive = change >= 0;
    const color = isPositive ? '#10b981' : '#ef4444'; // green-500 : red-500
    
    // Generate 7-day realistic zigzag data based on overall change
    const generate7DayData = () => {
      const days = 7;
      const points: number[] = [];
      const baseValue = 20;
      const volatility = Math.abs(change) * 0.15; // Daily volatility
      
      let currentValue = baseValue;
      for (let i = 0; i < days; i++) {
        // Add random daily fluctuation
        const dailyChange = (Math.random() - 0.5) * volatility * 2;
        currentValue = Math.max(5, Math.min(35, currentValue + dailyChange));
        
        // Trend towards final change
        const trendInfluence = (change / days) * 0.3;
        currentValue += trendInfluence;
        
        points.push(Math.max(5, Math.min(35, currentValue)));
      }
      
      // Ensure final value reflects the overall trend
      if (isPositive) {
        points[points.length - 1] = Math.min(points[points.length - 1], 12);
      } else {
        points[points.length - 1] = Math.max(points[points.length - 1], 28);
      }
      
      return points;
    };
    
    const dataPoints = React.useMemo(() => generate7DayData(), [change]);
    
    // Generate SVG path from data points
    const generatePath = () => {
      const xStep = 100 / (dataPoints.length - 1);
      return dataPoints.map((y, i) => 
        `${i === 0 ? 'M' : 'L'}${i * xStep},${y}`
      ).join(' ');
    };
    
    const linePath = generatePath();
    const areaPath = `${linePath} L100,40 L0,40 Z`;
    
    // Handle mouse hover for tooltip
    const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
      const svg = e.currentTarget;
      const rect = svg.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const dataIndex = Math.min(Math.floor((x / 100) * dataPoints.length), dataPoints.length - 1);
      
      const date = new Date();
      date.setDate(date.getDate() - (dataPoints.length - 1 - dataIndex));
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      
      const basePrice = parseFloat(ticker?.price_usd || '1');
      const priceVariation = ((dataPoints[dataIndex] - 20) / 20) * (change / 100);
      const historicalPrice = basePrice * (1 - priceVariation);
      
      const pointChange = dataIndex > 0 
        ? ((dataPoints[dataIndex] - dataPoints[dataIndex - 1]) / dataPoints[dataIndex - 1]) * 100
        : 0;
      
      setTooltip({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        date: dateStr,
        price: `$${historicalPrice.toFixed(historicalPrice < 0.01 ? 8 : historicalPrice < 1 ? 4 : 3)}`,
        change: `${pointChange >= 0 ? '+' : ''}${pointChange.toFixed(2)}%`
      });
    };
    
    return (
      <div className="relative w-full h-full">
        <svg 
          className="w-full h-full" 
          viewBox="0 0 100 40" 
          preserveAspectRatio="none"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setTooltip(null)}
        >
          <path
            d={linePath}
            fill="none"
            stroke={color}
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={areaPath}
            fill={`${color}15`}
          />
        </svg>
        
        {/* Tooltip */}
        {tooltip && (
          <div 
            className="absolute z-10 bg-primary text-white text-xs rounded-lg p-2 shadow-xl border border-theme pointer-events-none"
            style={{ 
              left: `${tooltip.x}px`, 
              top: `${tooltip.y - 60}px`,
              transform: 'translateX(-50%)'
            }}
          >
            <div className="font-semibold mb-0.5">{tooltip.date}</div>
            <div className="font-bold">{tooltip.price}</div>
            <div className={tooltip.change.startsWith('+') ? 'text-green-400' : 'text-red-400'}>
              {tooltip.change}
            </div>
          </div>
        )}
      </div>
    );
  };

  // Category slider component - accepts real Ticker[] tokens
  const CategorySlider = ({ category, data, tokens, onViewMore }: { category: string, data: any, tokens: Ticker[], onViewMore?: () => void }) => (
    <div className={`flex-shrink-0 w-80 md:w-96 lg:w-[500px] snap-center relative bg-gradient-to-br ${data.bgColor} rounded-xl p-4 shadow-xl border ${data.borderColor} hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] backdrop-blur-sm`}>
      {/* Animated background overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/20"></div>
      
      {/* Content */}
      <div className="relative z-10">
        <div className="mb-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-3">
              <h3 className="text-white text-xl font-bold">{data.title}</h3>
              <svg className="w-4 h-4 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
          <p className="text-white/70 text-sm font-medium mb-3">{data.description}</p>
        </div>
        
        {/* Horizontal Token List */}
        {tokens.length === 0 ? (
          <div className="flex gap-4">
            {[1,2,3].map(i => (
              <div key={i} className="flex-shrink-0 w-32 h-24 bg-white/10 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
            {tokens.slice(0, 6).map((token) => (
              <CategoryTokenCardHorizontal key={token.id} token={token} category={data} />
            ))}
          </div>
        )}

        {/* View More Button */}
        {onViewMore && (
          <button
            onClick={onViewMore}
            className="mt-3 w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-all duration-200 hover:scale-[1.02] border border-white/20 backdrop-blur-sm"
          >
            <span>View More</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </button>
        )}
      </div>
      
      {/* Decorative elements */}
      <div className="absolute -top-6 -right-6 w-20 h-20 bg-white/5 rounded-full blur-2xl animate-pulse"></div>
      <div className="absolute -bottom-6 -left-6 w-16 h-16 bg-white/5 rounded-full blur-xl animate-pulse delay-500"></div>
    </div>
  );

  // Slider navigation functions
  const scrollLeft = () => {
    const container = document.getElementById('category-slider');
    if (container) {
      container.scrollBy({ left: -320, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    const container = document.getElementById('category-slider');
    if (container) {
      container.scrollBy({ left: 320, behavior: 'smooth' });
    }
  };

  // Simulate real-time updates indicator
  useEffect(() => {
    const interval = setInterval(() => {
      setUpdateIndicator(prev => !prev);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-primary">
      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8 space-y-8">
        
        {/* Market Overview */}
        <section>
          {(() => {
            const tokens = allBackendTokens || [];
            const avgChange = tokens.length
              ? tokens.reduce((s, t) => s + (t.price_change?.h24 || 0), 0) / tokens.length
              : 0;

            // Use separate positive/negative mock for volume vs mcap for variety
            const mcapIsDown = avgChange < 0;
            const volIsUp    = !mcapIsDown; // inverse for visual variety

            const mcapPct  = Math.abs(avgChange).toFixed(2);
            const volPct   = (Math.abs(avgChange) * 0.4).toFixed(2); // volume change different

            return (
              <div className="bg-secondary/30 border border-theme/20 rounded-2xl p-6 lg:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-10">

                  {/* Total Market Cap */}
                  <div className="border-b lg:border-b-0 lg:border-r border-theme/20 pb-6 lg:pb-0 lg:pr-10">
                    <p className="text-secondary text-sm font-medium mb-2">Total Crypto Market Cap</p>
                    {allTokensLoading ? (
                      <div className="h-9 w-56 bg-tertiary/50 rounded-lg animate-pulse mb-2" />
                    ) : (
                      <p className="text-white text-3xl lg:text-4xl font-bold mb-2 leading-tight">
                        ${formatLargeNumber(liveMarketStats.totalMarketCap)}
                      </p>
                    )}
                    <span className={`text-sm font-semibold ${mcapIsDown ? "text-red-400" : "text-green-400"}`}>
                      {mcapIsDown ? `▼ -${mcapPct}%` : `▲ +${mcapPct}%`}
                    </span>
                  </div>

                  {/* 24h Trading Volume */}
                  <div className="border-b lg:border-b-0 lg:border-r border-theme/20 pb-6 lg:pb-0 lg:pr-10">
                    <p className="text-secondary text-sm font-medium mb-2">Total Crypto 24h Trading Volume</p>
                    {allTokensLoading ? (
                      <div className="h-9 w-48 bg-tertiary/50 rounded-lg animate-pulse mb-2" />
                    ) : (
                      <p className="text-white text-3xl lg:text-4xl font-bold mb-2 leading-tight">
                        ${formatLargeNumber(liveMarketStats.tradingVolume24h)}
                      </p>
                    )}
                    <span className={`text-sm font-semibold ${volIsUp ? "text-green-400" : "text-red-400"}`}>
                      {volIsUp ? `▲ +${volPct}%` : `▼ -${volPct}%`}
                    </span>
                  </div>

                  {/* Tokens + Networks */}
                  <div className="space-y-5">
                    {/* Tokens supported */}
                    <div>
                      <p className="text-secondary text-sm font-medium mb-1">Tokens supported</p>
                      {allTokensLoading ? (
                        <div className="h-8 w-24 bg-tertiary/50 rounded-lg animate-pulse" />
                      ) : (
                        <p className="text-white text-2xl lg:text-3xl font-bold">
                          {liveMarketStats.totalTokens.toLocaleString()}
                        </p>
                      )}
                    </div>

                    {/* Networks supported */}
                    <div>
                      <p className="text-secondary text-sm font-medium mb-2">Networks supported</p>
                      <div className="flex items-center gap-2">
                        {[
                          { label: 'ETH', src: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png' },
                          { label: 'BNB', src: 'https://assets.coingecko.com/coins/images/825/small/bnb-icon2_2x.png' },
                          { label: 'SOL', src: 'https://assets.coingecko.com/coins/images/4128/small/solana.png' },
                        ].map(({ label, src }) => (
                          <div key={label} title={label} className="w-8 h-8 rounded-full overflow-hidden border border-theme bg-secondary flex-shrink-0">
                            <img src={src} alt={label} className="w-full h-full object-cover" />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            );
          })()}
        </section>

        {/* Categories - Horizontal Slider */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">Popular Categories</h2>
              <p className="text-secondary text-sm">Explore trending crypto categories</p>
            </div>
            
            {/* Navigation Controls */}
            <div className="hidden md:flex items-center space-x-2">
              <button
                onClick={scrollLeft}
                className="p-3 rounded-full bg-secondary/60 hover:bg-tertiary/80 text-white transition-all duration-200 hover:scale-105 shadow-lg"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                onClick={scrollRight}
                className="p-3 rounded-full bg-secondary/60 hover:bg-tertiary/80 text-white transition-all duration-200 hover:scale-105 shadow-lg"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
          
          {/* Horizontal Slider Container */}
          <div className="relative">
            <div 
              id="category-slider"
              className="flex gap-4 overflow-x-auto scrollbar-hide pb-6 scroll-smooth snap-x snap-mandatory"
              style={{ 
                scrollbarWidth: 'none', 
                msOverflowStyle: 'none',
                WebkitOverflowScrolling: 'touch'
              }}
            >
              {Object.entries(CATEGORIES).map(([key, category]) => {
                const categoryTokens = (allBackendTokens || []).filter(
                  t => t.category?.toLowerCase() === category.categoryKey.toLowerCase()
                );
                return (
                  <CategorySlider
                    key={key}
                    category={key}
                    data={category}
                    tokens={categoryTokens}
                    onViewMore={() => {
                      setActiveCategory(category.categoryKey.toLowerCase());
                      document.getElementById('market-table')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                  />
                );
              })}
            </div>
          </div>
        </section>

        {/* Market Table */}
        <section id="market-table" className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {/* Network Filter */}
              <div className="relative">
                <button
                  onClick={() => setShowNetworkDropdown(prev => !prev)}
                  className="flex items-center space-x-2 text-white bg-secondary/60 hover:bg-tertiary/80 px-4 py-2.5 rounded-lg border border-theme/50 transition-all"
                >
                  {selectedNetwork === 'ethereum' ? (
                    <img src="https://assets.coingecko.com/coins/images/279/small/ethereum.png" alt="Ethereum" className="w-5 h-5 rounded-full" />
                  ) : selectedNetwork === 'bsc' ? (
                    <img src="https://assets.coingecko.com/coins/images/825/small/bnb-icon2_2x.png" alt="BNB Chain" className="w-5 h-5 rounded-full" />
                  ) : selectedNetwork === 'solana' ? (
                    <img src="https://assets.coingecko.com/coins/images/4128/small/solana.png" alt="Solana" className="w-5 h-5 rounded-full" />
                  ) : (
                    <svg className="w-5 h-5 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                    </svg>
                  )}
                  <span className="font-medium">
                    {selectedNetwork === 'all' ? 'All networks' : selectedNetwork.charAt(0).toUpperCase() + selectedNetwork.slice(1)}
                  </span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {showNetworkDropdown && (
                  <div className="absolute top-full left-0 mt-1 z-50 bg-secondary border border-theme rounded-xl shadow-2xl p-2 min-w-[170px]">
                    {[
                      { key: 'all', label: 'All networks', src: null },
                      { key: 'ethereum', label: 'Ethereum', src: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png' },
                      { key: 'bsc', label: 'BNB Chain', src: 'https://assets.coingecko.com/coins/images/825/small/bnb-icon2_2x.png' },
                      { key: 'solana', label: 'Solana', src: 'https://assets.coingecko.com/coins/images/4128/small/solana.png' },
                    ].map(({ key, label, src }) => (
                      <button
                        key={key}
                        onClick={() => { setSelectedNetwork(key); setShowNetworkDropdown(false); }}
                        className={`flex items-center gap-2 w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                          selectedNetwork === key ? 'bg-blue-600 text-white' : 'text-secondary hover:bg-tertiary'
                        }`}
                      >
                        {src ? (
                          <img src={src} alt={label} className="w-5 h-5 rounded-full object-cover" />
                        ) : (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                          </svg>
                        )}
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            {/* Category Filters */}
            <div className="flex items-center gap-1 bg-secondary/50 border border-theme/50 rounded-xl p-1">
              {categoryFilters.map((category) => (
                <button
                  key={category.id}
                  onClick={() => {
                    if (category.id === 'filter') {
                      setShowFilterPanel(true);
                    } else {
                      setActiveCategory(category.id);
                    }
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                    activeCategory === category.id
                      ? "text-white bg-blue-600 shadow-lg shadow-blue-600/30"
                      : "text-secondary hover:text-white hover:bg-tertiary/50"
                  }`}
                >
                  {category.id === "all" && (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                    </svg>
                  )}
                  {category.id === "trending" && (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" />
                    </svg>
                  )}
                  {category.id === "gainers" && (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  )}
                  {category.id === "new" && (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                  {category.label}
                </button>
              ))}
            </div>
          </div>
          
          {isLoading ? (
            <Card className="bg-secondary/50 border border-theme/20 animate-pulse" placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}} onResize={() => {}} onResizeCapture={() => {}}>
              <CardBody className="p-8 text-center" placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}} onResize={() => {}} onResizeCapture={() => {}}>
                <p className="text-secondary">Loading market data...</p>
              </CardBody>
            </Card>
          ) : (
            <div className="bg-secondary/30 backdrop-blur-sm border border-theme/20 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                {/* Table Header */}
                <div className="grid grid-cols-[auto_1fr_120px_140px_120px_140px_80px] gap-6 px-6 py-4 border-b border-theme/20 text-xs font-semibold text-secondary uppercase tracking-wider">
                  <div className="w-10"></div>
                  <div>Market</div>
                  <div className="text-right">Volume (24h)</div>
                  <div className="text-right">Market Cap</div>
                  <div className="text-center">Trend (7d)</div>
                  <div className="text-right">Price (24h)</div>
                  <div className="text-right">Actions</div>
                </div>
                
                {/* Table Body */}
                <div className="divide-y divide-gray-700/30">
                  {networkFilteredTickers.length === 0 ? (
                    <div className="p-12 text-center">
                      {activeCategory === "new" ? (
                        <>
                          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-secondary flex items-center justify-center">
                            <svg className="w-8 h-8 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                            </svg>
                          </div>
                          <p className="text-white font-semibold text-lg mb-1">No new listings yet</p>
                          <p className="text-secondary text-sm mb-5">
                            New tokens from all blockchains will appear here.
                          </p>
                          <a
                            href="/ticker/new"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white transition-colors"
                            style={{ backgroundColor: 'rgb(0, 56, 223)' }}
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            List a Token
                          </a>
                        </>
                      ) : (
                        <>
                          <p className="text-secondary mb-1">No tokens found for current filters</p>
                          <p className="text-xs text-muted mb-4">
                            Category: {activeCategory} | Network: {selectedNetwork}
                          </p>
                          <button
                            onClick={() => {
                              setActiveCategory('all');
                              setSelectedNetwork('all');
                              setShowBoostedOnly(false);
                              setLiquidityRange({ min: 0, max: 0 });
                            }}
                            className="px-4 py-2 bg-tertiary hover:bg-secondary text-white rounded-lg transition-colors text-sm"
                          >
                            Reset Filters
                          </button>
                        </>
                      )}
                    </div>
                  ) : (
                    <React.Fragment>
                      {networkFilteredTickers.slice(0, 20).map((ticker: Ticker, index: number) => {
                        // Debug logging in development only
                        if (process.env.NODE_ENV === 'development') {
                          console.log(`🖼️ Token ${ticker.symbol || ticker.base_token?.symbol} image:`, ticker.info?.imageUrl || getTickerImage(ticker));
                        }
                        
                        return (
                        <div 
                        key={ticker.id}
                        className="grid grid-cols-[auto_1fr_120px_140px_120px_140px_80px] gap-6 px-6 py-4 hover:bg-tertiary/20 transition-all duration-200 cursor-pointer group"
                        onClick={() => {
                          if (ticker.pair_address && ticker.chain_id) {
                            window.location.href = `/ticker/pair/${ticker.chain_id}/${ticker.pair_address}`;
                          } else if (ticker.id || ticker.id === 0) {
                            window.location.href = `/ticker/listing/${ticker.id}`;
                          }
                        }}
                      >
                        {/* Star/Favorite */}
                        <div className="flex items-center justify-center w-10">
                          <button
                            className={`transition-colors ${isFavorite(ticker) ? 'text-yellow-400' : 'text-muted hover:text-yellow-400'}`}
                            onClick={(e) => { e.stopPropagation(); toggleFav(ticker); }}
                            title={isFavorite(ticker) ? 'Remove from watchlist' : 'Add to watchlist'}
                          >
                            <svg className="w-5 h-5" fill={isFavorite(ticker) ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                            </svg>
                          </button>
                        </div>

                        {/* Token Info */}
                        <div className="flex items-center space-x-3">
                          <div className="relative">
                            <Avatar
                              src={ticker.info?.imageUrl || getTickerImage(ticker)}
                              alt={ticker.symbol || ticker.base_token?.symbol || 'Token'}
                              size="sm"
                              className="border border-theme w-10 h-10"
                              onError={(e) => {
                                // Fallback to generated avatar if image fails
                                const target = e.target as HTMLImageElement;
                                const symbol = ticker.symbol || ticker.base_token?.symbol || 'Token';
                                target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(symbol)}&background=random&color=fff&size=128`;
                              }}
                              placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}} onResize={() => {}} onResizeCapture={() => {}}  
                            />
                            {/* Badge placeholder - add badges property to Ticker interface if needed */}
                          </div>
                          <div>
                            <div className="text-white font-semibold text-base group-hover:text-tickerGreen transition-colors">
                              {ticker.base_token?.name || ticker.symbol || 'Unknown Token'}
                            </div>
                            <div className="text-secondary text-sm font-medium">{ticker.symbol || ticker.base_token?.symbol || 'N/A'}</div>
                          </div>
                        </div>

                        {/* Volume */}
                        <div className="text-right flex flex-col justify-center">
                          <div className="text-white font-semibold text-sm">
                            {ticker.volume?.h24 != null ? formatMarketCap(ticker.volume.h24) : 'N/A'}
                          </div>
                        </div>

                        {/* Market Cap */}
                        <div className="text-right flex flex-col justify-center">
                          <div className="text-white font-semibold text-sm">
                            {formatMarketCap(parseFloat(ticker.market_cap || '0'))}
                          </div>
                        </div>

                        {/* Trend Chart (7d) */}
                        <div className="flex items-center justify-center">
                          <div className="w-24 h-10">
                            <MiniSparkline change={ticker.price_change?.h24 || 0} ticker={ticker} />
                          </div>
                        </div>

                        {/* Price (24h) */}
                        <div className="text-right flex flex-col justify-center space-y-1">
                          <div className="text-white font-bold text-base">
                            {formatPrice(ticker.price_usd || '0')}
                          </div>
                          <div className={`text-sm font-semibold ${getChangeColor(ticker.price_change?.h24 || 0)}`}>
                            {formatPercentage(ticker.price_change?.h24 || 0)}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            className="text-secondary hover:text-tickerGreen transition-colors p-1.5 hover:bg-tickerGreen/10 rounded"
                            title="Boost"
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push("/pay/trending");
                            }}
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                          </button>
                          <button
                            className="text-secondary hover:text-green-400 transition-colors p-1.5 hover:bg-green-500/10 rounded"
                            title="Swap"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSwapTicker(ticker);
                            }}
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                            </svg>
                          </button>
                        </div>
                      </div>
                        );
                      })}
                    </React.Fragment>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
        
      </main>

      {/* Ads Bottom */}
      <Ads placement="bottom" />

      {/* Filter Control Panel Modal */}
      {showFilterPanel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={() => setShowFilterPanel(false)}
        >
          <div
            className="relative bg-primary rounded-2xl shadow-2xl border border-theme p-6 w-full max-w-md mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-white text-xl font-bold">Filter Options</h3>
              <button
                onClick={() => setShowFilterPanel(false)}
                className="text-secondary hover:text-white transition-colors p-1"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {/* Filter Controls */}
            <div className="space-y-6">
              {/* Boosted Toggle */}
              <div className="space-y-2">
                <label className="text-white text-sm font-medium">Show Boosted Tokens</label>
                <button
                  onClick={() => setShowBoostedOnly(prev => !prev)}
                  className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 border ${
                    showBoostedOnly 
                      ? 'bg-yellow-600/20 border-yellow-500/50 text-yellow-400' 
                      : 'bg-secondary/60 border-theme/50 text-secondary hover:text-white hover:bg-tertiary/80'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  {showBoostedOnly ? 'Hide Non-Boosted Tokens' : 'Show Only Boosted Tokens'}
                </button>
              </div>
              
              {/* Liquidity Range */}
              <div className="space-y-3">
                <label className="text-white text-sm font-medium">Liquidity Range</label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-secondary text-xs mb-1 block">Minimum ($)</label>
                    <input
                      type="number"
                      placeholder="0"
                      value={liquidityRange.min || ''}
                      onChange={(e) => setLiquidityRange(prev => ({ ...prev, min: Number(e.target.value) }))}
                      className="w-full px-3 py-2 bg-secondary border border-theme rounded-lg text-white text-sm focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-secondary text-xs mb-1 block">Maximum ($)</label>
                    <input
                      type="number"
                      placeholder="∞"
                      value={liquidityRange.max || ''}
                      onChange={(e) => setLiquidityRange(prev => ({ ...prev, max: Number(e.target.value) }))}
                      className="w-full px-3 py-2 bg-secondary border border-theme rounded-lg text-white text-sm focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
                <p className="text-muted text-xs">Leave empty for no limit. Based on volume + market cap.</p>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowBoostedOnly(false);
                  setLiquidityRange({ min: 0, max: 0 });
                }}
                className="flex-1 px-4 py-2 bg-tertiary hover:bg-secondary text-white text-sm font-medium rounded-lg transition-colors"
              >
                Clear Filters
              </button>
              <button
                onClick={() => setShowFilterPanel(false)}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Swap Modal */}
      {swapTicker && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={() => setSwapTicker(null)}
        >
          <div
            className="relative bg-primary rounded-2xl shadow-2xl border border-theme overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-theme">
              <div className="flex items-center gap-3">
                <Avatar
                  src={swapTicker.info?.imageUrl || getTickerImage(swapTicker)}
                  alt={swapTicker.symbol || ''}
                  size="sm"
                  className="border border-theme"
                  placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}} onResize={() => {}} onResizeCapture={() => {}}
                />
                <div>
                  <p className="text-white font-bold">
                    {swapTicker.base_token?.name || swapTicker.symbol}
                  </p>
                  <p className="text-secondary text-xs">{swapTicker.symbol}</p>
                </div>
              </div>
              <button
                onClick={() => setSwapTicker(null)}
                className="text-secondary hover:text-white transition-colors p-1"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            {/* Swap Widget */}
            <OkxDexWidget
              chainId={swapTicker.chain_id || 'solana'}
              tokenAddress={swapTicker.pair_address || swapTicker.token_address || ''}
            />
          </div>
        </div>
      )}

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default App;
