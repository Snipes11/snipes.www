import { NextResponse } from "next/server";
import axios from "axios";

const BACKEND = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:3001";

/**
 * POST /api/charts/prices
 * Batch price lookup for up to 50 token addresses.
 *
 * Body: { "tokenAddresses": ["0x...", "0x..."] }
 * Proxies to backend: POST /api/charts/prices
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { tokenAddresses } = body ?? {};

    if (!Array.isArray(tokenAddresses) || tokenAddresses.length === 0) {
      return NextResponse.json(
        { success: false, error: "tokenAddresses must be a non-empty array" },
        { status: 400 }
      );
    }

    if (tokenAddresses.length > 50) {
      return NextResponse.json(
        { success: false, error: "Maximum 50 token addresses per request" },
        { status: 400 }
      );
    }

    const url = `${BACKEND}/api/charts/prices`;
    console.log(`📡 [charts/prices] Batch price fetch for ${tokenAddresses.length} tokens`);

    const { data } = await axios.post(
      url,
      { tokenAddresses },
      {
        timeout: 10000,
        headers: { "Content-Type": "application/json", Accept: "application/json" },
      }
    );

    return NextResponse.json(data);
  } catch (err: any) {
    console.error("❌ [charts/prices] Error:", err.message);
    return NextResponse.json(
      { success: false, error: err.message ?? "Failed to fetch prices" },
      { status: err?.response?.status ?? 500 }
    );
  }
}
