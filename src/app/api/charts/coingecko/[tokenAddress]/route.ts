import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

/**
 * GET /api/charts/coingecko/[tokenAddress]?interval=5m&limit=100&chain=ethereum
 * Proxies to: GET {BACKEND}/api/charts/coingecko/{tokenAddress}?…
 * Falls back to direct CoinGecko OHLC if backend unavailable.
 */

const BACKEND = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '') || 'http://localhost:3001';
const CG_BASE = 'https://api.coingecko.com/api/v3';
const CG_HEADERS = { Accept: 'application/json', 'User-Agent': 'TickerBooster/1.0' };

const CG_PLATFORM_MAP: Record<string, string> = {
  ethereum: 'ethereum',
  eth:      'ethereum',
  bsc:      'binance-smart-chain',
  bnb:      'binance-smart-chain',
  solana:   'solana',
  sol:      'solana',
  base:     'base',
  polygon:  'polygon-pos',
  matic:    'polygon-pos',
  arbitrum: 'arbitrum-one',
  avax:     'avalanche',
};

// interval → CoinGecko days param
const DAYS_MAP: Record<string, number> = {
  '5m':  1,
  '15m': 1,
  '30m': 7,
  '1h':  7,
  '4h':  30,
  '1d':  90,
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ tokenAddress: string }> }
) {
  const { tokenAddress } = await params;
  const sp = request.nextUrl.searchParams;
  const interval = sp.get('interval') || '5m';
  const limit    = Math.min(parseInt(sp.get('limit') || '100', 10), 1000);
  const chain    = sp.get('chain') || 'ethereum';

  if (!tokenAddress || tokenAddress.length < 6) {
    return NextResponse.json({ success: false, error: 'Invalid token address' }, { status: 400 });
  }

  // 1. Try backend proxy
  try {
    const qs = new URLSearchParams({ interval, limit: String(limit), chain });
    const url = `${BACKEND}/api/charts/coingecko/${tokenAddress}?${qs}`;
    console.log(`📡 [cg-charts] Backend: ${url}`);
    const { data } = await axios.get(url, { timeout: 8000 });
    const candles = data?.candles ?? data?.data ?? (Array.isArray(data) ? data : []);
    if (candles.length > 0) {
      return NextResponse.json({ success: true, tokenAddress, chain, interval, candles, count: candles.length, source: 'backend' });
    }
  } catch (err: any) {
    console.warn(`⚠️ [cg-charts] Backend failed (${err.message}), falling back to CoinGecko directly`);
  }

  // 2. Direct CoinGecko fallback
  try {
    const platform = CG_PLATFORM_MAP[chain.toLowerCase()] ?? 'ethereum';
    const days = DAYS_MAP[interval] ?? 7;

    const { data: tokenInfo } = await axios.get(
      `${CG_BASE}/coins/${platform}/contract/${tokenAddress}`,
      { timeout: 8000, headers: CG_HEADERS }
    );
    const coinId: string = tokenInfo?.id;
    if (!coinId) throw new Error('CoinGecko coin ID not found');

    const [ohlcRes, volRes] = await Promise.allSettled([
      axios.get(`${CG_BASE}/coins/${coinId}/ohlc`, {
        params: { vs_currency: 'usd', days },
        timeout: 10000, headers: CG_HEADERS,
      }),
      axios.get(`${CG_BASE}/coins/${coinId}/market_chart`, {
        params: { vs_currency: 'usd', days, interval: days <= 1 ? 'minutely' : 'hourly' },
        timeout: 10000, headers: CG_HEADERS,
      }),
    ]);

    if (ohlcRes.status !== 'fulfilled') throw new Error('CoinGecko OHLC unavailable');

    const volMap: Record<number, number> = {};
    if (volRes.status === 'fulfilled') {
      (volRes.value.data?.total_volumes ?? [] as [number, number][])
        .forEach(([ts, v]: [number, number]) => { volMap[Math.floor(ts / 3_600_000) * 3_600_000] = v; });
    }

    const candles = (ohlcRes.value.data as [number, number, number, number, number][])
      .slice(-limit)
      .map(([ts, o, h, l, c]) => ({
        time:   Math.floor(ts / 1000),
        open: o, high: h, low: l, close: c,
        volume: volMap[Math.floor(ts / 3_600_000) * 3_600_000] ?? 0,
      }));

    console.log(`✅ [cg-charts] ${candles.length} candles from CoinGecko for ${tokenAddress}`);
    return NextResponse.json({ success: true, tokenAddress, chain, interval, candles, count: candles.length, source: 'coingecko' });
  } catch (err: any) {
    console.warn(`⚠️ [cg-charts] CoinGecko also failed: ${err.message}`);
    return NextResponse.json({ success: false, candles: [], count: 0, source: 'none', error: err.message });
  }
}
