/* eslint-disable @next/next/no-img-element */
"use client";

import { Card, Typography } from "@material-tailwind/react";
import { useRouter } from "next/navigation";
import { useTokenListings } from "@/app/utils/useTokenListings";
import { FaGlobe, FaTelegram } from "react-icons/fa";
import { FaSquareXTwitter } from "react-icons/fa6";

interface TokenListingDisplay {
  id: number;
  ticker: string;
  name: string;
  category: string;
  network: string;
  contract: string;
  logoUrl?: string;
  logo_url?: string; // Backend might use snake_case
  pumpFunUrl?: string;
  pump_fun_url?: string; // Backend might use snake_case
  cgUrl?: string;
  cg_url?: string;
  twitterUrl?: string;
  twitter_url?: string;
  websiteUrl?: string;
  website_url?: string;
  telegramUrl?: string;
  telegram_url?: string;
  launchDate: string;
  createdAt: string;
  trading_data?: {
    price_usd?: number;
    volume_24h?: number;
    price_change_24h?: number;
    market_cap?: number;
    liquidity?: number;
    fdv?: number;
  };
}

export default function TokenListingCard({
  title,
  category,
  limit = 5,
}: {
  title: string;
  category?: string;
  limit?: number;
}) {
  const { listings, loading, error } = useTokenListings(limit, category);
  const router = useRouter();

  if (loading) return (
    <Card 
      style={{ backgroundColor: '#1C1C22' }} 
      className="p-4 rounded-lg w-full border border-gray-700 mt-2"
      {...({} as any)}
    >
      <Typography 
        variant="h6" 
        className="text-white mb-4"
        {...({} as any)}
      >
        {title}
      </Typography>
      <div className="text-center py-8 text-gray-400">Loading...</div>
    </Card>
  );
  
  if (error) return (
    <Card 
      style={{ backgroundColor: '#1C1C22' }} 
      className="p-4 rounded-lg w-full border border-gray-700 mt-2"
      {...({} as any)}
    >
      <Typography 
        variant="h6" 
        className="text-white mb-4"
        {...({} as any)}
      >
        {title}
      </Typography>
      <div className="text-center py-8 text-gray-400">Error: {error}</div>
    </Card>
  );

  if (!listings || listings.length === 0) return (
    <Card 
      style={{ backgroundColor: '#1C1C22' }} 
      className="p-4 rounded-lg w-full border border-gray-700 mt-2"
      {...({} as any)}
    >
      <Typography 
        variant="h6" 
        className="text-white mb-4"
        {...({} as any)}
      >
        {title}
      </Typography>
      <div className="text-center py-8 text-gray-400">No new listings yet</div>
    </Card>
  );

  const handleTokenClick = (listing: TokenListingDisplay) => {
    // Navigate to the token listing detail page with chart
    router.push(`/ticker/listing/${listing.id}`);
  };

  return (
    <Card 
      style={{ backgroundColor: '#1C1C22' }} 
      className="p-4 rounded-lg w-full border border-gray-700 mt-2"
      {...({} as any)}
    >
      {/* Card Title */}
      <Typography 
        variant="h6" 
        className="text-white mb-4"
        {...({} as any)}
      >
        {title}
      </Typography>

      {/* List of Token Listings */}
      <div className="space-y-2">
        {listings.slice(0, limit).map((listing: any, index: number) => {
          // Handle both camelCase and snake_case from backend
          const logoUrl = listing.logoUrl || listing.logo_url;
          const websiteUrl = listing.websiteUrl || listing.website_url;
          const twitterUrl = listing.twitterUrl || listing.twitter_url;
          const telegramUrl = listing.telegramUrl || listing.telegram_url;
          const cgUrl = listing.cgUrl || listing.cg_url;

          return (
            <div
              key={listing.id}
              onClick={() => handleTokenClick(listing)}
              style={{ backgroundColor: '#39393E' }}
              className="flex items-center justify-between p-3 rounded-md hover:opacity-80 transition cursor-pointer"
            >
              {/* Rank + Icon + Details */}
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                <Typography 
                  className="text-gray-400 text-sm font-mono flex-shrink-0"
                  {...({} as any)}
                >{`#${
                  index + 1
                }`}</Typography>
                <img
                  src={logoUrl || `https://ui-avatars.com/api/?name=${listing.ticker}&background=random&color=fff`}
                  onError={(e) => {
                    e.currentTarget.src = `https://ui-avatars.com/api/?name=${listing.ticker}&background=random&color=fff`;
                  }}
                  alt={listing.name}
                  className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Typography 
                      className="text-white text-sm font-medium truncate"
                      {...({} as any)}
                    >
                      {listing.ticker}
                    </Typography>
                    <span className="text-xs px-2 py-0.5 rounded bg-tickerGreen/20 text-tickerGreen flex-shrink-0">
                      {listing.category}
                    </span>
                  </div>
                  <Typography 
                    className="text-gray-400 text-xs truncate"
                    {...({} as any)}
                  >
                    {listing.name}
                  </Typography>
                  {/* Trading Data */}
                  {listing.trading_data && (
                    <div className="flex items-center gap-2 mt-1">
                      {listing.trading_data.price_usd !== undefined && (
                        <span className="text-xs text-green-400">
                          ${listing.trading_data.price_usd < 0.01 
                            ? listing.trading_data.price_usd.toExponential(2)
                            : listing.trading_data.price_usd.toFixed(4)}
                        </span>
                      )}
                      {listing.trading_data.volume_24h !== undefined && (
                        <span className="text-xs text-gray-400">
                          Vol: ${listing.trading_data.volume_24h >= 1000000
                            ? `${(listing.trading_data.volume_24h / 1000000).toFixed(2)}M`
                            : listing.trading_data.volume_24h >= 1000
                            ? `${(listing.trading_data.volume_24h / 1000).toFixed(2)}K`
                            : listing.trading_data.volume_24h.toFixed(0)}
                        </span>
                      )}
                      {listing.trading_data.price_change_24h !== undefined && (
                        <span className={`text-xs font-semibold ${
                          listing.trading_data.price_change_24h >= 0 
                            ? 'text-green-400' 
                            : 'text-red-400'
                        }`}>
                          {listing.trading_data.price_change_24h >= 0 ? '+' : ''}
                          {listing.trading_data.price_change_24h.toFixed(2)}%
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Social Links */}
              <div className="flex items-center gap-2 ml-2 flex-shrink-0">
                {websiteUrl && (
                  <a 
                    href={websiteUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-gray-400 hover:text-white transition"
                  >
                    <FaGlobe size={16} />
                  </a>
                )}
                {twitterUrl && (
                  <a 
                    href={twitterUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-gray-400 hover:text-tickerGreen transition"
                  >
                    <FaSquareXTwitter size={16} />
                  </a>
                )}
                {telegramUrl && (
                  <a 
                    href={telegramUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-gray-400 hover:text-tickerGreen transition"
                  >
                    <FaTelegram size={16} />
                  </a>
                )}
                {cgUrl && (
                  <a 
                    href={cgUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-gray-400 hover:text-green-400 transition text-xs font-semibold"
                    title="CoinGecko"
                  >
                    CG
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
