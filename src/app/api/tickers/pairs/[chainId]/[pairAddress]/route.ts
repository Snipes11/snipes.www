import axios from "axios";
import { NextResponse } from "next/server";
import { getServerApiUrl } from "@/app/utils/apiConfig";

const BACKEND = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:3001";

export async function GET(
  request: Request,
  context: { params: Promise<{ chainId: string; pairAddress: string }> }
) {
  try {
    const { chainId, pairAddress } = await context.params;

    if (!chainId || !pairAddress) {
      return NextResponse.json(
        { error: "Missing parameters" },
        { status: 400 }
      );
    }

    // Primary: GET /indexed-tokens/{chainId}/{pairAddress}
    try {
      const primaryUrl = `${BACKEND}/indexed-tokens/${chainId}/${pairAddress}`;
      console.log(`📡 [pair detail] ${primaryUrl}`);
      const { data } = await axios.get(primaryUrl, { timeout: 8000 });
      // Accept plain object, { token: {} }, { data: {} }, { pair: {} }
      const token = data?.token ?? data?.pair ?? data?.data ?? (Array.isArray(data) ? data[0] : null) ?? data;
      return NextResponse.json(token, { status: 200 });
    } catch (primaryErr: any) {
      console.warn(`⚠️ /indexed-tokens lookup failed (${primaryErr.message}), trying /api/market/${chainId}/${pairAddress}`);
    }

    // Second: GET /api/market/{chainId}/{pairAddress}
    try {
      const marketUrl = `${BACKEND}/api/market/${chainId}/${pairAddress}`;
      console.log(`📡 [pair detail market] ${marketUrl}`);
      const { data } = await axios.get(marketUrl, { timeout: 8000 });
      const token = data?.token ?? data?.pair ?? data?.data ?? (Array.isArray(data) ? data[0] : null) ?? data;
      return NextResponse.json(token, { status: 200 });
    } catch (marketErr: any) {
      console.warn(`⚠️ /api/market lookup failed (${marketErr.message}), falling back to tickers/pairs`);
    }

    // Fallback: GET /tickers/pairs/{chainId}/{pairAddress}
    const fallbackUrl = getServerApiUrl(`tickers/pairs/${chainId}/${pairAddress}`);
    console.log(`🔄 [pair detail fallback] ${fallbackUrl}`);
    const response = await axios.get(fallbackUrl, { timeout: 8000 });
    return NextResponse.json(response.data, { status: 200 });

  } catch (error: any) {
    console.error("Error fetching pair details:", error?.message || error);
    return NextResponse.json(
      { error: error?.message || "Error" },
      { status: 500 }
    );
  }
}
