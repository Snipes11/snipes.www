import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    // For Next.js API routes, we need to use a different approach for WebSocket
    // This endpoint provides WebSocket connection information
    const protocol = request.headers.get('x-forwarded-proto') || 'http';
    const host = request.headers.get('host') || 'localhost:3000';
    const wsProtocol = protocol === 'https' ? 'wss' : 'ws';
    
    return NextResponse.json({
      websocketUrl: `${wsProtocol}://${host}/api/new-tokens/websocket`,
      protocols: ['new-token-stream'],
      connectionInfo: {
        maxConnections: 1000,
        messageTypes: [
          'subscribe_new_tokens',
          'unsubscribe_new_tokens',
          'new_token_discovered',
          'token_status_update',
          'token_supply_update',
          'liquidity_event',
          'social_verification_update'
        ]
      },
      status: 'available'
    });
  } catch (error: any) {
    console.error("WebSocket info error:", error?.message || error);
    return NextResponse.json(
      { error: "WebSocket service unavailable" },
      { status: 503 }
    );
  }
}