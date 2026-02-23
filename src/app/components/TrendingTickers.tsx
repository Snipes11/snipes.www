/* eslint-disable @next/next/no-img-element */
"use client";
import { Card, CardBody, Avatar, Chip } from "@material-tailwind/react";
import { FaFire, FaRocket, FaTrophy, FaBolt, FaChartLine, FaUsers, FaEye, FaExchangeAlt, FaShieldAlt, FaExclamationTriangle } from "react-icons/fa";
import { useRouter } from "next/navigation";
import useTrendingTickers from "../utils/useTrendingTickers";
import { Ticker } from "../interface/TickerInterface";
import { getTickerImage } from "../utils/getTickerImage";

export default function TrendingTickers() {
  const { tickers, loading, error } = useTrendingTickers();
  const router = useRouter();

  if (loading) {
    return (
      <div className="w-full max-w-6xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-4">
          <FaFire className="text-orange-500 text-3xl animate-pulse" />
          <h2 className="text-2xl font-bold text-white">🔥 Trending Tickers</h2>
        </div>
        <Card style={{ backgroundColor: '#1C1C22' }} className="rounded-lg shadow-lg" placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}} onResize={() => {}} onResizeCapture={() => {}}>
          <CardBody className="p-8 text-center" placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}} onResize={() => {}} onResizeCapture={() => {}}>
            <p className="text-gray-400">Loading trending tickers...</p>
          </CardBody>
        </Card>
      </div>
    );
  }

  if (error) {
    console.error("Error loading trending tickers:", error);
    return null;
  }

  if (!tickers || tickers.length === 0) {
    return null; // Don't show the section if there are no trending tickers
  }

  const formatPrice = (price: string | number) => {
    const num = typeof price === 'string' ? parseFloat(price) : price;
    if (num >= 1) return `$${num.toFixed(2)}`;
    if (num >= 0.01) return `$${num.toFixed(4)}`;
    return `$${num.toFixed(8)}`;
  };

  const formatPercentage = (value: number) => {
    if (!value) return "0.00%";
    const formatted = value > 0 ? `+${value.toFixed(2)}%` : `${value.toFixed(2)}%`;
    return formatted;
  };

  const getPercentageColor = (value: number) => {
    if (!value) return "text-gray-400";
    return value > 0 ? "text-green-400" : "text-red-400";
  };

  const getRankBadge = (index: number) => {
    switch (index) {
      case 0:
        return <FaTrophy className="text-yellow-400 text-xl" />;
      case 1:
        return <FaTrophy className="text-gray-300 text-lg" />;
      case 2:
        return <FaTrophy className="text-orange-600 text-lg" />;
      default:
        return <FaRocket className="text-tickerGreen text-sm" />;
    }
  };

  const formatVolume = (volume: number) => {
    if (volume >= 1000000) return `$${(volume / 1000000).toFixed(1)}M`;
    if (volume >= 1000) return `$${(volume / 1000).toFixed(1)}K`;
    return `$${volume.toFixed(0)}`;
  };

  const formatLargeNumber = (num: number) => {
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const getTrendingScoreColor = (score: number) => {
    if (score >= 80) return "text-red-500";
    if (score >= 60) return "text-orange-500";
    if (score >= 40) return "text-yellow-500";
    if (score >= 20) return "text-blue-500";
    return "text-gray-500";
  };

  const getScoreGradient = (score: number) => {
    if (score >= 80) return "from-red-500 to-red-700";
    if (score >= 60) return "from-orange-500 to-orange-700";
    if (score >= 40) return "from-yellow-500 to-yellow-700";
    if (score >= 20) return "from-blue-500 to-blue-700";
    return "from-gray-500 to-gray-700";
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-6">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <FaFire className="text-orange-500 text-3xl animate-pulse" />
          <h2 className="text-2xl font-bold text-white">🔥 Trending Tickers</h2>
          <Chip
            value={`${tickers.length} Tracked`}
            className="bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold"
            size="sm"
          />
        </div>
        <div className="hidden md:flex items-center gap-4 text-sm text-gray-400">
          <div className="flex items-center gap-1">
            <FaChartLine />
            <span>Volume</span>
          </div>
          <div className="flex items-center gap-1">
            <FaExchangeAlt />
            <span>Activity</span>
          </div>
          <div className="flex items-center gap-1">
            <FaUsers />
            <span>Traders</span>
          </div>
          <div className="flex items-center gap-1">
            <FaEye />
            <span>Engagement</span>
          </div>
        </div>
      </div>

      {/* Trending Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tickers.slice(0, 6).map((ticker: Ticker, index: number) => {
          const priceChange24h = ticker.price_change?.h24 || 0;
          const trendingScore = ticker.trendingScore;
          const trendingCategory = ticker.trendingCategory;
          const isBoosted = ticker.is_boosted || false;
          
          return (
            <Card
              key={ticker.id}
              style={{ backgroundColor: '#1C1C22' }}
              className={`rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer border-2 ${
                isBoosted ? 'border-yellow-500 shadow-yellow-500/20' : 'border-transparent hover:border-orange-500'
              }`}
              onClick={() => {
                router.push(
                  `/ticker/pair/${ticker.chain_id}/${ticker.pair_address}`
                );
              }}
              placeholder=""
              onPointerEnterCapture={() => {}}
              onPointerLeaveCapture={() => {}}
              onResize={() => {}}
              onResizeCapture={() => {}}
            >
              <CardBody className="p-4" placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}} onResize={() => {}} onResizeCapture={() => {}}>
                {/* Header with Rank, Score, and Boost Status */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {getRankBadge(index)}
                    <span className="text-gray-400 font-bold">#{index + 1}</span>
                    {isBoosted && (
                      <FaBolt className="text-yellow-400 text-lg animate-pulse" title="Boosted Token" />
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {trendingScore && (
                      <Chip
                        value={`${trendingScore.overall.toFixed(0)}/100`}
                        className={`bg-gradient-to-r ${getScoreGradient(trendingScore.overall)} text-white text-xs font-bold`}
                        size="sm"
                      />
                    )}
                    {trendingCategory && (
                      <span className="text-lg" title={trendingCategory.category}>
                        {trendingCategory.icon}
                      </span>
                    )}
                  </div>
                </div>

                {/* Token Info */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="relative">
                    <Avatar
                      src={getTickerImage(ticker)}
                      alt={ticker?.base_token?.symbol || "Token"}
                      size="lg"
                      className={`w-12 h-12 border-2 ${isBoosted ? 'border-yellow-500' : 'border-orange-500'}`}
                      onError={(e: any) => {
                        // Try DexScreener CDN first
                        if (ticker?.token_address && !e.target.src.includes('dexscreener')) {
                          const chain = ticker?.chain_id?.toLowerCase() || 'solana';
                          e.target.src = `https://ui-avatars.com/api/?name=${ticker?.base_token?.symbol || 'T'}&background=random&color=fff&size=32`;
                        } else {
                          // Final fallback to generated avatar
                          e.target.src = `https://ui-avatars.com/api/?name=${ticker?.base_token?.symbol || 'T'}&background=random&color=fff&size=128`;
                        }
                      }}
                      placeholder=""
                      onPointerEnterCapture={() => {}}
                      onPointerLeaveCapture={() => {}}
                      onResize={() => {}}
                      onResizeCapture={() => {}}
                    />
                    {isBoosted && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-500 rounded-full flex items-center justify-center">
                        <FaBolt className="text-black text-xs" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-white font-bold text-lg truncate">
                        {ticker?.base_token?.symbol || "UNKNOWN"}
                      </span>
                      <span className="text-gray-500 text-sm">
                        /{ticker?.quote_token?.symbol || "USD"}
                      </span>
                    </div>
                    <span className="text-gray-400 text-xs truncate block">
                      {ticker?.base_token?.name || "Unknown Token"}
                    </span>
                  </div>
                </div>

                {/* Price & Change */}
                <div className="space-y-2 mb-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 text-sm">Price</span>
                    <span className="text-white font-mono font-semibold">
                      {formatPrice(ticker.price_usd || 0)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 text-sm">24h Change</span>
                    <span className={`font-mono font-semibold ${getPercentageColor(priceChange24h)}`}>
                      {formatPercentage(priceChange24h)}
                    </span>
                  </div>
                </div>

                {/* Trending Metrics */}
                {trendingScore && (
                  <div className="border-t border-gray-700 pt-3">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400 flex items-center gap-1">
                          <FaChartLine className="text-xs" />
                          Volume
                        </span>
                        <span className="text-tickerGreen font-mono">
                          {formatVolume(ticker.volume?.h24 || 0)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400 flex items-center gap-1">
                          <FaExchangeAlt className="text-xs" />
                          Trades
                        </span>
                        <span className="text-green-400 font-mono">
                          {formatLargeNumber((ticker.txns?.h24?.buys || 0) + (ticker.txns?.h24?.sells || 0))}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400 flex items-center gap-1">
                          <FaUsers className="text-xs" />
                          Traders
                        </span>
                        <span className="text-purple-400 font-mono">
                          {ticker.estimated_traders || 0}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400 flex items-center gap-1">
                          <FaEye className="text-xs" />
                          Views
                        </span>
                        <span className="text-pink-400 font-mono">
                          {formatLargeNumber(ticker.engagement || 0)}
                        </span>
                      </div>
                    </div>
                    
                    {/* Score Breakdown on hover - compact version */}
                    <div className="mt-2 text-xs text-gray-500">
                      <div className="flex justify-between">
                        <span>Score Breakdown:</span>
                        <span>V:{trendingScore.volumeScore.toFixed(0)} T:{trendingScore.transactionScore.toFixed(0)} M:{trendingScore.momentumScore.toFixed(0)}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Boost Indicator */}
                <div className="mt-3 pt-2 border-t border-gray-700">
                  <div className={`flex items-center justify-center gap-2 text-xs font-semibold ${
                    isBoosted ? 'text-yellow-400' : 'text-orange-400'
                  }`}>
                    {isBoosted ? (
                      <>
                        <FaBolt className="animate-pulse" />
                        <span>LIGHTNING BOOSTED</span>
                      </>
                    ) : (
                      <>
                        <FaRocket className="animate-bounce" />
                        <span>TRENDING NOW</span>
                      </>
                    )}
                  </div>
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>

      {/* Call to Action */}
      {tickers.length === 0 && (
        <Card style={{ backgroundColor: '#1C1C22' }} className="rounded-lg shadow-lg mt-4" placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}} onResize={() => {}} onResizeCapture={() => {}}>
          <CardBody className="p-8 text-center" placeholder="" onPointerEnterCapture={() => {}} onPointerLeaveCapture={() => {}} onResize={() => {}} onResizeCapture={() => {}}>
            <FaRocket className="text-5xl text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">
              No Trending Tickers Yet
            </h3>
            <p className="text-gray-400 mb-4">
              Be the first to boost your ticker and get featured here with a lightning boost!
            </p>
            <button
              onClick={() => router.push("/pay/trending")}
              className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold py-3 px-6 rounded-lg transition-all"
            >
              ⚡ Boost Your Ticker Now
            </button>
          </CardBody>
        </Card>
      )}

      {/* Trending Legend */}
      {tickers.length > 0 && (
        <div className="mt-6 p-4 bg-gray-800/50 rounded-lg">
          <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
            <FaChartLine className="text-orange-500" />
            Trending Score Categories
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-lg">🔥</span>
              <div>
                <div className="text-red-500 font-semibold">HOT (80-100)</div>
                <div className="text-gray-400 text-xs">Explosive activity</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg">📈</span>
              <div>
                <div className="text-orange-500 font-semibold">RISING (60-79)</div>
                <div className="text-gray-400 text-xs">Strong momentum</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg">⚡</span>
              <div>
                <div className="text-yellow-500 font-semibold">ACTIVE (40-59)</div>
                <div className="text-gray-400 text-xs">Good activity</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg">👀</span>
              <div>
                <div className="text-blue-500 font-semibold">WATCH (20-39)</div>
                <div className="text-gray-400 text-xs">Moderate interest</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg">💤</span>
              <div>
                <div className="text-gray-500 font-semibold">QUIET (0-19)</div>
                <div className="text-gray-400 text-xs">Low activity</div>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-700 text-xs text-gray-400">
            <div className="flex items-center justify-between">
              <span>Trending scores are calculated based on volume, transactions, price momentum, trader count, and engagement.</span>
              <div className="flex items-center gap-1">
                <FaBolt className="text-yellow-400" />
                <span>= Lightning Boosted Token</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
