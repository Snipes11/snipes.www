import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Ticker } from "../interface/TickerInterface";
import { getFallbackAvatar } from "./getTickerImage";

// Route ALL data calls through the Next.js proxy so the server-side transform runs
// and CORS is never an issue.  Direct backend base kept only for comment reference.
// Backend base: http://localhost:3001 (used server-side in /api/market/* routes)
const MARKET_PROXY_BASE = '/api/market';

interface BackendToken {
  id: number;
  ticker: string;
  name: string;
  category: string;
  description: string;
  contract_address: string;
  network: string;
  status: string;
  launch_date: string;
  price_usd?: number;
  market_cap?: number;
  volume_24h?: number;
  // Image fields returned by the backend
  logoUrl?: string;
  logo_url?: string;
  logo?: string;
  image?: string;
  image_url?: string;
  imageUrl?: string;
  token_logo?: string;
  token_image?: string;
}

interface BackendResponse {
  data: BackendToken[];
  meta: {
    page: number;
    size: number;
    totalPages: number;
    totalItems: number;
  };
}

// Transform backend token to frontend Ticker format
const transformBackendToken = (token: BackendToken): Ticker => {
  // Resolve real image URL from backend token fields
  const getTokenImage = (token: BackendToken): string => {
    const candidates = [
      token.logoUrl,
      token.logo_url,
      token.logo,
      token.image,
      token.image_url,
      token.imageUrl,
      token.token_logo,
      token.token_image,
    ];
    for (const img of candidates) {
      if (img && typeof img === 'string' && img.trim() !== '') {
        return img;
      }
    }
    return getFallbackAvatar(token.ticker || 'Token');
  };

  // Resolve image URL for this token
  const baseTokenImage = getTokenImage(token);

  return {
    id: Number(token.id),
    symbol: token.ticker,
    pair_address: token.contract_address,
    token_address: token.contract_address,
    chain_id: token.network === 'Solana' ? 'solana' : 'ethereum',
    dex_id: 'backend',
    // base_token — only fields defined in Ticker interface
    base_token: {
      address: token.contract_address,
      name: token.name,
      symbol: token.ticker,
    },
    // quote_token — only fields defined in Ticker interface
    quote_token: {
      address: token.network === 'Solana' ? 'So11111111111111111111111111111111111111112' : '0x0000000000000000000000000000000000000000',
      name: token.network === 'Solana' ? 'Wrapped SOL' : 'Ethereum',
      symbol: token.network === 'Solana' ? 'SOL' : 'ETH',
    },
    // Price and market data
    price_usd: String(token.price_usd ?? 0),
    price_native: String(token.price_usd ?? 0),
    market_cap: String(token.market_cap ?? 0),
    fdv: String(token.market_cap ?? 0),
    price_change: { m5: 0, h1: 0, h6: 0, h24: 0 },
    // Volume
    volume: {
      m5: 0,
      h24: token.volume_24h ?? 0,
      h6: (token.volume_24h ?? 0) * 0.25,
      h1: (token.volume_24h ?? 0) * 0.04,
    },
    // Transaction data placeholder
    txns: {
      m5: { buys: 0, sells: 0 },
      h24: { buys: 0, sells: 0 },
      h6: { buys: 0, sells: 0 },
      h1: { buys: 0, sells: 0 },
    },
    // Liquidity
    liquidity: {
      usd: token.market_cap || 0,
      base: 0,
      quote: 0,
    },
    // info — imageUrl is the standard field in Ticker.info, used by getTickerImage
    info: {
      socials: [],
      imageUrl: baseTokenImage,
      websites: [],
    },
    // Timestamps
    created_at: token.launch_date,
    pair_created_at: token.launch_date,
    updated_at: token.launch_date,
    boost_end_timestamp: null,
    // Category mapping
    category: token.category.toLowerCase(),
  };
};

// ─── CoinGecko platform map ───────────────────────────────────────────────
const CG_PLATFORM_MAP: Record<string, string> = {
  ethereum: 'ethereum',
  eth: 'ethereum',
  bsc: 'binance-smart-chain',
  bnb: 'binance-smart-chain',
  solana: 'solana',
  sol: 'solana',
  base: 'base',
};

/**
 * Enrich tokens with real market data from CoinGecko (prices, volume, market cap, images).
 * DexScreener is used as primary source in API routes.
 *
 * CoinGecko  → price, volume 24h, market cap, price change 24h, image
 * DexScreener → real-time pair data (handled in API routes)
 * Internal charts → OHLC candles via /api/charts routes
 */
