import axios from "axios";
import { NextResponse } from "next/server";
import { getServerApiUrl } from "@/app/utils/apiConfig";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query");

    if (!query || query.trim().length === 0) {
      return NextResponse.json({ data: [] }, { status: 200 });
    }

    console.log("🔍 Searching for:", query);

    // Forward search request to your backend
    const response = await axios.get(
      `${getServerApiUrl("tickers")}?search=${query}`,
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      }
    );

    console.log("✅ Search results:", response.data?.data?.length || 0);

    return NextResponse.json(response.data, { status: 200 });
  } catch (error: any) {
    console.error("Search error:", error?.response?.data || error?.message);
    
    // If backend is not available, return empty results
    if (error.code === "ECONNREFUSED" || error.code === "ETIMEDOUT") {
      console.warn("⚠️ Backend not available, returning empty results");
      return NextResponse.json({ data: [] }, { status: 200 });
    }

    return NextResponse.json(
      { error: error?.message || "Search failed" },
      { status: 500 }
    );
  }
}
