import axios from "axios";
import { NextResponse } from "next/server";
import { getServerApiUrl } from "@/app/utils/apiConfig";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit") || "20";
    const category = searchParams.get("category");

    // Build query params
    const params = new URLSearchParams();
    params.append("limit", limit);
    if (category) params.append("category", category);

    const backendUrl = `${getServerApiUrl("token-listings")}?${params.toString()}`;
    
    console.log(`📤 Fetching token listings from: ${backendUrl}`);
    
    const { data } = await axios.get(backendUrl, {
      timeout: 10000,
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log(`✅ Received token listings:`, data);

    return NextResponse.json(data, { status: 200 });
  } catch (error: any) {
    console.error("❌ Token Listings API Error:", {
      status: error?.response?.status,
      message: error?.response?.data?.message || error?.message,
      url: error?.config?.url,
    });

    return NextResponse.json(
      { 
        error: error?.response?.data?.message || error?.message || "Failed to fetch token listings",
        data: [] 
      },
      { status: error?.response?.status || 500 }
    );
  }
}
