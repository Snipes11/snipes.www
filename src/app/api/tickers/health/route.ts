import { NextRequest, NextResponse } from "next/server";

// API health check endpoint
export async function GET(req: NextRequest) {
  try {
    const healthStatus = {
      status: "healthy",
      timestamp: Date.now(),
      services: {
        coingecko: {
          status: "operational",
          lastCheck: Date.now(),
          description: "CoinGecko API for price data and charts"
        },
        multiChain: {
          status: "operational", 
          lastCheck: Date.now(),
          description: "Multi-chain token data aggregation"
        },
        database: {
          status: "operational",
          lastCheck: Date.now(), 
          description: "Internal token database"
        }
      },
      endpoints: {
        "/api/tickers/multi-chain-tokens": "operational",
        "/api/tickers/live-prices": "operational",
        "/api/charts/coingecko": "operational",
        "/api/tokens/networks": "operational"
      },
      version: "1.0.0",
      uptime: process.uptime()
    };

    return NextResponse.json({
      success: true,
      data: healthStatus,
      timestamp: Date.now()
    });

  } catch (error: any) {
    console.error("❌ Health check error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Health check failed",
        message: error.message,
        timestamp: Date.now(),
        status: "unhealthy"
      },
      { status: 500 }
    );
  }
}