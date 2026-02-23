"use client";
import React, { useState, useEffect } from 'react';
import { Button, Tabs, TabsHeader, Tab, TabsBody, TabPanel } from '@material-tailwind/react';
import { FaChartLine, FaList, FaCog, FaInfoCircle } from 'react-icons/fa';
import { BiTrendingUp } from 'react-icons/bi';
import NewTokenFeed from './NewTokenFeed';
import { 
  NewToken, 
  NewTokenFilters, 
  HealthResponse, 
  StatsResponse 
} from '../interface/NewTokenDiscovery.interface';
import { useRecentTokens } from '../utils/useNewTokens';
import useNewTokenWebSocket from '../utils/useNewTokenWebSocket';
import axios from 'axios';
import { API_ENDPOINTS, DEFAULT_NEW_TOKEN_CONFIG, formatNumber, formatTimeAgo } from '../config/newTokenDiscovery';

interface NewTokenDiscoveryProps {
  initialTab?: 'feed' | 'trending' | 'stats' | 'settings';
  enableNotifications?: boolean;
  maxDisplayTokens?: number;
  customFilters?: NewTokenFilters;
}

export default function NewTokenDiscovery({
  initialTab = 'feed',
  enableNotifications = true,
  maxDisplayTokens = 100,
  customFilters
}: NewTokenDiscoveryProps) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [healthLoading, setHealthLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [notifications, setNotifications] = useState(enableNotifications);

  // Recent tokens hook
  const { tokens: recentTokens, loading: recentLoading, refetch: refetchRecent } = useRecentTokens(20);

  // WebSocket connection
  const { 
    connectionStatus, 
    newTokensCount, 
    requestNotificationPermission,
    setOnNewToken 
  } = useNewTokenWebSocket(undefined, true);

  // Fetch health data
  const fetchHealth = async () => {
    try {
      setHealthLoading(true);
      const response = await axios.get<HealthResponse>(API_ENDPOINTS.HEALTH);
      setHealth(response.data);
    } catch (error) {
      console.error('Failed to fetch health:', error);
    } finally {
      setHealthLoading(false);
    }
  };

  // Fetch stats data
  const fetchStats = async () => {
    try {
      setStatsLoading(true);
      const response = await axios.get<StatsResponse>(API_ENDPOINTS.STATS);
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setStatsLoading(false);
    }
  };

  // Setup WebSocket listeners
  useEffect(() => {
    setOnNewToken((newToken: NewToken) => {
      if (notifications && 'Notification' in window && Notification.permission === 'granted') {
        new Notification('🆕 New Token Discovered!', {
          body: `${newToken.name} (${newToken.symbol}) discovered on ${newToken.chain}`,
          icon: newToken.metadata.logoUrl,
          tag: `new-token-${newToken.address}`,
        });
      }
    });
  }, [setOnNewToken, notifications]);

  // Initial data fetch
  useEffect(() => {
    fetchHealth();
    fetchStats();
  }, []);

  // Auto-refresh health and stats
  useEffect(() => {
    const interval = setInterval(() => {
      if (activeTab === 'stats') {
        fetchStats();
      }
      fetchHealth();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [activeTab]);

  const handleTokenSelect = (token: NewToken) => {
    // Navigate to token details/chart page
    window.location.href = `/ticker/listing/${token.id}`;
  };

  const handleNotificationToggle = async () => {
    if (!notifications) {
      const granted = await requestNotificationPermission();
      if (granted) {
        setNotifications(true);
      }
    } else {
      setNotifications(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'operational':
        return 'text-green-400';
      case 'degraded':
        return 'text-yellow-400';
      case 'unhealthy':
      case 'down':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with System Status */}
      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="text-3xl">🔍</div>
            <div>
              <h1 className="text-2xl font-bold text-white">New Token Discovery System</h1>
              <p className="text-gray-400">Real-time token discovery and analysis</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Connection Status */}
            <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${
              connectionStatus === 'connected' 
                ? 'bg-green-900/30 text-green-400'
                : connectionStatus === 'connecting'
                ? 'bg-yellow-900/30 text-yellow-400'
                : 'bg-red-900/30 text-red-400'
            }`}>
              <div className={`w-2 h-2 rounded-full ${
                connectionStatus === 'connected' 
                  ? 'bg-green-400 animate-pulse'
                  : connectionStatus === 'connecting'
                  ? 'bg-yellow-400 animate-pulse'
                  : 'bg-red-400'
              }`}></div>
              <span className="capitalize">{connectionStatus}</span>
            </div>

            {/* System Health */}
            {health && (
              <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${
                health.status === 'healthy' 
                  ? 'bg-green-900/30 text-green-400'
                  : 'bg-red-900/30 text-red-400'
              }`}>
                <span>System: {health.status}</span>
              </div>
            )}

            {/* New Tokens Counter */}
            {newTokensCount > 0 && (
              <div className="bg-tickerGreen/20 text-tickerGreen px-3 py-1 rounded-full text-sm">
                +{newTokensCount} new
              </div>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-gray-700">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">{formatNumber(stats.overview.totalTokensDiscovered)}</div>
              <div className="text-sm text-gray-400">Total Discovered</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">{formatNumber(stats.overview.activeTokens)}</div>
              <div className="text-sm text-gray-400">Active Tokens</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-tickerGreen">{formatNumber(stats.overview.verifiedTokens)}</div>
              <div className="text-sm text-gray-400">Verified</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-400">{formatNumber(stats.activity.last24Hours.tokensDiscovered)}</div>
              <div className="text-sm text-gray-400">Last 24h</div>
            </div>
          </div>
        )}
      </div>

      {/* Main Interface */}
      <Tabs value={activeTab} className="w-full">
        <div
          className="bg-gray-800 border border-gray-700 rounded-lg"
        >
          <div className="flex bg-gray-800 border border-gray-700 rounded-lg">
            <button 
              onClick={() => setActiveTab('feed')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'feed' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:text-white'
              }`}
            >
            <div className="flex items-center space-x-2">
              <FaList />
              <span>Live Feed</span>
            </div>
            </button>
            
            <button 
              onClick={() => setActiveTab('trending')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'trending' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:text-white'
              }`}
            >
            <div className="flex items-center space-x-2">
              <BiTrendingUp />
              <span>Trending</span>
            </div>
            </button>
            
            <button 
              onClick={() => setActiveTab('stats')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'stats' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:text-white'
              }`}
            >
            <div className="flex items-center space-x-2">
              <FaChartLine />
              <span>Analytics</span>
            </div>
            </button>
            
            <button 
              onClick={() => setActiveTab('settings')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'settings' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:text-white'
              }`}
            >
            <div className="flex items-center space-x-2">
              <FaCog />
              <span>Settings</span>
            </div>
            </button>
          </div>
        </div>

        <div className="mt-6">
          {/* Live Feed Tab */}
          {activeTab === 'feed' && (
            <div className="p-0 mt-6">
            <NewTokenFeed
              maxTokens={maxDisplayTokens}
              enableRealTime={true}
              onTokenSelect={handleTokenSelect}
              showFilters={true}
              filters={customFilters}
            />
            </div>
          )}

          {/* Trending Tab */}
          {activeTab === 'trending' && (
            <div className="p-0 mt-6">
            <NewTokenFeed
              maxTokens={50}
              enableRealTime={true}
              onTokenSelect={handleTokenSelect}
              showFilters={true}
              filters={{
                ...customFilters,
                status: 'active',
                hasLiquidity: true,
                minLiquidity: 5000
              }}
              headerComponent={
                <div className="bg-orange-900/20 border border-orange-500/20 rounded-lg p-4">
                  <div className="flex items-center space-x-2">
                    <BiTrendingUp className="text-orange-400 text-xl" />
                    <span className="text-orange-400 font-semibold">Trending Tokens</span>
                  </div>
                  <p className="text-sm text-gray-400 mt-1">
                    Tokens with high activity and liquidity in the last 24 hours
                  </p>
                </div>
              }
            />
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'stats' && (
            <div className="p-0 mt-6">
            <div className="space-y-6">
              {/* System Health */}
              <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
                <h3 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
                  <FaInfoCircle className="text-tickerGreen" />
                  <span>System Health</span>
                </h3>
                
                {healthLoading ? (
                  <div className="animate-pulse space-y-2">
                    <div className="h-4 bg-gray-700 rounded w-1/3"></div>
                    <div className="h-4 bg-gray-700 rounded w-1/2"></div>
                    <div className="h-4 bg-gray-700 rounded w-1/4"></div>
                  </div>
                ) : health ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-1">
                      <div className="text-sm text-gray-400">API</div>
                      <div className={`font-semibold ${getStatusColor(health.services.api.status)}`}>
                        {health.services.api.status}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm text-gray-400">WebSocket</div>
                      <div className={`font-semibold ${getStatusColor(health.services.websocket.status)}`}>
                        {health.services.websocket.status}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm text-gray-400">gRPC Server</div>
                      <div className={`font-semibold ${getStatusColor(health.services.grpcServer.status)}`}>
                        {health.services.grpcServer.status}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm text-gray-400">Database</div>
                      <div className={`font-semibold ${getStatusColor(health.services.database.status)}`}>
                        {health.services.database.status}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-red-400">Failed to load health data</div>
                )}
              </div>

              {/* Detailed Statistics */}
              {stats && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Activity Stats */}
                  <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
                    <h4 className="text-lg font-semibold text-white mb-4">24H Activity</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Tokens Discovered</span>
                        <span className="text-white font-semibold">{stats.activity.last24Hours.tokensDiscovered}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Duplicates Filtered</span>
                        <span className="text-yellow-400 font-semibold">{stats.activity.last24Hours.duplicatesFiltered}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Social Links Verified</span>
                        <span className="text-green-400 font-semibold">{stats.activity.last24Hours.socialLinksVerified}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Liquidity Events</span>
                        <span className="text-tickerGreen font-semibold">{stats.activity.last24Hours.liquidityEventsProcessed}</span>
                      </div>
                    </div>
                  </div>

                  {/* Chain Statistics */}
                  <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
                    <h4 className="text-lg font-semibold text-white mb-4">Chain Activity</h4>
                    <div className="space-y-3">
                      {Object.entries(stats.chains).map(([chain, data]) => (
                        <div key={chain} className="flex justify-between items-center">
                          <div>
                            <span className="text-gray-300 capitalize">{chain}</span>
                            <div className="text-xs text-gray-500">
                              Last: {formatTimeAgo(data.lastDiscovery)}
                            </div>
                          </div>
                          <span className="text-white font-semibold">{data.tokensDiscovered}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Performance Metrics */}
              {stats && (
                <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
                  <h4 className="text-lg font-semibold text-white mb-4">Performance Metrics</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-lg font-semibold text-white">{stats.performance.averageDiscoveryLatency}ms</div>
                      <div className="text-sm text-gray-400">Avg Discovery Latency</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold text-green-400">{stats.performance.duplicateDetectionRate}</div>
                      <div className="text-sm text-gray-400">Duplicate Detection</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold text-tickerGreen">{stats.performance.socialVerificationRate}</div>
                      <div className="text-sm text-gray-400">Social Verification</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-semibold text-green-400">{stats.performance.systemUptime}</div>
                      <div className="text-sm text-gray-400">System Uptime</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="p-0 mt-6">
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 space-y-6">
              <h3 className="text-xl font-semibold text-white">Discovery Settings</h3>

              {/* Notification Settings */}
              <div>
                <h4 className="text-lg font-semibold text-white mb-3">Notifications</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-gray-300">Browser Notifications</span>
                      <p className="text-sm text-gray-400">Get notified when new tokens are discovered</p>
                    </div>
                    <button
                      onClick={handleNotificationToggle}
                      className={`px-4 py-2 rounded-lg transition-colors ${
                        notifications 
                          ? 'bg-green-600 hover:bg-green-700 text-white'
                          : 'bg-gray-600 hover:bg-gray-700 text-white'
                      }`}
                    >
                      {notifications ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>
                </div>
              </div>

              {/* System Information */}
              <div>
                <h4 className="text-lg font-semibold text-white mb-3">System Information</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Version</span>
                    <span className="text-white">v1.0.0</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">API Endpoint</span>
                    <span className="text-white font-mono">{API_ENDPOINTS.NEW_TOKENS}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">WebSocket Status</span>
                    <span className={`${getStatusColor(connectionStatus)} capitalize`}>{connectionStatus}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Auto Refresh</span>
                    <span className="text-white">{DEFAULT_NEW_TOKEN_CONFIG.autoRefreshInterval / 1000}s</span>
                  </div>
                </div>
              </div>
            </div>
            </div>
          )}
        </div>
      </Tabs>
    </div>
  );
}