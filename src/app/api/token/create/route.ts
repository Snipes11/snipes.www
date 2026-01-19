import axios from "axios";
import { NextResponse } from "next/server";
import { getServerApiUrl } from "@/app/utils/apiConfig";

// Mock mode for testing without backend
const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK_API === 'true';

export async function POST(req: Request) {
  try {
    const tickerData = await req.json();

    // Validate required fields
    if (!tickerData.ticker || !tickerData.name || !tickerData.contract) {
      return NextResponse.json(
        { error: "Missing required fields: ticker, name, or contract address" },
        { status: 400 }
      );
    }

    // Validate payment details
    if (!tickerData.walletAddress || !tickerData.transactionSignature) {
      return NextResponse.json(
        { error: "Missing payment details" },
        { status: 400 }
      );
    }

    if (tickerData.listingFee !== 1 || tickerData.currency !== "SOL") {
      return NextResponse.json(
        { error: "Invalid payment amount. Listing fee is 1 SOL" },
        { status: 400 }
      );
    }

    console.log("Creating token listing:", tickerData);

    // Mock response for testing
    if (MOCK_MODE) {
      console.log("⚠️ MOCK MODE: Simulating successful token creation");
      return NextResponse.json(
        {
          success: true,
          message: "Token listing created successfully (MOCK)",
          data: {
            id: Math.random().toString(36).substr(2, 9),
            ticker: tickerData.ticker,
            name: tickerData.name,
            contract: tickerData.contract,
            network: tickerData.network,
            createdAt: new Date().toISOString(),
          },
        },
        { status: 200 }
      );
    }

    // Forward to backend API (uses environment-based URL)
    const backendUrl = getServerApiUrl("tokens/create");
    
    // Get Authorization header from the incoming request
    const authHeader = req.headers.get("authorization");
    
    console.log("📤 Calling backend token creation:", {
      url: backendUrl,
      hasAuth: !!authHeader,
      authPreview: authHeader ? `${authHeader.substring(0, 20)}...` : 'none'
    });
    
    if (!authHeader) {
      console.error("❌ No Authorization header provided");
      return NextResponse.json(
        { error: "Authentication required. No authorization token provided." },
        { status: 401 }
      );
    }
    
    try {
      const { data } = await axios.post(
        backendUrl,
        tickerData,
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: authHeader,
          },
          timeout: 10000, // 10 second timeout
        }
      );

      return NextResponse.json(
        {
          success: true,
          message: "Token listing created successfully",
          data,
        },
        { status: 200 }
      );
    } catch (backendError: any) {
      console.error("Backend API Error:", {
        url: backendUrl,
        status: backendError?.response?.status,
        message: backendError?.message,
        data: backendError?.response?.data,
      });

      // If backend is unavailable, return helpful error
      if (backendError?.code === 'ECONNREFUSED' || backendError?.code === 'ETIMEDOUT') {
        return NextResponse.json(
          {
            error: "Backend API is not available. Please check NEXT_PUBLIC_API_BASE_URL in .env.local or enable NEXT_PUBLIC_MOCK_API=true for testing.",
            details: `Cannot connect to ${backendUrl}`,
          },
          { status: 503 } // Service Unavailable
        );
      }

      throw backendError;
    }
  } catch (error: any) {
    console.error(
      "API Error:",
      error?.response?.data || error?.message || error
    );

    return NextResponse.json(
      {
        error: error?.response?.data?.message || error?.message || "Failed to create token listing",
        details: error?.response?.data || "Internal server error",
      },
      { status: error?.response?.status || 500 }
    );
  }
}
