/* eslint-disable @next/next/no-img-element */
"use client";

import useTickers from "@/app/utils/useActiveTickers";
import { useRouter } from "next/navigation";
import { Ticker } from "@/app/interface/TickerInterface";
import { getTickerImage } from "@/app/utils/getTickerImage";

export default function TickerCard({
  title,
  filter,
}: {
  title: string;
  filter: string;
}) {
  const { tickers, loading, error } = useTickers(filter);
  const router = useRouter();

  if (loading) return (
    <div style={{ backgroundColor: '#1C1C22' }} className="p-4 rounded-lg w-full border border-gray-700 mt-2">
      <h6 className="text-white mb-4 text-lg font-semibold">{title}</h6>
      <div className="text-center py-8 text-gray-400">Loading...</div>
    </div>
  );
  
  if (error) return (
    <div style={{ backgroundColor: '#1C1C22' }} className="p-4 rounded-lg w-full border border-gray-700 mt-2">
      <h6 className="text-white mb-4 text-lg font-semibold">{title}</h6>
      <div className="text-center py-8 text-gray-400">Error: {error}</div>
    </div>
  );

  if (!tickers || tickers.length === 0) return (
    <div style={{ backgroundColor: '#1C1C22' }} className="p-4 rounded-lg w-full border border-gray-700 mt-2">
      <h6 className="text-white mb-4 text-lg font-semibold">{title}</h6>
      <div className="text-center py-8 text-gray-400">No tokens found in this category</div>
    </div>
  );

  return (
    <div style={{ backgroundColor: '#1C1C22' }} className="p-4 rounded-lg w-full border border-gray-700 mt-2">
      {/* Card Title */}
      <h6 className="text-white mb-4 text-lg font-semibold">
        {title}
      </h6>

      {/* List of Tickers */}
      <div className="space-y-2">
        {tickers.slice(0, 5).map((ticker: Ticker, index: number) => (
          <div
            key={ticker.id}
            onClick={() => {
              router.push(
                `/ticker/pair/${ticker.chain_id}/${ticker.pair_address}`
              );
            }}
            style={{ backgroundColor: '#39393E' }}
            className="flex items-center justify-between p-3 rounded-md hover:opacity-80 transition cursor-pointer"
          >
            {/* Rank + Icon + Details */}
            <div className="flex items-center space-x-3">
              <span className="text-gray-400 text-sm font-mono">{`#${
                index + 1
              }`}</span>
              <img
                src={getTickerImage(ticker)}
                onError={(e) => {
                  // Try DexScreener CDN first
                  if (ticker?.token_address && !e.currentTarget.src.includes('dexscreener')) {
                    const chain = ticker?.chain_id?.toLowerCase() || 'solana';
                    e.currentTarget.src = `https://dd.dexscreener.com/ds-data/tokens/${chain}/${ticker.token_address}.png`;
                  } else {
                    // Final fallback to generated avatar
                    e.currentTarget.src = `https://ui-avatars.com/api/?name=${ticker.base_token.symbol || 'Token'}&background=random&color=fff&size=128`;
                  }
                }}
                alt={ticker.base_token.name || ticker.base_token.symbol}
                className="w-8 h-8 rounded-full object-cover"
              />
              <div>
                <p className="text-white text-sm font-medium">
                  {ticker.base_token.symbol}
                </p>
                <p className="text-gray-400 text-xs">
                  {ticker.base_token.name}
                </p>
              </div>
            </div>

            {/* Price + Change */}
            <div className="text-right">
              <p className="text-white text-sm font-mono">
                {ticker.price_usd !== undefined && ticker.price_usd !== null
                  ? `$${Number(ticker.price_usd).toFixed(6)}`
                  : "N/A"}
              </p>
              <p 
                className={`text-sm font-semibold ${
                  ticker.price_change?.h24 >= 0 ? "text-green-400" : "text-red-400"
                }`}
              >
                {ticker.price_change?.h24 !== undefined && ticker.price_change?.h24 !== null
                  ? `${ticker.price_change.h24 > 0 ? '+' : ''}${ticker.price_change.h24.toFixed(2)}%`
                  : "N/A"}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
