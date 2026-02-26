import { useEffect, useState, useRef } from 'react';
import { Ticker } from '../interface/TickerInterface';

interface MarketStreamConfig {
  category: 'all' | 'trending' | 'gainers' | 'losers' | 'new';
  chain?: string;
  limit?: number;
}

interface MarketStreamReturn {
  tokens: Ticker[];
  isConnected: boolean;
  isLoading: boolean;
  stats: {
    totalTokens: number;
    totalVolume24h: number;
    chains: Record<string, number>;
  } | null;
}

/**
 * Hook for real-time market streaming
 * Connects to WebSocket server and fetches initial data from REST API
 */
export function useMarketStream(config: MarketStreamConfig): MarketStreamReturn {
  const { category, chain = 'all', limit = 100 } = config;
  
  const [tokens, setTokens] = useState<Ticker[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  
  const wsRef = useRef<WebSocket | null>(null);
  const pingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);

  // Map category to API endpoint
  const getEndpoint = () => {
    const base = '/api/market';
    const chainParam = chain !== 'all' ? `chain=${chain}&` : '';
    
    switch (category) {
      case 'trending':
        return `${base}/trending?${chainParam}limit=${limit}`;
      case 'gainers':
        return `${base}/gainers?${chainParam}limit=${limit}`;
      case 'losers':
        return `${base}/losers?${chainParam}limit=${limit}`;
      case 'new':
        return `${base}/new?${chainParam}limit=${limit}`;
      case 'all':
      default:
        return `${base}/all?${chainParam}limit=${limit}`;
    }
  };

  // Fetch initial data via REST API
  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      console.log(`📡 [MarketStream] Fetching initial data for ${category}...`);
      const response = await fetch(getEndpoint());
      const result = await response.json();
      
      if (result.success && result.data) {
        console.log(`✅ [MarketStream] Loaded ${result.data.length} tokens`);
        setTokens(result.data);
      } else {
        console.warn('⚠️ [MarketStream] No data returned from API');
      }
    } catch (error) {
      console.error('❌ [MarketStream] Failed to fetch initial data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // WebSocket connection
  const connectWebSocket = () => {
    try {
      // Use environment variable or default to localhost
      const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001';
      console.log(`🔌 [MarketStream] Connecting to ${wsUrl}...`);
      
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('✅ [MarketStream] WebSocket connected');
        setIsConnected(true);
        reconnectAttemptsRef.current = 0;

        // Subscribe to market updates
        ws.send(JSON.stringify({
          type: 'subscribe',
          channel: `market:${category}`
        }));

        if (chain !== 'all') {
          ws.send(JSON.stringify({
            type: 'subscribe',
            channel: `market:chain:${chain}`
          }));
        }

        // Setup ping interval
        if (pingIntervalRef.current) {
          clearInterval(pingIntervalRef.current);
        }
        pingIntervalRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'ping' }));
          }
        }, 30000);
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);

          switch (message.type) {
            case 'tokenUpdate':
              // Update existing token or add new one
              setTokens(prev => {
                const index = prev.findIndex(
                  t => t.chain_id === message.data.chain && 
                       t.token_address === message.data.address
                );

                if (index >= 0) {
                  // Update existing token
                  const updated = [...prev];
                  updated[index] = mapMarketDataToTicker(message.data, updated[index]);
                  return updated;
                } else if (prev.length < limit) {
                  // Add new token if we haven't reached limit
                  return [mapMarketDataToTicker(message.data), ...prev];
                }
                return prev;
              });
              break;

            case 'newToken':
              // Prepend new token
              console.log('🆕 [MarketStream] New token:', message.data.symbol);
              setTokens(prev => {
                const newToken = mapMarketDataToTicker(message.data);
                return [newToken, ...prev].slice(0, limit);
              });
              break;

            case 'stats':
              setStats(message.data);
              break;

            case 'pong':
              // Connection alive
              break;

            default:
              console.log('📨 [MarketStream] Unknown message type:', message.type);
          }
        } catch (error) {
          console.error('❌ [MarketStream] Error parsing message:', error);
        }
      };

      ws.onerror = (error) => {
        console.error('❌ [MarketStream] WebSocket error:', error);
      };

      ws.onclose = () => {
        console.log('🔌 [MarketStream] WebSocket disconnected');
        setIsConnected(false);

        // Cleanup ping interval
        if (pingIntervalRef.current) {
          clearInterval(pingIntervalRef.current);
          pingIntervalRef.current = null;
        }

        // Attempt reconnect with exponential backoff
        const maxAttempts = 10;
        if (reconnectAttemptsRef.current < maxAttempts) {
          const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000);
          console.log(`🔄 [MarketStream] Reconnecting in ${delay}ms (attempt ${reconnectAttemptsRef.current + 1}/${maxAttempts})...`);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectAttemptsRef.current++;
            connectWebSocket();
          }, delay);
        }
      };
    } catch (error) {
      console.error('❌ [MarketStream] Failed to create WebSocket:', error);
    }
  };

  // Map market stream data to Ticker interface
  const mapMarketDataToTicker = (data: any, existing?: Ticker): Ticker => {
    return {
      id: existing?.id || (data.address ? data.address.slice(0, 10) : Math.random()),
      chain_id: data.chain || 'solana',
      dex_id: data.dexId || existing?.dex_id || 'unknown',
      pair_address: data.address || data.pairAddress || '',
      token_address: data.address || data.tokenAddress || '',
      symbol: data.symbol || existing?.symbol || 'UNKNOWN',
      price_native: data.priceNative?.toString() || existing?.price_native || '0',
      price_usd: data.priceUsd?.toString() || data.price?.toString() || '0',
      market_cap: data.marketCapUsd?.toString() || data.fdvUsd?.toString() || '0',
      volume: {
        m5: data.volume5m || existing?.volume?.m5 || 0,
        h1: data.volume1h || existing?.volume?.h1 || 0,
        h6: data.volume6h || existing?.volume?.h6 || 0,
        h24: data.volume24hUsd || data.volume24h || existing?.volume?.h24 || 0,
      },
      price_change: {
        m5: data.priceChange5m || existing?.price_change?.m5 || 0,
        h1: data.priceChange1h || existing?.price_change?.h1 || 0,
        h6: data.priceChange6h || existing?.price_change?.h6 || 0,
        h24: data.priceChange24h || existing?.price_change?.h24 || 0,
      },
      txns: {
        m5: { buys: data.txns5m?.buys || 0, sells: data.txns5m?.sells || 0 },
        h1: { buys: data.txns1h?.buys || 0, sells: data.txns1h?.sells || 0 },
        h6: { buys: data.txns6h?.buys || 0, sells: data.txns6h?.sells || 0 },
        h24: { buys: data.txns24h?.buys || 0, sells: data.txns24h?.sells || 0 },
      },
      liquidity: {
        usd: data.liquidityUsd || existing?.liquidity?.usd || 0,
        base: data.liquidityBase || existing?.liquidity?.base || 0,
        quote: data.liquidityQuote || existing?.liquidity?.quote || 0,
      },
      fdv: data.fdvUsd?.toString() || data.marketCapUsd?.toString() || '0',
      created_at: data.createdAt || data.pairCreatedAt || existing?.created_at || new Date().toISOString(),
      updated_at: data.updatedAt || existing?.updated_at || new Date().toISOString(),
      pair_created_at: data.pairCreatedAt || data.createdAt || existing?.pair_created_at || '',
      boost_end_timestamp: existing?.boost_end_timestamp || null,
      info: {
        imageUrl: data.imageUrl || data.logo || existing?.info?.imageUrl || '',
        socials: existing?.info?.socials || [],
        websites: existing?.info?.websites || [],
      },
      base_token: {
        address: data.address || data.baseToken?.address || '',
        name: data.name || data.baseToken?.name || data.symbol || 'Unknown',
        symbol: data.symbol || data.baseToken?.symbol || 'UNKNOWN',
      },
      quote_token: existing?.quote_token || {
        address: data.quoteToken?.address || '',
        name: data.quoteToken?.name || 'USD',
        symbol: data.quoteToken?.symbol || 'USD',
      },
      category: data.category || existing?.category,
      ...existing,
    };
  };

  // Initialize: fetch data and connect WebSocket
  useEffect(() => {
    fetchInitialData();
    connectWebSocket();

    // Cleanup on unmount
    return () => {
      console.log('🧹 [MarketStream] Cleaning up...');
      
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      
      if (pingIntervalRef.current) {
        clearInterval(pingIntervalRef.current);
        pingIntervalRef.current = null;
      }
      
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
    };
  }, [category, chain, limit]);

  return {
    tokens,
    isConnected,
    isLoading,
    stats,
  };
}
