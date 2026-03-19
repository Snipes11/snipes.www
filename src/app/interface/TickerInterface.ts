export interface TrendingScore {
  overall: number;
  volumeScore: number;
  transactionScore: number;
  momentumScore: number;
  tradersScore: number;
  engagementScore: number;
  boostMultiplier: number;
}

export interface TrendingCategory {
  category: string;
  color: string;
  icon: string;
}

export interface RiskScore {
  overall: number;
  contractRisk: number;
  liquidityRisk: number;
  distributionRisk: number;
  behaviorRisk: number;
  socialRisk: number;
  flags: RiskFlag[];
}

export interface RiskFlag {
  type: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  category: string;
  message: string;
  impact: number;
}

export interface RiskAssessment {
  blocked: boolean;
  reason: string;
  warningLevel: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface Ticker {
  id: number;
  chain_id: string;
  dex_id: string;
  token_address: string;
  symbol: string;
  pair_address: string;
  category?: string; // ai, utility, blockchain, memes, gamefi, defi
  base_token: {
    name: string;
    symbol: string;
    address: string;
  };
  quote_token: {
    name: string;
    symbol: string;
    address: string;
  };
  price_native: string;
  price_usd: string;
  txns: {
    h1: { buys: number; sells: number };
    h6: { buys: number; sells: number };
    m5: { buys: number; sells: number };
    h24: { buys: number; sells: number };
  };
  volume: {
    h1: number;
    h6: number;
    m5: number;
    h24: number;
  };
  price_change: {
    h1: number;
    h6: number;
    m5: number;
    h24: number;
  };
  liquidity: {
    usd: number;
    base: number;
    quote: number;
  };
  fdv: string;
  market_cap: string;
  pair_created_at: string;
  info: {
    socials: { url: string; type: string }[];
    imageUrl: string;
    websites: { url: string; label: string }[];
  };
  boost_end_timestamp: string | null;
  updated_at: string;
  created_at: string;
  // New trending features
  trendingScore?: TrendingScore;
  trendingCategory?: TrendingCategory;
  engagement?: number; // User engagement metrics
  estimated_traders?: number; // Estimated unique traders
  is_boosted?: boolean; // Computed field for boost status
  // Anti-fraud features
  riskScore?: RiskScore; // Comprehensive risk assessment
  riskAssessment?: RiskAssessment; // Block/warning decision
  isVerified?: boolean; // Community/manual verification
  reportCount?: number; // Number of user reports
  // Legacy / alternate field names used in watchlist and new-token feeds
  createdAt?: string;
  ticker?: string;
  name?: string;
  trading_data?: {
    price_usd?: string | number;
    [key: string]: any;
  };
}
