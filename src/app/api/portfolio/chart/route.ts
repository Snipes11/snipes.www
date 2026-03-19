import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

const COINGECKO_BASE = "https://api.coingecko.com/api/v3";

/**
 * Fetch historical closes for one coin via CoinGecko.
 *
 * Returns an array of [timestamp_ms, price].
 */
async function fetchCoinPrices(
  coinId: string,
  dayValue: number,
  cgInterval: string
): Promise<[number, number][]> {
  try {
    const res = await axios.get(`${COINGECKO_BASE}/coins/${coinId}/market_chart`, {
      params: { vs_currency: "usd", days: dayValue, interval: cgInterval },
      timeout: 12000,
      headers: { Accept: "application/json", "User-Agent": "TickerBooster/1.0" },
    });
    return res.data?.prices ?? [];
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

    // Fetch historical data for each coin in parallel via CoinGecko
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
