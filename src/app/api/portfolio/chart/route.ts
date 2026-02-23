import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

const COINGECKO_BASE = "https://api.coingecko.com/api/v3";
const GUARDIS_SEARCH = "https://api.guardis.finance/tokens/search";

/**
 * Fetch historical closes for one coin.
 * Tries CoinGecko first; falls back to Guardis OHLCV if CoinGecko fails or returns no data.
 *
 * Returns an array of [timestamp_ms, price].
 */
async function fetchCoinPrices(
  coinId: string,
  dayValue: number,
  cgInterval: string
): Promise<[number, number][]> {
  // ── 1. CoinGecko ──────────────────────────────────────────────────────────
  try {
    const res = await axios.get(`${COINGECKO_BASE}/coins/${coinId}/market_chart`, {
      params: { vs_currency: "usd", days: dayValue, interval: cgInterval },
      timeout: 12000,
      headers: { Accept: "application/json", "User-Agent": "TickerBooster/1.0" },
    });
    const prices: [number, number][] = res.data?.prices ?? [];
    if (prices.length > 0) return prices;
  } catch {
    // fall through to Guardis
  }

  // ── 2. Guardis fallback ───────────────────────────────────────────────────
  try {
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
    if (!apiBaseUrl) return [];

    // Search for a matching pair by coinId (also works with symbol/name strings)
    const searchRes = await axios.get(GUARDIS_SEARCH, {
      params: { q: coinId, limit: 1 },
      timeout: 8000,
      headers: { Accept: "application/json" },
    });

    const pairs: any[] =
      searchRes.data?.pairs ??
      searchRes.data?.data ??
      searchRes.data?.results ??
      [];

    const pair = pairs[0];
    if (!pair) return [];

    const chainId = pair.chainId ?? "solana";
    const pairAddress = pair.pairAddress ?? pair.pair_address ?? pair.address;
    if (!pairAddress) return [];

    // Map days → interval_minutes + limit for OHLCV
    const intervalMinutes =
      dayValue <= 1 ? 5 : dayValue <= 7 ? 60 : dayValue <= 90 ? 240 : 1440;
    const limit = Math.min(
      Math.ceil((dayValue * 24 * 60) / intervalMinutes),
      500
    );

    const apiKey = process.env.NEXT_PUBLIC_API_KEY;
    const ohlcvRes = await axios.get(
      `${apiBaseUrl}/ohlcv/pair/${chainId}/${pairAddress}`,
      {
        params: { interval_minutes: intervalMinutes, limit },
        timeout: 10000,
        headers: {
          Accept: "application/json",
          ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
        },
      }
    );

    const ohlcv: any[] = ohlcvRes.data?.ohlcv ?? [];
    if (ohlcv.length === 0) return [];

    return ohlcv.map((c: any) => [
      new Date(c.timestamp).getTime(),
      parseFloat(c.close ?? c.price ?? 0),
    ]);
  } catch {
    return [];
  }
}

// Fetches historical portfolio value by summing (amount * historical_price) for each holding
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { holdings, days = 7 } = body;
    // holdings: [{ coinId, symbol, amount }]

    if (!holdings || holdings.length === 0) {
      return NextResponse.json({ success: true, prices: [] });
    }

    const dayValue = Math.min(Math.max(parseInt(String(days)), 1), 365);
    const cgInterval = dayValue <= 1 ? "minutely" : dayValue <= 90 ? "hourly" : "daily";

    // Fetch historical data for each coin in parallel (CoinGecko → Guardis)
    const coinPrices = await Promise.all(
      holdings.map(({ coinId }: { coinId: string }) =>
        fetchCoinPrices(coinId, dayValue, cgInterval)
      )
    );

    // Merge into a combined weighted time series
    const combinedMap: Record<number, number> = {};

    coinPrices.forEach((prices, i) => {
      const amount = holdings[i].amount || 0;
      prices.forEach(([ts, price]) => {
        const rounded = Math.floor(ts / 3600000) * 3600000; // align to nearest hour
        combinedMap[rounded] = (combinedMap[rounded] ?? 0) + price * amount;
      });
    });

    const sorted = Object.entries(combinedMap)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([ts, value]) => ({ time: Number(ts), value }));

    return NextResponse.json({ success: true, prices: sorted, days: dayValue });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message, prices: [] });
  }
}
