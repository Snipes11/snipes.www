"use client";
import React, { useState, useEffect } from 'react';
import { Card, CardBody, Avatar, Chip } from "@material-tailwind/react";
import { FaFire, FaRocket, FaTrophy, FaBolt, FaChartLine, FaUsers, FaEye, FaExchangeAlt, FaShieldAlt, FaExclamationTriangle } from "react-icons/fa";
import { BiTrendingUp, BiTrendingDown } from "react-icons/bi";
import { useRouter } from "next/navigation";
import Header from '../components/Header';
import Footer from '../components/Footer';
import useActiveTickers from '../utils/useActiveTickers';
import useTrendingTickers from '../utils/useTrendingTickers';
import { Ticker } from '../interface/TickerInterface';
import { getTickerImage } from '../utils/getTickerImage';

// Market data interfaces
interface MarketStats {
  totalMarketCap: number;
  tradingVolume24h: number;
  tokensSupported: number;
  ethPrice: number;
  btcPrice: number;
  ethChange24h: number;
  btcChange24h: number;
}

// Token categories with enhanced styling
const CATEGORIES = {
  social: {
    title: "Social",
    description: "Blockchain social networks & communities",
    bgColor: "from-green-500/20 to-green-600/30",
    borderColor: "border-green-500/30",
    tokens: [
      { symbol: "LENS", name: "Lens fun", price: 0.00199, change24h: 2.91 },
      { symbol: "CYBER", name: "Cyber", price: 0.581, change24h: -2.88 },
      { symbol: "ZORA", name: "Zora", price: 0.1208, change24h: -1.34 },
      { symbol: "DEGEN", name: "Degen", price: 0.00719, change24h: 3.21 }
    ]
  },
  layer1: {
    title: "Layer 1",
    description: "Primary blockchains and infrastructure",
    bgColor: "from-blue-500/20 to-blue-600/30",
    borderColor: "border-blue-500/30",
    tokens: [
      { symbol: "ETH", name: "Ethereum", price: 1936.45, change24h: -2.7 },
      { symbol: "SOL", name: "Solana", price: 80.4, change24h: -3.99 },
      { symbol: "BNB", name: "BNB", price: 603.98, change24h: -2.68 },
      { symbol: "ADA", name: "Cardano", price: 0.49, change24h: -4.11 }
    ]
  },
  dex: {
    title: "DEX",
    description: "Decentralized exchanges for trading",
    bgColor: "from-teal-500/20 to-teal-600/30",
    borderColor: "border-teal-500/30",
    tokens: [
      { symbol: "UNI", name: "Uniswap", price: 3.33, change24h: -6.20 },
      { symbol: "ASTR", name: "Astar", price: 0.0693, change24h: -3.86 },
      { symbol: "PUMP", name: "Pump.fun", price: 0.00199, change24h: 1.25 },
      { symbol: "CAKE", name: "PancakeSwap", price: 2.45, change24h: -2.15 }
    ]
  }
};

// Mock market data (replace with real API)
const mockMarketStats: MarketStats = {
  totalMarketCap: 2340000000000, // $2.34T
  tradingVolume24h: 95000000000, // $95B
  tokensSupported: 12847,
  ethPrice: 3456.78,
  btcPrice: 67890.12,
  ethChange24h: 5.67,
  btcChange24h: -2.34
};

