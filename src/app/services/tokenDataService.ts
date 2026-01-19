import axios from "axios";
import { TokenData } from "../interface/BoostPayment.interface";

/**
 * Token Data Service
 * 
 * Fetches token/pair data from multiple sources:
 * 1. DexScreener API (primary)
 * 2. PumpFun API (fallback for Solana memecoins)
 * 3. CoinGecko API (fallback for major tokens)
 */

const DEXSCREENER_API = "https://api.dexscreener.com/latest/dex";
const PUMPFUN_API = "https://frontend-api.pump.fun";
const COINGECKO_API = "https://api.coingecko.com/api/v3";

export interface TokenFetchResult {
  success: boolean;
  data?: TokenData;
  source?: "dexscreener" | "pumpfun" | "coingecko";
  error?: string;
}

/**
 * Fetches pair data from DexScreener API
 */
async function fetchFromDexScreener(
  chainId: string,
  pairAddress: string
): Promise<TokenFetchResult> {
  try {
    const url = `${DEXSCREENER_API}/pairs/${chainId}/${pairAddress}`;
    console.log(`📊 Fetching from DexScreener: ${url}`);
    
    const response = await axios.get(url, { timeout: 10000 });
    
    if (response.data?.pair) {
      const pair = response.data.pair;
      return {
        success: true,
        source: "dexscreener",
        data: mapDexScreenerPair(pair),
      };
    }
    
    // Try pairs array format
    if (response.data?.pairs?.[0]) {
      const pair = response.data.pairs[0];
      return {
        success: true,
        source: "dexscreener",
        data: mapDexScreenerPair(pair),
      };
    }
    
    return {
      success: false,
      error: "Pair not found on DexScreener",
    };
  } catch (error: any) {
    console.warn("DexScreener fetch failed:", error.message);
    return {
      success: false,
      error: error.message || "DexScreener API error",
    };
  }
}

/**
 * Fetches token data from PumpFun API (for Solana memecoins)
 */
async function fetchFromPumpFun(tokenAddress: string): Promise<TokenFetchResult> {
  try {
    const url = `${PUMPFUN_API}/coins/${tokenAddress}`;
    console.log(`🎯 Fetching from PumpFun: ${url}`);
    
    const response = await axios.get(url, { timeout: 10000 });
    
    if (response.data) {
      const token = response.data;
      return {
        success: true,
        source: "pumpfun",
        data: {
          chain_id: "solana",
          pair_address: tokenAddress,
          dex_id: "pumpfun",
          base_token: {
            address: tokenAddress,
            name: token.name || "Unknown",
            symbol: token.symbol || "???",
          },
          quote_token: {
            address: "So11111111111111111111111111111111111111112",
            name: "Solana",
            symbol: "SOL",
          },
          price_usd: token.usd_market_cap 
            ? (token.usd_market_cap / (token.total_supply || 1000000000)).toString()
            : "0",
          price_native: "0",
          info: {
            imageUrl: token.image_uri || token.image,
          },
        },
      };
    }
    
    return {
      success: false,
      error: "Token not found on PumpFun",
    };
  } catch (error: any) {
    console.warn("PumpFun fetch failed:", error.message);
    return {
      success: false,
      error: error.message || "PumpFun API error",
    };
  }
}

/**
 * Fetches token data from CoinGecko API (fallback)
 */
async function fetchFromCoinGecko(tokenAddress: string): Promise<TokenFetchResult> {
  try {
    // CoinGecko uses contract addresses for lookup
    const url = `${COINGECKO_API}/coins/solana/contract/${tokenAddress}`;
    console.log(`🦎 Fetching from CoinGecko: ${url}`);
    
    const response = await axios.get(url, { timeout: 10000 });
    
    if (response.data) {
      const coin = response.data;
      return {
        success: true,
        source: "coingecko",
        data: {
          chain_id: "solana",
          pair_address: tokenAddress,
          dex_id: "coingecko",
          base_token: {
            address: tokenAddress,
            name: coin.name || "Unknown",
            symbol: coin.symbol?.toUpperCase() || "???",
          },
          quote_token: {
            address: "So11111111111111111111111111111111111111112",
            name: "Solana",
            symbol: "SOL",
          },
          price_usd: coin.market_data?.current_price?.usd?.toString() || "0",
          price_native: coin.market_data?.current_price?.sol?.toString() || "0",
          price_change: {
            m5: 0,
            h1: coin.market_data?.price_change_percentage_1h_in_currency?.usd || 0,
            h6: 0,
            h24: coin.market_data?.price_change_percentage_24h || 0,
          },
          volume: {
            m5: 0,
            h1: 0,
            h6: 0,
            h24: coin.market_data?.total_volume?.usd || 0,
          },
          info: {
            imageUrl: coin.image?.small || coin.image?.thumb,
          },
        },
      };
    }
    
    return {
      success: false,
      error: "Token not found on CoinGecko",
    };
  } catch (error: any) {
    console.warn("CoinGecko fetch failed:", error.message);
    return {
      success: false,
      error: error.message || "CoinGecko API error",
    };
  }
}

