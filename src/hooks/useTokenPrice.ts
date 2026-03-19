/**
 * useTokenPrice — live price updates via Socket.IO
 *
 * Usage:
 *   const { price, priceChange24h, volume24h, isConnected } =
 *     useTokenPrice({ chain: 'solana', address: '0x...' });
 */
import { useEffect, useState, useRef } from 'react';
import { getSocket } from '@/lib/socket';

interface TokenPriceState {
  price: number | null;
  priceChange24h: number | null;
  volume24h: number | null;
  marketCap: number | null;
  liquidityUsd: number | null;
  lastUpdate: number | null;
  isConnected: boolean;
}

interface UseTokenPriceOptions {
  chain: string;
  address: string;
  /** Poll REST fallback every N ms when socket is down. 0 = no polling. */
  pollIntervalMs?: number;
}

export function useTokenPrice({ chain, address, pollIntervalMs = 30000 }: UseTokenPriceOptions): TokenPriceState {
  const [state, setState] = useState<TokenPriceState>({
    price: null,
    priceChange24h: null,
    volume24h: null,
    marketCap: null,
    liquidityUsd: null,
    lastUpdate: null,
    isConnected: false,
  });

  const pollRef = useRef<NodeJS.Timeout | null>(null);
  const mountedRef = useRef(true);

  // REST fallback fetch
  const fetchPrice = async () => {
    if (!mountedRef.current) return;
    try {
      const res = await fetch(`/api/market/all?chain=${chain}&limit=500`);
      if (!res.ok) return;
      const json = await res.json();
      const token = (json.data ?? []).find(
        (t: any) => t.token_address?.toLowerCase() === address.toLowerCase()
      );
      if (token && mountedRef.current) {
        setState(prev => ({
          ...prev,
          price: parseFloat(token.price_usd ?? '0'),
          priceChange24h: token.price_change?.h24 ?? null,
          volume24h: token.volume?.h24 ?? null,
          marketCap: parseFloat(token.market_cap ?? '0'),
          liquidityUsd: token.liquidity?.usd ?? null,
          lastUpdate: Date.now(),
        }));
      }
    } catch { /* silently ignore */ }
  };

  useEffect(() => {
    mountedRef.current = true;

    const socket = getSocket();

    const handleConnect = () => {
      if (!mountedRef.current) return;
      setState(prev => ({ ...prev, isConnected: true }));
      // Subscribe to price updates for this specific token
      socket.emit('subscribe', { type: 'token', chain, address });
    };

    const handleDisconnect = () => {
      if (!mountedRef.current) return;
      setState(prev => ({ ...prev, isConnected: false }));
    };

    const handleTokenUpdate = (data: any) => {
      if (!mountedRef.current) return;
      const addr = data.address || data.token_address || '';
      if (addr.toLowerCase() !== address.toLowerCase()) return;

      setState(prev => ({
        ...prev,
        price: data.priceUsd ?? data.price ?? prev.price,
        priceChange24h: data.priceChange24h ?? prev.priceChange24h,
        volume24h: data.volume24hUsd ?? data.volume?.h24 ?? prev.volume24h,
        marketCap: data.marketCap ?? prev.marketCap,
        liquidityUsd: data.liquidityUsd ?? prev.liquidityUsd,
        lastUpdate: Date.now(),
      }));
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('tokenUpdate', handleTokenUpdate);
    socket.on('token:update', handleTokenUpdate);

    if (socket.connected) {
      handleConnect();
    }

    // Always do an initial REST fetch
    fetchPrice();

    // Poll as fallback if socket is down
    if (pollIntervalMs > 0) {
      pollRef.current = setInterval(fetchPrice, pollIntervalMs);
    }

    return () => {
      mountedRef.current = false;
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('tokenUpdate', handleTokenUpdate);
      socket.off('token:update', handleTokenUpdate);
      socket.emit('unsubscribe', { type: 'token', chain, address });
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [chain, address, pollIntervalMs]);

  return state;
}
