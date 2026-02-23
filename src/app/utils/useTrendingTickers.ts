import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useBackendTokens } from "./useBackendTokens";
import { getFallbackAvatar } from "./getTickerImage";

// Backend API configuration
const BACKEND_API_BASE = 'http://localhost:3001';

const fetchTrendingTickersFromBackend = async () => {
  try {
    const url = `${BACKEND_API_BASE}/token-listings?category=Trending&size=20`;
    console.log(`🔥 [Backend] Fetching trending tickers from:`, url);
    
    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });
    
    console.log(`📡 [Backend] Trending response:`, response.status, response.statusText);
    
    if (!response.data?.data || !Array.isArray(response.data.data)) {
      throw new Error('Invalid backend response format');
    }
    
    // Transform backend trending tokens to match your existing format
    const tickers = response.data.data.map((token: any) => {
      // Generate proper token image URL using symbol
      const getTokenImage = (contractAddress: string, symbol: string): string => {
        if (!symbol) {
          return getFallbackAvatar('Token');
        }
        
        // Use symbol to generate a consistent avatar
        return getFallbackAvatar(symbol);
      };

      // Get images for base token
      const baseTokenImage = getTokenImage(token.contract_address || token.token_address, token.ticker || token.symbol);
      const quoteTokenImage = 'https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/So11111111111111111111111111111111111111112/logo.png';

      return {
        id: token.id?.toString() || Math.random().toString(),
        pair_address: token.contract_address || token.token_address,
        base_token: {
          address: token.contract_address || token.token_address,
          name: token.name,
          symbol: token.ticker || token.symbol,
          logoURI: baseTokenImage,
          // Add additional image fields for compatibility with getTickerImage
          image: baseTokenImage,
          image_url: baseTokenImage,
          logo: baseTokenImage,
          logoUrl: baseTokenImage
        },
        quote_token: {
          address: 'So11111111111111111111111111111111111111112',
          name: 'Wrapped SOL',
          symbol: 'SOL',
          logoURI: quoteTokenImage,
          image: quoteTokenImage,
          image_url: quoteTokenImage,
          logo: quoteTokenImage
        },
        price_usd: token.price_usd || 0,
        price_native: token.price_usd || 0,
        price_change: {
          h1: Math.random() * 20 - 10,
          h6: Math.random() * 20 - 10,
          h24: Math.random() * 20 - 10
        },
        volume: {
          h24: token.volume_24h || Math.random() * 100000,
          h6: (token.volume_24h || 0) * 0.25,
          h1: (token.volume_24h || 0) * 0.04
        },
        txns: {
          h24: { buys: Math.floor(Math.random() * 1000), sells: Math.floor(Math.random() * 800) },
          h6: { buys: Math.floor(Math.random() * 300), sells: Math.floor(Math.random() * 250) },
          h1: { buys: Math.floor(Math.random() * 50), sells: Math.floor(Math.random() * 40) }
        },
        liquidity: {
          usd: token.market_cap || Math.random() * 1000000,
          base: 0,
          quote: 0
        },
        created_at: token.launch_date || token.created_at,
        url: `https://app.guardis.finance/solana/${token.contract_address || token.token_address}`,
        chain_id: 'solana',
        dex_id: 'raydium',
        labels: [],
        category: token.category?.toLowerCase() || 'trending',
        
        // Trending-specific fields
        trendingScore: {
          overall: Math.random() * 100,
          volume: Math.random() * 30,
          priceChange: Math.random() * 25,
          liquidity: Math.random() * 20,
          engagement: Math.random() * 25
        },
        trendingCategory: 'hot', // hot, rising, new
        engagement: Math.floor(Math.random() * 1000),
        estimated_traders: Math.floor(Math.random() * 500),
        is_boosted: false, // Backend will indicate if boosted
        
        // Additional info with all image field references for getTickerImage compatibility
        info: {
          description: token.description,
          status: token.status,
          network: token.network || 'Solana',
          // Add image fields to info for getTickerImage compatibility
          imageUrl: baseTokenImage,
          image_url: baseTokenImage,
          logo: baseTokenImage,
          logoUrl: baseTokenImage
        },
        
        // Add top-level image fields for getTickerImage fallbacks
        logo_url: baseTokenImage,
        logoUrl: baseTokenImage,
        image_url: baseTokenImage,
        imageUrl: baseTokenImage,
        logo: baseTokenImage,
        image: baseTokenImage,
        token_address: token.contract_address || token.token_address,
        contract_address: token.contract_address || token.token_address
      };
    });
    
    console.log(`✅ [Backend] Fetched ${tickers.length} trending tokens`);
    return tickers;
    
  } catch (error: any) {
    console.error(`❌ [Backend] Trending API failed:`, {
      message: error.message,
      status: error.response?.status,
      url: error.config?.url
    });
    throw error; // Re-throw to trigger fallback
  }
};

