import { NewTokenDiscoveryConfig, NewTokenFilters } from '../interface/NewTokenDiscovery.interface';

export const DEFAULT_NEW_TOKEN_CONFIG: NewTokenDiscoveryConfig = {
  apiBaseUrl: '/api/new-tokens',
  websocketUrl: undefined, // Will be auto-detected
  enableMockData: process.env.NODE_ENV === 'development',
  mockDataInterval: 15000, // 15 seconds in development
  maxTokensDisplay: 50,
  enableNotifications: true,
  enableSoundAlerts: false,
  autoRefreshInterval: 30000, // 30 seconds
  defaultFilters: {
    status: 'active',
    chain: 'all',
    hasLiquidity: undefined,
    minLiquidity: 0,
    maxRiskScore: 100,
    tags: [],
    timeRange: undefined
  },
  riskThresholds: {
    low: 30,
    medium: 70,
    high: 90
  }
};

export const SUPPORTED_CHAINS = ['solana', 'ethereum', 'bsc'] as const;

export const CHAIN_CONFIGS = {
  solana: {
    name: 'Solana',
    symbol: 'SOL',
    icon: 'https://cdn.worldvectorlogo.com/logos/solana.svg',
    color: '#9945FF',
    explorer: 'https://solscan.io',
    decimals: 9
  },
  ethereum: {
    name: 'Ethereum',
    symbol: 'ETH',
    icon: 'https://cdn.worldvectorlogo.com/logos/ethereum-eth.svg',
    color: '#627EEA',
    explorer: 'https://etherscan.io',
    decimals: 18
  },
  bsc: {
    name: 'Binance Smart Chain',
    symbol: 'BNB',
    icon: 'https://cryptologos.cc/logos/bnb-bnb-logo.svg?v=040',
    color: '#F3BA2F',
    explorer: 'https://bscscan.com',
    decimals: 18
  }
} as const;

export const TOKEN_STATUSES = {
  active: {
    label: 'Active',
    color: '#10B981', // green-500
    description: 'Token is active and trading'
  },
  verified: {
    label: 'Verified',
    color: '#3B82F6', // blue-500
    description: 'Token has been verified and approved'
  },
  flagged: {
    label: 'Flagged',
    color: '#F59E0B', // amber-500
    description: 'Token has been flagged for review'
  },
  inactive: {
    label: 'Inactive',
    color: '#6B7280', // gray-500
    description: 'Token is inactive or delisted'
  },
  pending: {
    label: 'Pending',
    color: '#8B5CF6', // violet-500
    description: 'Token is pending verification'
  }
} as const;

export const RISK_LEVELS = {
  low: {
    label: 'Low Risk',
    color: '#10B981', // green-500
    description: 'Generally safe to trade'
  },
  medium: {
    label: 'Medium Risk',
    color: '#F59E0B', // amber-500
    description: 'Some risks identified'
  },
  high: {
    label: 'High Risk',
    color: '#EF4444', // red-500
    description: 'High risk, exercise caution'
  }
} as const;

export const COMMON_TAGS = [
  'meme',
  'defi',
  'gaming',
  'nft',
  'dao',
  'ai',
  'web3',
  'metaverse',
  'yield-farming',
  'staking',
  'governance',
  'privacy',
  'oracle',
  'layer2',
  'cross-chain',
  'synthetic',
  'insurance',
  'prediction-market'
] as const;

export const TAG_COLORS: { [key: string]: string } = {
  'meme': '#F59E0B',
  'defi': '#3B82F6',
  'gaming': '#10B981',
  'nft': '#8B5CF6',
  'dao': '#F97316',
  'ai': '#EF4444',
  'web3': '#06B6D4',
  'metaverse': '#EC4899',
  'yield-farming': '#84CC16',
  'staking': '#6366F1',
  'governance': '#14B8A6',
  'privacy': '#64748B',
  'oracle': '#DC2626',
  'layer2': '#0EA5E9',
  'cross-chain': '#7C3AED',
  'synthetic': '#059669',
  'insurance': '#DC2626',
  'prediction-market': '#9333EA'
};

