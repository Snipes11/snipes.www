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
          placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}} onResize={() => {}} onResizeCapture={() => {}}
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
    <div className="min-h-screen bg-gray-900">
      {/* Header/Navbar */}
      <Header />
      
      {/* Main Content */}
      <main className="container mx-auto px-6 py-8 space-y-8">
        
        {/* Market Overview */}
        <section className="space-y-6">
          <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold text-white">
              Ticker Booster
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Discover, track, and boost the hottest tokens in the crypto market
            </p>
          </div>
          
          {/* Global Stats */}
          <Card className="bg-gray-800/50 border border-gray-700/50" placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}} onResize={() => {}} onResizeCapture={() => {}}>
            <CardBody className="p-6" placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}} onResize={() => {}} onResizeCapture={() => {}}>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                <div className="text-center">
                  <div className="text-xl font-bold text-white">{formatMarketCap(marketStats.totalMarketCap)}</div>
                  <div className="text-xs text-gray-400">Market Cap</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-tickerGreen">{formatMarketCap(marketStats.tradingVolume24h)}</div>
                  <div className="text-xs text-gray-400">24h Volume</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-green-400">{marketStats.tokensSupported.toLocaleString()}</div>
                  <div className="text-xs text-gray-400">Tokens</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-white">{formatPrice(marketStats.ethPrice)}</div>
                  <div className={`text-xs ${getChangeColor(marketStats.ethChange24h)}`}>
                    ETH {formatPercentage(marketStats.ethChange24h)}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-white">{formatPrice(marketStats.btcPrice)}</div>
                  <div className={`text-xs ${getChangeColor(marketStats.btcChange24h)}`}>
                    BTC {formatPercentage(marketStats.btcChange24h)}
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        </section>

        {/* Popular Categories */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">Popular Categories</h2>
            <p className="text-gray-400 text-sm">Organized by theme, industry or purpose</p>
          </div>
          
          <div className="space-y-6">
            {Object.entries(CATEGORIES).map(([key, category]) => (
              <CategorySection key={key} category={key} data={category} />
            ))}
          </div>
        </section>

        {/* Market Table */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button className="flex items-center space-x-2 text-white bg-gray-700/50 px-4 py-2 rounded-lg">
                <span>All networks</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
            <div className="flex items-center space-x-4 text-sm">
              <button className="text-white bg-blue-600 px-4 py-2 rounded-lg">All</button>
              <button className="text-gray-400 hover:text-white">Trending</button>
              <button className="text-gray-400 hover:text-white">Gainers</button>
              <button className="text-gray-400 hover:text-white">Losers</button>
            </div>
          </div>
          
          {trendingLoading ? (
            <Card className="bg-gray-800/50 border border-gray-700/50 animate-pulse" placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}} onResize={() => {}} onResizeCapture={() => {}}>
              <CardBody className="p-8 text-center" placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}} onResize={() => {}} onResizeCapture={() => {}}>
                <p className="text-gray-400">Loading market data...</p>
              </CardBody>
            </Card>
          ) : (
            <Card className="bg-gray-800/50 border border-gray-700/50" placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}} onResize={() => {}} onResizeCapture={() => {}}>
              <CardBody className="p-0" placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}} onResize={() => {}} onResizeCapture={() => {}}>
                {/* Table Header */}
                <div className="grid grid-cols-6 gap-4 p-4 border-b border-gray-700/50 text-xs font-semibold text-gray-400 uppercase">
                  <div>Token</div>
                  <div className="text-right">Price</div>
                  <div className="text-right">Volume (24h)</div>
                  <div className="text-right">Market Cap</div>
                  <div className="text-right">Trend (7d)</div>
                  <div className="text-right">Price (24h)</div>
                </div>
                
                {/* Table Body */}
                <div className="divide-y divide-gray-700/30">
                  {trendingTickers?.slice(0, 10).map((ticker, index) => (
                    <div 
                      key={ticker.id}
                      className="grid grid-cols-6 gap-4 p-4 hover:bg-gray-700/20 transition-colors cursor-pointer"
                      onClick={() => router.push(`/ticker/listing/${ticker.id}`)}
                    >
                      <div className="flex items-center space-x-3">
                        <Avatar
                          src={getTickerImage(ticker.symbol)}
                          alt={ticker.symbol}
                          size="sm"
                          className="border border-gray-600"
                          placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}} onResize={() => {}} onResizeCapture={() => {}}
                        />
                        <div>
                          <div className="text-white font-semibold text-sm">{ticker.symbol}</div>
                          <div className="text-gray-400 text-xs">{ticker.name}</div>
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
                  )) || (
                    <div className="p-8 text-center text-gray-400">
                      No market data available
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