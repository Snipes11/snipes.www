// Core new token interfaces and types

export interface NewToken {
  id: string;
  name: string;
  symbol: string;
  address: string;
  chain: 'solana' | 'ethereum' | 'bsc';
  status: 'active' | 'verified' | 'flagged' | 'inactive' | 'pending';
  createdAt: string;
  discoveredAt: string;
  metadata: TokenMetadata;
  activity?: TokenActivity;
  flags?: TokenFlags;
}

export interface TokenMetadata {
  description: string;
  longDescription?: string;
  totalSupply: string;
  circulatingSupply?: string;
  decimals: number;
  hasLiquidity: boolean;
  liquidityAmount: number;
  initialPrice?: number;
  
  // Contract information
  contract?: {
    creator: string;
    deployer: string;
    deployedAt: string;
    verified: boolean;
    sourceCode: boolean;
    auditStatus: 'audited' | 'unaudited' | 'pending';
  };
  
  // Social and marketing
  socialLinks: SocialLinks;
  
  // Visual assets
  logoUrl: string;
  bannerUrl?: string;
  
  // Token classification
  tags: string[];
  category?: string;
  
  // Risk assessment
  riskAssessment?: RiskAssessment;
  
  // Verification status
  isVerified: boolean;
  riskScore: number;
}

export interface SocialLinks {
  twitter?: string | null;
  telegram?: string | null;
  discord?: string | null;
  website?: string | null;
  github?: string | null;
}

export interface RiskAssessment {
  overallScore: number;
  liquidityRisk: number;
  rugPullRisk: number;
  marketManipulationRisk: number;
  contractRisk: number;
  lastUpdated: string;
}

export interface TokenActivity {
  holders: number;
  transactions24h: number;
  volume24h: number;
  priceChange1h: number;
  priceChange24h: number;
  trendingScore: number;
}

export interface TokenFlags {
  hasRugPullRisk: boolean;
  hasLowLiquidity: boolean;
  unverifiedContract: boolean;
  suspiciousActivity: boolean;
}

export interface MarketData {
  currentPrice: number;
  priceChange: {
    '1h': number;
    '24h': number;
    '7d': number;
  };
  volume: {
    '24h': number;
    '7d': number;
    '30d': number;
  };
  marketCap: number;
  fullyDilutedValuation: number;
  liquidity: LiquidityData;
}

export interface LiquidityData {
  totalLocked: number;
  pools: LiquidityPool[];
  lockedPercentage: number;
}

export interface LiquidityPool {
  dex: string;
  pairAddress: string;
  liquidity: number;
  fee: number;
  volume24h: number;
}

export interface CommunityData {
  holders: number;
  uniqueTransactions24h: number;
  activeTraders24h: number;
  socialEngagement: {
    twitterFollowers: number;
    telegramMembers: number;
    discordMembers: number;
  };
}

export interface TradingPair {
  pair: string;
  price: number;
  volume24h: number;
  priceChange24h: number;
}

export interface DiscoveryInfo {
  source: string;
  method: string;
  confidence: number;
  duplicateChecked: boolean;
  socialVerified: boolean;
  processingTime: number;
}

export interface TrendingData {
  score: number;
  rank: number;
  mentions24h: number;
  searchVolume: number;
  socialSentiment: number;
}

export interface DetailedNewToken extends NewToken {
  marketData: MarketData;
  community: CommunityData;
  tradingPairs: TradingPair[];
  discovery: DiscoveryInfo;
  trending: TrendingData;
  timestamps: {
    created: string;
    discovered: string;
    lastUpdated: string;
    lastVerified?: string;
  };
}

// API Response types
export interface NewTokensResponse {
  tokens: NewToken[];
  pagination: {
    page: number;
    size: number;
    total: number;
    pages: number;
  };
  meta: {
    status: string;
    timestamp: string;
  };
}

export interface RecentTokensResponse {
  tokens: NewToken[];
  meta: {
    limit: number;
    timestamp: string;
    count: number;
  };
}

export interface HealthResponse {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  version: string;
  services: {
    api: ServiceStatus;
    websocket: ServiceStatus;
    grpcServer: ServiceStatus;
    database: ServiceStatus;
  };
  metrics: {
    tokensDiscovered24h: number;
    processingQueue: number;
    averageProcessingTime: number;
    duplicatesDetected24h: number;
  };
}

export interface ServiceStatus {
  status: 'operational' | 'degraded' | 'down';
  responseTime?: number;
  connections?: number;
  clients?: number;
  connectionPool?: string;
}

