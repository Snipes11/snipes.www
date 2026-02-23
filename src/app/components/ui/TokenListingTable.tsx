/* eslint-disable @next/next/no-img-element */
"use client";

import { Card, Typography } from "@material-tailwind/react";
import { useRouter } from "next/navigation";
import { useTokenListings } from "@/app/utils/useTokenListings";
import { useEffect, useState } from "react";
import axios from "axios";

interface TokenListing {
  id: number;
  ticker: string;
  name: string;
  category: string;
  network: string;
  contract_address: string;
  contract?: string; // fallback
  logo_url?: string;
  logoUrl?: string; // fallback
  launchDate: string;
  createdAt: string;
  created_at?: string;
  trading_data?: {
    price_usd?: string;
    market_cap?: string;
    fdv?: string;
    volume?: string; // JSON string
    liquidity?: string; // JSON string
    price_change?: string; // JSON string
    txns?: string; // JSON string
  };
}

interface DexData {
  price_usd?: string;
  volume?: { h24?: number };
  liquidity?: { usd?: number };
  market_cap?: number;
  txns?: { h24?: { buys?: number; sells?: number } };
  price_change?: { m5?: number; h1?: number; h6?: number; h24?: number };
}

export default function TokenListingTable({
  title,
  category,
  limit = 20,
  maxAgeDays,
}: {
  title: string;
  category?: string;
  limit?: number;
  maxAgeDays?: number;
}) {
  const { listings: rawListings, loading, error } = useTokenListings(limit, category, maxAgeDays);
  const listings = rawListings as TokenListing[];
  const [liveData, setLiveData] = useState<Record<string, DexData>>({});
  const router = useRouter();

  // Fetch live data from CoinGecko for each token, using stored trading_data as fallback
  // Guardis API is used for real-time order book & OHLC candles in dedicated chart routes.
  useEffect(() => {
    if (!listings || listings.length === 0) return;

    const CG_PLATFORM_MAP: Record<string, string> = {
      ethereum: 'ethereum', eth: 'ethereum',
      bsc: 'binance-smart-chain', bnb: 'binance-smart-chain',
      solana: 'solana', sol: 'solana', base: 'base',
    };
    const CG_BASE = 'https://api.coingecko.com/api/v3';
    const CG_HEADERS = { Accept: 'application/json', 'User-Agent': 'TickerBooster/1.0' };

    const fetchLiveData = async () => {
      // Batch CoinGecko lookups by platform
      const byPlatform = new Map<string, TokenListing[]>();
      for (const listing of listings) {
        const net = listing.network?.toLowerCase() || 'solana';
        const platform = CG_PLATFORM_MAP[net] ?? 'solana';
        if (!byPlatform.has(platform)) byPlatform.set(platform, []);
        byPlatform.get(platform)!.push(listing);
      }

      const liveMap: Record<string, DexData> = {};

      for (const [platform, group] of byPlatform) {
        const addresses = group
          .map(l => l.contract_address || l.contract)
          .filter(Boolean) as string[];
        if (addresses.length === 0) continue;
        try {
          const priceRes = await axios.get(`${CG_BASE}/simple/token_price/${platform}`, {
            params: {
              contract_addresses: addresses.join(','),
              vs_currencies: 'usd',
              include_market_cap: true,
              include_24hr_vol: true,
              include_24hr_change: true,
            },
            timeout: 10000,
            headers: CG_HEADERS,
          });
          for (const [addr, data] of Object.entries(priceRes.data as Record<string, any>)) {
            liveMap[addr.toLowerCase()] = {
              price_usd: data.usd != null ? String(data.usd) : undefined,
              market_cap: data.usd_market_cap ?? undefined,
              volume: { h24: data.usd_24h_vol ?? 0 },
              liquidity: { usd: 0 },
              price_change: { h24: data.usd_24h_change ?? 0, m5: 0, h1: 0, h6: 0 },
              txns: { h24: { buys: 0, sells: 0 } },
            };
          }
        } catch (e) {
          console.warn(`⚠️ CoinGecko fetch failed for ${platform}:`, e);
        }
      }

      const dataPromises = listings.map(async (listing) => {
        const contractAddr = (listing.contract_address || listing.contract || '').toLowerCase();
        if (contractAddr && liveMap[contractAddr]) {
          return { contract: listing.contract_address || listing.contract || '', data: liveMap[contractAddr], isLive: true };
        }
        
        // Use already parsed data from useTokenListings instead of trying to parse again
        if (listing.trading_data) {
          const storedData: DexData = {
            price_usd: String(listing.trading_data.price_usd || ''),
            market_cap: Number(listing.trading_data.market_cap || 0),
            // Use the flattened fields that useTokenListings already parsed
            volume: { h24: (listing.trading_data as any).volume_24h || 0 },
            liquidity: { usd: Number(listing.trading_data.liquidity || 0) },
            price_change: { 
              h24: (listing.trading_data as any).price_change_24h || 0,
              h6: 0,
              h1: 0,
              m5: 0
            },
            txns: { h24: { buys: 0, sells: 0 } }, // Default since no txn data in listings
          };
          console.log(`Using pre-parsed data for ${listing.ticker}:`, storedData);
          return { contract: listing.contract_address || listing.contract || '', data: storedData, isLive: false };
        }
        return { contract: listing.contract_address || listing.contract || '', data: null, isLive: false };
      });

      const results = await Promise.all(dataPromises);
      const dataMap: Record<string, DexData> = {};
      results.forEach((result) => {
        if (result.data && result.contract) {
          dataMap[result.contract] = result.data;
        }
      });
      setLiveData(dataMap);
    };

    fetchLiveData();
    // CoinGecko free tier — refresh every 60 seconds
    const interval = setInterval(fetchLiveData, 60000);
    return () => clearInterval(interval);
  }, [listings]);

  const formatPrice = (price?: string) => {
    if (!price) return "-";
    const num = parseFloat(price);
    if (isNaN(num)) return "-";
    if (num < 0.00001) return `$${num.toFixed(8)}`;
    if (num < 0.001) return `$${num.toFixed(6)}`;
    if (num < 1) return `$${num.toFixed(4)}`;
    return `$${num.toFixed(2)}`;
  };

  const formatNumber = (num?: number) => {
    if (!num) return "-";
    if (num >= 1000000) return `$${(num / 1000000).toFixed(2)}M`;
    if (num >= 1000) return `$${(num / 1000).toFixed(1)}K`;
    return `$${num.toFixed(0)}`;
  };

  const formatAge = (dateString: string) => {
    const now = new Date();
    const created = new Date(dateString);
    const diffMs = now.getTime() - created.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    return `${diffDays}d`;
  };

  const formatPercentage = (value?: number) => {
    if (value === undefined) return "-";
    const color = value >= 0 ? "text-green-400" : "text-red-400";
    const sign = value >= 0 ? "+" : "";
    return <span className={color}>{sign}{value.toFixed(1)}%</span>;
  };

  if (loading) {
    return (
      <Card style={{ backgroundColor: '#1C1C22' }} className="p-4 rounded-lg w-full border border-gray-700 mt-2" placeholder="" onPointerEnterCapture={undefined} onPointerLeaveCapture={undefined} onResize={undefined} onResizeCapture={undefined}>
        <Typography variant="h6" className="text-white mb-4" placeholder="" onPointerEnterCapture={undefined} onPointerLeaveCapture={undefined} onResize={undefined} onResizeCapture={undefined}>{title}</Typography>
        <div className="text-center py-8 text-gray-400">Loading...</div>
      </Card>
    );
  }
  
  if (error) {
    return (
      <Card style={{ backgroundColor: '#1C1C22' }} className="p-4 rounded-lg w-full border border-gray-700 mt-2" placeholder="" onPointerEnterCapture={undefined} onPointerLeaveCapture={undefined} onResize={undefined} onResizeCapture={undefined}>
        <Typography variant="h6" className="text-white mb-4" placeholder="" onPointerEnterCapture={undefined} onPointerLeaveCapture={undefined} onResize={undefined} onResizeCapture={undefined}>{title}</Typography>
        <div className="text-center py-8 text-gray-400">Error: {error}</div>
      </Card>
    );
  }

  if (!listings || listings.length === 0) {
    return (
      <Card style={{ backgroundColor: '#1C1C22' }} className="p-4 rounded-lg w-full border border-gray-700 mt-2" placeholder="" onPointerEnterCapture={undefined} onPointerLeaveCapture={undefined} onResize={undefined} onResizeCapture={undefined}>
        <Typography variant="h6" className="text-white mb-4" placeholder="" onPointerEnterCapture={undefined} onPointerLeaveCapture={undefined} onResize={undefined} onResizeCapture={undefined}>{title}</Typography>
        <div className="text-center py-8 text-gray-400">No new listings yet</div>
      </Card>
    );
  }

  return (
    <Card style={{ backgroundColor: '#1C1C22' }} className="p-4 rounded-lg w-full border border-gray-700 mt-2" placeholder="" onPointerEnterCapture={undefined} onPointerLeaveCapture={undefined} onResize={undefined} onResizeCapture={undefined}>
      <Typography variant="h6" className="text-white mb-4" placeholder="" onPointerEnterCapture={undefined} onPointerLeaveCapture={undefined} onResize={undefined} onResizeCapture={undefined}>{title}</Typography>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-700">
              <th className="text-left py-3 px-2 text-gray-400 font-medium">#</th>
              <th className="text-left py-3 px-2 text-gray-400 font-medium">TOKEN</th>
              <th className="text-right py-3 px-2 text-gray-400 font-medium">PRICE</th>
              <th className="text-right py-3 px-2 text-gray-400 font-medium">AGE</th>
              <th className="text-right py-3 px-2 text-gray-400 font-medium">TXNS</th>
              <th className="text-right py-3 px-2 text-gray-400 font-medium">VOLUME</th>
              <th className="text-right py-3 px-2 text-gray-400 font-medium">5M</th>
              <th className="text-right py-3 px-2 text-gray-400 font-medium">1H</th>
              <th className="text-right py-3 px-2 text-gray-400 font-medium">6H</th>
              <th className="text-right py-3 px-2 text-gray-400 font-medium">24H</th>
              <th className="text-right py-3 px-2 text-gray-400 font-medium">LIQUIDITY</th>
              <th className="text-right py-3 px-2 text-gray-400 font-medium">MCAP</th>
            </tr>
          </thead>
          <tbody>
            {listings.slice(0, limit).map((listing, index) => {
              const contractAddr = listing.contract_address || listing.contract || '';
              const data = liveData[contractAddr];
              console.log(`Rendering ${listing.ticker} with contract ${contractAddr}:`, data);
              console.log(`Available data fields:`, data ? Object.keys(data) : 'no data');
              
              const totalTxns = data?.txns?.h24 
                ? (data.txns.h24.buys || 0) + (data.txns.h24.sells || 0)
                : undefined;
              
              // Handle both camelCase and snake_case from backend
              const logoUrl = listing.logo_url || listing.logoUrl;
              const createdAt = listing.created_at || listing.createdAt;

              return (
                <tr
                  key={listing.id}
                  onClick={() => router.push(`/ticker/listing/${listing.id}`)}
                  className="border-b border-gray-800 hover:bg-gray-800/50 cursor-pointer transition"
                >
                  <td className="py-3 px-2 text-gray-400">{index + 1}</td>
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2">
                      <img
                        src={logoUrl || `https://ui-avatars.com/api/?name=${listing.ticker}&background=random&color=fff`}
                        onError={(e) => {
                          e.currentTarget.src = `https://ui-avatars.com/api/?name=${listing.ticker}&background=random&color=fff`;
                        }}
                        alt={listing.name}
                        className="w-6 h-6 rounded-full"
                      />
                      <div>
                        <div className="text-white font-medium">{listing.ticker}</div>
                        <div className="text-gray-500 text-xs">{listing.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-right text-white font-mono">
                    {formatPrice(data?.price_usd)}
                  </td>
                  <td className="py-3 px-2 text-right text-gray-400">
                    {formatAge(createdAt || listing.createdAt)}
                  </td>
                  <td className="py-3 px-2 text-right text-white">
                    {totalTxns ? totalTxns.toLocaleString() : "-"}
                  </td>
                  <td className="py-3 px-2 text-right text-white">
                    {formatNumber(data?.volume?.h24)}
                  </td>
                  <td className="py-3 px-2 text-right">
                    {formatPercentage(data?.price_change?.m5)}
                  </td>
                  <td className="py-3 px-2 text-right">
                    {formatPercentage(data?.price_change?.h1)}
                  </td>
                  <td className="py-3 px-2 text-right">
                    {formatPercentage(data?.price_change?.h6)}
                  </td>
                  <td className="py-3 px-2 text-right">
                    {formatPercentage(data?.price_change?.h24)}
                  </td>
                  <td className="py-3 px-2 text-right text-white">
                    {formatNumber(data?.liquidity?.usd)}
                  </td>
                  <td className="py-3 px-2 text-right text-white">
                    {formatNumber(data?.market_cap)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
