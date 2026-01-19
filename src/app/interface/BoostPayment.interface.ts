/**
 * Boost Payment Interfaces
 * 
 * These interfaces define the data structures for the boost payment flow:
 * 1. Frontend request → API
 * 2. API validation → Backend
 * 3. Backend response → Frontend
 */

export interface BoostPaymentRequest {
  /** Blockchain identifier (e.g., "solana", "ethereum") */
  chain_id: string;
  
  /** Token pair address on the DEX */
  pair_address: string;
  
  /** User's wallet address that made the payment */
  wallet_address: string;
  
  /** Payment amount in the native currency */
  amount: number;
  
  /** Payment currency (SOL, ETH, BNB) */
  currency: "SOL" | "ETH" | "BNB";
  
  /** Calculated boost end timestamp (ISO string or Unix timestamp) */
  boost_end_timestamp: string | number;
  
  /** Transaction hash/signature for blockchain verification */
  txhash: string;
  
  /** Optional affiliate UUID for referral tracking */
  affiliate_uuid?: string | null;
}

export interface BoostPaymentResponse {
  success: boolean;
  message: string;
  data?: {
    id: number;
    chain_id: string;
    pair_address: string;
    boost_end_timestamp: string;
    ticker_data?: TokenData;
  };
  error?: string;
}

export interface BoostValidationResult {
  isValid: boolean;
  error?: string;
  details?: {
    duplicateCheck?: { passed: boolean; error?: string };
    blockchainValidation?: { passed: boolean; error?: string };
    priceValidation?: { passed: boolean; error?: string };
    tokenDataFetch?: { passed: boolean; error?: string };
  };
}

export interface TokenData {
  chain_id: string;
  pair_address: string;
  dex_id: string;
  url?: string;
  base_token: {
    address: string;
    name: string;
    symbol: string;
  };
  quote_token: {
    address: string;
    name: string;
    symbol: string;
  };
  price_usd: string;
  price_native: string;
  price_change?: {
    m5: number;
    h1: number;
    h6: number;
    h24: number;
  };
  volume?: {
    m5: number;
    h1: number;
    h6: number;
    h24: number;
  };
  liquidity?: {
    usd: number;
    base: number;
    quote: number;
  };
  txns?: {
    m5: { buys: number; sells: number };
    h1: { buys: number; sells: number };
    h6: { buys: number; sells: number };
    h24: { buys: number; sells: number };
  };
  info?: {
    imageUrl?: string;
    websites?: { label: string; url: string }[];
    socials?: { type: string; url: string }[];
  };
}

export interface BoostAuditRecord {
  id?: number;
  chain_id: string;
  pair_address: string;
  wallet_address: string;
  amount: number;
  currency: string;
  txhash: string;
  boost_hours: number;
  boost_end_timestamp: string;
  affiliate_uuid?: string | null;
  payment_verified: boolean;
  verification_timestamp: string;
  created_at?: string;
}

export interface BoostPriceOption {
  hours: number;
  prices: {
    chainId: string;
    price: number;
    currency: string;
  }[];
}

export interface DurationPriceMapping {
  [hours: number]: {
    SOL: number;
    ETH: number;
    BNB: number;
  };
}
