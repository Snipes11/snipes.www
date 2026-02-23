/**
 * API integration hook for fetching tokens by category
 * Provides standardized interface for token listing API
 */

import { useState, useEffect, useCallback } from 'react';
import { Ticker } from '../interface/TickerInterface';

interface FetchTokensResult {
  success: boolean;
  tokens: Ticker[];
  totalItems: number;
  category: string;
  error?: string;
}

interface UseTokensByCategoryOptions {
  page?: number;
  size?: number;
  search?: string;
  autoRefresh?: boolean;
  refreshInterval?: number; // milliseconds
}

/**
 * Hook to fetch tokens by category with pagination and search
 * @param category - Category ID (Trending, Top, New, AI, Meme, etc.)
 * @param options - Additional options for pagination, search, and auto-refresh
 */
export const useTokensByCategory = (
  category: string,
  options: UseTokensByCategoryOptions = {}
) => {
  const {
    page = 1,
    size = 20,
    search = '',
    autoRefresh = false,
    refreshInterval = 60000, // 1 minute default
  } = options;

  const [tokens, setTokens] = useState<Ticker[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalItems, setTotalItems] = useState(0);

  const fetchTokens = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        category,
        page: page.toString(),
        size: size.toString(),
        ...(search && { search }),
      });

      const response = await fetch(`/api/token-listings?${params}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      setTokens(data.items || []);
      setTotalItems(data.totalItems || 0);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      console.error('Error fetching tokens:', err);
    } finally {
      setLoading(false);
    }
  }, [category, page, size, search]);

  useEffect(() => {
    fetchTokens();
  }, [fetchTokens]);

  // Auto-refresh for trending and new categories
  useEffect(() => {
    if (autoRefresh || category === 'Trending' || category === 'New') {
      const interval = setInterval(fetchTokens, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [autoRefresh, category, fetchTokens, refreshInterval]);

  return {
    tokens,
    loading,
    error,
    totalItems,
    refetch: fetchTokens,
  };
};

/**
 * Fetch tokens by category (one-time fetch)
 * Use this for component-based data fetching without hooks
 */
export const fetchTokensByCategory = async (
  category: string,
  page: number = 1,
  size: number = 20,
  search: string = ''
): Promise<FetchTokensResult> => {
  try {
    const params = new URLSearchParams({
      category,
      page: page.toString(),
      size: size.toString(),
      ...(search && { search }),
    });

    const response = await fetch(`/api/token-listings?${params}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return {
      success: true,
      tokens: data.items || [],
      totalItems: data.totalItems || 0,
      category: data.category || category,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error fetching tokens:', error);
    return {
      success: false,
      tokens: [],
      totalItems: 0,
      category,
      error: errorMessage,
    };
  }
};

// Convenience functions for specific categories
export const fetchTrendingTokens = (page?: number, size?: number) => 
  fetchTokensByCategory('Trending', page, size);

export const fetchTopTokens = (page?: number, size?: number) => 
  fetchTokensByCategory('Top', page, size);

export const fetchNewTokens = (page?: number, size?: number) => 
  fetchTokensByCategory('New', page, size);

export const fetchAITokens = (page?: number, size?: number) => 
  fetchTokensByCategory('AI', page, size);

export const fetchMemeTokens = (page?: number, size?: number) => 
  fetchTokensByCategory('Meme', page, size);

export const fetchGameFiTokens = (page?: number, size?: number) => 
  fetchTokensByCategory('GameFi', page, size);

export const fetchBlockchainTokens = (page?: number, size?: number) => 
  fetchTokensByCategory('Blockchain', page, size);

export const fetchUtilityTokens = (page?: number, size?: number) => 
  fetchTokensByCategory('Utility', page, size);

export default useTokensByCategory;
