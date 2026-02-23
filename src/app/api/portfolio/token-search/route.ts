import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q");

  if (!query || query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const response = await axios.get("https://api.coingecko.com/api/v3/search", {
      params: { query },
      timeout: 8000,
      headers: { Accept: "application/json", "User-Agent": "TickerBooster/1.0" },
    });

    const coins = (response.data.coins || []).slice(0, 10).map((c: any) => ({
      id: c.id,
      symbol: c.symbol.toUpperCase(),
      name: c.name,
      thumb: c.thumb,
      market_cap_rank: c.market_cap_rank,
    }));

    return NextResponse.json({ results: coins });
  } catch (err: any) {
    return NextResponse.json({ results: [], error: err.message });
  }
}
