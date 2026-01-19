import { useQuery } from "@tanstack/react-query";
import axios from "axios";

interface TokenListing {
  id: number;
  ticker: string;
  name: string;
  category: string;
  network: string;
  contract: string;
  logoUrl?: string;
  pumpFunUrl?: string;
  cgUrl?: string;
  twitterUrl?: string;
  websiteUrl?: string;
  launchDate: string;
  createdAt: string;
  trading_data?: {
    price_usd?: string | number;
    price_change?: string; // JSON string with h6, h24
    volume?: string; // JSON string with h24, h6, h1, m5
    market_cap?: string | number;
    liquidity?: string; // JSON string
    fdv?: string | number;
  };
}

// Helper to parse trading data
function parseTrading(listing: any): TokenListing {
  if (!listing.trading_data) return listing;

  const parsed = { ...listing };
  const td = listing.trading_data;

  // Parse numeric strings
  parsed.trading_data = {
    price_usd: typeof td.price_usd === 'string' ? parseFloat(td.price_usd) : td.price_usd,
    market_cap: typeof td.market_cap === 'string' ? parseFloat(td.market_cap) : td.market_cap,
    fdv: typeof td.fdv === 'string' ? parseFloat(td.fdv) : td.fdv,
  };

  // Parse JSON strings
  try {
    if (td.price_change) {
      const priceChange = typeof td.price_change === 'string' ? JSON.parse(td.price_change) : td.price_change;
      parsed.trading_data.price_change_24h = priceChange.h24;
    }
  } catch (e) { /* ignore */ }

  try {
    if (td.volume) {
      const volume = typeof td.volume === 'string' ? JSON.parse(td.volume) : td.volume;
      parsed.trading_data.volume_24h = volume.h24;
    }
  } catch (e) { /* ignore */ }

  try {
    if (td.liquidity) {
      const liquidity = typeof td.liquidity === 'string' ? JSON.parse(td.liquidity) : td.liquidity;
      parsed.trading_data.liquidity = liquidity.usd;
    }
  } catch (e) { /* ignore */ }

  return parsed;
}

const fetchTokenListings = async (limit: number = 10, category?: string) => {
  const url = `/api/token-listings?limit=${limit}${category ? `&category=${category}` : ""}`;
  
  console.log(`🔍 Fetching token listings from:`, url);
  
  const response = await axios.get(url);
  
  console.log(`📦 Full API Response:`, response.data);
  
  const listings = response.data.data || response.data || [];
  
  if (Array.isArray(listings)) {
    console.log(`✅ Received ${listings.length} token listings`);
    if (listings.length > 0) {
      console.log(`📊 Sample listing (raw):`, listings[0]?.trading_data);
    }
    
    // Parse trading data for all listings
    const parsed = listings.map(parseTrading);
    
    if (parsed.length > 0) {
      console.log(`📈 Parsed trading data:`, parsed[0]?.trading_data);
    }
    
    return parsed;
  }
  
  return [];
};

export const useTokenListings = (limit: number = 10, category?: string) => {
  const { data, error, isPending, isFetching } = useQuery({
    queryKey: ["token-listings", limit, category],
    queryFn: () => fetchTokenListings(limit, category),
    refetchInterval: 60000, // 1 minute
  });

  return {
    listings: (data as TokenListing[]) ?? [],
    loading: isPending || isFetching,
    error: error instanceof Error ? error.message : null,
  };
};
