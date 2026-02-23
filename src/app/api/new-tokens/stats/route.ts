import { NextResponse } from "next/server";

export async function GET() {
  try {
    const stats = {
      overview: {
        totalTokensDiscovered: Math.floor(Math.random() * 10000) + 5000,
        activeTokens: Math.floor(Math.random() * 500) + 200,
        verifiedTokens: Math.floor(Math.random() * 100) + 50,
        flaggedTokens: Math.floor(Math.random() * 50) + 10
      },
      activity: {
        last24Hours: {
          tokensDiscovered: Math.floor(Math.random() * 200) + 50,
          duplicatesFiltered: Math.floor(Math.random() * 30) + 5,
          socialLinksVerified: Math.floor(Math.random() * 80) + 20,
          liquidityEventsProcessed: Math.floor(Math.random() * 150) + 30
        },
        lastHour: {
          tokensDiscovered: Math.floor(Math.random() * 20) + 5,
          activeConnections: Math.floor(Math.random() * 50) + 10,
          processedSuccessfully: Math.floor(Math.random() * 15) + 3
        }
      },
      system: {
        grpcConnections: Math.floor(Math.random() * 25) + 5,
        websocketSubscribers: Math.floor(Math.random() * 100) + 20,
        processingQueue: {
          size: Math.floor(Math.random() * 50),
          averageWaitTime: Math.floor(Math.random() * 5000) + 1000,
          throughputPerMinute: Math.floor(Math.random() * 10) + 5
        }
      },
      chains: {
        solana: {
          tokensDiscovered: Math.floor(Math.random() * 100) + 30,
          lastDiscovery: new Date(Date.now() - Math.random() * 3600000).toISOString()
        },
        ethereum: {
          tokensDiscovered: Math.floor(Math.random() * 50) + 15,
          lastDiscovery: new Date(Date.now() - Math.random() * 3600000).toISOString()
        },
        bsc: {
          tokensDiscovered: Math.floor(Math.random() * 30) + 10,
          lastDiscovery: new Date(Date.now() - Math.random() * 3600000).toISOString()
        }
      },
      performance: {
        averageDiscoveryLatency: Math.floor(Math.random() * 2000) + 500,
        duplicateDetectionRate: (Math.random() * 5 + 95).toFixed(2) + '%',
        socialVerificationRate: (Math.random() * 10 + 80).toFixed(2) + '%',
        systemUptime: Math.floor(Math.random() * 99 + 0.5).toFixed(2) + '%'
      },
      timestamp: new Date().toISOString()
    };

    return NextResponse.json(stats, { status: 200 });
  } catch (error: any) {
    console.error("Error fetching stats:", error?.message || error);
    return NextResponse.json(
      { error: error?.message || "Failed to fetch stats" },
      { status: 500 }
    );
  }
}