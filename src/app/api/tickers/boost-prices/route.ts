import axios from "axios";
import { NextResponse } from "next/server";
import { getServerApiUrl } from "@/app/utils/apiConfig";

// Fallback prices when backend is not available
const FALLBACK_BOOST_PRICES = [
  {
    hours: 12,
    prices: [
      { chainId: "0", price: 2.4 },  // Solana - 2.4 SOL (doubled from 1.2)
      { chainId: "1", price: 0.02 }, // Ethereum - 0.02 ETH (doubled from 0.01)
    ]
  },
  {
    hours: 24,
    prices: [
      { chainId: "0", price: 5.4 },  // Solana - 5.4 SOL (doubled from 2.7)
      { chainId: "1", price: 0.04 }, // Ethereum - 0.04 ETH (doubled from 0.02)
    ]
  },
  {
    hours: 168, // 7 days
    prices: [
      { chainId: "0", price: 11.4 },  // Solana - 11.4 SOL (doubled from 5.7)
      { chainId: "1", price: 0.2 },  // Ethereum - 0.2 ETH (doubled from 0.1)
    ]
  }
];

export async function GET() {
  try {
    const response = await axios.get(
      getServerApiUrl("tickers/boost-prices"),
      { timeout: 5000 } // 5 second timeout
    );

    return NextResponse.json(response.data, { status: 200 });
  } catch (error: any) {
    console.error("API error:", error?.message || error);
    
    // Return fallback prices if backend is unavailable
    if (error.code === "ECONNREFUSED" || error.code === "ETIMEDOUT" || error.code === "ERR_BAD_REQUEST") {
      console.warn("⚠️ Backend not available, using fallback boost prices");
      return NextResponse.json(FALLBACK_BOOST_PRICES, { status: 200 });
    }

    return NextResponse.json(
      { error: error?.message || "Error" },
      { status: 500 }
    );
  }
}
