/* eslint-disable @next/next/no-img-element */
"use client";
import { Typography, Chip, Avatar } from "@material-tailwind/react";
import React from "react";
import { FaHotjar } from "react-icons/fa";
import useActiveTickers from "../utils/useActiveTickers";
import { useRouter } from "next/navigation";
import { getTickerImage } from "../utils/getTickerImage";

export default function HotTickersBanner() {
  const { tickers, loading, error } = useActiveTickers("recent");
  const router = useRouter();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div style={{ backgroundColor: '#0D0C0F' }} className="py-4 rounded-md mt-2 flex items-center space-x-3 px-6 overflow-x-auto scrollbar-hide">
      <div className="flex items-start space-x-2">
        <FaHotjar className="text-tickerGreen mt-1 text-3xl" />
      </div>
      {tickers?.map((ticker, index) => (
        <div key={ticker.id} className="relative flex items-center">
          <div
            onClick={() => {
              router.push(
                `/ticker/pair/${ticker.chain_id}/${ticker.pair_address}`
              );
            }}
          >
            <Chip
              value={
                <div className="flex items-center justify-center space-x-2">
                  <img 
                    src={getTickerImage(ticker)}
                    alt={ticker.base_token.symbol}
                    className="w-6 h-6 rounded-full object-cover"
                    onError={(e) => {
                      // Try DexScreener CDN first
                      if (ticker?.token_address && !e.currentTarget.src.includes('dexscreener')) {
                        const chain = ticker?.chain_id?.toLowerCase() || 'solana';
                        e.currentTarget.src = `https://dd.dexscreener.com/ds-data/tokens/${chain}/${ticker.token_address}.png`;
                      } else {
                        // Final fallback to generated avatar
                        e.currentTarget.src = `https://ui-avatars.com/api/?name=${ticker.base_token.symbol || 'T'}&background=random&color=fff&size=128`;
                      }
                    }}
                  />
                  <span className="font-semibold">
                    {ticker.base_token.name || ticker.base_token.symbol}
                  </span>
                </div>
              }
              style={{ backgroundColor: '#1D1C23' }}
              className="text-sm text-white font-semibold px-4 py-3 min-w-[100px] rounded-lg shadow-md cursor-pointer"
            />
          </div>
          {/* Numérotation dynamique */}
          <div className="absolute top-0 left-0 bg-black text-white text-xs font-bold px-1 rounded-full">
            #{index + 1}
          </div>

          <div className="absolute top-1 right-1 bg-white rounded-full outline outline-1 outline-gray-200">
            <img
              src={
                ticker.chain_id === "ethereum"
                  ? "https://cdn.worldvectorlogo.com/logos/ethereum-eth.svg"
                  : ticker.chain_id === "bsc"
                  ? "https://cryptologos.cc/logos/bnb-bnb-logo.svg?v=040"
                  : "https://cdn.worldvectorlogo.com/logos/solana.svg"
              }
              alt="Ethereum"
              className="w-3 h-3 rounded-full"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
