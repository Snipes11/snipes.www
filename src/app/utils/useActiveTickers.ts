import { useQuery } from "@tanstack/react-query";
import axios from "axios";

// CoinGecko platform map for chain → CG platform ID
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
 * Enrich active tickers with CoinGecko market data (price, volume, market cap, image).
 * Guardis API is used for real-time order book & OHLC candles in dedicated chart routes.
 */
const enrichTickersWithCoinGecko = async (tickers: any[]): Promise<any[]> => {
  if (tickers.length === 0) return tickers;

  const CG_BASE = 'https://api.coingecko.com/api/v3';
  const CG_HEADERS = { Accept: 'application/json', 'User-Agent': 'TickerBooster/1.0' };
  const GUARDIS_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.guardis.finance';

  // Group by network/platform
  const byPlatform = new Map<string, any[]>();
  for (const t of tickers) {
    const net = (t.chain_id || t.network || 'solana').toLowerCase();
    const platform = CG_PLATFORM_MAP[net] ?? 'solana';
    if (!byPlatform.has(platform)) byPlatform.set(platform, []);
    byPlatform.get(platform)!.push(t);
  }

  const enrichmentMap = new Map<string, any>();
  const chunkSize = 100; // CoinGecko free tier supports up to 250 per call

  for (const [platform, group] of byPlatform) {
    const addresses = group
      .map((t: any) => t.token_address || t.base_token?.address)
      .filter(Boolean) as string[];

    for (let i = 0; i < addresses.length; i += chunkSize) {
      const chunk = addresses.slice(i, i + chunkSize);
      try {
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
        for (const [addr, data] of Object.entries(priceRes.data as Record<string, any>)) {
          enrichmentMap.set(addr.toLowerCase(), {
            price_usd: data.usd != null ? String(data.usd) : undefined,
            market_cap: data.usd_market_cap != null ? String(data.usd_market_cap) : undefined,
            volume_h24: data.usd_24h_vol ?? undefined,
            price_change_h24: data.usd_24h_change ?? 0,
          });
        }
      } catch (e) {
        console.warn(`⚠️ CoinGecko price enrichment failed for ${platform}:`, e);
      }
    }

    // Image enrichment: try Guardis first (they index token metadata), then CoinGecko contract lookup
    for (const ticker of group) {
      const tokenAddr = ticker.token_address || ticker.base_token?.address;
      if (!tokenAddr) continue;
      const addr = tokenAddr.toLowerCase();
      const existing = enrichmentMap.get(addr) || {};

      // 1. Try Guardis for image (fast, no rate limit)
      try {
        const gRes = await axios.get(`${GUARDIS_BASE}/tokens/${platform}/${tokenAddr}`, {
          timeout: 4000,
          headers: { Accept: 'application/json' },
        });
        const img =
          gRes.data?.imageUrl || gRes.data?.logoUrl || gRes.data?.logo ||
          gRes.data?.image || gRes.data?.info?.imageUrl;
        if (img) { enrichmentMap.set(addr, { ...existing, imageUrl: img }); continue; }
      } catch { /* not in Guardis */ }

      // 2. Fall back to CoinGecko contract lookup for image
      try {
        const cgRes = await axios.get(
          `${CG_BASE}/coins/${platform}/contract/${tokenAddr}`,
          { timeout: 6000, headers: CG_HEADERS }
        );
        const img =
          cgRes.data?.image?.large || cgRes.data?.image?.small || cgRes.data?.image?.thumb;
        if (img) enrichmentMap.set(addr, { ...existing, imageUrl: img });
      } catch { /* no image available */ }
    }
  }

  return tickers.map((ticker: any) => {
    const addr = (ticker.token_address || ticker.base_token?.address)?.toLowerCase();
    const enriched = addr ? enrichmentMap.get(addr) : undefined;
    if (!enriched) return ticker;

    return {
      ...ticker,
      price_usd: enriched.price_usd ?? ticker.price_usd,
      market_cap: enriched.market_cap ?? ticker.market_cap,
      fdv: enriched.market_cap ?? ticker.fdv,
      volume: {
        ...(ticker.volume || {}),
        h24: enriched.volume_h24 ?? ticker.volume?.h24 ?? 0,
        h6: enriched.volume_h24 != null ? enriched.volume_h24 * 0.25 : (ticker.volume?.h6 ?? 0),
        h1: enriched.volume_h24 != null ? enriched.volume_h24 * 0.04 : (ticker.volume?.h1 ?? 0),
        m5: ticker.volume?.m5 ?? 0,
      },
      price_change: {
        ...(ticker.price_change || {}),
        h24: enriched.price_change_h24 ?? ticker.price_change?.h24 ?? 0,
      },
      liquidity: { ...(ticker.liquidity || {}) },
      info: {
        ...(ticker.info || {}),
        imageUrl: enriched.imageUrl || ticker.info?.imageUrl,
      },
    };
  });
};

