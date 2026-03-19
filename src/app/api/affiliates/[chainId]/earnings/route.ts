import { NextResponse } from "next/server";
import axios from "axios";
import { getServerApiUrl } from "@/app/utils/apiConfig";

/**
 * GET /api/affiliates/[affiliateUuid]/earnings
 * Query params: year (required), month (required)
 * Requires: Authorization: Bearer <token>
 *
 * Proxies to backend: GET /affiliates/{affiliateUuid}/earnings?year=&month=
 * Note: folder uses [chainId] slug to match sibling dynamic route [chainId]/[walletAddress]
 */
export async function GET(
  request: Request,
  { params }: { params: { chainId: string } }
) {
  try {
    const authHeader = request.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Unauthorized: Missing or invalid token" },
        { status: 401 }
      );
    }

    const { chainId: affiliateUuid } = await Promise.resolve(params);
    const { searchParams } = new URL(request.url);
    const year = searchParams.get("year");
    const month = searchParams.get("month");

    if (!affiliateUuid) {
      return NextResponse.json({ error: "Missing affiliateUuid" }, { status: 400 });
    }
    if (!year || !month) {
      return NextResponse.json(
        { error: "Missing required query params: year, month" },
        { status: 400 }
      );
    }

    const backendUrl = getServerApiUrl(
      `affiliates/${affiliateUuid}/earnings?year=${year}&month=${month}`
    );
    console.log(`📡 [affiliates/earnings] Fetching: ${backendUrl}`);

    const { data } = await axios.get(backendUrl, {
      timeout: 10000,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: authHeader,
      },
    });

    return NextResponse.json(data);
  } catch (err: any) {
    console.error("❌ [affiliates/earnings] Error:", err.message);
    return NextResponse.json(
      { error: err?.response?.data?.message ?? err.message ?? "Error" },
      { status: err?.response?.status ?? 500 }
    );
  }
}
