import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import { getServerApiUrl } from '@/app/utils/apiConfig';

/**
 * GET /api/charts
 *
 * Query params:
 *   pair      — pair address or symbolic pair (e.g. "ETH_USDT", "0xabc…")  [required]
 *   chain     — chain id string (ethereum | bsc | solana | base …)          [default: ethereum]
 *   interval  — candle resolution (1m | 5m | 15m | 30m | 1h | 4h | 1d)     [default: 1m]
 *   limit     — number of candles to return, max 1000                       [default: 500]
 *
 * Source priority:
 *   1. Backend  — {API_BASE_URL}/api/charts?pair=…
 *   2. CoinGecko — contract-address lookup → /coins/{id}/ohlc  (if pair looks like an address)
 */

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

// interval → [cgDays, ohlcDays]
const INTERVAL_MAP: Record<string, [number, number]> = {
  '1m':  [1,   1],
  '5m':  [1,   1],
  '15m': [1,   1],
  '30m': [2,   7],
  '1h':  [7,   7],
  '4h':  [30,  30],
  '1d':  [90,  90],
};

const VALID_INTERVALS = new Set(Object.keys(INTERVAL_MAP));

// ─── Types ────────────────────────────────────────────────────────────────────

interface OHLCCandle {
  time:   number;
  open:   number;
  high:   number;
  low:    number;
  close:  number;
  volume: number;
}

function normalise(item: any): OHLCCandle {
  const time =
    typeof item.time === 'number'
      ? item.time
      : Math.floor(new Date(item.timestamp ?? item.time ?? Date.now()).getTime() / 1000);
  return {
    time,
    open:   parseFloat(item.open   ?? 0),
    high:   parseFloat(item.high   ?? 0),
    low:    parseFloat(item.low    ?? 0),
    close:  parseFloat(item.close  ?? item.price ?? 0),
    volume: parseFloat(item.volume ?? 0),
  };
}

/** Returns true for 0x… EVM addresses or long base-58 Solana addresses */
function looksLikeAddress(pair: string): boolean {
  return /^0x[0-9a-fA-F]{40}$/.test(pair) || /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(pair);
}

// ─── Source 1: Backend — GET /api/charts?pair=…&chain=…&interval=…&limit=… ──

async function fetchFromBackend(
  pair: string,
  chain: string,
  interval: string,
  limit: number,
): Promise<OHLCCandle[]> {
  try {
    const BACKEND = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:3001";
    const params = new URLSearchParams({ pair, chain, interval, limit: String(limit) });
    const url = `${BACKEND}/api/charts?${params}`;
    console.log(`📡 [charts] Backend: ${url}`);
    const { data } = await axios.get(url, { timeout: 8000, headers: { Accept: 'application/json' } });

    const raw: any[] = data?.candles ?? data?.data ?? (Array.isArray(data) ? data : []);
    if (raw.length === 0) return [];

    console.log(`✅ [Backend] ${raw.length} candles for pair=${pair}`);
    return raw.map(normalise);
  } catch (err: any) {
    console.warn(`⚠️ [Backend] charts fetch failed for pair=${pair}:`, err?.message ?? err);
    return [];
  }
}

// ─── Source 2: CoinGecko (address-only) ──────────────────────────────────────

async function fetchFromCoinGecko(
  pair: string,
  chain: string,
  ohlcDays: number,
  cgDays: number,
  limit: number,
): Promise<OHLCCandle[]> {
  try {
    const platform = CG_PLATFORM_MAP[chain.toLowerCase()] ?? 'ethereum';
    const lookupRes = await axios.get(
      `${CG_BASE}/coins/${platform}/contract/${pair}`,
      { timeout: 8000, headers: CG_HEADERS },
    );
    const coinId: string | undefined = lookupRes.data?.id;
    if (!coinId) return [];

    const [ohlcRes, marketRes] = await Promise.allSettled([
      axios.get(`${CG_BASE}/coins/${coinId}/ohlc`, {
        params: { vs_currency: 'usd', days: ohlcDays },
        timeout: 10000,
        headers: CG_HEADERS,
      }),
      axios.get(`${CG_BASE}/coins/${coinId}/market_chart`, {
        params: {
          vs_currency: 'usd',
          days: cgDays,
          interval: cgDays <= 1 ? 'minutely' : 'hourly',
        },
        timeout: 10000,
        headers: CG_HEADERS,
      }),
    ]);

    if (ohlcRes.status !== 'fulfilled') return [];

    const ohlcRaw: [number, number, number, number, number][] =
      ohlcRes.value.data ?? [];
    if (ohlcRaw.length === 0) return [];

    const volMap: Record<number, number> = {};
    if (marketRes.status === 'fulfilled') {
      (marketRes.value.data?.total_volumes ?? [] as [number, number][])
        .forEach(([ts, v]: [number, number]) => {
          volMap[Math.floor(ts / 3_600_000) * 3_600_000] = v;
        });
    }

    const candles = ohlcRaw.slice(-limit).map(([ts, o, h, l, c]) => ({
      time:   Math.floor(ts / 1000),
      open: o, high: h, low: l, close: c,
      volume: volMap[Math.floor(ts / 3_600_000) * 3_600_000] ?? 0,
    }));

    console.log(`✅ [CoinGecko] ${candles.length} candles for pair=${pair}`);
    return candles;
  } catch (err: any) {
    console.warn(`⚠️ [CoinGecko] Failed for pair=${pair}:`, err?.message ?? err);
    return [];
  }
}

// ─── Route handler ────────────────────────────────────────────────────────────

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;

  const pair     = sp.get('pair')?.trim() ?? '';
  const chain    = sp.get('chain')?.trim()    || 'ethereum';
  const interval = sp.get('interval')?.trim() || '1m';
  const limitRaw = parseInt(sp.get('limit') ?? '500', 10);
  const limit    = Number.isFinite(limitRaw) ? Math.min(Math.max(limitRaw, 1), 1000) : 500;

  // ── Validation ──────────────────────────────────────────────────────────────
  if (!pair) {
    return NextResponse.json(
      { success: false, candles: [], message: '`pair` query param is required' },
      { status: 400 },
    );
  }

  const safeInterval = VALID_INTERVALS.has(interval) ? interval : '1m';
  if (safeInterval !== interval) {
    console.warn(`[charts] Unknown interval "${interval}", defaulting to "1m"`);
  }

  const [cgDays, ohlcDays] = INTERVAL_MAP[safeInterval];

  // ── Source 1: Backend ───────────────────────────────────────────────────────────
  let candles = await fetchFromBackend(pair, chain, safeInterval, limit);
  let source  = 'backend';

  // ── Source 2: CoinGecko (only when pair looks like a contract address) ──────
  if (candles.length === 0 && looksLikeAddress(pair)) {
    console.log(`📊 [CoinGecko] Falling back for pair=${pair}`);
    candles = await fetchFromCoinGecko(pair, chain, ohlcDays, cgDays, limit);
    source  = 'coingecko';
  }

  const sorted = candles.sort((a, b) => a.time - b.time);

  return NextResponse.json({
    success:  true,
    pair,
    chain,
    interval: safeInterval,
    limit,
    candles:  sorted,
    count:    sorted.length,
    source:   sorted.length > 0 ? source : 'none',
    ...(sorted.length === 0 && {
      message: 'No chart data available — pair may not yet be indexed',
    }),
  });
}
