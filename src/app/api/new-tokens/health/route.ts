import { NextResponse } from "next/server";

export async function GET() {
  try {
    const healthData = {
      status: "healthy",
      timestamp: new Date().toISOString(),
      version: "1.0.0",
      services: {
        api: {
          status: "operational",
          responseTime: Math.floor(Math.random() * 50) + 10 // Mock response time
        },
        websocket: {
          status: "operational",
          connections: Math.floor(Math.random() * 100) + 10 // Mock connection count
        },
        grpcServer: {
          status: "operational",
          clients: Math.floor(Math.random() * 20) + 5 // Mock client count
        },
        database: {
          status: "operational",
          connectionPool: "healthy"
        }
      },
      metrics: {
        tokensDiscovered24h: Math.floor(Math.random() * 500) + 100,
        processingQueue: Math.floor(Math.random() * 50),
        averageProcessingTime: Math.floor(Math.random() * 1000) + 200,
        duplicatesDetected24h: Math.floor(Math.random() * 20) + 5
      }
    };

    return NextResponse.json(healthData, { status: 200 });
  } catch (error: any) {
    console.error("Health check failed:", error?.message || error);
    return NextResponse.json({
      status: "unhealthy",
      timestamp: new Date().toISOString(),
      error: error?.message || "Internal server error"
    }, { status: 500 });
  }
}