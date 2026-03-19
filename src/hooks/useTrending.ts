/**
 * useTrending — live trending + new-token lists via Socket.IO + REST fallback
 *
 * Backend protocol:
 *   emit  → socket.emit('subscribe', { type: 'trending' })
 *   recv  ← socket.on('trending:update', { tokens, newTokens })
 *   recv  ← socket.on('tokenUpdate', data)  // general update
 *
 * Falls back to REST /api/market/trending every 60 s when socket is unavailable.
 */
import { useEffect, useState, useRef, useCallback } from 'react';
import { getSocket } from '@/lib/socket';
import type { Ticker } from '@/app/interface/TickerInterface';

interface UseTrendingOptions {
  /** Maximum number of tokens to return in each list */
  limit?: number;
}

interface UseTrendingReturn {
  trendingTokens: Ticker[];
  newTokens: Ticker[];
  gainers: Ticker[];
  losers: Ticker[];
  isConnected: boolean;
  isLoading: boolean;
  refresh: () => void;
}

const POLL_INTERVAL_MS = 60_000;

function normaliseTicker(raw: any): Ticker {
  return {
    id: raw.id ?? raw.address ?? raw.pairAddress ?? '',
    name: raw.name ?? raw.token_name ?? '',
    symbol: raw.symbol ?? raw.token_symbol ?? '',
    image: raw.image ?? raw.logo ?? '',
    current_price: Number(raw.current_price ?? raw.price_usd ?? raw.price ?? 0),
    market_cap: Number(raw.market_cap ?? raw.marketCap ?? 0),
    total_volume: Number(raw.total_volume ?? raw.volume_24h ?? raw.volume ?? 0),
    price_change_percentage_24h: Number(raw.price_change_percentage_24h ?? raw.change24h ?? 0),
    sparkline_in_7d: raw.sparkline_in_7d ?? undefined,
    // pass through any extra fields the backend sends
    ...raw,
  } as Ticker;
}

export function useTrending({ limit = 10 }: UseTrendingOptions = {}): UseTrendingReturn {
  const [trendingTokens, setTrendingTokens] = useState<Ticker[]>([]);
  const [newTokens, setNewTokens] = useState<Ticker[]>([]);
  const [gainers, setGainers] = useState<Ticker[]>([]);
  const [losers, setLosers] = useState<Ticker[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const mountedRef = useRef(true);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchFromRest = useCallback(async () => {
    try {
      const [trendRes, newRes, gainersRes, losersRes] = await Promise.allSettled([
        fetch(`/api/market/trending?limit=${limit}`),
        fetch(`/api/market/new?limit=${limit}`),
        fetch(`/api/market/gainers?limit=${limit}`),
        fetch(`/api/market/losers?limit=${limit}`),
      ]);

      const parse = async (r: PromiseSettledResult<Response>) => {
        if (r.status !== 'fulfilled' || !r.value.ok) return [];
        try {
          const j = await r.value.json();
          return (j.data ?? j.tokens ?? []) as any[];
        } catch { return []; }
      };

      const [trending, newToks, gainersToks, losersToks] = await Promise.all([
        parse(trendRes), parse(newRes), parse(gainersRes), parse(losersRes),
      ]);

      if (!mountedRef.current) return;
      setTrendingTokens(trending.map(normaliseTicker));
      setNewTokens(newToks.map(normaliseTicker));
      setGainers(gainersToks.map(normaliseTicker));
      setLosers(losersToks.map(normaliseTicker));
    } catch { /* ignore */ }
    finally {
      if (mountedRef.current) setIsLoading(false);
    }
  }, [limit]);

  const refresh = useCallback(() => {
    fetchFromRest();
  }, [fetchFromRest]);

  useEffect(() => {
    mountedRef.current = true;

    const socket = getSocket();

    const handleConnect = () => {
      if (!mountedRef.current) return;
      setIsConnected(true);
      socket.emit('subscribe', { type: 'trending' });
      socket.emit('subscribe', { type: 'new' });
      // Stop REST polling when socket is available
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
      }
    };

    const handleDisconnect = () => {
      if (!mountedRef.current) return;
      setIsConnected(false);
      // Restart REST polling on disconnect
      if (!pollTimerRef.current) {
        fetchFromRest();
        pollTimerRef.current = setInterval(fetchFromRest, POLL_INTERVAL_MS);
      }
    };

    const handleTrendingUpdate = (data: {
      tokens?: any[];
      trending?: any[];
      newTokens?: any[];
      gainers?: any[];
      losers?: any[];
    }) => {
      if (!mountedRef.current) return;
      const trend = data.tokens ?? data.trending ?? [];
      const newToks = data.newTokens ?? [];
      const gain = data.gainers ?? [];
      const lose = data.losers ?? [];
      if (trend.length) setTrendingTokens(trend.slice(0, limit).map(normaliseTicker));
      if (newToks.length) setNewTokens(newToks.slice(0, limit).map(normaliseTicker));
      if (gain.length) setGainers(gain.slice(0, limit).map(normaliseTicker));
      if (lose.length) setLosers(lose.slice(0, limit).map(normaliseTicker));
      setIsLoading(false);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('trending:update', handleTrendingUpdate);
    socket.on('market:update', handleTrendingUpdate);

    if (socket.connected) {
      handleConnect();
    }

    // Always fetch REST on mount for instant data
    fetchFromRest();
    // Polling fallback while not connected via socket
    if (!socket.connected) {
      pollTimerRef.current = setInterval(fetchFromRest, POLL_INTERVAL_MS);
    }

    return () => {
      mountedRef.current = false;
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('trending:update', handleTrendingUpdate);
      socket.off('market:update', handleTrendingUpdate);
      socket.emit('unsubscribe', { type: 'trending' });
    };
  }, [limit, fetchFromRest]);

  return { trendingTokens, newTokens, gainers, losers, isConnected, isLoading, refresh };
}
