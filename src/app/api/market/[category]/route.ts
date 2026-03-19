import { NextResponse } from "next/server";
import axios from "axios";
import { Ticker } from "@/app/interface/TickerInterface";
import { getFallbackAvatar } from "@/app/utils/getTickerImage";
import { getServerApiUrl } from "@/app/utils/apiConfig";
import { makeAuthenticatedRequest } from "@/app/utils/authHelper";

const DEXSCREENER_API = "https://api.dexscreener.com/latest/dex";

// ─── Enrich tokens with DexScreener market data ───────────────────────────────
async function enrichWithDexScreener(tickers: Ticker[]): Promise<Ticker[]> {
  if (tickers.length === 0) return tickers;

  console.log(`🔄 [DexScreener] Enriching ${tickers.length} tokens with market data...`);

  // Group tokens by chain for batch fetching
  const byChain = new Map<string, Ticker[]>();
  for (const ticker of tickers) {
    const chain = ticker.chain_id || 'solana';
    if (!byChain.has(chain)) byChain.set(chain, []);
    byChain.get(chain)!.push(ticker);
  }

  const enrichmentMap = new Map<string, any>();

  // Fetch by pair addresses (most accurate)
  for (const [chain, chainTickers] of byChain) {
    const pairAddresses = chainTickers
      .map(t => t.pair_address)
      .filter(addr => addr && addr.length > 10) as string[];

    // DexScreener allows up to 30 pairs per request
    const chunkSize = 30;
    for (let i = 0; i < pairAddresses.length; i += chunkSize) {
      const chunk = pairAddresses.slice(i, i + chunkSize);
      try {
        // Fetch multiple pairs at once
        const url = `${DEXSCREENER_API}/pairs/${chain}/${chunk.join(',')}`;
        const response = await axios.get(url, { timeout: 8000 });
        
        const pairs = response.data?.pairs || (response.data?.pair ? [response.data.pair] : []);
        for (const pair of pairs) {
          if (pair?.pairAddress) {
            enrichmentMap.set(pair.pairAddress.toLowerCase(), {
              priceUsd: pair.priceUsd,
              priceNative: pair.priceNative,
              volume24h: pair.volume?.h24,
              volume6h: pair.volume?.h6,
              volume1h: pair.volume?.h1,
              volume5m: pair.volume?.m5,
              priceChange24h: pair.priceChange?.h24,
              priceChange6h: pair.priceChange?.h6,
              priceChange1h: pair.priceChange?.h1,
              priceChange5m: pair.priceChange?.m5,
              liquidity: pair.liquidity?.usd,
              fdv: pair.fdv,
              marketCap: pair.marketCap || pair.fdv,
              txns: pair.txns,
              pairCreatedAt: pair.pairCreatedAt,
              imageUrl: pair.info?.imageUrl,
            });
          }
        }
      } catch (e: any) {
        console.warn(`⚠️ [DexScreener] Failed to fetch pairs for ${chain}:`, e.message);
      }
    }

    // For tokens without pair data, try fetching by token address
    const tokensNeedingEnrichment = chainTickers.filter(
      t => !enrichmentMap.has(t.pair_address?.toLowerCase() || '')
    );
    const tokenAddresses = tokensNeedingEnrichment
      .map(t => t.token_address)
      .filter(addr => addr && addr.length > 10) as string[];

    // DexScreener /tokens endpoint accepts multiple addresses
    if (tokenAddresses.length > 0) {
      for (let i = 0; i < tokenAddresses.length; i += chunkSize) {
        const chunk = tokenAddresses.slice(i, i + chunkSize);
        try {
          const url = `${DEXSCREENER_API}/tokens/${chunk.join(',')}`;
          const response = await axios.get(url, { timeout: 8000 });
          
          const pairs = response.data?.pairs || [];
          for (const pair of pairs) {
            // Match by token address
            const baseAddr = pair.baseToken?.address?.toLowerCase();
            if (baseAddr && !enrichmentMap.has(baseAddr)) {
              enrichmentMap.set(baseAddr, {
                priceUsd: pair.priceUsd,
                priceNative: pair.priceNative,
                volume24h: pair.volume?.h24,
                volume6h: pair.volume?.h6,
                volume1h: pair.volume?.h1,
                volume5m: pair.volume?.m5,
                priceChange24h: pair.priceChange?.h24,
                priceChange6h: pair.priceChange?.h6,
                priceChange1h: pair.priceChange?.h1,
                priceChange5m: pair.priceChange?.m5,
                liquidity: pair.liquidity?.usd,
                fdv: pair.fdv,
                marketCap: pair.marketCap || pair.fdv,
                txns: pair.txns,
                pairCreatedAt: pair.pairCreatedAt,
                imageUrl: pair.info?.imageUrl,
              });
            }
          }
        } catch (e: any) {
          console.warn(`⚠️ [DexScreener] Failed to fetch tokens:`, e.message);
        }
      }
    }
  }

  console.log(`✅ [DexScreener] Enriched ${enrichmentMap.size} tokens with market data`);

  // Apply enrichment to tickers
  return tickers.map(ticker => {
    const pairKey = ticker.pair_address?.toLowerCase();
    const tokenKey = ticker.token_address?.toLowerCase();
    const enriched = enrichmentMap.get(pairKey || '') || enrichmentMap.get(tokenKey || '');
    
    if (!enriched) return ticker;

    return {
      ...ticker,
      price_usd: enriched.priceUsd ? String(enriched.priceUsd) : ticker.price_usd,
      price_native: enriched.priceNative ? String(enriched.priceNative) : ticker.price_native,
      market_cap: enriched.marketCap ? String(enriched.marketCap) : ticker.market_cap,
      fdv: enriched.fdv ? String(enriched.fdv) : ticker.fdv,
      volume: {
        m5: enriched.volume5m ?? ticker.volume?.m5 ?? 0,
        h1: enriched.volume1h ?? ticker.volume?.h1 ?? 0,
        h6: enriched.volume6h ?? ticker.volume?.h6 ?? 0,
        h24: enriched.volume24h ?? ticker.volume?.h24 ?? 0,
      },
      price_change: {
        m5: enriched.priceChange5m ?? ticker.price_change?.m5 ?? 0,
        h1: enriched.priceChange1h ?? ticker.price_change?.h1 ?? 0,
        h6: enriched.priceChange6h ?? ticker.price_change?.h6 ?? 0,
        h24: enriched.priceChange24h ?? ticker.price_change?.h24 ?? 0,
      },
      liquidity: {
        usd: enriched.liquidity ?? ticker.liquidity?.usd ?? 0,
        base: ticker.liquidity?.base ?? 0,
        quote: ticker.liquidity?.quote ?? 0,
      },
      txns: enriched.txns ? {
        m5: { buys: enriched.txns.m5?.buys ?? 0, sells: enriched.txns.m5?.sells ?? 0 },
        h1: { buys: enriched.txns.h1?.buys ?? 0, sells: enriched.txns.h1?.sells ?? 0 },
        h6: { buys: enriched.txns.h6?.buys ?? 0, sells: enriched.txns.h6?.sells ?? 0 },
        h24: { buys: enriched.txns.h24?.buys ?? 0, sells: enriched.txns.h24?.sells ?? 0 },
      } : ticker.txns,
      pair_created_at: enriched.pairCreatedAt || ticker.pair_created_at,
      info: {
        ...ticker.info,
        imageUrl: enriched.imageUrl || ticker.info?.imageUrl,
      },
    };
  });
}

