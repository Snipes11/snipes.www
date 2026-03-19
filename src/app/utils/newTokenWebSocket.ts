export interface NewTokenWebSocketMessage {
  type: 'new_token_discovered' | 'token_status_update' | 'token_supply_update' | 'liquidity_event' | 'social_verification_update' | 'connection_status' | 'error' | 'ping' | 'pong';
  data?: any;
  timestamp?: string;
  id?: string;
}

export interface NewTokenDiscovered {
  id: string;
  name: string;
  symbol: string;
  address: string;
  chain: 'solana' | 'ethereum' | 'bsc';
  status: 'active' | 'verified' | 'flagged' | 'inactive' | 'pending';
  createdAt: string;
  discoveredAt: string;
  metadata: {
    hasLiquidity: boolean;
    liquidityAmount: number;
    logoUrl: string;
    socialLinks: {
      twitter?: string | null;
      telegram?: string | null;
      website?: string | null;
    };
    tags: string[];
    riskScore: number;
    isVerified: boolean;
    description: string;
    totalSupply: string;
    decimals: number;
  };
  trendingScore: number;
  activity?: {
    volume24h?: number;
    priceChange24h?: number;
    priceChange1h?: number;
    holders?: number;
    transactions24h?: number;
    trendingScore?: number;
  };
  flags?: {
    hasRugPullRisk: boolean;
    hasLowLiquidity: boolean;
    unverifiedContract: boolean;
    suspiciousActivity: boolean;
  };
}

export class NewTokenWebSocket {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 1000;
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private isManuallyDisconnected = false;
  
  private listeners: {
    [key: string]: ((data: any) => void)[];
  } = {};

  constructor(
    private url?: string,
    private protocols?: string[]
  ) {
    // Use provided URL, then env variable, then fall back to current host
    this.url = url ||
      process.env.NEXT_PUBLIC_WS_URL ||
      `ws://${window.location.host}/api/new-tokens/websocket`;
    this.protocols = protocols || ['new-token-stream'];
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // Only simulate WebSocket when no real server URL is configured in dev
        const hasRealServer = !!process.env.NEXT_PUBLIC_WS_URL;
        if (process.env.NODE_ENV === 'development' && !hasRealServer) {
          this.simulateWebSocket();
          resolve();
          return;
        }

        this.ws = new WebSocket(this.url!, this.protocols);

        this.ws.onopen = () => {
          console.log('🔌 New Token WebSocket connected');
          this.reconnectAttempts = 0;
          this.isManuallyDisconnected = false;
          this.startHeartbeat();
          
          // Subscribe to new tokens
          this.send({
            type: 'subscribe_new_tokens',
            data: {
              filters: {
                chains: ['solana', 'ethereum', 'bsc'],
                minLiquidity: 0,
                includeUnverified: true
              }
            }
          });

          this.emit('connection_status', { status: 'connected' });
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const message: NewTokenWebSocketMessage = JSON.parse(event.data);
            this.handleMessage(message);
          } catch (error) {
            console.error('Failed to parse WebSocket message:', error);
          }
        };

        this.ws.onclose = (event) => {
          console.log('🔌 New Token WebSocket disconnected:', event.code, event.reason);
          this.stopHeartbeat();
          this.emit('connection_status', { status: 'disconnected', code: event.code });
          
          if (!this.isManuallyDisconnected && this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnect();
          }
        };

