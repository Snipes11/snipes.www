import { useState, useCallback } from 'react';
import axios from 'axios';

export interface MultiNetworkTokenOptions {
  networks?: string[];
  tokenAddresses?: string[];
  filters?: {
    minMarketCap?: number;
    minVolume24h?: number;
  };
}

export interface NetworkToken {
  address: string;
  symbol: string;
  name: string;
  network: string;
  price?: number;
  priceChange24h?: number;
  marketCap?: number;
  volume24h?: number;
  logoUrl?: string;
  source?: string;
  fetchedAt?: number;
}

export interface ChartDataOptions {
  interval?: string;
  limit?: number;
  chain?: string;
  source?: 'coingecko' | 'dexscreener';
}

export interface APIResponse {
  success: boolean;
  data?: any;
  error?: string;
  source?: string;
  summary?: {
    totalTokensFound: number;
    successfulNetworks: number;
    totalNetworks: number;
  };
}

export const useMultiNetworkAPI = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMultiNetworkTokens = useCallback(async (options: MultiNetworkTokenOptions = {}): Promise<APIResponse> => {
    const {
      networks = ['ethereum', 'bsc', 'solana'],
      tokenAddresses = [],
      filters = {}
    } = options;

    setLoading(true);
    setError(null);

    try {
      const response = await axios.get('/api/tickers/multi-chain-tokens', {
        params: {
          chains: networks.join(','),
          include_balances: true,
          ...filters
        }
      });

      return {
        success: true,
        data: response.data.data || [],
        summary: {
          totalTokensFound: response.data.data?.length || 0,
          successfulNetworks: networks.length,
          totalNetworks: networks.length
        }
      };
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to fetch multi-network tokens';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage,
        data: []
      };
    } finally {
      setLoading(false);
    }
  }, []);

  const getChartData = useCallback(async (
    tokenAddress: string, 
    options: ChartDataOptions = {}
  ): Promise<APIResponse> => {
    const {
      interval = '1h',
      limit = 168,
      chain = 'ethereum',
      source = 'coingecko'
    } = options;

    try {
      // Always use CoinGecko for charts as requested
      const response = await axios.get('/api/charts/coingecko', {
        params: {
          token_address: tokenAddress,
          chain,
          interval,
          limit,
          vs_currency: 'usd'
        }
      });

      return {
        success: true,
        data: response.data.data || [],
        source: 'coingecko'
      };
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to fetch chart data';
      return {
        success: false,
        error: errorMessage,
        data: []
      };
    }
  }, []);

  const getRealTimePrice = useCallback(async (
    tokenAddress: string, 
    chain: string = 'ethereum'
  ): Promise<APIResponse> => {
    try {
      const response = await axios.get('/api/tickers/live-prices', {
        params: { 
          chains: chain,
          symbols: tokenAddress
        }
      });

      return {
        success: true,
        data: response.data.data || {}
      };
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to fetch price';
      return {
        success: false,
        error: errorMessage,
        data: {}
      };
    }
  }, []);

  const getSupportedNetworks = useCallback(async (): Promise<APIResponse> => {
    return {
      success: true,
      data: {
        networks: [
          { id: 'ethereum', name: 'Ethereum', symbol: 'ETH' },
          { id: 'bsc', name: 'BNB Chain', symbol: 'BNB' },
          { id: 'solana', name: 'Solana', symbol: 'SOL' }
        ]
      }
    };
  }, []);

  return {
    fetchMultiNetworkTokens,
    getChartData,
    getRealTimePrice,
    getSupportedNetworks,
    loading,
    error
  };
};