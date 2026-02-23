"use client";
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { 
  NewToken, 
  NewTokenFilters, 
  UseNewTokensReturn, 
  NewTokensResponse,
  RecentTokensResponse 
} from '../interface/NewTokenDiscovery.interface';
import { DEFAULT_NEW_TOKEN_CONFIG, API_ENDPOINTS } from '../config/newTokenDiscovery';

export default function useNewTokens(
  initialFilters: NewTokenFilters = DEFAULT_NEW_TOKEN_CONFIG.defaultFilters,
  pageSize: number = 20
): UseNewTokensReturn {
  const [tokens, setTokens] = useState<NewToken[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<NewTokenFilters>(initialFilters);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalPages, setTotalPages] = useState(0);

  const fetchTokens = useCallback(async (
    page: number = 1, 
    filtersToUse: NewTokenFilters = filters,
    append: boolean = false
  ) => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        page: page.toString(),
        size: pageSize.toString(),
      });

      // Add filters to params
      if (filtersToUse.status && filtersToUse.status !== 'all') {
        params.append('status', filtersToUse.status);
      }
      if (filtersToUse.chain && filtersToUse.chain !== 'all') {
        params.append('chain', filtersToUse.chain);
      }
      if (filtersToUse.hasLiquidity !== undefined) {
        params.append('hasLiquidity', filtersToUse.hasLiquidity.toString());
      }
      if (filtersToUse.minLiquidity !== undefined) {
        params.append('minLiquidity', filtersToUse.minLiquidity.toString());
      }
      if (filtersToUse.maxRiskScore !== undefined) {
        params.append('maxRiskScore', filtersToUse.maxRiskScore.toString());
      }
      if (filtersToUse.tags && filtersToUse.tags.length > 0) {
        params.append('tags', filtersToUse.tags.join(','));
      }

      const response = await axios.get<NewTokensResponse>(
        `${API_ENDPOINTS.NEW_TOKENS}?${params.toString()}`
      );

      const newTokens = response.data.tokens;
      const pagination = response.data.pagination;

      if (append) {
        setTokens(prev => {
          // Remove duplicates when appending
          const existingIds = new Set(prev.map(t => t.id));
          const uniqueNewTokens = newTokens.filter(t => !existingIds.has(t.id));
          return [...prev, ...uniqueNewTokens];
        });
      } else {
        setTokens(newTokens);
      }

      setCurrentPage(pagination.page);
      setTotalPages(pagination.pages);
      setHasMore(pagination.page < pagination.pages);

    } catch (error: any) {
      console.error('Failed to fetch new tokens:', error);
      setError(error.response?.data?.error || error.message || 'Failed to fetch tokens');
    } finally {
      setLoading(false);
    }
  }, [filters, pageSize]);

  const refetch = useCallback(() => {
    fetchTokens(1, filters, false);
  }, [fetchTokens, filters]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchTokens(currentPage + 1, filters, true);
    }
  }, [fetchTokens, loading, hasMore, currentPage, filters]);

  const updateFilters = useCallback((newFilters: NewTokenFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
    setHasMore(true);
    // Reset tokens when filters change
    setTokens([]);
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchTokens(1, filters, false);
  }, [filters]); // Only depend on filters, not fetchTokens to avoid infinite loops

  // Auto-refresh effect
  useEffect(() => {
    if (DEFAULT_NEW_TOKEN_CONFIG.autoRefreshInterval > 0) {
      const interval = setInterval(() => {
        // Only auto-refresh the first page to get latest tokens
        if (currentPage === 1) {
          fetchTokens(1, filters, false);
        }
      }, DEFAULT_NEW_TOKEN_CONFIG.autoRefreshInterval);

      return () => clearInterval(interval);
    }
  }, [currentPage, filters]);

  return {
    tokens,
    loading,
    error,
    refetch,
    hasMore,
    loadMore,
    filters,
    setFilters: updateFilters
  };
}

// Hook specifically for recent tokens
export function useRecentTokens(limit: number = 20) {
  const [tokens, setTokens] = useState<NewToken[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecentTokens = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        limit: limit.toString()
      });

      const response = await axios.get<RecentTokensResponse>(
        `${API_ENDPOINTS.RECENT_TOKENS}?${params.toString()}`
      );

      setTokens(response.data.tokens);
    } catch (error: any) {
      console.error('Failed to fetch recent tokens:', error);
      setError(error.response?.data?.error || error.message || 'Failed to fetch recent tokens');
    } finally {
      setLoading(false);
    }
  }, [limit]);

  const refetch = useCallback(() => {
    fetchRecentTokens();
  }, [fetchRecentTokens]);

  // Initial fetch
  useEffect(() => {
    fetchRecentTokens();
  }, [fetchRecentTokens]);

  // Auto-refresh for recent tokens
  useEffect(() => {
    const interval = setInterval(() => {
      fetchRecentTokens();
    }, DEFAULT_NEW_TOKEN_CONFIG.autoRefreshInterval);

    return () => clearInterval(interval);
  }, [fetchRecentTokens]);

  return {
    tokens,
    loading,
    error,
    refetch
  };
}

// Hook for adding new tokens from WebSocket
export function useNewTokenUpdates() {
  const [newTokensQueue, setNewTokensQueue] = useState<NewToken[]>([]);
  const [totalNewTokens, setTotalNewTokens] = useState(0);

  const addNewToken = useCallback((token: NewToken) => {
    setNewTokensQueue(prev => {
      // Check if token already exists
      if (prev.some(t => t.id === token.id || t.address === token.address)) {
        return prev;
      }
      return [token, ...prev];
    });
    setTotalNewTokens(prev => prev + 1);
  }, []);

  const updateToken = useCallback((tokenId: string, updates: Partial<NewToken>) => {
    setNewTokensQueue(prev => prev.map(token => 
      token.id === tokenId ? { ...token, ...updates } : token
    ));
  }, []);

  const clearQueue = useCallback(() => {
    setNewTokensQueue([]);
  }, []);

  const getAndClearQueue = useCallback(() => {
    const queue = newTokensQueue;
    setNewTokensQueue([]);
    return queue;
  }, [newTokensQueue]);

  return {
    newTokensQueue,
    totalNewTokens,
    addNewToken,
    updateToken,
    clearQueue,
    getAndClearQueue
  };
}