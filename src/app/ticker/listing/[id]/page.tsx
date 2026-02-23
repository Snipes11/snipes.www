"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { Typography } from "@material-tailwind/react";
import Ads from "@/app/components/Ads";
import TokenInfoPanel from "@/app/components/ui/TokenInfoPanel";
import SmartChartEmbed from "@/app/components/ui/SmartChartEmbed";
import usePairDetails from "@/app/utils/usePairDetails";

interface TradingData {
  price_usd?: number;
  market_cap?: number;
  fdv?: number;
  volume?: string;
  liquidity?: string;
  price_change?: string;
  txns?: string;
}

interface TokenListing {
  id: number;
  ticker: string;
  name: string;
  category: string;
  network: string;
  contract: string;
  description?: string;
  logoUrl?: string;
  logo_url?: string;
  pumpFunUrl?: string;
  chartUrl?: string;
  chart_url?: string;
  cgUrl?: string;
  coinGeckoId?: string;
  twitterUrl?: string;
  twitter_url?: string;
  websiteUrl?: string;
  website_url?: string;
  telegramUrl?: string;
  telegram_url?: string;
  discordUrl?: string;
  youtubeUrl?: string;
  launchDate: string;
  createdAt: string;
  trading_data?: TradingData;
}

export default function TokenListingPage() {
  const params = useParams();
  const id = params.id as string;

  const { data: listing, isLoading, error } = useQuery<TokenListing>({
    queryKey: ["token-listing", id],
    queryFn: async () => {
      const response = await axios.get(`/api/token-listings/${id}`);
      return response.data;
    },
  });

  // Fetch live pair details if we have the contract
  const { pairDetails: livePairDetails } = usePairDetails(
    listing?.network?.toLowerCase() || "solana",
    listing?.contract || ""
  );

  // Create combined pair details using listing data as fallback
  const pairDetails = livePairDetails || {
    id: listing?.id?.toString(),
    price_usd: listing?.trading_data?.price_usd,
    market_cap: listing?.trading_data?.market_cap,
    fdv: listing?.trading_data?.fdv,
    category: listing?.category,
    // Parse JSON strings from trading_data
    volume: listing?.trading_data?.volume ? (() => {
      try {
        return JSON.parse(listing.trading_data.volume);
      } catch (e) {
        return { h24: 0 };
      }
    })() : { h24: 0 },
    liquidity: listing?.trading_data?.liquidity ? (() => {
      try {
        return JSON.parse(listing.trading_data.liquidity);
      } catch (e) {
        return { usd: 0 };
      }
    })() : { usd: 0 },
    price_change: listing?.trading_data?.price_change ? (() => {
      try {
        return JSON.parse(listing.trading_data.price_change);
      } catch (e) {
        return { h24: 0, h6: 0, h1: 0, m5: 0 };
      }
    })() : { h24: 0, h6: 0, h1: 0, m5: 0 },
    txns: listing?.trading_data?.txns ? (() => {
      try {
        return JSON.parse(listing.trading_data.txns);
      } catch (e) {
        return { h24: { buys: 0, sells: 0 } };
      }
    })() : { h24: { buys: 0, sells: 0 } },
    trading_data: listing?.trading_data,
    base_token: {
      address: listing?.contract,
      name: listing?.name,
      symbol: listing?.ticker,
    },
    quote_token: {
      address: "So11111111111111111111111111111111111111112",
      name: listing?.network === "solana" ? "Solana" : "Unknown",
      symbol: listing?.network === "solana" ? "SOL" : "???",
    },
  };

  if (isLoading) {
    return (
      <div style={{ backgroundColor: "#0C0C0D" }} className="text-white min-h-screen">
        <Header />
        <main className="flex items-center justify-center min-h-[60vh]">
          <div className="text-gray-400">Loading token details...</div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div style={{ backgroundColor: "#0C0C0D" }} className="text-white min-h-screen">
        <Header />
        <main className="flex items-center justify-center min-h-[60vh]">
          <div className="text-red-400">Failed to load token listing</div>
        </main>
        <Footer />
      </div>
    );
  }

  // Build info object from listing data
  const tokenInfo = {
    imageUrl: listing.logo_url,
    websites: listing.website_url ? [{ url: listing.website_url }] : [],
    socials: [
      ...(listing.twitter_url ? [{ type: "twitter", url: listing.twitter_url }] : []),
      ...(listing.telegram_url ? [{ type: "telegram", url: listing.telegram_url }] : []),
    ],
  };

  const baseToken = pairDetails?.base_token;
  const quoteToken = pairDetails?.quote_token;

  const chainId = listing.network.toLowerCase();

  return (
    <div style={{ backgroundColor: "#0C0C0D" }} className="text-white min-h-screen">
      <Header />
      <Ads placement="top" />

      <div className="flex flex-col lg:flex-row gap-4 px-2 lg:px-6 mb-2">
        {/* Chart Column */}
        <div className="w-full lg:w-3/4">
          <div className="relative p-2 rounded-lg" style={{ backgroundColor: '#1C1C22' }}>
            {listing.contract || listing.token_address ? (
              <iframe
                src={`https://app.guardis.finance/chart/solana/${listing.contract || listing.token_address}?embed=true&theme=dark&interval=5m`}
                className="w-full h-[600px] border-0 rounded-lg"
                title="Guardis Chart"
                allow="fullscreen"
              />
            ) : listing.chart_url ? (
              <iframe
                src={`${listing.chart_url}?embed=1&theme=dark&trades=0&info=0`}
                className="w-full h-[600px] border-0 rounded-lg"
                title="Chart"
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-[600px]">
                <div className="text-red-400 text-lg mb-4">📊 Chart Currently Unavailable</div>
                <div className="text-gray-400 mb-2 text-center">This token may be too new to have sufficient trading data for chart display.</div>
                <div className="text-gray-500 text-sm text-center max-w-md">
                  Charts require active trading and liquidity. New tokens typically need several transactions before chart data becomes available.
                </div>
                <div className="mt-4 px-4 py-2 bg-blue-900/20 border border-blue-500/30 rounded-lg text-blue-300 text-sm">
                  💡 Try refreshing in a few minutes or check back later
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Token Info Sidebar */}
        <div className="w-full lg:w-1/4">
          <TokenInfoPanel
            id={listing.id.toString()}
            info={tokenInfo}
            base_token={baseToken}
            quote_token={quoteToken}
            chainId={chainId}
            pairAddress={listing.contract}
            pairDetails={pairDetails}
          />
        </div>
      </div>

      <div className="px-2 lg:px-6">
        <Ads placement="bottom" />
      </div>

      <Footer />
    </div>
  );
}
