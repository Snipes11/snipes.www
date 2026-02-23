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
            placeholder=""
            onPointerEnterCapture={undefined}
            onPointerLeaveCapture={undefined}
            onResize={undefined}
            onResizeCapture={undefined}
          >
            🔔 Enable Notifications
          </Button>
          
          <Button
            size="sm"
            onClick={refetch}
            disabled={loading}
            className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            placeholder=""
            onPointerEnterCapture={undefined}
            onPointerLeaveCapture={undefined}
            onResize={undefined}
            onResizeCapture={undefined}
          >
            <FaSync className={`${loading ? 'animate-spin' : ''}`} />
          </Button>

          {showFilters && (
            <Button
              size="sm"
              onClick={() => setShowFilterPanel(!showFilterPanel)}
              className="bg-gray-700 text-white px-3 py-2 rounded-lg hover:bg-gray-600 transition-colors"
              placeholder=""
              onPointerEnterCapture={undefined}
              onPointerLeaveCapture={undefined}
              onResize={undefined}
              onResizeCapture={undefined}
            >
              <FaFilter />
            </Button>
          )}
        </div>
      </div>

      {headerComponent && <div>{headerComponent}</div>}

      {/* Search and Quick Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[200px]">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search tokens by name, symbol, or tag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-gray-800 text-white border-gray-600 w-full rounded-lg px-3 py-2 border"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
              >
                <FaTimes />
              </button>
            )}
          </div>
        </div>

        {/* Filter Presets */}
        <div className="flex flex-wrap gap-2">
          {Object.entries(FILTER_PRESETS).map(([key, preset]) => (
            <button
              key={key}
              onClick={() => applyPreset(key)}
              className={`px-3 py-2 rounded-lg text-sm transition-colors ${
                selectedPreset === key
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Advanced Filters Panel */}
      {showFilterPanel && (
        <div className="bg-gray-800 rounded-lg p-4 space-y-4 border border-gray-700">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Advanced Filters</h3>
            <Button
              size="sm"
              onClick={clearFilters}
              className="bg-gray-700 text-white px-3 py-2 rounded-lg hover:bg-gray-600"
              placeholder=""
              onPointerEnterCapture={undefined}
              onPointerLeaveCapture={undefined}
              onResize={undefined}
              onResizeCapture={undefined}
            >
              Clear All
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Chain Filter */}
            <div>
              <label className="block text-sm text-gray-400 mb-2">Blockchain</label>
              <select
                value={filters.chain || 'all'}
                onChange={(e) => updateFilter('chain', e.target.value === 'all' ? 'all' : e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 border border-gray-600"
              >
                <option value="all">All Chains</option>
                {SUPPORTED_CHAINS.map(chain => (
                  <option key={chain} value={chain}>
                    {getChainConfig(chain).name}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm text-gray-400 mb-2">Status</label>
              <select
                value={filters.status || 'all'}
                onChange={(e) => updateFilter('status', e.target.value === 'all' ? 'all' : e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 border border-gray-600"
              >
                <option value="all">All Statuses</option>
                {Object.entries(TOKEN_STATUSES).map(([key, status]) => (
                  <option key={key} value={key}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Liquidity Filter */}
            <div>
              <label className="block text-sm text-gray-400 mb-2">Min Liquidity</label>
              <input
                type="number"
                placeholder="0"
                value={filters.minLiquidity || ''}
                onChange={(e) => updateFilter('minLiquidity', e.target.value ? Number(e.target.value) : 0)}
                className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 border border-gray-600"
              />
            </div>

            {/* Risk Score Filter */}
            <div>
              <label className="block text-sm text-gray-400 mb-2">Max Risk Score</label>
              <input
                type="range"
                min="0"
                max="100"
                value={filters.maxRiskScore || 100}
                onChange={(e) => updateFilter('maxRiskScore', Number(e.target.value))}
                className="w-full"
              />
              <span className="text-sm text-gray-400">{filters.maxRiskScore || 100}</span>
            </div>
          </div>

          {/* Tags Filter */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Tags (Select multiple)</label>
            <div className="flex flex-wrap gap-2">
              {COMMON_TAGS.map(tag => (
                <button
                  key={tag}
                  onClick={() => {
                    const currentTags = filters.tags || [];
                    const newTags = currentTags.includes(tag)
                      ? currentTags.filter(t => t !== tag)
                      : [...currentTags, tag];
                    updateFilter('tags', newTags);
                  }}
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