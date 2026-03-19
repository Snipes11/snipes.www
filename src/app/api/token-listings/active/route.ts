import { NextResponse } from "next/server";
import axios from "axios";
import { getServerApiUrl } from "@/app/utils/apiConfig";

/**
 * GET /api/token-listings/active
 * Returns only active/live token listings.
 * Proxies to backend: GET /token-listings/active
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const params = new URLSearchParams();
    const limit = searchParams.get("limit");
    const page = searchParams.get("page");
    const chain = searchParams.get("chain");
    const category = searchParams.get("category");

    if (limit) params.set("limit", limit);
    if (page) params.set("page", page);
    if (chain) params.set("chain", chain);
    if (category) params.set("category", category);

    const url = `${getServerApiUrl("token-listings/active")}${params.size ? `?${params}` : ""}`;
    console.log(`📡 [token-listings/active] Fetching: ${url}`);

    const { data } = await axios.get(url, {
      timeout: 10000,
      headers: { "Content-Type": "application/json", Accept: "application/json" },
    });

    return NextResponse.json(data);
  } catch (err: any) {
    console.error("❌ [token-listings/active] Error:", err.message);
    return NextResponse.json(
      { success: false, error: err?.response?.data?.message ?? err.message ?? "Error" },
      { status: err?.response?.status ?? 500 }
    );
  }
}