// ─── Transform streamer token ➜ Ticker interface ─────────────────────────────
function transformStreamerToken(token: any, index: number): Ticker {
  // Backend returns fields: token0_symbol, token0_name, token0_address,
  //   price_usd, liquidity_usd, volume_24h_usd, price_change_24h,
  //   chain, dex_name, first_trade_at, pair_address
  const chain = (token.chain || token.chain_id || "solana").toLowerCase();

  // token0_address is the base token address; pair_address is the pair
  const address =
    token.token0_address ??
    token.address ??
    token.token_address ??
    token.pairAddress ??
    "";
  const pairAddress =
    token.pair_address ??
    token.pairAddress ??
    address;

  const symbol =
    token.token0_symbol ??
    token.symbol ??
    token.ticker ??
    "UNKNOWN";
  const name =
    token.token0_name ??
    token.name ??
    symbol;
  const dexId =
    token.dex_name ??
    token.dexName ??
    token.dex_id ??
    "unknown";
  const pairCreatedAt =
    token.first_trade_at ??
    token.pairCreatedAt ??
    token.pair_created_at ??
    "";

  const imageUrl =
    token.image ??
    token.imageUrl ??
    token.logoUrl ??
    token.logo_url ??
    token.logo ??
    getFallbackAvatar(symbol);

  const priceUsd   = parseFloat(token.price_usd    ?? token.priceUsd    ?? token.price        ?? 0);
  const marketCap  = parseFloat(token.market_cap   ?? token.marketCap   ?? 0);
  const volume24h  = parseFloat(token.volume_24h_usd ?? token.volume24hUsd ?? token.volume_24h ?? token.volume?.h24 ?? 0);
  const priceChange24h = parseFloat(
    token.price_change_24h ?? token.priceChange24h ?? token.price_change?.h24 ?? 0
  );
  const liquidityUsd = parseFloat(
    token.liquidity_usd ?? token.liquidityUsd ?? token.liquidity?.usd ?? 0
  );

  return {
    id: token.id ?? pairAddress ?? index + 1,
    chain_id: chain,
    dex_id: dexId,
    pair_address: pairAddress,
    token_address: address,
    symbol,
    base_token: {
      address,
      name,
      symbol,
    },
    quote_token: {
      address:
        chain === "solana"
          ? "So11111111111111111111111111111111111111112"
          : "0x0000000000000000000000000000000000000000",
      name: chain === "solana" ? "Wrapped SOL" : "USDT",
      symbol: chain === "solana" ? "SOL" : "USDT",
    },
    price_usd: String(priceUsd),
    price_native: String(priceUsd),
    market_cap: String(marketCap),
    fdv: String(token.fdv ?? marketCap),
    price_change: {
      m5: parseFloat(token.priceChange5m ?? token.price_change?.m5 ?? 0),
      h1: parseFloat(token.priceChange1h ?? token.price_change?.h1 ?? 0),
      h6: parseFloat(token.priceChange6h ?? token.price_change?.h6 ?? 0),
      h24: priceChange24h,
    },
    volume: {
      m5: parseFloat(token.volume5m ?? token.volume?.m5 ?? 0),
      h1: parseFloat(token.volume1h ?? token.volume?.h1 ?? 0),
      h6: parseFloat(token.volume6h ?? token.volume?.h6 ?? 0),
      h24: volume24h,
    },
    txns: {
      m5: { buys: token.txns5m?.buys ?? 0, sells: token.txns5m?.sells ?? 0 },
      h1: { buys: token.txns1h?.buys ?? 0, sells: token.txns1h?.sells ?? 0 },
      h6: { buys: token.txns6h?.buys ?? 0, sells: token.txns6h?.sells ?? 0 },
      h24: { buys: token.txns24h?.buys ?? token.txCount24h ?? 0, sells: token.txns24h?.sells ?? 0 },
    },
    liquidity: {
      usd: liquidityUsd || marketCap * 0.1,
      base: 0,
      quote: 0,
    },
    info: {
      imageUrl,
      socials: token.socials ?? [],
      websites: token.websites ?? [],
    },
    category: (
      token.category ??
      token.tokenCategory ??
      token.token_category ??
      (Array.isArray(token.tags) ? token.tags[0] : token.tags) ??
      token.type ??
      token.label ??
      ""
    ).toLowerCase(),
    created_at: token.createdAt ?? token.created_at ?? pairCreatedAt ?? new Date().toISOString(),
    updated_at: token.updatedAt ?? token.updated_at ?? new Date().toISOString(),
    pair_created_at: pairCreatedAt,
    boost_end_timestamp: token.boost_end_timestamp ?? null,
  };
}

