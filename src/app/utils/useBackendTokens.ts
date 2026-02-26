import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Ticker } from "../interface/TickerInterface";
import { getFallbackAvatar } from "./getTickerImage";

// Direct backend API configuration from your guide
const BACKEND_API_BASE = 'http://localhost:3001';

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
 * Enrich tokens with real market data from CoinGecko (prices, volume, market cap, images)
 * and fall back to Guardis API for any field CoinGecko doesn't have.
 *
 * CoinGecko  → price, volume 24h, market cap, price change 24h, image
 * Guardis    → real-time order book / OHLC candles (handled separately in chart routes)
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

    // Fetch CoinGecko images via /coins/list/new or per-token contract lookup for visible tokens
    // For images, try Guardis token data endpoint first, then CoinGecko contract lookup
    const GUARDIS_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.guardis.finance';
    for (const token of platformTokens) {
      if (!token.token_address) continue;
      const addr = token.token_address.toLowerCase();
      const existing = enrichmentMap.get(addr);

      // Try Guardis token info for the image (they index token metadata)
      try {
        const guardisRes = await axios.get(
          `${GUARDIS_BASE}/tokens/${platform}/${token.token_address}`,
          { timeout: 5000, headers: { Accept: 'application/json' } }
        );
        const img =
          guardisRes.data?.imageUrl ||
          guardisRes.data?.logoUrl ||
          guardisRes.data?.logo ||
          guardisRes.data?.image ||
          guardisRes.data?.info?.imageUrl;
        if (img) {
          enrichmentMap.set(addr, { ...(existing || {}), imageUrl: img });
          continue;
        }
      } catch { /* Guardis doesn't have this token — fall through to CoinGecko */ }

      // Fall back to CoinGecko contract lookup for image
      try {
        const cgRes = await axios.get(
          `${CG_BASE}/coins/${platform}/contract/${token.token_address}`,
          { timeout: 6000, headers: CG_HEADERS }
        );
        const img =
          cgRes.data?.image?.large ||
          cgRes.data?.image?.small ||
          cgRes.data?.image?.thumb;
        if (img) {
          enrichmentMap.set(addr, { ...(existing || {}), imageUrl: img });
        }
      } catch { /* no image available */ }
    }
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

// Fetch tokens by category from your backend
const fetchBackendTokens = async (category?: string, size: number = 100): Promise<Ticker[]> => {
  try {
    let url = `${BACKEND_API_BASE}/token-listings`;
    const params = new URLSearchParams();
    
    // Map frontend categories to backend categories (case-sensitive)
    if (category && category !== 'all' && category !== 'trending' && category !== 'top' && category !== 'new') {
      const categoryMap: { [key: string]: string } = {
        'ai': 'AI',
        'meme': 'Meme', 
        'gamefi': 'GameFi',
        'blockchain': 'Blockchain',
        'utility': 'Utility'
      };
      
      const backendCategory = categoryMap[category.toLowerCase()];
      if (backendCategory) {
        params.append('category', backendCategory);
      }
    }
    
    params.append('size', size.toString());
    
    if (params.toString()) {
      url += '?' + params.toString();
    }
    
    console.log(`🔍 [Backend] Fetching ${category || 'all'} tokens from:`, url);
    
    const response = await axios.get<BackendResponse>(url, {
      timeout: 10000, // 10 second timeout
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });
    
    console.log(`📡 [Backend] Response status:`, response.status, response.statusText);
    
    if (!response.data?.data || !Array.isArray(response.data.data)) {
      console.warn('⚠️ [Backend] Invalid response format:', response.data);
      return [];
    }
    
    const transformedTokens = response.data.data.map(transformBackendToken);
    
    // Enrich with CoinGecko (prices, volumes, images) — Guardis used for order book / OHLC in chart routes
    console.log(`🔄 [Backend] Enriching ${transformedTokens.length} tokens with CoinGecko market data...`);
    const enrichedTokens = await enrichWithCoinGecko(transformedTokens);
    console.log(`✅ [Backend] ${category || 'all'}: ${enrichedTokens.length} tokens loaded & enriched`);
    
    return enrichedTokens;
    
  } catch (error: any) {
    const errorDetails: any = {
      message: error.message || 'Unknown error',
      errorType: error.name || 'Error',
    };
    
    if (error.response) {
      errorDetails.status = error.response.status;
      errorDetails.statusText = error.response.statusText;
      errorDetails.data = error.response.data;
    } else if (error.request) {
      errorDetails.type = 'No response received';
    }
    
    if (error.config?.url) errorDetails.url = error.config.url;
    if (error.code) errorDetails.code = error.code;
    
    console.warn(`⚠️ [Backend] Error fetching ${category || 'all'} tokens:`, errorDetails);
    
    // Return empty array on error instead of throwing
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

// Hook to fetch all categories with counts
export const useBackendTokenStats = () => {
  const categories = ['AI', 'Meme', 'GameFi', 'Blockchain', 'Utility'];
  
  return useQuery({
    queryKey: ['backend-token-stats'],
    queryFn: async () => {
      const stats: { [key: string]: number } = {};
      let total = 0;
      
      for (const category of categories) {
        try {
          const response = await axios.get<BackendResponse>(
            `${BACKEND_API_BASE}/token-listings?category=${category}&size=1`
          );
          const count = response.data?.meta?.totalItems || 0;
          stats[category.toLowerCase()] = count;
          total += count;
        } catch (error: any) {
          console.warn(`⚠️ [Backend] Error fetching ${category} count:`, error.message || error);
          stats[category.toLowerCase()] = 0;
        }
      }
      
      return { categories: stats, total };
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false
  });
};

// Test function to verify backend connection
export const testBackendConnection = async (): Promise<{ success: boolean; message: string }> => {
  try {
    console.log('🧪 Testing backend connection...');
    const response = await axios.get(`${BACKEND_API_BASE}/token-listings?category=AI&size=1`);
    
    if (response.data?.data && Array.isArray(response.data.data)) {
      return {
        success: true,
        message: `✅ Backend connected! Found ${response.data.meta.totalItems} AI tokens`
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