const enrichWithCoinGecko = async (tokens: Ticker[]): Promise<Ticker[]> => {
  if (tokens.length === 0) {
    console.warn('⚠️ [CoinGecko] No tokens to enrich - received empty array');
    return tokens;
  }

  console.log(`🔄 [CoinGecko] Starting enrichment for ${tokens.length} tokens`);

  // Group tokens by network so we can batch by CG platform
  const byNetwork = new Map<string, Ticker[]>();
  for (const token of tokens) {
    const net = (token.chain_id || 'solana').toLowerCase();
    const platform = CG_PLATFORM_MAP[net] ?? 'solana';
    if (!byNetwork.has(platform)) byNetwork.set(platform, []);
    byNetwork.get(platform)!.push(token);
  }
  
  console.log(`📊 [CoinGecko] Grouped by network:`, Array.from(byNetwork.keys()));

  const enrichmentMap = new Map<string, {
    imageUrl?: string;
    price?: number;
    volume24h?: number;
    marketCap?: number;
    priceChange24h?: number;
  }>();

  const CG_BASE = 'https://api.coingecko.com/api/v3';
  const CG_HEADERS = { Accept: 'application/json', 'User-Agent': 'TickerBooster/1.0' };
  // CoinGecko free tier allows up to 250 addresses per call
  const chunkSize = 100;

  for (const [platform, platformTokens] of byNetwork) {
    const addresses = platformTokens
      .map(t => t.token_address)
      .filter(Boolean) as string[];

    for (let i = 0; i < addresses.length; i += chunkSize) {
      const chunk = addresses.slice(i, i + chunkSize);
      try {
        console.log(`📡 [CoinGecko] Fetching prices for ${chunk.length} ${platform} tokens...`);
        
        // Batch price + market data by contract address
        const priceRes = await axios.get(`${CG_BASE}/simple/token_price/${platform}`, {
          params: {
            contract_addresses: chunk.join(','),
            vs_currencies: 'usd',
            include_market_cap: true,
            include_24hr_vol: true,
            include_24hr_change: true,
          },
          timeout: 10000,
          headers: CG_HEADERS,
        });

        const enrichedCount = Object.keys(priceRes.data || {}).length;
        console.log(`✅ [CoinGecko] Enriched ${enrichedCount}/${chunk.length} tokens on ${platform}`);

        for (const [addr, data] of Object.entries(priceRes.data as Record<string, any>)) {
          enrichmentMap.set(addr.toLowerCase(), {
            price: data.usd ?? undefined,
            volume24h: data.usd_24h_vol ?? undefined,
            marketCap: data.usd_market_cap ?? undefined,
            priceChange24h: data.usd_24h_change ?? 0,
          });
        }
      } catch (e: any) {
        // More robust error logging
        const errorDetails: any = {
          message: e.message || 'Unknown error',
          errorType: e.name || 'Error',
        };
        
        if (e.response) {
          // HTTP error response
          errorDetails.status = e.response.status;
          errorDetails.statusText = e.response.statusText;
          errorDetails.data = e.response.data;
        } else if (e.request) {
          // Request was made but no response received
          errorDetails.type = 'No response received';
        } else {
          // Something else happened
          errorDetails.type = 'Request setup error';
        }
        
        if (e.code) errorDetails.code = e.code; // Network errors like ETIMEDOUT
        
        console.warn(`⚠️ [CoinGecko] Price enrichment failed for ${platform} (${chunk.length} tokens):`, errorDetails);
        // Continue with next batch instead of breaking
      }
    }
    // Note: per-token image lookup removed — images come from backend logoUrl fields
    // and the batch price call above already covers price/volume/mcap enrichment.
  }

  return tokens.map(token => {
    const addr = token.token_address?.toLowerCase();
    const enriched = addr ? enrichmentMap.get(addr) : undefined;
    
    if (enriched && enriched.price !== undefined) {
      console.log(`💰 [CoinGecko] ${token.symbol}: $${enriched.price} | MCap: $${enriched.marketCap} | Vol: $${enriched.volume24h}`);
    } else if (addr) {
      console.warn(`⚠️ [CoinGecko] No data found for ${token.symbol} (${addr})`);
    }
    
    if (!enriched) return token;

    return {
      ...token,
      price_usd: enriched.price !== undefined ? String(enriched.price) : token.price_usd,
      market_cap: enriched.marketCap !== undefined ? String(enriched.marketCap) : token.market_cap,
      fdv: enriched.marketCap !== undefined ? String(enriched.marketCap) : token.fdv,
      volume: {
        ...token.volume,
        h24: enriched.volume24h !== undefined ? enriched.volume24h : (token.volume?.h24 ?? 0),
        h6: enriched.volume24h !== undefined ? enriched.volume24h * 0.25 : (token.volume?.h6 ?? 0),
        h1: enriched.volume24h !== undefined ? enriched.volume24h * 0.04 : (token.volume?.h1 ?? 0),
        m5: token.volume?.m5 ?? 0,
      },
      price_change: {
        ...token.price_change,
        h24: enriched.priceChange24h ?? token.price_change?.h24 ?? 0,
      },
      liquidity: { ...token.liquidity },
      info: {
        ...token.info,
        imageUrl: enriched.imageUrl || token.info?.imageUrl || undefined,
      },
    };
  });
};