export interface StatsResponse {
  overview: {
    totalTokensDiscovered: number;
    activeTokens: number;
    verifiedTokens: number;
    flaggedTokens: number;
  };
  activity: {
    last24Hours: {
      tokensDiscovered: number;
      duplicatesFiltered: number;
      socialLinksVerified: number;
      liquidityEventsProcessed: number;
    };
    lastHour: {
      tokensDiscovered: number;
      activeConnections: number;
      processedSuccessfully: number;
    };
  };
  system: {
    grpcConnections: number;
    websocketSubscribers: number;
    processingQueue: {
      size: number;
      averageWaitTime: number;
      throughputPerMinute: number;
    };
  };
  chains: {
    [chain: string]: {
      tokensDiscovered: number;
      lastDiscovery: string;
    };
  };
  performance: {
    averageDiscoveryLatency: number;
    duplicateDetectionRate: string;
    socialVerificationRate: string;
    systemUptime: string;
  };
  timestamp: string;
}

// Filter and search types
export interface NewTokenFilters {
  status?: 'active' | 'verified' | 'flagged' | 'inactive' | 'pending' | 'all';
  chain?: 'solana' | 'ethereum' | 'bsc' | 'all';
  hasLiquidity?: boolean;
  minLiquidity?: number;
  maxRiskScore?: number;
  tags?: string[];
  timeRange?: {
    from: string;
    to: string;
  };
}

export interface SearchParams {
  query?: string;
  filters: NewTokenFilters;
  sortBy: 'discoveredAt' | 'trendingScore' | 'volume24h' | 'liquidityAmount' | 'riskScore';
  sortOrder: 'asc' | 'desc';
  page: number;
  size: number;
}

// WebSocket message types
export interface WebSocketMessage {
  type: 'new_token_discovered' | 'token_status_update' | 'token_supply_update' | 'liquidity_event' | 'social_verification_update' | 'connection_status' | 'error';
  data?: any;
  timestamp?: string;
  id?: string;
}

export interface NewTokenDiscoveredMessage {
  type: 'new_token_discovered';
  data: NewToken;
  timestamp: string;
  id: string;
}

export interface TokenStatusUpdateMessage {
  type: 'token_status_update';
  data: {
    tokenId: string;
    oldStatus: string;
    newStatus: string;
    reason?: string;
  };
  timestamp: string;
  id: string;
}

// Configuration types
export interface NewTokenDiscoveryConfig {
  apiBaseUrl: string;
  websocketUrl?: string;
  enableMockData: boolean;
  mockDataInterval: number;
  maxTokensDisplay: number;
  enableNotifications: boolean;
  enableSoundAlerts: boolean;
  autoRefreshInterval: number;
  defaultFilters: NewTokenFilters;
  riskThresholds: {
    low: number;
    medium: number;
    high: number;
  };
}

// Component props types
export interface NewTokenCardProps {
  token: NewToken;
  onBoost?: (tokenAddress: string) => void;
  onViewDetails?: (tokenId: string) => void;
  showRiskIndicator?: boolean;
  compact?: boolean;
}

export interface NewTokenFeedProps {
  filters?: NewTokenFilters;
  maxTokens?: number;
  enableRealTime?: boolean;
  onTokenSelect?: (token: NewToken) => void;
  showFilters?: boolean;
  headerComponent?: React.ReactNode;
}

export interface NewTokenSearchProps {
  onSearch: (params: SearchParams) => void;
  defaultFilters?: NewTokenFilters;
  availableTags: string[];
  availableChains: string[];
}

// Hook return types
export interface UseNewTokensReturn {
  tokens: NewToken[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
  hasMore: boolean;
  loadMore: () => void;
  filters: NewTokenFilters;
  setFilters: (filters: NewTokenFilters) => void;
}

export interface UseWebSocketReturn {
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'error';
  isConnected: boolean;
  lastMessage: any;
  sendMessage: (message: any) => void;
  newTokensCount: number;
  error: string | null;
  // Additional methods
  connect: () => void;
  disconnect: () => void;
  reconnect: () => void;
  setOnNewToken: (callback: (token: NewToken) => void) => void;
  setOnStatusUpdate: (callback: (update: any) => void) => void;
  setOnError: (callback: (error: any) => void) => void;
  requestNotificationPermission: () => Promise<boolean>;
}

export interface UseNewTokenStatsReturn {
  stats: StatsResponse | null;
  health: HealthResponse | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}