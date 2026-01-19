import { useQuery } from "@tanstack/react-query";
import axios from "axios";

const fetchTickers = async (filter?: string) => {
  const url = `/api/active-tickers${filter ? `?filter=${filter}` : ""}`;
  
  console.log(`🔍 [${filter || 'all'}] Fetching from:`, url);
  
  const response = await axios.get(url);
  
  // Handle empty or error responses
  let tickers = response.data.data || response.data || [];
  
  if (!Array.isArray(tickers)) {
    return [];
  }
  
  // Parse JSON string fields from backend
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
      console.error('Error parsing ticker data:', e);
      return ticker; // Return original if parsing fails
    }
  });
  
  // Log the first ticker to verify parsing
  if (tickers.length > 0) {
    console.log(`✅ [${filter || 'all'}] Received ${tickers.length} tickers (parsed)`);
    console.log(`📸 Token: ${tickers[0]?.base_token?.symbol} - ${tickers[0]?.base_token?.name}`);
    console.log(`📸 Has image:`, !!tickers[0]?.info?.imageUrl);
  }
  
  return tickers;
};

const useActiveTickers = (filter?: string) => {
  const { data, error, isPending, isFetching } = useQuery({
    queryKey: ["active-tickers", filter],
    queryFn: () => fetchTickers(filter),
    refetchInterval: 300000, // 5 minutes
  });

  return {
    tickers: data ?? [],
    loading: isPending || isFetching,
    error: error instanceof Error ? error.message : null,
  };
};

export default useActiveTickers;
