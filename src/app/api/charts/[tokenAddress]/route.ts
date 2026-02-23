import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

/**
 * Chart API — GET /api/charts/[tokenAddress]
 * Query params: interval (5m|15m|30m|1h|4h|1d), limit, chain, coinGeckoId
 *
 * Source priority:
 *   1. CoinGecko  — contract address lookup → /coins/{id}/ohlc  (real OHLCV)
 *   2. Guardis    — NEXT_PUBLIC_API_BASE_URL or https://api.guardis.finance
 */

const CG_BASE = 'https://api.coingecko.com/api/v3';
const CG_HEADERS = { Accept: 'application/json', 'User-Agent': 'TickerBooster/1.0' };

const CG_PLATFORM_MAP: Record<string, string> = {
  ethereum: 'ethereum',
  eth: 'ethereum',
  bsc: 'binance-smart-chain',
  bnb: 'binance-smart-chain',
  solana: 'solana',
  sol: 'solana',
  base: 'base',
};

// interval label → [CoinGecko days, CoinGecko ohlc-days (must be 1/7/14/30/90/180/365), Guardis interval_minutes]
const INTERVAL_MAP: Record<string, [number, number, number]> = {
  '1m':  [1,  1,   1],
  '5m':  [1,  1,   5],
  '15m': [1,  1,   15],
  '30m': [2,  7,   30],
  '1h':  [7,  7,   60],
  '4h':  [30, 30,  240],
  '1d':  [90, 90,  1440],
};

interface OHLCCandle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

// ─── Source 1: CoinGecko ──────────────────────────────────────────────────────
async function fetchFromCoinGecko(
  tokenAddress: string,
  chain: string,
  coinGeckoId: string | null,
  ohlcDays: number,
  cgDays: number,
  limit: number
): Promise<OHLCCandle[]> {
  try {
    let coinId = coinGeckoId;

    // If no coinGeckoId provided, look up by contract address
    if (!coinId) {
      const platform = CG_PLATFORM_MAP[chain.toLowerCase()] ?? 'solana';
      const lookupRes = await axios.get(
        `${CG_BASE}/coins/${platform}/contract/${tokenAddress}`,
        { timeout: 8000, headers: CG_HEADERS }
      );
      coinId = lookupRes.data?.id;
    }

    if (!coinId) return [];

    // Fetch real OHLC candles (CoinGecko free tier supports 1/7/14/30/90/180/365 days)
    const [ohlcRes, marketRes] = await Promise.allSettled([
      axios.get(`${CG_BASE}/coins/${coinId}/ohlc`, {
        params: { vs_currency: 'usd', days: ohlcDays },
        timeout: 10000,
        headers: CG_HEADERS,
      }),
      // Also grab volume from market_chart
      axios.get(`${CG_BASE}/coins/${coinId}/market_chart`, {
        params: { vs_currency: 'usd', days: cgDays, interval: cgDays <= 1 ? 'minutely' : 'hourly' },
        timeout: 10000,
        headers: CG_HEADERS,
      }),
    ]);

    if (ohlcRes.status !== 'fulfilled') return [];

    const ohlcRaw: [number, number, number, number, number][] = ohlcRes.value.data ?? [];
    if (ohlcRaw.length === 0) return [];

    // Build a volume lookup map keyed by rounded timestamp (hour)
    const volMap: Record<number, number> = {};
    if (marketRes.status === 'fulfilled') {
      const vols: [number, number][] = marketRes.value.data?.total_volumes ?? [];
      vols.forEach(([ts, v]) => {
        volMap[Math.floor(ts / 3600000) * 3600000] = v;
      });
    }

    const candles: OHLCCandle[] = ohlcRaw.slice(-limit).map(([ts, o, h, l, c]) => ({
      time: Math.floor(ts / 1000),
      open: o, high: h, low: l, close: c,
      volume: volMap[Math.floor(ts / 3600000) * 3600000] ?? 0,
    }));

    console.log(`✅ [CoinGecko] ${candles.length} candles for ${tokenAddress}`);
    return candles;
  } catch (err: any) {
    console.warn(`⚠️ [CoinGecko] Failed for ${tokenAddress}:`, err?.message ?? err);
    return [];
  }
}

// ─── Source 2: Guardis ────────────────────────────────────────────────────────
async function fetchFromGuardis(
  tokenAddress: string,
  chain: string,
  intervalMinutes: number,
  limit: number
): Promise<OHLCCandle[]> {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'https://api.guardis.finance';
  const apiKey = process.env.NEXT_PUBLIC_API_KEY;

  try {
    const url = `${apiBaseUrl}/ohlcv/pair/${chain}/${tokenAddress}`;
    const res = await axios.get(url, {
      params: { interval_minutes: intervalMinutes, limit },
      timeout: 10000,
      headers: {
        Accept: 'application/json',
        ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
      },
    });

    const ohlcv: any[] = res.data?.ohlcv ?? res.data?.data ?? [];
    if (ohlcv.length === 0) return [];

    const candles: OHLCCandle[] = ohlcv.map((item: any) => ({
      time: Math.floor(new Date(item.timestamp ?? item.time).getTime() / 1000),
      open:   parseFloat(item.open   ?? 0),
      high:   parseFloat(item.high   ?? 0),
      low:    parseFloat(item.low    ?? 0),
      close:  parseFloat(item.close  ?? item.price ?? 0),
      volume: parseFloat(item.volume ?? 0),
    }));

    console.log(`✅ [Guardis] ${candles.length} candles for ${tokenAddress}`);
    return candles;
  } catch (err: any) {
    console.warn(`⚠️ [Guardis] Failed for ${tokenAddress}:`, err?.message ?? err);
    return [];
  }
}

// ─── Route handler ────────────────────────────────────────────────────────────
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ tokenAddress: string }> }
) {
  const { tokenAddress } = await params;
  const sp = request.nextUrl.searchParams;
  const interval    = sp.get('interval')     || '5m';
  const limit       = Math.min(parseInt(sp.get('limit') || '200'), 500);
  const chain       = sp.get('chain')        || 'solana';
  const coinGeckoId = sp.get('coinGeckoId')  || null;

  if (!tokenAddress || tokenAddress.length < 6) {
    return NextResponse.json({ success: false, candles: [], message: 'Invalid token address' });
  }

  const [cgDays, ohlcDays, intervalMinutes] = INTERVAL_MAP[interval] ?? INTERVAL_MAP['5m'];

  // ── 1. CoinGecko
  let candles = await fetchFromCoinGecko(tokenAddress, chain, coinGeckoId, ohlcDays, cgDays, limit);

  // ── 2. Guardis fallback
  if (candles.length === 0) {
    console.log(`📊 [Guardis] Falling back to Guardis for ${tokenAddress}`);
    candles = await fetchFromGuardis(tokenAddress, chain, intervalMinutes, limit);
  }

  return NextResponse.json({
    success: true,
    tokenAddress,
    interval,
    candles: candles.sort((a, b) => a.time - b.time),
    count: candles.length,
    source: candles.length > 0 ? undefined : 'none',
    message: candles.length === 0
      ? 'No chart data available — token may be too new or not yet indexed'
      : undefined,
  });
}