export default function NewTokenDiscoveryPage() {
  const router = useRouter();
  const { tickers: activeTickers, loading: activeLoading } = useActiveTickers();
  const { tickers: trendingTickers, loading: trendingLoading } = useTrendingTickers();
  const [marketStats, setMarketStats] = useState<MarketStats>(mockMarketStats);

  // Filter state
  const [activeFilter, setActiveFilter] = useState<'boosted' | 'volume' | 'marketcap' | null>(null);
  const [boostedOnly, setBoostedOnly] = useState(false);
  const [volumePreset, setVolumePreset] = useState<string | null>(null);
  const [volumeMin, setVolumeMin] = useState('');
  const [volumeMax, setVolumeMax] = useState('');
  const [mcapPreset, setMcapPreset] = useState<string | null>(null);
  const [mcapMin, setMcapMin] = useState('');
  const [mcapMax, setMcapMax] = useState('');

  // Pending filter values (applied on "Apply" press)
  const [appliedBoosted, setAppliedBoosted] = useState(false);
  const [appliedVolumeMin, setAppliedVolumeMin] = useState<number | null>(null);
  const [appliedVolumeMax, setAppliedVolumeMax] = useState<number | null>(null);
  const [appliedMcapMin, setAppliedMcapMin] = useState<number | null>(null);
  const [appliedMcapMax, setAppliedMcapMax] = useState<number | null>(null);

  const volumePresets = [
    { label: '$0-$1.0K',    min: 0,         max: 1_000 },
    { label: '$1.0K-$10K', min: 1_000,      max: 10_000 },
    { label: '$10K-$100K', min: 10_000,     max: 100_000 },
    { label: '$100K-$1.0M',min: 100_000,    max: 1_000_000 },
    { label: '$1.0M-$10M', min: 1_000_000,  max: 10_000_000 },
    { label: '$10M-$100M', min: 10_000_000, max: 100_000_000 },
  ];

  const mcapPresets = [
    { label: '<$100K',   min: 0,           max: 100_000 },
    { label: '<$250K',   min: 0,           max: 250_000 },
    { label: '<$1.0M',   min: 0,           max: 1_000_000 },
    { label: '<$10M',    min: 0,           max: 10_000_000 },
    { label: '>$1.0M',   min: 1_000_000,   max: Infinity },
    { label: '>$10M',    min: 10_000_000,  max: Infinity },
    { label: '>$100M',   min: 100_000_000, max: Infinity },
    { label: '>$1.00B',  min: 1_000_000_000, max: Infinity },
  ];

  const parseShorthand = (val: string): number => {
    const v = val.trim().replace(/,/g, '').toUpperCase();
    if (v.endsWith('B')) return parseFloat(v) * 1e9;
    if (v.endsWith('M')) return parseFloat(v) * 1e6;
    if (v.endsWith('K')) return parseFloat(v) * 1e3;
    return parseFloat(v);
  };

  const applyVolumeFilter = () => {
    if (volumePreset) {
      const p = volumePresets.find(x => x.label === volumePreset)!;
      setAppliedVolumeMin(p.min);
      setAppliedVolumeMax(p.max === Infinity ? null : p.max);
    } else {
      setAppliedVolumeMin(volumeMin ? parseShorthand(volumeMin) : null);
      setAppliedVolumeMax(volumeMax ? parseShorthand(volumeMax) : null);
    }
    setActiveFilter(null);
  };

  const applyMcapFilter = () => {
    if (mcapPreset) {
      const p = mcapPresets.find(x => x.label === mcapPreset)!;
      setAppliedMcapMin(p.min);
      setAppliedMcapMax(p.max === Infinity ? null : p.max);
    } else {
      setAppliedMcapMin(mcapMin ? parseShorthand(mcapMin) : null);
      setAppliedMcapMax(mcapMax ? parseShorthand(mcapMax) : null);
    }
    setActiveFilter(null);
  };

  const clearAllFilters = () => {
    setBoostedOnly(false); setAppliedBoosted(false);
    setVolumePreset(null); setVolumeMin(''); setVolumeMax('');
    setAppliedVolumeMin(null); setAppliedVolumeMax(null);
    setMcapPreset(null); setMcapMin(''); setMcapMax('');
    setAppliedMcapMin(null); setAppliedMcapMax(null);
    setActiveFilter(null);
  };

  const activeFilterCount = [
    appliedBoosted,
    appliedVolumeMin !== null || appliedVolumeMax !== null,
    appliedMcapMin !== null || appliedMcapMax !== null,
  ].filter(Boolean).length;

  // Filtered token list
  const filteredTickers = (trendingTickers ?? []).filter((ticker: any) => {
    if (appliedBoosted && !ticker.is_boosted) return false;
    const vol = ticker.volumeUsd24Hr ? parseFloat(ticker.volumeUsd24Hr) : 0;
    if (appliedVolumeMin !== null && vol < appliedVolumeMin) return false;
    if (appliedVolumeMax !== null && vol > appliedVolumeMax) return false;
    const mc = ticker.marketCap ?? 0;
    if (appliedMcapMin !== null && mc < appliedMcapMin) return false;
    if (appliedMcapMax !== null && mc > appliedMcapMax) return false;
    return true;
  });

  // Format price with appropriate decimals
  const formatPrice = (price: number) => {
    if (price >= 1) return `$${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (price >= 0.01) return `$${price.toFixed(4)}`;
    return `$${price.toFixed(8)}`;
  };

  // Format market cap
  const formatMarketCap = (value: number) => {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    return `$${value.toLocaleString()}`;
  };

  // Format percentage change
  const formatPercentage = (value: number) => {
    const formatted = value > 0 ? `+${value.toFixed(2)}%` : `${value.toFixed(2)}%`;
    return formatted;
  };

  // Get percentage change color
  const getChangeColor = (change: number) => {
    return change >= 0 ? "text-green-400" : "text-red-400";
  };

  // Compact token card component for categories
  const CategoryTokenCard = ({ token }: { token: any }) => (
    <div className="flex items-center justify-between p-3 bg-black/20 rounded-lg hover:bg-black/30 transition-colors cursor-pointer">
      <div className="flex items-center space-x-3">
        <Avatar
          src={token.logo || getTickerImage(token.symbol)}
          alt={token.symbol}
          size="xs"
          className="border border-gray-400/30"

        />
        <div className="min-w-0">
          <h4 className="text-white font-semibold text-xs">{token.symbol}</h4>
          <p className="text-gray-300 text-xs truncate">{token.name}</p>
        </div>
      </div>
      <div className="text-right">
        <div className="text-white text-xs font-medium">{formatPrice(token.price)}</div>
        <div className={`text-xs ${getChangeColor(token.change24h)}`}>
          {formatPercentage(token.change24h)}
        </div>
      </div>
    </div>
  );

  // Category section component
  const CategorySection = ({ category, data }: { category: string, data: any }) => (
    <div className={`bg-gradient-to-r ${data.bgColor} border ${data.borderColor} rounded-xl p-6`}>
      <div className="mb-4">
        <h2 className="text-white text-lg font-bold mb-1">{data.title}</h2>
        <p className="text-gray-200 text-sm opacity-90">{data.description}</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {data.tokens.map((token: any) => (
          <CategoryTokenCard key={token.symbol} token={token} />
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-primary">
      {/* Header/Navbar */}
      <Header />
      
      {/* Main Content */}
      <main className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">
        
        {/* Market Overview */}
        <section className="space-y-4 sm:space-y-6">
          <div className="text-center space-y-3 sm:space-y-4">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white">
              Ticker Booster
            </h1>
            <p className="text-base sm:text-xl text-secondary max-w-2xl mx-auto px-2">
              Discover, track, and boost the hottest tokens in the crypto market
            </p>
          </div>
          
          {/* Global Stats */}
          <Card className="bg-secondary/30 border border-theme/20">
            <CardBody className="p-4 sm:p-6">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
                <div className="text-center">
                  <div className="text-base sm:text-xl font-bold text-white">{formatMarketCap(marketStats.totalMarketCap)}</div>
                  <div className="text-xs text-secondary">Market Cap</div>
                </div>
                <div className="text-center">
                  <div className="text-base sm:text-xl font-bold text-tickerGreen">{formatMarketCap(marketStats.tradingVolume24h)}</div>
                  <div className="text-xs text-secondary">24h Volume</div>
                </div>
                <div className="text-center">
                  <div className="text-base sm:text-xl font-bold text-green-400">{marketStats.tokensSupported.toLocaleString()}</div>
                  <div className="text-xs text-secondary">Tokens</div>
                </div>
                <div className="text-center">
                  <div className="text-base sm:text-xl font-bold text-white">{formatPrice(marketStats.ethPrice)}</div>
                  <div className={`text-xs ${getChangeColor(marketStats.ethChange24h)}`}>
                    ETH {formatPercentage(marketStats.ethChange24h)}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-base sm:text-xl font-bold text-white">{formatPrice(marketStats.btcPrice)}</div>
                  <div className={`text-xs ${getChangeColor(marketStats.btcChange24h)}`}>
                    BTC {formatPercentage(marketStats.btcChange24h)}
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        </section>

        {/* Popular Categories */}
        <section className="space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-white">Popular Categories</h2>
            <p className="text-secondary text-xs sm:text-sm">Organized by theme, industry or purpose</p>
          </div>
          
          <div className="space-y-4 sm:space-y-6">
            {Object.entries(CATEGORIES).map(([key, category]) => (
              <CategorySection key={key} category={key} data={category} />
            ))}
          </div>
        </section>

        {/* Market Table */}
        <section className="space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
            <div className="flex items-center space-x-2 sm:space-x-4">
              <button className="flex items-center space-x-2 text-white bg-tertiary/80 border border-theme/20 px-3 sm:px-4 py-2 rounded-lg text-sm">
                <span>All networks</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
            <div className="flex items-center space-x-2 sm:space-x-4 text-xs sm:text-sm overflow-x-auto">
              <button className="text-white bg-blue-600 px-3 sm:px-4 py-2 rounded-lg whitespace-nowrap">All</button>
              <button className="text-secondary hover:text-white whitespace-nowrap">Trending</button>
              <button className="text-secondary hover:text-white whitespace-nowrap">Gainers</button>
              <button className="text-secondary hover:text-white whitespace-nowrap">Losers</button>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Boosted toggle */}
            <button
              onClick={() => {
                const next = !appliedBoosted;
                setBoostedOnly(next);
                setAppliedBoosted(next);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                appliedBoosted
                  ? 'bg-yellow-400/20 border-yellow-400 text-yellow-300'
                  : 'bg-tertiary/50 border-theme/20 text-secondary hover:text-white'
              }`}
            >
              <FaBolt className="w-3 h-3" />
              Boosted
              {appliedBoosted && <span className="ml-1 w-1.5 h-1.5 rounded-full bg-yellow-400 inline-block" />}
            </button>

            {/* Volume filter button */}
            <button
              onClick={() => setActiveFilter(activeFilter === 'volume' ? null : 'volume')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                (appliedVolumeMin !== null || appliedVolumeMax !== null)
                  ? 'bg-blue-500/20 border-blue-400 text-blue-300'
                  : activeFilter === 'volume'
                  ? 'bg-tertiary border-theme text-white'
                  : 'bg-tertiary/50 border-theme/20 text-secondary hover:text-white'
              }`}
            >
              <FaChartLine className="w-3 h-3" />
              Volume
              {(appliedVolumeMin !== null || appliedVolumeMax !== null) && <span className="ml-1 w-1.5 h-1.5 rounded-full bg-blue-400 inline-block" />}
            </button>

            {/* Market Cap filter button */}
            <button
              onClick={() => setActiveFilter(activeFilter === 'marketcap' ? null : 'marketcap')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                (appliedMcapMin !== null || appliedMcapMax !== null)
                  ? 'bg-green-500/20 border-tickerGreen text-tickerGreen'
                  : activeFilter === 'marketcap'
                  ? 'bg-tertiary border-theme text-white'
                  : 'bg-tertiary/50 border-theme/20 text-secondary hover:text-white'
              }`}
            >
              <FaTrophy className="w-3 h-3" />
              Market Cap
              {(appliedMcapMin !== null || appliedMcapMax !== null) && <span className="ml-1 w-1.5 h-1.5 rounded-full bg-tickerGreen inline-block" />}
            </button>

            {activeFilterCount > 0 && (
              <button
                onClick={clearAllFilters}
                className="px-3 py-1.5 rounded-full text-xs font-semibold border border-red-500/40 text-red-400 hover:bg-red-500/10 transition-all"
              >
                Clear all ({activeFilterCount})
              </button>
            )}
          </div>

          {/* Volume filter panel */}
          {activeFilter === 'volume' && (
            <div className="bg-tertiary/80 border border-theme/20 rounded-xl p-4 space-y-4">
              <p className="text-white font-semibold text-sm flex items-center gap-2">
                <FaChartLine className="text-blue-400" /> Filter by Volume
              </p>
              <div className="flex flex-wrap gap-2">
                {volumePresets.map(p => (
                  <button
                    key={p.label}
                    onClick={() => { setVolumePreset(p.label); setVolumeMin(''); setVolumeMax(''); }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      volumePreset === p.label
                        ? 'bg-blue-500/30 border-blue-400 text-blue-200'
                        : 'bg-secondary/30 border-theme/20 text-secondary hover:text-white'
                    }`}
                  >{p.label}</button>
                ))}
              </div>
              <div className="h-px bg-theme/20" />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-secondary text-xs mb-1 block">Min</label>
                  <div className="flex items-center bg-secondary/30 border border-theme/20 rounded-lg px-3 py-2">
                    <span className="text-secondary text-sm mr-1">$</span>
                    <input
                      type="text"
                      value={volumeMin}
                      onChange={e => { setVolumeMin(e.target.value); setVolumePreset(null); }}
                      placeholder="0"
                      className="bg-transparent text-white text-sm w-full outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-secondary text-xs mb-1 block">Max</label>
                  <div className="flex items-center bg-secondary/30 border border-theme/20 rounded-lg px-3 py-2">
                    <span className="text-secondary text-sm mr-1">$</span>
                    <input
                      type="text"
                      value={volumeMax}
                      onChange={e => { setVolumeMax(e.target.value); setVolumePreset(null); }}
                      placeholder="∞"
                      className="bg-transparent text-white text-sm w-full outline-none"
                    />
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={applyVolumeFilter}
                  className="flex-1 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
                >Apply</button>
                <button
                  onClick={() => {
                    setVolumePreset(null); setVolumeMin(''); setVolumeMax('');
                    setAppliedVolumeMin(null); setAppliedVolumeMax(null);
                    setActiveFilter(null);
                  }}
                  className="flex-1 py-2 rounded-lg bg-secondary/30 border border-theme/20 text-secondary hover:text-white text-sm font-semibold transition-colors"
                >Clear</button>
              </div>
            </div>
          )}

          {/* Market Cap filter panel */}
          {activeFilter === 'marketcap' && (
            <div className="bg-tertiary/80 border border-theme/20 rounded-xl p-4 space-y-4">
              <p className="text-white font-semibold text-sm flex items-center gap-2">
                <FaTrophy className="text-tickerGreen" /> Filter by Market Cap
              </p>
              <div className="flex flex-wrap gap-2">
                {mcapPresets.map(p => (
                  <button
                    key={p.label}
                    onClick={() => { setMcapPreset(p.label); setMcapMin(''); setMcapMax(''); }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      mcapPreset === p.label
                        ? 'bg-green-500/30 border-tickerGreen text-tickerGreen'
                        : 'bg-secondary/30 border-theme/20 text-secondary hover:text-white'
                    }`}
                  >{p.label}</button>
                ))}
              </div>
              <div className="h-px bg-theme/20" />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-secondary text-xs mb-1 block">Min</label>
                  <div className="flex items-center bg-secondary/30 border border-theme/20 rounded-lg px-3 py-2">
                    <span className="text-secondary text-sm mr-1">$</span>
                    <input
                      type="text"
                      value={mcapMin}
                      onChange={e => { setMcapMin(e.target.value); setMcapPreset(null); }}
                      placeholder="0"
                      className="bg-transparent text-white text-sm w-full outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-secondary text-xs mb-1 block">Max</label>
                  <div className="flex items-center bg-secondary/30 border border-theme/20 rounded-lg px-3 py-2">
                    <span className="text-secondary text-sm mr-1">$</span>
                    <input
                      type="text"
                      value={mcapMax}
                      onChange={e => { setMcapMax(e.target.value); setMcapPreset(null); }}
                      placeholder="∞"
                      className="bg-transparent text-white text-sm w-full outline-none"
                    />
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={applyMcapFilter}
                  className="flex-1 py-2 rounded-lg bg-tickerGreen hover:bg-green-500 text-white text-sm font-semibold transition-colors"
                >Apply</button>
                <button
                  onClick={() => {
                    setMcapPreset(null); setMcapMin(''); setMcapMax('');
                    setAppliedMcapMin(null); setAppliedMcapMax(null);
                    setActiveFilter(null);
                  }}
                  className="flex-1 py-2 rounded-lg bg-secondary/30 border border-theme/20 text-secondary hover:text-white text-sm font-semibold transition-colors"
                >Clear</button>
              </div>
            </div>
          )}
          
          {trendingLoading ? (
            <Card className="bg-secondary/30 border border-theme/20 animate-pulse">
              <CardBody className="p-8 text-center">
                <p className="text-secondary">Loading market data...</p>
              </CardBody>
            </Card>
          ) : (
            <Card className="bg-secondary/30 border border-theme/20">
              <CardBody className="p-0">
                {/* Table Header - Hidden on mobile */}
                <div className="hidden md:grid grid-cols-6 gap-4 p-4 border-b border-theme/20 text-xs font-semibold text-secondary uppercase">
                  <div>Token</div>
                  <div className="text-right">Price</div>
                  <div className="text-right">Volume (24h)</div>
                  <div className="text-right">Market Cap</div>
                  <div className="text-right">Trend (7d)</div>
                  <div className="text-right">Price (24h)</div>
                </div>
                
                {/* Table Body / Mobile Cards */}
                <div className="divide-y divide-gray-700/30">
                  {(filteredTickers?.slice(0, 20) ?? []).map((ticker: any, index: number) => (
                    <div 
                      key={ticker.id}
                      onClick={() => router.push(`/ticker/listing/${ticker.id}`)}
                      className="cursor-pointer hover:bg-tertiary/30 transition-colors"
                    >
                      {/* Mobile Card Layout */}
                      <div className="md:hidden p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3 flex-1 min-w-0">
                            <Avatar
                              src={getTickerImage(ticker.symbol)}
                              alt={ticker.symbol}
                              size="sm"
                              className="border border-gray-600 flex-shrink-0"

                            />
                            <div className="min-w-0">
                              <div className="text-white font-semibold text-sm">{ticker.symbol}</div>
                              <div className="text-secondary text-xs truncate">{ticker.name}</div>
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0 ml-2">
                            <div className="text-white font-semibold text-sm">{formatPrice(parseFloat(ticker.priceUsd))}</div>
                            <div className={`text-xs ${getChangeColor(ticker.change || 0)}`}>
                              {ticker.change ? formatPercentage(ticker.change) : 'N/A'}
                            </div>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="text-secondary">Volume:</span>
                            <span className="text-white ml-1">
                              {ticker.volumeUsd24Hr ? formatMarketCap(parseFloat(ticker.volumeUsd24Hr)) : 'N/A'}
                            </span>
                          </div>
                          <div>
                            <span className="text-secondary">Market Cap:</span>
                            <span className="text-white ml-1">
                              {ticker.marketCap ? formatMarketCap(ticker.marketCap) : 'N/A'}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Desktop Table Layout */}
                      <div className="hidden md:grid grid-cols-6 gap-4 p-4">
                        <div className="flex items-center space-x-3">
                          <Avatar
                            src={getTickerImage(ticker.symbol)}
                            alt={ticker.symbol}
                            size="sm"
                            className="border border-gray-600"

                          />
                          <div>
                            <div className="text-white font-semibold text-sm">{ticker.symbol}</div>
                            <div className="text-secondary text-xs">{ticker.name}</div>
                          </div>
                        </div>
                        <div className="text-right text-white text-sm">{formatPrice(parseFloat(ticker.priceUsd))}</div>
                        <div className="text-right text-white text-sm">
                          {ticker.volumeUsd24Hr ? formatMarketCap(parseFloat(ticker.volumeUsd24Hr)) : 'N/A'}
                        </div>
                        <div className="text-right text-white text-sm">
                          {ticker.marketCap ? formatMarketCap(ticker.marketCap) : 'N/A'}
                        </div>
                        <div className="text-right">
                          <div className={`text-sm ${getChangeColor(ticker.change || 0)}`}>
                            {ticker.change ? formatPercentage(ticker.change) : 'N/A'}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`text-sm ${getChangeColor(ticker.change || 0)}`}>
                            {ticker.change ? formatPercentage(ticker.change) : 'N/A'}
                          </div>
                        </div>
                      </div>
                    </div>
                  )) || (
                    <div className="p-8 text-center text-secondary">
                      {activeFilterCount > 0 ? 'No tokens match the current filters.' : 'No market data available'}
                    </div>
                  )}
                </div>
              </CardBody>
            </Card>
          )}
        </section>
        
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}