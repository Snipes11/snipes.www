import { NextResponse } from "next/server";
import axios from "axios";
import { Ticker } from "@/app/interface/TickerInterface";
import { getFallbackAvatar } from "@/app/utils/getTickerImage";

const BACKEND = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:3001";

const VALID_CHAINS = new Set(["solana", "ethereum", "bsc", "base"]);

// ─── Route handler ─────────────────────────────────────────────────────────────
// Proxies: GET /api/market/{chain}/{pairAddress}
//       → backend: GET /api/market/{chain}/{pairAddress}
// Note: uses [category] slug (same as sibling route) to avoid Next.js slug conflict.
//       The value passed here is expected to be a chain name (solana/ethereum/bsc/base).
export async function GET(
  _request: Request,
  { params }: { params: { category: string; pairAddress: string } }
) {
  const { category: chain, pairAddress } = await Promise.resolve(params);

  if (!chain || !pairAddress) {
    return NextResponse.json(
      { success: false, error: "Missing chain or pairAddress" },
      { status: 400 }
    );
  }

  const chainLower = chain.toLowerCase();
  if (!VALID_CHAINS.has(chainLower)) {
    return NextResponse.json(
      {
        success: false,
        error: `Invalid chain '${chain}'. Valid chains: ${[...VALID_CHAINS].join(", ")}`,
      },
      { status: 400 }
    );
  }

  try {
    const url = `${BACKEND}/api/market/${chainLower}/${pairAddress}`;
    console.log(`📡 [market/pair] Fetching: ${url}`);

    const { data } = await axios.get(url, { timeout: 8000 });

    // If backend returns a full response envelope, pass it through
    if (data?.success !== undefined) {
      return NextResponse.json(data);
    }

    // Normalise bare token object into our Ticker shape
    const raw = data?.data ?? data;
    if (!raw || typeof raw !== "object") {
      return NextResponse.json(
        { success: false, error: "Pair not found" },
        { status: 404 }
      );
    }

    const token0 = raw.token0 ?? {};
    const token1 = raw.token1 ?? {};
    const address = token0.address ?? raw.token_address ?? raw.address ?? "";

    const ticker: Ticker = {
      id: raw.pairAddress ?? raw.pair_address ?? address,
      chain_id: chainLower,
      dex_id: raw.dexName ?? raw.dex_id ?? "unknown",
      pair_address: raw.pairAddress ?? raw.pair_address ?? "",
      token_address: address,
      symbol: token0.symbol ?? raw.symbol ?? "UNKNOWN",
      base_token: {
        address,
        name: token0.name ?? token0.symbol ?? "Unknown",
        symbol: token0.symbol ?? "UNKNOWN",
      },
      quote_token: {
        address: token1.address ?? "",
        name: token1.name ?? token1.symbol ?? "USD",
        symbol: token1.symbol ?? "USD",
      },
      price_usd: String(raw.priceUsd ?? raw.price_usd ?? 0),
      price_native: String(raw.priceNative ?? raw.price_native ?? 0),
      market_cap: String(raw.marketCap ?? raw.market_cap ?? 0),
      fdv: String(raw.fdv ?? raw.marketCap ?? 0),
      price_change: {
        m5: Number(raw.priceChange5m ?? raw.price_change?.m5 ?? 0),
        h1: Number(raw.priceChange1h ?? raw.price_change?.h1 ?? 0),
        h6: Number(raw.priceChange6h ?? raw.price_change?.h6 ?? 0),
        h24: raw.priceChange24h != null ? Number(raw.priceChange24h) : (raw.price_change?.h24 ?? 0),
      },
      volume: {
        m5: Number(raw.volume?.m5 ?? 0),
        h1: Number(raw.volume?.h1 ?? 0),
        h6: Number(raw.volume?.h6 ?? 0),
        h24: Number(raw.volume24hUsd ?? raw.volume?.h24 ?? 0),
      },
      txns: {
        m5: { buys: 0, sells: 0 },
        h1: { buys: 0, sells: 0 },
        h6: { buys: 0, sells: 0 },
        h24: { buys: raw.txCount24h ?? 0, sells: 0 },
      },
      liquidity: {
        usd: Number(raw.liquidityUsd ?? raw.liquidity?.usd ?? 0),
        base: 0,
        quote: 0,
      },
      info: {
        imageUrl: raw.imageUrl ?? raw.logo ?? getFallbackAvatar(token0.symbol ?? "Token"),
        socials: raw.socials ?? [],
        websites: raw.websites ?? [],
      },
      category: (raw.category ?? "").toLowerCase(),
      created_at: raw.firstTradeAt ?? raw.created_at ?? new Date().toISOString(),
      updated_at: raw.updatedAt ?? raw.updated_at ?? new Date().toISOString(),
      pair_created_at: raw.firstTradeAt ?? raw.pair_created_at ?? "",
      boost_end_timestamp: raw.boost_end_timestamp ?? null,
    };

    return NextResponse.json({ success: true, data: ticker, source: raw.source ?? "backend" });
  } catch (err: any) {
    if (err?.response?.status === 404) {
      return NextResponse.json({ success: false, error: "Pair not found" }, { status: 404 });
    }
    console.error(`❌ [market/pair] Error fetching ${chainLower}/${pairAddress}:`, err.message);
    return NextResponse.json(
      { success: false, error: err.message ?? "Failed to fetch pair" },
      { status: 500 }
    );
  }
}
