/**
 * useCandles — live OHLC chart data via Socket.IO
 *
 * Backend protocol (socketIOService.js):
 *   emit  → socket.emit('subscribe', { type: 'candles', chain, address, interval })
 *   recv  ← socket.on('candles:history', ({ candles }) => ...)   // initial bars
 *   recv  ← socket.on('candle:update',   ({ candle }) => ...)    // update last bar
 *   recv  ← socket.on('candle:closed',   ({ candle }) => ...)    // new closed bar
 */
import { useEffect, useState, useRef, useCallback } from 'react';
import { getSocket } from '@/lib/socket';

export interface Candle {
  time: number;   // unix seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface UseCandlesOptions {
  chain: string;
  address: string;
  interval?: '1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1d';
  /** Fallback REST endpoint that returns { success, candles } */
  restFallbackUrl?: string;
}

interface UseCandlesReturn {
  candles: Candle[];
  lastCandle: Candle | null;
  isConnected: boolean;
  isLoading: boolean;
  refetch: () => void;
}

export function useCandles({
  chain,
  address,
  interval = '5m',
  restFallbackUrl,
}: UseCandlesOptions): UseCandlesReturn {
  const [candles, setCandles] = useState<Candle[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const mountedRef = useRef(true);

  const normalise = (c: any): Candle => ({
    time: typeof c.time === 'number' ? c.time : Math.floor(new Date(c.time).getTime() / 1000),
    open: Number(c.open),
    high: Number(c.high),
    low: Number(c.low),
    close: Number(c.close),
    volume: Number(c.volume ?? 0),
  });

  // Update or append the last bar (live tick)
  const updateLastBar = useCallback((incoming: Candle) => {
    setCandles(prev => {
      if (prev.length === 0) return [incoming];
      const last = prev[prev.length - 1];
      if (last.time === incoming.time) {
        // Update existing last bar
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...last,
          high: Math.max(last.high, incoming.high),
          low: Math.min(last.low, incoming.low),
          close: incoming.close,
          volume: incoming.volume,
        };
        return updated;
      }
      // New bar
      return [...prev, incoming];
    });
  }, []);

  // REST fallback
  const fetchFallback = useCallback(async () => {
    const url = restFallbackUrl ?? `/api/charts/${address}?interval=${interval}&limit=300&chain=${chain}`;
    try {
      const res = await fetch(url);
      if (!res.ok) return;
      const json = await res.json();
      const raw: any[] = json.candles ?? json.data ?? [];
      if (raw.length > 0 && mountedRef.current) {
        setCandles(raw.map(normalise));
      }
    } catch { /* silently ignore */ }
    finally {
      if (mountedRef.current) setIsLoading(false);
    }
  }, [chain, address, interval, restFallbackUrl]);

  useEffect(() => {
    mountedRef.current = true;
    setIsLoading(true);
    setCandles([]);

    const socket = getSocket();

    const subscribe = () => {
      socket.emit('subscribe', { type: 'candles', chain, address, interval });
    };

    const handleConnect = () => {
      if (!mountedRef.current) return;
      setIsConnected(true);
      subscribe();
    };

    const handleDisconnect = () => {
      if (!mountedRef.current) return;
      setIsConnected(false);
    };

    // Initial history — full set of bars
    const handleHistory = ({ candles: raw }: { candles: any[] }) => {
      if (!mountedRef.current) return;
      setCandles((raw ?? []).map(normalise));
      setIsLoading(false);
    };

    // Live tick — update last bar in-place
    const handleUpdate = ({ candle }: { candle: any }) => {
      if (!mountedRef.current) return;
      updateLastBar(normalise(candle));
    };

    // Closed bar — append new bar
    const handleClosed = ({ candle }: { candle: any }) => {
      if (!mountedRef.current) return;
      setCandles(prev => [...prev, normalise(candle)]);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('candles:history', handleHistory);
    socket.on('candle:update', handleUpdate);
    socket.on('candle:closed', handleClosed);

    if (socket.connected) {
      handleConnect();
    } else {
      // Fetch REST data while waiting for socket
      fetchFallback();
    }

    return () => {
      mountedRef.current = false;
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('candles:history', handleHistory);
      socket.off('candle:update', handleUpdate);
      socket.off('candle:closed', handleClosed);
      socket.emit('unsubscribe', { type: 'candles', chain, address, interval });
    };
  }, [chain, address, interval]);

  return {
    candles,
    lastCandle: candles.length > 0 ? candles[candles.length - 1] : null,
    isConnected,
    isLoading,
    refetch: fetchFallback,
  };
}