// ─── Filter param mapping for /active-tickers ──────────────────────────────────
const FILTER_MAP: Record<string, string> = {
  all:      "",
  trending: "hot",
  gainers:  "gainers",
  losers:   "losers",
  new:      "recent",
  search:   "",
};

// ─── Primary: /active-tickers (authenticated) ───────────────────────────────
async function fetchFromActiveTickers(
  marketCat: string,
  chain: string,
  limit: number,
  offset: number,
  tokenCategory?: string,
  q?: string,
  search?: string
): Promise<any[]> {
  const qp = new URLSearchParams();

  // Filter strategy — maps market category to /active-tickers filter param
  const filter = FILTER_MAP[marketCat] ?? "";
  if (filter) qp.set("filter", filter);

  // Token category (AI, Meme, GameFi …)
  if (tokenCategory) qp.set("category", tokenCategory);

  // Pagination
  const page = Math.floor(offset / limit) + 1;
  qp.set("page", String(page));
  qp.set("size", String(limit));

  // Full-text search
  const searchTerm = search ?? q;
  if (searchTerm) qp.set("search", searchTerm);

  const endpoint = `active-tickers${qp.size ? `?${qp}` : ""}`;
  console.log(`📡 [market/${marketCat}] Fetching from active-tickers: ${endpoint}`);

  const response = await makeAuthenticatedRequest("GET", endpoint);
  const data = response.data;

  // Accept: plain array, { data: [...] }, { tokens|pairs|items: [...] }
  if (Array.isArray(data))         return data;
  if (Array.isArray(data?.data))   return data.data;
  if (Array.isArray(data?.tokens)) return data.tokens;
  if (Array.isArray(data?.pairs))  return data.pairs;
  if (Array.isArray(data?.items))  return data.items;
  return [];
}

