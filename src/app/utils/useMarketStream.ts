import { useEffect, useState, useRef, useCallback } from 'react';
import { Ticker } from '../interface/TickerInterface';

// Always route through the Next.js API proxy (/api/market/[category]) to avoid
// CORS issues and to leverage the server-side transform + fallback logic.
const API_BASE = '/api/market';
const POLL_INTERVAL_MS = 30_000;

interface MarketStreamConfig {
  /** Market sort/filter type sent as the path segment */
  category: 'all' | 'trending' | 'gainers' | 'losers' | 'new' | 'search';
  /** Token category label (Meme, AI, GameFi, etc.) forwarded as ?category= */
  tokenCategory?: string;
  /** Full-text search query — only used when category === 'search' */
  q?: string;
  chain?: string;
  limit?: number;
  /** Server-side pagination offset (0-based) */
  offset?: number;
}

interface MarketStreamReturn {
  tokens: Ticker[];
  isConnected: boolean;
  isLoading: boolean;
  /** True when the server returned exactly `limit` items — more pages likely exist */
  hasMore: boolean;
  stats: {
    totalTokens: number;
    totalVolume24h: number;
    chains: Record<string, number>;
  } | null;
}

/**
 * Hook for market data - polls REST API endpoints every 30 s.
 * WebSocket streaming has been removed; the backend now exposes:
 *   GET /api/market/trending | gainers | losers | new | all
 */
export function useMarketStream(config: MarketStreamConfig): MarketStreamReturn {
  const { category, tokenCategory, q, chain = 'all', limit = 100, offset = 0 } = config;

  const [tokens, setTokens] = useState<Ticker[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [stats, setStats] = useState<any>(null);

  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Build endpoint URL from config
  const getEndpoint = useCallback(() => {
    const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
    if (chain && chain !== 'all') params.set('chain', chain);
    if (tokenCategory) params.set('category', tokenCategory);
    if (q) params.set('q', q);

    const seg = ['all', 'trending', 'gainers', 'losers', 'new', 'search'].includes(category)
      ? category
      : 'all';
    return `${API_BASE}/${seg}?${params}`;
  }, [category, tokenCategory, q, chain, limit, offset]);

  // The Next.js /api/market/[category] proxy already returns fully-transformed Ticker objects.
  // This mapper is a passthrough with safe defaults for any missing fields.
  const mapToTicker = (data: any): Ticker => {
    // If coming through the proxy, data is already a Ticker — just ensure safe defaults
    return {
      id: data.id ?? data.pairAddress ?? data.pair_address ?? String(Math.random()),
      chain_id: data.chain_id ?? data.chain ?? 'unknown',
      dex_id: data.dex_id ?? data.dexName ?? 'unknown',
      pair_address: data.pair_address ?? data.pairAddress ?? '',
      token_address: data.token_address ?? data.base_token?.address ?? '',
      symbol: data.symbol ?? data.base_token?.symbol ?? 'UNKNOWN',
      price_native: data.price_native ?? '0',
      price_usd: data.price_usd ?? '0',
      market_cap: data.market_cap ?? '0',
      volume: data.volume ?? { m5: 0, h1: 0, h6: 0, h24: 0 },
      price_change: {
        m5: data.price_change?.m5 ?? 0,
        h1: data.price_change?.h1 ?? 0,
        h6: data.price_change?.h6 ?? 0,
        // priceChange24h can be null for newly backfilled tokens
        h24: data.price_change?.h24 != null ? Number(data.price_change.h24) : 0,
      },
      txns: data.txns ?? {
        m5: { buys: 0, sells: 0 },
        h1: { buys: 0, sells: 0 },
        h6: { buys: 0, sells: 0 },
        h24: { buys: 0, sells: 0 },
      },
      liquidity: data.liquidity ?? { usd: 0, base: 0, quote: 0 },
      fdv: data.fdv ?? '0',
      created_at: data.created_at ?? new Date().toISOString(),
      updated_at: data.updated_at ?? new Date().toISOString(),
      pair_created_at: data.pair_created_at ?? '',
      boost_end_timestamp: data.boost_end_timestamp ?? null,
      info: data.info ?? { imageUrl: '', socials: [], websites: [] },
      base_token: data.base_token ?? { address: '', name: 'Unknown', symbol: 'UNKNOWN' },
      quote_token: data.quote_token ?? { address: '', name: 'USD', symbol: 'USD' },
      category: data.category,
    };
  };

  // Fetch from REST API
  const fetchData = useCallback(async (isInitial = false) => {
    if (isInitial) setIsLoading(true);
    try {
      const url = getEndpoint();
      console.log(`[MarketStream] Polling ${url}...`);
      const response = await fetch(url);

      if (!response.ok) {
        console.warn(`[MarketStream] HTTP ${response.status}`);
        setIsConnected(false);
        return;
      }

      const result = await response.json();

      if (result.success && Array.isArray(result.data)) {
        const mapped = result.data.map(mapToTicker);
        setTokens(mapped);
        setHasMore(mapped.length >= limit);
        setIsConnected(true);
        console.log(`[MarketStream] ${mapped.length} tokens loaded (offset=${offset}, hasMore=${mapped.length >= limit})`);
      } else {
        console.warn('[MarketStream] Unexpected response shape', result);
      }

      // Capture stats from the response (the proxy embeds them already)
      if (isInitial && result.stats) {
        setStats(result.stats);
      }
    } catch (error) {
      console.warn('[MarketStream] Fetch failed:', error);
      setIsConnected(false);
    } finally {
      if (isInitial) setIsLoading(false);
    }
  }, [getEndpoint]);

  // Kick off polling
  useEffect(() => {
    fetchData(true);

    pollIntervalRef.current = setInterval(() => {
      fetchData(false);
    }, POLL_INTERVAL_MS);

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    };
  }, [fetchData]);

  return {
    tokens,
    isConnected,
    isLoading,
    hasMore,
    stats,
  };
}