const fetchTrendingTickersFromAPI = async () => {
  const url = `/api/trending`;
  
  console.log(`🔥 [Fallback] Fetching trending tickers from:`, url);
  
  const response = await axios.get(url);
  
  // Handle empty or error responses
  let tickers = response.data.data || response.data || [];
  
  if (!Array.isArray(tickers)) {
    return [];
  }
  
  // Parse JSON string fields from backend and handle trending data
  tickers = tickers.map((ticker: any) => {
    try {
      const processedTicker = {
        ...ticker,
        // Parse JSON strings to objects (if they come as strings)
        base_token: typeof ticker.base_token === 'string' ? JSON.parse(ticker.base_token) : ticker.base_token,
        quote_token: typeof ticker.quote_token === 'string' ? JSON.parse(ticker.quote_token) : ticker.quote_token,
        info: typeof ticker.info === 'string' ? JSON.parse(ticker.info) : ticker.info,
        txns: typeof ticker.txns === 'string' ? JSON.parse(ticker.txns) : ticker.txns,
        volume: typeof ticker.volume === 'string' ? JSON.parse(ticker.volume) : ticker.volume,
        price_change: typeof ticker.price_change === 'string' ? JSON.parse(ticker.price_change) : ticker.price_change,
        liquidity: typeof ticker.liquidity === 'string' ? JSON.parse(ticker.liquidity) : ticker.liquidity,
        
        // Handle trending score data (should already be objects from API)
        trendingScore: ticker.trendingScore || null,
        trendingCategory: ticker.trendingCategory || null,
        engagement: ticker.engagement || 0,
        estimated_traders: ticker.estimated_traders || 0,
        is_boosted: ticker.is_boosted || (ticker.boost_end_timestamp ? 
          new Date(ticker.boost_end_timestamp).getTime() > Date.now() : false
        )
      };

      return processedTicker;
    } catch (e) {
      console.error('Error parsing trending ticker data:', e);
      return {
        ...ticker,
        // Ensure these fields exist even if parsing fails
        trendingScore: null,
        trendingCategory: null,
        engagement: 0,
        estimated_traders: 0,
        is_boosted: ticker.boost_end_timestamp ? 
          new Date(ticker.boost_end_timestamp).getTime() > Date.now() : false
      };
    }
  });
  
  console.log(`✅ [Fallback] Received ${tickers.length} trending tickers with scoring`);
  
  // Log trending score info for debugging
  if (tickers.length > 0) {
    const scoredTickers = tickers.filter((t: any) => t.trendingScore?.overall > 0);
    console.log(`📊 ${scoredTickers.length} tickers have trending scores`);
    
    if (scoredTickers.length > 0) {
      const topScore = Math.max(...scoredTickers.map((t: any) => t.trendingScore?.overall || 0));
      const boostedCount = tickers.filter((t: any) => t.is_boosted).length;
      console.log(`🏆 Top score: ${topScore}/100, ⚡ Boosted: ${boostedCount}`);
    }
  }
  
  return tickers;
};

const fetchTrendingTickers = async () => {
  try {
    // Try backend API first
    return await fetchTrendingTickersFromBackend();
  } catch (backendError) {
    console.warn('🔄 Backend trending failed, falling back to internal API');
    
    try {
      // Fallback to internal API
      return await fetchTrendingTickersFromAPI();
    } catch (fallbackError) {
      console.error('❌ Both trending APIs failed:', { backendError, fallbackError });
      return [];
    }
  }
};

const useTrendingTickers = () => {
  const { data, error, isPending, isFetching } = useQuery({
    queryKey: ["trending-tickers"],
    queryFn: fetchTrendingTickers,
    refetchInterval: 60000, // Refresh every minute for trending
    staleTime: 30000, // Consider data stale after 30 seconds
  });

  return {
    tickers: data ?? [],
    loading: isPending || isFetching,
    error: error instanceof Error ? error.message : null,
  };
};

export default useTrendingTickers;