// ─── Fallback: /token-listings from backend ─────────────────────────────────
async function fetchFromListings(
  marketCat: string,
  chain: string,
  limit: number,
  offset: number,
  tokenCategory?: string,
  q?: string,
  search?: string
): Promise<any[]> {
  const params = new URLSearchParams({ size: String(limit), page: String(Math.floor(offset / limit) + 1) });
  if (chain && chain !== "all") params.set("network", chain);
  if (tokenCategory) params.set("category", tokenCategory);
  if (q) params.set("q", q);
  if (search) params.set("search", search);

  const listingUrl = getServerApiUrl(`token-listings?${params}`);
  console.log(`🔄 [market/${marketCat}] Fallback → token-listings: ${listingUrl}`);

  const { data } = await axios.get(listingUrl, { timeout: 10000 });

  let tokens: any[] = Array.isArray(data?.data)
    ? data.data
    : Array.isArray(data)
    ? data
    : [];

  // Sort by market category
  switch (marketCat) {
    case "trending":
      tokens = tokens.sort(
        (a, b) =>
          Math.abs(b.price_change?.h24 ?? b.priceChange24h ?? 0) -
          Math.abs(a.price_change?.h24 ?? a.priceChange24h ?? 0)
      );
      break;
    case "gainers":
      tokens = tokens
        .filter((t) => (t.price_change?.h24 ?? t.priceChange24h ?? 0) > 0)
        .sort(
          (a, b) =>
            (b.price_change?.h24 ?? b.priceChange24h ?? 0) -
            (a.price_change?.h24 ?? a.priceChange24h ?? 0)
        );
      break;
    case "losers":
      tokens = tokens
        .filter((t) => (t.price_change?.h24 ?? t.priceChange24h ?? 0) < 0)
        .sort(
          (a, b) =>
            (a.price_change?.h24 ?? a.priceChange24h ?? 0) -
            (b.price_change?.h24 ?? b.priceChange24h ?? 0)
        );
      break;
    case "new":
      tokens = tokens.sort(
        (a, b) =>
          new Date(b.launch_date ?? b.createdAt ?? 0).getTime() -
          new Date(a.launch_date ?? a.createdAt ?? 0).getTime()
      );
      break;
    default:
      tokens = tokens.sort(
        (a, b) =>
          parseFloat(b.market_cap ?? b.marketCap ?? "0") -
          parseFloat(a.market_cap ?? a.marketCap ?? "0")
      );
  }

  return tokens.slice(0, limit);
}

