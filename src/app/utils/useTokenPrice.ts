"use client";

import { useState, useEffect } from 'react';

interface PriceData {
  price: number;
  priceChange24h: number;
  volume24h: number;
  timestamp: number;
  success: boolean;
}

/**
 * Hook to fetch and auto-refresh token price
 * @param tokenAddress - Token contract address
 * @param refreshInterval - Refresh interval in milliseconds (default: 5000)
 */
export const useTokenPrice = (tokenAddress: string, refreshInterval: number = 5000) => {
  const [priceData, setPriceData] = useState<PriceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!tokenAddress) {
      setLoading(false);
      return;
    }

    const fetchPrice = async () => {
      try {
        const response = await fetch(`/api/charts/${tokenAddress}/price`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data.success) {
          setPriceData(data);
          setError(null);
        } else {
          throw new Error(data.error || 'Failed to fetch price');
        }
      } catch (err) {
        console.error('Error fetching price:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch price');
      } finally {
        setLoading(false);
      }
    };

    // Initial fetch
    fetchPrice();

    // Set up interval
    const interval = setInterval(fetchPrice, refreshInterval);

    return () => clearInterval(interval);
  }, [tokenAddress, refreshInterval]);

  return { priceData, loading, error, refetch: () => {} };
};

/**
 * Hook to fetch OHLC chart data
 * @param tokenAddress - Token contract address
 * @param interval - Chart interval (1m, 5m, 15m, etc.)
 * @param limit - Number of candles to fetch
 */
export const useChartData = (
  tokenAddress: string,
  interval: '1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1d' = '5m',
  limit: number = 100
) => {
  const [chartData, setChartData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!tokenAddress) {
      setLoading(false);
      return;
    }

    const fetchChartData = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `/api/charts/${tokenAddress}?interval=${interval}&limit=${limit}`
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data.success) {
          setChartData(data);
          setError(null);
        } else {
          throw new Error(data.error || 'Failed to fetch chart data');
        }
      } catch (err) {
        console.error('Error fetching chart data:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch chart data');
      } finally {
        setLoading(false);
      }
    };

    fetchChartData();
  }, [tokenAddress, interval, limit]);

  return { chartData, loading, error };
};

export default useTokenPrice;
