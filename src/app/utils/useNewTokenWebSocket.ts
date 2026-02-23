"use client";
import { useState, useEffect, useCallback, useRef } from 'react';
import { NewTokenWebSocket, NewTokenDiscovered } from '../utils/newTokenWebSocket';
import { 
  UseWebSocketReturn, 
  WebSocketMessage,
  NewToken
} from '../interface/NewTokenDiscovery.interface';
import { WEBSOCKET_EVENTS } from '../config/newTokenDiscovery';

export default function useNewTokenWebSocket(
  url?: string,
  autoConnect: boolean = true
): UseWebSocketReturn {
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('disconnected');
  const [lastMessage, setLastMessage] = useState<any>(null);
  const [newTokensCount, setNewTokensCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const wsRef = useRef<NewTokenWebSocket | null>(null);
  const mountedRef = useRef(true);

  // Event callbacks stored in refs to avoid re-creating listeners
  const eventCallbacksRef = useRef<{
    onNewToken?: (token: NewToken) => void;
    onStatusUpdate?: (update: any) => void;
    onError?: (error: any) => void;
  }>({});

  const connect = useCallback(() => {
    if (wsRef.current || !mountedRef.current) return;

    try {
      wsRef.current = new NewTokenWebSocket(url);
      
      // Connection status handler
      wsRef.current.on(WEBSOCKET_EVENTS.CONNECTION_STATUS, (data) => {
        if (!mountedRef.current) return;
        
        setConnectionStatus(data.status === 'connected' ? 'connected' : 'disconnected');
        if (data.status === 'connected') {
          setError(null);
          setNewTokensCount(0); // Reset counter on new connection
        }
      });

      // New token discovered handler
      wsRef.current.on(WEBSOCKET_EVENTS.NEW_TOKEN_DISCOVERED, (token: NewTokenDiscovered) => {
        if (!mountedRef.current) return;
        
        setLastMessage({
          type: WEBSOCKET_EVENTS.NEW_TOKEN_DISCOVERED,
          data: token,
          timestamp: new Date().toISOString()
        });
        
        setNewTokensCount(prev => prev + 1);
        
        // Call external callback if provided
        if (eventCallbacksRef.current.onNewToken) {
          eventCallbacksRef.current.onNewToken(token as NewToken);
        }

        // Show notification if enabled and supported
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          new Notification('🆕 New Token Discovered!', {
            body: `${token.name} (${token.symbol}) on ${token.chain}`,
            icon: token.metadata?.logoUrl || '/favicon.ico',
            tag: token.address, // Prevent duplicate notifications
          });
        }
      });

      // Token status update handler
      wsRef.current.on(WEBSOCKET_EVENTS.TOKEN_STATUS_UPDATE, (update) => {
        if (!mountedRef.current) return;
        
        setLastMessage({
          type: WEBSOCKET_EVENTS.TOKEN_STATUS_UPDATE,
          data: update,
          timestamp: new Date().toISOString()
        });

        // Call external callback if provided
        if (eventCallbacksRef.current.onStatusUpdate) {
          eventCallbacksRef.current.onStatusUpdate(update);
        }
      });

      // Error handler
      wsRef.current.on(WEBSOCKET_EVENTS.ERROR, (errorData) => {
        if (!mountedRef.current) return;
        
        setConnectionStatus('error');
        setError(errorData.error || 'WebSocket error');
        
        // Call external callback if provided
        if (eventCallbacksRef.current.onError) {
          eventCallbacksRef.current.onError(errorData);
        }
      });

      // Other event handlers
      wsRef.current.on(WEBSOCKET_EVENTS.LIQUIDITY_EVENT, (data) => {
        if (!mountedRef.current) return;
        setLastMessage({
          type: WEBSOCKET_EVENTS.LIQUIDITY_EVENT,
          data,
          timestamp: new Date().toISOString()
        });
      });

      wsRef.current.on(WEBSOCKET_EVENTS.SOCIAL_VERIFICATION_UPDATE, (data) => {
        if (!mountedRef.current) return;
        setLastMessage({
          type: WEBSOCKET_EVENTS.SOCIAL_VERIFICATION_UPDATE,
          data,
          timestamp: new Date().toISOString()
        });
      });

      // Attempt connection
      setConnectionStatus('connecting');
      wsRef.current.connect().catch((err) => {
        if (!mountedRef.current) return;
        console.error('WebSocket connection failed:', err);
        setConnectionStatus('error');
        setError('Failed to connect to WebSocket');
      });

    } catch (error: any) {
      console.error('Failed to initialize WebSocket:', error);
      setConnectionStatus('error');
      setError(error.message || 'Failed to initialize WebSocket');
    }
  }, [url]);

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.disconnect();
      wsRef.current = null;
    }
    setConnectionStatus('disconnected');
  }, []);

  const reconnect = useCallback(() => {
    disconnect();
    setTimeout(() => {
      if (mountedRef.current) {
        connect();
      }
    }, 1000);
  }, [connect, disconnect]);

  const sendMessage = useCallback((message: any) => {
    if (wsRef.current && connectionStatus === 'connected') {
      try {
        // The send method on our WebSocket class handles JSON stringification
        // For now, we'll just log since the current implementation is mock-based
        console.log('Sending WebSocket message:', message);
      } catch (error) {
        console.error('Failed to send WebSocket message:', error);
      }
    }
  }, [connectionStatus]);

  // Public methods for setting event callbacks
  const setOnNewToken = useCallback((callback: (token: NewToken) => void) => {
    eventCallbacksRef.current.onNewToken = callback;
  }, []);

  const setOnStatusUpdate = useCallback((callback: (update: any) => void) => {
    eventCallbacksRef.current.onStatusUpdate = callback;
  }, []);

  const setOnError = useCallback((callback: (error: any) => void) => {
    eventCallbacksRef.current.onError = callback;
  }, []);

  // Request notification permission
  const requestNotificationPermission = useCallback(async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        const permission = await Notification.requestPermission();
        return permission === 'granted';
      }
      return Notification.permission === 'granted';
    }
    return false;
  }, []);

  // Auto-connect effect
  useEffect(() => {
    if (autoConnect) {
      connect();
    }

    return () => {
      mountedRef.current = false;
      disconnect();
    };
  }, [autoConnect, connect, disconnect]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      mountedRef.current = false;
      if (wsRef.current) {
        wsRef.current.disconnect();
      }
    };
  }, []);

  return {
    connectionStatus,
    isConnected: connectionStatus === 'connected',
    lastMessage,
    sendMessage,
    newTokensCount,
    error,
    // Additional methods
    connect,
    disconnect,
    reconnect,
    setOnNewToken,
    setOnStatusUpdate,
    setOnError,
    requestNotificationPermission
  };
}