// ─── Route handler ─────────────────────────────────────────────────────────────
export async function GET(
  request: Request,
  { params }: { params: Promise<{ category: string }> }
) {
  const { searchParams } = new URL(request.url);
  const { category } = await params;

  // Path segment: the market sort/filter type (trending, gainers, losers, new, all, search)
  const marketCat = category?.toLowerCase() ?? "all";
  // Query param: token category label (Meme, AI, GameFi, etc.) — optional
  const tokenCategory = searchParams.get("category") ?? undefined;
  // Chain filter — solana | ethereum | bsc | base
  const chain = searchParams.get("chain") ?? "all";
  // Search query (only relevant when marketCat === "search" or "all")
  const q = searchParams.get("q") ?? undefined;
  // Pagination — backend uses limit + offset (default 50 for market, 100 for all)
  const defaultLimit = marketCat === "all" ? 100 : 50;
  const limit = Math.min(parseInt(searchParams.get("limit") ?? String(defaultLimit)), 500);

  const VALID = ["all", "trending", "gainers", "losers", "new", "search"];
  if (!VALID.includes(marketCat)) {
    return NextResponse.json({ success: false, error: `Invalid category '${marketCat}'. Valid: ${VALID.join(", ")}` }, { status: 400 });
  }

  if (marketCat === "search" && !q) {
    return NextResponse.json({ success: false, error: "Missing required query param: q" }, { status: 400 });
  }

  // offset-based pagination (backend default: 50 for market, 100 for all)
  const offset = Math.max(0, parseInt(searchParams.get("offset") ?? "0"));
  // search — full-text filter, only forwarded on 'all' and 'search'
  const search = (marketCat === "all" || marketCat === "search")
    ? (searchParams.get("search") ?? undefined)
    : undefined;

  let raw: any[] = [];
  let source = "active-tickers";

  // 1. Try backend /active-tickers endpoint (authenticated)
  try {
    raw = await fetchFromActiveTickers(marketCat, chain, limit, offset, tokenCategory, q, search);
  } catch (authErr: any) {
    console.warn(`⚠️ active-tickers unavailable: ${authErr.message}. Falling back to token-listings`);
    source = "listings";
  }

  // 2. Fallback to token-listings (search has no listings fallback)
  //    Also fallback when tokenCategory was requested but active-tickers returned
  //    no category-tagged tokens (production backend may ignore the category param).
  // Debug: log sample raw token fields so production Vercel logs show what the backend returns
  if (raw.length > 0 && tokenCategory) {
    const s = raw[0];
    console.log(
      `[DEBUG market/${marketCat}] raw[0] keys: ${Object.keys(s).join(", ")}\n` +
      `[DEBUG market/${marketCat}] category-fields → category=${s.category}, tokenCategory=${s.tokenCategory}, token_category=${s.token_category}, type=${s.type}, label=${s.label}, tags=${JSON.stringify(s.tags)}`
    );
  }

  const needsCategoryFallback = (() => {
    if (!tokenCategory || raw.length === 0) return raw.length === 0 && marketCat !== "search";
    const tc = tokenCategory.toLowerCase();
    const hasTagged = raw.some(t => {
      const cat = (
        t.category ??
        t.tokenCategory ??
        t.token_category ??
        (Array.isArray(t.tags) ? t.tags[0] : t.tags) ??
        t.type ??
        t.label ??
        ""
      ).toLowerCase();
      return cat === tc;
    });
    return !hasTagged;
  })();

  if (needsCategoryFallback && marketCat !== "search") {
    try {
      const listingsData = await fetchFromListings(marketCat, chain, limit, offset, tokenCategory, q, search);
      if (listingsData.length > 0) {
        raw = listingsData;
        source = "listings";
      }
    } catch (listingErr: any) {
      if (raw.length === 0) {
        console.error(`❌ Listing fallback also failed: ${listingErr.message}`);
        return NextResponse.json({ success: true, data: [], source: "none", total: 0 });
      }
      console.warn(`⚠️ Listing fallback failed (using active-tickers result): ${listingErr.message}`);
    }
  }

  let tickers: Ticker[] = raw.map((t, i) => transformStreamerToken(t, i));

  // 3. Enrich with DexScreener market data (prices, volumes, etc.)
  try {
    tickers = await enrichWithDexScreener(tickers);
  } catch (enrichErr: any) {
    console.warn(`⚠️ DexScreener enrichment failed: ${enrichErr.message}`);
    // Continue with unenriched data
  }

  // 4. Client-side token category filter
  if (tokenCategory && tickers.length > 0) {
    const tc = tokenCategory.toLowerCase();
    const catFiltered = tickers.filter((t) => {
      const cat = (
        t.category ??
        (t as any).tokenCategory ??
        (t as any).token_category ??
        ""
      ).toLowerCase();
      return cat === tc;
    });

    if (catFiltered.length > 0) {
      // Category field present in response — apply precise client-side filter
      tickers = catFiltered;
      console.log(`✅ [market/${marketCat}] Category filter '${tc}': ${catFiltered.length}/${tickers.length} tokens`);
    } else if (source === "listings") {
      // We queried token-listings with ?category=tokenCategory — trust the endpoint
      // filtered correctly even if individual tokens don't carry a category field.
      console.log(
        `ℹ️ [market/${marketCat}] Category '${tc}': trusting listings endpoint (${tickers.length} tokens, no category field in response)`
      );
      // tickers stays as-is
    } else {
      // active-tickers returned data but 0 category matches and listings also failed.
      // Return empty rather than showing all tokens as if they belong to category '${tc}'.
      console.warn(
        `⚠️ [market/${marketCat}] Category '${tc}' matched 0 tokens from ${source} — backend may not populate the category field. Returning empty to avoid mixing categories.`
      );
      tickers = [];
    }
  }

  // Compute stats (now with enriched data)
  const totalVolume24h = tickers.reduce((s, t) => s + (t.volume?.h24 ?? 0), 0);

  return NextResponse.json({
    success: true,
    data: tickers,
    source,
    total: tickers.length,
    limit,
    offset,
    stats: {
      totalTokens: tickers.length,
      totalVolume24h,
      chains: tickers.reduce<Record<string, number>>((acc, t) => {
        acc[t.chain_id] = (acc[t.chain_id] ?? 0) + 1;
        return acc;
      }, {}),
    },
  });
}
