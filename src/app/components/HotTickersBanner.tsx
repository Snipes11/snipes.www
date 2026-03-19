/* eslint-disable @next/next/no-img-element */
"use client";
import { Typography, Chip, Avatar, Button } from "@material-tailwind/react";
import React, { useState, useEffect } from "react";
import { FaHotjar, FaGem, FaSync, FaArrowRight } from "react-icons/fa";
import { BiTrendingUp } from "react-icons/bi";
import useTrendingTickers from "../utils/useTrendingTickers";
import { useRecentTokens } from "../utils/useNewTokens";
import useNewTokenWebSocket from "../utils/useNewTokenWebSocket";
import { useRouter } from "next/navigation";
import { getTickerImage } from "../utils/getTickerImage";
import { NewToken } from "../interface/NewTokenDiscovery.interface";
import { getChainConfig, formatTimeAgo } from "../config/newTokenDiscovery";

type BannerMode = 'trending' | 'new-tokens';

export default function HotTickersBanner() {
  const { tickers, loading: trendingLoading, error: trendingError } = useTrendingTickers();
  const { tokens: newTokens, loading: newTokensLoading, refetch: refetchNewTokens } = useRecentTokens(15);
  const { connectionStatus, newTokensCount } = useNewTokenWebSocket(undefined, true);
  const [mode, setMode] = useState<BannerMode>('trending');
  const [showNotification, setShowNotification] = useState(false);
  const router = useRouter();

  // Get top trending tokens based on trending scores
  const hotTickers = tickers
    ?.filter(ticker => ticker.trendingScore?.overall > 0)
    ?.sort((a, b) => (b.trendingScore?.overall || 0) - (a.trendingScore?.overall || 0))
    ?.slice(0, 10) || [];

  // Filter new tokens to show only the most recent with liquidity
  const recentTokensWithLiquidity = newTokens
    ?.filter(token => token.metadata.hasLiquidity && token.status === 'active')
    ?.slice(0, 10) || [];

  // Show notification when new tokens arrive
  useEffect(() => {
    if (newTokensCount > 0 && mode === 'trending') {
      setShowNotification(true);
      const timer = setTimeout(() => setShowNotification(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [newTokensCount, mode]);

  const handleTickerClick = (ticker: any) => {
    router.push(
      `/ticker/pair/${ticker.chain_id}/${ticker.pair_address}`
    );
  };

  const handleNewTokenClick = (token: NewToken) => {
    router.push(`/new-tokens/${token.id}`);
  };

  const switchToNewTokens = () => {
    setMode('new-tokens');
    setShowNotification(false);
    refetchNewTokens();
  };

  const loading = mode === 'trending' ? trendingLoading : newTokensLoading;
  const error = mode === 'trending' ? trendingError : null;

  if (loading) {
    return (
      <div style={{ backgroundColor: '#0D0C0F' }} className="py-4 rounded-md mt-2 flex items-center space-x-3 px-6">
        <div className="flex items-center space-x-2">
          {mode === 'trending' ? (
            <FaHotjar className="text-3xl animate-pulse" style={{ color: '#5EC222' }} />
          ) : (
            <FaGem className="text-3xl animate-pulse" style={{ color: '#10b981' }} />
          )}
          <span className="text-white text-sm">
            Loading {mode === 'trending' ? 'trending' : 'new'} tokens...
          </span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ backgroundColor: '#0D0C0F' }} className="py-4 rounded-md mt-2 flex items-center space-x-3 px-6">
        <div className="flex items-center space-x-2">
          <FaHotjar className="text-3xl" style={{ color: '#ff4444' }} />
          <span className="text-red-300 text-sm">Failed to load trending tokens</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* Notification Bar for New Tokens */}
      {showNotification && mode === 'trending' && (
        <div 
          className="bg-gradient-to-r from-green-900/30 to-blue-900/30 border border-green-500/20 py-2 px-6 rounded-md flex items-center justify-between cursor-pointer hover:from-green-900/40 hover:to-blue-900/40 transition-all"
          onClick={switchToNewTokens}
        >
          <div className="flex items-center space-x-3">
            <FaGem className="text-green-400 text-xl animate-pulse" />
            <span className="text-green-400 font-semibold">
              🆕 {newTokensCount} new {newTokensCount === 1 ? 'token' : 'tokens'} discovered!
            </span>
            <span className="text-gray-400 text-sm">Click to view</span>
          </div>
          <FaArrowRight className="text-green-400" />
        </div>
      )}

      {/* Main Banner */}
      <div style={{ backgroundColor: '#0D0C0F' }} className="py-4 rounded-md mt-2 flex items-center space-x-3 px-6 overflow-x-auto scrollbar-hide">
        {/* Mode Toggle and Icon */}
        <div className="flex items-center space-x-2 mr-2">
          {mode === 'trending' ? (
            <div className="flex items-center space-x-2">
              <FaHotjar className="text-3xl" style={{ color: '#5EC222' }} />
              <button
                onClick={switchToNewTokens}
                className="text-xs text-gray-400 hover:text-white transition-colors bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded"
              >
                🆕 New
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <FaGem className="text-3xl text-green-400" />
              <button
                onClick={() => setMode('trending')}
                className="text-xs text-gray-400 hover:text-white transition-colors bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded"
              >
                🔥 Hot
              </button>
            </div>
          )}
          
          {/* Connection indicator for new tokens mode */}
          {mode === 'new-tokens' && (
            <div className={`w-2 h-2 rounded-full ${
              connectionStatus === 'connected' ? 'bg-green-400 animate-pulse' : 'bg-red-400'
            }`}></div>
          )}
        </div>

        {/* Trending Tokens Display */}
        {mode === 'trending' && hotTickers?.map((ticker, index) => (
          <div key={ticker.id} className="relative flex items-center">
            <div onClick={() => handleTickerClick(ticker)}>
              <Chip
                value={
                  <div className="flex items-center justify-center space-x-2">
                    <img 
                      src={getTickerImage(ticker)}
                      alt={ticker.base_token.symbol}
                      className="w-6 h-6 rounded-full object-cover"
                      onError={(e) => {
                        // Generate fallback avatar
                        if (ticker?.token_address) {
                          const chain = ticker?.chain_id?.toLowerCase() || 'solana';
                          e.currentTarget.src = `https://ui-avatars.com/api/?name=${ticker?.base_token?.symbol || 'T'}&background=random&color=fff&size=32`;
                        } else {
                          // Final fallback to generated avatar
                          e.currentTarget.src = `https://ui-avatars.com/api/?name=${ticker.base_token.symbol || 'T'}&background=random&color=fff&size=128`;
                        }
                      }}
                    />
                    <span className="font-semibold">
                      {ticker.base_token.name || ticker.base_token.symbol}
                    </span>
                    {/* Show trending score for top 3 */}
                    {index < 3 && ticker.trendingScore?.overall && (
                      <span className="text-xs text-orange-400 font-bold">
                        {Math.round(ticker.trendingScore.overall)}
                      </span>
                    )}
                  </div>
                }
                style={{ backgroundColor: '#1D1C23' }}
                className="text-sm text-white font-semibold px-4 py-3 min-w-[100px] rounded-lg shadow-md cursor-pointer hover:bg-gray-600 transition-colors"
              />
            </div>
            {/* Ranking badge */}
            <div className="absolute top-0 left-0 bg-black text-white text-xs font-bold px-1 rounded-full">
              #{index + 1}
            </div>

            {/* Chain badge */}
            <div className="absolute top-1 right-1 bg-white rounded-full outline outline-1 outline-gray-200">
              <img
                src={
                  ticker.chain_id === "ethereum"
                    ? "https://cdn.worldvectorlogo.com/logos/ethereum-eth.svg"
                    : ticker.chain_id === "bsc"
                    ? "https://cryptologos.cc/logos/bnb-bnb-logo.svg?v=040"
                    : ticker.chain_id === "base"
                    ? "https://icons.llamao.fi/icons/chains/rsz_base.jpg"
                    : "https://cdn.worldvectorlogo.com/logos/solana.svg"
                }
                alt={ticker.chain_id}
                className="w-3 h-3 rounded-full"
              />
            </div>
          </div>
        ))}

        {/* New Tokens Display */}
        {mode === 'new-tokens' && recentTokensWithLiquidity?.map((token, index) => {
          const chainConfig = getChainConfig(token.chain as any);
          return (
            <div key={token.id} className="relative flex items-center">
              <div onClick={() => handleNewTokenClick(token)}>
                <Chip
                  value={
                    <div className="flex items-center justify-center space-x-2">
                      <img 
                        src={token.metadata.logoUrl}
                        alt={token.symbol}
                        className="w-6 h-6 rounded-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = `https://ui-avatars.com/api/?name=${token.symbol}&background=random&color=fff&size=128`;
                        }}
                      />
                      <span className="font-semibold">
                        {token.name.length > 12 ? token.symbol : token.name}
                      </span>
                      {/* Show liquidity amount for high liquidity tokens */}
                      {token.metadata.liquidityAmount > 10000 && (
                        <span className="text-xs text-green-400 font-bold">
                          💧{Math.floor(token.metadata.liquidityAmount / 1000)}K
                        </span>
                      )}
                      {/* Show NEW badge for very recent tokens */}
                      {Date.now() - new Date(token.discoveredAt).getTime() < 3600000 && (
                        <span className="text-xs text-yellow-400 font-bold animate-pulse">
                          NEW
                        </span>
                      )}
                    </div>
                  }
                  style={{ backgroundColor: '#1D1C23' }}
                  className="text-sm text-white font-semibold px-4 py-3 min-w-[120px] rounded-lg shadow-md cursor-pointer hover:bg-gray-600 transition-colors"
                />
              </div>
              
              {/* Discovery time badge */}
              <div className="absolute -top-2 left-0 bg-green-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {formatTimeAgo(token.discoveredAt)}
              </div>

              {/* Chain badge */}
              <div className="absolute top-1 right-1 bg-white rounded-full outline outline-1 outline-gray-200">
                <img
                  src={chainConfig.icon}
                  alt={chainConfig.name}
                  className="w-3 h-3 rounded-full"
                />
              </div>

              {/* Status indicator */}
              {token.status === 'verified' && (
                <div className="absolute -top-1 -right-1 text-tickerGreen">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                </div>
              )}
            </div>
          );
        })}

        {/* View More Button */}
        <div className="flex items-center ml-4">
          <button
            onClick={() => {
              if (mode === 'trending') {
                router.push('/trending');
              } else {
                router.push('/new-tokens');
              }
            }}
            className="text-gray-400 hover:text-white transition-colors bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded-lg text-sm flex items-center space-x-1"
          >
            <span>View All</span>
            <FaArrowRight className="text-xs" />
          </button>
        </div>
      </div>

      {/* Footer with additional info */}
      {mode === 'new-tokens' && (
        <div className="flex items-center justify-between text-xs text-gray-400 px-6">
          <div className="flex items-center space-x-4">
            <span>Showing tokens with liquidity discovered in the last 24h</span>
            <div className={`flex items-center space-x-1 ${
              connectionStatus === 'connected' ? 'text-green-400' : 'text-red-400'
            }`}>
              <div className={`w-1 h-1 rounded-full ${
                connectionStatus === 'connected' ? 'bg-green-400' : 'bg-red-400'
              }`}></div>
              <span>{connectionStatus}</span>
            </div>
          </div>
          <button
            onClick={refetchNewTokens}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <FaSync className="text-xs" />
          </button>
        </div>
      )}
    </div>
  );
}
