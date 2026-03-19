import axios from "axios";
import { NextResponse } from "next/server";
import { makeAuthenticatedRequest } from "@/app/utils/authHelper";

// Fallback: Fetch from DexScreener when backend is unavailable
async function fetchFromDexScreener(filter: string) {
  try {
    const response = await axios.get(
      "https://api.dexscreener.com/latest/dex/tokens/So11111111111111111111111111111111111111112",
      { timeout: 10000 }
    );

    const pairs = response.data?.pairs || [];
    
    let filteredPairs = pairs
      .filter((pair: any) => pair.chainId === "solana")
      .slice(0, 20);

    // Apply filters
    if (filter === "gainers") {
      filteredPairs = filteredPairs
        .filter((p: any) => p.priceChange?.h24 > 0)
        .sort((a: any, b: any) => (b.priceChange?.h24 || 0) - (a.priceChange?.h24 || 0));
    } else if (filter === "losers") {
      filteredPairs = filteredPairs
        .filter((p: any) => p.priceChange?.h24 < 0)
        .sort((a: any, b: any) => (a.priceChange?.h24 || 0) - (b.priceChange?.h24 || 0));
    }

    return filteredPairs.map((pair: any) => ({
      id: pair.pairAddress,
      chain_id: pair.chainId,
      pair_address: pair.pairAddress,
      token_address: pair.baseToken?.address,
      base_token: {
        symbol: pair.baseToken?.symbol || "???",
        name: pair.baseToken?.name || "Unknown",
        address: pair.baseToken?.address,
      },
      quote_token: {
        symbol: pair.quoteToken?.symbol || "SOL",
        name: pair.quoteToken?.name || "Solana",
      },
      price_usd: pair.priceUsd,
      price_change: {
        h24: pair.priceChange?.h24 || 0,
      },
      volume: {
        h24: pair.volume?.h24 || 0,
      },
      liquidity: pair.liquidity?.usd || 0,
      fdv: pair.fdv || 0,
      image_url: pair.info?.imageUrl,
      url: pair.url,
    }));
  } catch (error) {
    console.error("DexScreener fallback failed:", error);
    return [];
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const filter = searchParams.get("filter") || "";
  const category = searchParams.get("category") || "";
  const page = searchParams.get("page") || "";
  const size = searchParams.get("size") || "";
  const debug = searchParams.get("debug") === "true";

  try {
    // Build query string forwarding all supported params
    // Spec: GET /active-tickers?page, size, filter (recent|hot|ai|utility|blockchain|memes|gamefi)
    const qp = new URLSearchParams();
    if (filter) qp.set("filter", filter);
    if (category) qp.set("category", category);
    if (page) qp.set("page", page);
    if (size) qp.set("size", size);
    const endpoint = `active-tickers${qp.size ? `?${qp}` : ""}`;
    
    console.log(`📤 Fetching ${endpoint} with authentication`);
    
    const response = await makeAuthenticatedRequest("GET", endpoint);

    let tickers = response.data.data || response.data || [];
    
    // Debug logging
    if (debug || !Array.isArray(tickers) || tickers.length === 0) {
      console.log(`🔍 Debug info for endpoint: ${endpoint}`);
      console.log(`📊 Response structure:`, {
        hasData: !!response.data,
        dataType: typeof response.data,
        isArray: Array.isArray(response.data),
        dataKeys: response.data ? Object.keys(response.data) : [],
        tickersLength: Array.isArray(tickers) ? tickers.length : 'N/A'
      });
      if (tickers.length > 0) {
        console.log(`📝 Sample ticker:`, {
          id: tickers[0]?.id,
          symbol: tickers[0]?.base_token?.symbol || tickers[0]?.symbol,
          category: tickers[0]?.category,
          hasCategory: !!tickers[0]?.category,
          allKeys: Object.keys(tickers[0] || {})
        });
      }
    }
    
    // Add category counts debug
    if (Array.isArray(tickers)) {
      const categoryCount = tickers.reduce((acc: any, ticker: any) => {
        const cat = ticker.category?.toLowerCase() || 'unknown';
        acc[cat] = (acc[cat] || 0) + 1;
        return acc;
      }, {});
      console.log(`📈 Category distribution:`, categoryCount);
    }

    return NextResponse.json(response.data, { status: 200 });
  } catch (error: any) {
    console.log(`⚠️ Backend unavailable, using DexScreener fallback for filter: ${filter}`);
    
    // Try DexScreener as fallback
    const fallbackData = await fetchFromDexScreener(filter);
    
    if (fallbackData.length > 0) {
      return NextResponse.json(fallbackData, { status: 200 });
    }

    return NextResponse.json(
      { error: "Service temporarily unavailable", data: [] },
      { status: 200 }
    );
  }
}