const fetchTickers = async (filter?: string) => {
  const url = `/api/active-tickers${filter ? `?filter=${filter}` : ""}${filter ? '&' : '?'}debug=true`;
  
  console.log(`🔍 [${filter || 'all'}] Fetching from:`, url);
  
  const response = await axios.get(url);
  
  // Handle empty or error responses
  let tickers = response.data.data || response.data || [];
  
  if (!Array.isArray(tickers)) {
    console.warn(`⚠️ Expected array but got:`, typeof tickers);
    return [];
  }
  
  // Parse JSON string fields from backend
  tickers = tickers.map((ticker: any) => {
    try {
      const parsedTicker = {
        ...ticker,
        // Parse JSON strings to objects
        base_token: typeof ticker.base_token === 'string' ? JSON.parse(ticker.base_token) : ticker.base_token,
        quote_token: typeof ticker.quote_token === 'string' ? JSON.parse(ticker.quote_token) : ticker.quote_token,
        info: typeof ticker.info === 'string' ? JSON.parse(ticker.info) : ticker.info,
        txns: typeof ticker.txns === 'string' ? JSON.parse(ticker.txns) : ticker.txns,
        volume: typeof ticker.volume === 'string' ? JSON.parse(ticker.volume) : ticker.volume,
        price_change: typeof ticker.price_change === 'string' ? JSON.parse(ticker.price_change) : ticker.price_change,
        liquidity: typeof ticker.liquidity === 'string' ? JSON.parse(ticker.liquidity) : ticker.liquidity,
        // Ensure category is properly set
        category: ticker.category || 'utility' // Default fallback
      };
      
      // Debug log for first few tickers
      if (tickers.indexOf(ticker) < 3) {
        console.log(`🔍 Parsed ticker ${tickers.indexOf(ticker) + 1}:`, {
          symbol: parsedTicker.base_token?.symbol,
          category: parsedTicker.category,
          hasValidCategory: !!(parsedTicker.category && ['ai', 'meme', 'gamefi', 'blockchain', 'utility'].includes(parsedTicker.category.toLowerCase()))
        });
      }
      
      return parsedTicker;
    } catch (e) {
      console.error('Error parsing ticker data:', e);
      return {
        ...ticker,
        category: ticker.category || 'utility' // Ensure category exists even if parsing fails
      };
    }
  });
  
  // Log category distribution
  const categoryStats = tickers.reduce((acc: any, ticker: any) => {
    const cat = (ticker.category || 'unknown').toLowerCase();
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});
  
  console.log(`✅ [${filter || 'all'}] Received ${tickers.length} tickers`);
  console.log(`📊 Category distribution:`, categoryStats);
  
  if (tickers.length > 0) {
    console.log(`📸 Sample token: ${tickers[0]?.base_token?.symbol} - Category: ${tickers[0]?.category}`);
  }
  
  // Enrich with CoinGecko (prices, volumes, images) — Guardis handles order book / OHLC in chart routes
  console.log(`🔄 Enriching ${tickers.length} active tickers with CoinGecko market data...`);
  const enrichedTickers = await enrichTickersWithCoinGecko(tickers);
  
  return enrichedTickers;
};

const useActiveTickers = (filter?: string) => {
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: ["active-tickers", filter],
    queryFn: () => fetchTickers(filter),
    refetchInterval: 20000, // Refresh every 20 seconds for live data
    refetchOnWindowFocus: true, // Refresh when user returns to tab
    staleTime: 10000, // Consider data stale after 10 seconds for more real-time feel
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  return {
    tickers: data ?? [],
    loading: isPending || isFetching,
    error: error instanceof Error ? error.message : null,
    refetch, // Expose refetch function for manual refresh
    lastUpdated: data ? Date.now() : null
  };
};

export default useActiveTickers;
