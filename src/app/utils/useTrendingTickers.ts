import { useQuery } from "@tanstack/react-query";
import axios from "axios";

const fetchTrendingTickers = async () => {
  const url = `/api/trending`;
  
  console.log(`🔥 Fetching trending tickers from:`, url);
  
  const response = await axios.get(url);
  
  // Handle empty or error responses
  let tickers = response.data.data || response.data || [];
  
  if (!Array.isArray(tickers)) {
    return [];
  }
  
  // Parse JSON string fields from backend (same as useActiveTickers)
  tickers = tickers.map((ticker: any) => {
    try {
      return {
        ...ticker,
        // Parse JSON strings to objects
        base_token: typeof ticker.base_token === 'string' ? JSON.parse(ticker.base_token) : ticker.base_token,
        quote_token: typeof ticker.quote_token === 'string' ? JSON.parse(ticker.quote_token) : ticker.quote_token,
        info: typeof ticker.info === 'string' ? JSON.parse(ticker.info) : ticker.info,
        txns: typeof ticker.txns === 'string' ? JSON.parse(ticker.txns) : ticker.txns,
        volume: typeof ticker.volume === 'string' ? JSON.parse(ticker.volume) : ticker.volume,
        price_change: typeof ticker.price_change === 'string' ? JSON.parse(ticker.price_change) : ticker.price_change,
        liquidity: typeof ticker.liquidity === 'string' ? JSON.parse(ticker.liquidity) : ticker.liquidity,
      };
    } catch (e) {
      console.error('Error parsing trending ticker data:', e);
      return ticker; // Return original if parsing fails
    }
  });
  
  console.log(`✅ Received ${tickers.length} trending tickers`);
  
  return tickers;
};

const useTrendingTickers = () => {
  const { data, error, isPending, isFetching } = useQuery({
    queryKey: ["trending-tickers"],
    queryFn: fetchTrendingTickers,
    refetchInterval: 60000, // Refresh every minute for trending
  });

  return {
    tickers: data ?? [],
    loading: isPending || isFetching,
    error: error instanceof Error ? error.message : null,
  };
};

export default useTrendingTickers;