// Map frontend category keys to backend-expected casing
const CATEGORY_MAP: Record<string, string> = {
  ai: 'AI',
  meme: 'Meme',
  gamefi: 'GameFi',
  blockchain: 'Blockchain',
  utility: 'Utility',
};

// Market segments that map to their own proxy path
const MARKET_SEGMENTS = new Set(['all', 'trending', 'gainers', 'losers', 'new']);

/**
 * Fetch tokens through the Next.js /api/market/* proxy.
 * The proxy handles the backend transform, so we receive Ticker objects directly.
 */
const fetchBackendTokens = async (category?: string, limit: number = 100): Promise<Ticker[]> => {
  try {
    const lower = (category || 'all').toLowerCase();
    // Decide whether this is a market segment path or a token category filter
    const segment = MARKET_SEGMENTS.has(lower) ? lower : 'all';
    const tokenCategory = !MARKET_SEGMENTS.has(lower) ? CATEGORY_MAP[lower] : undefined;

    const params = new URLSearchParams({ limit: String(limit) });
    if (tokenCategory) params.set('category', tokenCategory);

    const url = `${MARKET_PROXY_BASE}/${segment}?${params}`;
    console.log(`🔍 [Backend] Fetching ${category || 'all'} tokens via proxy:`, url);

    const response = await axios.get(url, { timeout: 15000 });

    // Proxy returns { success, data: Ticker[], total, ... }
    const list: Ticker[] = response.data?.data ?? [];
    if (!Array.isArray(list)) {
      console.warn('⚠️ [Backend] Unexpected proxy response:', response.data);
      return [];
    }

    console.log(`✅ [Backend] ${category || 'all'}: ${list.length} tokens loaded`);
    return list;
  } catch (error: any) {
    const details: any = { message: error.message };
    if (error.response) { details.status = error.response.status; details.data = error.response.data; }
    if (error.code) details.code = error.code;
    console.warn(`⚠️ [Backend] Error fetching ${category || 'all'} tokens:`, details);
    return [];
  }
};

// Hook to fetch tokens by category from your backend
export const useBackendTokens = (category?: string) => {
  return useQuery({
    queryKey: ['backend-tokens', category],
    queryFn: () => fetchBackendTokens(category),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    retry: 2
  });
};

// Hook to fetch global market stats (total pairs, by-chain breakdown)
// Uses GET /api/market/stats → backend GET /api/market/stats
export const useBackendTokenStats = () => {
  return useQuery({
    queryKey: ['backend-token-stats'],
    queryFn: async () => {
      try {
        const response = await axios.get('/api/market/stats', { timeout: 8000 });
        // Response: { success, data: { totalPairs, livePairs, pendingPairs, byChain } }
        const data = response.data?.data ?? response.data ?? {};
        const total: number =
          data.totalPairs ??
          data.total_pairs ??
          data.livePairs ??
          data.total ??
          0;
        const byChain: Record<string, number> = data.byChain ?? data.by_chain ?? {};
        const categories: Record<string, number> = {}; // per-category counts not in stats endpoint
        return { categories, total, byChain };
      } catch (error: any) {
        console.warn('⚠️ [Backend] Error fetching market stats:', error.message);
        return { categories: {}, total: 0, byChain: {} };
      }
    },
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
};

// Test function to verify backend connection (uses Next.js proxy)
export const testBackendConnection = async (): Promise<{ success: boolean; message: string }> => {
  try {
    console.log('🧪 Testing backend connection...');
    const response = await axios.get('/api/market/stats');

    if (response.data?.success || response.data?.data) {
      const total = response.data?.data?.totalPairs ?? response.data?.data?.livePairs ?? '?';
      return {
        success: true,
        message: `✅ Backend connected! ${total} total pairs indexed`
      };
    } else {
      return {
        success: false,
        message: '❌ Backend responded but with invalid format'
      };
    }
  } catch (error: any) {
    return {
      success: false,
      message: `❌ Backend connection failed: ${error.message}`
    };
  }
};