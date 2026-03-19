import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

/**
 * GET /api/charts/coingecko/[tokenAddress]/price?chain=ethereum
 * Proxies to: GET {BACKEND}/api/charts/coingecko/{tokenAddress}/price?chain=…
 * Falls back to direct CoinGecko /simple/token_price lookup.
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
  arbitrum: 'arbitrum-one',
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ tokenAddress: string }> }
) {
  const { tokenAddress } = await params;
  const chain = request.nextUrl.searchParams.get('chain') || 'ethereum';

  if (!tokenAddress || tokenAddress.length < 6) {
    return NextResponse.json({ success: false, error: 'Invalid token address' }, { status: 400 });
  }

  // 1. Backend proxy
  try {
    const url = `${BACKEND}/api/charts/coingecko/${tokenAddress}/price?chain=${chain}`;
    console.log(`📡 [cg-price] ${url}`);
    const { data } = await axios.get(url, { timeout: 8000 });
    return NextResponse.json({
      success: true,
      tokenAddress,
      chain,
      price:          parseFloat(data.price ?? data.priceUsd ?? '0'),
      priceChange24h: parseFloat(data.priceChange24h ?? data.price_change?.h24 ?? '0'),
      marketCap:      parseFloat(data.marketCap ?? data.market_cap ?? '0'),
      volume24h:      parseFloat(data.volume24h ?? data.total_volume ?? '0'),
      timestamp:      data.timestamp ?? Date.now(),
      source:         'backend',
    });
  } catch (err: any) {
    console.warn(`⚠️ [cg-price] Backend failed (${err.message}), trying CoinGecko directly`);
  }

  // 2. Direct CoinGecko /simple/token_price
  try {
    const platform = CG_PLATFORM_MAP[chain.toLowerCase()] ?? 'ethereum';
    const { data } = await axios.get(`${CG_BASE}/simple/token_price/${platform}`, {
      params: {
        contract_addresses: tokenAddress,
        vs_currencies: 'usd',
        include_24hr_change: true,
        include_market_cap: true,
        include_24hr_vol: true,
      },
      timeout: 8000,
      headers: CG_HEADERS,
    });

    const info = data?.[tokenAddress.toLowerCase()] ?? {};
    return NextResponse.json({
      success: true,
      tokenAddress,
      chain,
      price:          info.usd ?? 0,
      priceChange24h: info.usd_24h_change ?? 0,
      marketCap:      info.usd_market_cap ?? 0,
      volume24h:      info.usd_24h_vol ?? 0,
      timestamp:      Date.now(),
      source:         'coingecko',
    });
  } catch (err: any) {
    console.error(`❌ [cg-price] All sources failed: ${err.message}`);
    return NextResponse.json(
      { success: false, error: err.message ?? 'Failed to fetch price' },
      { status: 502 }
    );
  }
}