/**
 * Maps DexScreener pair data to our TokenData format
 */
function mapDexScreenerPair(pair: any): TokenData {
  return {
    chain_id: pair.chainId || "unknown",
    pair_address: pair.pairAddress || "",
    dex_id: pair.dexId || "",
    url: pair.url || "",
    base_token: {
      address: pair.baseToken?.address || "",
      name: pair.baseToken?.name || "Unknown",
      symbol: pair.baseToken?.symbol || "???",
    },
    quote_token: {
      address: pair.quoteToken?.address || "",
      name: pair.quoteToken?.name || "Unknown",
      symbol: pair.quoteToken?.symbol || "???",
    },
    price_usd: pair.priceUsd || "0",
    price_native: pair.priceNative || "0",
    price_change: {
      m5: pair.priceChange?.m5 || 0,
      h1: pair.priceChange?.h1 || 0,
      h6: pair.priceChange?.h6 || 0,
      h24: pair.priceChange?.h24 || 0,
    },
    volume: {
      m5: pair.volume?.m5 || 0,
      h1: pair.volume?.h1 || 0,
      h6: pair.volume?.h6 || 0,
      h24: pair.volume?.h24 || 0,
    },
    liquidity: {
      usd: pair.liquidity?.usd || 0,
      base: pair.liquidity?.base || 0,
      quote: pair.liquidity?.quote || 0,
    },
    txns: {
      m5: { buys: pair.txns?.m5?.buys || 0, sells: pair.txns?.m5?.sells || 0 },
      h1: { buys: pair.txns?.h1?.buys || 0, sells: pair.txns?.h1?.sells || 0 },
      h6: { buys: pair.txns?.h6?.buys || 0, sells: pair.txns?.h6?.sells || 0 },
      h24: { buys: pair.txns?.h24?.buys || 0, sells: pair.txns?.h24?.sells || 0 },
    },
    info: {
      imageUrl: pair.info?.imageUrl,
      websites: pair.info?.websites,
      socials: pair.info?.socials,
    },
  };
}

/**
 * Main function to fetch token data with fallback chain
 * 
 * Order of priority:
 * 1. DexScreener (primary, supports most DEXs)
 * 2. PumpFun (for Solana memecoins)
 * 3. CoinGecko (fallback for major tokens)
 */
export async function fetchTokenData(
  chainId: string,
  pairAddress: string
): Promise<TokenFetchResult> {
  console.log(`🔍 Fetching token data for ${chainId}/${pairAddress}`);
  
  // 1. Try DexScreener first (best coverage)
  const dexResult = await fetchFromDexScreener(chainId, pairAddress);
  if (dexResult.success) {
    console.log(`✅ Token data found on DexScreener`);
    return dexResult;
  }
  
  // 2. For Solana, try PumpFun
  if (chainId === "solana" || chainId === "sol") {
    const pumpResult = await fetchFromPumpFun(pairAddress);
    if (pumpResult.success) {
      console.log(`✅ Token data found on PumpFun`);
      return pumpResult;
    }
  }
  
  // 3. Try CoinGecko as final fallback
  const geckoResult = await fetchFromCoinGecko(pairAddress);
  if (geckoResult.success) {
    console.log(`✅ Token data found on CoinGecko`);
    return geckoResult;
  }
  
  // All sources failed
  console.error(`❌ Could not fetch token data from any source`);
  return {
    success: false,
    error: `Token not found. Tried: DexScreener, ${chainId === "solana" ? "PumpFun, " : ""}CoinGecko`,
  };
}

/**
 * Validates that a pair exists and is active
 */
export async function validatePairExists(
  chainId: string,
  pairAddress: string
): Promise<{ exists: boolean; data?: TokenData; error?: string }> {
  const result = await fetchTokenData(chainId, pairAddress);
  
  if (!result.success || !result.data) {
    return {
      exists: false,
      error: result.error || "Pair not found",
    };
  }
  
  return {
    exists: true,
    data: result.data,
  };
}

export const tokenDataService = {
  fetchTokenData,
  validatePairExists,
  fetchFromDexScreener,
  fetchFromPumpFun,
  fetchFromCoinGecko,
};