        this.ws.onerror = (error) => {
          console.error('🔌 New Token WebSocket error:', error);
          this.emit('error', { error: 'WebSocket connection error' });
          reject(error);
        };

      } catch (error) {
        console.error('Failed to create WebSocket connection:', error);
        reject(error);
      }
    });
  }

  private simulateWebSocket() {
    console.log('🔌 Simulating New Token WebSocket (development mode)');
    
    // Emit connection status
    setTimeout(() => {
      this.emit('connection_status', { status: 'connected' });
    }, 100);

    // Simulate new token discoveries every 10-30 seconds
    const simulateNewToken = () => {
      const mockToken: NewTokenDiscovered = {
        id: `mock-${Date.now()}`,
        name: `MockToken ${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
        symbol: `MOCK${Math.floor(Math.random() * 999)}`,
        address: this.generateMockAddress(),
        chain: (['solana', 'ethereum', 'bsc'] as const)[Math.floor(Math.random() * 3)],
        status: (['active', 'verified', 'pending'] as const)[Math.floor(Math.random() * 3)],
        createdAt: new Date().toISOString(),
        discoveredAt: new Date().toISOString(),
        metadata: {
          hasLiquidity: Math.random() > 0.3,
          liquidityAmount: Math.floor(Math.random() * 100000),
          logoUrl: `https://ui-avatars.com/api/?name=MOCK${Math.floor(Math.random() * 999)}&background=random&color=fff&size=128`,
          socialLinks: {
            twitter: Math.random() > 0.5 ? `https://twitter.com/mock${Date.now()}` : null,
            telegram: Math.random() > 0.7 ? `https://t.me/mock${Date.now()}` : null,
            website: Math.random() > 0.6 ? `https://mock${Date.now()}.com` : null
          },
          tags: ['meme', 'defi', 'gaming'].slice(0, Math.floor(Math.random() * 3) + 1),
          riskScore: Math.floor(Math.random() * 100),
          isVerified: Math.random() > 0.7,
          description: `A new mock token on ${['solana', 'ethereum', 'bsc'][Math.floor(Math.random() * 3)]}`,
          totalSupply: Math.floor(Math.random() * 1000000000).toString(),
          decimals: ['solana', 'ethereum', 'bsc'][Math.floor(Math.random() * 3)] === 'solana' ? 9 : 18
        },
        trendingScore: Math.floor(Math.random() * 100),
        activity: {
          volume24h: Math.floor(Math.random() * 50000),
          priceChange24h: (Math.random() - 0.5) * 20,
          priceChange1h: (Math.random() - 0.5) * 5,
          holders: Math.floor(Math.random() * 1000),
          transactions24h: Math.floor(Math.random() * 500),
          trendingScore: Math.floor(Math.random() * 100)
        },
        flags: {
          hasRugPullRisk: Math.random() > 0.9,
          hasLowLiquidity: Math.random() > 0.7,
          unverifiedContract: Math.random() > 0.8,
          suspiciousActivity: Math.random() > 0.95
        }
      };

      this.emit('new_token_discovered', mockToken);
    };

    // Start simulation
    setTimeout(() => {
      simulateNewToken();
      setInterval(simulateNewToken, Math.random() * 20000 + 10000); // 10-30 seconds
    }, 2000);
  }

  private generateMockAddress(): string {
    const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
    let result = '';
    for (let i = 0; i < 44; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  private reconnect() {
    this.reconnectAttempts++;
    const delay = this.reconnectInterval * Math.pow(2, this.reconnectAttempts - 1);
    
    console.log(`🔄 Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
    
    setTimeout(() => {
      this.connect().catch(error => {
        console.error('Reconnection failed:', error);
      });
    }, delay);
  }

  private startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.send({ type: 'ping' });
      }
    }, 30000); // 30 seconds
  }

  private stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  private handleMessage(message: NewTokenWebSocketMessage) {
    if (message.type === 'ping' || message.type === 'pong') {
      // Handle heartbeat response
      return;
    }

    this.emit(message.type, message.data || message);
  }

  private send(message: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    }
  }

  on(event: string, callback: (data: any) => void) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  off(event: string, callback?: (data: any) => void) {
    if (!this.listeners[event]) return;
    
    if (callback) {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    } else {
      this.listeners[event] = [];
    }
  }

  private emit(event: string, data: any) {
    if (!this.listeners[event]) return;
    
    this.listeners[event].forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error in WebSocket event callback:', error);
      }
    });
  }

  disconnect() {
    this.isManuallyDisconnected = true;
    this.stopHeartbeat();
    
    if (this.ws) {
      this.ws.close(1000, 'Manual disconnect');
      this.ws = null;
    }
  }

  getConnectionState(): string {
    if (!this.ws) return 'disconnected';
    
    switch (this.ws.readyState) {
      case WebSocket.CONNECTING:
        return 'connecting';
      case WebSocket.OPEN:
        return 'connected';
      case WebSocket.CLOSING:
        return 'closing';
      case WebSocket.CLOSED:
        return 'disconnected';
      default:
        return 'unknown';
    }
  }
}