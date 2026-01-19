/* eslint-disable @next/next/no-img-element */
"use client";
import { Card, CardBody, Avatar, Chip } from "@material-tailwind/react";
import { FaFire, FaRocket, FaTrophy } from "react-icons/fa";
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
        return <FaRocket className="text-blue-400 text-sm" />;
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-6">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <FaFire className="text-orange-500 text-3xl animate-pulse" />
          <h2 className="text-2xl font-bold text-white">🔥 Trending Tickers</h2>
          <Chip
            value={`${tickers.length} Boosted`}
            className="bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold"
            size="sm"
          />
        </div>
      </div>

      {/* Trending Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tickers.slice(0, 6).map((ticker: Ticker, index: number) => {
          const priceChange24h = ticker.price_change?.h24 || 0;
          
          return (
            <Card
              key={ticker.id}
              style={{ backgroundColor: '#1C1C22' }}
              className="rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer border-2 border-transparent hover:border-orange-500"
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
                {/* Rank Badge */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {getRankBadge(index)}
                    <span className="text-gray-400 font-bold">#{index + 1}</span>
                  </div>
                  <Chip
                    value="BOOSTED"
                    className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold"
                    size="sm"
                  />
                </div>

                {/* Token Info */}
                <div className="flex items-center gap-3 mb-4">
                  <Avatar
                    src={getTickerImage(ticker)}
                    alt={ticker?.base_token?.symbol || "Token"}
                    size="lg"
                    className="w-12 h-12 border-2 border-orange-500"
                    onError={(e: any) => {
                      // Try DexScreener CDN first
                      if (ticker?.token_address && !e.target.src.includes('dexscreener')) {
                        const chain = ticker?.chain_id?.toLowerCase() || 'solana';
                        e.target.src = `https://dd.dexscreener.com/ds-data/tokens/${chain}/${ticker.token_address}.png`;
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
                <div className="space-y-2">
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
                  {ticker.volume?.h24 && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400 text-sm">24h Volume</span>
                      <span className="text-blue-400 font-mono text-sm">
                        ${(ticker.volume.h24 / 1000).toFixed(1)}K
                      </span>
                    </div>
                  )}
                </div>

                {/* Boost Indicator */}
                <div className="mt-4 pt-3 border-t border-gray-700">
                  <div className="flex items-center justify-center gap-2 text-orange-400 text-xs font-semibold">
                    <FaRocket className="animate-bounce" />
                    <span>ACTIVELY PROMOTED</span>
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
              Be the first to boost your ticker and get featured here!
            </p>
            <button
              onClick={() => router.push("/pay/trending")}
              className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold py-3 px-6 rounded-lg transition-all"
            >
              Boost Your Ticker Now
            </button>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