export const WEBSOCKET_EVENTS = {
  SUBSCRIBE_NEW_TOKENS: 'subscribe_new_tokens',
  UNSUBSCRIBE_NEW_TOKENS: 'unsubscribe_new_tokens',
  NEW_TOKEN_DISCOVERED: 'new_token_discovered',
  TOKEN_STATUS_UPDATE: 'token_status_update',
  TOKEN_SUPPLY_UPDATE: 'token_supply_update',
  LIQUIDITY_EVENT: 'liquidity_event',
  SOCIAL_VERIFICATION_UPDATE: 'social_verification_update',
  CONNECTION_STATUS: 'connection_status',
  ERROR: 'error'
} as const;

export const API_ENDPOINTS = {
  NEW_TOKENS: '/api/new-tokens',
  RECENT_TOKENS: '/api/new-tokens/recent',
  TOKEN_DETAILS: '/api/new-tokens',
  HEALTH: '/api/new-tokens/health',
  STATS: '/api/new-tokens/stats',
  WEBSOCKET: '/api/new-tokens/websocket'
} as const;

export const NOTIFICATION_TYPES = {
  NEW_TOKEN: 'new_token',
  HIGH_VALUE: 'high_value',
  VERIFIED: 'verified',
  FLAGGED: 'flagged',
  LIQUIDITY_ADDED: 'liquidity_added'
} as const;

export const SORT_OPTIONS = [
  { value: 'discoveredAt', label: 'Discovery Time', icon: '🕒' },
  { value: 'trendingScore', label: 'Trending Score', icon: '🔥' },
  { value: 'volume24h', label: '24h Volume', icon: '📊' },
  { value: 'liquidityAmount', label: 'Liquidity', icon: '💧' },
  { value: 'riskScore', label: 'Risk Score', icon: '⚠️' }
] as const;

export const FILTER_PRESETS = {
  safe: {
    label: '🛡️ Safe Tokens',
    filters: {
      status: 'verified' as const,
      hasLiquidity: true,
      minLiquidity: 10000,
      maxRiskScore: 30
    }
  },
  trending: {
    label: '🔥 Trending',
    filters: {
      status: 'active' as const,
      hasLiquidity: true,
      minLiquidity: 5000
    }
  },
  new: {
    label: '✨ Just Discovered',
    filters: {
      status: 'active' as const,
      timeRange: {
        from: new Date(Date.now() - 3600000).toISOString(), // Last hour
        to: new Date().toISOString()
      }
    }
  },
  highVolume: {
    label: '💹 High Volume',
    filters: {
      status: 'active' as const,
      hasLiquidity: true,
      minLiquidity: 25000
    }
  }
} as const;

// Utility functions for configuration
export function getRiskLevel(score: number): keyof typeof RISK_LEVELS {
  if (score <= DEFAULT_NEW_TOKEN_CONFIG.riskThresholds.low) return 'low';
  if (score <= DEFAULT_NEW_TOKEN_CONFIG.riskThresholds.medium) return 'medium';
  return 'high';
}

export function getChainConfig(chain: keyof typeof CHAIN_CONFIGS) {
  return CHAIN_CONFIGS[chain];
}

export function getStatusConfig(status: keyof typeof TOKEN_STATUSES) {
  return TOKEN_STATUSES[status];
}

export function getTagColor(tag: string): string {
  return TAG_COLORS[tag] || '#6B7280';
}

export function formatTimeAgo(timestamp: string): string {
  const now = Date.now();
  const then = new Date(timestamp).getTime();
  const diffMs = now - then;
  
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return new Date(timestamp).toLocaleDateString();
}

export function formatNumber(num: number, decimals: number = 2): string {
  if (num >= 1e9) return `${(num / 1e9).toFixed(decimals)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(decimals)}M`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(decimals)}K`;
  return num.toFixed(decimals);
}

export function formatPrice(price: number): string {
  if (price >= 1) return `$${price.toFixed(4)}`;
  if (price >= 0.0001) return `$${price.toFixed(6)}`;
  return `$${price.toExponential(2)}`;
}

export function truncateAddress(address: string, startLength: number = 6, endLength: number = 4): string {
  if (address.length <= startLength + endLength) return address;
  return `${address.slice(0, startLength)}...${address.slice(-endLength)}`;
}