// Hook for managing WebSocket with specific token filters
export function useFilteredNewTokenWebSocket(
  filters?: {
    chains?: string[];
    minLiquidity?: number;
    statuses?: string[];
    tags?: string[];
  },
  autoConnect: boolean = true
) {
  const webSocket = useNewTokenWebSocket(undefined, autoConnect);
  const [filteredTokens, setFilteredTokens] = useState<NewToken[]>([]);

  // Filter tokens based on criteria
  useEffect(() => {
    if (webSocket.lastMessage?.type === WEBSOCKET_EVENTS.NEW_TOKEN_DISCOVERED) {
      const token: NewToken = webSocket.lastMessage.data;
      
      // Apply filters
      let passesFilter = true;
      
      if (filters?.chains && filters.chains.length > 0) {
        passesFilter = passesFilter && filters.chains.includes(token.chain);
      }
      
      if (filters?.minLiquidity !== undefined) {
        passesFilter = passesFilter && (token.metadata?.liquidityAmount || 0) >= filters.minLiquidity;
      }
      
      if (filters?.statuses && filters.statuses.length > 0) {
        passesFilter = passesFilter && filters.statuses.includes(token.status);
      }
      
      if (filters?.tags && filters.tags.length > 0) {
        passesFilter = passesFilter && filters.tags.some(tag => 
          token.metadata?.tags?.includes(tag)
        );
      }

      if (passesFilter) {
        setFilteredTokens(prev => {
          // Avoid duplicates
          if (prev.some(t => t.id === token.id || t.address === token.address)) {
            return prev;
          }
          return [token, ...prev].slice(0, 100); // Keep only last 100 tokens
        });
      }
    }
  }, [webSocket.lastMessage, filters]);

  const clearFilteredTokens = useCallback(() => {
    setFilteredTokens([]);
  }, []);

  return {
    ...webSocket,
    filteredTokens,
    clearFilteredTokens
  };
}