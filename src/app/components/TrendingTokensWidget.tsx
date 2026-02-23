"use client";
import { useState, useEffect } from 'react';
import { Card, CardBody, Button, Typography } from '@material-tailwind/react';
import { FaFire, FaTrendingUp, FaChartLine, FaCrown, FaRocket, FaGem } from 'react-icons/fa';
import useTrendingTickers from '@/app/utils/useTrendingTickers';
import { getTickerImage } from '@/app/utils/getTickerImage';

interface TrendingToken {
  id: string;
  base_token: {
    symbol: string;
    name: string;
    logoURI?: string;
  };
  category: string;
  price_usd: number;
  price_change?: {
    h24: number;
  };
  volume?: {
    h24: number;
  };
  trendingScore?: {
    overall: number;
  };
  trendingCategory?: string;
  is_boosted?: boolean;
}

export default function TrendingTokensWidget() {
  const { tickers, loading, error } = useTrendingTickers();
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // Auto-refresh every 30 seconds
  useEffect(() => {
    if (!autoRefresh) return;
    
    const interval = setInterval(() => {
      setLastUpdate(new Date());
    }, 30000);
    
    return () => clearInterval(interval);
  }, [autoRefresh]);

  const getCategoryColor = (category: string): string => {
    const colors: { [key: string]: string } = {
      'ai': 'bg-purple-500',
      'meme': 'bg-orange-500', 
      'gamefi': 'bg-green-500',
      'blockchain': 'bg-blue-500',
      'utility': 'bg-gray-500',
      'defi': 'bg-indigo-500',
      'trending': 'bg-red-500'
    };
    return colors[category.toLowerCase()] || 'bg-gray-500';
  };

  const getTrendingIcon = (rank: number, category?: string) => {
    if (rank === 1) return <FaCrown className="text-yellow-400 text-sm" />;
    if (rank === 2) return <FaGem className="text-gray-300 text-sm" />;
    if (rank === 3) return <FaRocket className="text-orange-400 text-sm" />;
    if (category === 'hot') return <FaFire className="text-red-400 text-sm" />;
    return <FaTrendingUp className="text-green-400 text-sm" />;
  };

  const formatPrice = (price: number): string => {
    if (price >= 1) return `$${price.toFixed(2)}`;
    if (price >= 0.01) return `$${price.toFixed(4)}`;
    return `$${price.toFixed(8)}`;
  };

  const formatVolume = (volume: number): string => {
    if (volume >= 1000000) return `$${(volume / 1000000).toFixed(1)}M`;
    if (volume >= 1000) return `$${(volume / 1000).toFixed(1)}K`;
    return `$${volume.toFixed(0)}`;
  };

  const formatPriceChange = (change: number): string => {
    const sign = change >= 0 ? '+' : '';
    return `${sign}${change.toFixed(2)}%`;
  };

  const handleTokenClick = (token: TrendingToken) => {
    // Navigate to token chart page
    if (token.id) {
      window.location.href = `/ticker/listing/${token.id}`;
    } else {
      // Fallback: emit custom event for token clicks
      const event = new CustomEvent('trendingTokenClick', { 
        detail: { 
          symbol: token.base_token.symbol,
          name: token.base_token.name,
          category: token.category,
          price: token.price_usd
        } 
      });
      window.dispatchEvent(event);
    }
  };

  if (loading) {
    return (
      <Card className="mb-6" style={{ backgroundColor: '#1C1C22' }}>
        <CardBody className="p-4">
          <div className="flex items-center gap-2 mb-4">
            <FaFire className="text-red-500 text-xl animate-pulse" />
            <Typography variant="h6" className="text-white font-bold">
              Trending Tokens
            </Typography>
          </div>
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
            <span className="ml-3 text-gray-400">Loading trending tokens...</span>
          </div>
        </CardBody>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="mb-6" style={{ backgroundColor: '#1C1C22' }}>
        <CardBody className="p-4">
          <div className="flex items-center gap-2 mb-4">
            <FaFire className="text-red-500 text-xl" />
            <Typography variant="h6" className="text-white font-bold">
              Trending Tokens
            </Typography>
          </div>
          <div className="text-center py-4">
            <p className="text-red-300">Failed to load trending tokens</p>
            <p className="text-gray-500 text-sm mt-1">{error}</p>
          </div>
        </CardBody>
      </Card>
    );
  }

  const topTrending = tickers.slice(0, 10); // Show top 10

  return (
    <Card className="mb-6" style={{ backgroundColor: '#1C1C22' }}>
      <CardBody className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <FaFire className="text-red-500 text-xl animate-pulse" />
            <Typography variant="h6" className="text-white font-bold">
              Trending Tokens
            </Typography>
            <div className="px-2 py-1 bg-red-500/20 rounded-full">
              <span className="text-red-300 text-xs font-semibold">{topTrending.length}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="text-xs text-gray-400">
              Updated: {lastUpdate.toLocaleTimeString()}
            </div>
            <Button
              size="sm"
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`px-3 py-1 text-xs ${
                autoRefresh ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-600 hover:bg-gray-700'
              }`}
            >
              {autoRefresh ? 'Live' : 'Paused'}
            </Button>
          </div>
        </div>

        {/* Trending Tokens List */}
        <div className="space-y-2 max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600">
          {topTrending.map((token, index) => (
            <div
              key={token.id}
              onClick={() => handleTokenClick(token)}
              className={`group p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                index < 3 
                  ? 'bg-gradient-to-r from-gray-800/50 to-gray-700/50 border-yellow-500/30 hover:border-yellow-400/50' 
                  : 'bg-gray-800/50 border-gray-700/50 hover:border-gray-600/50'
              } hover:shadow-lg hover:scale-[1.02]`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {/* Rank & Icon */}
                  <div className="flex items-center gap-2 min-w-[30px]">
                    <span className="text-gray-400 text-sm font-mono w-6 text-center">
                      #{index + 1}
                    </span>
                    {getTrendingIcon(index + 1, token.trendingCategory)}
                  </div>
                  
                  {/* Token Info */}
                  <div className="flex items-center gap-3">
                    <img
                      src={getTickerImage(token)}
                      alt={token.base_token.symbol}
                      className="w-8 h-8 rounded-full bg-gray-700"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${token.base_token.symbol}&background=random&color=fff&size=32`;
                      }}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-white font-semibold">{token.base_token.symbol}</span>
                        {token.is_boosted && (
                          <div className="px-1.5 py-0.5 bg-blue-500/20 rounded text-xs text-blue-300 font-medium">
                            BOOSTED
                          </div>
                        )}
                      </div>
                      <p className="text-gray-400 text-xs truncate max-w-[120px]">
                        {token.base_token.name}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {/* Category */}
                  <div className={`px-2 py-1 rounded-full ${getCategoryColor(token.category)}`}>
                    <span className="text-white text-xs font-medium uppercase">
                      {token.category}
                    </span>
                  </div>
                  
                  {/* Stats */}
                  <div className="text-right">
                    <div className="text-white font-semibold">
                      {formatPrice(token.price_usd)}
                    </div>
                    <div className={`text-xs ${
                      (token.price_change?.h24 || 0) >= 0 ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {token.price_change?.h24 ? formatPriceChange(token.price_change.h24) : 'N/A'}
                    </div>
                  </div>
                  
                  {/* Volume */}
                  <div className="text-right min-w-[60px]">
                    <div className="text-gray-300 text-sm">
                      {token.volume?.h24 ? formatVolume(token.volume.h24) : 'N/A'}
                    </div>
                    <div className="text-xs text-gray-500">24h vol</div>
                  </div>
                  
                  {/* Trending Score */}
                  {token.trendingScore?.overall && (
                    <div className="text-right min-w-[50px]">
                      <div className="text-orange-400 font-semibold text-sm">
                        {Math.round(token.trendingScore.overall)}
                      </div>
                      <div className="text-xs text-gray-500">score</div>
                    </div>
                  )}

                  {/* Arrow */}
                  <FaChartLine className="text-gray-500 group-hover:text-white transition-colors" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {topTrending.length === 0 && (
          <div className="text-center py-8">
            <FaFire className="text-gray-600 text-4xl mx-auto mb-2" />
            <p className="text-gray-400">No trending tokens available</p>
          </div>
        )}
      </CardBody>
    </Card>
  );
}