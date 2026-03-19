import { NextResponse } from "next/server";
import axios from "axios";

const BACKEND = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:3001";

/**
 * GET /api/market/stats
 * Proxies to backend: GET /api/market/stats
 * Response: { success, data: { totalPairs, livePairs, pendingPairs, byChain } }
 */
export async function GET() {
  try {
    const url = `${BACKEND}/api/market/stats`;
    console.log(`📡 [market/stats] Fetching: ${url}`);

    const { data } = await axios.get(url, { timeout: 8000 });
    return NextResponse.json(data);
  } catch (err: any) {
    console.error("❌ [market/stats] Error:", err.message);
    return NextResponse.json(
      { success: false, error: err?.response?.data?.message ?? err.message ?? "Error" },
      { status: err?.response?.status ?? 500 }
    );
  }
}
