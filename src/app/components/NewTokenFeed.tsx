"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { Button, Chip, Select, Option, Input } from '@material-tailwind/react';
import { FaFilter, FaSync, FaWifi, FaSearch, FaTimes } from 'react-icons/fa';
import { FaExclamationTriangle } from 'react-icons/fa';
import { BiSortAlt2 } from 'react-icons/bi';
import NewTokenCard from './NewTokenCard';
import { NewTokenFeedProps, NewToken, NewTokenFilters } from '../interface/NewTokenDiscovery.interface';
import useNewTokens from '../utils/useNewTokens';
import useNewTokenWebSocket from '../utils/useNewTokenWebSocket';
import { 
  SUPPORTED_CHAINS, 
  TOKEN_STATUSES, 
  COMMON_TAGS, 
  FILTER_PRESETS,
  SORT_OPTIONS,
  getChainConfig,
  getStatusConfig,
  formatTimeAgo
} from '../config/newTokenDiscovery';

export default function NewTokenFeed({
  filters: initialFilters,
  maxTokens = 50,
  enableRealTime = true,
  onTokenSelect,
  showFilters = true,
  headerComponent
}: NewTokenFeedProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState('discoveredAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Use the hooks
  const { 
    tokens, 
    loading, 
    error, 
    refetch, 
    hasMore, 
    loadMore, 
    filters, 
    setFilters 
  } = useNewTokens(initialFilters, 20);

  const { 
    connectionStatus, 
    newTokensCount, 
    setOnNewToken,
    requestNotificationPermission 
  } = useNewTokenWebSocket(undefined, enableRealTime);

  // Handle new tokens from WebSocket
  useEffect(() => {
    if (enableRealTime) {
      setOnNewToken((newToken: NewToken) => {
        // Trigger a refetch to get the latest tokens
        refetch();
      });
    }
  }, [enableRealTime, setOnNewToken, refetch]);

  // Filter tokens based on search query
  const filteredTokens = tokens.filter(token => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      token.name.toLowerCase().includes(query) ||
      token.symbol.toLowerCase().includes(query) ||
      token.address.toLowerCase().includes(query) ||
      token.metadata.tags?.some(tag => tag.toLowerCase().includes(query))
    );
  }).slice(0, maxTokens);

  const handleTokenClick = (token: NewToken) => {
    if (onTokenSelect) {
      onTokenSelect(token);
    }
  };

  const handleBoost = (tokenAddress: string) => {
    // Navigate to boost page or emit event
    window.location.href = `/ticker/boost?token=${tokenAddress}`;
  };

  const handleViewDetails = (tokenId: string) => {
    // Navigate to token details/chart page
    window.location.href = `/ticker/listing/${tokenId}`;
  };

  const applyPreset = (presetKey: string) => {
    const preset = FILTER_PRESETS[presetKey as keyof typeof FILTER_PRESETS];
    if (preset) {
      setFilters(preset.filters);
      setSelectedPreset(presetKey);
    }
  };

  const updateFilter = (key: keyof NewTokenFilters, value: any) => {
    setFilters({
      ...filters,
      [key]: value
    });
    setSelectedPreset(null); // Clear preset selection when manually filtering
  };

  const clearFilters = () => {
    setFilters({
      status: 'all',
      chain: 'all',
      hasLiquidity: undefined,
      minLiquidity: 0,
      maxRiskScore: 100,
      tags: [],
      timeRange: undefined
    });
    setSelectedPreset(null);
    setSearchQuery('');
  };

  const handleNotificationRequest = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      console.log('Notifications enabled');
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h2 className="text-2xl font-bold text-white">🆕 New Token Discovery</h2>
          
          {enableRealTime && (
            <div className="flex items-center space-x-2">
              <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs ${
                connectionStatus === 'connected' 
                  ? 'bg-green-900/30 text-green-400' 
                  : 'bg-red-900/30 text-red-400'
              }`}>
                {connectionStatus === 'connected' ? <FaWifi /> : <FaExclamationTriangle />}
                <span>{connectionStatus}</span>
              </div>
              
              {newTokensCount > 0 && (
                <Chip
                  value={`${newTokensCount} new`}
                  className="bg-blue-600 text-white text-xs"
                />
              )}
            </div>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <Button
            size="sm"
            onClick={handleNotificationRequest}
            className="bg-gray-700 text-white px-3 py-2 rounded-lg hover:bg-gray-600 transition-colors"
           }
                  className={`px-3 py-1 rounded-full text-sm transition-colors ${
                    (filters.tags || []).includes(tag)
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="flex items-center justify-between text-sm text-gray-400">
        <div>
          Showing {filteredTokens.length} of {tokens.length} tokens
          {searchQuery && ` matching "${searchQuery}"`}
        </div>
        <div className="flex items-center space-x-4">
          <span>Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-gray-700 text-white rounded px-2 py-1 text-sm border border-gray-600"
          >
            {SORT_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>
                {option.icon} {option.label}
              </option>
            ))}
          </select>
          <button
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="text-gray-400 hover:text-white"
          >
            <BiSortAlt2 className={`transform ${sortOrder === 'desc' ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-900/30 border border-red-500 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <span className="text-red-400">⚠️</span>
            <span className="text-white">Error: {error}</span>
            <button
              className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition-colors ml-auto"
              onClick={refetch}
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && tokens.length === 0 && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span className="ml-3 text-gray-400">Loading new tokens...</span>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredTokens.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold text-white mb-2">No tokens found</h3>
          <p className="text-gray-400 mb-4">
            {searchQuery ? 
              `No tokens match your search "${searchQuery}"` : 
              'No tokens match your current filters'
            }
          </p>
          {(searchQuery || selectedPreset) && (
            <button
              onClick={clearFilters}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Tokens Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredTokens.map((token) => (
          <NewTokenCard
            key={token.id}
            token={token}
            onBoost={handleBoost}
            onViewDetails={handleViewDetails}
            showRiskIndicator={true}
          />
        ))}
      </div>

      {/* Load More */}
      {hasMore && !loading && filteredTokens.length > 0 && (
        <div className="text-center">
          <button
            onClick={loadMore}
            className="bg-gray-700 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-colors"
          >
            Load More Tokens
          </button>
        </div>
      )}

      {/* Loading More */}
      {loading && tokens.length > 0 && (
        <div className="text-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto"></div>
        </div>
      )}
    </div>
  );
}