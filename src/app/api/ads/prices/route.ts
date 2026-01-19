import axios from "axios";
import { NextResponse } from "next/server";
import { getServerApiUrl } from "@/app/utils/apiConfig";

// Fallback ad prices when backend is unavailable
const FALLBACK_AD_PRICES = [
  {
    id: 1,
    hours: 1,
    name: "1 Hour",
    prices: [
      { chainId: "0", price: 0.5 },  // Solana
      { chainId: "1", price: 0.01 }  // Ethereum
    ]
  },
  {
    id: 2,
    hours: 6,
    name: "6 Hours",
    prices: [
      { chainId: "0", price: 2.5 },
      { chainId: "1", price: 0.05 }
    ]
  },
  {
    id: 3,
    hours: 12,
    name: "12 Hours",
    prices: [
      { chainId: "0", price: 4.5 },
      { chainId: "1", price: 0.08 }
    ]
  },
  {
    id: 4,
    hours: 24,
    name: "24 Hours",
    prices: [
      { chainId: "0", price: 8 },
      { chainId: "1", price: 0.15 }
    ]
  },
];

export async function GET() {
  try {
    const response = await axios.get(
      getServerApiUrl("ads/prices"),
      { timeout: 5000 }
    );

    return NextResponse.json(response.data, { status: 200 });
  } catch (error: any) {
    console.log("⚠️ Backend not available, using fallback ad prices");

    return NextResponse.json(FALLBACK_AD_PRICES, { status: 200 });
  }
}
